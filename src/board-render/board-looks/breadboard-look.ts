import {gridToPx, GRID_PITCH_PX} from "../../project-file/grid";
import {breadboardBlocks, breadboardShape, BreadboardShape, railSignText} from "../../project-file/breadboard";
import {BoardLook} from "./board-look";
import {Painter, Point} from "../painter/painter";

// A solderless breadboard (src/project-file/breadboard.ts): an off-white plastic block, its square
// holes in groups (each column's two strips of five, the power rails' groups of five), the channel
// down its middle that chips straddle, a red line beside each + rail and a blue one beside each −
// rail, and what it prints: the column numbers (1, 5, 10…) above and below the strips, the rows'
// letters at both ends, a + and a − at each end of each rail. The holes are drawn by the board's
// hole layer (holes.ts), only where it has one.

const BREADBOARD_COLOR = "#f1eee6";
const BREADBOARD_EDGE = "#cfc9ba";
const CHANNEL_COLOR = "#e2ded2";
const CHANNEL_EDGE = "#cbc5b6";
export const BREADBOARD_INK = "#57554d";
const RAIL_RED = "#d63a3a";
const RAIL_BLUE = "#2f62c9";
// A hole: a square opening onto the contact under it.
const HOLE_SIDE = 13;
const HOLE_COLOR = "#3b3a37";
const HOLE_SHADE = "#1d1c1a";

// How far a rail's line is from its holes' middle, towards the edge it's printed on.
const RAIL_LINE_OFFSET = 0.36 * GRID_PITCH_PX;

export const breadboardLook: BoardLook = {
  paintBoard(painter, board, _width, _height, zoom) {
    if (board.type !== "breadboard") return;
    const shape = breadboardShape(board.size);
    for (const {left, top, label} of breadboardBlocks(board)) {
      painter.group({translate: [left * GRID_PITCH_PX, top * GRID_PITCH_PX]}, () => {
        painter.rect(0.5, 0.5, shape.cols * GRID_PITCH_PX - 1, shape.rows * GRID_PITCH_PX - 1, {fill: BREADBOARD_COLOR, stroke: {paint: BREADBOARD_EDGE, width: 1}}, 10);
        paintChannel(painter, shape, !!label);
        paintRails(painter, shape);
        paintBreadboardPrint(painter, shape, BREADBOARD_INK, zoom, label);
      });
    }
  },

  hole: {
    id: "breadboard-hole",
    radius: HOLE_SIDE / 2 + 2,
    draw(painter) {
      const half = HOLE_SIDE / 2;
      painter.rect(-half, -half, HOLE_SIDE, HOLE_SIDE, {fill: HOLE_COLOR}, 2);
      // The contact's shadow along the opening's top edge.
      painter.rect(-half + 1.5, -half + 1.5, HOLE_SIDE - 3, 4, {fill: HOLE_SHADE}, 1);
    },
  },
};

// The groove between rows e and f, the length of the strips; shorter on one of several boards, whose
// name is printed at its ends (`named`).
export function channelBox(shape: BreadboardShape, named: boolean): {x: number; y: number; width: number; height: number} {
  const [first, second] = shape.channel;
  const y = gridToPx(first) - GRID_PITCH_PX * 0.18;
  const x = gridToPx(0) + (named ? GRID_PITCH_PX * 0.5 : 0);
  return {x, y, width: gridToPx(0) + gridToPx(shape.columns + 1) - 2 * x, height: gridToPx(second) + GRID_PITCH_PX * 0.18 - y};
}

function paintChannel(painter: Painter, shape: BreadboardShape, named: boolean) {
  const {x, y, width, height} = channelBox(shape, named);
  painter.rect(x, y, width, height, {fill: CHANNEL_COLOR}, 4);
  for (const edge of [y, y + height]) painter.line([{x, y: edge}, {x: x + width, y: edge}], {paint: CHANNEL_EDGE, width: 1.5});
}

// Where a rail's coloured line runs: along its outer side, away from the strips.
export interface RailLine {
  from: Point;
  to: Point;
  color: string;
}

export function railLines(shape: BreadboardShape): RailLine[] {
  return shape.rails.map(rail => {
    const partner = shape.rails.find(other => other.side === rail.side && other !== rail);
    const outward = partner && partner.row > rail.row ? -1 : 1;
    const y = gridToPx(rail.row) + outward * RAIL_LINE_OFFSET;
    return {
      from: {x: gridToPx(rail.cols[0]) - GRID_PITCH_PX * 0.4, y},
      to: {x: gridToPx(rail.cols[rail.cols.length - 1]) + GRID_PITCH_PX * 0.4, y},
      color: rail.sign === "+" ? RAIL_RED : RAIL_BLUE,
    };
  });
}

// A letter, number or sign printed on a breadboard, centred on its place.
export interface BreadboardLetter {
  text: string;
  x: number;
  y: number;
  size: number;
  weight: 600 | 700;
  // A rail's sign, in its rail's colour; the rest are in the print's.
  color?: string;
}

const LETTERS = ["j", "i", "h", "g", "f", "e", "d", "c", "b", "a"];

// What a breadboard prints: the column numbers (1, then every fifth; fewer and bigger seen from
// afar, `sparse`), the rows' letters at both ends, each rail's sign at both of its, and, of several
// boards, which one it is (`label`) at the ends of its channel. The 3D board prints the same.
export function breadboardLetters(shape: BreadboardShape, label = "", sparse = false): BreadboardLetter[] {
  const print = {size: sparse ? 26 : 19, weight: 600} as const;
  const ends = [gridToPx(0), gridToPx(shape.columns + 1)];
  const numbers = Array.from({length: shape.columns}, (_, i) => i + 1).filter(n => n === 1 || n % (sparse ? 10 : 5) === 0);
  return [
    ...(label ? ends.map(x => ({text: label, x, y: gridToPx(shape.channel[0] + 0.5), size: 33, weight: 700} as const)) : []),
    ...shape.numberRows.flatMap(row => numbers.map(n => ({text: String(n), x: gridToPx(n), y: gridToPx(row), ...print}))),
    ...[...shape.upper, ...shape.lower].flatMap((row, i) => ends.map(x => ({text: LETTERS[i], x, y: gridToPx(row), ...print}))),
    ...shape.rails.flatMap(({sign, row}) => ends.map(x =>
      ({text: railSignText(sign), x, y: gridToPx(row), size: 24, weight: 700, color: sign === "+" ? RAIL_RED : RAIL_BLUE} as const))),
  ];
}

function paintLetter(painter: Painter, {text, x, y, size, weight, color}: BreadboardLetter, ink: string) {
  painter.text(text, x, y, {font: {family: "sans", size, weight}, color: color ?? ink, align: "center", baseline: "middle"});
}

// Its letters and numbers in `color`, without the rails' signs: the circuit view prints them so too.
export function paintBreadboardPrint(painter: Painter, shape: BreadboardShape, color: string, zoom = 1, label = "") {
  for (const letter of breadboardLetters(shape, label, zoom < 0.3)) if (!letter.color) paintLetter(painter, letter, color);
}

function paintRails(painter: Painter, shape: BreadboardShape) {
  for (const {from, to, color} of railLines(shape)) painter.line([from, to], {paint: color, width: 3, cap: "round"});
  for (const letter of breadboardLetters(shape)) if (letter.color) paintLetter(painter, letter, letter.color);
}
