import type {BoardPart, BoardView, Painter} from "../board-render";
import {DEFAULT_WIRE_WIDTH, drawPart, roundedWireLine} from "../board-render";
import {GridPos, gridToPx} from "../project-file/grid";
import {partPins} from "../project-file/pin-positions";
import type {ProjectFile, SavedWire} from "../project-file/project-file";
import {isSolderPath, wirePoints} from "../project-file/wire-path";
import {
  BuildItem, BuildItemText, BuildMark, BuildStep, buildSteps, buildStepView, buildTickKey, describeBuildSteps,
} from "../project-file/build-order";
import {BuildState} from "../state/BuildState";
import {boardSnapshot} from "./project/save-project";

// The open board's build guide (src/project-file/build-order.ts), as build mode shows it: its steps,
// what each thing is in words, what's been ticked off, and the board drawn at the step showing.
// Worked out again only when the board or the build changes. No redraws here: draw-canvas.ts draws
// with buildModeDrawing(), and build-mode.ts changes things.

export interface BuildGuide {
  // The whole board.
  project: ProjectFile;
  // The steps to build it in; while the order's being changed, the empty ones too.
  steps: BuildStep[];
  // Each item in words, by item key.
  texts: Map<string, BuildItemText>;
  isDone(item: BuildItem): boolean;
  // What BuildState.done holds for an item once it's done.
  tickKey(item: BuildItem): string;
  // The step showing (the one being changed, while the order is), kept within the steps.
  step: number;
  // How many things there are to do, and how many are done.
  total: number;
  doneCount: number;
}

let version = 0;
let latest: ProjectFile | undefined;
let cache: {project: ProjectFile; json: string; version: number; guide: BuildGuide} | undefined;

// Something about the build changed (a tick, the step showing, the order, the mode): the guide is
// worked out again at the next look.
export function buildChanged() {
  version++;
}

// The board as it was drawn last: what the UI's look at the guide goes by between redraws.
export function noteDrawnBoard(project: ProjectFile) {
  latest = project;
}

function guideFor(project: ProjectFile): BuildGuide {
  if (cache && cache.project === project && cache.version === version) return cache.guide;
  const json = JSON.stringify(project);
  if (cache && cache.json === json && cache.version === version) {
    cache.project = project;
    return cache.guide;
  }
  const steps = buildSteps(project, {keepEmpty: BuildState.editing});
  const items = steps.flatMap(step => step.items);
  const ticks = new Map(items.map(item => [item.key, buildTickKey(item, project)]));
  const tickKey = (item: BuildItem) => ticks.get(item.key) ?? buildTickKey(item, project);
  const isDone = (item: BuildItem) => BuildState.done.has(tickKey(item));
  const wanted = BuildState.editing ? BuildState.editStep : BuildState.step;
  const guide: BuildGuide = {
    project, steps, texts: describeBuildSteps(steps, project), isDone, tickKey,
    step: Math.max(0, Math.min(wanted, steps.length - 1)),
    total: items.length, doneCount: items.filter(isDone).length,
  };
  cache = {project, json, version, guide};
  return guide;
}

export function currentBuildGuide(): BuildGuide {
  return guideFor(latest ?? boardSnapshot());
}

// Whether every item of a step is done.
export function isStepDone(guide: BuildGuide, index: number): boolean {
  const step = guide.steps[index];
  return !!step && step.items.every(guide.isDone);
}

// --- On the board ---

export interface BuildDrawing {
  // What to draw: the board as it stands at the step (the whole board, while the order's changed).
  project: ProjectFile;
  build: NonNullable<BoardView["build"]>;
  // Later steps' parts and wires, shown faintly (Show what's next).
  ghosts?: {parts: BoardPart[]; wires: SavedWire[]};
  // While the order's changed: each part's step number, over its middle; the step being changed's stand out.
  badges?: {at: GridPos; text: string; current: boolean}[];
}

function boardPart(project: ProjectFile, ref: string): BoardPart | undefined {
  const ic = project.placedIcs.find(entry => entry.ref === ref);
  if (ic) return {kind: "ic", entry: ic};
  const standard = project.placedStandardComponents.find(entry => entry.ref === ref);
  if (standard) return {kind: "standard-component", entry: standard};
  const advanced = project.placedAdvancedComponents.find(entry => entry.ref === ref);
  return advanced ? {kind: "advanced-component", entry: advanced} : undefined;
}

// An item as the board renderer marks it, on the whole board.
function markOf(item: BuildItem): BuildMark | undefined {
  if (item.kind === "part" || item.kind === "chip") return {kind: "part", ref: item.ref};
  if (item.kind === "wire") return {kind: "wire", index: item.index};
  return item.kind === "cut" ? {kind: "hole", at: item.at} : undefined;
}

// The thing pointed at (BuildState.hovered: on the board, or by its line in the guide) as marked on
// the board drawn, `drawn`: a cut-down copy of the board at the step, whose wires are the board's own
// objects. Only the step showing's, as only its lines are in the guide; any step's while the order's
// being changed, when the whole board's drawn and every step is open.
function focusOf(guide: BuildGuide, drawn: ProjectFile): BuildMark | undefined {
  const pointed = (item: BuildItem) => item.key === BuildState.hovered;
  const item = BuildState.hovered === undefined ? undefined
    : BuildState.editing ? guide.steps.flatMap(step => step.items).find(pointed) : guide.steps[guide.step]?.items.find(pointed);
  if (item?.kind !== "wire") return item && markOf(item);
  const index = drawn.wires.indexOf(guide.project.wires[item.index]);
  return index < 0 ? undefined : {kind: "wire", index};
}

// What build mode draws instead of the board, or undefined when it's off.
export function buildModeDrawing(project: ProjectFile): BuildDrawing | undefined {
  if (!BuildState.on) return undefined;
  const guide = guideFor(project);
  if (BuildState.editing) {
    const current = guide.steps[guide.step]?.items ?? [];
    const pins = new Map(partPins(project).map(part => [part.ref, part.pins]));
    const badges: BuildDrawing["badges"] = [];
    guide.steps.forEach((step, index) => {
      for (const item of step.items) {
        // A part's step is the one it goes in at: a part plugged into female headers, its plugging in.
        if (item.kind !== "part" && !(item.kind === "chip" && item.into)) continue;
        const at = pins.get(item.ref);
        if (!at?.length) continue;
        const middle: GridPos = [at.reduce((sum, pin) => sum + pin.at[0], 0) / at.length, at.reduce((sum, pin) => sum + pin.at[1], 0) / at.length];
        badges.push({at: middle, text: String(index + 1), current: index === guide.step});
      }
    });
    const focus = focusOf(guide, project);
    return {project, build: {todo: current.flatMap(item => markOf(item) ?? []), ...(focus ? {focus} : {})}, badges};
  }
  if (!guide.steps.length) return {project, build: {todo: []}};
  const view = buildStepView(project, guide.steps, guide.step, guide.isDone);
  const focus = focusOf(guide, view.project);
  const drawing: BuildDrawing = {project: view.project, build: {todo: view.todo, sockets: view.sockets, ...(focus ? {focus} : {})}};
  if (BuildState.showNext) {
    const later = guide.steps.slice(guide.step + 1).flatMap(step => step.items);
    // A chip's socket shows already; a part plugged into female headers isn't on the board till then.
    const comes = (item: BuildItem): item is Extract<BuildItem, {kind: "part" | "chip"}> => item.kind === "part" || (item.kind === "chip" && !!item.into);
    drawing.ghosts = {
      parts: later.flatMap(item => comes(item) ? [boardPart(project, item.ref)].filter((part): part is BoardPart => !!part) : []),
      wires: later.flatMap(item => item.kind === "wire" ? [project.wires[item.index]] : []),
    };
  }
  return drawing;
}

const GHOST_OPACITY = 0.3;
const BADGE_RADIUS = 13;

// What build mode draws over the board besides the renderer's marks: what's coming, faintly, or each
// part's step number while the order's changed. Not from the solder side, which is mirrored.
export function drawBuildExtras(painter: Painter, drawing: BuildDrawing) {
  if (drawing.ghosts) {
    painter.group({opacity: GHOST_OPACITY}, () => {
      for (const wire of drawing.ghosts?.wires ?? []) {
        const points = wirePoints(wire).map(([col, row]) => ({x: gridToPx(col), y: gridToPx(row)}));
        painter.line(isSolderPath(wire) ? points : roundedWireLine(points), {
          paint: isSolderPath(wire) ? "#d6dbe1" : wire.color ?? "#777676", width: isSolderPath(wire) ? 9 : wire.width ?? DEFAULT_WIRE_WIDTH, cap: "round", join: "round",
        });
      }
    });
    for (const part of drawing.ghosts.parts) {
      painter.group({opacity: GHOST_OPACITY}, () => drawPart(painter, part, {}));
    }
  }
  for (const badge of drawing.badges ?? []) {
    const x = gridToPx(badge.at[0]), y = gridToPx(badge.at[1]);
    painter.circle(x, y, BADGE_RADIUS, {
      fill: badge.current ? "#38bdf8" : "rgba(16, 27, 23, 0.92)", stroke: {paint: badge.current ? "#e0f2fe" : "#d08c4c", width: 2},
    });
    painter.text(badge.text, x, y + 0.5, {
      font: {family: "sans", size: 13, weight: 700}, color: badge.current ? "#06121b" : "#f1d2b2", align: "center", baseline: "middle",
    });
  }
}
