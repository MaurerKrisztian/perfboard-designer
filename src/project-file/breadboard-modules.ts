import type {ProjectFile} from "./project-file";
import {
  anyStacked, boardsIn, breadboardAt, breadboardCount, breadboardShape, bridgeGap, bridgePitch, type BreadboardSetup, type BreadboardSize,
  gapForModules, MAX_BREADBOARDS, withBreadboardAt, withBreadboardMoved,
} from "./breadboard";
import {hasLayoutItems, type LayoutEntries} from "./layouts";
import {isOnBoard} from "./off-board";
import {partPins} from "./pin-positions";
import {partsToPlace, placedIds} from "./requirements";
import {isModulePart} from "../parts/ic-package";

// Dev boards on breadboards. A module stands on two rows of header pins, and its body covers every
// hole between them: one 0.9″ wide leaves a single free hole beside each pin of a breadboard, a wider
// one none at all down one side or both. Across a board and the one below it, a header row in each,
// every pin has four (breadboard.ts's bridgeGap() says how far apart they must be for it). Pure, from a
// project file.

// A dual-row module as a catalog entry, a plan or a placed chip has it: a placed one turned on its
// side has its rows down it.
interface DualRow {
  name: string;
  category?: string;
  widthPin: number;
  heightPin: number;
  rotation?: number;
}

// How far apart a module's two header rows are, in holes (9 for a 0.9″ NodeMCU), whichever way it's
// turned; undefined for a chip, and for a module longer than a breadboard of `size`.
export function headerPitch({name, category, widthPin, heightPin, rotation = 0}: DualRow, size: BreadboardSize): number | undefined {
  const [across, along] = rotation % 180 ? [heightPin, widthPin] : [widthPin, heightPin];
  return isModulePart(category, name) && along <= breadboardShape(size).columns ? across - 1 : undefined;
}

// Those of a project's modules, on the board and still to place.
export function modulePitches(project: ProjectFile, size: BreadboardSize): number[] {
  const waiting = partsToPlace(project.requirements, placedIds(project)).flatMap(({part}) => part?.kind === "ic" ? [part] : []);
  return [...project.placedIcs, ...waiting].flatMap(module => headerPitch(module, size) ?? []);
}

// The gap to leave between a project's breadboards when they become ones of `size`, or the first goes
// below another: what its dev boards need to go across two, or the gap there is, if that was set by hand
// to something else.
export function suitedGap(project: ProjectFile, size: BreadboardSize): number {
  const {board} = project;
  const suited = (on: BreadboardSize) => gapForModules(on, modulePitches(project, on));
  return board.type !== "breadboard" || board.gap === undefined || board.gap === suited(board.size) ? suited(size) : board.gap;
}

// How far apart two header rows are, as dev boards are sold: "0.9″".
export const inches = (pitch: number) => `${(pitch / 10).toFixed(1)}″`;

// The narrowest dual-row modules there are, 0.6″.
const NARROWEST = 6;

// Which dev boards go across two breadboards with this gap between them, by their width; undefined
// where they're closer than any is wide.
export function widthAcross(size: BreadboardSize, gap: number): string | undefined {
  const pitch = bridgePitch(size, gap);
  return pitch >= NARROWEST ? inches(pitch) : undefined;
}

// How many holes stay free by each pin of a dev board on one breadboard, on the side with fewer: of
// the ten its two strips have, those it doesn't cover or plug into. Across two there are always four.
export const freeOnOneBoard = (pitch: number) => Math.max(0, Math.floor((11 - pitch) / 2));

// The parts that reach from one breadboard to another, by ref: their pins in the holes of both.
export function partsAcross(entries: LayoutEntries): string[] {
  const {board} = entries;
  if (board.type !== "breadboard" || !board.arrangement) return [];
  return partPins(entries).filter(({pins}) =>
    new Set(pins.filter(pin => isOnBoard(board, pin.at)).map(pin => breadboardAt(board, pin.at)?.label)).size > 1).map(part => part.ref);
}

// The parts among `refs` that stand on one breadboard and could go across two: dev boards, which would
// then leave free holes by every pin.
export function couldGoAcross(project: ProjectFile, refs: readonly string[]): string[] {
  const {board, placedIcs} = project;
  if (board.type !== "breadboard" || !refs.length) return [];
  const across = partsAcross(project);
  return placedIcs.filter(chip => {
    const pitch = refs.includes(chip.ref) && !across.includes(chip.ref) ? headerPitch(chip, board.size) : undefined;
    return pitch !== undefined && bridgeGap(board.size, pitch) !== undefined;
  }).map(chip => chip.ref);
}

// Breadboards that only stand beside each other with the last of them below the first instead, for a dev
// board to go across the two; undefined where two stand so already.
export function withLastBelowFirst(setup: BreadboardSetup): BreadboardSetup | undefined {
  const boards = boardsIn(setup.arrangement).sort((a, b) => a.down - b.down || a.across - b.across);
  const first = boards[0], last = boards[boards.length - 1];
  return first === last || anyStacked(setup) ? undefined : withBreadboardMoved(setup, last.letter, {across: first.across, down: first.down + 1});
}

// The breadboards to try a circuit on, in turn: those there are, then one more each time below the rest
// (nextSpot()), to as many as there may be. The first below another comes as far from it as the widest
// dev board across them needs (gapForModules()). Several with nothing on them yet are the placer's to
// move for a dev board that could go across two: that far apart, if none reaches across as they are,
// and where they only stand beside each other, with the last below the first, before one is added. None
// for a board that isn't a breadboard.
export function breadboardsToTry(project: ProjectFile): BreadboardSetup[] {
  const {board} = project;
  if (board.type !== "breadboard") return [];
  const {size, arrangement} = board;
  const pitches = modulePitches(project, size);
  const across = pitches.flatMap(pitch => bridgeGap(size, pitch) ?? []);
  const movable = across.length > 0 && !hasLayoutItems(project);
  const gap = board.gap !== undefined && (!movable || across.includes(board.gap)) ? board.gap : gapForModules(size, pitches);
  let setup: BreadboardSetup = {size, ...(arrangement ? {arrangement} : {}), gap};
  const setups = [setup];
  const moved = movable && withLastBelowFirst(setup);
  if (moved) setups.push(moved);
  while (breadboardCount(setup) < MAX_BREADBOARDS) setups.push(setup = withBreadboardAt(setup));
  return setups;
}
