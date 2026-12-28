import type {GridPos} from "./grid";
import type {LayoutEntries} from "./layouts";
import {fileVersionFor, type ProjectFile, type SavedWire} from "./project-file";
import {
  boardsIn, breadboardAt, breadboardBlocks, breadboardBoard, breadboardHole, breadboardShape, breadboardStripAt, BreadboardSetup, BreadboardSize,
} from "./breadboard";
import {isInWorkspace, isOnBoard, offBoardSpace} from "./off-board";
import {partPins} from "./pin-positions";

// A breadboard's circuit moved onto breadboards of another size, arrangement or gap, as the editor's
// Breadboard section and the MCP server do it: each hole to the hole of the same name on the same
// board (the same letter or rail, the same column number), wherever that board stands now, and what's
// off the boards keeping its distance from the edge it's past. Every size has its strips' rows and its
// rails' holes in the same places but for a mini board, which has no rails (so everything moves up two
// rows on it). A dev board across two boards that are another gap apart now stays where it is on the upper
// one, its other row of pins further along the strips it was in, if nothing's in the way there. What
// doesn't fit (a column past the new board's end, a rail a mini board hasn't got, a board taken away, a
// part across two boards that stand another way now) is left out, whole: a part, a wire, a note. A wire's bends join nothing, so they never decide that: each stays as near as the new
// boards have room. Pure.

export interface ResizedBreadboard {
  entries: LayoutEntries;
  dropped: {parts: number; wires: number; notes: number};
}

// Rows above the strips' first row: the top rails and the numbers' row.
const topRows = (size: BreadboardSize) => breadboardShape(size).upper[0];
const samePlace = (a: GridPos, b: GridPos) => a[0] === b[0] && a[1] === b[1];
const partCount = (entries: LayoutEntries) =>
  entries.placedIcs.length + entries.placedStandardComponents.length + entries.placedAdvancedComponents.length;
const lettersIn = (arrangement?: readonly string[]) => boardsIn(arrangement).map(board => board.letter);

// The letters in the new arrangement say which of the old boards each one is (one on its own was A):
// a board whose letter isn't in it goes, with everything on it. With no arrangement, the first stays.
export function resizedBreadboard(entries: LayoutEntries, setup: BreadboardSize | BreadboardSetup): ResizedBreadboard {
  const old = entries.board;
  if (old.type !== "breadboard") throw new Error("Only a breadboard changes size this way.");
  const asked = typeof setup === "string" ? {...old, size: setup} : setup;
  const board = breadboardBoard(asked, offBoardSpace(old));
  const were = lettersIn(old.arrangement);
  const only = asked.arrangement ? lettersIn(asked.arrangement) : [];
  const are = board.arrangement ? lettersIn(board.arrangement) : only.length === 1 ? only : [were[0]];
  const before = breadboardBlocks(old), after = breadboardBlocks(board);
  const blockNow = (i: number) => after[are.indexOf(were[i])] as typeof after[number] | undefined;

  const shift = topRows(board.size) - topRows(old.size);
  const oldShape = breadboardShape(old.size), shape = breadboardShape(board.size);
  const oldStride = oldShape.rows + (old.gap ?? 0), stride = shape.rows + (board.gap ?? 0);
  // Where the columns of boards and the rows of them are now, by where they were, as long as one of
  // their boards is there still: for what's beside the boards, over a place without one or in a gap.
  const acrossNow = new Map<number, number>(), downNow = new Map<number, number>();
  before.forEach(({across, down}, i) => {
    const now = blockNow(i);
    if (!now) return;
    if (!acrossNow.has(across)) acrossNow.set(across, now.across);
    if (!downNow.has(down)) downNow.set(down, now.down);
  });
  const boardOf = (at: GridPos) => {
    const on = breadboardAt(old, at);
    return on && {...on, now: blockNow(before.findIndex(block => block.left === on.left && block.top === on.top))};
  };
  const cellNow = ([col, row]: GridPos) => {
    const across = acrossNow.get(Math.floor(col / oldShape.cols)), down = downNow.get(Math.floor(row / oldStride));
    return {left: across === undefined ? undefined : across * shape.cols, top: down === undefined ? undefined : down * stride};
  };
  // Where a place is now: a hole's namesake, or as far past the edge as it was; undefined where it
  // has gone with its board.
  const move = (at: GridPos): GridPos | undefined => {
    const [col, row] = at;
    const on = boardOf(at);
    if (on) {
      // Check the local position first. A column lost when shrinking can otherwise
      // land in a valid hole on the next board in the shared grid.
      const x = col - on.left, y = row - on.top + shift;
      if (!on.now || x >= shape.cols || y < 0 || y >= shape.rows) return undefined;
      return [on.now.left + x, on.now.top + y];
    }
    const {left, top} = cellNow(at);
    const c = col < 0 ? col : col >= old.cols ? col + board.cols - old.cols : left === undefined ? undefined : left + col % oldShape.cols;
    const r = row < 0 ? row : row >= old.rows ? row + board.rows - old.rows : top === undefined ? undefined : top + row % oldStride + shift;
    return c === undefined || r === undefined ? undefined : [c, r];
  };
  // What's in a hole stays in one, and what's off the board off it: a rail or a column gone must never
  // turn a contact into one through the air.
  const contact = (from: GridPos): GridPos | undefined => {
    const at = move(from);
    if (!at || !isInWorkspace(board, at)) return undefined;
    return (isOnBoard(old, from) ? breadboardHole(board, at) : !isOnBoard(board, at)) ? at : undefined;
  };
  const bend = (at: GridPos): GridPos | undefined => {
    if (!isOnBoard(old, at)) return move(at);
    const {left, top} = boardOf(at)?.now ?? cellNow(at);
    if (left === undefined || top === undefined) return undefined;
    // On its board, or as far into the gap after it as that reaches now.
    const col = at[0] % oldShape.cols, row = at[1] % oldStride;
    const next = row < oldShape.rows ? Math.min(Math.max(row + shift, 0), shape.rows - 1) : Math.min(shape.rows + row - oldShape.rows, stride - 1);
    return [left + Math.min(col, shape.cols - 1), Math.min(top + next, board.rows - 1)];
  };
  const dropped = {parts: 0, wires: 0, notes: 0};

  const pads = entries.pads.flatMap(pad => {
    const at = contact(pad.at);
    if (at) return [{...pad, at}];
    dropped.notes++;
    return [];
  });
  const wires = entries.wires.flatMap(({via, ...wire}): SavedWire[] => {
    const from = contact(wire.from), to = contact(wire.to);
    if (!from || !to) {
      dropped.wires++;
      return [];
    }
    // Bends brought together, or onto an end, are one place.
    const bends: GridPos[] = [];
    for (const corner of via ?? []) {
      const at = bend(corner);
      if (at && !samePlace(at, bends[bends.length - 1] ?? from) && !samePlace(at, to)) bends.push(at);
    }
    return [{...wire, from, to, ...(bends.length ? {via: bends} : {})}];
  });
  const moved: LayoutEntries = {
    board, pads, wires,
    placedIcs: entries.placedIcs.flatMap(entry => {
      const at = move(entry.at);
      return at ? [{...entry, at}] : [];
    }),
    placedStandardComponents: entries.placedStandardComponents.flatMap(entry => {
      const from = move(entry.from), to = move(entry.to);
      return from && to ? [{...entry, from, to}] : [];
    }),
    placedAdvancedComponents: entries.placedAdvancedComponents.flatMap(entry => {
      const at = move(entry.at);
      return at ? [{...entry, at}] : [];
    }),
  };
  // A part stays whole: each pin in the hole of the same name (or still off the board), or in its strip
  // with every hole from there on free of anything else; else it's out.
  const original = new Map(partPins(entries).map(part => [part.ref, part.pins]));
  const now = partPins(moved);
  const inHole = new Map<string, Set<string>>();
  const put = (at: GridPos, what: string) => inHole.set(String(at), (inHole.get(String(at)) ?? new Set()).add(what));
  for (const {ref, pins} of now) for (const pin of pins) put(pin.at, ref);
  for (const {from, to} of wires) for (const at of [from, to]) put(at, "");
  const alongStrip = (ref: string, from: GridPos, to: GridPos) => {
    const strip = breadboardStripAt(board, from) ?? [];
    const [a, b] = [from, to].map(at => strip.findIndex(hole => samePlace(hole, at)));
    return a >= 0 && b >= 0 && strip.slice(Math.min(a, b), Math.max(a, b) + 1).every(hole => [...inHole.get(String(hole)) ?? []].every(what => what === ref));
  };
  const whole = new Set(now.filter(part => part.mountingHole
    ? isInWorkspace(board, part.mountingHole)
    : part.pins.every((pin, i) => {
      const was = original.get(part.ref)?.[i];
      const at = was && contact(was.at);
      return !!at && (samePlace(at, pin.at) || alongStrip(part.ref, at, pin.at));
    })).map(part => part.ref));
  const keep = <T extends {ref: string}>(list: T[]) => list.filter(entry => whole.has(entry.ref));
  const next: LayoutEntries = {
    ...moved,
    placedIcs: keep(moved.placedIcs),
    placedStandardComponents: keep(moved.placedStandardComponents),
    placedAdvancedComponents: keep(moved.placedAdvancedComponents),
  };
  dropped.parts = partCount(entries) - partCount(next);
  return {entries: next, dropped};
}

// A breadboard's project file (layoutProject()'s) on `setup`'s breadboards.
export function onBreadboards(project: ProjectFile, setup: BreadboardSetup): ProjectFile {
  const next = {...project, ...resizedBreadboard(project, setup).entries};
  return {...next, version: fileVersionFor(next)};
}
