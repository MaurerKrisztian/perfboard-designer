import type {Part} from "../interfaces/placed-part.interface";
import {Point} from "../interfaces/point.interface";
import {BoardState} from "../state/BoardState";
import {Canvas} from "../state/Canvas";

// Parts off the board (src/project-file/off-board.ts) as the editor places them: once the board keeps
// space round it (BoardState.offBoardSpace, the Board section's Off-board parts), its grid reaches
// into that space (IDot.offBoard), and a part goes there just as it goes on the board, all of it
// off. A part never sits across the board's edge, some pins on it and some off: placing, moving or
// turning one that way is refused. Without the space, a part hanging over the edge is left as it
// has always been.

// Whether a point, in drawing px, is a hole of the board rather than a place off it.
export function isOnBoardPoint(point: Point): boolean {
  return point.x > 0 && point.y > 0 && point.x < Canvas.gridWidth && point.y < Canvas.gridHeight;
}

// Whether these pins would sit across the board's edge, some on it and some off it.
export function pinsStraddleEdge(pins: Point[]): boolean {
  if (!BoardState.offBoardSpace) return false;
  let on = false, off = false;
  for (const pin of pins) {
    if (isOnBoardPoint(pin)) on = true;
    else off = true;
  }
  return on && off;
}

export function straddlesEdge(part: Part): boolean {
  return pinsStraddleEdge(part.getPinPositions());
}

// Whether a part is off the board: every pin of it off.
export function isOffBoardPart(part: Part): boolean {
  const pins = part.getPinPositions();
  return pins.length > 0 && pins.every(pin => !isOnBoardPoint(pin));
}

// What the board says where a placement would sit across its edge.
export const ACROSS_EDGE = "All on the board or all off it";
