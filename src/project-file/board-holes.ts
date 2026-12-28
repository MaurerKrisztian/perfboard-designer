import {globalHole, panelAt} from "./panels";
import type {GridPos} from "./grid";
import type {SavedBoard} from "./project-file";
import {breadboardHole, breadboardHoles} from "./breadboard";

// Where a board has holes: everywhere on its grid, but a breadboard only where breadboard.ts says
// (not its margins, its channel, the rows its numbers are printed in, nor a rail's gaps). Pure.

// Whether there's a hole at `at`: a place on the board where a lead or a wire's end can go.
export function hasHole(board: SavedBoard, [col, row]: GridPos): boolean {
  if (col < 0 || row < 0 || col >= board.cols || row >= board.rows) return false;
  if (board.panels) return !!panelAt(board.panels, [col, row]);
  if (board.type !== "breadboard") return true;
  return !!breadboardHole(board, [col, row]);
}

// Every hole of a board, column by column.
export function boardHoles(board: SavedBoard): GridPos[] {
  if (board.type === "breadboard") return breadboardHoles(board);
  if (board.panels) return board.panels.flatMap(p => boardHoles(p).map(at => globalHole(p, at)));
  const holes: GridPos[] = [];
  for (let col = 0; col < board.cols; col++) {
    for (let row = 0; row < board.rows; row++) holes.push([col, row]);
  }
  return holes;
}
