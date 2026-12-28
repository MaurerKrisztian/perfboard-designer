import {redrawCanvas} from "./draw-canvas";
import {findDotAt} from "./dot-lookup";
import {findPartAt} from "./placed-parts";
import {captureRotation} from "./part-rotation";
import {BoardState} from "../state/BoardState";
import {Canvas} from "../state/Canvas";
import {DotState} from "../state/DotState";
import {HistoryState} from "../state/HistoryState";
import {SelectionState} from "../state/SelectionState";
import {Rotation, ToolState} from "../state/ToolState";
import type {Part, RotatablePart} from "../interfaces/placed-part.interface";
import type {PlacedStandardComponent} from "./standard-components/placed-standard-component";
import {GridPos, gridToPx, holesAlong, toGridPos} from "../project-file/grid";
import {applyRotation} from "./part-rotation";
import {isOffBoardPart, partRefusal, pinsRefusal} from "./off-board";

// R and the selection's Rotate: the selected part turns a quarter turn clockwise, else the part
// being placed (whose rotation goes with the placement), else the part under the pointer.

export function rotateSelectedPart() {
  // Several things selected: there's no one part to turn (and turning the one under the pointer
  // would drop the others from the selection).
  if (SelectionState.isMany) return;
  const selected = SelectionState.part;
  if (selected) {
    if (rotatePart(selected)) redrawCanvas();
    return;
  }
  const active = ToolState.active;
  if (active.kind === "ic") {
    // The armed copy isn't on the board yet: its rotation is saved with the placement.
    turnPart(active.template);
    redrawCanvas();
    return;
  }
  if (active.kind === "advanced-component" && active.planned?.rows && active.planned.cols) {
    // A pin block from the To place list: placed unturned, its rows and columns swapped instead.
    const {rows, cols} = active.planned;
    active.planned.rows = cols;
    active.planned.cols = rows;
    redrawCanvas();
    return;
  }
  if (active.kind === "advanced-component") {
    // Same: the tool only carries the rotation a placement will use.
    active.rotation = ((active.rotation + 90) % 360) as Rotation;
    redrawCanvas();
    return;
  }
  if (DotState.hoverDot) {
    const hovered = findPartAt(DotState.hoverDot.x, DotState.hoverDot.y);
    if (hovered && rotatePart(hovered)) {
      SelectionState.current = {kind: "part", part: hovered};
      redrawCanvas();
    }
  }
}

// A quarter turn; for a chip or a dev board on a breadboard, as many as leave its rows of pins along
// the board, since standing across it each row would be in one strip: one lying that way turns right
// round, in the holes it's in.
function turnPart(part: RotatablePart) {
  part.rotate();
  if (BoardState.isBreadboard && part.kind === "ic" && part.rotationAngle % 180 === 0) part.rotate();
}

// Turns a placed part as one undoable step. Returns whether it turned: not into a place across the
// board's edge (off-board.ts).
function rotatePart(part: Part): boolean {
  if (part.kind === "standard-component") return rotateTwoLeadPart(part);
  const from = captureRotation(part);
  const across = partRefusal(part);
  turnPart(part);
  if (!across && partRefusal(part)) {
    applyRotation(part, from);
    return false;
  }
  HistoryState.record({type: "rotate", kind: "part", part, from, to: captureRotation(part)});
  return true;
}

// A two-lead part has no angle: its two holes are the whole of it. So it turns its leads round
// the hole at its middle, or the hole beside the middle on the first lead's side when the middle
// falls between two holes. That hole stays its middle as it turns, so four turns put it back where
// it was. A turn that would take a lead off the board slides the part back on (so near an edge,
// four turns may leave it a hole or two over); one that can't fit (the part is longer than the
// board is wide) does nothing. A part off the board (off-board.ts) turns where it is, staying off
// it: one that would reach the board or leave the space round it doesn't turn. One undoable move,
// as Turn round is.
function rotateTwoLeadPart(part: PlacedStandardComponent): boolean {
  const from = part.getAnchorDots();
  const [start, end] = from.map(toGridPos);
  const pivot: GridPos = [start[0] + Math.trunc((end[0] - start[0]) / 2), start[1] + Math.trunc((end[1] - start[1]) / 2)];
  // A quarter turn clockwise on screen, where rows count down.
  const turned = [start, end].map(([col, row]): GridPos => [pivot[0] - (row - pivot[1]), pivot[1] + (col - pivot[0])]);

  const intoRange = (values: number[], size: number) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    return min < 0 ? -min : max > size - 1 ? size - 1 - max : 0;
  };
  const offBoard = isOffBoardPart(part);
  const slideCols = offBoard ? 0 : intoRange(turned.map(([col]) => col), holesAlong(Canvas.gridWidth));
  const slideRows = offBoard ? 0 : intoRange(turned.map(([, row]) => row), holesAlong(Canvas.gridHeight));
  const to = turned.map(([col, row]) => findDotAt(gridToPx(col + slideCols), gridToPx(row + slideRows)));
  if (!to.every(dot => dot !== undefined)) return false;
  if ((offBoard || !pinsRefusal(from, part)) && pinsRefusal(to, part)) return false;

  part.setAnchorDots(to);
  HistoryState.record({type: "move", kind: "part", part, from, to: part.getAnchorDots()});
  return true;
}
