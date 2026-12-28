import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";

// Boards laid out on a footprint the catalog had wrong: they open unchanged and say so, and are put right
// only when asked, as one step, with every connection kept.

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {FOOTPRINT_CORRECTIONS} = await load("parts/footprint-corrections");
const {advancedDefinitionFor, newFootprint} = await load("parts/custom-parts");
const {checkBoard} = await load("project-file/board-checks");
const {correctFootprint, outdatedFootprints} = await load("project-file/footprint-fix");
const {emptyBreadboard, layoutProject} = await load("project-file/layouts");
const {computeNets} = await load("project-file/nets");
const {partPins} = await load("project-file/pin-positions");
const {problemText} = await load("project-file/problem-text");
const {readProjectFile} = await load("project-file/read-project-file");
const {fileVersionFor} = await load("project-file/project-file");

const part = (definitionId, more = {}) => ({ref: "X1", instanceId: "x1", definitionId, at: [14, 16], rotation: 0, rows: 1, cols: 1, ...more});
const board = (parts, more = {}) => readProjectFile({
  version: 16, board: {type: "perfboard", cols: 40, rows: 40}, pads: [], wires: [],
  placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: parts, customIcs: [], ...more,
}).project;
const outdated = project => checkBoard(project).filter(problem => problem.kind === "footprint-outdated");
const pinsOf = (project, ref = "X1") => partPins(project).find(placed => placed.ref === ref).pins.map(pin => pin.at);
const joined = project => computeNets(project).nets.map(net => net.pins.map(pin => `${pin.ref}.${pin.pin}`).sort().join(" ")).sort();
const wiresTo = pins => pins.map((from, i) => ({from, to: [2 + i, 2], color: "#ff0000"}));

const PINS_MOVED = Object.entries(FOOTPRINT_CORRECTIONS).filter(([, {wrong}]) => wrong === "pins").map(([id]) => id);

test("Every corrected part's old picture is kept, for boards that still have it", () => {
  for (const [id, {was}] of Object.entries(FOOTPRINT_CORRECTIONS)) {
    if (was.iconFile) assert.ok(existsSync(new URL(`../assets/icons/components/${was.iconFile}`, import.meta.url)), id);
  }
});

test("Old parts keep their layout, with errors for pins and orientation and warnings for clearance", () => {
  for (const id of Object.keys(FOOTPRINT_CORRECTIONS)) {
    const old = board([part(id)]);
    assert.equal(old.placedAdvancedComponents[0].footprint, undefined, id);
    const [problem, ...others] = outdated(old);
    assert.equal(others.length, 0, id);
    const orientation = ["hc-05", "gps-neo6m", "pir-hc-sr501", "micro-usb-breakout", "phone-jack-mono", "phone-jack-stereo"];
    assert.equal(problem.level, PINS_MOVED.includes(id) || orientation.includes(id) ? "error" : "warning", id);
    const {title, detail} = problemText(problem, old);
    assert.match(title, /X1/, id);
    assert.ok(detail, id);
    assert.deepEqual(outdatedFootprints(old), ["X1"], id);
    // A new one has nothing to say.
    const now = board([part(id, newFootprint({definitionId: id}))]);
    assert.deepEqual(outdated(now), [], id);
    assert.equal(correctFootprint(now, "X1"), undefined, id);
  }
  assert.equal(correctFootprint(board([part("push-button")]), "X1"), undefined);
  assert.deepEqual(outdated(board([part("push-button")])), []);
});

test("Putting one right moves no pin where only its body was wrong, at every rotation", () => {
  for (const [id, {wrong}] of Object.entries(FOOTPRINT_CORRECTIONS)) {
    if (wrong !== "body") continue;
    for (const rotation of [0, 90, 180, 270]) {
      const plain = board([part(id, {rotation})]);
      const old = {...plain, wires: wiresTo(pinsOf(plain))};
      const {project} = correctFootprint(old, "X1");
      assert.deepEqual(pinsOf(project), pinsOf(old), `${id} at ${rotation}°`);
      assert.deepEqual(project.wires, old.wires, id);
      assert.deepEqual(outdated(project), [], id);
      assert.deepEqual(old.placedAdvancedComponents[0].footprint, undefined, "the board given is left alone");
    }
  }
});

test("Where pins move, each keeps its number, name and connections, and its wires follow, at every rotation", () => {
  assert.deepEqual(PINS_MOVED.sort(), ["battery-2xaa", "mp1584-module", "mt3608-module"]);
  for (const id of PINS_MOVED) {
    for (const rotation of [0, 90, 180, 270]) {
      const where = `${id} at ${rotation}°`;
      const header = {ref: "J1", instanceId: "j1", definitionId: "header-pins", at: [2, 2], rotation: 0, rows: 1, cols: 4};
      // In the middle of a board with room all round.
      const plain = board([part(id, {rotation, at: [40, 40]}), header], {board: {type: "perfboard", cols: 80, rows: 80}});
      const old = {...plain, wires: wiresTo(pinsOf(plain))};
      const fix = correctFootprint(old, "X1");
      assert.ok(fix.project, `${where}: ${fix.refused}`);
      assert.deepEqual(joined(fix.project), joined(old), where);
      assert.ok(joined(old).some(net => /J1/.test(net) && /X1/.test(net)), where);
      assert.deepEqual(fix.project.wires.map(({from}) => from), pinsOf(fix.project), where);
      assert.notDeepEqual(pinsOf(fix.project), pinsOf(old), where);
      assert.deepEqual(outdated(fix.project), [], where);
      assert.deepEqual(advancedDefinitionFor(fix.project.placedAdvancedComponents[0]).pinLabels, advancedDefinitionFor(old.placedAdvancedComponents[0]).pinLabels);
    }
  }
});

test("On a stripboard and a breadboard the pins' strips keep joining just what they did", () => {
  for (const id of PINS_MOVED) {
    for (const rotation of [0, 90]) {
      const entry = part(id, {rotation, at: [30, 20]});
      const boards = ["horizontal", "vertical"].map(strips => board([entry], {board: {type: "stripboard", cols: 60, rows: 60, strips}}));
      const onBreadboard = part(id, {rotation, at: [30, rotation ? 6 : 9]});
      boards.push(layoutProject(board([], {breadboard: {...emptyBreadboard("full"), placedAdvancedComponents: [onBreadboard]}}), "breadboard"));
      for (const old of boards) {
        const {project, refused} = correctFootprint(old, "X1");
        assert.ok(project, `${id} at ${rotation}°: ${refused}`);
        assert.deepEqual(joined(project), joined(old), id);
        assert.deepEqual(outdated(project), [], id);
      }
    }
  }
});

test("It's refused, changing nothing, where only its owner can say what to do", () => {
  const swapped = board([part("mp1584-module", {pinDescription: {1: "VIN"}})]);
  assert.deepEqual(correctFootprint(swapped, "X1"), {refused: "own-pin-names"});
  const plain = board([part("battery-2xaa", {at: [30, 20]})]);
  const noted = {...plain, pads: [{at: pinsOf(plain)[1], note: "to the switch"}]};
  assert.deepEqual(correctFootprint(noted, "X1"), {refused: "hole-note"});
  // Wires in every hole of a board leave nowhere to go.
  const taken = new Set(pinsOf(plain).map(String));
  const wires = [];
  for (let x = 0; x < 40; x += 2) for (let y = 0; y < 40; y++) {
    if (!taken.has(`${x},${y}`) && !taken.has(`${x + 1},${y}`)) wires.push({from: [x, y], to: [x + 1, y], color: "#00ff00"});
  }
  assert.deepEqual(correctFootprint({...plain, wires}, "X1"), {refused: "no-room"});
});

test("A bigger body that now takes in another part is put right and reported", () => {
  const id = "fuse-holder";
  const neighbour = {ref: "J1", instanceId: "j1", definitionId: "header-pins", at: [16, 13], rotation: 0, rows: 1, cols: 4};
  const crowded = board([part(id, {at: [14, 15]}), neighbour]);
  assert.ok(!checkBoard(crowded).some(problem => problem.kind === "parts-overlap"));
  const {project, news} = correctFootprint(crowded, "X1");
  assert.deepEqual(outdated(project), []);
  assert.ok(news.some(problem => problem.kind === "parts-overlap"));
});

test("The file keeps which footprint a part has, and only a part with one has it", () => {
  for (const id of Object.keys(FOOTPRINT_CORRECTIONS)) {
    const now = board([part(id, {footprint: 2})]);
    assert.equal(now.placedAdvancedComponents[0].footprint, 2, id);
    // An editor from before would put moved pins in the wrong holes, so it mustn't open them.
    assert.equal(fileVersionFor(now) >= 18, PINS_MOVED.includes(id), id);
    assert.ok(fileVersionFor(board([part(id)])) < 18, id);
  }
  for (const footprint of [1, 3, "2", true, null]) {
    assert.equal(board([part("transistor", {footprint})]).placedAdvancedComponents[0].footprint, undefined);
  }
  assert.equal(board([part("push-button", {footprint: 2})]).placedAdvancedComponents[0].footprint, undefined);
});

test("In the editor it's one step to undo, and opening and saving an old board changes nothing", async () => {
  Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {getItem: () => null, setItem() {}, removeItem() {}}});
  globalThis.matchMedia = () => ({matches: false});
  globalThis.window = {clearTimeout, setTimeout};
  const {loadProject} = await load("features/project/load-project");
  const {getSaveJson} = await load("features/project/save-project");
  const {fixFootprints} = await load("features/footprint-fix");
  const {undo, redo} = await load("features/project/undo-redo");
  const plain = board([
    part("battery-2xaa", {ref: "BT1", instanceId: "b", at: [35, 20]}), part("transistor", {ref: "Q1", instanceId: "q", at: [4, 30]}), part("dht22", {ref: "U1", instanceId: "u", at: [20, 32]}),
  ]);
  loadProject({...plain, wires: [{from: pinsOf(plain, "BT1")[1], to: [2, 2], color: "#123456"}]});
  const original = getSaveJson();
  assert.ok(original.placedAdvancedComponents.every(entry => !("footprint" in entry) || entry.footprint === undefined));
  assert.ok(original.version < 18);

  fixFootprints(["Q1"]);
  assert.deepEqual(outdatedFootprints(getSaveJson()).sort(), ["BT1", "U1"]);
  undo();
  assert.deepEqual(getSaveJson(), original);

  fixFootprints();
  const fixed = getSaveJson();
  assert.deepEqual(outdatedFootprints(fixed), []);
  assert.equal(fixed.version, 18);
  assert.deepEqual(fixed.wires[0].from, pinsOf(fixed, "BT1")[1]);
  assert.deepEqual(joined(fixed), joined(original));
  undo();
  assert.deepEqual(getSaveJson(), original);
  redo();
  assert.deepEqual(getSaveJson(), fixed);
  loadProject(fixed);
  assert.deepEqual(getSaveJson(), fixed);
});
