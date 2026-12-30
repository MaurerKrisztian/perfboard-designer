import assert from "node:assert/strict";
import {readdirSync, readFileSync} from "node:fs";
import {after, test} from "node:test";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {createServer} from "vite";

// Designing on breadboards through the MCP server's own tools, called as an agent's client calls them.
const file = path => readFileSync(new URL(path, import.meta.url));
// What build.mjs bakes in, as far as these tools need it.
const ICONS = "../../assets/icons/components/", FONTS = "../fonts/";
Object.assign(globalThis, {
  SERVER_VERSION: "0.0.0", SHARE_LINKS_DOC: "", PROJECT_FILE_SOURCE: "", BOARD_VIEW_HTML: "",
  EXAMPLE_PROJECTS: {"555-led-blinker": file("../../examples/perfboard-555-blinker.json").toString()},
  COMPONENT_ICONS: Object.fromEntries(readdirSync(new URL(ICONS, import.meta.url)).filter(name => name.endsWith(".svg")).map(name => [name, file(ICONS + name).toString()])),
  PNG_FONTS: readdirSync(new URL(FONTS, import.meta.url)).filter(name => name.endsWith(".ttf")).sort().map(name => file(FONTS + name).toString("base64")),
});
const vite = await createServer({
  root: fileURLToPath(new URL("../..", import.meta.url)), configFile: false, logLevel: "error",
  server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
  // The server's own packages are Node's to load, from mcp/node_modules.
  ssr: {external: ["zod", "@modelcontextprotocol/sdk/server/mcp.js", "@modelcontextprotocol/ext-apps/server", "@resvg/resvg-wasm"]},
});
const {createServer: createMcpServer} = await vite.ssrLoadModule("/mcp/src/create-server.ts");
const {setResvgWasm} = await vite.ssrLoadModule("/mcp/src/board-png.ts");
setResvgWasm(async () => file("../node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const client = new Client({name: "test", version: "0.0.0"});
const [here, there] = InMemoryTransport.createLinkedPair();
await Promise.all([createMcpServer({autoplaceEffort: "fast"}).connect(there), client.connect(here)]);
after(async () => {
  await client.close();
  await vite.close();
});

// A tool's reply: its JSON, or its text where it isn't.
async function called(name, args) {
  const {content, isError} = await client.callTool({name, arguments: args});
  const text = content.filter(item => item.type === "text").map(item => item.text).join("\n");
  let data = text;
  try {
    data = JSON.parse(text);
  } catch { /* a picture as text, or words */ }
  return {data, text, isError: !!isError, image: content.find(item => item.type === "image")};
}
async function call(name, args) {
  const reply = await called(name, args);
  assert.ok(!reply.isError, `${name}: ${reply.text}`);
  return reply;
}
async function refused(name, args) {
  const reply = await called(name, args);
  assert.ok(reply.isError, `${name} wasn't refused: ${reply.text.slice(0, 300)}`);
  return reply.text;
}
const breadboardOf = async projectId => (await call("get_project", {projectId})).data.project.breadboard;

// Two chips, their parts and a supply.
const CHASER = {
  components: {
    U1: "ne555", U2: "cd4017", R1: "resistor 1k", R2: "resistor 100k", C1: "electrolytic-capacitor 1u", R3: "resistor 470",
    D1: "red led", D2: "red led", D3: "red led", D4: "red led", J1: "header-pins 1x2",
  },
  nets: {
    VCC: ["J1.1", "U1.8", "U1.4", "R1.1", "U2.16"], GND: ["J1.2", "U1.1", "C1.-", "U2.8", "U2.13", "R3.2"], DIS: ["U1.7", "R1.2", "R2.1"],
    THR: ["U1.6", "U1.2", "R2.2", "C1.+"], CLK: ["U1.3", "U2.14"], RST: ["U2.15", "U2.10"],
    Q0: ["U2.3", "D1.A"], Q1: ["U2.2", "D2.A"], Q2: ["U2.4", "D3.A"], Q3: ["U2.7", "D4.A"], K: ["D1.K", "D2.K", "D3.K", "D4.K", "R3.1"],
  },
};

test("Built by hand on several breadboards, by the names printed on them", async () => {
  const {data: {projectId}} = await call("new_project", {type: "breadboard", arrangement: ["AB", "C"]});
  const {data} = await call("edit_project", {projectId, ops: [
    {op: "add_part", part: "ne555", ref: "U1", at: "C:e5"},
    {op: "add_part", part: "resistor", ref: "R1", value: "1k", from: "U1.8", to: "C:j12"},
    {op: "add_wire", from: "U1.8", to: "C:top +"},
    {op: "add_wire", from: "B:top -", to: "c:top −30"},
    {op: "add_wire", from: "A:a1", to: [40, 5]},
  ]});
  assert.equal(data.layout, "breadboard");
  const {board, placedIcs: [chip], placedStandardComponents: [resistor], wires} = await breadboardOf(projectId);
  assert.deepEqual([board.arrangement, chip.at, chip.rotation], [["AB", "C"], [5, 18 + board.gap + 8 - 1], 270]);
  // Beside pin 8, in an empty hole of its strip; the rail's nearest hole; and the same hole either way.
  const top = 18 + board.gap;
  assert.deepEqual([resistor.from[0], resistor.to], [5, [12, top + 3]]);
  assert.ok(resistor.from[1] >= top + 3 && resistor.from[1] < top + 7);
  assert.deepEqual([wires[0].to, wires[1].to, wires[2]].map(String), [[5, top].join(), [30, top + 1].join(), String(wires[2])]);
  assert.deepEqual([wires[2].from, wires[2].to], [[1, 14], [40, 5]]);

  for (const [end, why] of [
    ["a1", /there are 3 breadboards: say which one/], ["D:a1", /no breadboard D/], ["A:a31", /no column 31/], ["A:top +7", /no hole at 7/], ["somewhere", /isn't a pin .* or a hole/],
  ]) assert.match(await refused("edit_project", {projectId, ops: [{op: "add_wire", from: end, to: "A:a5"}]}), why);
  assert.match(await refused("edit_project", {projectId, ops: [{op: "set_breadboard", size: "full"}, {op: "set_board", cols: 30, rows: 20}]}), /set_breadboard/);
  assert.match(await refused("new_project", {type: "breadboard", arrangement: ["AA"]}), /No project was made\.$/);
});

test("Breadboards arranged by their letters, and one of them drawn", async () => {
  const {data: {projectId}} = await call("new_project", {type: "breadboard", arrangement: ["ab", "c"]});
  assert.deepEqual((await breadboardOf(projectId)).board.arrangement, ["AB", "C"]);
  const {text} = await call("render_board", {projectId, area: "c", format: "png"});
  assert.match(text, /picture of breadboard C of the 3 × half size breadboards/);
  assert.match(await refused("new_project", {type: "breadboard", arrangement: ["AA"]}), /a capital letter of its own for each board/);
});

test("A wide dev board across two breadboards, with the gap that suits it", async () => {
  const esp32 = {op: "add_part", part: "esp32-devkitc-38", ref: "U1", at: "A:a6"};
  const {data: {projectId}} = await call("new_project", {type: "breadboard", arrangement: ["A", "B"], gap: 3});
  assert.equal((await breadboardOf(projectId)).board.gap, 3);
  const {data: {changes: [there]}} = await call("edit_project", {projectId, ops: [esp32]});
  assert.match(there, /pin 1 in B:j6 and pin 38 in A:a6\.$/);

  // Closer together it goes in too; it's said what would suit it, and that can be set with it in.
  const other = (await call("new_project", {type: "breadboard", arrangement: ["A", "B"]})).data.projectId;
  const {data: {changes: [close]}} = await call("edit_project", {projectId: other, ops: [esp32]});
  assert.match(close, /pin 1 in B:i6 and pin 38 in A:a6; with gap 3 \(set_breadboard\) every pin would have four free holes\.$/);
  await call("edit_project", {projectId: other, ops: [{op: "set_breadboard", gap: 3}]});
  assert.deepEqual((await breadboardOf(other)).placedIcs[0].at, (await breadboardOf(projectId)).placedIcs[0].at);
  assert.match(await refused("new_project", {type: "perfboard", gap: 3}), /are for breadboards/);
});

test("A circuit laid out and wired on two breadboards, without saying again which build", async () => {
  const {data: {projectId}} = await call("create_circuit", CHASER);
  const placed = (await call("autoplace", {projectId, layout: "breadboard", boards: {A: ["U1"], B: ["U2", "D1"]}})).data;
  assert.equal(placed.notPlaced, undefined);
  assert.ok(placed.boards.A.includes("U1") && placed.boards.B.includes("U2") && placed.boards.B.includes("D1"), JSON.stringify(placed.boards));
  // Its pins by the holes' names.
  assert.match(JSON.stringify(placed.pins), /"A:[a-j]\d+"/);
  const routed = (await call("autoroute", {projectId})).data;
  assert.deepEqual([routed.layout, routed.ok], ["breadboard", true]);
  const checked = (await call("validate_project", {projectId})).data;
  assert.deepEqual([checked.layout, checked.ok, checked.parts], ["breadboard", true, 11]);
  const {placedAdvancedComponents: [header]} = await breadboardOf(projectId);
  assert.deepEqual([header.rows, header.cols], [1, 2]);

  // One of them as text, by its letter.
  const whole = (await call("render_board", {projectId, format: "text"})).text, one = (await call("render_board", {projectId, format: "text", area: "B"})).text;
  assert.ok(one.length < whole.length && one.includes("U2") && !one.includes("U1"), one.slice(0, 400));

  // Laid out again: the same settings give the same layout, and another seed another one (though two may
  // come to the same).
  const holes = async args => JSON.stringify((await call("autoplace", {projectId, fromScratch: true, dryRun: true, ...args})).data.pins);
  const first = await holes({});
  assert.equal(await holes({seed: 1}), first);
  let other = first;
  for (let seed = 2; seed < 6 && other === first; seed++) other = await holes({seed});
  assert.notEqual(other, first);
  const again = (await call("autoplace", {projectId, fromScratch: true, boards: {B: ["U1"], A: ["U2"]}})).data;
  assert.ok(again.boards.B.includes("U1") && again.boards.A.includes("U2"));
  assert.match(again.removed, /wires?$/);
  assert.equal((await breadboardOf(projectId)).wires.length, 0);

  assert.match(await refused("autoplace", {projectId, fromScratch: true, boards: {E: ["U1"]}}), /breadboard E.*A.*B.*C.*D/);
  assert.match(await refused("autoplace", {projectId}), /Nothing to place/);
  // The soldered board is still to build, when it's asked for.
  assert.equal((await call("autoplace", {projectId, layout: "board", dryRun: true})).data.notPlaced, undefined);
});

test("A part no breadboard takes is said to be one, and header pins are given by their size", async () => {
  const circuit = {components: {J1: "header-pins 2x2", J2: "header-pins 3", R1: "resistor 1k"}, nets: {A: ["J1.1", "R1.1"], B: ["J2.3", "R1.2"]}};
  const {data: {projectId}} = await call("create_circuit", circuit);
  const {notPlaced, pins} = (await call("autoplace", {projectId, layout: "breadboard"})).data;
  assert.deepEqual(notPlaced.map(({ref}) => ref), ["J1"]);
  assert.match(notPlaced[0].why, /can't plug into a breadboard/);
  assert.equal(Object.keys(pins.J2).length, 3);
  assert.match(await refused("create_circuit", {...circuit, components: {...circuit.components, J1: "header-pins"}, nets: {A: ["J1.2", "R1.1"]}}), /1x4|header-pins \d/);
});

test("Pictures of part of a board, close up beside big parts too", async () => {
  const {data: {projectId}} = await call("new_project", {example: "555-led-blinker"});
  const size = ({data}) => {
    const png = Buffer.from(data, "base64");
    assert.equal(png.toString("latin1", 1, 4), "PNG");
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  };
  for (const [area, expected] of [
    [{from: [10, 5], to: [13, 10]}, [200, 300]], [{from: [0, 0], to: [1, 1]}, [100, 100]], [{from: [19, 14], to: [19, 14]}, [50, 50]],
  ]) {
    const {image} = await call("render_board", {projectId, layout: "board", format: "png", area});
    assert.deepEqual(size(image), expected, JSON.stringify(area));
  }
  const {image} = await call("render_board", {projectId, layout: "breadboard", format: "png", area: {from: "a1", to: "j10"}});
  assert.deepEqual(size(image), [500, 600]);
});

test("expectNets take a resistor either way round, but hold a connector to its pins", async () => {
  // J1 to two resistors side by side; `turned` swaps a part's ends.
  const check = async (turned, wires = [["J1.1", [8, 5]], ["J1.2", [12, 5]]]) => {
    const {data: {projectId}} = await call("new_project", {type: "perfboard", cols: 20, rows: 15});
    await call("edit_project", {projectId, ops: [
      {op: "add_part", part: "screw-terminal-2", ref: "J1", at: [2, 2]},
      ...["R1", "R2"].map((ref, i) => {
        const ends = [[8, 5 + i * 3], [12, 5 + i * 3]];
        const [from, to] = turned.includes(ref) ? ends.reverse() : ends;
        return {op: "add_part", part: "resistor", ref, value: "1k", from, to};
      }),
      ...[...wires, [[8, 5], [8, 8]], [[12, 5], [12, 8]]].map(([from, to]) => ({op: "add_wire", from, to})),
    ]});
    const {data} = await call("validate_project", {projectId, expectNets: [["J1.1", "R1.1", "R2.1"], ["J1.2", "R1.2", "R2.2"]]});
    return data;
  };
  for (const turned of [[], ["R1"], ["R2"], ["R1", "R2"]]) assert.equal((await check(turned)).ok, true, `turned: ${turned}`);
  // Half wired: what's missing, named by the board's pins, with why they aren't the list's.
  const half = await check(["R1"], [["J1.1", [8, 5]]]);
  assert.equal(half.ok, false);
  assert.ok(half.problems.some(({message}) => /^Missing connection: expectNets\[1\].*R1 is in the other way round/.test(message)), JSON.stringify(half.problems));
  assert.ok(!half.problems.some(({message}) => message.startsWith("Extra connection")));
});

test("expectNets report a connector's pins swapped", async () => {
  const {data: {projectId}} = await call("new_project", {type: "perfboard", cols: 20, rows: 15});
  const {data} = await call("edit_project", {projectId, expectNets: [["J1.1", "D1.A"], ["J1.2", "D1.K"]], ops: [
    {op: "add_part", part: "screw-terminal-2", ref: "J1", at: [2, 2]}, {op: "add_part", part: "led", ref: "D1", from: [8, 5], to: [12, 5]},
    {op: "add_wire", from: "J1.1", to: "D1.K"}, {op: "add_wire", from: "J1.2", to: "D1.A"},
  ]});
  assert.equal(data.ok, false);
  assert.ok(data.problems.some(({message}) => message.startsWith("Extra connection")));
});

test("Shrinking would move A:a40 to B:a8, so the entire edit is refused", async () => {
  const {data: {projectId}} = await call("new_project", {type: "breadboard", size: "full", arrangement: ["AB"]});
  await call("edit_project", {projectId, ops: [
    {op: "add_wire", from: "A:a40", to: "A:a3"},
    {op: "add_wire", from: "B:b8", to: "B:b12"},
  ]});
  const before = await breadboardOf(projectId);
  assert.match(await refused("edit_project", {projectId, ops: [{op: "set_breadboard", size: "half"}]}), /1 wire wouldn't fit/);
  assert.deepEqual(await breadboardOf(projectId), before);
});

const twoParts = [
  {op: "add_part", ref: "R1", part: "resistor", value: "1k", from: "A:a3", to: "A:a9"},
  {op: "add_part", ref: "D1", part: "led", from: "B:e4", to: "B:e6"},
];
const twoNets = [["R1.1", "D1.A"], ["R1.2", "D1.K"]];

test("Breadboard expectNets survive a project export and a self-contained share link", async () => {
  const {data: {projectId}} = await call("new_project", {type: "breadboard", arrangement: ["AB"]});
  const ops = [...twoParts, ...twoNets.map(([from, to]) => ({op: "add_wire", from, to}))];
  const {data} = await call("edit_project", {projectId, ops, expectNets: twoNets});
  assert.equal(data.ok, true);
  const {data: {project}} = await call("get_project", {projectId});
  assert.equal(project.requirements?.nets.length, 2);
  assert.equal(project.requirements.validate, true);
  const {requirements, ...bare} = project;
  for (const input of [{projectId}, {project: bare, expectNets: twoNets}]) {
    const {data: {link}} = await call("make_share_link", input);
    const {data: {project: shared}} = await call("read_share_link", {link});
    assert.deepEqual(shared.requirements, requirements);
    shared.breadboard.wires.pop();
    assert.equal((await call("validate_project", {project: shared})).data.ok, false);
  }
  await call("validate_project", {projectId, expectNets: []});
  assert.equal((await call("get_project", {projectId})).data.project.requirements, undefined);

  // The soldered board is now the default. Explicit breadboard checks must still use its pins.
  bare.wires.push({from: [1, 1], to: [2, 1]});
  const {data: held} = await call("validate_project", {project: bare, layout: "breadboard", expectNets: twoNets});
  assert.deepEqual((await call("get_project", {projectId: held.projectId})).data.project.requirements, requirements);
  await call("validate_project", {projectId: held.projectId, expectNets: []});
  await call("validate_project", {projectId: held.projectId, layout: "breadboard", expectNets: twoNets});
  assert.deepEqual((await call("get_project", {projectId: held.projectId})).data.project.requirements, requirements);
});

test("Auto-place accepts the actual letters of custom breadboards and only those it can add", async () => {
  const {data: {projectId}} = await call("create_circuit", {components: {R1: "resistor 1k", D1: "red LED"}, nets: {OUT: ["R1.2", "D1.A"]}});
  await call("edit_project", {projectId, ops: [{op: "set_breadboard", arrangement: ["XY"]}]});
  assert.match(await refused("autoplace", {projectId, boards: {C: ["R1"]}}), /breadboard C/);
  const {data: preview} = await call("autoplace", {projectId, boards: {A: ["R1"], Y: ["D1"]}, dryRun: true});
  assert.deepEqual(preview.boards, {A: ["R1"], X: [], Y: ["D1"]});
  const {data} = await call("autoplace", {projectId, boards: {x: ["R1"], Y: ["D1"]}, settings: {addBreadboards: false}});
  assert.deepEqual(data.boards, {X: ["R1"], Y: ["D1"]});
});

test("Autoroute reports the same layout name and routing statistics for preview and apply", async () => {
  const {data: {projectId}} = await call("new_project", {type: "breadboard", arrangement: ["AB"]});
  await call("edit_project", {projectId, ops: twoParts, expectNets: twoNets});
  const args = {projectId, settings: {effort: "fast"}};
  const {data: preview} = await call("autoroute", {...args, dryRun: true});
  const {data: applied} = await call("autoroute", args);
  assert.equal(preview.layout, "breadboard");
  assert.equal(applied.layout, preview.layout);
  assert.ok(preview.routeStats.wireLength);
  assert.deepEqual(applied.routeStats, preview.routeStats);
  assert.equal(applied.ok, true);
});

test("Soldered assembly ops use local names, preserve endpoint identity and fail atomically", async () => {
  const {data: {projectId}} = await call("new_project", {cols: 12, rows: 10});
  const read = async () => (await call("get_project", {projectId})).data.project;
  await call("edit_project", {projectId, ops: [
    {op: "set_panel", action: "add", type: "stripboard", name: "Display", cols: 10, rows: 8},
    {op: "add_part", ref: "R1", part: "resistor", from: "A:A1", to: "A:A5"},
    {op: "add_part", ref: "R2", part: "resistor", from: "B:B2", to: "B:F2"},
    {op: "add_cuts", at: ["B:B5"]},
    {op: "add_wire", from: "R1.2", to: "B:B3"},
    {op: "set_panel", action: "update", id: "B", x: 24, rotate: true},
  ]});
  const saved = await read();
  assert.equal(saved.version, 19);
  assert.deepEqual(saved.wires[0].to, [30, 2]);
  assert.deepEqual(saved.board.panels[1].cuts, [[6, 4]]);
  const {text} = await call("render_board", {projectId, format: "text"});
  assert.match(text, /Display/);
  assert.match(text, /B:B3/);
  const {image} = await call("render_board", {projectId, format: "png", area: "B"});
  assert.equal(image.mimeType, "image/png");
  assert.ok(image.data.length > 100);
  await refused("edit_project", {projectId, ops: [
    {op: "remove_cuts", at: ["B:B5"]},
    {op: "add_wire", solder: true, from: "A:B2", to: "B:A1"},
  ]});
  assert.deepEqual(await read(), saved);
  await refused("edit_project", {projectId, ops: [{op: "set_board", cols: 22}]});
  await call("edit_project", {projectId, ops: [{op: "set_board", offBoardSpace: 6}]});
  assert.deepEqual((await read()).board, {...saved.board, offBoardSpace: 6});
});

test("An agent can assign parts to soldered boards and route the schematic between them", async () => {
  const {data: {projectId}} = await call("create_circuit", {components: {R1: "resistor 1k", D1: "red LED"}, nets: {OUT: ["R1.2", "D1.A"]}});
  await call("edit_project", {projectId, ops: [{op: "set_panel", action: "add", cols: 10, rows: 10}]});
  await call("autoplace", {projectId, boards: {A: ["R1"], B: ["D1"]}});
  await call("autoroute", {projectId});
  const {data: {project}} = await call("get_project", {projectId});
  assert.ok(project.schematic);
  const b = project.board.panels[1];
  assert.ok(project.wires.some(w => w.kind !== "solder" && Math.max(w.from[0], w.to[0]) >= b.x && Math.min(w.from[0], w.to[0]) < b.x));
});

test("Advice for a stripboard among several boards names its own holes and the op that cuts it", async () => {
  const {data: {projectId}} = await call("new_project", {cols: 12, rows: 10});
  const {data} = await call("edit_project", {projectId, ops: [
    {op: "set_panel", action: "add", type: "stripboard", strips: "vertical", cols: 12, rows: 10},
    {op: "add_part", ref: "J1", part: "header-pins", at: "B:C3", rows: 3},
    {op: "add_part", ref: "R1", part: "resistor", from: "B:B6", to: "B:G6"},
    {op: "add_wire", from: "B:C3", to: "B:H9"},
  ]});
  const said = JSON.stringify([data, (await call("validate_project", {projectId})).data]);
  assert.match(said, /B:C3[^"]*B:D3[^"]*share a strip[^"]*\(add_cuts\)/);
  assert.match(said, /R1: both leads[^"]*\(add_cuts\)/);
  assert.match(said, /same uncut strip/);
  assert.doesNotMatch(said, /board\.cuts|solder bridge to the pin/);
});

test("Panel edits keep off-board resistor leads and their attached jumpers together", async () => {
  const {data: {projectId}} = await call("new_project", {cols: 12, rows: 10});
  await call("edit_project", {projectId, ops: [
    {op: "set_board", offBoardSpace: 8},
    {op: "set_panel", action: "add", cols: 10, rows: 10},
    {op: "add_part", ref: "R1", part: "resistor", from: [26, 11], to: [30, 11]},
    {op: "add_wire", from: "A:A1", to: "R1.2"},
    {op: "set_panel", action: "update", id: "B", cols: 6},
  ]});
  const {data: {project}} = await call("get_project", {projectId});
  assert.deepEqual(project.placedStandardComponents[0].to, [30, 11]);
  assert.deepEqual(project.wires[0].to, [30, 11]);
});

test("Panel operations keep the surviving design and never restore a deleted board's enclosure", async () => {
  const {applyEdits} = await vite.ssrLoadModule("/mcp/src/edit-project.ts");
  const {DEFAULT_ENCLOSURE} = await vite.ssrLoadModule("/src/project-file/enclosure.ts");
  const {data: {projectId}} = await call("new_project", {cols: 12, rows: 10});
  const {data: {project}} = await call("get_project", {projectId});
  project.enclosure = DEFAULT_ENCLOSURE;
  const add = {op: "set_panel", action: "add", cols: 10, rows: 8};
  const pair = applyEdits(project, [add]).project;
  assert.equal(pair.enclosure, undefined);
  assert.deepEqual(pair.enclosures, {A: DEFAULT_ENCLOSURE});
  const second = {...DEFAULT_ENCLOSURE, wall: 3};
  pair.enclosures.B = second;
  const single = applyEdits(pair, [{op: "set_panel", action: "remove", id: "A"}]).project;
  assert.equal(single.enclosures, undefined);
  assert.deepEqual(single.enclosure, second);
  assert.deepEqual(applyEdits(single, [add]).project.enclosures, {A: second});
});
