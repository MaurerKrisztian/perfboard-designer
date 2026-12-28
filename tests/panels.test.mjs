import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/project-file/${name}.ts`);
const {editPanels, panelProblem} = await load("edit-panels");
const {readProjectFile} = await load("read-project-file");
const {holeName, panelPlaceNamed} = await load("hole-names");
const {boardHoles, hasHole} = await load("board-holes");
const {computeNets} = await load("nets");
const {wireLengths, wireLengthText} = await load("wire-lengths");
const {wireFittings} = await load("wire-fittings");
const {resizedPlaces} = await load("off-board");
const {boardBuildItems, buildSteps, buildTickKey, describeBuildSteps, movedBuildTicks} = await load("build-order");
const {checkBoard} = await load("board-checks");
const {problemText} = await load("problem-text");
const {conductorsOf, Simulation} = await vite.ssrLoadModule("/src/simulation/index.ts");
const {extraWireFor, wireList, wireListNote, wireListTotals, wireTotalName} = await load("wire-list");
const {partPins} = await load("pin-positions");
const {autoroute, withAdditions} = await load("autoroute/autoroute");
const blank = () => readProjectFile({version: 3, board: {type: "stripboard", cols: 12, rows: 10, cuts: [[6, 2]]}}).project;
const pair = () => editPanels(blank(), {action: "add", name: "Display", type: "stripboard", cols: 10, rows: 9});
const change = (p, patch) => editPanels(p, {action: "update", id: "B", ...patch});

test("Cut strips stop at the board edge and only jumper ends join boards", () => {
  const p = pair();
  assert.equal(p.version, 19);
  assert.equal(boardHoles(p.board).length, 210);
  assert.equal(hasHole(p.board, [12, 0]), false);
  p.wires = [{from: [0, 2], to: [0, 3]}, {from: [20, 2], to: [20, 3]}];
  let nets = computeNets(p);
  assert.notEqual(nets.netAt([5, 2]), nets.netAt([21, 2]));
  p.wires.push({from: [5, 2], to: [21, 2]});
  nets = computeNets(p);
  assert.equal(nets.netAt([0, 3]), nets.netAt([28, 2]));
  assert.equal(nets.netAt([6, 2]), undefined);
  assert.equal(nets.netAt([7, 2]), undefined);
  assert.equal(boardBuildItems(p).filter(item => item.kind === "cut").length, 1);
  assert.deepEqual(readProjectFile(JSON.parse(JSON.stringify(p))).project, p);
});

test("Moving and rotating a populated board preserves printed holes, chip pins, cuts, wire bends and build steps", () => {
  const p = pair();
  p.board.panels[1].cuts.push([3, 5]);
  p.placedIcs.push({ref: "U1", name: "test", instanceId: "ic", at: [22, 1], pinDescription: {}, widthPin: 4, heightPin: 5, rotation: 0});
  p.placedStandardComponents.push({ref: "R1", definitionId: "resistor", from: [21, 1], to: [21, 6]});
  p.placedAdvancedComponents.push({ref: "J1", definitionId: "header-pins", at: [25, 6], cols: 3, rows: 1, rotation: 0});
  p.pads.push({at: [22, 1], note: "Input"});
  p.wires.push({from: [2, 1], via: [[20, 1]], to: [22, 1]});
  p.build = {steps: [{items: [{wire: [[2, 1], [22, 1]]}, {cut: [23, 5]}]}]};
  const pins = p => partPins(p).map(part => part.pins.map(pin => holeName(p.board, pin.at)));
  let moved = change(p, {x: 25, y: 3, rotate: true});
  assert.equal(moved.board.panels[1].strips, "vertical");
  assert.deepEqual(moved.wires[0], {from: [2, 1], via: [[32, 3]], to: [32, 5]});
  assert.deepEqual(moved.build.steps[0].items, [{wire: [[2, 1], [32, 5]]}, {cut: [28, 6]}]);
  for (let i = 0; i < 4; i++) {
    assert.deepEqual(pins(moved), pins(p));
    assert.deepEqual(panelPlaceNamed(moved.board, "B:B3"), moved.pads[0].at);
    assert.equal(readProjectFile(moved).skipped, 0);
    if (i < 3) moved = change(moved, {rotate: true});
  }
  assert.deepEqual(moved.board.panels[1].cuts, [[3, 5]]);
  assert.deepEqual(p.wires[0].to, [22, 1]);
});

test("Boards can have different printed labels and retain them through rotation and a return to one board", () => {
  const p = change(pair(), {holeNames: {letters: "columns", firstCol: 11, firstRow: 23, rowsFrom: "bottom"}});
  assert.deepEqual(panelPlaceNamed(p.board, "B:K23"), [20, 8]);
  const rotated = change(p, {rotate: true});
  assert.deepEqual(panelPlaceNamed(rotated.board, "B:K23"), [20, 0]);
  assert.deepEqual(panelPlaceNamed(rotated.board, "A:A1"), [0, 0]);
  rotated.board.panels[0].cuts = [];
  const single = editPanels(rotated, {action: "remove", id: "A"});
  assert.equal(holeName(single.board, [0, 0]), "K23");
  assert.ok(single.version < 19);
});

test("Invalid geometry and unsafe edits are rejected, and an empty second board can be removed", () => {
  const p = pair();
  assert.deepEqual(editPanels(p, {action: "remove", id: "B"}), blank());
  assert.throws(() => change(p, {x: 3}), /too close/);
  assert.throws(() => change(p, {cols: 500}), /500/);
  const bent = structuredClone(p);
  bent.wires = [{from: [1, 1], via: [[16, 5]], to: [3, 5]}];
  assert.throws(() => editPanels(bent, {action: "remove", id: "B"}), /wire bend/);
  const broken = structuredClone(p);
  broken.board.panels[1].id = "A";
  assert.throws(() => readProjectFile(broken), /letter/);
  p.wires = [{from: [1, 1], to: [24, 4], kind: "solder"}];
  assert.throws(() => readProjectFile(p), /jumper/);
  delete p.wires[0].kind;
  assert.throws(() => change(p, {cols: 3}), /outside/);
  assert.throws(() => editPanels(p, {action: "remove", id: "B"}), /still has/);
  p.wires[0].to = [15, 2];
  assert.throws(() => readProjectFile(p), /End each jumper/);
});

test("A harness between connectors keeps its fittings and slack allowance and the corner spacer stays local", () => {
  const p = editPanels(blank(), {action: "add", cols: 14, rows: 20});
  const base = {rotation: 0, cols: 1, rows: 1};
  p.placedAdvancedComponents.push(
    {...base, ref: "J1", definitionId: "header-pins", at: [8, 3]},
    {...base, ref: "J2", definitionId: "screw-terminal-2", at: [22, 3]},
    {...base, ref: "H1", definitionId: "spacer-brass-m3-10mm", at: [20, 0], cornerMount: true},
  );
  p.wires = [{from: [8, 3], to: [22, 3]}];
  const moved = change(p, {rotate: true});
  assert.deepEqual(moved.placedAdvancedComponents[2].at, [39, 0]);
  assert.equal(readProjectFile(moved).project.placedAdvancedComponents[2].cornerMount, true);
  assert.deepEqual(resizedPlaces(moved, moved.board.cols, moved.board.rows, 8).parts.get("H1"), [0, 0]);
  const [ends] = wireFittings(moved);
  assert.equal(ends.from.kind, "pin");
  assert.equal(ends.to.kind, "screw");
  assert.match(wireLengthText(wireLengths(moved)[0]), /slack between boards/);
});

test("Wires between boards are a build step and a cut list of their own, apart from parts on the case", () => {
  const p = pair();
  p.placedStandardComponents.push({ref: "R1", definitionId: "resistor", from: [2, 1], to: [2, 5]});
  p.wires = [{from: [2, 6], to: [22, 6]}];
  const titles = p => buildSteps(p).map(step => step.title);
  assert.deepEqual(titles(p).filter(title => /boards|off the board/.test(title)), ["Connect the boards"]);
  assert.doesNotMatch(buildSteps(p).find(step => step.stage === "boards").note, /case/);
  assert.equal(wireTotalName(wireListTotals(wireList(p))[0]), "1 grey 24 AWG wire between boards");
  assert.doesNotMatch(wireListNote(wireList(p), p.board), /case/);
  assert.equal(extraWireFor(wireList(p)), "for slack between the boards");
  // With a pot on the case as well, each kind keeps its own step, reel and words.
  p.board.offBoardSpace = 8;
  p.placedStandardComponents.push({ref: "R2", definitionId: "resistor", from: [-6, 1], to: [-6, 5]});
  p.wires.push({from: [-6, 1], to: [0, 1]});
  assert.deepEqual(titles(p).filter(title => /boards|off the board/.test(title)), ["Connect the boards", "Parts off the board"]);
  assert.deepEqual(wireListTotals(wireList(p)).map(wireTotalName), ["1 grey 24 AWG wire between boards", "1 grey 24 AWG wire off the board"]);
  assert.equal(extraWireFor(wireList(p)), "to reach the part on the case and for slack between the boards");
});

test("Autorouting crosses a gap with an insulated jumper and respects fixed strip copper", () => {
  const p = editPanels(blank(), {action: "add", cols: 10, rows: 10});
  const ids = ["R1", "R2"];
  p.placedStandardComponents = ids.map((ref, i) => ({ref, instanceId: ref, definitionId: "resistor", from: [3 + 20*i, 4], to: [3 + 20*i, 8]}));
  p.requirements = {validate: true, components: ids.map(id => ({id, ref: id, name: "resistor", pins: [{pin: 1}, {pin: 2}]})),
    nets: [{id: "n1", pins: ids.map(componentId => ({componentId, pin: 1}))}], unused: ids.map(componentId => ({componentId, pin: 2}))};
  const result = autoroute(p, {effort: "fast"});
  const routed = withAdditions(p, result.wires, result.cuts);
  assert.equal(panelProblem(routed), undefined);
  assert.ok(result.wires.some(w => w.kind !== "solder" && Math.abs(w.from[0]-w.to[0]) > 8));
  const nets = computeNets(routed);
  assert.equal(nets.netAt([1, 4]), nets.netAt([23, 4]));
  assert.notEqual(nets.netAt([1, 4]), nets.netAt([23, 8]));
});

test("Current runs along each board's own strips, up to its cuts, wherever the board is", () => {
  const metal = p => {
    const found = {};
    for (const {kind, points} of conductorsOf(p, new Simulation(p, "board").circuit)) (found[kind] ??= []).push(points);
    return found;
  };
  const single = readProjectFile({
    version: 3, board: {type: "stripboard", cols: 12, rows: 12, cuts: [[6, 10]]}, pads: [{at: [1, 3], note: "+9V"}, {at: [1, 8], note: "GND"}],
    wires: [{from: [2, 3], to: [2, 10]}, {from: [7, 10], to: [7, 5]}, {from: [5, 10], to: [5, 5]}, {from: [9, 8], to: [9, 1]}],
    placedStandardComponents: [{ref: "R1", definitionId: "resistor", value: "1k", from: [4, 5], to: [4, 8]}],
  }).project;
  const alone = metal(single);
  assert.ok(alone.strip.length && alone.wire.length);
  const first = editPanels(single, {action: "add", cols: 12, rows: 12});
  assert.deepEqual(metal(first), alone);
  // The same board turned: the same metal, its strips running down.
  const turned = metal(editPanels(first, {action: "update", id: "A", x: 0, y: 0, rotate: true}));
  assert.equal(turned.strip.length, alone.strip.length);
  assert.equal(turned.wire.length, alone.wire.length);
  assert.ok(turned.strip.every(([from, to]) => from[0] === to[0]));
  // Moved off the corner, everything goes with it.
  const moved = metal(editPanels(first, {action: "update", id: "A", x: 40, y: 4}));
  assert.deepEqual(moved.strip, alone.strip.map(points => points.map(([x, y]) => [x + 40, y + 4])));
});

test("A blocked hole's advice goes by the board it's on", () => {
  for (const type of ["stripboard", "perfboard"]) {
    const p = editPanels(blank(), {action: "add", type, cols: 10, rows: 9});
    p.board.panels[0] = {id: "A", x: 0, y: 0, type: type === "stripboard" ? "perfboard" : "stripboard", cols: 12, rows: 10, ...(type === "stripboard" ? {} : {strips: "horizontal", cuts: []})};
    p.placedAdvancedComponents.push({ref: "J1", definitionId: "header-pins", at: [22, 3], cols: 1, rows: 1, rotation: 0});
    p.wires = [{from: [22, 3], to: [26, 6]}];
    const problem = checkBoard(p, computeNets(p)).find(({kind}) => kind === "wire-end-on-pin");
    const [said, other] = type === "stripboard" ? [/same uncut strip/, /bridge/] : [/bridge/, /same (uncut )?strip/];
    const steps = buildSteps(p);
    const guide = [...describeBuildSteps(steps, p).values()].map(text => JSON.stringify(text)).join(" ");
    for (const text of [problemText(problem, p).detail, guide]) {
      assert.match(text, said);
      assert.doesNotMatch(text, other);
    }
  }
});

test("What's ticked off in the build guide stays ticked as its board moves, turns and grows", () => {
  const p = pair();
  p.board.panels[1].cuts.push([3, 5], [1, 1]);
  p.placedIcs.push({ref: "U1", name: "test", instanceId: "ic", at: [22, 1], pinDescription: {}, widthPin: 4, heightPin: 5, rotation: 0});
  p.placedStandardComponents.push({ref: "R1", definitionId: "resistor", from: [21, 1], to: [21, 6]}, {ref: "R2", definitionId: "resistor", from: [1, 1], to: [1, 6]});
  p.wires.push({from: [2, 1], via: [[20, 1]], to: [28, 1]}, {from: [27, 2], to: [27, 5]}, {from: [27, 2], to: [27, 5], kind: "solder"});
  const keys = p => boardBuildItems(p).map(item => buildTickKey(item, p));
  for (const patch of [{x: 25, y: 3}, {rotate: true}, {rotate: true, x: 30}, {cols: 14, rows: 12}, {name: "Screen"}]) {
    const moved = change(p, patch);
    const {from, to} = movedBuildTicks(p, moved);
    const now = new Map(from.map((key, i) => [key, to[i]]));
    assert.deepEqual(keys(p).map(key => now.get(key) ?? key).sort(), keys(moved).sort());
    // Only what's on that board, or wired to it, has another key.
    assert.ok(!from.some(key => key.startsWith("part:R2") || key === "cut:6,2" || key === "test"));
  }
  assert.deepEqual(movedBuildTicks(p, change(p, {name: "Screen"})), {from: [], to: []});
});

test("Adding and shrinking boards preserve the spacing and connections of off-board leads", () => {
  const p = readProjectFile({version: 13, board: {type: "perfboard", cols: 12, rows: 10, offBoardSpace: 8},
    placedStandardComponents: [{ref: "R1", definitionId: "resistor", from: [10, 11], to: [14, 11]}],
    wires: [{from: [0, 0], to: [14, 11]}]}).project;
  const pair = editPanels(p, {action: "add", cols: 10, rows: 10});
  assert.deepEqual(pair.placedStandardComponents, p.placedStandardComponents);
  assert.deepEqual(pair.wires, p.wires);
  const resistor = pair.placedStandardComponents[0];
  resistor.from = [26, 11];
  resistor.to = [30, 11];
  pair.wires[0].to = resistor.to;
  const resized = change(pair, {cols: 6});
  const saved = readProjectFile(JSON.parse(JSON.stringify(resized))).project;
  assert.deepEqual(saved.placedStandardComponents, [resistor]);
  assert.deepEqual(saved.wires, pair.wires);
  const nets = computeNets(saved);
  assert.notEqual(nets.netAt(resistor.from), nets.netAt(resistor.to));
  assert.equal(nets.netAt(resistor.to), nets.netAt([0, 0]));
  assert.throws(() => change(pair, {cols: 2}), /off-board/);
  pair.wires.push({from: [2, 0], to: [34, 11]});
  assert.throws(() => change(pair, {cols: 6}), /join separate/);
});

test("An unrelated board crossing a jumper cannot capture its bend or prevent removal", () => {
  const p = editPanels(pair(), {action: "add", id: "C", cols: 10, rows: 10});
  p.wires = [{from: [0, 0], via: [[19, 5]], to: [39, 2]}];
  const over = readProjectFile(JSON.parse(JSON.stringify(change(p, {x: 17})))).project;
  assert.deepEqual(change(over, {x: 20}).wires, p.wires);
  assert.deepEqual(change(over, {rotate: true}).wires, p.wires);
  assert.deepEqual(editPanels(over, {action: "remove", id: "B"}).wires, p.wires);
});
