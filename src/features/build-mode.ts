import {boardSizePx} from "../board-render";
import {GridPos, toGridPos} from "../project-file/grid";
import {BuildItem, buildItemHoles} from "../project-file/build-order";
import {BuildState} from "../state/BuildState";
import {onLayoutSwitch} from "./layouts";
import {BoardState} from "../state/BoardState";
import {Canvas} from "../state/Canvas";
import {DotState} from "../state/DotState";
import {GridConfig} from "../state/GridConfig";
import {LineState} from "../state/LineState";
import {ProjectState} from "../state/ProjectState";
import {ViewState} from "../state/ViewState";
import {onRedraw, redrawCanvas} from "./draw-canvas";
import {onToolPicked} from "./active-tool";
import {resetInteraction} from "./reset-interaction";
import {hideBoardMenus} from "./board-menus";
import {findPartAt} from "./placed-parts";
import {distanceToLine} from "./line-path";
import {reportUsage} from "./analytics";
import {askConfirm} from "./ask-dialog";
import {buildChanged, BuildGuide, currentBuildGuide, isStepDone} from "./build-guide";
import {moveBuildItem} from "./build-plan";
import {readBuildProgress, writeBuildProgress} from "./project/project-store";
import {setSolderSide} from "./solder-view";

// Build mode (the board bar's Build, G): the board shown a step at a time while it's built, with its
// build guide (src/project-file/build-order.ts) in the right panel. Each step's parts appear on the
// board, marked where they go, over what the steps before put on; a click (a tap) on one ticks it
// off once it's soldered in, and the last one ticked moves on to the next step. The views still
// work: the solder side rings the joints still to solder, the 3D board shows the parts as they go in.
// While it's on the board is for building, not editing, as on the solder side: a drag pans, a click
// ticks, and picking a tool turns build mode off. What's ticked is this browser's, kept beside the
// project (project-store.ts), so it's there when the project's opened again. The panel's Edit order
// changes the order itself (build-plan.ts), which is saved with the board.

// How many ticks are kept at most, the oldest dropped first: ticks of parts since changed linger.
const MAX_TICKS = 3000;

// The project whose progress BuildState holds.
let progressOf: string | undefined;

function saveProgress() {
  const id = ProjectState.current?.id;
  if (!id) return;
  try {
    writeBuildProgress(id, {on: BuildState.on, step: BuildState.step, done: [...BuildState.done], showNext: BuildState.showNext});
  } catch (e) {
    console.error("Can't keep the build's progress in local storage.", e);
  }
}

// After any change to build mode's state: kept, and shown.
function changed() {
  buildChanged();
  saveProgress();
  redrawCanvas();
}

// The flat board's view follows the step: from the solder side for the copper side's steps (cuts,
// solder paths, links there), from above for the rest. Not the 3D board's, which turns as it's turned.
function followStepSide() {
  if (!BuildState.on || BuildState.editing || ViewState.board3d) return;
  const guide = currentBuildGuide();
  const step = guide.steps[guide.step];
  if (step && step.copperSide !== ViewState.solderSide) setSolderSide(step.copperSide);
}

export function setBuildMode(on: boolean) {
  // The build guide is for soldering the board: not on the breadboard.
  if (on && BoardState.isBreadboard) return;
  if (BuildState.on === on) return;
  BuildState.on = on;
  BuildState.editing = false;
  BuildState.hovered = undefined;
  if (on) {
    resetInteraction();
    hideBoardMenus();
    DotState.hoverTarget = undefined;
    LineState.hoverLine = undefined;
    ViewState.hoverValue = undefined;
    reportUsage({name: "build_mode"});
  }
  changed();
  followStepSide();
}

export function toggleBuildMode() {
  setBuildMode(!BuildState.on);
}

export function goToBuildStep(index: number) {
  const guide = currentBuildGuide();
  if (BuildState.editing) {
    BuildState.editStep = Math.max(0, Math.min(index, guide.steps.length - 1));
    buildChanged();
    redrawCanvas();
    return;
  }
  const step = Math.max(0, Math.min(index, guide.steps.length - 1));
  if (step === guide.step && step === BuildState.step) return;
  BuildState.step = step;
  BuildState.finished = undefined;
  changed();
  followStepSide();
}

export function previousBuildStep() {
  goToBuildStep(currentBuildGuide().step - 1);
}

export function nextBuildStep() {
  goToBuildStep(currentBuildGuide().step + 1);
}

function itemByKey(guide: BuildGuide, key: string): {item: BuildItem; step: number} | undefined {
  for (let step = 0; step < guide.steps.length; step++) {
    const item = guide.steps[step].items.find(candidate => candidate.key === key);
    if (item) return {item, step};
  }
  return undefined;
}

function remember(tick: string) {
  BuildState.done.delete(tick);
  BuildState.done.add(tick);
  while (BuildState.done.size > MAX_TICKS) BuildState.done.delete(BuildState.done.values().next().value as string);
}

// Moves on once the step showing has everything ticked off, which the build bar says for a moment:
// `finished` is the step that was (or, all of it ticked, the whole build).
function advanceIfDone(guide: BuildGuide, step: number) {
  const after = currentBuildGuide();
  if (step !== guide.step || !isStepDone(after, step)) return;
  if (after.doneCount === after.total) {
    BuildState.finished = {step, at: Date.now(), all: true};
    reportUsage({name: "build_finished"});
    return;
  }
  BuildState.finished = {step, at: Date.now()};
  if (step < after.steps.length - 1) BuildState.step = step + 1;
}

// Ticks an item off, or back on.
export function toggleBuildItem(key: string) {
  const guide = currentBuildGuide();
  const found = itemByKey(guide, key);
  if (!found) return;
  const tick = guide.tickKey(found.item);
  if (BuildState.done.has(tick)) {
    BuildState.done.delete(tick);
    BuildState.finished = undefined;
    changed();
    return;
  }
  remember(tick);
  buildChanged();
  const before = BuildState.step;
  advanceIfDone(guide, found.step);
  changed();
  if (BuildState.step !== before) followStepSide();
}

// The step showing's Done: everything in it ticked off, and on to the next.
export function finishBuildStep() {
  const guide = currentBuildGuide();
  const step = guide.steps[guide.step];
  if (!step) return;
  for (const item of step.items) if (!guide.isDone(item)) remember(guide.tickKey(item));
  buildChanged();
  advanceIfDone(guide, guide.step);
  if (BuildState.step === guide.step && guide.step < guide.steps.length - 1) BuildState.step = guide.step + 1;
  changed();
  followStepSide();
}

export async function resetBuildProgress() {
  const ok = await askConfirm("Start the build again?",
    "Every tick is taken off and the build starts again at its first step. The board itself doesn't change.", "Start again");
  if (!ok) return;
  BuildState.done.clear();
  BuildState.step = 0;
  BuildState.finished = undefined;
  changed();
  followStepSide();
}

export function setShowNext(on: boolean) {
  BuildState.showNext = on;
  changed();
}

// The panel's Edit order on or off. Editing starts at the step showing, and Done goes back to building
// at the step that was being changed.
export function setBuildEditing(on: boolean) {
  if (BuildState.editing === on) return;
  const before = currentBuildGuide();
  const key = before.steps[before.step]?.items[0]?.key;
  BuildState.editing = on;
  buildChanged();
  const after = currentBuildGuide();
  const index = key ? after.steps.findIndex(step => step.items.some(item => item.key === key)) : -1;
  if (on) BuildState.editStep = Math.max(0, index);
  else if (index >= 0) BuildState.step = index;
  changed();
  followStepSide();
}

// --- On the board ---

// The hole a point of the board is on, if it's close enough to one.
function holeAt(x: number, y: number): GridPos | undefined {
  const r2 = GridConfig.dotSelectionRadius * GridConfig.dotSelectionRadius;
  const dot = DotState.dots.find(d => (d.x - x) ** 2 + (d.y - y) ** 2 < r2);
  return dot ? toGridPos(dot) : undefined;
}

// What a click at (x, y), in drawing px, lands on among the items it could tick (the step
// showing's) or move (any, while the order's changed): what's soldered into the hole there, else
// the part whose body it's on, else the wire it's on. From below the board is mirrored.
function itemAt(guide: BuildGuide, x: number, y: number): BuildItem | undefined {
  const candidates = BuildState.editing ? guide.steps.flatMap(step => step.items) : guide.steps[guide.step]?.items ?? [];
  if (!candidates.length) return undefined;
  const px = ViewState.solderSide ? boardSizePx(guide.project.board).width - x : x;
  const hole = holeAt(px, y);
  if (hole) {
    const there = candidates.filter(item => buildItemHoles(item, guide.project).some(at => at[0] === hole[0] && at[1] === hole[1]));
    // A part rather than a chip going into its socket, and what's still to do before what's done.
    const ranked = there.sort((a, b) => Number(a.kind === "chip") - Number(b.kind === "chip") || Number(guide.isDone(a)) - Number(guide.isDone(b)));
    if (ranked.length) return ranked[0];
  }
  const refs = new Set(candidates.flatMap(item => item.kind === "part" || item.kind === "chip" ? [item.ref] : []));
  const part = refs.size ? findPartAt(px, y, p => refs.has(p.ref)) : undefined;
  if (part) {
    const own = candidates.filter(item => (item.kind === "part" || item.kind === "chip") && item.ref === part.ref);
    return own.find(item => item.kind === "part") ?? own[0];
  }
  let best: BuildItem | undefined;
  let bestDistance = GridConfig.lineSelectTolerance + 4;
  for (const item of candidates) {
    if (item.kind !== "wire") continue;
    const line = LineState.lines[item.index];
    const distance = line ? distanceToLine(px, y, line) : Infinity;
    if (distance < bestDistance) [best, bestDistance] = [item, distance];
  }
  return best;
}

// Whether build mode has the board: a click on it ticks (or moves) rather than selects.
export function buildModeHasBoard(): boolean {
  return BuildState.on;
}

// A click (a finger's tap) on the board in build mode.
export function buildClickAt(e: MouseEvent) {
  const guide = currentBuildGuide();
  const {x, y} = Canvas.toDrawingCoordinates(e);
  const item = itemAt(guide, x, y);
  if (!item) return;
  if (BuildState.editing) moveBuildItem(item.key, guide.step);
  else toggleBuildItem(item.key);
}

// Points at one thing to do, by its key, or at nothing: on the board it stands out from the rest of
// the step, and its line in the guide lights up. The pointer over either does it.
export function setBuildHovered(key: string | undefined) {
  if (BuildState.hovered === key) return;
  BuildState.hovered = key;
  redrawCanvas();
}

// The pointer over the board in build mode: what a click would tick.
export function buildHoverAt(e: MouseEvent) {
  const {x, y} = Canvas.toDrawingCoordinates(e);
  const item = itemAt(currentBuildGuide(), x, y);
  if (Canvas.c.style.cursor !== "grabbing") Canvas.c.style.cursor = item ? "pointer" : "grab";
  setBuildHovered(item?.key);
}

// Picks up the progress of whichever project is open: when another one opens, its own ticks and step,
// build mode on if it was left on. Picking a tool leaves build mode, to edit the board.
export function trackBuildMode() {
  onRedraw(() => {
    const id = ProjectState.current?.id;
    if (id === progressOf) return;
    progressOf = id;
    const progress = id ? readBuildProgress(id) : undefined;
    const wasOn = BuildState.on;
    BuildState.on = progress?.on ?? false;
    BuildState.step = progress?.step ?? 0;
    BuildState.done = new Set(progress?.done ?? []);
    BuildState.showNext = progress?.showNext ?? false;
    BuildState.editing = false;
    BuildState.finished = undefined;
    buildChanged();
    // That redraw drew the board as it was: again, as this project's build has it.
    if (wasOn || BuildState.on) requestAnimationFrame(() => redrawCanvas());
  });
  onToolPicked(() => setBuildMode(false));
  onLayoutSwitch(kind => {
    if (kind === "breadboard") setBuildMode(false);
  });
}
