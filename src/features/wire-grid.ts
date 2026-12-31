import type {IDot} from "../interfaces/dot.interface";
import {GRID_PITCH_PX, GridPos, gridToPx} from "../project-file/grid";

// Half steps are geometric corners only. Keep them out of the pad index and reconstruct
// them from the surrounding dots so translated lookups (paste, drag) work too.
export function wireDotAt(at: GridPos, lookup: (at: GridPos) => IDot): IDot;
export function wireDotAt(at: GridPos, lookup: (at: GridPos) => IDot | undefined): IDot | undefined;
export function wireDotAt([col, row]: GridPos, lookup: (at: GridPos) => IDot | undefined): IDot | undefined {
  if (Number.isInteger(col) && Number.isInteger(row)) return lookup([col, row]);
  const a = lookup([Math.floor(col), Math.floor(row)]);
  const b = lookup([Math.ceil(col), Math.ceil(row)]);
  if (!a || !b) return undefined;
  return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, noHole: true, offBoard: a.offBoard || b.offBoard};
}

export function snapBend(x: number, y: number, lookup: (at: GridPos) => IDot | undefined, existing: IDot[] = []) {
  const snap = (px: number) => Math.round((px - gridToPx(0)) / (GRID_PITCH_PX / 2)) / 2;
  const dot = wireDotAt([snap(x), snap(y)], lookup);
  // The route tool compares points by identity, including on a second click.
  return dot?.noHole ? existing.find(p => p.x === dot.x && p.y === dot.y) ?? dot : dot;
}
