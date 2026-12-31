import {cornerIndex} from "./mounting-holes";
import {GridPos} from "./grid";
import {holeName, NamedBoard} from "./hole-names";
import type {ProjectFile, SavedBoard} from "./project-file";
import {partPins} from "./pin-positions";
import {wirePoints} from "./wire-path";

// Parts that aren't on the board: a pot, a jack or a switch on the case, a battery holder, a speaker,
// each wired to the board. A board may keep space round it for them (`offBoardSpace`, version 13):
// that many holes' worth on every side, on the board's own grid, so they're placed and wired just as
// parts on the board are. Off the board there are no holes and no copper: things join there only
// where they meet (a part's pin and the wire ends soldered to it). A part goes all on the board or
// all off it, never across its edge. Pure, like the rest of src/project-file/.

// Far more than a case needs round its board, and few enough holes that a hostile file can't make
// the editor build a huge grid.
export const MAX_OFF_BOARD_SPACE = 40;
// What the Board section's switch gives a board: room for a row of pots or jacks on each side.
export const DEFAULT_OFF_BOARD_SPACE = 8;

type BoardSize = Pick<SavedBoard, "cols" | "rows">;
type BoardWithSpace = BoardSize & Pick<SavedBoard, "offBoardSpace">;

// How many holes of space the board keeps round it for parts off it: 0 for none.
export function offBoardSpace(board: Pick<SavedBoard, "offBoardSpace">): number {
  return board.offBoardSpace ?? 0;
}

// A hole of the board itself.
export function isOnBoard(board: BoardSize, [col, row]: GridPos): boolean {
  return col >= 0 && row >= 0 && col < board.cols && row < board.rows;
}

// A place on the board or in the space round it. A half-grid bend needs both
// surrounding dots, so the last valid coordinate is the last dot's centre.
export function isInWorkspace(board: BoardWithSpace, [col, row]: GridPos): boolean {
  const space = offBoardSpace(board);
  return col >= -space && row >= -space && col <= board.cols - 1 + space && row <= board.rows - 1 + space;
}

// A place in the space round the board.
export function isOffBoardPlace(board: BoardWithSpace, at: GridPos): boolean {
  return isInWorkspace(board, at) && !isOnBoard(board, at);
}

// Whether a part's pins are some on the board and some off it, which can't be built: a part goes
// all on the board or all off it.
export function straddlesEdge(board: BoardSize, pins: GridPos[]): boolean {
  let on = false, off = false;
  for (const at of pins) {
    if (isOnBoard(board, at)) on = true;
    else off = true;
  }
  return on && off;
}

// The refs of the parts off the board: every pin of theirs off it.
export function offBoardRefs(project: Pick<ProjectFile, "board" | "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">): Set<string> {
  return new Set(partPins(project)
    .filter(part => !part.cornerMount && (part.mountingHole ? !isOnBoard(project.board, part.mountingHole) : part.pins.every(pin => !isOnBoard(project.board, pin.at))))
    .map(part => part.ref));
}

// Whether a reader from before version 13 would leave anything out: a part placed off the board (by
// the place its entry gives) or a wire running there. A part on the board whose pins hang past its
// edge has always been read, so it doesn't count.
export function hasOffBoardItems(
  project: Pick<ProjectFile, "board" | "wires" | "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">,
): boolean {
  const off = (at: GridPos) => !isOnBoard(project.board, at);
  return project.wires.some(wire => off(wire.from) || off(wire.to) || (wire.via ?? []).some(off))
    || project.placedIcs.some(ic => off(ic.at))
    || project.placedStandardComponents.some(part => off(part.from) || off(part.to))
    || project.placedAdvancedComponents.some(part => !part.cornerMount && off(part.at));
}

// Where something is, for people: a hole's name ("C12"), or "off the board".
export function placeName(board: NamedBoard, at: GridPos): string {
  return isOnBoard(board, at) ? holeName(board, at) : "off the board";
}

// Where everything goes when the board's size or the space round it changes (the editor's Resize and
// Off-board parts, the MCP server's set_board). What's on the board stays put, and must still be on
// it (holes a part already hung past the edge with excepted). What's off it keeps its distance from
// the edges it's past, so what was right of the board stays right of it and what was below stays
// below: a part moves as one, past the edges all of its pins are past, a wire's point with the pin
// it's on, or else with the edges it's past. Whatever no longer fits goes: a part (off the board,
// one with any pin out of the new space or on the board), or a wire whose end doesn't fit (a corner
// that doesn't fit is left out, straightening the wire there).
export interface ResizedPlaces {
  // How far each part that fits moves, [columns, rows], by ref. A part not here goes.
  parts: Map<string, GridPos>;
  // Each wire's points where it goes (its start, corners and end), by index; undefined: it goes.
  wires: (GridPos[] | undefined)[];
}

// Translate a whole part only along edges that all its pins lie beyond.
export function edgeShift(old: BoardSize, board: BoardSize, holes: GridPos[]): GridPos {
  return [
    holes.every(([col]) => col >= old.cols) ? board.cols - old.cols : 0,
    holes.every(([, row]) => row >= old.rows) ? board.rows - old.rows : 0,
  ];
}

export function resizedPlaces(
  project: Pick<ProjectFile, "board" | "wires" | "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">,
  cols: number, rows: number, space: number,
): ResizedPlaces {
  const old = project.board;
  const board = {cols, rows, offBoardSpace: space};
  const key = ([col, row]: GridPos) => `${col},${row}`;
  const plus = ([col, row]: GridPos, [dc, dr]: GridPos): GridPos => [col + dc, row + dr];
  const onOld = (at: GridPos) => isOnBoard(old, at);
  const onNew = (at: GridPos) => isOnBoard(board, at);
  const fitsOff = (at: GridPos) => isInWorkspace(board, at) && !onNew(at);
  const shiftPast = (holes: GridPos[]) => edgeShift(old, board, holes);
  // The places each part's entry gives: what moving it moves.
  const anchors = new Map<string, GridPos[]>();
  for (const entry of project.placedIcs) anchors.set(entry.ref, [entry.at]);
  for (const entry of project.placedStandardComponents) anchors.set(entry.ref, [entry.from, entry.to]);
  for (const entry of project.placedAdvancedComponents) anchors.set(entry.ref, [entry.at]);

  const parts = new Map<string, GridPos>();
  const pinShifts = new Map<string, GridPos>();
  for (const part of partPins(project)) {
    if (part.cornerMount && part.mountingHole) {
      const [c, r] = part.mountingHole;
      parts.set(part.ref, old.panels ? [0, 0] : [c ? cornerIndex(cols) - c : 0, r ? cornerIndex(rows) - r : 0]);
      continue;
    }
    const pins = part.mountingHole ? [part.mountingHole] : part.pins.map(pin => pin.at);
    const placed = anchors.get(part.ref) ?? [];
    if (pins.length && !pins.some(onOld)) {
      const shift = shiftPast(pins);
      const moved = (at: GridPos) => plus(at, shift);
      if (![...placed, ...pins].every(at => isInWorkspace(board, moved(at))) || pins.some(at => onNew(moved(at)))) continue;
      parts.set(part.ref, shift);
      for (const pin of pins) pinShifts.set(key(pin), shift);
      continue;
    }
    const fits = placed.every(at => isInWorkspace(board, at)) && [...pins, ...part.coveredHoles].every(at => !onOld(at) || onNew(at));
    if (fits) parts.set(part.ref, [0, 0]);
  }

  const wires = project.wires.map(wire => {
    const moved = wirePoints(wire).map((at): GridPos | undefined => {
      if (onOld(at)) return onNew(at) && isInWorkspace(board, at) ? at : undefined;
      const next = plus(at, pinShifts.get(key(at)) ?? shiftPast([at]));
      return fitsOff(next) ? next : undefined;
    });
    if (!moved[0] || !moved[moved.length - 1]) return undefined;
    const route = moved.filter((at): at is GridPos => !!at).filter((at, i, all) => i === 0 || key(at) !== key(all[i - 1]));
    return route.length > 1 ? route : undefined;
  });
  return {parts, wires};
}
