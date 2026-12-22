import {placingSpacer, spacerMountAt} from "./spacer-mounts";
import {cornerName} from "../project-file/mounting-holes";
import {breadboardHoleName} from "../project-file/breadboard";
import {BoardState} from "../state/BoardState";
import {toGridPos} from "../project-file/grid";
import {Net, pinRole} from "../project-file/nets";
import {connectionsAt} from "./board-nets";
import {DotState} from "../state/DotState";
import {LineState} from "../state/LineState";
import {GridConfig} from "../state/GridConfig";
import {redrawCanvas} from "./draw-canvas";
import {Canvas} from "../state/Canvas";
import {ToolState} from "../state/ToolState";
import {isDragging, updateDrag} from "./component-drag";
import {ViewState} from "../state/ViewState";
import {findPartAt} from "./placed-parts";
import {isSeeThrough} from "./part-see-through";
import type {Part} from "../interfaces/placed-part.interface";
import {SeeThroughState} from "../state/SeeThroughState";
import {wireDragFrom, wireDragStartDot} from "./wire-drag";
import {lineLegs} from "./line-path";
import {isReshaping, reshapeTo, wireGripAt} from "./wire-reshape";
import {IDot} from "../interfaces/dot.interface";
import {ILine} from "../interfaces/line.interface";
import {notifyEditorChanged} from "./editor-events";
import {buildHoverAt, buildModeHasBoard, setBuildHovered} from "./build-mode";
import {currentBuildGuide} from "./build-guide";
import {BuildState} from "../state/BuildState";

// Whether a placed part is under (x, y): one seen there, on the 3D board (findPartAt).
export function isOverPlacedPart(x: number, y: number): boolean {
  return findPartAt(x, y) !== undefined;
}

// Select mode with nothing armed for placement: placed parts can be dragged, and a drag on bare
// board pans it.
export function canPickUpParts(): boolean {
  return ToolState.active.kind === "select";
}

// Hints at what a drag would do in Select mode: bend the selected wire (on its handles), move a
// part (over its body), draw a wire (on a hole), or pan (anywhere else). Left alone while the cursor reads 'grabbing', which means a drag
// or a board pan owns it right now.
function updateDragCursor(x: number, y: number) {
  if (Canvas.c.style.cursor === 'grabbing') return;
  if (ViewState.spacePanHeld) {
    Canvas.c.style.cursor = 'grab';
    return;
  }
  if (!canPickUpParts() || wireDragFrom()) {
    Canvas.c.style.cursor = 'crosshair';
  } else if (isReshaping() || wireGripAt(x, y, false)) {
    // On the selected wire: a drag bends it.
    Canvas.c.style.cursor = 'move';
  } else if (wireDragStartDot(x, y, false)) {
    Canvas.c.style.cursor = 'crosshair';
  } else {
    Canvas.c.style.cursor = isOverPlacedPart(x, y) ? 'move' : 'grab';
  }
}

// The see-through part a click at (x, y) would be on, with the tools that act on parts. The 3D board
// lights the part under the pointer itself.
function glassUnder(x: number, y: number): Part | undefined {
  if (ViewState.board3d || (!canPickUpParts() && ToolState.active.kind !== "eraser")) return undefined;
  const part = findPartAt(x, y);
  return part && isSeeThrough(part) ? part : undefined;
}

function findHoveredComponentValue(x: number, y: number): string | undefined {
  const part = findPartAt(x, y, p => p.kind !== "ic" && !!p.value);
  if (!part || part.kind === "ic") return undefined;
  return `${part.getDefinition()?.name}: ${part.value}`;
}

function netText(net: Net): string {
  const name = net.name ? `net ${net.name}` : "unnamed net";
  const count = net.pins.length;
  return `${name}, ${count === 0 ? "no pins" : count === 1 ? "1 pin" : `${count} pins`}`;
}

// Derive the readout from the current net snapshot, so it updates after edits without a pointer move.
export function hoverReadout(): string {
  // Build mode: what a click would tick off.
  if (buildModeHasBoard()) {
    const text = BuildState.hovered ? currentBuildGuide().texts.get(BuildState.hovered) : undefined;
    return text ? [text.name, text.what, text.where].filter(Boolean).join(" · ") : "";
  }
  if (ViewState.solderSide) return "";
  const mount = DotState.hoverTarget?.mount;
  if (mount && placingSpacer()) return cornerName(mount.corner);
  const dot = DotState.hoverDot;
  const detail = dot?.description || ViewState.hoverValue;
  if (!dot) return detail ?? "";
  const hole = BoardState.isBreadboard && !dot.offBoard && !dot.noHole ? breadboardHoleName(BoardState.breadboardSize, toGridPos(dot)) : "";
  const connections = connectionsAt(toGridPos(dot));
  // A place off the board says so, till something there says more.
  if (!connections) return [hole, detail ?? (dot.offBoard ? "Off the board" : "")].filter(Boolean).join(" · ");
  const pinDetails = connections.pins.map(({pin, net}) => {
    const connection = net.pins.length > 1 ? netText(net) : "not connected";
    return `${pin.ref} ${pinRole(pin)} · ${connection}`;
  });
  if (!pinDetails.length && connections.net) pinDetails.push(netText(connections.net));
  return [hole, ...pinDetails, detail].filter(Boolean).join(" | ");
}

// Works out the pad and wire under the pointer at e (and moves a dragged part along). Runs on
// every pointer move; a finger has no hover, so board-touch.ts also calls it when one lands.
export function hoverAt(e: MouseEvent) {
  if (buildModeHasBoard()) {
    // Nothing is pointed at as when editing: what a click would tick off shows instead.
    DotState.hoverTarget = undefined;
    LineState.hoverLine = undefined;
    buildHoverAt(e);
    return;
  }
  if (ViewState.solderSide) {
    // Nothing on the solder side is pointed at, and a drag pans it.
    DotState.hoverTarget = undefined;
    LineState.hoverLine = undefined;
    if (Canvas.c.style.cursor !== 'grabbing') Canvas.c.style.cursor = 'grab';
    return;
  }
  const {x, y} = Canvas.toDrawingCoordinates(e);

  const previousHoverDot = DotState.hoverTarget;
  const previousHoverLine = LineState.hoverLine;

  // Give the full drill priority over off-board guides on the same border.
  const mount = placingSpacer() ? spacerMountAt(x, y) : undefined;
  DotState.hoverTarget = mount ?? DotState.dots.find(dot => {
    const dx = x - dot.x, dy = y - dot.y;
    return dx * dx + dy * dy < GridConfig.dotSelectionRadius * GridConfig.dotSelectionRadius;
  });

  // Check if mouse is within a line
  LineState.hoverLine = undefined;
  // Close to any of its legs: the sum of the distances to a leg's two ends is barely more than
  // the leg's length.
  const nearLeg = ([a, b]: [IDot, IDot]) =>
    Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)) < GridConfig.lineSelectTolerance;
  // A jumper first: it's drawn over the solder paths.
  const nearLine = (line: ILine) => lineLegs(line).some(nearLeg);
  LineState.hoverLine = LineState.lines.find(line => line.kind !== "solder" && nearLine(line)) ?? LineState.lines.find(nearLine);


  // A part, or a selected wire's handle, being dragged follows the pointer.
  const dragMoved = isDragging() ? updateDrag(x, y) : reshapeTo(DotState.hoverDot);
  updateDragCursor(x, y);

  const hoverValue = findHoveredComponentValue(x, y);
  const textChanged = hoverValue !== ViewState.hoverValue;
  ViewState.hoverValue = hoverValue;

  const previousGlass = SeeThroughState.hovered;
  SeeThroughState.hovered = glassUnder(x, y);
  if (SeeThroughState.hovered !== previousGlass || dragMoved || DotState.hoverTarget !== previousHoverDot || LineState.hoverLine !== previousHoverLine) {
    redrawCanvas();
  } else if (textChanged) {
    notifyEditorChanged();
  }
}

// A finger hovers only where it lands (board-touch.ts): following it as it pans would redraw the
// whole board on every move. A part it drags still follows it.
function onPointerMove(e: PointerEvent) {
  if (e.pointerType === 'touch' && !isDragging()) return;
  hoverAt(e);
}

// A mouse or pen gone off the board (onto the page round it, a panel or a menu over it) points at
// nothing on it, so its hole's ring, a wire's highlight and the readout go with it. Not while a
// button's held: a drag goes on off the board, finishing wherever it's let go (select.ts listens on
// the window), and uses what was hovered last. That waits for the release instead. Fingers hover
// only where they land (board-touch.ts), so they're left alone.
let pointerOffBoard = false;

function clearHover() {
  // Build mode's: what a click would tick, standing out on the board and lit up in the panel.
  setBuildHovered(undefined);
  if (!DotState.hoverTarget && !LineState.hoverLine && !SeeThroughState.hovered && ViewState.hoverValue === undefined) return;
  DotState.hoverTarget = undefined;
  LineState.hoverLine = undefined;
  ViewState.hoverValue = undefined;
  SeeThroughState.hovered = undefined;
  redrawCanvas();
}

function onPointerLeave(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  pointerOffBoard = true;
  if (e.buttons === 0) clearHover();
}

function onPointerEnter(e: PointerEvent) {
  if (e.pointerType !== 'touch') pointerOffBoard = false;
}

// Let go off the board: once every other handler of this release has finished with the hover.
function onPointerUp(e: PointerEvent) {
  if (e.pointerType === 'touch' || !pointerOffBoard) return;
  setTimeout(() => {
    if (pointerOffBoard) clearHover();
  });
}

// How many boards (the flat one, the 3D one) listen: the window's release is listened for once.
let boards = 0;

// Hover on the board's canvas. Returns a function that detaches it again.
export function attachHover(canvas: HTMLCanvasElement): () => void {
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('pointerenter', onPointerEnter);
  if (boards++ === 0) window.addEventListener('pointerup', onPointerUp);
  return () => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('pointerenter', onPointerEnter);
    if (--boards === 0) window.removeEventListener('pointerup', onPointerUp);
  };
}
