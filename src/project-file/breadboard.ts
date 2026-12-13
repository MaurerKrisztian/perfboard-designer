import type {GridPos} from "./grid";
import type {SavedBreadboard} from "./project-file";

// A solderless breadboard (version 16's breadboard, see project-file.ts): a plastic block on the
// same 2.54 mm grid as a perfboard, with spring contacts under its holes joining them in fixed
// groups. Its terminal strips are its numbered columns, each two strips of five holes (j to f above
// the channel, e to a below it) that a chip straddles, and along its long edges the power rails: a
// + and a − rail above the strips and another pair below them, each joining every hole along it.
// Nothing else is joined until it's wired: a hole takes one lead or one wire end.
//
// Laid on the grid lengthways, column 1 at the left as it's printed, row j at the top and a at the
// bottom, with no holes in its margins, the channel, the rows the column numbers are printed in, or
// the gap after every fifth hole of a rail. Pure, like the rest of src/project-file/: the board's
// look, its nets, its hole names, its checks and the autorouter all read it from here.

export type BreadboardSize = "full" | "half" | "mini";
export const BREADBOARD_SIZES: readonly BreadboardSize[] = ["half", "full", "mini"];
// The classic 400-hole board: room for most circuits, and big enough on screen to work on.
export const DEFAULT_BREADBOARD_SIZE: BreadboardSize = "half";

export type RailSide = "top" | "bottom";
export type RailSign = "+" | "-";

// A power rail: one row of holes, in groups of five, all joined.
export interface BreadboardRail {
  side: RailSide;
  sign: RailSign;
  row: number;
  cols: number[];
}

export interface BreadboardShape {
  size: BreadboardSize;
  // What it's sold as: "Half size", and its holes ("400 holes").
  name: string;
  tiePoints: number;
  // Its numbered columns: 1 at grid column 1, so a column's number is its grid column.
  columns: number;
  // The grid it takes, margins included.
  cols: number;
  rows: number;
  // The grid rows of the strips' holes above the channel (j to f) and below it (e to a).
  upper: number[];
  lower: number[];
  // The two rows between e and f with no holes: a chip straddles them, its pins in e and f.
  channel: [number, number];
  // Where the column numbers are printed, between the rails and the strips.
  numberRows: number[];
  rails: BreadboardRail[];
}

// A rail's holes come in groups of five, a gap after each.
const RAIL_GROUP = 5;
const UPPER_LETTERS = ["j", "i", "h", "g", "f"];
const LOWER_LETTERS = ["e", "d", "c", "b", "a"];

function shapeOf(size: BreadboardSize, name: string, columns: number, railGroups: number): BreadboardShape {
  const withRails = railGroups > 0;
  // Rows from the top: the top rails (+ then −), the numbers, j to f, the channel, e to a, the
  // numbers, the bottom rails (+ then −). A mini board has no rails.
  const top = withRails ? 2 : 0;
  const numberTop = top;
  const upper = [0, 1, 2, 3, 4].map(i => top + 1 + i);
  const channel: [number, number] = [top + 6, top + 7];
  const lower = [0, 1, 2, 3, 4].map(i => top + 8 + i);
  const numberBottom = top + 13;
  const rows = numberBottom + 1 + (withRails ? 2 : 0);
  const cols = columns + 2;
  const span = railGroups * (RAIL_GROUP + 1) - 1;
  // From column 2 on every size, so a circuit moved between sizes keeps its rails' holes.
  const first = 2;
  const railCols = Array.from({length: span}, (_, i) => first + i).filter((_, i) => (i + 1) % (RAIL_GROUP + 1) !== 0);
  const rails: BreadboardRail[] = withRails ? [
    {side: "top", sign: "+", row: 0, cols: railCols},
    {side: "top", sign: "-", row: 1, cols: railCols},
    {side: "bottom", sign: "+", row: numberBottom + 1, cols: railCols},
    {side: "bottom", sign: "-", row: numberBottom + 2, cols: railCols},
  ] : [];
  return {
    size, name, columns, cols, rows, upper, lower, channel, numberRows: [numberTop, numberBottom], rails,
    tiePoints: columns * 10 + railCols.length * rails.length,
  };
}

const SHAPES: Record<BreadboardSize, BreadboardShape> = {
  full: shapeOf("full", "Full size", 63, 10),
  half: shapeOf("half", "Half size", 30, 5),
  mini: shapeOf("mini", "Mini", 17, 0),
};

export function breadboardShape(size: BreadboardSize): BreadboardShape {
  return SHAPES[size];
}

export function isBreadboardSize(value: unknown): value is BreadboardSize {
  return value === "full" || value === "half" || value === "mini";
}

// What a breadboard's grid position is: a hole of a terminal strip (its column's number, its row's
// letter and which half of the board it's in), a hole of a rail, or nothing (undefined: the
// margins, the channel, the numbers' rows, a rail's gaps, off the board).
export type BreadboardHole =
  | {kind: "strip"; column: number; letter: string; half: "upper" | "lower"}
  | {kind: "rail"; rail: BreadboardRail; column: number};

export function breadboardHole(size: BreadboardSize, [col, row]: GridPos): BreadboardHole | undefined {
  const shape = SHAPES[size];
  if (col < 1 || col > shape.columns) return undefined;
  const upper = shape.upper.indexOf(row);
  if (upper >= 0) return {kind: "strip", column: col, letter: UPPER_LETTERS[upper], half: "upper"};
  const lower = shape.lower.indexOf(row);
  if (lower >= 0) return {kind: "strip", column: col, letter: LOWER_LETTERS[lower], half: "lower"};
  const rail = shape.rails.find(item => item.row === row);
  return rail && rail.cols.includes(col) ? {kind: "rail", rail, column: col} : undefined;
}

// Every hole of a breadboard, column by column.
export function breadboardHoles(size: BreadboardSize): GridPos[] {
  const shape = SHAPES[size];
  const holes: GridPos[] = [];
  for (let col = 1; col <= shape.columns; col++) {
    for (const row of [...shape.upper, ...shape.lower]) holes.push([col, row]);
  }
  for (const rail of shape.rails) for (const col of rail.cols) holes.push([col, rail.row]);
  return holes;
}

// The groups of holes the board's contacts join: each column's two strips of five, and each rail.
export function breadboardStrips(size: BreadboardSize): GridPos[][] {
  const shape = SHAPES[size];
  const strips: GridPos[][] = [];
  for (let col = 1; col <= shape.columns; col++) {
    strips.push(shape.upper.map((row): GridPos => [col, row]));
    strips.push(shape.lower.map((row): GridPos => [col, row]));
  }
  for (const rail of shape.rails) strips.push(rail.cols.map((col): GridPos => [col, rail.row]));
  return strips;
}

// The holes joined to `at` by the board itself (its strip or rail, `at` included), or undefined
// where there's no hole.
export function breadboardStripAt(size: BreadboardSize, at: GridPos): GridPos[] | undefined {
  const hole = breadboardHole(size, at);
  if (!hole) return undefined;
  const shape = SHAPES[size];
  if (hole.kind === "rail") return hole.rail.cols.map((col): GridPos => [col, hole.rail.row]);
  return (hole.half === "upper" ? shape.upper : shape.lower).map((row): GridPos => [at[0], row]);
}

// Count contacts locally, before jumpers combine strips into larger electrical nets.
// An on-board jumper end is loose if it is the only contact on its strip.
export function singleContact(size: BreadboardSize, contacts: GridPos[]): (at: GridPos) => boolean {
  const key = (at: GridPos) => {
    const hole = breadboardHole(size, at);
    if (hole?.kind === "rail") return `rail-${hole.rail.row}`;
    if (hole) return `${hole.half}-${hole.column}`;
    return undefined;
  };
  const counts = new Map<string, number>();
  for (const contact of contacts) {
    const strip = key(contact);
    if (strip) counts.set(strip, (counts.get(strip) ?? 0) + 1);
  }
  return at => counts.get(key(at) ?? "") === 1;
}

// A rail's sign as printed: "+" or "−" (a real minus sign).
export const railSignText = (sign: RailSign) => sign === "+" ? "+" : "−";

// A rail's name: "top + rail".
export const railName = (rail: Pick<BreadboardRail, "side" | "sign">) => `${rail.side} ${railSignText(rail.sign)} rail`;

// A hole's name as the board prints it: its row's letter then its column's number for a strip's
// hole ("a12"), a rail's side and sign then the number of the column it's beside for a rail's
// ("top +12", "bottom −3"). A place with no hole is named by where it is ("the channel at 12").
export function breadboardHoleName(size: BreadboardSize, at: GridPos): string {
  const hole = breadboardHole(size, at);
  if (hole?.kind === "strip") return `${hole.letter}${hole.column}`;
  if (hole) return `${hole.rail.side} ${railSignText(hole.rail.sign)}${hole.column}`;
  const shape = SHAPES[size];
  const [col, row] = at;
  if (col < 1 || col > shape.columns || row < 0 || row >= shape.rows) return "the edge";
  if (shape.channel.includes(row)) return `the channel at ${col}`;
  const rail = shape.rails.find(item => item.row === row);
  if (rail) return `a gap in the ${railName(rail)} at ${col}`;
  return `the numbers' row at ${col}`;
}

// The board for a size, as a file saves it (version 16).
export function breadboardBoard(size: BreadboardSize, offBoardSpace = 0): SavedBreadboard {
  const shape = SHAPES[size];
  return {type: "breadboard", size, cols: shape.cols, rows: shape.rows, ...(offBoardSpace > 0 ? {offBoardSpace} : {})};
}
