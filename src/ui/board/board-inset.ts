import {breadboardShape, type BreadboardSetup, type BreadboardSpot} from "../../project-file/breadboard";
import {GRID_PITCH_PX} from "../../project-file/grid";
import {Canvas} from "../../state/Canvas";

// Where the board, or a place for one of several breadboards, is within the canvas, as the sides of a
// CSS inset: in percent, so zooming leaves it alone.

interface Sides {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

export const inset = ({top, right, bottom, left}: Sides): string => [top, right, bottom, left].join(" ");

// How far each side of a box (drawing px from the board's corner) is from the canvas's.
function sides(left: number, top: number, right: number, bottom: number): Sides {
  const {margin, drawingWidth, drawingHeight, gridWidth, gridHeight} = Canvas;
  const percent = (part: number, whole: number) => `${100 * part / whole}%`;
  return {
    top: percent(margin.top + top, drawingHeight), right: percent(margin.right + gridWidth - right, drawingWidth),
    bottom: percent(margin.bottom + gridHeight - bottom, drawingHeight), left: percent(margin.left + left, drawingWidth),
  };
}

export const boardSides = (): Sides => sides(0, 0, Canvas.gridWidth, Canvas.gridHeight);

export function breadboardSides({size, gap = 0}: BreadboardSetup, {across, down}: BreadboardSpot): Sides {
  const {cols, rows} = breadboardShape(size);
  const left = across * cols, top = down * (rows + gap);
  return sides(left * GRID_PITCH_PX, top * GRID_PITCH_PX, (left + cols) * GRID_PITCH_PX, (top + rows) * GRID_PITCH_PX);
}
