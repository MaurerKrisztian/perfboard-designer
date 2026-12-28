import {boardMarginPx} from "../project-file/board-size";
import {ProjectFile} from "../project-file/project-file";
import {GRID_PITCH_PX, gridToPx} from "../project-file/grid";
import {offBoardRefs} from "../project-file/off-board";
import {wirePoints} from "../project-file/wire-path";
import {artistFor, boardParts} from "./artists";
import {BoardView, PLAIN_VIEW} from "./board-view";
import {boardSizePx} from "./draw-board";

// How far the outline and parts reach past the grid, in drawing px: a jack's barrel, a pot's shaft, a
// capacitor on the edge's holes, and what's placed off the board (off-board.ts): its parts, with
// room round them for their labels, and the wires running to them. A picture of the board grows by
// this much so they show whole; the board itself stays the same size, with the grid origin still
// at drawing point (0, 0).

// Room round a part off the board for its label, and round a wire's corner off it.
const OFF_BOARD_ROOM = GRID_PITCH_PX / 2;

export interface Overhang {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const NO_OVERHANG: Overhang = {left: 0, top: 0, right: 0, bottom: 0};

// `view`: the solder side shows the board mirrored, so what passes one side passes the other.
export function boardOverhang(project: ProjectFile, view: BoardView = PLAIN_VIEW): Overhang {
  const {width, height} = boardSizePx(project.board);
  const margin = boardMarginPx(project.board);
  let left = margin.x, top = margin.y, right = margin.x, bottom = margin.y;
  const reach = (x: number, y: number, w: number, h: number) => {
    left = Math.max(left, -x);
    top = Math.max(top, -y);
    right = Math.max(right, x + w - width);
    bottom = Math.max(bottom, y + h - height);
  };
  for (const p of project.board.panels ?? []) {
    const m = boardMarginPx(p);
    reach(p.x * GRID_PITCH_PX - m.x, p.y * GRID_PITCH_PX - m.y - 44,
      p.cols * GRID_PITCH_PX + 2 * m.x, p.rows * GRID_PITCH_PX + 2 * m.y + 44);
  }
  const offBoard = offBoardRefs(project);
  for (const part of boardParts(project)) {
    const extent = artistFor(part).extent(part.entry);
    if (!extent) continue;
    const room = offBoard.has(part.entry.ref) ? OFF_BOARD_ROOM : 0;
    reach(extent.x - room, extent.y - room, extent.w + 2 * room, extent.h + 2 * room);
  }
  // A wire's ends and corners: off the board only where it runs to a part there.
  for (const wire of project.wires) {
    for (const [col, row] of wirePoints(wire)) reach(gridToPx(col) - OFF_BOARD_ROOM, gridToPx(row) - OFF_BOARD_ROOM, 2 * OFF_BOARD_ROOM, 2 * OFF_BOARD_ROOM);
  }
  return {
    left: Math.ceil(view.solderSide ? right : left),
    top: Math.ceil(top),
    right: Math.ceil(view.solderSide ? left : right),
    bottom: Math.ceil(bottom),
  };
}
