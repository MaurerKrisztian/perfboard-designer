import type {ProjectFile} from "../project-file/project-file";
import type {LayoutKind} from "../project-file/layouts";
import {BoardState} from "../state/BoardState";
import {LayoutState} from "../state/LayoutState";
import {ViewState} from "../state/ViewState";
import {RequirementsState} from "../state/RequirementsState";
import {SchematicState} from "../state/SchematicState";
import {ToolState} from "../state/ToolState";
import {
  anyStacked, breadboardBoard, breadboardCount, BreadboardSetup, BreadboardSize, breadboardShape, BreadboardSpot, bridgeGap, MAX_BREADBOARDS,
  sameBreadboards, withBreadboardAt, withoutBreadboard,
} from "../project-file/breadboard";
import {headerPitch, suitedGap, withLastBelowFirst} from "../project-file/breadboard-modules";
import {resizedBreadboard} from "../project-file/breadboard-size";
import {boardProgress, circuitFromBoard} from "../project-file/circuit";
import {computeNets} from "../project-file/nets";
import {checkBoard} from "../project-file/board-checks";
import {fileVersionFor} from "../project-file/project-file";
import {activeLayout, boardSnapshot, savedLayout} from "./project/save-project";
import {isBoardEmpty, layoutFromEntries, layoutName, replaceLayout} from "./layouts";
import {redrawCanvas} from "./draw-canvas";
import {fitToScreen} from "./zoom";
import {askConfirm} from "./ask-dialog";
import {BreadboardAction, reportUsage} from "./analytics";
import {replaceRequirements} from "./required-nets";
import {toggleRatsnest} from "./ratsnest-view";
import {placeRequiredParts, requiredPartsToPlace} from "./parts-to-place";

// The breadboard in the editor (src/features/layouts.ts has it as one of the project's two layouts):
// its size, how many of them there are and where each stands, and what goes between it and the project's
// board: the circuit built on one brought onto the other, as the project's required connections, so the
// other lists its parts to place and the ratsnest shows what's left to wire.

// The breadboards' size changed, keeping what still fits where it was, after asking when anything
// doesn't. Resolves whether they changed, as the rest here do.
export function setBreadboardSize(size: BreadboardSize) {
  const board = BoardState.breadboard;
  return setBreadboardSetup({...board, size, ...(board.gap === undefined ? {} : {gap: suitedGap(boardSnapshot(), size)})}, {action: "size"});
}

// Another breadboard at `spot` (one of breadboard.ts's freeSpots()): to the right of one there is, or below
// it. The first one below another comes with a gap that lets a dev board go across the two; the ones after
// it keep the gap there is.
export function addBreadboard(spot: BreadboardSpot) {
  const board = BoardState.breadboard;
  return setBreadboardSetup({...withBreadboardAt(board, spot), gap: board.gap ?? gapToLeave(board.size)}, {action: "add"});
}

// Takes one of several breadboards away, by its letter, with what's on it and the wires to it.
export function removeBreadboard(letter: string) {
  const board = BoardState.breadboard;
  if (!board.arrangement) return Promise.resolve(false);
  return setBreadboardSetup(withoutBreadboard(board, letter), {action: "remove", removed: letter});
}

export function setBreadboardGap(gap: number) {
  return setBreadboardSetup({...BoardState.breadboard, gap}, {action: "gap"});
}

// How two breadboards can be had for a dev board to go across: by the gap between those there are, where
// one is below another; else, while nothing's on them, by moving the last of them there, or by adding one.
// Undefined with no way left.
export function wayToSpan(): "gap" | "move" | "add" | undefined {
  const board = BoardState.breadboard;
  if (anyStacked(board)) return "gap";
  if (board.arrangement && isBoardEmpty()) return "move";
  return breadboardCount(board) < MAX_BREADBOARDS ? "add" : undefined;
}

// Two breadboards, one `gap` rows below the other, for a dev board to go across.
export function spanTwoBreadboards(gap: number) {
  const way = wayToSpan();
  if (!way) return Promise.resolve(false);
  const board = BoardState.breadboard;
  const setup = way === "add" ? withBreadboardAt(board) : way === "move" ? withLastBelowFirst(board) ?? board : board;
  return setBreadboardSetup({...setup, gap}, {action: way});
}

// How far apart, in holes, the header rows of the dev board in hand are; undefined with none, or with
// one longer than the breadboard.
export function armedPitch(): number | undefined {
  const tool = ToolState.active;
  if (tool.kind !== "ic") return undefined;
  const {name, category, widthPin, heightPin, rotationAngle: rotation} = tool.template;
  return headerPitch({name, category, widthPin, heightPin, rotation}, BoardState.breadboard.size);
}

// Boards far enough apart for the dev board in hand, else for the widest the project has or waits to
// place.
function gapToLeave(size: BreadboardSize): number {
  const armed = armedPitch();
  return (armed === undefined ? undefined : bridgeGap(size, armed)) ?? suitedGap(boardSnapshot(), size);
}

interface BreadboardChange {
  action: BreadboardAction;
  // The letter of the one taken away.
  removed?: string;
}

// The breadboards made `setup`, as one undoable step.
export async function setBreadboardSetup(setup: BreadboardSetup, {action, removed}: BreadboardChange): Promise<boolean> {
  const next = breadboardBoard(setup);
  if (!BoardState.isBreadboard || sameBreadboards(next, BoardState.breadboard)) return false;
  // As it's given, since the letters left in it say which of the boards stay.
  const {entries, dropped} = resizedBreadboard(savedLayout(activeLayout()), setup);
  const lost = Object.entries({part: dropped.parts, wire: dropped.wires, note: dropped.notes})
    .flatMap(([what, n]) => n ? [`${n} ${what}${n === 1 ? "" : "s"}`] : []);
  if (lost.length) {
    const what = lost.length > 1 ? `${lost.slice(0, -1).join(", ")} and ${lost[lost.length - 1]}` : lost[0];
    const {title, why, confirm} = questionFor(action, next.size, removed);
    if (!await askConfirm(title, `This removes ${what} ${why}. Undo brings everything back.`, confirm, true)) return false;
  }
  const tool = ToolState.active;
  replaceLayout(layoutFromEntries(entries));
  // Keep the module in hand after fitting the boards to it.
  if (tool.kind === "ic") ToolState.active = tool;
  redrawCanvas();
  fitToScreen(true);
  reportUsage({name: "breadboard", breadboard_action: action});
  return true;
}

// What's asked before a change that takes things off the board: "This removes 2 parts … ." The board added
// for a dev board in hand may move the others further apart.
function questionFor(action: BreadboardAction, size: BreadboardSize, removed?: string): {title: string; why: string; confirm: string} {
  if (removed) return {title: `Remove breadboard ${removed}?`, why: "on it or wired to it", confirm: "Remove board"};
  if (action === "size") return {title: `Change to ${breadboardShape(size).name.toLowerCase()}?`, why: "that won't fit", confirm: "Change size"};
  return {title: "Change the gap?", why: "that reached across it", confirm: "Change gap"};
}

// The layout not being edited as a project file of its own (layouts.ts's layoutProject()), with
// the project's circuit; undefined for a breadboard never opened.
export function otherLayoutProject(): ProjectFile | undefined {
  const held = LayoutState.held;
  if (!held) return undefined;
  // Only the circuit crosses between layouts. The build order and enclosure belong to the board.
  const project: ProjectFile = {...boardSnapshot(), ...savedLayout(held)};
  delete project.build;
  delete project.enclosure;
  delete project.enclosures;
  return {...project, version: fileVersionFor(project)};
}

// The other layout's name, for the cards: "breadboard", "perfboard" or "stripboard".
export const otherLayoutName = (): string => layoutName(otherLayout());

// How far the other layout has got with the circuit (its parts placed, its nets wired), as the
// schematic's panel shows each build's: worked out again only when it or the circuit changes.
let progressCache: {held?: object; requirements?: object; progress?: ReturnType<typeof boardProgress>} = {};

export function otherLayoutProgress(): ReturnType<typeof boardProgress> | undefined {
  const held = LayoutState.held;
  const requirements = RequirementsState.current;
  if (!held || !requirements) return undefined;
  if (progressCache.held === held && progressCache.requirements === requirements && progressCache.progress) return progressCache.progress;
  const project = otherLayoutProject() as ProjectFile;
  const netlist = computeNets(project);
  const progress = boardProgress(project, netlist.nets, checkBoard(project, netlist));
  progressCache = {held, requirements, progress};
  return progress;
}

// How many parts are on the other layout.
export const otherLayoutParts = () => LayoutState.held?.parts.length ?? 0;

// Whether this layout can be given the other one's circuit: the other has parts, and the project has
// no circuit of its own yet (a schematic, or required connections with any nets or parts to place).
export function canBuildOtherCircuit(): boolean {
  if (!otherLayoutParts() || SchematicState.current) return false;
  const requirements = RequirementsState.current;
  return !requirements || (!requirements.nets.length && !requirements.components.some(component => component.part));
}

// The circuit built on the other layout brought onto this one: its parts and the connections its
// wiring makes become the project's required connections (one undoable step), so this layout lists
// the parts to place, the ratsnest shows what to wire, and both layouts are checked against it from
// then on. Then the first part is armed to place.
export function buildOtherCircuit(): boolean {
  const other = otherLayoutProject();
  if (!other) return false;
  const circuit = circuitFromBoard(other);
  if (!circuit.components.length) return false;
  replaceRequirements(circuit);
  if (!ViewState.showRatsnest) toggleRatsnest();
  reportUsage({name: "breadboard", breadboard_action: "copy_circuit"});
  if (requiredPartsToPlace().length) placeRequiredParts();
  return true;
}

// Which layout the other one is: the one not being edited.
export const otherLayout = (): LayoutKind => LayoutState.active === "board" ? "breadboard" : "board";
