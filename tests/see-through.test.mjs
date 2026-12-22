import assert from "node:assert/strict";
import {after, beforeEach, test} from "node:test";
import {createServer} from "vite";

// Use the editor's project loader and selection actions without attaching a canvas.
const storage = new Map();
Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
}});
globalThis.matchMedia = () => ({matches: false});

const vite = await createServer({
  configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {setSelectionSeeThrough, toggleSeeThroughAll, trackSeeThrough} = await load("features/see-through");
const {openProject} = await load("features/project/current-project");
const {createStoredProject, readSeeThroughParts} = await load("features/project/project-store");
const {getSaveJson} = await load("features/project/save-project");
const {topPartAt} = await load("features/placed-parts");
const {availableActions} = await load("ui/board/selection-actions");
const {PartState} = await load("state/PartState");
const {SelectionState} = await load("state/SelectionState");
const {SeeThroughState} = await load("state/SeeThroughState");
const {BuildState} = await load("state/BuildState");
const {Canvas} = await load("state/Canvas");
const {gridToPx} = await load("project-file/grid");

globalThis.window = {clearTimeout};
trackSeeThrough();
Canvas.drawingPerCssPx = () => 1;
const file = JSON.stringify({
  version: 16, board: {type: "perfboard", cols: 36, rows: 24}, pads: [], wires: [], customIcs: [], placedIcs: [],
  placedAdvancedComponents: [{ref: "DS1", definitionId: "lcd-1602", instanceId: "lcd", at: [4, 5], rotation: 0, rows: 1, cols: 1}],
  placedStandardComponents: [{ref: "R1", definitionId: "resistor", instanceId: "res", from: [10, 13], to: [10, 17]}],
});
const hit = (col, row) => topPartAt(gridToPx(col), gridToPx(row))?.ref;
const actions = () => availableActions().filter(action => action === "see-through" || action === "make-solid");
let id;
beforeEach(() => {
  BuildState.on = false;
  SeeThroughState.all = false;
  id = createStoredProject("Display", file).id;
  assert.ok(openProject(id));
});

test("The first hit after switching projects uses that project's settings, even with identical part IDs", () => {
  const other = createStoredProject("Copy", file).id;
  SelectionState.select(PartState.parts, []);
  setSelectionSeeThrough(true);
  assert.equal(hit(11, 11), undefined);
  assert.ok(openProject(other));
  assert.equal(hit(11, 11), "DS1");
  assert.ok(openProject(id));
  assert.equal(hit(11, 11), undefined);
  assert.deepEqual(readSeeThroughParts(other), []);
});

test("A transparent LCD passes clicks to parts and holes but keeps its pins and edges", () => {
  const snapshot = getSaveJson();
  const lcd = PartState.parts.find(part => part.ref === "DS1");
  SelectionState.select([lcd], []);
  assert.equal(hit(10, 15), "DS1");
  setSelectionSeeThrough(true);
  assert.equal(hit(10, 15), "R1");
  assert.equal(hit(11, 11), undefined);
  assert.equal(hit(6, 5), "DS1");
  assert.equal(hit(1, 11), "DS1");
  assert.deepEqual(getSaveJson(), snapshot);
  BuildState.on = true;
  assert.equal(hit(10, 15), "DS1");
  BuildState.on = false;
  setSelectionSeeThrough(false);
  assert.equal(hit(10, 15), "DS1");
});

test("The board switch leaves two-lead controls available and preserves individual module choices", () => {
  const lcd = PartState.parts.find(part => part.ref === "DS1");
  const resistor = PartState.parts.find(part => part.ref === "R1");
  SelectionState.select([lcd], []);
  setSelectionSeeThrough(true);
  toggleSeeThroughAll();
  assert.deepEqual(actions(), []);
  SelectionState.select([resistor], []);
  assert.deepEqual(actions(), ["see-through"]);
  SelectionState.select(PartState.parts, []);
  assert.deepEqual(actions(), ["see-through"]);
  setSelectionSeeThrough(true);
  assert.deepEqual(actions(), ["make-solid"]);
  setSelectionSeeThrough(false);
  assert.deepEqual(readSeeThroughParts(id), ["lcd"]);
  toggleSeeThroughAll();
  assert.equal(hit(10, 15), "R1");
  assert.deepEqual(actions(), ["see-through", "make-solid"]);
});
