import type {IDot} from "../interfaces/dot.interface";
import type {IChange} from "../interfaces/change.interface";
import type {Part} from "../interfaces/placed-part.interface";
import {GridPos, gridToPx} from "../project-file/grid";
import type {ProjectFile} from "../project-file/project-file";
import type {AutoplaceResult} from "../project-file/autoplace/autoplace";
import {AutoplaceOptions, DEFAULT_AUTOPLACE_OPTIONS, readAutoplaceOptions} from "../project-file/autoplace/options";
import type {AutorouteOptions} from "../project-file/autoroute/options";
import {AutoplaceOutcome, AutoplaceState} from "../state/AutoplaceState";
import {AutorouteState} from "../state/AutorouteState";
import {BoardState} from "../state/BoardState";
import {HistoryState} from "../state/HistoryState";
import {ProjectState} from "../state/ProjectState";
import {RequirementsState} from "../state/RequirementsState";
import {SelectionState} from "../state/SelectionState";
import {isPlacementTool, ToolState} from "../state/ToolState";
import {reportUsage} from "./analytics";
import {tell} from "./ask-dialog";
import {routeRequiredNets} from "./autoroute";
import {setActiveTool} from "./active-tool";
import {buildDotIndex, dotPositionKey} from "./dot-lookup";
import {redrawCanvas} from "./draw-canvas";
import {notifyEditorChanged} from "./editor-events";
import {requiredPartsToPlace} from "./parts-to-place";
import {placeNewParts} from "./placed-parts";
import {partFromEntry} from "./project/board-entries";
import {boardSnapshot} from "./project/save-project";
import {undo} from "./project/undo-redo";
import AutoplaceWorker from "./autoplace-worker?worker";

// The auto-placer in the editor: To place's Auto-place puts every part waiting on the board in one
// click (or one part, from its row), with the settings the Auto-place settings dialog keeps here.
// It lays out a snapshot of the board in a worker (autoplace-worker.ts), so the page stays
// responsive and the run can be stopped, then adds the parts it placed (and a stripboard's cuts) as
// one undoable step; if the board changed meanwhile it adds nothing. With Wire it too on, the
// autorouter wires the board next, as a step of its own. The placer itself is pure, in
// project-file/autoplace/. It's optional all the way: placing parts by hand works as before, and
// nothing is placed unasked.

// What the worker is asked, and what it answers.
export interface AutoplaceJob {
  project: ProjectFile;
  options: AutoplaceOptions;
  route: AutorouteOptions;
  ids?: string[];
  seed: number;
}

export type AutoplaceReply =
  | {type: "progress"; done: number}
  | {type: "result"; result: AutoplaceResult}
  | {type: "error"; message: string};

const STORAGE_KEY = "autoplace_settings";

export function restoreAutoplaceSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    const raw = JSON.parse(stored);
    AutoplaceState.settings = readAutoplaceOptions(raw);
    if (typeof raw?.thenRoute === "boolean") AutoplaceState.thenRoute = raw.thenRoute;
  } catch (e) {
    console.error("Failed to load the auto-place settings from localStorage", e);
  }
}

export function setAutoplaceSettings(next: AutoplaceOptions, thenRoute: boolean) {
  AutoplaceState.settings = readAutoplaceOptions(next);
  AutoplaceState.thenRoute = thenRoute;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({...AutoplaceState.settings, thenRoute}));
  } catch (e) {
    console.error("Failed to save the auto-place settings to localStorage", e);
  }
  notifyEditorChanged();
}

export function resetAutoplaceSettings() {
  setAutoplaceSettings(DEFAULT_AUTOPLACE_OPTIONS, true);
}

// The worker, kept between runs, and the run waiting on it.
let worker: Worker | undefined;
let waiting: {reject: (err: Error) => void} | undefined;

class Stopped extends Error {}

function placeInWorker(job: AutoplaceJob, onProgress: (done: number) => void): Promise<AutoplaceResult> {
  return new Promise((resolve, reject) => {
    const here = () => {
      // No worker to be had: placed here instead, the placer loaded only then. Stopped meanwhile,
      // the promise has settled already, so what it finds is dropped.
      waiting = {reject};
      import("../project-file/autoplace/autoplace").then(({autoplace}) => {
        resolve(autoplace(job.project, job.options, {ids: job.ids, seed: job.seed, route: job.route, onProgress}));
      }).catch((err: unknown) => reject(err instanceof Error ? err : new Error(String(err))));
    };
    let current: Worker;
    try {
      current = worker ??= new AutoplaceWorker({name: "autoplace"});
    } catch (err) {
      console.error("No worker for the auto-placer, so it runs on the page", err);
      here();
      return;
    }
    waiting = {reject};
    current.onmessage = (event: MessageEvent<AutoplaceReply>) => {
      const reply = event.data;
      if (reply.type === "progress") {
        onProgress(reply.done);
        return;
      }
      waiting = undefined;
      if (reply.type === "result") resolve(reply.result);
      else reject(new Error(reply.message));
    };
    current.onerror = event => {
      // The worker didn't load or broke: the run goes on here instead.
      console.error("The auto-placer's worker failed", event.message);
      event.preventDefault();
      current.terminate();
      if (worker === current) worker = undefined;
      waiting = undefined;
      here();
    };
    current.postMessage(job);
  });
}

// Stops the run in progress; nothing is placed.
export function stopAutoplace() {
  if (!AutoplaceState.running) return;
  worker?.terminate();
  worker = undefined;
  waiting?.reject(new Stopped());
  waiting = undefined;
}

// The board as far as placing parts on it goes, to tell whether it changed while the placer worked.
function boardKey(project: ProjectFile): string {
  const {board, wires, placedIcs, placedStandardComponents, placedAdvancedComponents, requirements} = project;
  return JSON.stringify([board, wires, placedIcs, placedStandardComponents, placedAdvancedComponents, requirements]);
}

// Places the required parts `ids` (every part waiting, when absent) on the board for you, laid out
// with `seed` (another seed, another layout), then wires the board if Wire it too is on.
export async function autoplaceParts(ids?: string[], seed = 1) {
  if (AutoplaceState.running || AutorouteState.running) return;
  const waitingParts = requiredPartsToPlace().filter(part => !ids || ids.includes(part.id));
  if (!waitingParts.length) {
    await tell("Nothing to place", "Auto-place puts the parts waiting in To place on the board: a schematic's parts, or an imported netlist's. Draw the schematic or import a netlist first.");
    return;
  }
  // Out of placing a part by hand: the placer places them all.
  if (isPlacementTool(ToolState.active)) setActiveTool({kind: "select"});
  const project = boardSnapshot();
  const before = boardKey(project);
  const openProject = ProjectState.current;
  AutoplaceState.running = {...(ids ? {parts: ids} : {}), progress: 0};
  AutoplaceState.last = undefined;
  notifyEditorChanged();

  let result: AutoplaceResult | undefined;
  try {
    result = await placeInWorker({project, options: AutoplaceState.settings, route: AutorouteState.settings, ...(ids ? {ids} : {}), seed}, done => {
      if (!AutoplaceState.running) return;
      AutoplaceState.running = {...AutoplaceState.running, progress: done};
      notifyEditorChanged();
    });
  } catch (err) {
    if (!(err instanceof Stopped)) {
      console.error("The auto-placer failed", err);
      void tell("Auto-place failed", "Something went wrong while placing the parts, so nothing was placed. The board is as it was.");
    }
  } finally {
    AutoplaceState.running = undefined;
  }
  // Another project opened meanwhile: this run was for the one before.
  if (!result || ProjectState.current?.id !== openProject?.id) {
    notifyEditorChanged();
    return;
  }
  const outcome: AutoplaceOutcome = {...(ids ? {parts: ids} : {}), stats: result.stats, unplaced: result.unplaced, seed};
  if (boardKey(boardSnapshot()) !== before) {
    AutoplaceState.last = {...outcome, stale: true};
    notifyEditorChanged();
    return;
  }
  const {change, placed} = addToBoard(result);
  AutoplaceState.last = {...outcome, ...(change ? {change} : {})};
  const route = AutoplaceState.thenRoute && placed.length > 0 && !!RequirementsState.current?.nets.length;
  reportUsage({
    name: "autoplace",
    place_scope: ids ? "part" : "all",
    place_result: !placed.length ? "none" : result.unplaced.length ? "partial" : "done",
    place_spacing: result.stats.spacing,
    place_route: route ? "yes" : "no",
  });
  redrawCanvas();
  if (route) await routeRequiredNets();
}

// Adds the placer's parts and cuts to the board, as one undoable step.
function addToBoard(result: AutoplaceResult): {change?: IChange; placed: Part[]} {
  const dots = buildDotIndex();
  const dotAt = ([col, row]: GridPos): IDot | undefined => dots.get(dotPositionKey(gridToPx(col), gridToPx(row)));
  const parts: Part[] = [];
  const refs: string[] = [];
  for (const placed of result.parts) {
    const anchors = placed.kind === "standard-component" ? [placed.entry.from, placed.entry.to] : [placed.entry.at];
    if (!anchors.every(at => dotAt(at))) continue;
    parts.push(partFromEntry(structuredClone(placed), at => dotAt(at) as IDot));
    refs.push(placed.entry.ref);
  }
  const cuts: IChange[] = [];
  if (BoardState.isStripboard) {
    for (const at of result.cuts) {
      const dot = dotAt(at);
      if (!dot || dot.cut || dot.offBoard) continue;
      dot.cut = true;
      cuts.push({type: "set", kind: "cut", dot, cut: true});
    }
  }
  SelectionState.clear();
  return placeNewParts(parts, refs, cuts);
}

// What the last run did, to show: none while its parts are undone (they come back with Redo).
export function shownAutoplaceOutcome(): AutoplaceOutcome | undefined {
  const last = AutoplaceState.last;
  if (!last?.change) return last;
  const index = HistoryState.changes.indexOf(last.change);
  return index >= 0 && index <= HistoryState.changeIndex ? last : undefined;
}

// Whether the last run's parts can still be taken back with Undo: nothing changed after them but
// the wiring the autorouter added straight after.
export function canUndoAutoplace(): boolean {
  const change = AutoplaceState.last?.change;
  if (!change) return false;
  const top = HistoryState.changes[HistoryState.changeIndex];
  if (top === change) return true;
  return !!AutorouteState.last?.change && top === AutorouteState.last.change && HistoryState.changes[HistoryState.changeIndex - 1] === change;
}

// Takes the last run's parts back off the board, and the wiring added straight after them.
export function undoAutoplace() {
  if (!canUndoAutoplace()) return;
  if (HistoryState.changes[HistoryState.changeIndex] !== AutoplaceState.last?.change) {
    undo();
    AutorouteState.last = undefined;
  }
  undo();
  AutoplaceState.last = undefined;
  notifyEditorChanged();
}

// Lays the same parts out another way: the last run taken back (while it still can be), then placed
// again with the next seed, or the settings as they are now.
export async function placeAgain() {
  if (AutoplaceState.running || AutorouteState.running) return;
  const last = AutoplaceState.last;
  if (canUndoAutoplace()) undoAutoplace();
  await autoplaceParts(last?.parts, (last?.seed ?? 0) + 1);
}

export function dismissAutoplaceResult() {
  AutoplaceState.last = undefined;
  notifyEditorChanged();
}
