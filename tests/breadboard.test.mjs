import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/project-file/${name}.ts`);
const {
  breadboardAt, breadboardBoard, breadboardPlaceNamed, breadboardStripAt, breadboardSummary, bridgeGap, freeSpots, gapForModules, movedBreadboard, nextSpot,
  readArrangement, singleContact, withBreadboardAt, withBreadboardMoved, withoutBreadboard,
} = await load("breadboard");
const {breadboardsToTry, couldGoAcross, freeOnOneBoard, partsAcross, suitedGap, widthAcross} = await load("breadboard-modules");
const {CHIP_REACH, landingPlace} = await load("breadboard-landing");
const {boardHoles, hasHole} = await load("board-holes");
const {columnLabel, holeName, rowLabel} = await load("hole-names");
const {computeNets} = await load("nets");
const {checkBoard} = await load("board-checks");
const {validateRequirements} = await load("requirements");
const {buildSteps} = await load("build-order");
const {partPins} = await load("pin-positions");
const {readProjectFile} = await load("read-project-file");
const {breadboardProject, withLayout} = await load("layouts");
const {onBreadboards, resizedBreadboard} = await load("breadboard-size");
const {autoplace, withPlacement} = await load("autoplace/autoplace");
const {autoroute, withAdditions} = await load("autoroute/autoroute");
const {IC_DEFINITIONS} = await vite.ssrLoadModule("/src/parts/ic-definitions.ts");

// Two half size boards, B below A, or as `setup` has them.
const ALONE = {arrangement: undefined};

function blank(gap = 2, setup = {}) {
  return {
    version: 17, board: breadboardBoard({size: "half", arrangement: ["A", "B"], gap, ...setup}),
    pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], customIcs: [],
  };
}

test("Separate strips and power rails, even with no gap", () => {
  const project = blank(0);
  const {board} = project;
  assert.equal(boardHoles(board).length, 800);
  assert.equal(holeName(board, [5, 14]), "A:a5");
  assert.equal(holeName(board, [5, 32]), "B:a5");
  assert.equal(holeName(board, [5, 18]), "B:top +5");
  assert.deepEqual(breadboardStripAt(board, [5, 32]), [28, 29, 30, 31, 32].map(r => [5, r]));
  const alone = singleContact(board, [[5, 14], [5, 32]]);
  assert.ok(alone([5, 14]) && alone([5, 32]));
  project.wires = [{from: [5, 14], to: [5, 16]}, {from: [5, 32], to: [5, 18]}];
  const before = computeNets(project);
  assert.equal(before.nets.length, 2);
  assert.notEqual(before.netAt([6, 16]), before.netAt([6, 18]));
  project.wires.push({from: [6, 16], to: [6, 18]});
  const after = computeNets(project);
  assert.equal(after.nets.length, 1);
  assert.equal(after.netAt([5, 11]), after.netAt([5, 29]));
});

test("A hole's printed name is read back as the hole, however it's typed, and a wrong one says why", () => {
  for (const setup of [
    {size: "half"}, {size: "full"}, {size: "mini"}, {size: "half", arrangement: ["AB", "C"], gap: 3},
    {size: "full", arrangement: ["A", "B"], gap: 0}, {size: "mini", arrangement: ["CA", " B"], gap: 2},
  ]) {
    const board = breadboardBoard(setup);
    for (const at of boardHoles(board)) assert.deepEqual(breadboardPlaceNamed(board, holeName(board, at)), {at}, holeName(board, at));
  }
  const {board} = blank();
  for (const name of ["B:a5", "b:A5", " B: a05 ", "Ba5"]) assert.deepEqual(breadboardPlaceNamed(board, name), {at: [5, 34]}, name);
  for (const name of ["A:top −3", "a:Top -3", "A:top - 3"]) assert.deepEqual(breadboardPlaceNamed(board, name), {at: [3, 1]}, name);
  assert.deepEqual(breadboardPlaceNamed(breadboardBoard("half"), "A:a5"), {at: [5, 14]});
  // A rail without a column is the whole of it.
  const {rail} = breadboardPlaceNamed(board, "B:top +");
  assert.deepEqual(rail, breadboardStripAt(board, [5, 20]));
  for (const [on, name, problem] of [
    [board, "a5", /there are 2 breadboards: say which one, "A:a5" or "B:a5"/],
    [board, "C:a5", /no breadboard C: they're A, B/],
    [board, "A:a31", /no column 31: a half size breadboard's are 1 to 30/],
    [board, "A:top +7", /no hole at 7: they're at 2-6, 8-12/],
    [breadboardBoard("half"), "B:a5", /no breadboard B: there's only one/],
    [breadboardBoard("mini"), "top +3", /has no power rails/],
  ]) assert.match(breadboardPlaceNamed(on, name).problem, problem);
  for (const name of ["U1.8", "k5", "A:a", "a5b", ""]) assert.equal(breadboardPlaceNamed(board, name), undefined, name);
});

test("A gap takes wire bends but no contacts", () => {
  const project = blank();
  project.wires.push({from: [5, 14], via: [[5, 19]], to: [6, 23]});
  assert.equal(hasHole(project.board, [5, 19]), false);
  assert.ok(!checkBoard(project).some(p => p.kind === "wire-end-no-hole"));
  project.wires[0].to = [6, 19];
  assert.ok(checkBoard(project).some(p => p.kind === "wire-end-no-hole"));
});

test("Round trip, change gap and remove a board without remapping contacts onto other strips", () => {
  const pair = blank();
  pair.wires.push({from: [3, 10], to: [3, 25]});
  pair.placedStandardComponents.push({ref: "R1", definitionId: "resistor", from: [3, 24], to: [7, 24]});
  pair.pads.push({at: [4, 20], note: "VCC"});
  const main = {...blank(), version: 3, board: {type: "perfboard", cols: 12, rows: 12}};
  const file = withLayout(main, "breadboard", pair);
  assert.equal(file.version, 17);
  const read = readProjectFile(JSON.parse(JSON.stringify(file)));
  assert.equal(read.skipped, 0);
  assert.deepEqual(read.project.breadboard.board, pair.board);
  const changed = resizedBreadboard(breadboardProject(read.project), {size: "half", arrangement: ["A", "B"], gap: 5});
  assert.deepEqual(changed.dropped, {parts: 0, wires: 0, notes: 0});
  assert.deepEqual(changed.entries.placedStandardComponents[0].from, [3, 27]);
  assert.deepEqual(changed.entries.wires[0].to, [3, 28]);
  assert.deepEqual(changed.entries.pads[0].at, [4, 23]);
  const single = resizedBreadboard(changed.entries, {size: "half"});
  assert.deepEqual(single.dropped, {parts: 1, wires: 1, notes: 1});
  assert.deepEqual(single.entries.board, {type: "breadboard", size: "half", cols: 32, rows: 18});
  assert.equal(withLayout(file, "breadboard", single.entries).version, 3);
});

test("Shrinking side-by-side boards never wraps parts, wires or notes onto a neighbour", () => {
  const pair = blank(0, {size: "full", arrangement: ["AB"]});
  pair.wires = [{from: [40, 14], to: [3, 14]}, {from: [73, 13], to: [77, 13]}];
  pair.placedStandardComponents = [{ref: "R1", definitionId: "resistor", from: [41, 5], to: [45, 5]}];
  pair.pads = [{at: [44, 0], note: "A rail"}, {at: [95, 14], note: "B edge"}];
  const {entries, dropped} = resizedBreadboard(pair, "half");
  assert.deepEqual(dropped, {parts: 1, wires: 1, notes: 1});
  assert.deepEqual(entries.wires, [{from: [40, 13], to: [44, 13]}]);
  assert.deepEqual(entries.pads, [{at: [62, 14], note: "B edge"}]);
  assert.deepEqual(entries.placedStandardComponents, []);
});

test("Every place on several boards says which board it's on, and one board alone is named as before", () => {
  const {board} = blank(2, {arrangement: ["A", "B", "C"]});
  assert.deepEqual([[5, 14], [5, 20 + 3], [5, 40 + 16], [5, 18], [5, 8], [5, 28], [0, 23], [5, 58]].map(at => holeName(board, at)),
    ["A:a5", "B:j5", "C:bottom +5", "the space between boards", "A's channel at 5", "B's channel at 5", "B's edge", "the edge"]);
  assert.equal(holeName(breadboardBoard("half"), [5, 14]), "a5");
  assert.deepEqual(breadboardSummary(board), {name: "3 × half size", tiePoints: 1200});
  assert.deepEqual(breadboardBoard({size: "half", arrangement: ["A"], gap: 5}), breadboardBoard("half"));
});

test("A board taken from the middle goes with what's on it and wired to it, and the one below moves up", () => {
  const three = blank(2, {arrangement: ["A", "B", "C"]});
  three.placedStandardComponents = [
    {ref: "R1", definitionId: "resistor", from: [3, 4], to: [7, 4]},
    {ref: "R2", definitionId: "resistor", from: [3, 24], to: [7, 24]},
    {ref: "R3", definitionId: "resistor", from: [3, 44], to: [7, 44]},
  ];
  three.wires = [{from: [3, 5], to: [3, 45]}, {from: [7, 25], to: [7, 45]}, {from: [9, 43], to: [9, 50]}];
  const {entries, dropped} = resizedBreadboard(three, withoutBreadboard(three.board, "B"));
  assert.deepEqual(entries.board, breadboardBoard({size: "half", arrangement: ["A", "C"], gap: 2}));
  assert.deepEqual(dropped, {parts: 1, wires: 1, notes: 0});
  assert.deepEqual(entries.placedStandardComponents.map(({ref, from}) => [ref, from]), [["R1", [3, 4]], ["R3", [3, 24]]]);
  assert.deepEqual(entries.wires.map(({from, to}) => [from, to]), [[[3, 5], [3, 25]], [[9, 23], [9, 30]]]);
});

test("Boards moved closer keep a wire's bends between them, and bring none onto its ends", () => {
  const pair = blank(6);
  pair.wires = [
    {from: [3, 14], via: [[3, 22], [9, 22]], to: [9, 27]},
    {from: [5, 14], via: [[5, 19]], to: [5, 27]},
  ];
  const {entries, dropped} = resizedBreadboard(pair, {...pair.board, gap: 1});
  assert.deepEqual(dropped, {parts: 0, wires: 0, notes: 0});
  assert.deepEqual(entries.wires, [
    {from: [3, 14], to: [9, 22], via: [[3, 18], [9, 18]]},
    {from: [5, 14], to: [5, 22], via: [[5, 18]]},
  ]);
  const touching = resizedBreadboard(pair, {...pair.board, gap: 0}).entries;
  assert.ok(touching.wires.every(wire => (wire.via ?? []).every(([, row]) => row < touching.board.rows)));
});

test("The gap suits the project's dev boards, on boards of each size, until it's set by hand", () => {
  assert.equal(gapForModules("half"), 2);
  assert.equal(gapForModules("mini"), 0);
  assert.equal(gapForModules("half", [6, 9, 10]), 3);
  assert.equal(gapForModules("half", [6]), 2);
  assert.equal(widthAcross("half", 3), "1.0″");
  assert.equal(widthAcross("mini", 0), undefined);
  assert.deepEqual([6, 9, 10, 11].map(freeOnOneBoard), [2, 1, 0, 0]);
  const esp32 = moduleProject("esp32-devkitc-38", 3);
  assert.equal(suitedGap(esp32, "full"), 3);
  // Too long for a mini board, so it doesn't say how far apart those go.
  assert.equal(suitedGap(esp32, "mini"), 0);
  assert.equal(suitedGap(moduleProject("esp32-devkit-v1-30", 3), "mini"), 7);
  assert.equal(suitedGap(moduleProject("esp32-devkit-v1-30-narrow", 2), "mini"), 6);
  assert.equal(suitedGap(moduleProject("esp32-devkit-v1-30", 5), "mini"), 5);
  const alone = moduleProject("esp32-devkitc-38", 0, [], ALONE);
  assert.deepEqual(breadboardsToTry(alone).map(({arrangement, gap}) => [arrangement?.join("/"), gap]), [[undefined, 3], ["A/B", 3], ["A/B/C", 3], ["A/B/C/D", 3]]);
  // Boards that only stand beside each other: one below another too, while nothing's on them.
  const beside = (arrangement, id = "esp32-devkitc-38") => moduleProject(id, 0, [], {arrangement});
  const tried = project => breadboardsToTry(project).map(setup => breadboardBoard(setup).arrangement.join("/"));
  assert.deepEqual(tried(beside(["AB"])), ["AB", "A/B", "AB/C", "AB/CD"]);
  assert.ok(breadboardsToTry(beside(["AB"])).every(({gap}) => gap === 3));
  assert.deepEqual(tried(beside(["ACDB"])), ["ACDB", "ACD/B"]);
  assert.deepEqual(tried(beside(["AB", "C"])), ["AB/C", "AB/CD"]);
  assert.deepEqual(tried(beside(["AB"], "arduino-nano")), ["AB", "AB/C", "AB/CD"]);
  assert.deepEqual(tried({...beside(["AB"]), pads: [{at: [40, 4], note: "5V"}]}), ["AB", "AB/C", "AB/CD"]);
});

test("A chip held near a channel lands across it, and a wide dev board across two boards", () => {
  const {board} = blank(2);
  const free = () => true;
  const dual = (length, pitch) => [0, pitch].flatMap(row => Array.from({length}, (_, col) => [col, row]));
  const chip = dual(4, 3), esp32 = dual(15, 9);
  assert.deepEqual(landingPlace(board, chip, [6, 4], free), [6, 7]);
  assert.deepEqual(landingPlace(board, chip, [6, 24], free), [6, 27]);
  assert.deepEqual(landingPlace(board, chip, [6, 7], ats => !ats.some(([col]) => col === 6)), [7, 7]);
  assert.deepEqual(landingPlace(board, chip, [40, 7], free), [27, 7]);
  assert.deepEqual(landingPlace(board, esp32, [8, 12], free), [8, 14]);
  assert.deepEqual(landingPlace(board, esp32, [8, 4], free), [8, 4]);
  assert.equal(landingPlace(board, dual(31, 9), [1, 14], free), undefined);
  // Nowhere free: where it would go, for the editor to say what's in its way.
  assert.deepEqual(landingPlace(board, chip, [6, 4], () => false, CHIP_REACH), [6, 7]);
  // A dev board held by the gap goes across it or nowhere, though it would fit on the board below,
  // where it goes once it's held there.
  const wireInRowA = ats => !ats.some(([, row]) => row === 14);
  assert.deepEqual(landingPlace(board, esp32, [8, 17], wireInRowA), [8, 14]);
  assert.deepEqual(landingPlace(board, esp32, [8, 23], wireInRowA), [8, 23]);
});

test("A jumper straight over what's plugged in is as it should be, and one bending there is noted", () => {
  const project = blank();
  project.placedStandardComponents = [{ref: "R1", definitionId: "resistor", from: [5, 4], to: [9, 4]}];
  project.wires = [{from: [3, 4], to: [7, 4]}];
  const overs = () => checkBoard(project).filter(p => p.kind === "wire-over-pin").map(p => p.at);
  assert.deepEqual(overs(), []);
  project.wires = [{from: [3, 4], via: [[5, 4]], to: [5, 7]}];
  assert.deepEqual(overs(), [[5, 4]]);
});

function moduleProject(id, gap, connections = [], setup = {}) {
  const project = blank(gap, setup);
  const {name, category, widthPin, heightPin, pinDescription} = IC_DEFINITIONS.find(def => def.id === id);
  const pins = Array.from({length: 2 * heightPin}, (_, i) => ({pin: i + 1}));
  const pinRef = pin => ({componentId: "u1", pin});
  project.requirements = {
    validate: true,
    components: [{id: "u1", ref: "U1", name, pins, part: {kind: "ic", name, category, widthPin, heightPin, pinDescription}}],
    nets: connections.map((list, i) => ({id: "n" + i, pins: list.map(pinRef)})),
    unused: pins.filter(({pin}) => !connections.flat().includes(pin)).map(({pin}) => pinRef(pin)),
  };
  return project;
}

test("Auto-place fits both headers of wide dev boards across the gap", () => {
  for (const [id, pitch] of [
    ["esp32-devkit-v1-30", 10], ["esp32-devkit-v1-30-narrow", 9], ["esp32-devkitc-38", 10],
    ["esp32-c3-devkitm", 9], ["esp32-s3-devkitc", 9], ["nodemcu-lolin-v3", 11],
  ]) {
    const gap = bridgeGap("half", pitch);
    const project = moduleProject(id, gap);
    const layout = autoplace(project, {effort: "fast", spacing: "normal"});
    assert.equal(layout.parts.length, 1, id);
    const module = layout.parts[0].entry;
    assert.equal(module.at[1], 14, id);
    assert.equal(module.heightPin, pitch + 1);
    const placed = withPlacement(project, layout);
    assert.deepEqual(checkBoard(placed).filter(p => p.level === "error"), []);
    assert.equal(resizedBreadboard(placed, {...project.board, gap: gap + 1}).dropped.parts, 1);
  }
  assert.equal(bridgeGap("half", 6), undefined);
  assert.equal(bridgeGap("mini", 6), 3);
});

test("A dev board across two breadboards stays in as the gap changes, unless something is in its way", () => {
  // An ESP32 1.0″ wide, across two boards 3 rows apart: its rows of pins in A's row a and B's row j.
  const pitch = 10, best = bridgeGap("half", pitch);
  const project = moduleProject("esp32-devkitc-38", best);
  const placed = withPlacement(project, autoplace(project, {effort: "fast"}));
  const names = ({board, ...layout}) => partPins({board, ...layout})[0].pins.map(({at}) => holeName(board, at));
  const lower = names(placed).filter(name => name.startsWith("B:"));
  assert.ok(lower.length === 19 && lower.every(name => name.startsWith("B:j")));
  const strip = name => name.replace(/[f-j]/, "f");
  for (const [gap, row] of [[2, "i"], [0, "g"]]) {
    const {entries, dropped} = resizedBreadboard(placed, {...placed.board, gap});
    assert.deepEqual([dropped.parts, entries.placedIcs[0].at], [0, placed.placedIcs[0].at]);
    const now = names(entries);
    assert.ok(now.every((name, i) => strip(name) === strip(names(placed)[i])));
    assert.ok(now.filter(name => name.startsWith("B:")).every(name => name.startsWith(`B:${row}`)));
    // And back again.
    assert.deepEqual(resizedBreadboard(entries, placed.board).entries.placedIcs, placed.placedIcs);
  }
  // A wire in a hole its pins would go into, or that its body would then cover: out, as its pins can't.
  const [col, row] = partPins(placed)[0].pins.find(({at}) => holeName(placed.board, at).startsWith("B:")).at;
  const wired = {...placed, wires: [{from: [col, row + 1], to: [col, row + 9]}]};
  for (const gap of [2, 1]) assert.deepEqual(resizedBreadboard(wired, {...placed.board, gap}).dropped, {parts: 1, wires: 0, notes: 0});
});

test("Autoroute bridges signal and ground across a spanning ESP32, with real jumper ends", () => {
  const project = moduleProject("esp32-devkit-v1-30", 3, [[14, 17], [3, 26]]);
  const placed = withPlacement(project, autoplace(project, {effort: "fast"}));
  assert.equal(placed.placedIcs[0]?.at[1], 14);
  assert.notEqual(validateRequirements(placed).status, "match");
  const route = autoroute(placed, {effort: "fast"});
  const wired = withAdditions(placed, route.wires, route.cuts);
  assert.equal(validateRequirements(wired).status, "match");
  assert.ok(route.wires.filter(w => (w.from[1] < 18) !== (w.to[1] < 18)).length >= 2);
  assert.ok(route.wires.every(w => hasHole(project.board, w.from) && hasHole(project.board, w.to)));
  assert.deepEqual(checkBoard(wired).filter(p => p.level === "error"), []);
});

// An ESP32 with an LED and its resistor on each side, sharing its ground.
function twoSided(setup) {
  const project = moduleProject("esp32-devkitc-38", 0, [], setup);
  const {components, nets} = project.requirements;
  const resistor = {kind: "standard-component", definitionId: "resistor", value: "330"};
  const led = {kind: "standard-component", definitionId: "led"};
  const add = (ref, part) => components.push({id: ref, ref, name: ref, pins: [{pin: 1}, {pin: 2}], part});
  for (const ref of ["R1", "R2", "R3", "R4"]) add(ref, resistor);
  for (const ref of ["D1", "D2", "D3", "D4"]) add(ref, led);
  const pin = (componentId, number) => ({componentId, pin: number});
  // Two outputs from each row of pins.
  [8, 9, 26, 27].forEach((output, i) => {
    nets.push({id: `a${i}`, pins: [pin("u1", output), pin(`R${i + 1}`, 1)]}, {id: `b${i}`, pins: [pin(`R${i + 1}`, 2), pin(`D${i + 1}`, 2)]});
  });
  nets.push({id: "gnd", pins: [pin("u1", 14), ...["D1", "D2", "D3", "D4"].map(ref => pin(ref, 1))]});
  const used = new Set(nets.flatMap(net => net.pins.filter(({componentId}) => componentId === "u1").map(({pin}) => pin)));
  project.requirements.unused = components[0].pins.filter(({pin}) => !used.has(pin)).map(({pin: number}) => pin("u1", number));
  return project;
}

test("Auto-place adds a breadboard for a circuit one won't do, and none when that's turned off", () => {
  const project = twoSided(ALONE);
  const layout = autoplace(project, {effort: "fast"});
  assert.deepEqual([layout.board?.arrangement, layout.board?.gap], [["A", "B"], 3]);
  assert.equal(layout.unplaced.length, 0);
  const placed = withPlacement(project, layout);
  assert.equal(placed.version, 17);
  assert.deepEqual(partsAcross(placed), ["U1"]);
  const route = autoroute(placed, {effort: "fast"});
  assert.deepEqual([route.stats.hidden, route.over], [0, []]);
  const wired = withAdditions(placed, route.wires, route.cuts);
  assert.equal(validateRequirements(wired).status, "match");
  assert.deepEqual(checkBoard(wired).filter(p => p.level === "error"), []);
  assert.equal(new Set(route.wires.flatMap(({from, to}) => [from.join(), to.join()])).size, 2 * route.wires.length);

  const kept = autoplace(project, {effort: "fast", addBreadboards: false});
  assert.equal(kept.board, undefined);
  const onOne = withPlacement(project, kept);
  assert.deepEqual(onOne.board, project.board);

  // There the ESP32 covers every hole beside its pins on one side, so wires go in under it, before it.
  const under = autoroute(onOne, {effort: "fast"});
  assert.deepEqual([under.over, couldGoAcross(onOne, under.over)], [["U1"], ["U1"]]);
  assert.ok(under.stats.hidden > 0);
  const built = withAdditions(onOne, under.wires, under.cuts);
  assert.equal(validateRequirements(built).status, "match");
  const covered = new Set(partPins(built).find(({ref}) => ref === "U1").coveredHoles.map(String));
  const order = buildSteps(built).flatMap(step => step.items);
  const hidden = order.flatMap((item, i) => {
    const wire = item.kind === "wire" && built.wires[item.index];
    return wire && [wire.from, wire.to].some(at => covered.has(String(at))) ? [i] : [];
  });
  assert.equal(hidden.length, under.stats.hidden);
  assert.ok(hidden.every(i => i < order.findIndex(item => item.kind === "part" && item.ref === "U1")));
});

// Shift registers in a chain, each with eight LEDs and their resistors.
function shiftRegisters(setup, count) {
  const project = blank(0, setup);
  const {name, category, widthPin, heightPin, pinDescription} = IC_DEFINITIONS.find(def => def.id === "74hc595");
  const components = [], nets = [];
  const add = (ref, part, pins) => components.push({id: ref, ref, name: ref, pins: Array.from({length: pins}, (_, i) => ({pin: i + 1})), part});
  const pin = (componentId, number) => ({componentId, pin: number});
  const join = (id, pins) => nets.push({id, pins});
  const chips = Array.from({length: count}, (_, i) => `U${i + 1}`);
  chips.forEach((chip, c) => {
    add(chip, {kind: "ic", name, category, widthPin, heightPin, pinDescription}, 16);
    if (c) join(`chain${c}`, [pin(chips[c - 1], 9), pin(chip, 14)]);
    [15, 1, 2, 3, 4, 5, 6, 7].forEach((output, i) => {
      const n = c * 8 + i + 1;
      add(`R${n}`, {kind: "standard-component", definitionId: "resistor", value: "330"}, 2);
      add(`D${n}`, {kind: "standard-component", definitionId: "led"}, 2);
      join(`a${n}`, [pin(chip, output), pin(`R${n}`, 1)]);
      join(`b${n}`, [pin(`R${n}`, 2), pin(`D${n}`, 2)]);
    });
  });
  const all = numbers => chips.flatMap(chip => numbers.map(number => pin(chip, number)));
  join("vcc", all([10, 16]));
  join("clock", all([11]));
  join("latch", all([12]));
  join("gnd", [...all([8, 13]), ...components.filter(({ref}) => ref.startsWith("D")).map(({ref}) => pin(ref, 1))]);
  project.requirements = {validate: true, components, nets, unused: count ? [pin("U1", 14), pin(chips[count - 1], 9)] : []};
  return project;
}

test("Auto-place gives each chip a board with room for its own parts, beside it", () => {
  const project = shiftRegisters({arrangement: ["AB", "CD"], gap: 2}, 4);
  const layout = autoplace(project, {effort: "fast", spacing: "normal"});
  assert.deepEqual([layout.unplaced, layout.board], [[], undefined]);
  const placed = withPlacement(project, layout);
  const on = new Map(partPins(placed).map(({ref, pins}) => [ref, breadboardAt(placed.board, pins[0].at).label]));
  assert.equal(new Set(["U1", "U2", "U3", "U4"].map(ref => on.get(ref))).size, 4);
  const strays = Array.from({length: 32}, (_, i) => i + 1).filter(n => on.get(`R${n}`) !== on.get(`U${Math.ceil(n / 8)}`));
  assert.ok(strays.length <= 2, `R${strays.join(", R")} on another board than their chip`);
});

test("Auto-place keeps parts to the breadboards asked for, adding those that aren't there yet", () => {
  const project = shiftRegisters(ALONE, 2);
  const boards = {U1: "B", U2: "A", R1: "A", D1: "A"};
  const layout = autoplace(project, {effort: "fast", spacing: "normal"}, {boards});
  assert.deepEqual([layout.unplaced, layout.board?.arrangement], [[], ["A", "B"]]);
  const placed = withPlacement(project, layout);
  const on = new Map(partPins(placed).map(({ref, pins}) => [ref, breadboardAt(placed.board, pins[0].at).label]));
  assert.deepEqual(Object.fromEntries(Object.keys(boards).map(ref => [ref, on.get(ref)])), boards);
  // With none to be added, there's nowhere for the ones meant for it.
  const kept = autoplace(project, {effort: "fast", addBreadboards: false}, {ids: ["U1", "U2"], boards});
  assert.deepEqual([kept.board, kept.unplaced], [undefined, [{id: "U1", ref: "U1", reason: "no-room"}]]);
});

test("A row of header pins turns to plug in, and a part no breadboard takes is told apart from one with no room", () => {
  const header = (ref, rows, cols) => ({
    id: ref, ref, name: "Pin header", pins: Array.from({length: rows * cols}, (_, i) => ({pin: i + 1})),
    part: {kind: "advanced-component", definitionId: "header-pins", rows, cols},
  });
  const project = blank(0, ALONE);
  project.requirements = {validate: true, components: [header("J1", 4, 1), header("J2", 2, 2)], nets: [], unused: []};
  const layout = autoplace(project, {effort: "fast"});
  assert.deepEqual([layout.board, layout.unplaced], [undefined, [{id: "J2", ref: "J2", reason: "wont-plug-in"}]]);
  assert.deepEqual([layout.stats.placed, layout.stats.toPlace], [1, 2]);
  const [{pins}] = partPins(withPlacement(project, layout));
  assert.deepEqual(pins.map(({pin, at}) => [pin, at[0] - pins[0].at[0], at[1] - pins[0].at[1]]), [[1, 0, 0], [2, 1, 0], [3, 2, 0], [4, 3, 0]]);

  // On a perfboard both go on, the block's pins numbered as they were planned.
  const soldered = autoplace({...project, version: 8, board: {type: "perfboard", cols: 24, rows: 18}}, {effort: "fast"});
  assert.deepEqual(soldered.unplaced, []);
  const {rows, cols, rotation} = soldered.parts.find(({entry}) => entry.ref === "J2").entry;
  assert.deepEqual([rows, cols, rotation], [2, 2, 0]);
});

test("Auto-place adds no breadboard where one is enough, or for a part that fits on none", () => {
  const nano = moduleProject("arduino-nano", 0, [], ALONE);
  const layout = autoplace(nano, {effort: "fast"});
  assert.equal(layout.parts.length, 1);
  assert.equal(layout.board, undefined);
  const long = autoplace(moduleProject("esp32-devkitc-38", 0, [], {size: "mini", ...ALONE}), {effort: "fast"});
  assert.deepEqual(long.unplaced.map(({ref, reason}) => [ref, reason]), [["U1", "no-room"]]);
  assert.equal(long.board, undefined);
});

test("Boards added under a circuit leave it where it was", () => {
  const project = blank(0, ALONE);
  project.placedStandardComponents = [{ref: "R1", definitionId: "resistor", from: [3, 4], to: [7, 4]}];
  project.wires = [{from: [3, 5], to: [2, 16]}];
  for (const arrangement of [["A", "B", "C"], ["AB"], ["AB", "CD"], ["ACBD"]]) {
    const more = onBreadboards(project, {size: "half", arrangement, gap: 2});
    assert.equal(more.version, 17);
    assert.deepEqual([more.placedStandardComponents, more.wires], [project.placedStandardComponents, project.wires]);
  }
});

test("Boards are added to the right and below, and keep their places and letters as others come and go", () => {
  const spots = setup => freeSpots(setup).map(({across, down}) => `${across},${down}`);
  const alone = {size: "half"};
  assert.deepEqual(spots(alone), ["1,0", "0,1"]);
  const right = withBreadboardAt(alone, {across: 1, down: 0});
  assert.deepEqual(right.arrangement, ["AB"]);
  assert.deepEqual(spots(right), ["2,0", "0,1", "1,1"]);
  const corner = withBreadboardAt(right, {across: 0, down: 1});
  assert.deepEqual(corner.arrangement, ["AB", "C"]);
  assert.deepEqual(spots(corner), ["2,0", "1,1", "0,2"]);
  const four = withBreadboardAt(corner, {across: 1, down: 1});
  assert.deepEqual(four.arrangement, ["AB", "CD"]);
  assert.deepEqual(spots(four), []);
  // Under A's own column: B is to the right of A still.
  assert.deepEqual(withBreadboardAt({size: "half", arrangement: ["A", "B"]}, {across: 1, down: 0}).arrangement, ["AC", "B"]);
  // The next goes below, in the shortest column, unless it's told where.
  assert.deepEqual([alone, right, corner, {size: "half", arrangement: ["A", "B"]}].map(nextSpot),
    [{across: 0, down: 1}, {across: 0, down: 1}, {across: 1, down: 1}, {across: 0, down: 2}]);

  const without = (arrangement, letter) => breadboardBoard(withoutBreadboard({size: "half", arrangement, gap: 2}, letter));
  assert.deepEqual(without(["AB", "CD"], "A").arrangement, [" B", "CD"]);
  assert.deepEqual(without(["AB", "C"], "C"), breadboardBoard({size: "half", arrangement: ["AB"]}));
  assert.deepEqual(without([" B", "C"], "C"), breadboardBoard("half"));
  // The letter of one that's gone is the next one's.
  assert.deepEqual(withBreadboardAt({size: "half", arrangement: [" B", "CD"]}, {across: 0, down: 0}).arrangement, ["AB", "CD"]);

  // One that moves keeps its letter, whichever are free.
  const row = {size: "half", arrangement: ["AC"]};
  const moved = breadboardBoard(withBreadboardMoved(row, "C", {across: 0, down: 1}));
  assert.deepEqual(moved.arrangement, ["A", "C"]);
  assert.deepEqual(movedBreadboard(row, moved), {letter: "C", below: "A"});
  assert.equal(movedBreadboard(row, withBreadboardAt(row)), undefined);
});

test("An arrangement is read as it's meant or not at all, and the grid is worked out from it", () => {
  assert.deepEqual(readArrangement(["", " AB  ", "", " C"]), ["AB", "C"]);
  assert.deepEqual(readArrangement(["A", " B"]), ["A", " B"]);
  for (const wrong of [undefined, "AB", [], [""], ["A"], ["AA"], ["ab"], ["AB", 3], ["ABCDE"]]) assert.equal(readArrangement(wrong), undefined);
  const grid = (arrangement, gap) => {
    const {cols, rows, ...rest} = breadboardBoard({size: "half", arrangement, gap});
    return [cols, rows, rest.gap];
  };
  assert.deepEqual(grid(["AB"], 3), [64, 18, undefined]);
  assert.deepEqual(grid(["AB", "C"], 3), [64, 39, 3]);
  assert.deepEqual(grid(["ABCD"]), [128, 18, undefined]);

  // How many there are, from files before boards could stand beside each other.
  const read = board => readProjectFile(JSON.parse(JSON.stringify({...blank(), board}))).project.board;
  const old = {type: "breadboard", size: "half", cols: 32, rows: 38};
  assert.deepEqual(read({...old, count: 2, gap: 2}), blank().board);
  for (const count of [1, 9, -1, 2.5, "2"]) assert.deepEqual(read({...old, count, gap: 2}), breadboardBoard("half"));
  const corner = breadboardBoard({size: "full", arrangement: ["AB", " C"], gap: 1});
  assert.deepEqual(read(corner), corner);
});

test("Boards beside each other have strips, rails and names of their own", () => {
  const project = blank(0, {arrangement: ["AB", " C"]});
  const {board} = project;
  assert.equal(boardHoles(board).length, 1200);
  assert.deepEqual([[5, 14], [37, 14], [37, 0], [37, 18 + 14], [31, 5], [32, 5], [40, 8], [5, 20], [64, 3], [5, -1]].map(at => holeName(board, at)),
    ["A:a5", "B:a5", "B:top +5", "C:a5", "A's edge", "B's edge", "B's channel at 8", "the space between boards", "the edge", "the edge"]);
  assert.deepEqual([0, 1, 30, 31, 32, 33, 62, 63].map(col => columnLabel(board, col)), ["", "1", "30", "", "", "1", "30", ""]);
  assert.deepEqual([0, 1, 2, 3, 14, 18, 19, 21].map(row => rowLabel(board, row)), ["+", "−", "", "j", "a", "+", "−", "j"]);
  assert.equal(hasHole(board, [5, 21]), false);
  assert.deepEqual(breadboardStripAt(board, [37, 12]), [10, 11, 12, 13, 14].map(r => [37, r]));
  assert.deepEqual(breadboardStripAt(board, [37, 0]).slice(0, 2), [[34, 0], [35, 0]]);

  // The same column and the same rail of two boards aren't joined until they're wired.
  const alone = singleContact(board, [[5, 14], [37, 14], [5, 0], [37, 0]]);
  assert.ok([[5, 14], [37, 14], [5, 0], [37, 0]].every(alone));
  project.wires = [{from: [5, 14], to: [5, 0]}, {from: [37, 14], to: [37, 0]}];
  assert.equal(computeNets(project).nets.length, 2);
  project.wires.push({from: [30, 0], to: [34, 0]});
  const nets = computeNets(project);
  assert.equal(nets.nets.length, 1);
  assert.equal(nets.netAt([5, 10]), nets.netAt([37, 10]));
  assert.deepEqual(checkBoard(project).filter(p => p.level === "error"), []);
});

test("Each board takes what's on it along to where it stands next", () => {
  const project = blank(2, {arrangement: ["AB", "C"], offBoardSpace: 0});
  project.board.offBoardSpace = 10;
  const resistor = (ref, col, row) => ({ref, definitionId: "resistor", from: [col, row], to: [col + 4, row]});
  project.placedStandardComponents = [resistor("R1", 3, 4), resistor("R2", 32 + 3, 4), resistor("R3", 3, 24), resistor("R4", 68, 5)];
  // From B to C over the place without a board, and from B to what's off the board beside it.
  project.wires = [{from: [35, 14], via: [[35, 28]], to: [8, 28 - 5]}, {from: [39, 5], to: [68, 5]}];
  const refs = entries => entries.placedStandardComponents.map(({ref, from}) => [ref, ...from]);

  // Another size: each at its own number.
  const full = resizedBreadboard(project, {...project.board, size: "full"});
  assert.deepEqual(full.dropped, {parts: 0, wires: 0, notes: 0});
  assert.deepEqual(refs(full.entries), [["R1", 3, 4], ["R2", 65 + 3, 4], ["R3", 3, 24], ["R4", 68 + 66, 5]]);
  assert.deepEqual(full.entries.wires[0], {from: [68, 14], to: [8, 23], via: [[68, 28]]});
  assert.equal(holeName(full.entries.board, [68, 4]), holeName(project.board, [35, 4]));

  // Without A nothing moves, as C still stands below its place.
  const without = resizedBreadboard(project, withoutBreadboard(project.board, "A"));
  assert.deepEqual(without.entries.board.arrangement, [" B", "C"]);
  assert.deepEqual(without.dropped, {parts: 1, wires: 0, notes: 0});
  assert.deepEqual(refs(without.entries), [["R2", 35, 4], ["R3", 3, 24], ["R4", 68, 5]]);
  assert.deepEqual(without.entries.wires, project.wires);

  // B on its own, with what was off the board beside it.
  const only = resizedBreadboard(project, {size: "half", arrangement: ["B"]});
  assert.deepEqual(only.entries.board, breadboardBoard("half", 10));
  assert.deepEqual(refs(only.entries), [["R2", 3, 4], ["R4", 36, 5]]);
  assert.deepEqual(only.dropped, {parts: 2, wires: 1, notes: 0});

  // Another arrangement altogether: what's on each keeps the holes it was in.
  const names = entries => entries.placedStandardComponents.map(({ref, from}) => `${ref} ${holeName(entries.board, from)}`);
  const turned = resizedBreadboard(project, {size: "half", arrangement: ["CAB"]});
  assert.deepEqual(turned.dropped, {parts: 0, wires: 0, notes: 0});
  assert.deepEqual(names(turned.entries), ["R1 A:i3", "R2 B:i3", "R3 C:i3", "R4 the edge"]);
});

test("A part held over boards beside each other lands on the one it's over", () => {
  const {board} = blank(3, {arrangement: ["AB", "C"]});
  const free = () => true;
  const dual = (length, pitch) => [0, pitch].flatMap(row => Array.from({length}, (_, col) => [col, row]));
  const chip = dual(4, 3), esp32 = dual(15, 10);
  assert.deepEqual(landingPlace(board, chip, [32 + 6, 4], free), [32 + 6, 7]);
  // Over the ends of both: on the one its middle is over, against that end.
  assert.deepEqual(landingPlace(board, chip, [29, 7], free), [27, 7]);
  assert.deepEqual(landingPlace(board, chip, [31, 7], free), [33, 7]);
  // Past the last board's end, and beside the board below: on the nearest.
  assert.deepEqual(landingPlace(board, chip, [70, 7], free), [59, 7]);
  assert.deepEqual(landingPlace(board, chip, [34, 28], free), [27, 28]);
  // A wide dev board goes across a board and the one below it, and there's none below B.
  assert.deepEqual(landingPlace(board, esp32, [8, 12], free), [8, 14]);
  assert.deepEqual(landingPlace(board, esp32, [40, 12], free), [40, 4]);
});

test("Auto-place and Autoroute work across boards in both directions", () => {
  // A wide dev board goes across a board and the one below it: with nothing on them, the second moves
  // there; with a note on it, it stays, and another comes.
  for (const [pads, arrangement] of [[[], ["A", "B"]], [[{at: [40, 4], note: "Motor side"}], ["AB", "C"]]]) {
    const project = {...twoSided({arrangement: ["AB"]}), pads};
    const layout = autoplace(project, {effort: "fast"});
    assert.deepEqual([layout.board?.arrangement, layout.board?.gap, layout.unplaced], [arrangement, 3, []]);
    const placed = withPlacement(project, layout);
    assert.deepEqual([partsAcross(placed), placed.pads], [["U1"], pads]);
    const route = autoroute(placed, {effort: "fast"});
    const wired = withAdditions(placed, route.wires, route.cuts);
    assert.equal(validateRequirements(wired).status, "match");
    assert.deepEqual(checkBoard(wired).filter(p => p.level === "error"), []);
  }

  // Capacitors on one supply, two on each board: a jumper for each net from board to board.
  const pair = blank(0, {arrangement: ["AB"]});
  const refs = ["C1", "C2", "C3", "C4"];
  pair.placedStandardComponents = [3, 20, 35, 50]
    .map((col, i) => ({ref: refs[i], instanceId: refs[i], definitionId: "electrolytic-capacitor", from: [col, 4], to: [col + 2, 4]}));
  pair.requirements = {
    validate: true, unused: [],
    components: refs.map(ref => ({id: ref, ref, name: "Capacitor", pins: [{pin: 1}, {pin: 2}]})),
    nets: ["GND", "VCC"].map((name, i) => ({id: name, name, pins: refs.map(componentId => ({componentId, pin: i + 1}))})),
  };
  const routed = autoroute(pair, {effort: "fast"});
  const both = withAdditions(pair, routed.wires, routed.cuts);
  assert.equal(validateRequirements(both).status, "match");
  assert.deepEqual(checkBoard(both).filter(p => p.level === "error"), []);
  assert.equal(routed.wires.filter(({from, to}) => (from[0] < 32) !== (to[0] < 32)).length, 2);
  // A part may reach from one to the next too.
  pair.placedStandardComponents.push({ref: "R5", definitionId: "resistor", from: [29, 12], to: [33, 12]});
  assert.deepEqual(partsAcross(pair), ["R5"]);
});
