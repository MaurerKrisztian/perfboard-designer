import {GRID_PITCH_PX, HOLE_PITCH_MM} from "./grid";
import type {SavedBoard} from "./project-file";

// Nominal outside dimensions, independent of the number of holes. Some boards (including
// the earlier presets) have an extra row in the same outline. Never resize a saved grid.
interface GridPreset {
  widthMm: number;
  heightMm: number;
  cols: number;
  rows: number;
  alternateRows?: number;
}

export const GRID_PRESETS: readonly GridPreset[] = [
  {widthMm: 20, heightMm: 80, cols: 6, rows: 28, alternateRows: 29},
  {widthMm: 30, heightMm: 70, cols: 10, rows: 24, alternateRows: 25},
  {widthMm: 40, heightMm: 60, cols: 14, rows: 20},
  {widthMm: 50, heightMm: 70, cols: 18, rows: 24, alternateRows: 25},
  {widthMm: 70, heightMm: 90, cols: 26, rows: 31},
  {widthMm: 80, heightMm: 120, cols: 29, rows: 43},
];

export type BoardGrid = Pick<SavedBoard, "type" | "cols" | "rows">;

// Files store hole counts only. Recognize preset grids in either orientation. For other
// grids keep half a pitch beyond the outer hole centers on each edge.
export function boardSizeMm({type, cols, rows}: BoardGrid) {
  if (type !== "breadboard") {
    const turned = cols > rows;
    const across = turned ? rows : cols, down = turned ? cols : rows;
    const preset = GRID_PRESETS.find(p => p.cols === across && (p.rows === down || p.alternateRows === down));
    if (preset) return {
      width: turned ? preset.heightMm : preset.widthMm,
      height: turned ? preset.widthMm : preset.heightMm,
      nominal: true,
    };
  }
  return {width: cols * HOLE_PITCH_MM, height: rows * HOLE_PITCH_MM, nominal: false};
}

// Centre the grid inside the outline. The grid origin stays fixed for parts, wires and
// hit testing. Keep fractional pixels for the 1:1 SVG so printing never rescales the pitch.
export function boardMarginPx(board: BoardGrid) {
  const size = boardSizeMm(board);
  if (!size.nominal) return {x: 0, y: 0};
  return {
    x: (size.width / HOLE_PITCH_MM - board.cols) * GRID_PITCH_PX / 2,
    y: (size.height / HOLE_PITCH_MM - board.rows) * GRID_PITCH_PX / 2,
  };
}
