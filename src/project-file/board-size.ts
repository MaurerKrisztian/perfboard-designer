import {GRID_PITCH_PX, HOLE_PITCH_MM} from "./grid";
import type {Panel, SavedBoard} from "./project-file";

export const DEFAULT_PERFBOARD_GRID = {cols: 24, rows: 18} as const;
export const DEFAULT_PERFBOARD_BORDER = {mounting: true} as const;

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

export type BoardGrid = Pick<SavedBoard, "type" | "cols" | "rows"> & {
  panels?: Panel[];
  appearance?: {mounting?: boolean; edgePads?: boolean};
};

export const MOUNT_INSET = 2.4;
export const EDGE_INSET = 0.35;
export const EDGE_LENGTH = 2.8;
export const EDGE_BAND = EDGE_INSET + EDGE_LENGTH;
const EDGE_MARGIN = EDGE_BAND + 1.25; // Keep the silkscreen clear of the metal.
const MIN_MOUNT_SPAN = 16;
const MOUNT_MARGIN = 5.5;
const SIDE_MARGIN = 1.4;

// The grid never moves relative to its parts. Only the surrounding substrate grows.
// Current stock sizes already fit both options. Older grids with an extra row
// and custom sizes need a border when the corresponding feature is enabled.
export function boardSizeMm({type, cols, rows, appearance, panels}: BoardGrid): {
  width: number; height: number; nominal: boolean; expanded: boolean; bordered: boolean;
} {
  if (panels) {
    // A symmetrical frame keeps the 3D origin and the 1:1 print on the
    // common grid centre, even for differently sized stock borders.
    let width = cols * HOLE_PITCH_MM, height = rows * HOLE_PITCH_MM;
    for (const p of panels) {
      const size = boardSizeMm(p);
      width = Math.max(width, size.width + Math.abs(2 * p.x + p.cols - cols) * HOLE_PITCH_MM);
      height = Math.max(height, size.height + Math.abs(2 * p.y + p.rows - rows) * HOLE_PITCH_MM);
    }
    return {width, height, nominal: false, expanded: false, bordered: true};
  }
  const turned = cols > rows;
  const across = turned ? rows : cols, down = turned ? cols : rows;
  const preset = type === "breadboard" ? undefined :
    GRID_PRESETS.find(p => p.cols === across && (p.rows === down || p.alternateRows === down));
  const short = across * HOLE_PITCH_MM, long = down * HOLE_PITCH_MM;
  const stock = preset?.rows === down;
  if (type === "perfboard") appearance ??= DEFAULT_PERFBOARD_BORDER;
  const mounts = type !== "breadboard" && appearance?.mounting;
  const edges = type === "perfboard" && appearance?.edgePads;
  const expanded = !stock && !!(mounts || edges);
  let width = preset?.widthMm ?? short, height = preset?.heightMm ?? long;
  if (expanded) {
    // M3 drills go in the end bands. Even the smallest grids need clearance
    // between opposite spacers and space for at least one pair of edge pads.
    const minSpan = mounts ? MIN_MOUNT_SPAN : 0;
    width = Math.max(width, minSpan, short + 2 * (mounts ? MOUNT_INSET : SIDE_MARGIN));
    height = Math.max(height, minSpan, long + 2 * (mounts ? MOUNT_MARGIN : EDGE_MARGIN));
  }
  return {
    width: turned ? height : width, height: turned ? width : height,
    nominal: !!preset && !expanded, expanded, bordered: !!preset || expanded,
  };
}

// Centre the grid inside the outline. Keep fractional pixels for the 1:1 SVG
// so printing never rescales the pitch.
export function boardMarginPx(board: BoardGrid) {
  const size = boardSizeMm(board);
  if (!size.bordered) return {x: 0, y: 0};
  return {
    x: (size.width / HOLE_PITCH_MM - board.cols) * GRID_PITCH_PX / 2,
    y: (size.height / HOLE_PITCH_MM - board.rows) * GRID_PITCH_PX / 2,
  };
}
