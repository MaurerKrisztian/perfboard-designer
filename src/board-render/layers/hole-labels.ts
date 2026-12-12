import {gridToPx, GRID_PITCH_PX} from "../../project-file/grid";
import {columnLabel, rowLabel} from "../../project-file/hole-names";
import {SavedBoard} from "../../project-file/project-file";
import {Painter} from "../painter/painter";
import {PAD_RADIUS} from "../palette";

// What a real board has printed round its edge: each column's label along the top and bottom,
// each row's down the left and right (numbers across and letters down, unless the board's own
// `holeNames` say otherwise: hole-names.ts), in the strip between the edge and the first holes.
// Printed on the board, so parts and wires go over it.

const PRINT_COLOR = "rgba(255,255,255,0.78)";
const PRINT_FONT = {family: "sans", size: 9, weight: 600} as const;
// Midway between the board's edge and the first holes' pads.
const INSET = (GRID_PITCH_PX / 2 - PAD_RADIUS) / 2;

// `mirrored`: the board seen from below, so the columns run right to left (the text still reads).
export function drawHoleLabels(painter: Painter, board: SavedBoard, width: number, height: number, mirrored = false) {
  const style = {font: PRINT_FONT, color: PRINT_COLOR, align: "center", baseline: "middle"} as const;
  for (let col = 0; col < board.cols; col++) {
    const x = mirrored ? width - gridToPx(col) : gridToPx(col);
    const label = columnLabel(board, col);
    painter.text(label, x, INSET, style);
    painter.text(label, x, height - INSET, style);
  }
  for (let row = 0; row < board.rows; row++) {
    const y = gridToPx(row);
    const label = rowLabel(board, row);
    painter.text(label, INSET, y, style);
    painter.text(label, width - INSET, y, style);
  }
}
