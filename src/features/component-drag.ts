import {wireDotAt} from "./wire-grid";
import {mountOccupied, spacerMountAt} from "./spacer-mounts";
import {BoardState} from "../state/BoardState";
import {gridToPx, toGridPos, wireGridPos} from "../project-file/grid";
import {contactCheck, landingDot} from "./breadboard-holes";
import {pinsFrom} from "./pins-from";
import {IDot} from "../interfaces/dot.interface";
import {ILine} from "../interfaces/line.interface";
import type {Part} from "../interfaces/placed-part.interface";
import {IChange} from "../interfaces/change.interface";
import {Point} from "../interfaces/point.interface";
import {Canvas} from "../state/Canvas";
import {DragState} from "../state/DragState";
import {HistoryState} from "../state/HistoryState";
import {Selection, SelectionState} from "../state/SelectionState";
import {buildDotIndex, dotPositionKey, findNearestDot} from "./dot-lookup";
import {linePoints, setLinePoints} from "./line-path";
import {isOnBoardPoint, isSmdPart, pinsStraddleEdge} from "./off-board";

// Moving placed parts by dragging them, hole to hole: one part, or with several things selected,
// every selected part and wire together. One undoable step either way.

export function isDragging(): boolean {
  return DragState.parts.length > 0 || DragState.lines.length > 0;
}

// Group moves and keyboard nudges leave hardware fixed to the board corners.
export function movableParts(parts: Part[]): Part[] {
  return parts.filter(part => {
    const [anchor] = part.getAnchorDots();
    return anchor && !anchor.mount;
  });
}

export function draggedSpacer() {
  const {parts, lines} = DragState;
  const part = parts[0];
  return parts.length === 1 && !lines.length && part.kind === "advanced-component"
    && !part.custom && part.getDefinition()?.spacerHeightMm ? part : undefined;
}

// Picks up `parts` and `lines` at (x, y). `pressed` is the one item of several that was pressed.
export function beginDrag(parts: Part[], lines: ILine[], x: number, y: number, pressed?: Selection) {
  const movable = parts.length === 1 && !lines.length ? parts : movableParts(parts);
  if (!movable.length && !lines.length) return;
  const grabDot = findNearestDot(x, y);
  if (!grabDot) return;
  DragState.parts = movable;
  DragState.lines = [...lines];
  DragState.grabDot = grabDot;
  DragState.pickedUpAt = grabDot;
  DragState.partOrigins = movable.map(part => part.getAnchorDots());
  DragState.lineOrigins = lines.map(linePoints);
  DragState.dotIndex = buildDotIndex();
  DragState.moved = false;
  DragState.pressed = pressed;
  Canvas.c.style.cursor = 'grabbing';
}

// Moves what's dragged to follow the cursor. Returns whether anything actually changed, so the
// caller only repaints when it has to.
export function updateDrag(x: number, y: number): boolean {
  const {parts, lines, grabDot, dotIndex} = DragState;
  if (!isDragging() || !grabDot || !dotIndex) return false;

  // A spacer can travel directly between a grid hole and a corner drill.
  // Don't apply that fractional displacement to other parts or wires.
  const part = draggedSpacer();
  if (part) {
    const mount = spacerMountAt(x, y);
    if (mount || part.anchorDot.mount) {
      const target = mount ?? findNearestDot(x, y);
      if (!target || mountOccupied(target, part)) return false;
      if (target.x === part.anchorDot.x && target.y === part.anchorDot.y) return false;
      part.setAnchorDots([target]);
      DragState.grabDot = target;
      DragState.moved = true;
      return true;
    }
  }
  const nearestDot = findNearestDot(x, y);
  if (!nearestDot) return false;
  const landed = landAcrossBreadboard(nearestDot);
  if (landed !== undefined) return landed;
  const deltaX = nearestDot.x - grabDot.x;
  const deltaY = nearestDot.y - grabDot.y;
  if (deltaX === 0 && deltaY === 0) return false;

  // A refused step leaves grabDot where it was, so the drag picks the cursor back up once it's
  // inside the board again.
  if (!shiftItems(parts, lines, deltaX, deltaY, dotIndex)) return false;
  DragState.grabDot = nearestDot;
  DragState.moved = true;
  return true;
}

// One chip, dev board or other fixed-pin part dragged over a breadboard: held where the cursor has
// carried it, it sits in the nearest holes that take all its pins (breadboard-landing.ts), so it steps
// from one channel to the next, or across the gap between two boards, without being lined up by eye.
// Whether it moved; undefined for anything else, or where there's no such place, which moves hole by
// hole as on any board.
function landAcrossBreadboard(pointer: IDot): boolean | undefined {
  const {parts: [part], partOrigins: [origin], lines, pickedUpAt, dotIndex} = DragState;
  if (!BoardState.isBreadboard || DragState.parts.length !== 1 || lines.length || !pickedUpAt || !dotIndex) return undefined;
  if (part.kind === "standard-component" || pointer.offBoard || !part.getPinPositions().every(isOnBoardPoint)) return undefined;
  const [from] = part.getAnchorDots();
  const held = {x: origin[0].x + pointer.x - pickedUpAt.x, y: origin[0].y + pointer.y - pickedUpAt.y};
  const to = landingDot(held, pinsFrom(part, from), part.kind, [part]);
  if (to.x === from.x && to.y === from.y) return false;
  if (!shiftItems([part], [], to.x - from.x, to.y - from.y, dotIndex)) return undefined;
  DragState.grabDot = pointer;
  DragState.moved = true;
  return true;
}

// Moves `parts` and `lines` by (deltaX, deltaY) drawing pixels, a whole number of holes, onto
// the holes there: a drag's step, or an arrow key's (nudge-selection.ts). Refuses the whole step,
// changing nothing and returning false, if a hole anything covers would fall off the grid, or a
// part would come to sit across the board's edge (off-board.ts): from the board to the space round
// it, a part goes in one step, all of it, but for a surface-mount part, which stays on the board.
export function shiftItems(parts: Part[], lines: ILine[], deltaX: number, deltaY: number, dotIndex: Map<string, IDot>): boolean {
  // Holes that are *already* off the grid are exempt: placement never checked that a part fits,
  // so a part placed overhanging an edge would otherwise be impossible to move anywhere at all.
  // So is a part already across the edge (one from a file), which may move on until it's clear.
  const isOnGrid = (point: Point) => dotIndex.has(dotPositionKey(point.x, point.y));
  const moved = (point: Point) => ({x: point.x + deltaX, y: point.y + deltaY});
  for (const part of parts) {
    for (const position of part.getOccupiedPositions()) {
      if (isOnGrid(position) && !isOnGrid(moved(position))) return false;
    }
    const pins = part.getPinPositions();
    if (!pinsStraddleEdge(pins) && pinsStraddleEdge(pins.map(moved))) return false;
    // A surface-mount part stays on the board's pads.
    if (isSmdPart(part) && pins.every(isOnBoardPoint) && !pins.map(moved).every(isOnBoardPoint)) return false;
  }

  if (BoardState.isBreadboard) {
    const contacts = [...parts.flatMap(part => part.getPinPositions()), ...lines.flatMap(line => [line.start, line.end])];
    if (!contactCheck(parts, lines)(contacts.map(point => toGridPos(moved(point))))) return false;
  }

  // Keep the shared dots for whole holes. Only a jumper bend can fall between them.
  const shifted = (dots: IDot[]): IDot[] | undefined => {
    const lookup = (x: number, y: number) => dotIndex.get(dotPositionKey(x + deltaX, y + deltaY));
    const moved = dots.map(dot => dot.noHole
      ? wireDotAt(wireGridPos(dot), ([col, row]) => lookup(gridToPx(col), gridToPx(row)))
      : lookup(dot.x, dot.y));
    return moved.every(dot => dot !== undefined) ? moved as IDot[] : undefined;
  };
  const partMoves = parts.map(part => shifted(part.getAnchorDots()));
  const lineMoves = lines.map(line => shifted(linePoints(line)));
  if (partMoves.some(dots => !dots) || lineMoves.some(dots => !dots)) return false;
  if (BoardState.setup.panels) {
    if (partMoves.some(dots => dots?.some(dot => dot.noHole))) return false;
    if (lineMoves.some((dots, i) => dots && (lines[i].kind === "solder"
      ? dots.some(dot => dot.offBoard) || pinsStraddleEdge(dots)
      : dots[0].noHole || dots[dots.length - 1].noHole))) return false;
  }

  parts.forEach((part, i) => part.setAnchorDots(partMoves[i] as IDot[]));
  lines.forEach((line, i) => setLinePoints(line, lineMoves[i] as IDot[]));
  return true;
}

// The history entry for moving `parts` and `lines` from where they were (each part's anchor
// dots, each wire's points) to where they are now: one `move`, or a `batch` of them.
export function moveChange(parts: Part[], partOrigins: IDot[][], lines: ILine[], lineOrigins: IDot[][]): IChange {
  const changes: IChange[] = [
    ...parts.map((part, i): IChange => ({type: 'move', kind: 'part', part, from: partOrigins[i], to: part.getAnchorDots()})),
    ...lines.map((line, i): IChange => ({type: 'move', kind: 'line', line, from: lineOrigins[i], to: linePoints(line)})),
  ];
  return changes.length === 1 ? changes[0] : {type: 'batch', kind: 'batch', changes};
}

function clearDrag() {
  // Only hand the cursor back if a drag actually owned it - endDrag runs on every mouseup, and
  // the board pan sets its own cursor.
  if (isDragging()) {
    Canvas.c.style.cursor = 'crosshair';
  }
  DragState.parts = [];
  DragState.lines = [];
  DragState.grabDot = undefined;
  DragState.pickedUpAt = undefined;
  DragState.partOrigins = [];
  DragState.lineOrigins = [];
  DragState.dotIndex = undefined;
  DragState.moved = false;
  DragState.pressed = undefined;
}

export function endDrag() {
  const {parts, lines, partOrigins, lineOrigins, moved, pressed} = DragState;
  if (moved) {
    HistoryState.record(moveChange(parts, partOrigins, lines, lineOrigins));
  } else if (pressed && isDragging()) {
    SelectionState.current = pressed;
  }
  clearDrag();
}

// Abandon a drag in progress, putting everything back where it was picked up.
export function cancelDrag() {
  if (DragState.moved) {
    DragState.parts.forEach((part, i) => part.setAnchorDots(DragState.partOrigins[i]));
    DragState.lines.forEach((line, i) => setLinePoints(line, DragState.lineOrigins[i]));
  }
  clearDrag();
}
