import {SURFACE_PAD_RADIUS} from "../board-looks/surface-look";
import {boardLetters, silkColor} from "../board-surface";
import {boardAppearance} from "../../project-file/board-appearance";
import {boardMarginPx, boardSizeMm} from "../../project-file/board-size";
import {gridToPx, GRID_PITCH_PX, HOLE_PITCH_MM} from "../../project-file/grid";
import {columnLabel, rowLabel} from "../../project-file/hole-names";
import {panelTitle} from "../../project-file/panels";
import {SavedBoard} from "../../project-file/project-file";
import {Painter} from "../painter/painter";
import {PAD_RADIUS} from "../palette";

// What a real board has printed round its edge: each column's label along the top and bottom,
// each row's down the left and right (numbers across and letters down, unless the board's own
// `holeNames` say otherwise: hole-names.ts), in the strip between the edge and the first holes.
// Printed on the board, so parts and wires go over it.

const PRINT_COLOR = "rgba(255,255,255,0.78)";
const PRINT_FONT = {family: "sans", size: 9, weight: 600} as const;

// On the bottom face the columns run right to left, with text still readable.
export function drawHoleLabels(painter: Painter, board: SavedBoard, width: number, height: number, face: "top" | "bottom" | "circuit" = "top", titles = true) {
  const mirrored = face === "bottom";
  if (board.panels) {
    for (const p of board.panels) {
      const w = p.cols * GRID_PITCH_PX;
      const left = mirrored ? width - p.x * GRID_PITCH_PX - w : p.x * GRID_PITCH_PX;
      painter.group({translate: [left, p.y * GRID_PITCH_PX]}, () => {
        drawHoleLabels(painter, p, w, p.rows * GRID_PITCH_PX, face);
        if (!titles) return;
        painter.text(panelTitle(p), 0, -boardMarginPx(p).y - 10, {font: {family: "sans", weight: 700, size: 23}, color: "#8292a8", maxWidth: w});
      });
    }
    return;
  }
  const appearance = face !== "circuit" && board.type !== "breadboard" ? boardAppearance(board) : undefined;
  if (appearance?.silk === "none") return;
  const color = appearance ? silkColor(appearance) : PRINT_COLOR;
  if (appearance && boardSizeMm(board).bordered) {
    const scale = GRID_PITCH_PX / HOLE_PITCH_MM;
    for (const label of boardLetters(board, mirrored)) {
      painter.text(label.text, width / 2 + label.x * scale, height / 2 + label.y * scale, {
        font: {...PRINT_FONT, size: label.size * scale}, maxWidth: label.maxWidth * scale, color, align: "center", baseline: "middle",
      });
    }
    return;
  }
  const inset = (GRID_PITCH_PX / 2 - (appearance ? SURFACE_PAD_RADIUS : PAD_RADIUS)) / 2;
  const style = {font: PRINT_FONT, color, align: "center", baseline: "middle"} as const;
  for (let col = 0; col < board.cols; col++) {
    const x = mirrored ? width - gridToPx(col) : gridToPx(col);
    const label = columnLabel(board, col);
    painter.text(label, x, inset, style);
    painter.text(label, x, height - inset, style);
  }
  for (let row = 0; row < board.rows; row++) {
    const y = gridToPx(row);
    const label = rowLabel(board, row);
    const side = appearance ? {...style, maxWidth: inset * 1.95} : style;
    painter.text(label, inset, y, side);
    painter.text(label, width - inset, y, side);
  }
}
