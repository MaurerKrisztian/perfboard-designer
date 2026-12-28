import {boardMarginPx} from "../project-file/board-size";
import {GRID_PITCH_PX, type GridPos} from "../project-file/grid";
import {ProjectFile} from "../project-file/project-file";
import {boardOverhang} from "./board-overhang";
import {BoardView, PLAIN_VIEW} from "./board-view";
import {boardSizePx, drawBoard} from "./draw-board";
import {SvgIcons, SvgPainter} from "./painter/svg-painter";

// A board as a standalone SVG document. Runs anywhere (no DOM): the MCP server's Worker and SVG
// export both use it. `icons` hands over each part icon's SVG source; parts whose icon it doesn't
// have are drawn with their stand-in box.

export interface SvgRenderOptions {
  icons?: SvgIcons;
  view?: BoardView;
  // Display size per drawing px: 1 is 50px per hole pitch.
  scale?: number;
  idPrefix?: string;
  // One board at its physical outline, keeping the wiring visible up to its edges.
  panelId?: string;
  // Crop at the physical outline for 1:1 printing, or to some of its holes: from the top-left one to the
  // bottom-right one. `room`: so many holes of canvas more at either side, and above and below, for the
  // caller to cut off (what's drawn there isn't the board).
  crop?: "board" | {from: GridPos; to: GridPos; room?: readonly [number, number]};
}

export function renderBoardSvg(project: ProjectFile, options: SvgRenderOptions = {}): string {
  const area = options.crop === "board" ? undefined : options.crop;
  const window = area && {
    x: area.from[0] * GRID_PITCH_PX, y: area.from[1] * GRID_PITCH_PX,
    w: (area.to[0] - area.from[0] + 1) * GRID_PITCH_PX, h: (area.to[1] - area.from[1] + 1) * GRID_PITCH_PX,
  };
  const painter = new SvgPainter({icons: options.icons, idPrefix: options.idPrefix, window});
  const view = options.view ?? PLAIN_VIEW;
  drawBoard(painter, project, view);
  if (window) {
    const [x, y] = (area.room ?? [0, 0]).map(holes => holes * GRID_PITCH_PX);
    return painter.toSvg(window.w + 2 * x, window.h + 2 * y, options.scale ?? 1, window.x - x, window.y - y);
  }
  const {width, height} = boardSizePx(project.board);
  const panel = options.panelId && project.board.panels?.find(p => p.id === options.panelId);
  if (panel) {
    const {x, y} = boardMarginPx(panel);
    const left = view.solderSide ? project.board.cols - panel.x - panel.cols : panel.x;
    return painter.toSvg(panel.cols * GRID_PITCH_PX + 2 * x, panel.rows * GRID_PITCH_PX + 2 * y,
      options.scale ?? 1, left * GRID_PITCH_PX - x, panel.y * GRID_PITCH_PX - y);
  }
  if (options.crop === "board") {
    const {x, y} = boardMarginPx(project.board);
    return painter.toSvg(width + 2 * x, height + 2 * y, options.scale ?? 1, -x, -y);
  }
  const {left, top, right, bottom} = boardOverhang(project, view);
  return painter.toSvg(width + left + right, height + top + bottom, options.scale ?? 1, -left, -top);
}
