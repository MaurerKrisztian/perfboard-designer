import type {IDot} from "../interfaces/dot.interface";
import type {Part} from "../interfaces/placed-part.interface";
import {type GridPos, toGridPos} from "../project-file/grid";

// Where a part's pins are from one of its anchor dots, in holes: what stays the same as it moves.
export function pinsFrom(part: Part, anchor: IDot): GridPos[] {
  const [left, top] = toGridPos(anchor);
  return part.getPinPositions().map(pin => {
    const [col, row] = toGridPos(pin);
    return [col - left, row - top];
  });
}
