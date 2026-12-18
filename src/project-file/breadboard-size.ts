import type {GridPos} from "./grid";
import type {LayoutEntries} from "./layouts";
import type {SavedWire} from "./project-file";
import {breadboardBoard, breadboardHole, breadboardShape, BreadboardSize} from "./breadboard";
import {isInWorkspace, isOnBoard, offBoardSpace} from "./off-board";
import {partPins} from "./pin-positions";

// A breadboard's circuit moved onto a breadboard of another size, as the editor's size switch and
// the MCP server do it: each hole to the hole of the same name (the same letter or rail, the same
// column number), what's off the board keeping its distance from the edge it's past. Every size has
// its strips' rows and its rails' holes in the same places but for a mini board, which has no rails
// (so everything moves up two rows on it). What doesn't fit (a column past the new board's end, a
// rail a mini board hasn't got) is left out, whole: a part, a wire, a note. Pure.

export interface ResizedBreadboard {
  entries: LayoutEntries;
  dropped: {parts: number; wires: number; notes: number};
}

// Rows above the strips' first row: the top rails and the numbers' row.
const topRows = (size: BreadboardSize) => breadboardShape(size).upper[0];

export function resizedBreadboard(entries: LayoutEntries, size: BreadboardSize): ResizedBreadboard {
  const old = entries.board;
  if (old.type !== "breadboard") throw new Error("Only a breadboard changes size this way.");
  const space = offBoardSpace(old);
  const board = breadboardBoard(size, space);
  const shift = topRows(size) - topRows(old.size);
  const move = ([col, row]: GridPos): GridPos => [
    col >= old.cols ? col + board.cols - old.cols : col,
    row >= old.rows ? row + board.rows - old.rows : row >= 0 ? row + shift : row,
  ];
  const fits = (at: GridPos) => isInWorkspace(board, at);
  // Extra workspace must never turn a removed rail or column into an off-board connection.
  const contactFits = (before: GridPos, after: GridPos) => fits(after) && (isOnBoard(old, before)
    ? !!breadboardHole(size, after) : !isOnBoard(board, after));
  const dropped = {parts: 0, wires: 0, notes: 0};

  const pads = entries.pads.flatMap(pad => {
    const at = move(pad.at);
    if (contactFits(pad.at, at)) return [{...pad, at}];
    dropped.notes++;
    return [];
  });
  const wires = entries.wires.flatMap((wire): SavedWire[] => {
    const from = move(wire.from), to = move(wire.to);
    const via = (wire.via ?? []).map(move);
    if (contactFits(wire.from, from) && contactFits(wire.to, to) && via.every(fits)) return [{...wire, from, to, ...(via.length ? {via} : {})}];
    dropped.wires++;
    return [];
  });
  const moved: LayoutEntries = {
    board, pads, wires,
    placedIcs: entries.placedIcs.map(entry => ({...entry, at: move(entry.at)})),
    placedStandardComponents: entries.placedStandardComponents.map(entry => ({...entry, from: move(entry.from), to: move(entry.to)})),
    placedAdvancedComponents: entries.placedAdvancedComponents.map(entry => ({...entry, at: move(entry.at)})),
  };
  // A part stays whole: all its pins in the new board's room (all on it, or all off it), else out.
  const original = new Map(partPins(entries).map(part => [part.ref, part.pins]));
  const keep = new Set(partPins(moved).filter(part => {
    if (part.mountingHole) return fits(part.mountingHole);
    const before = original.get(part.ref);
    if (!before || !part.pins.every((pin, i) => contactFits(before[i].at, pin.at))) return false;
    const pins = part.pins.map(pin => pin.at);
    const on = pins.filter(at => isOnBoard(board, at)).length;
    return on === 0 || on === pins.length;
  }).map(part => part.ref));
  const kept = <T extends {ref: string}>(list: T[]) => list.filter(entry => {
    if (keep.has(entry.ref)) return true;
    dropped.parts++;
    return false;
  });
  return {
    entries: {
      ...moved,
      placedIcs: kept(moved.placedIcs),
      placedStandardComponents: kept(moved.placedStandardComponents),
      placedAdvancedComponents: kept(moved.placedAdvancedComponents),
    },
    dropped,
  };
}
