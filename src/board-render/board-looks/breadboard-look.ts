import {gridToPx, GRID_PITCH_PX} from "../../project-file/grid";
import {breadboardShape, BreadboardShape, railSignText} from "../../project-file/breadboard";
import {BoardLook} from "./board-look";
import {Painter} from "../painter/painter";

// A solderless breadboard (src/project-file/breadboard.ts): an off-white plastic block, its square
// holes in groups (each column's two strips of five, the power rails' groups of five), the channel
// down its middle that chips straddle, a red line beside each + rail and a blue one beside each −
// rail, and what it prints: the column numbers (1, 5, 10…) above and below the strips, the rows'
// letters at both ends, a + and a − at each end of each rail. The holes are drawn by the board's
// hole layer (holes.ts), only where it has one.

export const BREADBOARD_COLOR = "#f1eee6";
const BREADBOARD_EDGE = "#cfc9ba";
const CHANNEL_COLOR = "#e2ded2";
const CHANNEL_EDGE = "#cbc5b6";
const PRINT_COLOR = "#57554d";
export const RAIL_RED = "#d63a3a";
export const RAIL_BLUE = "#2f62c9";
// A hole: a square opening onto the contact under it.
const HOLE_SIDE = 13;
const HOLE_COLOR = "#3b3a37";
const HOLE_SHADE = "#1d1c1a";

const PRINT_FONT = {family: "sans", size: 19, weight: 600} as const;
const SIGN_FONT = {family: "sans", size: 24, weight: 700} as const;
// How far a rail's line is from its holes' middle, towards the edge it's printed on.
const RAIL_LINE_OFFSET = 0.36 * GRID_PITCH_PX;

export const breadboardLook: BoardLook = {
  paintBoard(painter, board, width, height, zoom) {
    painter.rect(0.5, 0.5, width - 1, height - 1, {fill: BREADBOARD_COLOR, stroke: {paint: BREADBOARD_EDGE, width: 1}}, 10);
    if (board.type !== "breadboard") return;
    const shape = breadboardShape(board.size);
    paintChannel(painter, shape, width);
    paintRails(painter, shape);
    paintBreadboardPrint(painter, shape, PRINT_COLOR, zoom);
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

// The groove between rows e and f, the length of the strips.
function paintChannel(painter: Painter, shape: BreadboardShape, width: number) {
  const [first, second] = shape.channel;
  const top = gridToPx(first) - GRID_PITCH_PX * 0.18;
  const bottom = gridToPx(second) + GRID_PITCH_PX * 0.18;
  const left = GRID_PITCH_PX * 0.5, right = width - GRID_PITCH_PX * 0.5;
  painter.rect(left, top, right - left, bottom - top, {fill: CHANNEL_COLOR}, 4);
  painter.line([{x: left, y: top}, {x: right, y: top}], {paint: CHANNEL_EDGE, width: 1.5});
  painter.line([{x: left, y: bottom}, {x: right, y: bottom}], {paint: CHANNEL_EDGE, width: 1.5});
}

// A rail's coloured line runs along its outer side: away from the strips.
function paintRails(painter: Painter, shape: BreadboardShape) {
  for (const rail of shape.rails) {
    const first = gridToPx(rail.cols[0]) - GRID_PITCH_PX * 0.4;
    const last = gridToPx(rail.cols[rail.cols.length - 1]) + GRID_PITCH_PX * 0.4;
    // The + rail's line on the side away from its partner, the − rail's too.
    const partner = shape.rails.find(other => other.side === rail.side && other !== rail);
    const outward = partner && partner.row > rail.row ? -1 : 1;
    const y = gridToPx(rail.row) + outward * RAIL_LINE_OFFSET;
    const color = rail.sign === "+" ? RAIL_RED : RAIL_BLUE;
    painter.line([{x: first, y}, {x: last, y}], {paint: color, width: 3, cap: "round"});
    const style = {font: SIGN_FONT, color, align: "center", baseline: "middle"} as const;
    const sign = railSignText(rail.sign);
    painter.text(sign, gridToPx(0), gridToPx(rail.row), style);
    painter.text(sign, gridToPx(shape.columns + 1), gridToPx(rail.row), style);
  }
}

// The column numbers (1, then every fifth) and the rows' letters, in `color` (the circuit view
// prints them too).
export function paintBreadboardPrint(painter: Painter, shape: BreadboardShape, color: string, zoom = 1) {
  const sparse = zoom < 0.3;
  const font = sparse ? {...PRINT_FONT, size: 26} : PRINT_FONT;
  const style = {font, color, align: "center", baseline: "middle"} as const;
  for (let column = 1; column <= shape.columns; column++) {
    if (column !== 1 && column % (sparse ? 10 : 5) !== 0) continue;
    for (const row of shape.numberRows) painter.text(String(column), gridToPx(column), gridToPx(row), style);
  }
  const letters = ["j", "i", "h", "g", "f", "e", "d", "c", "b", "a"];
  [...shape.upper, ...shape.lower].forEach((row, i) => {
    painter.text(letters[i], gridToPx(0), gridToPx(row), style);
    painter.text(letters[i], gridToPx(shape.columns + 1), gridToPx(row), style);
  });
}

