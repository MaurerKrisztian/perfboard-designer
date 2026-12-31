import {isRouteTool, ToolState} from "../state/ToolState";
import {DotState} from "../state/DotState";
import {redrawCanvas} from "./draw-canvas";
import {Canvas} from "../state/Canvas";
import {endDrag, isDragging} from "./component-drag";
import {findPartAt} from "./placed-parts";
import {SelectionState} from "../state/SelectionState";
import {resetInteraction} from "./reset-interaction";
import {canPickUpParts, hoverAt, isOverPlacedPart} from "./hover";
import {ViewState} from "../state/ViewState";
import {selectAt, selectedLineAt, selectLine, setSelection, toggleAt} from "./board-selection";
import {boxTo, cancelBox, finishBox, isBoxSelecting, startBox} from "./box-select";
import {Point} from "../interfaces/point.interface";
import {behaviorOf} from "./tools";
import {IDot} from "../interfaces/dot.interface";
import {cancelReshape, finishReshape, isReshaping, removeBend, startReshape, WireGrip, wireGripAt} from "./wire-reshape";
import {axisOf, cancelWireDrag, finishWireDrag, setWireDragStraight, startWireDrag, wireDragFrom, wireDragStartDot} from "./wire-drag";
import {hideBoardMenus, showBoardMenu} from "./board-menus";
import {isTextEntry} from "./shortcut-keys";
import {navigationOverride, ViewDrag} from "./board-navigation";
import {scrollNavigation} from "./board-scroll";
import {buildClickAt, buildModeHasBoard, setBuildEditing, setBuildMode} from "./build-mode";
import {BuildState} from "../state/BuildState";

// Board input: routes left clicks to the active tool (src/features/tools/), and owns panning,
// the right-click context menu, Escape and Enter. Mouse and pen come through here
// (attachMouseInput); fingers go through board-touch.ts, which reuses the pieces exported below,
// and so does the 3D board (src/features/board-3d/board-3d-input.ts), whose clicks land on the
// board where Canvas.toDrawingCoordinates says. A drag that moves the view moves whichever view
// shows (board-navigation.ts): the flat board pans, the 3D one turns round.

// The view a drag moves: the 3D board's while it shows, else the flat board's scrolling.
const navigation = () => navigationOverride() ?? scrollNavigation;

// A left press on bare board (Select mode, nothing armed) may be the start of a drag-to-pan, so
// the click is held back until the pointer either moves this far (pan) or is released (click).
const PAN_DRAG_THRESHOLD = 4;
let pendingPan: {clientX: number; clientY: number; event: MouseEvent} | undefined;
// Likewise a left press on a hole in Select mode or with the wire tool may be the start of a wire
// dragged to another hole (wire-drag.ts), or just a click.
let pendingWire: {clientX: number; clientY: number; event: MouseEvent; dot: IDot} | undefined;
// And a left press on a handle of the selected wire may be the start of bending it
// (wire-reshape.ts). Just a click there leaves the wire selected.
let pendingReshape: {clientX: number; clientY: number; grip: WireGrip} | undefined;
// And a press with Shift held (or Select more on) in Select mode may be the start of a selection
// box (box-select.ts), or a click adding the part or wire there to the selection.
let pendingBox: {clientX: number; clientY: number; from: Point} | undefined;
// A box's redraw waits for the next frame, so a fast pointer doesn't redraw the board per pixel.
let boxFrame = 0;

// A press waiting for the drag threshold still belongs to the old view.
export function cancelMouseGesture() {
  pendingPan = undefined;
  pendingWire = undefined;
  pendingReshape = undefined;
  pendingBox = undefined;
  if (boxFrame) cancelAnimationFrame(boxFrame);
  boxFrame = 0;
  stopPan();
  hideBoardMenus();
}

function redrawBoxSoon() {
  if (boxFrame) return;
  boxFrame = requestAnimationFrame(() => {
    boxFrame = 0;
    redrawCanvas();
  });
}

// In Select mode, Shift (or Select more) makes a click add to the selection, and a drag box more in.
function addsToSelection(e: MouseEvent): boolean {
  return canPickUpParts() && (e.shiftKey || SelectionState.adding);
}

// Select more on or off: while it's on, clicks and taps add parts and wires to the selection.
export function toggleSelectMore() {
  SelectionState.adding = !SelectionState.adding;
  if (SelectionState.adding && SelectionState.dot) SelectionState.clear();
  hideBoardMenus();
  redrawCanvas();
}

// A drag moving the view: `kind` "turn" for one across bare board (the 3D board turns round),
// "pan" for the middle button or Space (it moves across the screen). The flat board pans either way.
export function startPan(clientX: number, clientY: number, kind: ViewDrag = "pan") {
  navigation().startDrag(clientX, clientY, kind);
}

export function panTo(clientX: number, clientY: number) {
  navigation().dragTo(clientX, clientY);
}

export function stopPan() {
  navigation().endDrag();
}

// What a plain click on bare board does: drop any part selection, then select the hole or wire
// under the pointer. In build mode it ticks off what's there instead.
function clickBareBoard(e: MouseEvent) {
  if (buildModeHasBoard()) {
    buildClickAt(e);
    return;
  }
  const {x, y} = Canvas.toDrawingCoordinates(e);
  SelectionState.clear("part");
  setSelection(x, y);
  redrawCanvas();
}

// A press of the primary button at e, handed to the active tool: in Select mode it picks up the
// part there (bare board goes through clickBoard instead).
export function pressBoard(e: MouseEvent) {
  hideBoardMenus();
  const {x, y} = Canvas.toDrawingCoordinates(e);
  const tool = ToolState.active;
  if (!behaviorOf(tool).onPointerDown(tool, {x, y, hoverDot: DotState.hoverDot, keepArmed: e.shiftKey, bendOnly: e.shiftKey})) {
    // A placement tool clicked away from any pad: plain selection instead. The wire tool
    // doesn't pick parts up, so a slightly-off click near a pin can't grab the whole part
    // mid-run.
    selectAt(x, y, !isRouteTool(tool));
  }
  redrawCanvas();
}

// A whole click (press and release without moving) at e.
export function clickBoard(e: MouseEvent) {
  const {x, y} = Canvas.toDrawingCoordinates(e);
  if (addsToSelection(e)) {
    // A finger's tap with Select more on; a mouse's Shift-click comes here too.
    hideBoardMenus();
    toggleAt(x, y);
    redrawCanvas();
    return;
  }
  if (canPickUpParts() && !isOverPlacedPart(x, y)) {
    hideBoardMenus();
    clickBareBoard(e);
    return;
  }
  pressBoard(e);
  endDrag();
}

// A mouse or pen pressed on the board (the flat one, or the 3D one's left and middle buttons).
export function boardMouseDown(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  // Middle button, or left button while Space is held, always pans.
  if (e.button === 1 || (e.button === 0 && ViewState.spacePanHeld)) {
    e.preventDefault();
    startPan(e.clientX, e.clientY);
    return;
  }
  if (e.button !== 0) return;

  // Build mode: a click ticks off what's there, a drag pans (turns the 3D board).
  if (buildModeHasBoard()) {
    hideBoardMenus();
    pendingPan = {clientX: e.clientX, clientY: e.clientY, event: e};
    return;
  }

  const {x, y} = Canvas.toDrawingCoordinates(e);

  // Shift (or Select more) first: a click adds to the selection, a drag draws a selection box.
  if (addsToSelection(e)) {
    hideBoardMenus();
    pendingBox = {clientX: e.clientX, clientY: e.clientY, from: {x, y}};
    return;
  }

  // The selected wire's handles come first: a drag there bends that wire.
  const grip = wireGripAt(x, y, false);
  if (grip) {
    hideBoardMenus();
    pendingReshape = {clientX: e.clientX, clientY: e.clientY, grip};
    return;
  }

  const wireDot = wireDragStartDot(x, y, false);
  if (wireDot) {
    hideBoardMenus();
    pendingWire = {clientX: e.clientX, clientY: e.clientY, event: e, dot: wireDot};
    return;
  }

  // On a wire of a selection of several (between its holes): the whole selection moves.
  if (canPickUpParts() && selectedLineAt(x, y)) {
    pressBoard(e);
    return;
  }

  // Select mode on bare board: wait and see whether this is a click or a drag-to-pan.
  if (canPickUpParts() && !isOverPlacedPart(x, y)) {
    hideBoardMenus();
    pendingPan = {clientX: e.clientX, clientY: e.clientY, event: e};
    return;
  }

  pressBoard(e);
}

const movedFar = (from: {clientX: number; clientY: number}, e: PointerEvent) =>
  Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) >= PAN_DRAG_THRESHOLD;

function onPointerMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  // Shift may have been pressed while another window had the keyboard.
  setShiftHeld(e.shiftKey);
  if (pendingBox && movedFar(pendingBox, e)) {
    startBox(pendingBox.from);
    pendingBox = undefined;
  }
  if (isBoxSelecting()) {
    boxTo(Canvas.toDrawingCoordinates(e));
    redrawBoxSoon();
  }
  if (pendingReshape && movedFar(pendingReshape, e)) {
    startReshape(pendingReshape.grip, DotState.hoverDot);
    pendingReshape = undefined;
    if (ToolState.halfGridBends) hoverAt(e);
    redrawCanvas();
  }
  if (pendingWire && movedFar(pendingWire, e)) {
    // The wire bends the way the pointer went first.
    startWireDrag(pendingWire.dot, axisOf(e.clientX - pendingWire.clientX, e.clientY - pendingWire.clientY));
    pendingWire = undefined;
    redrawCanvas();
  }
  if (wireDragFrom()) setWireDragStraight(e.shiftKey);
  if (pendingPan && movedFar(pendingPan, e)) {
    // It's a drag: pan (or turn the 3D board) from where the press started, so the board doesn't
    // jump, and drop the click.
    startPan(pendingPan.clientX, pendingPan.clientY, "turn");
    pendingPan = undefined;
  }
  panTo(e.clientX, e.clientY);
}

function onPointerUp(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  if (pendingBox) {
    // Released without moving: Shift-click, adding (or taking out) what's there.
    const {from} = pendingBox;
    pendingBox = undefined;
    toggleAt(from.x, from.y);
    redrawCanvas();
  }
  if (isBoxSelecting()) {
    finishBox();
    cancelAnimationFrame(boxFrame);
    boxFrame = 0;
    redrawCanvas();
  }
  pendingReshape = undefined;
  if (isReshaping()) endReshape();
  if (pendingPan) {
    // Released without moving: it was a plain click after all.
    const {event} = pendingPan;
    pendingPan = undefined;
    clickBareBoard(event);
  }
  if (pendingWire) {
    const {event} = pendingWire;
    pendingWire = undefined;
    clickBoard(event);
  }
  if (wireDragFrom()) endWireDrag();
  stopPan();
  const dropped = isDragging();
  endDrag();
  // The canvas held still during the drag: now it makes room for what passes the board's edge.
  if (dropped) redrawCanvas();
}

// Lets go of a wire being bent: it takes its new route.
export function endReshape() {
  finishReshape();
  redrawCanvas();
}

// Double-clicking a bend of the selected wire takes it out.
export function boardDoubleClick(e: MouseEvent) {
  const line = SelectionState.line;
  const {x, y} = Canvas.toDrawingCoordinates(e);
  const grip = wireGripAt(x, y, false);
  if (!line || grip?.kind !== "bend") return;
  removeBend(line, grip.index);
  redrawCanvas();
}

// Lets go of a wire being dragged: drawn to the hole under the pointer, if that's another hole.
export function endWireDrag() {
  finishWireDrag(DotState.hoverDot);
  redrawCanvas();
}

// Hold Space + drag to pan in any mode (as in Figma/Photoshop). A held modifier rather than a
// one-shot action, so it's tracked here instead of being an entry in ShortcutRegistry.
function releaseSpacePan() {
  ViewState.spacePanHeld = false;
  if (!navigation().dragging) Canvas.c.style.cursor = 'crosshair';
}

// Shift held or let go: a wire being drawn shows whether a click on the hole under the pointer
// would bend it there or connect it.
function setShiftHeld(held: boolean) {
  if (ViewState.shiftHeld === held) return;
  ViewState.shiftHeld = held;
  const tool = ToolState.active;
  if (isRouteTool(tool) && tool.start) redrawCanvas();
}

// Letting go of a key in another window never reaches us.
function releaseHeldKeys() {
  releaseSpacePan();
  setShiftHeld(false);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Shift') setShiftHeld(true);
  if (e.code !== 'Space' || isTextEntry(e.target)) return;
  // Stops the page from scrolling, and a focused toolbar button from being "clicked" by Space.
  e.preventDefault();
  if (e.repeat) return;
  ViewState.spacePanHeld = true;
  if (!navigation().dragging) Canvas.c.style.cursor = 'grab';
}

function onKeyUp(e: KeyboardEvent) {
  if (e.key === 'Shift') setShiftHeld(false);
  if (e.code !== 'Space' || isTextEntry(e.target)) return;
  e.preventDefault();
  releaseSpacePan();
}

// Right click: the context menu. A finger's long press opens it through board-touch.ts, so the
// browser's own long-press contextmenu is ignored.
function onContextMenu(e: MouseEvent) {
  e.preventDefault();
  if ((e as PointerEvent).pointerType === 'touch' || buildModeHasBoard()) return;
  openContextMenuAt(e);
}

// Opens the context menu for the part, wire or pad at e, selecting it; nothing there closes it.
export function openContextMenuAt(e: MouseEvent) {
  const {x, y} = Canvas.toDrawingCoordinates(e);
  const hole = DotState.hoverHole;
  const menu = {kind: "actions" as const, x: e.clientX, y: e.clientY, hole};

  const part = findPartAt(x, y);
  // On one of several selected parts or wires: the menu acts on them all.
  if ((part && SelectionState.isMany && SelectionState.hasPart(part)) || (!part && selectedLineAt(x, y))) {
    showBoardMenu(menu);
    return;
  }
  if (part) {
    SelectionState.current = {kind: "part", part};
    redrawCanvas();
    showBoardMenu(menu);
    return;
  }

  // The menu now acts on a wire or pad, so a part selected earlier mustn't be what Delete hits.
  SelectionState.clear("part");
  selectLine(x, y);
  if (!SelectionState.line) {
    SelectionState.current = hole ? {kind: "dot", dot: hole} : undefined;
  }
  redrawCanvas();

  if (SelectionState.line || SelectionState.dot || hole) {
    showBoardMenu(menu);
  } else {
    hideBoardMenus();
  }
}

// The board bar's cancel button, shown while a placement tool is armed: drops it, as Escape
// eventually does.
export function cancelPlacement() {
  resetInteraction();
  hideBoardMenus();
  redrawCanvas();
}

// Enter completes what the active tool is building: a wire ends at its last bend.
export function finishActiveTool() {
  const tool = ToolState.active;
  if (!behaviorOf(tool).finish?.(tool)) return;
  redrawCanvas();
}

// Escape backs out one step: a selection box, a wire being bent or dragged, then the active
// tool's own step (the wire tool ends its run but stays armed), then the placement tool and the
// selection. In build mode it leaves changing the order, then build mode itself.
export function stepBack() {
  if (BuildState.on) {
    if (BuildState.editing) setBuildEditing(false);
    else setBuildMode(false);
    return;
  }
  if (isBoxSelecting()) {
    cancelBox();
    redrawCanvas();
    return;
  }
  if (isReshaping()) {
    cancelReshape();
    redrawCanvas();
    return;
  }
  if (wireDragFrom()) {
    cancelWireDrag();
    redrawCanvas();
    return;
  }
  const tool = ToolState.active;
  if (behaviorOf(tool).stepBack?.(tool)) {
    redrawCanvas();
    return;
  }
  cancelPlacement();
}

// The moves, releases and keys of a mouse or pen drag on the board, which go on off it: listened
// for on the window once, however many boards (the flat one, the 3D one) take presses.
let windowListeners = 0;

function listenOnWindow(): () => void {
  if (windowListeners++ === 0) {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseHeldKeys);
  }
  return () => {
    if (--windowListeners > 0) return;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', releaseHeldKeys);
  };
}

// Mouse and pen on the board's canvas. Returns a function that detaches it again.
export function attachMouseInput(canvas: HTMLCanvasElement): () => void {
  // A selection box can start on the empty background beyond the canvas.
  const viewport = Canvas.viewport;
  function onBackgroundDown(e: PointerEvent) {
    if (e.target !== viewport || e.pointerType === 'touch' || e.button !== 0) return;
    if (ViewState.spacePanHeld || buildModeHasBoard() || !addsToSelection(e)) return;
    e.preventDefault();
    boardMouseDown(e);
  }
  viewport.addEventListener('pointerdown', onBackgroundDown);
  canvas.addEventListener('pointerdown', boardMouseDown);
  canvas.addEventListener('dblclick', boardDoubleClick);
  canvas.addEventListener('contextmenu', onContextMenu);
  const stopListening = listenOnWindow();
  return () => {
    viewport.removeEventListener('pointerdown', onBackgroundDown);
    canvas.removeEventListener('pointerdown', boardMouseDown);
    canvas.removeEventListener('dblclick', boardDoubleClick);
    canvas.removeEventListener('contextmenu', onContextMenu);
    stopListening();
  };
}

// A drag on another board (the 3D one) carried on off it, as the flat board's are. Returns a
// function that stops listening again.
export function listenForBoardDrags(): () => void {
  return listenOnWindow();
}
