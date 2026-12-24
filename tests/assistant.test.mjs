import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";

// This suite needs neither an AI service nor credentials.
Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {getItem: () => null}});
globalThis.matchMedia = () => ({matches: false});
// Nor mcp/: the tests supply their own Worker in place of the one that runs its tools.
const toolsWorker = {
  name: "tools-worker", enforce: "pre",
  resolveId: id => id.endsWith("/editor-worker?worker") ? "\0tools-worker" : undefined,
  load: id => id === "\0tools-worker" ? "export default function() {return new Worker();}" : undefined,
};
const vite = await createServer({
  configFile: false, plugins: [toolsWorker], server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
});
after(() => vite.close());
const load = name => vite.ssrLoadModule("/src/" + name + ".ts");
const {chatBody, readReply} = await load("features/assistant/api");
const {answerBlocks} = await load("features/assistant/tables");
const {inlineHtml} = await load("project-file/description");
const {boardContext, circuitContext} = await load("features/assistant/context");
const {SchematicState} = await load("state/SchematicState");
const {WorkspaceState} = await load("state/WorkspaceState");
const {readProjectFile} = await load("project-file/read-project-file");
const example = readProjectFile(JSON.parse(readFileSync("examples/perfboard-555-blinker.json", "utf8"))).project;

test("Circuit details are included until they're turned off in this browser", async () => {
  const name = "features/assistant/circuit-details";
  const {detailsIncluded, setDetailsIncluded, hasCircuit} = await load(name);
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const {error} = console;
  const saved = new Map();
  const reopen = async () => {
    vite.moduleGraph.invalidateModule(await vite.moduleGraph.getModuleByUrl("/src/" + name + ".ts", true));
    return (await load(name)).detailsIncluded();
  };
  try {
    Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {
      getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value),
    }});
    assert.equal(detailsIncluded(), true);
    setDetailsIncluded(false);
    assert.equal(detailsIncluded(), false);
    assert.equal(await reopen(), false);
    setDetailsIncluded(true);
    assert.equal(await reopen(), true);
    // Without its saved choice, it can't tell whether it was turned off.
    console.error = () => {};
    Object.defineProperty(globalThis, "localStorage", {configurable: true, get() {throw new Error("blocked");}});
    assert.equal(await reopen(), false);
    setDetailsIncluded(false);
    assert.equal(detailsIncluded(), false);
  } finally {
    console.error = error;
    Object.defineProperty(globalThis, "localStorage", previous);
  }
  const empty = {...example, wires: [], pads: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [],
    requirements: undefined, schematic: undefined, breadboard: undefined, description: undefined};
  assert.equal(hasCircuit(empty), false);
  assert.equal(hasCircuit(example), true);
  assert.equal(hasCircuit({...empty, breadboard: empty}), false);
  assert.equal(hasCircuit({...empty, breadboard: example}), true);
  assert.equal(hasCircuit({...empty, description: "A blinker"}), true);
});

test("An applied change isn't called undone once another project is open", async () => {
  const {followChange} = await load("features/assistant/apply");
  const {HistoryState} = await load("state/HistoryState");
  const make = () => {
    const change = {type: "add", kind: "line", line: {}};
    HistoryState.record(change);
    return followChange(change);
  };
  HistoryState.clear();
  const [first, second] = [make(), make()];
  assert.deepEqual([first(), second()], ["applied", "latest"]);
  HistoryState.changeIndex--;
  assert.deepEqual([first(), second()], ["latest", "undone"]);
  HistoryState.clear();
  assert.deepEqual([first(), second()], ["applied", "undone"]);
  make();
  assert.deepEqual([first(), second()], ["applied", "undone"]);
  HistoryState.clear();
});

test("The chat shows 10 credits for each dollar and still sends the service its own units", async () => {
  const {creditsToNano, creditSummary, remainingNano} = await load("features/assistant/credits");
  const dollar = 1e9;
  const now = new Date("2026-12-31T23:30:00Z");
  const show = (limitNano, costNano = 0, heldNano = 0) => creditSummary({limitNano, costNano, heldNano}, now);
  assert.deepEqual(show(dollar), {left: "10 of 10 credits left", details: "0 used this month. Resets January 1 (UTC).", blocked: undefined});
  // A small cost never disappears, and used and left still add up to the limit.
  assert.deepEqual(show(dollar, 330_000), {left: "9.99 of 10 credits left", details: "0.01 used this month. Resets January 1 (UTC).", blocked: undefined});
  assert.equal(show(1000 * dollar, 0.25 * dollar).left, "9,997.5 of 10,000 credits left");
  // Before, during and after a reply: what the service holds meanwhile isn't spent, so it never goes back up.
  const reply = [show(2 * dollar), show(2 * dollar, 0, 0.6 * dollar), show(2 * dollar, 0.04 * dollar)];
  assert.deepEqual(reply.map(it => it.left), ["20 of 20 credits left", "20 of 20 credits left", "19.6 of 20 credits left"]);
  assert.match(reply[1].details, /^0 used this month, 6 of the rest reserved/);
  assert.match(show(dollar, 0.4 * dollar, 0.6 * dollar).blocked, /reserved/);
  assert.equal(show(dollar, dollar).blocked, "No credits left this month.");
  // The limit was lowered below what was already spent.
  assert.equal(show(dollar, 2 * dollar).left, "0 of 10 credits left");
  assert.equal(remainingNano({limitNano: dollar, costNano: 2 * dollar, heldNano: 0}), 0);
  assert.deepEqual(["7.5", "0.1", "10000"].map(creditsToNano), [0.75 * dollar, 0.01 * dollar, 1000 * dollar]);
});

test("Shopping lists preserve copied row markers, alignment, inline formatting and links", () => {
  const [before, table, after] = answerBlocks([
    "### Shopping list", "",
    "\\| Ref. | Component | HEStore search term | Qty. |\\",
    "\\|---|:---:|:---|---:|\\",
    "\\| U1 | NE555 timer DIP-8 | **NE555** [hestore.hu](https://www.hestore.hu/prod_10000181.html) | 1 |\\",
    "\\| R3–R7 | 1 kΩ resistor | `1 K 5% 0,25W` | 5 |", "", "Check the values.",
  ].join("\r\n"));
  assert.equal(before, "### Shopping list");
  assert.deepEqual(table.header, ["Ref.", "Component", "HEStore search term", "Qty."]);
  assert.deepEqual(table.align, ["left", "center", "left", "right"]);
  assert.deepEqual(table.rows[1], ["R3–R7", "1 kΩ resistor", "`1 K 5% 0,25W`", "5"]);
  assert.match(inlineHtml(table.rows[0][2]), /<strong>NE555<\/strong> <a href="https:\/\/www.hestore.hu\/prod_10000181.html"/);
  assert.equal(inlineHtml(table.rows[1][2]), "<code>1 K 5% 0,25W</code>");
  assert.equal(after, "Check the values.");
});

test("Separate tables allow optional outer pipes, literal pipes and empty cells, and escape untrusted markup", () => {
  const [first, note, second] = answerBlocks(
    "A | B\n--|--\na \\| b | `a|b`\n\nAnother table\n| C | D |\n|---|---|\n| | <img src=x> [click](javascript:alert) |");
  assert.deepEqual(first.rows, [["a | b", "`a|b`"]]);
  assert.equal(note, "Another table");
  assert.equal(second.rows[0][0], "");
  assert.doesNotMatch(inlineHtml(second.rows[0][1]), /<img|<a /);
});

test("Pipes in prose, incomplete tables and fenced code stay in the normal text renderer", () => {
  for (const text of ["A | B", "A | B\n---|---|---", "one | two\nother | text", "```md\nA | B\n---|---\n1|2\n```"]) {
    assert.deepEqual(answerBlocks(text), [text]);
  }
});

test("The active circuit stays local by default, history is bounded even with multi-byte text", () => {
  const entries = Array.from({length: 10}, (_, i) => ({
    role: i % 2 ? "assistant" : "user", text: i + "電".repeat(1500), unrelated: "omit",
  }));
  const body = chatBody("help", "What did I ask?", entries);
  const sent = JSON.parse(body);
  assert.equal("context" in sent, false);
  assert.ok(Buffer.byteLength(body) <= 16384);
  assert.equal(sent.history.length, 4);
  assert.equal(sent.history[0].text[0], "6");
  assert.equal(sent.history[3].text.length, 1200);
  assert.equal("unrelated" in sent.history[0], false);
  assert.throws(() => chatBody("help", "a".repeat(17000), []), /Shorten/);
});

test("A selected part shares its own nets, never the description or editable project", () => {
  const context = boardContext({...example, description: "private project notes"}, ["U1"]);
  assert.equal(context.board, "perfboard");
  assert.equal(context.selection.length, 1);
  assert.equal(context.selection[0].name, "NE555 Timer");
  assert.ok(context.nets.length > 0 && context.nets.length <= 8);
  assert.ok(context.nets.every(net => net.pins[0].startsWith("U1.") && net.pins.length <= 16));
  assert.doesNotMatch(JSON.stringify(context), /private project notes|instanceId|shareKey|customIcs|description|placedIcs/);
});

test("Schematic context follows selected symbols and leaves out unrelated wiring", () => {
  WorkspaceState.focus = "schematic";
  SchematicState.current = example.schematic;
  const symbol = example.schematic.symbols.find(item => item.ref === "D1");
  SchematicState.selected = [{kind: "symbol", id: symbol.id}];
  const context = circuitContext();
  assert.equal(context.board, "schematic");
  assert.equal(context.selection[0].ref, "D1");
  assert.equal(context.nets.length, 2);
  assert.ok(context.nets.every(net => net.pins[0].startsWith("D1.")));
  assert.doesNotMatch(JSON.stringify(context), /symbolId|instanceId|texts/);
});

function stream(text) {
  return new ReadableStream({
    start(controller) {
      for (const byte of new TextEncoder().encode(text)) controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
}

test("A streamed answer survives split frames and UTF-8 characters, including parts and usage", async () => {
  const updates = [];
  const answer = await readReply(stream(
    'event: start\ndata: {}\n\nevent: delta\r\ndata: {"text":"10 kΩ"}\r\n\r\n' +
    'event: parts\ndata: {"exact":true,"parts":[{"id":"resistor","name":"Resistor"}]}\n\n' +
    'event: delta\ndata: {"text":"."}\n\nevent: usage\ndata: {"costNano":42,"heldNano":0}\n\nevent: done\ndata: {}\n\n'
  ), update => updates.push(update));
  assert.equal(updates[0].text, "10 kΩ");
  assert.equal(answer.text, "10 kΩ.");
  assert.equal(answer.results.parts[0].id, "resistor");
  assert.equal(answer.usage.costNano, 42);
});

test("Web search preferences survive review requests and cited replies replace streamed markers", async () => {
  for (const enabled of [true, false]) {
    const body = chatBody("design", "check", [], undefined, true, 500000000, {draft: "draft"}, enabled);
    assert.equal(JSON.parse(body).webSearch, enabled);
  }
  assert.equal("webSearch" in JSON.parse(chatBody("help", "check", [])), false);
  const updates = [];
  const url = "https://example.test/555";
  const citations = {text: `Timer [example.test](${url})`, urls: [url, url, "javascript:alert(1)", "https://user@unsafe.test"]};
  const answer = await readReply(stream(
    'event: search\ndata: {}\n\nevent: delta\ndata: {"text":"Timer [1]"}\n\n' +
    'event: citations\ndata: ' + JSON.stringify(citations) + '\n\n' +
    'event: delta\ndata: {"text":"."}\n\nevent: done\ndata: {}\n\n'
  ), update => updates.push(update));
  assert.equal(updates[0].searching, true);
  assert.equal(answer.searching, false);
  assert.deepEqual(answer.sources, [url]);
  assert.equal(answer.text, citations.text + ".");
});

test("Incomplete and failed replies cannot become successful turns", async () => {
  await assert.rejects(readReply(stream('event: delta\ndata: {"text":"Partial"}\n\n'), () => {}), /interrupted/);
  await assert.rejects(readReply(stream('event: error\ndata: {"code":"assistant_unavailable"}\n\n'), () => {}), /finish/);
});

const {previewEdits} = await load("features/assistant/edits");
const {autoplace} = await load("project-file/autoplace/autoplace");
const {computeNets, pinId} = await load("project-file/nets");
const {createRequirements} = await load("project-file/requirements");
const blank = {
  version: 14, board: {type: "perfboard", cols: 24, rows: 18},
  placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], wires: [], pads: [], customIcs: [],
};
const add = (partId, ref, value = "") => ({op: "add_part", partId, ref, value});
const set = (ref, value) => ({op: "set_value", ref, value});
const connect = (from, to) => ({op: "connect", from, to});
const indicator = [
  add("screw-terminal-2", "J1"), add("resistor", "R1", "470 ohms"), add("led", "D1", "red"),
  connect("J1.1", "R1.1"), connect("R1.2", "D1.A"), connect("D1.K", "J1.2"),
];
const {autoroute} = await load("project-file/autoroute/autoroute");
const preview = (file, edits, reserved) => previewEdits(file, edits, {
  reserved, router: async (project, options) => autoroute(project, options), placer: async (project, ids) => autoplace(project, {spacing: "normal", effort: "fast"}, {ids, seed: 1}).parts,
});

test("A new design needs no board data and cannot target existing components", async () => {
  const body = JSON.parse(chatBody("design", "Build an indicator", [], undefined, true));
  assert.deepEqual(body, {task: "design", message: "Build an indicator", history: [], newDesign: true});
  const {project} = await preview(blank, [...indicator, connect("D1.A", "R1.2")]);
  assert.ok(project.wires.length);
  const loop = await preview(blank, [
    add("resistor", "R1"), add("resistor", "R2"), add("resistor", "R3"),
    connect("R1.1", "R2.1"), connect("R2.1", "R3.1"), connect("R3.1", "R1.1"),
  ]);
  assert.ok(loop.wires.length);
  for (const edit of [set("R1", "680"), connect("R1.1", "D1.K")]) {
    await assert.rejects(previewEdits(project, [edit], {newDesign: true}), /Include circuit details/);
  }
});

test("A rating stays visible in review without changing the saved capacitance", async () => {
  const layout = await preview(blank, [add("ceramic-capacitor", "C4", "1 µF 25 V X7R")]);
  assert.equal(layout.project.placedStandardComponents[0].value, "1µF");
  assert.match(layout.details[0], /25 V X7R \(review only\)/);
  const edit = await preview(layout.project, [set("C4", "100 nF 16V")]);
  assert.equal(edit.values.get("C4").value, "100nF");
  await assert.rejects(preview(blank, [add("ceramic-capacitor", "C4", "1 µF 5 nF")]), /Invalid component/);
});

test("Catalog IDs ignore casing and repeated model numbers, while unknown parts still fail", async () => {
  const result = await preview(blank, [add("LM358", "U1", "lm358"), add("screw-terminal-2", "J1", "Power")]);
  assert.equal(result.project.placedIcs[0].name, "LM358 Dual Op Amp");
  assert.equal(result.project.placedAdvancedComponents[0].value, "Power");
  await assert.rejects(preview(blank, [add("lm358", "U1", "lm386")]), /catalog part number/);
});

test("An opted-in edit shares a bounded inventory and streamed proposals still need a done event", async () => {
  const context = boardContext(example, [], true);
  assert.equal(context.edit, true);
  assert.ok(context.selection.length > 0 && context.selection.length <= 12);
  assert.equal(boardContext(example, []).selection.length, 0);
  assert.deepEqual(boardContext(example, ["R3"], true).selection.map(p => p.ref), ["R3"]);
  assert.doesNotMatch(JSON.stringify(context), /instanceId|customIcs|description|placedIcs/);
  const event = 'event: proposal\ndata: ' + JSON.stringify({changes: indicator}) + '\n\n';
  const reply = await readReply(stream(event + 'event: done\ndata: {}\n\n'), () => {});
  assert.deepEqual(reply.proposal, indicator);
  await assert.rejects(readReply(stream(event), () => {}), /interrupted/);
  await assert.rejects(readReply(stream(event + 'event: error\ndata: {"code":"settlement_unconfirmed"}\n\n'), () => {}), /confirmed/);
});

test("The preview places a complete circuit and maintains the existing requirements and wiring", async () => {
  const original = JSON.stringify(blank);
  const layout = await preview(blank, indicator);
  assert.equal(JSON.stringify(blank), original);
  assert.equal(layout.parts.length, 3);
  assert.ok(layout.wires.length);
  assert.deepEqual(layout.warnings, []);
  assert.ok(layout.routing.solderPaths > 0);
  assert.equal(layout.project.requirements, undefined);
  const connections = computeNets(layout.project).nets.map(n => n.pins.map(pinId).sort().join(" ")).sort();
  assert.deepEqual(connections, ["D1.A R1.2", "D1.K J1.2", "J1.1 R1.1"]);
  const source = {...layout.project, requirements: createRequirements(layout.project, true)};
  const modified = await preview(source, [set("R1", "1k5"), set("D1", "Green")]);
  assert.equal(modified.values.get("R1").value, "1.5kΩ");
  assert.equal(modified.values.get("D1").color, "green");
  assert.deepEqual(modified.project.wires, source.wires);
  assert.deepEqual(modified.project.requirements, source.requirements);
  assert.equal(source.placedStandardComponents.find(p => p.ref === "D1").color, "red");
});

test("A missing wire is visible during review even if the AI calls the design complete", async () => {
  const result = await preview(blank, indicator.slice(0, -1));
  assert.match(result.warnings.join(" "), /D1.K is connected to nothing/);
  const repaired = await preview(result.project, [indicator.at(-1)]);
  assert.deepEqual(repaired.warnings, []);
});

test("Reject the whole proposal for invalid or conflicting operations", async () => {
  const {project} = await preview(blank, indicator);
  const original = JSON.stringify(project);
  for (const [edit, message] of [
    [{op: "delete", ref: "D1"}, /Invalid/],
    [{...set("R1", "10k"), extra: true}, /Invalid/],
    [set("R1", "10uF"), /Invalid component/],
    [set("D1", "orange"), /LED color/],
    [set("R1", "470"), /already/],
    [add("resistor", "r1"), /occupied/],
    [add("made-up", "X1"), /Unavailable catalog/],
    [connect("R1.3", "D1.A"), /Unknown pin/],
    [connect("R1.2", "D1.A"), /already connected/],
    [connect("R1.1", "R1.2"), /short/i],
  ]) await assert.rejects(preview(project, [edit]), message);
  await assert.rejects(preview(blank, indicator, ["j1"]), /occupied/);
  const parts = Array.from({length: 33}, (_, i) => add("resistor", "R" + i));
  await assert.rejects(preview(blank, parts), /32 parts/);
  await assert.rejects(previewEdits(blank, parts.slice(0, 13), {task: "debug"}), /12 parts/);
  await assert.rejects(preview(blank, Array(97).fill(indicator[0])), /Invalid board proposal/);
  await assert.rejects(previewEdits(blank, indicator, {placer: async () => []}), /No room/);
  await assert.rejects(preview(project, [set("R1", "10k"), connect("D1.K", "D1.A")]), /short/i);
  assert.equal(JSON.stringify(project), original);
});

test("Stripboards and breadboards accept values only, and existing net requirements protect pins", async () => {
  const {project} = await preview(blank, [add("resistor", "R1", "1k"), add("resistor", "R2", "1k")]);
  const planned = {...project, requirements: createRequirements(project, true)};
  await assert.rejects(preview(planned, [connect("R1.1", "R2.1")]), /unused|unexpected|unconnected/i);
  for (const type of ["stripboard", "breadboard"]) {
    const file = type === "breadboard" ? {...example, ...example.breadboard} :
      {...project, board: {...project.board, type, strips: "horizontal", cuts: []}};
    assert.equal((await preview(file, [set("R1", "4k7")])).values.get("R1").value, "4.7kΩ");
    await assert.rejects(preview(file, [add("resistor", "R9")]), /require perfboard/);
    await assert.rejects(preview(file, [connect("R1.1", "R2.2")]), /require perfboard/);
  }
});

test("Layout review retries an incomplete route locally and excludes existing project data", async () => {
  const {proposedBoard} = await load("features/assistant/review");
  const source = {...blank, description: "PRIVATE", board: {...blank.board, holeNames: {letters: "columns"}},
    placedStandardComponents: [{ref: "R25", definitionId: "resistor", from: [0,0], to: [0,3], value: "68Ω"}]};
  const spacings = [];
  const placer = async (project, ids, signal, quality, spacing) => {
    spacings.push(spacing);
    return autoplace(project, {spacing, effort: "fast"}, {ids, seed: 1}).parts;
  };
  const failed = async () => ({wires: [], stats: {}});
  const result = await previewEdits(source, indicator, {
    placer, router: async (project, options) => spacings.length === 1 ? failed() : autoroute(project, options),
  });
  assert.deepEqual(spacings, ["auto", "roomy"]);
  assert.doesNotMatch(JSON.stringify(proposedBoard(result)), /PRIVATE|R25|holeNames/);
  assert.equal(result.project.placedStandardComponents.length, 3);
  assert.equal(source.wires.length, 0);
  await assert.rejects(previewEdits(source, indicator, {placer, router: failed}), /Could not route/);
});

const {followTools, toolFeedback} = await load("features/assistant/editor-tools");
const step = (tool, args = {}) => ({tool, args});
const plan = (...steps) => ({text: "", steps});
const editorOptions = {
  snapshot: {project: blank, stamp: "initial", breadboard: false},
  signal: new AbortController().signal,
  visuals: true, schematic: false, shared: true,
  stage() {}, consent: () => assert.fail("Already opted in"),
  next: () => assert.fail("Unexpected follow-up"),
};

test("Tool feedback keeps the latest results, caps large reports and preserves the following check", () => {
  const reports = [{tool: "get_project", text: "電".repeat(90000)}, {tool: "validate_project", text: "open pin D1.A"}];
  const review = toolFeedback(reports.map(r => step(r.tool)), {reports}, "", "old".repeat(20000), undefined, true, false);
  assert.ok(Buffer.byteLength(review.draft) < 10000);
  assert.match(review.draft, /truncated.*\nvalidate_project open pin D1.A/);
  assert.deepEqual(review.editor, {changed:true, final:false});
  assert.equal(review.image, undefined);
});

test("Share links stay local, and stop interrupts the editor loop before any tool", async () => {
  for (const tool of ["read_share_link", "make_share_link"]) {
    const {link, reply} = await followTools(plan(step(tool)), editorOptions);
    assert.equal(link.steps[0].tool, tool);
    assert.equal(link.result, undefined);
    assert.equal(reply.steps, undefined);
  }
  await assert.rejects(followTools(plan(step("get_project")), {...editorOptions, signal: AbortSignal.abort()}), /abort/i);
});

test("A failed batch can be corrected on the last good draft and repeated calls are bounded", async t => {
  const drafts = [];
  let terminated = 0;
  globalThis.Worker = class {
    postMessage({project, steps}) {
      drafts.push(project);
      const data = steps[0].args.invalid ? {error: "Unknown pin"} : {
        result: {project: {...project, wires: ["draft"]}, reports: [], changed: true, breadboard: false},
      };
      this.onmessage({data});
    }
    terminate() { terminated++; }
  };
  t.after(() => {delete globalThis.Worker;});
  const reviews = [];
  const read = plan(step("get_schematic"));
  const outcome = await followTools(plan(step("edit_project")), {
    ...editorOptions,
    next: async feedback => {
      reviews.push(feedback);
      return [plan(step("edit_project", {invalid:true})), read, read, {text:"Ready"}][reviews.length - 1];
    },
  });
  assert.equal(terminated, 3);
  assert.equal(drafts.length, 3);
  assert.deepEqual(drafts[2].wires, ["draft"]);
  assert.deepEqual(blank.wires, []);
  assert.match(reviews[1].draft, /Unknown pin/);
  assert.match(reviews[1].draft, /invalid/);
  assert.equal(reviews[3].editor.final, true);
  assert.equal(outcome.tools.result.changed, true);
  assert.equal(outcome.reply.text, "Ready");
  assert.match(outcome.problem, /duplicate/);
});
