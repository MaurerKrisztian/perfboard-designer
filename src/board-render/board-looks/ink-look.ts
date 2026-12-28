import {boardAppearance} from "../../project-file/board-appearance";
import {boardMarginPx} from "../../project-file/board-size";
import {GRID_PITCH_PX, gridToPx, HOLE_PITCH_MM} from "../../project-file/grid";
import type {SavedBoard} from "../../project-file/project-file";
import {CUT_GAP_PITCH} from "../../project-file/stripboard-geometry";
import {CORNER_MM, MOUNT_MM, mountingHoles} from "../board-surface";
import type {Painter} from "../painter/painter";
import type {BoardLook} from "./board-look";

// The bare board on a black and white printer (ink.ts): white paper with its outline, a line
// between its strips, and its empty holes open rings about as big as the real drill. All in black lines:
// a poor printer breaks grey ones, and light shading, into dots.

const MM = GRID_PITCH_PX / HOLE_PITCH_MM;
const EDGE = {paint: "#000000", width: 5};
const LINE = {paint: "#000000", width: 3};
// Between two strips: dotted, not to be taken for a wire.
const SEPARATOR = {paint: "#000000", width: 3, dash: [3, 7]};
const CUT_HALF = CUT_GAP_PITCH * GRID_PITCH_PX / 2;

// A line between each two strips, and a bar across the strip either side of a cut, closing it off.
function paintInkStrips(painter: Painter, board: SavedBoard, width: number, height: number) {
  if (board.type !== "stripboard") return;
  const horizontal = board.strips === "horizontal";
  const line = (along0: number, across0: number, along1: number, across1: number, stroke: typeof LINE) => painter.line(horizontal
    ? [{x: along0, y: across0}, {x: along1, y: across1}] : [{x: across0, y: along0}, {x: across1, y: along1}], stroke);
  const [length, breadth] = horizontal ? [width, height] : [height, width];
  for (let across = GRID_PITCH_PX; across < breadth; across += GRID_PITCH_PX) line(0, across, length, across, SEPARATOR);
  for (const [col, row] of board.cuts) {
    const along = gridToPx(horizontal ? col : row), across = gridToPx(horizontal ? row : col);
    for (const side of [-CUT_HALF, CUT_HALF]) line(along + side, across - GRID_PITCH_PX / 2, along + side, across + GRID_PITCH_PX / 2, LINE);
  }
}

export function inkLook(board: SavedBoard): BoardLook {
  return {
    paintBoard(painter, board, width, height) {
      if (board.type === "breadboard") return;
      const margin = boardMarginPx(board);
      const surface = boardAppearance(board);
      // Inside the outline, where a picture cropped at the board's edge keeps all of it.
      const inset = EDGE.width / 2;
      painter.rect(-margin.x + inset, -margin.y + inset, width + 2 * (margin.x - inset), height + 2 * (margin.y - inset),
        {fill: "#ffffff"}, surface.rounded ? CORNER_MM * MM : 0);
      paintInkStrips(painter, board, width, height);
      painter.rect(-margin.x + inset, -margin.y + inset, width + 2 * (margin.x - inset), height + 2 * (margin.y - inset),
        {stroke: EDGE}, surface.rounded ? CORNER_MM * MM : 0);
      for (const hole of surface.mounting ? mountingHoles(board) : []) {
        painter.circle(width / 2 + hole.x * MM, height / 2 + hole.y * MM, MOUNT_MM * MM / 2, {stroke: LINE});
      }
    },
    hole: {
      id: `ink-hole-${board.type}`,
      radius: 11,
      draw: painter => painter.circle(0, 0, 9, {fill: "#ffffff", stroke: LINE}),
    },
  };
}
