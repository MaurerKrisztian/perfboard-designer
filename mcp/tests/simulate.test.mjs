import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {createServer} from "vite";

// What `simulate` tells an agent (src/tools/simulate-tool.ts): the verdict in the first line, what's
// wrong with what to do about it, and errors that say what would be right. The circuits are made with
// the tools an agent makes them with.
const root = new URL("../..", import.meta.url);
const blinker = readFileSync(new URL("examples/perfboard-555-blinker.json", root), "utf8");
const vite = await createServer({
  root: fileURLToPath(root), configFile: false, logLevel: "error",
  define: {SERVER_VERSION: '"0.0.0"', PNG_FONTS: "[]", EXAMPLE_PROJECTS: JSON.stringify({"555-led-blinker": blinker})},
  server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
  ssr: {external: ["zod", "@modelcontextprotocol/sdk/server/mcp.js", "@modelcontextprotocol/ext-apps/server", "@resvg/resvg-wasm"]},
});
after(() => vite.close());
const {registerProjectTools} = await vite.ssrLoadModule("/mcp/src/tools/project-tools.ts");
const {registerSimulateTool} = await vite.ssrLoadModule("/mcp/src/tools/simulate-tool.ts");
const {createServer: createMcpServer} = await vite.ssrLoadModule("/mcp/src/create-server.ts");

const toolsOf = (...registers) => {
  const tools = {};
  for (const register of registers) register({registerTool: (name, _, call) => { tools[name] = call; }});
  return tools;
};
const tools = toolsOf(registerProjectTools, registerSimulateTool);
const textOf = ({content}) => content.filter(({type}) => type === "text").map(({text}) => text).join("\n");
const call = async (name, args) => {
  const reply = await tools[name](args);
  assert.ok(!reply.isError, textOf(reply));
  return textOf(reply);
};
const idIn = text => /p-[\w-]{6,}/.exec(text)[0];
const circuit = async (components, nets) => idIn(await call("create_circuit", {components, nets}));
const simulate = (projectId, asked = {}) => call("simulate", {projectId, ...asked});
const refused = async (projectId, asked) => {
  const reply = await tools.simulate({projectId, ...asked});
  assert.ok(reply.isError, textOf(reply));
  return textOf(reply);
};

const example = idIn(await call("new_project", {example: "555-led-blinker"}));
const lamp = (components, nets = {}) => circuit({J1: "screw-terminal-2", R1: "resistor 330", D1: "red LED", ...components}, {"+5V": ["J1.1", "R1.1"], A: ["R1.2", "D1.A"], GND: ["D1.K", "J1.2"], ...nets});

test("says what a circuit does, with nothing but the project", async () => {
  const reply = await simulate(example);
  const [, hertz, amps] = /^Works: D1 blinks ([\d.]+) times a second, lit \d+ % of the time, at ([\d.]+) mA\.\n/.exec(reply) ?? assert.fail(reply);
  assert.ok(Math.abs(hertz - 1.04) < 0.1 && Math.abs(amps - 10.9) < 1.5, reply);
  assert.match(reply, /^Supplies: J1: 9 V, gives [\d.]+ mA\.$/m);
  assert.ok(reply.length < 500, `${reply.length} characters`);
});

test("says what's wrong, and what to do about it", async () => {
  const bare = await circuit({J1: "screw-terminal-2", D1: "red LED"}, {"+5V": ["J1.1", "D1.A"], GND: ["D1.K", "J1.2"]});
  assert.match(await simulate(bare), /^Doesn't work: D1 gets \d+ mA: .*burns out\. Put a resistor of \d+ Ω or more in series with it\.\n/);
  const backwards = await lamp({}, {A: ["R1.2", "D1.K"], GND: ["D1.A", "J1.2"]});
  assert.match(await simulate(backwards), /^Doesn't work: D1 .*(backwards|wrong way round).*\n/);
  // The supply's voltage is the net's, and another can be tried.
  assert.match(await simulate(await lamp({})), /^Works: D1 is lit, at 9\.\d+ mA\.\n[^]*J1: 5 V, gives 9\.\d+ mA\.$/);
  assert.match(await simulate(await lamp({}), {supplies: {J1: 24}}), /^Doesn't work: D1 gets [\d.]+ mA: .*Make R1 [\d.]+ k?Ω or more\.\n/);
});

test("holds a board beside its schematic", async () => {
  const projectId = await lamp({});
  await call("edit_project", {projectId, ops: [
    {op: "set_board", cols: 14, rows: 10}, {op: "add_part", ref: "J1", at: [1, 7]}, {op: "add_part", ref: "R1", from: [4, 2], to: [8, 2]}, {op: "add_part", ref: "D1", from: [11, 2], to: [11, 5]},
  ]});
  assert.match(await simulate(projectId), /^The board isn't finished, so it can't work yet: none of its nets is joined up .*\n\nThe schematic by itself works: D1 is lit/);
  await call("edit_project", {projectId, ops: [["J1.1", "R1.1"], ["R1.2", "D1.A"], ["D1.K", "J1.2"]].map(([from, to]) => ({op: "add_wire", from, to}))});
  const works = await simulate(projectId);
  assert.match(works, /^Works: D1 is lit, at 9\.\d+ mA\.\nRan the board .* The schematic is wired the same\.\nSupplies: J1: 5 V, gives/);
  await call("edit_project", {projectId, ops: [{op: "remove_wires", wires: [1]}]});
  const broken = await simulate(projectId);
  assert.match(broken, /^Doesn't work: Nothing from the supply gets to D1: /);
  assert.match(broken, /because A is in 2 pieces on the board: join (R1\.2 to D1\.\d A|D1\.\d A to R1\.2|D1\.A to R1\.2|R1\.2 to D1\.A)\./);
  // Another value on the board than on the schematic does something else.
  assert.match(await simulate(projectId, {source: "schematic"}), /^Works: D1 is lit, at 9\.\d+ mA\./);
});

test("works a circuit's controls", async () => {
  const button = await lamp({SW1: "tactile-2pin-6mm"}, {"+5V": ["J1.1", "SW1.1"], B: ["SW1.2", "R1.1"]});
  assert.match(await simulate(button), /^Works, with SW1 pressed: D1 is lit while it's pressed, at 9\.\d+ mA\.\n/);
  const held = await simulate(button, {actions: [{set: "SW1", to: "held"}, {set: "J1", to: 3.3}]});
  assert.match(held, /^Works.*\n[^]*SW1 held down: D1 lights, at 9\.\d+ mA\.\n[^]*J1 at 3\.3 V: D1 is lit, at 4\.\d+ mA\.\n/);
});

test("checks what's expected, and tries a range", async () => {
  const wanted = {expect: [{of: "D1", what: "hertz", least: 0.9, most: 1.2}, {of: "D1", what: "amps-highest", most: "12 mA"}]};
  assert.match(await simulate(example, wanted), /^Works: both things expected are so\.\n/);
  assert.match(await simulate(example, {...wanted, values: {R3: "4k7"}, expect: [{of: "D1", what: "amps-highest", least: "5 mA"}]}), /^Doesn't work: D1 amps-highest is 1\.\d+ mA \(at least 5 mA expected\)\.\n/);
  const rows = (await simulate(example, {sweep: {set: "R2", values: ["47k", "100k", "220k"]}})).match(/^- .*D1 blinks .*$/gm);
  assert.equal(rows.length, 3);
});

test("gives a filter's response", async () => {
  // 1.6 kΩ and 100 nF: 3 dB down at 995 Hz.
  const filter = await circuit({J1: "screw-terminal-2", J2: "screw-terminal-2", R1: "resistor 1.6k", C1: "ceramic-capacitor 100n"}, {IN: ["J1.1", "R1.1"], OUT: ["R1.2", "C1.1", "J2.1"], GND: ["J1.2", "C1.2", "J2.2"]});
  const reply = await simulate(filter, {signals: [{into: "IN", hertz: 1000, volts: 1}], measure: ["OUT"], sweep: {set: "hertz", from: 20, to: 20000}});
  const [, corner] = /falls off above ([\d.]+) Hz/.exec(reply) ?? assert.fail(reply);
  assert.ok(Math.abs(corner - 995) < 15, reply);
});

test("says what would be right for what can't be done", async () => {
  assert.match(await refused(example, {measure: ["U1.11"]}), /^measure\[0\]: U1 has no pin “11”: its pins are 1 GND, 2 TRIG, .*, written U1\.1\.$/);
  assert.match(await refused(example, {actions: [{set: "SW1"}]}), /^actions\[0\]: “SW1” is nothing to work\. What there is: J1 \(a supply, 9 V\)\.$/);
  assert.match(await refused(example, {expect: [{of: "D1", what: "hertz"}]}), /Say `least`, `most` or both/);
  assert.match(await refused(await lamp({}), {compare: "breadboard"}), /The project has no breadboard with parts on it to run\. What it has: a schematic\./);
  assert.match(await refused(idIn(await call("new_project", {cols: 8, rows: 8})), {}), /^There's nothing to simulate/);
});

test("draws a chart", async () => {
  const reply = await simulate(example, {plot: {of: ["U1.3", "U1.2", "D1"], format: "svg"}});
  assert.match(reply, /^Works: /);
  const svg = reply.slice(reply.indexOf("<svg"));
  assert.match(svg, /^<svg [^]*<\/svg>$/);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  for (const name of ["U1.3", "U1.2", "D1's current"]) assert.ok(svg.includes(`>${name}<`), name);
});

test("a call may only work out so much, and says when that cut it short", async () => {
  const {simulate: hurried} = toolsOf(server => registerSimulateTool(server, 3000));
  const reply = textOf(await hurried({projectId: example, seconds: 3600}));
  assert.match(reply, /cut short|as far as/i);
});

test("only an explicit server opt-in exposes simulate, its instructions and its guide", async () => {
  const check = async (options, enabled) => {
    const client = new Client({name: "test", version: "0.0.0"});
    const [here, there] = InMemoryTransport.createLinkedPair();
    await Promise.all([createMcpServer(options).connect(there), client.connect(here)]);
    try {
      const names = (await client.listTools()).tools.map(tool => tool.name);
      assert.equal(names.includes("simulate"), enabled);
      assert.ok(names.includes("validate_project"));
      const instructions = client.getInstructions();
      assert.ok(Buffer.byteLength(instructions) <= 2000);
      const guide = (await client.readResource({uri: "perfboard://docs/guide"})).contents[0].text;
      assert.equal(/\bsimulate\b/i.test(instructions), enabled);
      assert.equal(/simulat/i.test(guide), enabled);
      const result = await client.callTool({name: "simulate", arguments: {projectId: example}});
      if (enabled) assert.match(textOf(result), /^Works: D1 blinks/);
      else assert.match(textOf(result), /Tool simulate not found/);
      return names.filter(name => name !== "simulate");
    } finally {
      await client.close();
    }
  };
  const usual = await check({}, false);
  assert.deepEqual(await check({simulationFlag: "1"}, true), usual);
  assert.deepEqual(await check({simulationFlag: "0", autoplaceEffort: "fast"}, false), usual);
});

test("an MCP board edit preserves a microcontroller's sketch and its extra files", async () => {
  const programs = [{part: "nano-1", ref: "U1", code: '#include "pins.h"\nvoid setup() {}\nvoid loop() {}', files: [{name: "pins.h", code: "#define LED 13"}]}];
  const project = {
    version: 18, board: {type: "perfboard", cols: 30, rows: 24}, pads: [], wires: [], programs,
    placedIcs: [{ref: "U1", instanceId: "nano-1", name: "Arduino Nano", widthPin: 7, heightPin: 15, rotation: 0, pinDescription: {}, at: [3, 3]}],
    placedStandardComponents: [], placedAdvancedComponents: [], customIcs: [],
  };
  const ops = [{op: "add_part", ref: "R1", part: "resistor", from: [16, 3], to: [20, 3], value: "220"}];
  const projectId = idIn(await call("edit_project", {project, ops}));
  const {project: edited} = JSON.parse(await call("get_project", {projectId}));
  assert.equal(edited.placedStandardComponents[0].ref, "R1");
  assert.equal(edited.version, 20);
  assert.deepEqual(edited.programs, programs);
});
