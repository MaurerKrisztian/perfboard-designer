import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";

// Use the editor's project, history and simulator switch without a canvas or worker.
const storage = new Map();
Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
}});
globalThis.matchMedia = () => ({matches: false});
globalThis.window = {clearTimeout, setTimeout};

// Let the real player fall back to its in-page solver.
const worker = {
  name: "no-worker", enforce: "pre",
  resolveId: id => id === "./worker?worker" ? "\0worker" : undefined,
  load: id => id === "\0worker" ? 'export default class { constructor() {throw new Error("No worker");} }' : undefined,
};
const vite = await createServer({
  configFile: false, plugins: [worker], server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/features/${name}.ts`);
const {setSimulating, simulationFailed, setSimulationPaused} = await load("simulation/simulate-mode");
const {SimulationState} = await load("simulation/simulation-state");
const {answerQuestion, openQuestion} = await load("ask-dialog");
const {subscribeEditor, notifyEditorChanged} = await load("editor-events");
const {createStoredProject, readStoredProjectFile} = await load("project/project-store");
const {openProject, saveNow} = await load("project/current-project");
const {getSaveJson} = await load("project/save-project");
const {undo, redo} = await load("project/undo-redo");
const {selectEverything} = await load("board-selection");
const {deleteSelection} = await load("delete-selection");

const {Canvas} = await vite.ssrLoadModule("/src/state/Canvas.ts");
const {pictures, sides} = await load("simulation/simulation-sides");
const {subscribeSimulation} = await load("simulation/simulation-events");
globalThis.document = new EventTarget();

// Record the intentional failures and let unexpected errors through.
const failures = [];
const logError = console.error;
console.error = (message, error) => {
  if (message === "Simulator stopped" || error?.message === "No worker") failures.push(error.message);
  else logError(message, error);
};
after(() => { console.error = logError; });

function until(subscribe, ready) {
  return new Promise(resolve => {
    const unsubscribe = subscribe(() => {
      if (!ready()) return;
      unsubscribe();
      resolve();
    });
  });
}

test("A simulator startup error turns simulation off and shows just one notice", async () => {
  globalThis.requestAnimationFrame = () => { throw new Error("Cannot start"); };
  const notice = until(subscribeEditor, openQuestion);
  setSimulating(true);
  await notice;
  assert.equal(openQuestion().title, "Simulator stopped");
  assert.equal(SimulationState.on, false);
  simulationFailed(new Error("Overlay failed too"));
  answerQuestion("");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(openQuestion(), undefined);
  assert.deepEqual(failures.splice(0), ["Cannot start"]);
});

test("The running circuit follows undo between net refreshes and preserves history on failure", {timeout: 5000}, async () => {
  const {id} = createStoredProject("Blinker", readFileSync("examples/perfboard-555-blinker.json", "utf8"));
  assert.ok(openProject(id));
  const original = getSaveJson();
  const saved = () => JSON.parse(readStoredProjectFile(id));
  const built = count => until(subscribeSimulation, () => sides.get("board")?.runner.project?.wires.length === count);
  let frame;
  globalThis.requestAnimationFrame = draw => { frame = draw; return 1; };
  globalThis.cancelAnimationFrame = () => { frame = undefined; };
  pictures.set("board", {show() {}, clear() {throw new Error("Cannot draw");}});
  const started = built(original.wires.length);
  setSimulating(true);
  await started;
  // No canvas is attached, so send the redraw notifications ourselves.
  notifyEditorChanged();
  const empty = built(0);
  selectEverything();
  deleteSelection();
  notifyEditorChanged();
  await empty;
  saveNow();
  assert.equal(saved().wires.length, 0);
  const restored = built(original.wires.length);
  undo();
  notifyEditorChanged();
  await restored;
  setSimulationPaused(true);
  SimulationState.pick = {says: "Pick a wire", done() {}};
  const notice = until(subscribeEditor, openQuestion);
  // A hidden board clears its overlay in the frame callback, outside React.
  Canvas.c = {getBoundingClientRect: () => ({width: 0})};
  frame(performance.now());
  Canvas.c = undefined;
  await notice;
  answerQuestion("");
  assert.equal(SimulationState.on, false);
  assert.equal(SimulationState.paused, false);
  assert.equal(SimulationState.pick, undefined);
  assert.equal(sides.size, 0);
  assert.equal(frame, undefined);
  assert.deepEqual(failures.splice(0), ["No worker", "Cannot draw"]);
  saveNow();
  assert.equal(JSON.stringify(saved().wires), JSON.stringify(original.wires));
  redo();
  saveNow();
  assert.equal(saved().wires.length, 0);
});
