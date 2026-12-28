import type {GridPos} from "./grid";
import {breadboardBlocks, breadboardShape, breadboardStripKey, type BreadboardBlock, type BreadboardSetup} from "./breadboard";

// Where a part held over breadboards goes in: the nearest place to the one it's held at where each of
// its pins has a free hole on a strip of its own. So a chip clicks into place across the channel, and a
// wide dev board across two boards, without being lined up with either by eye. Pure: the editor places
// and drags parts by it.

// How far it may land from where it's held, in rows and in columns.
export interface Reach {
  rows: number;
  columns: number;
}

// For a chip or a dev board: from anywhere on a board to its channel or to the gap beside it, and past
// a neighbour's end.
export const CHIP_REACH: Reach = {rows: 9, columns: 4};
// For any other part: to the hole beside one that's taken, or over the channel.
export const PART_REACH: Reach = {rows: 4, columns: 2};

// A step along the board counts for more than one across it: the pointer says which columns.
const COLUMN_COST = 1.5;
// A dev board with its rows of pins this far apart has at most one free hole by some of its pins on a
// board of its own, and four by each across two: it goes this many rows further to get there.
const WIDE = 9;
const FURTHER = 4;

// `pins`: its pins from its anchor (the pin its position is given by), `at` where the anchor is held,
// `free` whether these holes can all take a pin. A wide dev board held where it would go across two
// boards goes across them or nowhere: on one of them, its pins would have no free holes by them.
// With something in its way everywhere in reach, it's where it would go but for that, for the editor to
// say what is. Undefined with no place in reach where its pins have holes at all.
export function landingPlace(
  board: BreadboardSetup, pins: readonly GridPos[], at: GridPos, free: (contacts: GridPos[]) => boolean, reach: Reach = CHIP_REACH,
): GridPos | undefined {
  if (!pins.length) return undefined;
  const {columns, rows: height} = breadboardShape(board.size);
  const stride = height + (board.gap ?? 0);
  const along = pins.map(([col]) => col), down = pins.map(([, row]) => row);
  const start = Math.min(...along), end = Math.max(...along);
  const first = Math.min(...down), last = Math.max(...down);
  if (end - start >= columns) return undefined;
  // Along the board it's held over, or the nearest. Held past that board's end, it lies against that end.
  const {left: from} = nearestBlock(board, at[0] + (start + end) / 2, at[1] + (first + last) / 2);
  const left = from + 1 - start, right = from + columns - end;
  const near = Math.min(Math.max(at[0], left), right);
  const places: {at: GridPos; cost: number; across: boolean}[] = [];
  for (let row = at[1] - reach.rows; row <= at[1] + reach.rows; row++) {
    const across = Math.floor((row + first) / stride) !== Math.floor((row + last) / stride);
    const further = last - first >= WIDE && !across ? FURTHER : 0;
    for (let col = Math.max(left, near - reach.columns); col <= Math.min(right, near + reach.columns); col++) {
      places.push({at: [col, row], cost: Math.abs(row - at[1]) + COLUMN_COST * Math.abs(col - near) + further, across});
    }
  }
  let nearest: typeof places[number] | undefined;
  for (const place of places.sort((a, b) => a.cost - b.cost)) {
    if (nearest?.across && !place.across && last - first >= WIDE) continue;
    const contacts = pins.map(([col, row]): GridPos => [place.at[0] + col, place.at[1] + row]);
    if (!onOwnStrips(board, contacts)) continue;
    if (free(contacts)) return place.at;
    nearest ??= place;
  }
  return nearest?.at;
}

// The board a place is on, or the nearest to it.
function nearestBlock(board: BreadboardSetup, col: number, row: number): BreadboardBlock {
  const {cols, rows} = breadboardShape(board.size);
  const past = (at: number, from: number, size: number) => Math.max(from - 0.5 - at, 0, at - (from + size - 0.5));
  const away = ({left, top}: BreadboardBlock) => Math.hypot(past(col, left, cols), past(row, top, rows));
  return breadboardBlocks(board).reduce((best, block) => away(block) < away(best) ? block : best);
}

// Whether each of these places is a hole, no two of them on one strip or rail.
export function onOwnStrips(board: BreadboardSetup, contacts: readonly GridPos[]): boolean {
  const strips = contacts.map(at => breadboardStripKey(board, at));
  return !strips.includes(undefined) && new Set(strips).size === strips.length;
}
