import {gridToPx, GRID_PITCH_PX} from "../../project-file/grid";
import {isOnBoard, offBoardSpace} from "../../project-file/off-board";
import {SavedBoard} from "../../project-file/project-file";
import {Painter, Point, Stamp} from "../painter/painter";

// The space round the board for parts that aren't on it (off-board.ts), as the editor shows it: a
// mat a shade lighter than the bench, with a point where each hole would be, so it's plain where a
// part or a wire's end can go there, and a caption in its corner. Pictures of the board leave it
// out: they show only what's placed there.

const MAT_COLOR = "rgba(226, 232, 240, 0.035)";
const POINT_COLOR = "rgba(226, 232, 240, 0.3)";
const EDGE_COLOR = "rgba(226, 232, 240, 0.18)";
const CAPTION_COLOR = "rgba(226, 232, 240, 0.5)";
const CAPTION_FONT = {family: "sans", size: 12, weight: 600} as const;

const SPACE_POINT: Stamp = {
  id: "off-board-point",
  radius: 3,
  draw(painter) {
    painter.circle(0, 0, 2.6, {fill: POINT_COLOR});
  },
};

export function drawOffBoardSpace(painter: Painter, board: SavedBoard) {
  const space = offBoardSpace(board);
  if (!space) return;
  const reach = space * GRID_PITCH_PX;
  const width = board.cols * GRID_PITCH_PX + 2 * reach, height = board.rows * GRID_PITCH_PX + 2 * reach;
  painter.rect(-reach + 1, -reach + 1, width - 2, height - 2, {fill: MAT_COLOR, stroke: {paint: EDGE_COLOR, width: 1.5, dash: [8, 6]}}, 6);
  painter.text("Off the board", -reach + 12, -reach + 18, {font: CAPTION_FONT, color: CAPTION_COLOR, align: "left", baseline: "middle"});
}

// Some off-board positions project onto the unused rim of a real board. Draw those
// placement guides above the board surface, still underneath the components.
export function drawOffBoardPoints(painter: Painter, board: SavedBoard) {
  const space = offBoardSpace(board);
  if (!space) return;
  const points: Point[] = [];
  for (let col = -space; col < board.cols + space; col++) {
    for (let row = -space; row < board.rows + space; row++) {
      if (!isOnBoard(board, [col, row])) points.push({x: gridToPx(col), y: gridToPx(row)});
    }
  }
  painter.stamp(SPACE_POINT, points);
}
