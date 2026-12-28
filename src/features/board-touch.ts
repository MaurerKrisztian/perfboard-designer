import {Canvas} from "../state/Canvas";
import {redrawCanvas} from "./draw-canvas";
import {cancelDrag, endDrag, isDragging} from "./component-drag";
import {selectedLineAt} from "./board-selection";
import {canPickUpParts, hoverAt, isOverPlacedPart} from "./hover";
import {clickBoard, endReshape, endWireDrag, openContextMenuAt, panTo, pressBoard, startPan, stopPan} from "./select";
import {hideBoardMenus} from "./board-menus";
import {cancelReshape, removeBend, startReshape, WireGrip, wireGripAt} from "./wire-reshape";
import {DotState} from "../state/DotState";
import {SelectionState} from "../state/SelectionState";
import {axisOf, cancelWireDrag, flipWireDrag, startWireDrag, wireDragStartDot} from "./wire-drag";
import {IDot} from "../interfaces/dot.interface";
import {ILine} from "../interfaces/line.interface";
import {ViewState} from "../state/ViewState";
import {findPartAt} from "./placed-parts";
import {navigationOverride} from "./board-navigation";
import {scrollNavigation} from "./board-scroll";
import {buildClickAt, buildModeHasBoard} from "./build-mode";

// Fingers on the board (select.ts handles mouse and pen). Nothing acts the moment a finger lands,
// so a second finger can still turn it into a pinch:
// - a tap (lifted without moving) is a click, so the active tool acts where it lifted;
// - one finger dragged pans the board, or in Select mode moves the part body it landed on (never a
//   wire: zoomed in, most of the board is holes, and panning must not draw on it), or with several
//   parts and wires selected, all of them, from any of them;
// - with Select more on (the selection bar's toggle; a finger has no Shift), a tap adds the part
//   or wire there to the selection or takes it out;
// - two fingers pinch to zoom and drag to pan (board-navigation.ts: the flat board is scaled as a
//   picture while they move, and redrawn at the new zoom when they lift);
// - on the 3D board, one finger dragged turns it round instead of panning, and moves a part only
//   once it's selected, since a finger on a board seen at an angle is on some part more often than
//   not;
// - a finger held still opens the context menu, as a right click does, with Start Wire Here when
//   it's on a hole; dragged on from there without lifting, it draws a wire to the hole it's lifted
//   on, an L bending the way it went first (wire-drag.ts), which a second finger's tap flips;
// - on the selected wire's handles (wire-reshape.ts), one finger dragged bends the wire instead of
//   panning, held still first or not (holding opens the context menu, which dragging on closes),
//   and a double tap on a bend takes it out.

const TAP_SLOP = 10;
const LONG_PRESS_MS = 500;

type Gesture =
  // One finger, not yet moved: a tap, drag or long press. `wireFrom` is the hole it's on, `grip`
  // the selected wire's handle it's on (a drag there bends the wire).
  | {kind: "press"; down: PointerEvent; wireFrom?: IDot; grip?: WireGrip}
  // Held long enough to open the context menu, and still down: moving on draws a wire, or on the
  // selected wire's handle (`grip`, of wire `line`) bends it.
  | {kind: "held"; down: PointerEvent; wireFrom?: IDot; grip?: WireGrip; line?: ILine}
  // Drawing a wire, by finger `pointerId` (another finger only flips its L).
  | {kind: "wire"; pointerId: number}
  | {kind: "pan"}
  | {kind: "drag"}                       // moving a part
  | {kind: "reshape"}                    // bending the selected wire by a handle
  | {kind: "pinch"}                      // two fingers zooming and panning the view
  | {kind: "done"};                      // ended early (long press, a pinch's last finger)

const fingers = new Map<number, {x: number; y: number}>();
let gesture: Gesture | undefined;
let longPressTimer: number | undefined;
// A long press ends in a click on the board, which would close the menu it just opened.
let swallowClick = false;

function clearLongPress() {
  window.clearTimeout(longPressTimer);
  longPressTimer = undefined;
}

// The view a gesture moves: the 3D board's while it shows, else the flat board's scrolling.
const navigation = () => navigationOverride() ?? scrollNavigation;

// Ignore any remaining moves and releases after the board changes orientation.
export function cancelTouchGesture() {
  lastBendTap = undefined;
  if (!gesture) return;
  clearLongPress();
  if (gesture.kind === "pinch") navigation().endPinch();
  fingers.clear();
  gesture = undefined;
}

function twoFingers() {
  const [a, b] = Array.from(fingers.values());
  return [a, b] as const;
}

// Whether a finger landing at (x, y) picks up the part there: on the 3D board, only one that's
// selected already.
function fingerPicksUpPartAt(x: number, y: number): boolean {
  if (!isOverPlacedPart(x, y)) return false;
  if (!ViewState.board3d) return true;
  const part = findPartAt(x, y);
  return !!part && SelectionState.hasPart(part);
}

function onFingerDown(e: PointerEvent) {
  if (e.pointerType !== 'touch') return;
  e.preventDefault();
  (e.currentTarget as Element).setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, {x: e.clientX, y: e.clientY});
  swallowClick = false;

  if (fingers.size === 1) {
    hideBoardMenus();
    if (buildModeHasBoard()) {
      // Not for editing: a finger pans, a long press does nothing, and a tap ticks off what's there.
      gesture = {kind: "press", down: e};
      return;
    }
    hoverAt(e);
    const {x, y} = Canvas.toDrawingCoordinates(e);
    const grip = wireGripAt(x, y, true);
    const wireFrom = grip ? undefined : wireDragStartDot(x, y, true);
    // Selects the part and picks it up (or, on one of several selected parts or wires, all of
    // them); it only moves once the finger does. With Select more on, a tap adds it instead.
    // A finger is on a hole nearly anywhere, so a selected wire under it counts even then.
    const picksUp = !grip && canPickUpParts() && !SelectionState.adding;
    if (picksUp && ((!wireFrom && fingerPicksUpPartAt(x, y)) || selectedLineAt(x, y))) {
      pressBoard(e);
    }
    gesture = {kind: "press", down: e, wireFrom, grip};
    longPressTimer = window.setTimeout(() => {
      if (gesture?.kind !== "press") return;
      cancelDrag();
      // The menu selects what's under the finger, which on a hole is the hole: keep the wire the
      // handle belongs to, to bend it if the finger moves on.
      const line = gesture.grip ? SelectionState.line : undefined;
      openContextMenuAt(gesture.down);
      gesture = {kind: "held", down: gesture.down, wireFrom: gesture.wireFrom, grip: gesture.grip, line};
      swallowClick = true;
    }, LONG_PRESS_MS);
    return;
  }

  if (fingers.size === 2 && gesture?.kind === "wire") {
    // A second finger while drawing a wire flips its L, rather than starting a pinch.
    flipWireDrag();
    redrawCanvas();
    return;
  }

  if (fingers.size === 2) {
    clearLongPress();
    if (gesture?.kind === "pan") stopPan();
    if (gesture?.kind === "held") hideBoardMenus();
    cancelWireDrag();
    cancelReshape();
    cancelDrag();
    navigation().startPinch(...twoFingers());
    gesture = {kind: "pinch"};
    redrawCanvas();
  }
}

// Starts bending the selected wire by `grip`, from the hole under the finger at e.
function beginReshape(e: PointerEvent, grip: WireGrip) {
  hoverAt(e);
  startReshape(grip, DotState.hoverDot);
  gesture = {kind: "reshape"};
  redrawCanvas();
}

function onFingerMove(e: PointerEvent) {
  const finger = fingers.get(e.pointerId);
  if (!finger || !gesture) return;
  finger.x = e.clientX;
  finger.y = e.clientY;
  if (gesture.kind === "wire" && e.pointerId !== gesture.pointerId) return;

  if (gesture.kind === "held") {
    const {down, wireFrom, grip, line} = gesture;
    if ((!wireFrom && !grip) || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < TAP_SLOP) return;
    hideBoardMenus();
    if (grip && line) {
      SelectionState.current = {kind: "line", line};
      beginReshape(e, grip);
    } else if (wireFrom) {
      // The wire bends the way the finger went first.
      startWireDrag(wireFrom, axisOf(e.clientX - down.clientX, e.clientY - down.clientY));
      gesture = {kind: "wire", pointerId: e.pointerId};
    }
  }

  if (gesture.kind === "press") {
    const {down} = gesture;
    if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < TAP_SLOP) return;
    clearLongPress();
    if (gesture.grip) {
      beginReshape(e, gesture.grip);
    } else if (isDragging()) {
      gesture = {kind: "drag"};
    } else {
      gesture = {kind: "pan"};
      startPan(down.clientX, down.clientY, "turn");
    }
  }

  if (gesture.kind === "pan") {
    panTo(e.clientX, e.clientY);
  } else if (gesture.kind === "wire") {
    // The hole under the finger is where the wire would end; the board shows it dashed.
    hoverAt(e);
  } else if (gesture.kind === "reshape") {
    // The handle follows the finger from hole to hole (hover.ts moves it).
    hoverAt(e);
  } else if (gesture.kind === "pinch" && fingers.size === 2) {
    navigation().pinchTo(...twoFingers());
  }
  // A dragged part follows the finger through hover.ts, like the mouse's.
}

function liftFinger(e: PointerEvent) {
  if (!fingers.delete(e.pointerId)) return;
  // The finger that flipped a wire being drawn lifts: the wire carries on.
  if (gesture?.kind === "wire" && e.pointerId !== gesture.pointerId) return;
  clearLongPress();
  if (gesture?.kind === "press" && e.type === "pointerup" && buildModeHasBoard()) {
    buildClickAt(gesture.down);
  } else if (gesture?.kind === "press" && e.type === "pointerup" && gesture.grip) {
    // A tap on the selected wire's handle leaves it selected; a second quick tap on a bend
    // takes the bend out.
    tapGrip(gesture.grip);
  } else if (gesture?.kind === "press" && e.type === "pointerup") {
    // Hover followed the finger's small wobble: aim at where it landed.
    hoverAt(gesture.down);
    if (isDragging()) {
      endDrag();
    } else {
      clickBoard(gesture.down);
    }
  } else if (gesture?.kind === "press") {
    cancelDrag();
  } else if (gesture?.kind === "wire") {
    if (e.type === "pointerup") {
      endWireDrag();
    } else {
      cancelWireDrag();
      redrawCanvas();
    }
  } else if (gesture?.kind === "reshape") {
    if (e.type === "pointerup") {
      endReshape();
    } else {
      cancelReshape();
      redrawCanvas();
    }
  } else if (gesture?.kind === "pan") {
    stopPan();
  } else if (gesture?.kind === "drag") {
    endDrag();
    redrawCanvas();
  } else if (gesture?.kind === "pinch") {
    navigation().endPinch();
  }
  // The rest of a pinch is ignored until every finger is up.
  gesture = fingers.size === 0 ? undefined : {kind: "done"};
}

// The last tap on a bend, to tell a double tap.
let lastBendTap: {line: unknown; index: number; at: number} | undefined;
const DOUBLE_TAP_MS = 350;

function tapGrip(grip: WireGrip) {
  const line = SelectionState.line;
  if (!line || grip.kind !== "bend") return;
  const now = performance.now();
  if (lastBendTap && lastBendTap.line === line && lastBendTap.index === grip.index && now - lastBendTap.at < DOUBLE_TAP_MS) {
    lastBendTap = undefined;
    removeBend(line, grip.index);
    redrawCanvas();
    return;
  }
  lastBendTap = {line, index: grip.index, at: now};
}

function onClickCapture(e: MouseEvent) {
  if (!swallowClick) return;
  swallowClick = false;
  e.stopPropagation();
}

// Fingers on the board's canvas. Returns a function that detaches them again.
export function attachTouchInput(canvas: HTMLCanvasElement): () => void {
  canvas.addEventListener('pointerdown', onFingerDown);
  canvas.addEventListener('pointermove', onFingerMove);
  canvas.addEventListener('pointerup', liftFinger);
  canvas.addEventListener('pointercancel', liftFinger);
  canvas.addEventListener('click', onClickCapture, true);
  return () => {
    canvas.removeEventListener('pointerdown', onFingerDown);
    canvas.removeEventListener('pointermove', onFingerMove);
    canvas.removeEventListener('pointerup', liftFinger);
    canvas.removeEventListener('pointercancel', liftFinger);
    canvas.removeEventListener('click', onClickCapture, true);
  };
}
