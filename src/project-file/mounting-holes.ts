import {BoardGrid, boardSizeMm, MOUNT_INSET} from "./board-size";
import {GridPos, HOLE_PITCH_MM} from "./grid";
import type {SavedAdvancedComponent} from "./project-file";

export const MOUNT_MM = 3;
export {MOUNT_INSET};

// The corner grid cell identifies a drill in the file. Its physical centre lies
// outside the grid, in mm from the board centre, or fractional pitches from A1.
export interface MountingHole {
  corner: GridPos;
  center: GridPos;
  x: number;
  y: number;
}

// A one-row or one-column grid still has two ends. Give the far drill
// index 1 on that axis, distinct from 0, without creating an electrical pad.
export function cornerIndex(count: number) {
  return Math.max(1, count - 1);
}

export function mountingHoles(board: BoardGrid): MountingHole[] {
  if (board.panels) return board.panels.flatMap(p => !p.appearance?.mounting ? [] : mountingHoles(p).map(h => ({
    ...h, corner: [h.corner[0] + p.x, h.corner[1] + p.y] as GridPos,
    center: [h.center[0] + p.x, h.center[1] + p.y] as GridPos,
  })));
  const size = boardSizeMm(board);
  const x = size.width / 2 - MOUNT_INSET, y = size.height / 2 - MOUNT_INSET;
  const dx = x - board.cols * HOLE_PITCH_MM / 2, dy = y - board.rows * HOLE_PITCH_MM / 2;
  if (!size.bordered || Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) < MOUNT_MM / 2) return [];
  return [{x, y}, {x: -x, y}, {x, y: -y}, {x: -x, y: -y}].map(({x, y}) => ({
    x, y,
    corner: [x < 0 ? 0 : cornerIndex(board.cols), y < 0 ? 0 : cornerIndex(board.rows)],
    center: [(board.cols - 1) / 2 + x / HOLE_PITCH_MM, (board.rows - 1) / 2 + y / HOLE_PITCH_MM],
  }));
}

export function cornerHole(board: BoardGrid, [col, row]: GridPos) {
  return mountingHoles(board).find(({corner}) => corner[0] === col && corner[1] === row);
}

export function cornerName([col, row]: GridPos, panels?: BoardGrid["panels"]): string {
  const panel = panels?.find(p => cornerHole(p, [col - p.x, row - p.y]));
  if (panel) return panel.id + " · " + cornerName([col - panel.x, row - panel.y]);
  return (row ? "Bottom" : "Top") + (col ? " right" : " left") + " mounting hole";
}

// Only project onto the physical hole for drawing and body geometry. Keep integer
// anchors for file compatibility and never give electrical tools a fractional pad.
export function physicalPlacement(board: BoardGrid, entry: SavedAdvancedComponent): SavedAdvancedComponent {
  if (!entry.cornerMount) return entry;
  const hole = cornerHole(board, entry.at);
  return hole ? {...entry, at: hole.center} : entry;
}
