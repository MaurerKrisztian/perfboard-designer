import type {IDot} from "../interfaces/dot.interface";
import type {ILine} from "../interfaces/line.interface";
import {BoardState} from "../state/BoardState";
import {LineState} from "../state/LineState";
import {PartState} from "../state/PartState";
import type {Part} from "../interfaces/placed-part.interface";
import {isInWorkspace, isOnBoard} from "../project-file/off-board";
import {breadboardHole, breadboardShape, breadboardStripAt} from "../project-file/breadboard";
import {GridPos, gridToPx, toGridPos} from "../project-file/grid";
import {findDotAt} from "./dot-lookup";

// A breadboard's hole takes one lead or one wire end: its contact holds one. So a wire put on a
// hole something's in already goes into the nearest empty hole of the same strip instead (which the
// board's contacts join to it), and none goes where there's no hole (its channel, its margins…).
// The wire tool and a dragged wire put their ends through here.

const at = (a: {x: number; y: number}, b: {x: number; y: number}) => a.x === b.x && a.y === b.y;

// Whether something's in the hole already: a part's pin, or a wire's end (but `ignore`'s).
export function holeTaken(dot: IDot, ignore?: ILine): boolean {
  return PartState.parts.some(part => part.getPinPositions().some(pin => at(pin, dot)))
    || LineState.lines.some(line => line !== ignore && (at(line.start, dot) || at(line.end, dot)));
}

// Build once for a drag step or a paste search. Exclude the items that are moving.
// A bend or part body can cross a gap, but every contact needs its own real hole.
export function contactCheck(parts: Part[] = [], lines: ILine[] = []) {
  const size = BoardState.breadboardSize;
  const board = {...breadboardShape(size), offBoardSpace: BoardState.offBoardSpace};
  const taken = new Set<string>();
  for (const part of PartState.parts) {
    if (!parts.includes(part)) for (const pin of part.getPinPositions()) taken.add(String(toGridPos(pin)));
  }
  for (const line of LineState.lines) {
    if (lines.includes(line)) continue;
    taken.add(String(toGridPos(line.start)));
    taken.add(String(toGridPos(line.end)));
  }
  return (contacts: GridPos[]): boolean => {
    const used = new Set<string>();
    for (const at of contacts) {
      if (!isInWorkspace(board, at)) return false;
      if (!isOnBoard(board, at)) continue;
      const key = String(at);
      if (!breadboardHole(size, at) || taken.has(key) || used.has(key)) return false;
      used.add(key);
    }
    return true;
  };
}

// Where a wire's end goes when it's put at `dot`: there, but on a breadboard the nearest empty hole of
// its strip when something's in it already (undefined when the strip's full), and nowhere where
// there's no hole.
export function wireEndHole(dot: IDot, ignore?: ILine): IDot | undefined {
  if (!BoardState.isBreadboard || dot.offBoard) return dot;
  if (dot.noHole) return undefined;
  if (!holeTaken(dot, ignore)) return dot;
  const strip = breadboardStripAt(BoardState.breadboardSize, toGridPos(dot)) ?? [];
  const free = strip
    .map(([col, row]) => findDotAt(gridToPx(col), gridToPx(row)))
    .filter((hole): hole is IDot => !!hole && hole !== dot && !holeTaken(hole, ignore))
    .sort((a, b) => Math.hypot(a.x - dot.x, a.y - dot.y) - Math.hypot(b.x - dot.x, b.y - dot.y));
  return free[0];
}

// What the board says where a wire can't end.
export const NO_HOLE_HERE = "No hole here";
export const STRIP_FULL = "This strip's holes are all taken";

export function wireEndRefusal(dot: IDot): string | undefined {
  if (!BoardState.isBreadboard || dot.offBoard) return undefined;
  if (dot.noHole) return NO_HOLE_HERE;
  return wireEndHole(dot) ? undefined : STRIP_FULL;
}
