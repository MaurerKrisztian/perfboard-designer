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
//
// A circuit may take several breadboards of one size, on one grid: each below another, their long edges
// facing with a few empty rows between them, or beside another, their short ends touching. Which stands
// where is the boards' arrangement, and each has a letter of its own there, which it keeps as others
// come and go. Nothing joins them but the jumpers put between them (their rails neither), and a dev
// board too wide to leave free holes on one goes across it and the one below, a header row in each.

export type BreadboardSize = "full" | "half" | "mini";
export const BREADBOARD_SIZES: readonly BreadboardSize[] = ["half", "full", "mini"];
// The classic 400-hole board: room for most circuits, and big enough on screen to work on.
export const DEFAULT_BREADBOARD_SIZE: BreadboardSize = "half";

// The breadboards a layout is built on, as the project file has them.
export interface BreadboardSetup {
  size: BreadboardSize;
  // Where several stand, as a picture of them: a line for each row of boards, top first, with a letter
  // for each board and a space where there's none. ["AB", "C"] is B to the right of A, and C below A.
  // Absent for one on its own, which has no letter.
  arrangement?: readonly string[];
  // The empty grid rows between the plastic edges of a board and the one below it. Only with more than
  // one row of boards.
  gap?: number;
}

export const MAX_BREADBOARDS = 4;
export const MAX_BREADBOARD_GAP = 12;

// How far apart the header rows of a common wide dev board are, in holes: 0.9″, as on a NodeMCU or a
// 30-pin ESP32 DevKit.
const USUAL_PITCH = 9;

export type RailSide = "top" | "bottom";
export type RailSign = "+" | "-";

// A power rail: one row of holes, in groups of five, all joined.
export interface BreadboardRail {
  // Which board it's on, where there are several: "A".
  label?: string;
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

// A place for a board among the others: how many along and how many down.
export interface BreadboardSpot {
  across: number;
  down: number;
}

// One on its own, as an arrangement: it's A once there are others.
const ALONE: readonly string[] = ["A"];

// The boards of an arrangement and where each stands, in their letters' order.
export function boardsIn(arrangement: readonly string[] = ALONE): (BreadboardSpot & {letter: string})[] {
  return arrangement
    .flatMap((line, down) => [...line].flatMap((letter, across) => letter === " " ? [] : [{letter, across, down}]))
    .sort((a, b) => a.letter < b.letter ? -1 : 1);
}

export const breadboardCount = ({arrangement}: BreadboardSetup) => arrangement ? boardsIn(arrangement).length : 1;

// How many boards wide and how many deep an arrangement is.
export const breadboardSpan = (arrangement: readonly string[] = ALONE): BreadboardSpot =>
  ({across: Math.max(...arrangement.map(line => line.length)), down: arrangement.length});

// Whether any board has another straight below it: two that a wide dev board can go across.
export function anyStacked({arrangement}: BreadboardSetup): boolean {
  const boards = boardsIn(arrangement);
  return boards.some(({across, down}) => boards.some(other => other.across === across && other.down === down + 1));
}

// An arrangement as files keep it, from anything: a capital letter of its own for each of 2 to
// MAX_BREADBOARDS boards, and no row or column without one. Undefined for one board on its own, and for
// what isn't an arrangement.
export function readArrangement(value: unknown): readonly string[] | undefined {
  if (!Array.isArray(value) || !value.every((line): line is string => typeof line === "string" && /^[A-Z ]*$/.test(line))) return undefined;
  const boards = boardsIn(value);
  if (boards.length < 2 || boards.length > MAX_BREADBOARDS || new Set(boards.map(board => board.letter)).size < boards.length) return undefined;
  const used = (places: number[]) => [...new Set(places)].sort((a, b) => a - b);
  return used(boards.map(board => board.down)).map(down =>
    used(boards.map(board => board.across)).map(across =>
      boards.find(board => board.across === across && board.down === down)?.letter ?? " ").join("").trimEnd());
}

// Where another board could go: to the right of one there is or below it, or in a place left free
// among them. None once there are as many as may be.
export function freeSpots(setup: BreadboardSetup): BreadboardSpot[] {
  if (breadboardCount(setup) >= MAX_BREADBOARDS) return [];
  const span = breadboardSpan(setup.arrangement);
  const taken = new Set(boardsIn(setup.arrangement).map(({across, down}) => `${across},${down}`));
  const spots: BreadboardSpot[] = [];
  for (let down = 0; down <= span.down; down++) {
    for (let across = 0; across <= span.across; across++) {
      const beside = [[across - 1, down], [across, down - 1], [across + 1, down], [across, down + 1]];
      if (!taken.has(`${across},${down}`) && beside.some(place => taken.has(place.join()))) spots.push({across, down});
    }
  }
  return spots;
}

// Where the next one goes when nobody says: below, in the column with the fewest boards.
export function nextSpot({arrangement}: BreadboardSetup): BreadboardSpot {
  const boards = boardsIn(arrangement);
  const columns = Array.from({length: breadboardSpan(arrangement).across}, (_, across) => boards.filter(board => board.across === across).map(board => board.down));
  const fewest = Math.min(...columns.map(column => column.length));
  const across = columns.findIndex(column => column.length === fewest);
  let down = 0;
  while (columns[across].includes(down)) down++;
  return {across, down};
}

function putIn(arrangement: readonly string[], letter: string, {across, down}: BreadboardSpot): string[] {
  const lines = [...arrangement];
  while (lines.length <= down) lines.push("");
  const line = lines[down].padEnd(across + 1);
  lines[down] = line.slice(0, across) + letter + line.slice(across + 1);
  return lines;
}

// The boards with another at `spot`, under the first letter none of them has: the rest stay where they
// are and keep their names.
export function withBreadboardAt(setup: BreadboardSetup, spot: BreadboardSpot = nextSpot(setup)): BreadboardSetup {
  const lines = setup.arrangement ?? ALONE;
  const letters = boardsIn(lines).map(board => board.letter);
  let code = 65;
  while (letters.includes(String.fromCharCode(code))) code++;
  return {...setup, arrangement: putIn(lines, String.fromCharCode(code), spot)};
}

// The boards without one of them: the rest keep their names, moving up only where a whole row or column
// of boards is gone.
export function withoutBreadboard(setup: BreadboardSetup, letter: string): BreadboardSetup {
  return {...setup, arrangement: (setup.arrangement ?? ALONE).map(line => line.replace(letter, " "))};
}

// The boards with one of them at `spot` instead, a free one: it keeps its name, as the rest do.
export function withBreadboardMoved(setup: BreadboardSetup, letter: string, spot: BreadboardSpot): BreadboardSetup {
  return {...setup, arrangement: putIn(withoutBreadboard(setup, letter).arrangement ?? ALONE, letter, spot)};
}

// A board that stands elsewhere among them than it did, and the one it's below now.
export function movedBreadboard(before: BreadboardSetup, after: BreadboardSetup): {letter: string; below?: string} | undefined {
  const was = new Map(boardsIn(before.arrangement).map(board => [board.letter, board]));
  const boards = boardsIn(after.arrangement);
  const moved = boards.find(({letter, across, down}) => {
    const from = was.get(letter);
    return !!from && (from.across !== across || from.down !== down);
  });
  if (!moved) return undefined;
  const below = boards.find(({across, down}) => across === moved.across && down === moved.down - 1)?.letter;
  return {letter: moved.letter, ...(below ? {below} : {})};
}

// One of the boards as it lies on the grid: its letter ("" for one on its own), where it stands among
// the others, the grid column and row its plastic starts at, and those of its strips' holes and rails.
export interface BreadboardBlock extends BreadboardSpot {
  label: string;
  left: number;
  top: number;
  upper: number[];
  lower: number[];
  rails: BreadboardRail[];
}

export function breadboardBlocks({size, arrangement, gap = 0}: BreadboardSetup): BreadboardBlock[] {
  const shape = SHAPES[size];
  return boardsIn(arrangement).map(({letter, across, down}) => {
    const label = arrangement ? letter : "";
    const left = across * shape.cols, top = down * (shape.rows + gap);
    return {
      label, across, down, left, top,
      upper: shape.upper.map(r => top + r),
      lower: shape.lower.map(r => top + r),
      rails: shape.rails.map(rail => ({...rail, row: top + rail.row, cols: rail.cols.map(col => left + col), label})),
    };
  });
}

// What they're called and how many holes they have between them: "Half size", "2 × half size".
export function breadboardSummary(setup: BreadboardSetup): {name: string; tiePoints: number} {
  const shape = SHAPES[setup.size];
  const count = breadboardCount(setup);
  return {name: count > 1 ? `${count} × ${shape.name.toLowerCase()}` : shape.name, tiePoints: count * shape.tiePoints};
}

// How far apart, in holes, the header rows of a module are that goes across two boards with this gap
// between them: in row a of one and row j of the one below, the rows by their facing edges, which leave
// the other four holes of every strip free for wires.
export function bridgePitch(size: BreadboardSize, gap: number): number {
  const shape = SHAPES[size];
  return gap + shape.rows + shape.upper[0] - shape.lower[4];
}

// The gap that lets a module with header rows this far apart go across two boards; undefined for one
// too narrow to reach (a 0.6″ Nano, past the rails between) or too wide.
export function bridgeGap(size: BreadboardSize, pitch: number): number | undefined {
  const gap = pitch - bridgePitch(size, 0);
  return gap >= 0 && gap <= MAX_BREADBOARD_GAP ? gap : undefined;
}

// The gap to leave between boards for modules with header rows these far apart: the widest's, as a
// narrower one manages on a board of its own; with none to go across, room for a usual 0.9″ dev
// board, or none between mini boards, which clip together.
export function gapForModules(size: BreadboardSize, pitches: readonly number[] = []): number {
  const usual = SHAPES[size].rails.length ? [USUAL_PITCH] : [];
  for (const pitch of [...[...pitches].sort((a, b) => b - a), ...usual]) {
    const gap = bridgeGap(size, pitch);
    if (gap !== undefined) return gap;
  }
  return 0;
}

// The board a place is on, its holes, channel and margins alike: its letter ("" for one on its own) and
// the grid column and row it starts at. Undefined in the gap below a board, where there's none, and off
// the grid.
export function breadboardAt({size, arrangement, gap = 0}: BreadboardSetup, [col, row]: GridPos): Pick<BreadboardBlock, "label" | "left" | "top"> | undefined {
  const shape = SHAPES[size];
  if (col < 0 || row < 0) return undefined;
  const across = Math.floor(col / shape.cols), down = Math.floor(row / (shape.rows + gap));
  const letter = (arrangement ?? ALONE)[down]?.[across] ?? " ";
  const left = across * shape.cols, top = down * (shape.rows + gap);
  return letter === " " || row >= top + shape.rows ? undefined : {label: arrangement ? letter : "", left, top};
}

// A hole, by the number printed at its column. A strip's first hole is its top one.
export type BreadboardHole =
  | {kind: "strip"; column: number; letter: string; half: "upper" | "lower"; first: GridPos}
  | {kind: "rail"; rail: BreadboardRail; column: number};

export function breadboardHole(board: BreadboardSetup, at: GridPos): BreadboardHole | undefined {
  const on = breadboardAt(board, at);
  if (!on) return undefined;
  const shape = SHAPES[board.size];
  const [col, row] = at;
  const column = col - on.left, line = row - on.top;
  if (column < 1 || column > shape.columns) return undefined;
  const upper = shape.upper.indexOf(line);
  if (upper >= 0) return {kind: "strip", column, letter: UPPER_LETTERS[upper], half: "upper", first: [col, row - upper]};
  const lower = shape.lower.indexOf(line);
  if (lower >= 0) return {kind: "strip", column, letter: LOWER_LETTERS[lower], half: "lower", first: [col, row - lower]};
  const rail = shape.rails.find(item => item.row === line);
  if (!rail?.cols.includes(column)) return undefined;
  return {kind: "rail", rail: {...rail, row, cols: rail.cols.map(c => on.left + c), label: on.label}, column};
}

// Each block has its own contacts, even when two blocks touch.
export function breadboardStrips(board: BreadboardSetup): GridPos[][] {
  const strips: GridPos[][] = [];
  for (const {left, upper, lower, rails} of breadboardBlocks(board)) {
    for (let col = left + 1; col <= left + SHAPES[board.size].columns; col++) {
      strips.push(upper.map(row => [col, row]), lower.map(row => [col, row]));
    }
    for (const rail of rails) strips.push(rail.cols.map(col => [col, rail.row]));
  }
  return strips;
}

export function breadboardHoles(board: BreadboardSetup): GridPos[] {
  return breadboardStrips(board).flat();
}

export function breadboardStripAt(board: BreadboardSetup, at: GridPos): GridPos[] | undefined {
  const hole = breadboardHole(board, at);
  if (!hole) return undefined;
  if (hole.kind === "rail") return hole.rail.cols.map(col => [col, hole.rail.row]);
  const [col, row] = hole.first;
  return Array.from({length: 5}, (_, i) => [col, row + i]);
}

// Which strip or rail a hole is on, as a key: its first hole.
export function breadboardStripKey(board: BreadboardSetup, at: GridPos): string | undefined {
  const hole = breadboardHole(board, at);
  if (!hole) return undefined;
  return hole.kind === "rail" ? `${hole.rail.cols[0]},${hole.rail.row}` : hole.first.join();
}

// Count contacts locally, before jumpers combine strips into larger electrical nets.
// An on-board jumper end is loose if it is the only contact on its strip.
export function singleContact(board: BreadboardSetup, contacts: GridPos[]): (at: GridPos) => boolean {
  const counts = new Map<string, number>();
  for (const contact of contacts) {
    const strip = breadboardStripKey(board, contact);
    if (strip) counts.set(strip, (counts.get(strip) ?? 0) + 1);
  }
  return at => counts.get(breadboardStripKey(board, at) ?? "") === 1;
}

// A rail's sign as printed: "+" or "−" (a real minus sign).
export const railSignText = (sign: RailSign) => sign === "+" ? "+" : "−";

// A rail in words: "the top + rail", or "A's top + rail" with several boards.
export const railName = (rail: Pick<BreadboardRail, "side" | "sign" | "label">) =>
  `${rail.label ? `${rail.label}'s` : "the"} ${rail.side} ${railSignText(rail.sign)} rail`;

// A hole's name as the board prints it: its row's letter then its column's number for a strip's
// hole ("a12"), a rail's side and sign then the number of the column it's beside for a rail's
// ("top +12", "bottom −3"), after its board's letter where there are several ("B:a12"). A place with
// no hole is named by where it is ("the channel at 12", "B's channel at 12").
export function breadboardHoleName(board: BreadboardSetup, at: GridPos): string {
  const on = breadboardAt(board, at);
  if (!on) return isOnGrid(breadboardBoard(board), at) ? "the space between boards" : "the edge";
  const {label} = on;
  const hole = breadboardHole(board, at);
  if (hole) return `${label ? label + ":" : ""}${hole.kind === "strip" ? hole.letter : `${hole.rail.side} ${railSignText(hole.rail.sign)}`}${hole.column}`;
  const shape = SHAPES[board.size];
  const column = at[0] - on.left, line = at[1] - on.top;
  const the = label ? `${label}'s` : "the";
  if (column < 1 || column > shape.columns) return `${the} edge`;
  if (shape.channel.includes(line)) return `${the} channel at ${column}`;
  const rail = shape.rails.find(item => item.row === line);
  if (rail) return `a gap in ${railName({...rail, label})} at ${column}`;
  return `${the} numbers' row at ${column}`;
}

const isOnGrid = ({cols, rows}: SavedBreadboard, [col, row]: GridPos) => col >= 0 && row >= 0 && col < cols && row < rows;

// The columns a rail has holes at, as people say them: "2-6, 8-12, 14-18, 20-24, 26-30".
export function railColumnsText(size: BreadboardSize): string {
  const cols = SHAPES[size].rails[0]?.cols ?? [];
  return cols.flatMap((col, i) => i % RAIL_GROUP ? [] : [`${col}-${cols[i + RAIL_GROUP - 1]}`]).join(", ");
}

// What somebody means by a hole's name: the hole, or a whole rail, named without a column
// ("B:top +"). Else why there's no such hole, in words.
export type NamedPlace = {at: GridPos} | {rail: GridPos[]} | {problem: string};

const PLACE_NAME = /^(?:([a-z])\s*:?\s*)?(?:([a-j])\s*(\d{1,3})|(top|bottom)\s*([+−–-])\s*(\d{1,3})?)$/i;

// A name read back as breadboardHoleName() gives it, however it's typed ("b:A12", "top -3"): for
// programs told where things go as the board's print says it. Undefined for text that names no hole.
export function breadboardPlaceNamed(board: BreadboardSetup, text: string): NamedPlace | undefined {
  const match = PLACE_NAME.exec(text.trim());
  if (!match) return undefined;
  const [, letter, row, number, side, sign, railNumber] = match;
  const {name, columns, upper, lower, rails} = SHAPES[board.size];
  const blocks = breadboardBlocks(board);
  const place = row ? `${row.toLowerCase()}${Number(number)}` : `${side.toLowerCase()} ${sign === "+" ? "+" : "−"}${railNumber ? Number(railNumber) : ""}`;
  const label = letter?.toUpperCase();
  if (!label && board.arrangement) return {problem: `there are ${blocks.length} breadboards: say which one, ${blocks.map(block => `"${block.label}:${place}"`).join(" or ")}`};
  const block = blocks.find(item => item.label === label) ?? (board.arrangement || (label && label !== "A") ? undefined : blocks[0]);
  if (!block) return {problem: `there's no breadboard ${label}: ${board.arrangement ? `they're ${blocks.map(item => item.label).join(", ")}` : "there's only one"}`};
  const size = name.toLowerCase();
  if (row) {
    const column = Number(number);
    if (column < 1 || column > columns) return {problem: `there's no column ${column}: a ${size} breadboard's are 1 to ${columns}`};
    const [above, below] = [UPPER_LETTERS.indexOf(row.toLowerCase()), LOWER_LETTERS.indexOf(row.toLowerCase())];
    return {at: [block.left + column, block.top + (above >= 0 ? upper[above] : lower[below])]};
  }
  const rail = rails.find(item => item.side === side.toLowerCase() && item.sign === (sign === "+" ? "+" : "-"));
  if (!rail) return {problem: `a ${size} breadboard has no power rails`};
  if (!railNumber) return {rail: rail.cols.map(col => [block.left + col, block.top + rail.row])};
  const column = Number(railNumber);
  if (!rail.cols.includes(column)) return {problem: `a rail has no hole at ${column}: they're at ${railColumnsText(board.size)}`};
  return {at: [block.left + column, block.top + rail.row]};
}

// A column's number and a row's letter, or its rail's sign, as the boards print them: "" where they
// print none (their margins, the rows between them).
export function breadboardColumnLabel({size}: BreadboardSetup, col: number): string {
  const {cols, columns} = SHAPES[size];
  const column = col % cols;
  return column >= 1 && column <= columns ? String(column) : "";
}

export function breadboardRowLabel({size, gap = 0}: BreadboardSetup, row: number): string {
  const line = row % (SHAPES[size].rows + gap);
  const hole = breadboardHole({size}, [1, line]) ?? breadboardHole({size}, [2, line]);
  return !hole ? "" : hole.kind === "strip" ? hole.letter : railSignText(hole.rail.sign);
}

// The boards as a project file has them, the grid they take worked out from their size, arrangement and
// gap (which a file may give wrong). One on its own says neither an arrangement nor a gap.
export function breadboardBoard(setup: BreadboardSetup | BreadboardSize, offBoardSpace = 0): SavedBreadboard {
  const {size, gap = 0, ...given} = typeof setup === "string" ? {size: setup} as BreadboardSetup : setup;
  const shape = SHAPES[size];
  const arrangement = readArrangement(given.arrangement);
  const {across, down} = breadboardSpan(arrangement);
  const space = down > 1 && Number.isInteger(gap) && gap >= 0 && gap <= MAX_BREADBOARD_GAP ? gap : 0;
  return {
    type: "breadboard", size, cols: across * shape.cols, rows: down * shape.rows + (down - 1) * space,
    ...(arrangement ? {arrangement} : {}), ...(down > 1 ? {gap: space} : {}),
    ...(offBoardSpace > 0 ? {offBoardSpace} : {}),
  };
}

// Whether two setups are the same boards in the same places.
export const sameBreadboards = (a: BreadboardSetup, b: BreadboardSetup) =>
  a.size === b.size && String(a.arrangement) === String(b.arrangement) && a.gap === b.gap;
