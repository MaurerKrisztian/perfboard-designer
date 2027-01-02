import {wheelPan, wheelZoomPixels} from "../wheel-zoom";
import {isMac} from "../shortcut-keys";
import type {BoardEditor3d, BoardPick} from "../../viewer-3d/board-editor-3d";
import {Canvas} from "../../state/Canvas";
import {GridConfig} from "../../state/GridConfig";
import {LineState} from "../../state/LineState";
import {PartState} from "../../state/PartState";
import {isRouteTool, ToolState} from "../../state/ToolState";
import type {Part} from "../../interfaces/placed-part.interface";
import type {ILine} from "../../interfaces/line.interface";
import type {Point} from "../../interfaces/point.interface";
import {GRID_PITCH_PX} from "../../project-file/grid";
import {BoardNavigation, ScreenPoint, setBoardNavigation, ViewDrag} from "../board-navigation";
import {boardDoubleClick, boardMouseDown, listenForBoardDrags, openContextMenuAt} from "../select";
import {attachTouchInput} from "../board-touch";
import {attachHover, hoverAt} from "../hover";
import {hideBoardMenus} from "../board-menus";
import {spacerMountAt} from "../spacer-mounts";
import {draggedSpacer, isDragging} from "../component-drag";
import {wireDragFrom} from "../wire-drag";
import {isReshaping} from "../wire-reshape";
import {isBoxSelecting} from "../box-select";
import {topPartAt} from "../placed-parts";
import {lineLegs} from "../line-path";
import {notifyEditorChanged} from "../editor-events";
import {requestRedraw} from "../redraw-request";

// The 3D board's input. Its clicks, drags and taps go through the flat board's own input code
// (select.ts for a mouse or pen, board-touch.ts for fingers, hover.ts for what's under the
// pointer), which asks where on the board a pointer is (Canvas.toDrawingCoordinates): here that's
// worked out by looking along the pointer into the 3D board (BoardEditor3d.pick), and aimed so the
// editor's flat hit tests find what's seen there:
// - a part's body seen under the pointer: a point inside its outline on the board, clear of its
//   pins, so Select picks it up (and drags it) and Erase removes it; with a wire tool, its pin
//   nearest the point, to wire it; on a lead or a header pin, that pin's hole, so a drag from it
//   draws a wire as from a pin on the flat board;
// - a wire seen under the pointer: the nearest point along its middle (off the holes it passes);
// - anything else: the point of the board's face under the pointer.
// While something is dragged (a part, a wire's end, a selection box), the pointer follows the
// board's face (or, for a part, the level the part was grabbed at), so it stays under the pointer.
// The view moves its own way (board-navigation.ts). Drag bare board to turn, middle-drag or hold
// Space to pan. Right-drag follows the Controls setting and Shift+right-drag always pans. A right click without
// dragging opens the context menu. On touchscreens one finger turns, two pinch, pan and twist.

// Where nothing is: off the board, so no hole, part or wire is found there.
const FAR: Point = {x: -1e6, y: -1e6};
// A press must move this far (CSS px) before a right-button drag moves the view.
const DRAG_THRESHOLD = 4;
// A point aimed at a wire stays this far (drawing px) from the holes along it, so the wire, not a
// hole it passes, is what's clicked.
const CLEAR_OF_HOLES = GridConfig.dotClickPriorityRadius + 2;

let editor: BoardEditor3d | undefined;
// What was under the pointer when it last moved: the board's marks light the part there.
let lastPick: BoardPick | undefined;
// Where a press landed: the point it aimed at, and the level plane (mm over the board) through the
// point it hit, and where on that plane it was, for a drag from there to follow.
let press: {point: Point; height?: number; plane: Point} | undefined;
let lastDragPoint: Point = FAR;

// macOS sends a two-finger click and drag as a secondary button drag.
const RIGHT_DRAG_KEY = "board3d_right_drag";
let rightDrag: ViewDrag | undefined;

export function restoreRightDragPreference() {
  try {
    const saved = localStorage.getItem(RIGHT_DRAG_KEY);
    rightDrag = saved === "pan" || saved === "turn" ? saved : undefined;
  } catch {
    // Storage is disabled. Keep the session preference.
  }
}

export function rightDragAction(): ViewDrag {
  return rightDrag ?? (isMac() ? "pan" : "turn");
}

export function setRightDragAction(action: ViewDrag) {
  if (rightDragAction() === action) return;
  rightDrag = action;
  try {
    localStorage.setItem(RIGHT_DRAG_KEY, action);
  } catch {
    // The preference still works for this session.
  }
  notifyEditorChanged();
}

// The view has been turned, panned or zoomed by hand: how to is hinted at until then (once ever).
const MOVED_KEY = "board3d_moved";
let movedYet: boolean | undefined;

/** Whether the 3D board's view has ever been turned, panned or zoomed by hand. */
export function viewMovedYet(): boolean {
  if (movedYet === undefined) {
    try {
      movedYet = localStorage.getItem(MOVED_KEY) === "true";
    } catch {
      movedYet = false;
    }
  }
  return movedYet;
}

function noteViewMoved() {
  if (viewMovedYet()) return;
  movedYet = true;
  try {
    localStorage.setItem(MOVED_KEY, "true");
  } catch {
    // Not remembered: it's hinted at again next time.
  }
  notifyEditorChanged();
}

// What's under the pointer, as the board's marks last showed it: the flat board's hover redraws only
// when the hole or wire under the pointer changes, while the 3D board also lights the part there.
const pickKey = (pick: BoardPick | undefined) => {
  const item = pick?.hit?.item;
  return item ? `${item.kind}:${item.kind === "part" ? item.ref : item.index}:${pick?.hit?.pin}` : "";
};
let shownPickKey = "";

/** What the pointer was last over on the 3D board, while it shows, for the marks drawn now (so a
 *  change from it is drawn again). */
export function pickToMark(): BoardPick | undefined {
  shownPickKey = pickKey(lastPick);
  return editor ? lastPick : undefined;
}

// After hover.ts's own: a part newly under the pointer (or no longer) is shown.
function onPointerMove(e: PointerEvent) {
  if (e.pointerType === "touch" || pickKey(lastPick) === shownPickKey) return;
  requestRedraw();
}

function nearest(points: Point[], to: Point): Point | undefined {
  let best: Point | undefined;
  let bestDistance = Infinity;
  for (const point of points) {
    const distance = Math.hypot(point.x - to.x, point.y - to.y);
    if (distance < bestDistance) [best, bestDistance] = [point, distance];
  }
  return best;
}

// A point on `part`'s body, as near `near` as can be, where the flat board's hit tests find this
// part and no pin of it (so a press picks it up rather than starting a wire there).
function bodyPoint(part: Part, near: Point): Point {
  const pins = part.getPinPositions();
  const clearOfPins = (p: Point) => pins.every(pin => Math.hypot(pin.x - p.x, pin.y - p.y) > GridConfig.dotSelectionRadius + 1);
  const isThisPart = (p: Point) => part.containsPoint(p.x, p.y) && topPartAt(p.x, p.y) === part;
  if (clearOfPins(near) && isThisPart(near)) return near;
  const holes = [...pins, ...part.getOccupiedPositions()];
  if (!holes.length) return near;
  const xs = holes.map(h => h.x), ys = holes.map(h => h.y);
  const step = GRID_PITCH_PX / 4;
  const candidates: {point: Point; distance: number; clear: boolean}[] = [];
  for (let x = Math.min(...xs) - GRID_PITCH_PX; x <= Math.max(...xs) + GRID_PITCH_PX; x += step) {
    for (let y = Math.min(...ys) - GRID_PITCH_PX; y <= Math.max(...ys) + GRID_PITCH_PX; y += step) {
      if (!part.containsPoint(x, y)) continue;
      const point = {x, y};
      candidates.push({point, distance: Math.hypot(x - near.x, y - near.y), clear: clearOfPins(point)});
    }
  }
  candidates.sort((a, b) => Number(b.clear) - Number(a.clear) || a.distance - b.distance);
  return candidates.find(candidate => topPartAt(candidate.point.x, candidate.point.y) === part)?.point ?? near;
}

// The point of `line` nearest `near`, along its middle, kept off the holes it passes over.
function pointOnWire(line: ILine, near: Point): Point {
  let best = near;
  let bestDistance = Infinity;
  for (const [a, b] of lineLegs(line)) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    if (!length) continue;
    const [ux, uy] = [dx / length, dy / length];
    let along = Math.max(0, Math.min(length, (near.x - a.x) * ux + (near.y - a.y) * uy));
    // Nudged off the hole there, along the leg.
    const at = {x: a.x + ux * along, y: a.y + uy * along};
    const hole = {
      x: Math.round((at.x - GRID_PITCH_PX / 2) / GRID_PITCH_PX) * GRID_PITCH_PX + GRID_PITCH_PX / 2,
      y: Math.round((at.y - GRID_PITCH_PX / 2) / GRID_PITCH_PX) * GRID_PITCH_PX + GRID_PITCH_PX / 2,
    };
    if (Math.hypot(at.x - hole.x, at.y - hole.y) < CLEAR_OF_HOLES && length > 2 * CLEAR_OF_HOLES) {
      const fromHole = (at.x - hole.x) * ux + (at.y - hole.y) * uy;
      along += (fromHole >= 0 ? 1 : -1) * CLEAR_OF_HOLES - fromHole;
      along = Math.max(CLEAR_OF_HOLES, Math.min(length - CLEAR_OF_HOLES, along));
    }
    const point = {x: a.x + ux * along, y: a.y + uy * along};
    const distance = Math.hypot(point.x - near.x, point.y - near.y);
    if (distance < bestDistance) [best, bestDistance] = [point, distance];
  }
  return best;
}

// Where on the board what's seen under the pointer is, for the active tool (see the top).
function aimAt(pick: BoardPick): Point {
  const tool = ToolState.active;
  const hit = pick.hit;
  if (hit?.item.kind === "part") {
    const ref = hit.item.ref;
    const part = PartState.parts.find(p => p.ref === ref);
    if (part) {
      if (hit.pin || isRouteTool(tool) || tool.kind === "required-net") return nearest(part.getPinPositions(), hit.at) ?? hit.at;
      if (tool.kind === "select" || tool.kind === "eraser") return bodyPoint(part, hit.at);
    }
  }
  if (hit?.item.kind === "wire" && (tool.kind === "select" || tool.kind === "eraser")) {
    const line = LineState.lines[hit.item.index];
    if (line) return pointOnWire(line, hit.at);
  }
  // The board under what's hit (what a placement there would land on), else under the pointer.
  return hit?.at ?? pick.board ?? FAR;
}

// The part seen under the pointer at each point it was mapped to (the last few), so the flat
// board's hit tests find a part only where it's seen (findPartAt asks seenPartAt): from below the
// board only the surface-mount parts there, the rest being on its other side, and none on the board
// beside a part.
const seenAt = new Map<string, string | undefined>();
const SEEN_KEPT = 64;

function rememberSeen(point: Point, ref: string | undefined) {
  const key = `${point.x},${point.y}`;
  seenAt.delete(key);
  seenAt.set(key, ref);
  if (seenAt.size > SEEN_KEPT) seenAt.delete(seenAt.keys().next().value as string);
}

function seenPartAt(x: number, y: number): {ref?: string} | undefined {
  const key = `${x},${y}`;
  return seenAt.has(key) ? {ref: seenAt.get(key)} : undefined;
}

// Canvas.toDrawingCoordinates, while the 3D board shows.
function toDrawing(e: MouseEvent): Point {
  const view = editor;
  if (!view) return FAR;
  // Turning or panning: the pointer is on no hole until it stops.
  if (navigation3d.dragging) {
    lastPick = undefined;
    return FAR;
  }
  if (isDragging() && press) {
    // A tall spacer can be grabbed well above the board. Aiming at a visible
    // corner drill should snap the stud there, regardless of the grab height.
    if (draggedSpacer()) {
      const face = view.boardPointAt(e.clientX, e.clientY);
      if (face && spacerMountAt(face.x, face.y)) return face;
    }
    const plane = view.boardPointAt(e.clientX, e.clientY, press.height);
    if (plane) lastDragPoint = {x: press.point.x + plane.x - press.plane.x, y: press.point.y + plane.y - press.plane.y};
    return lastDragPoint;
  }
  if (wireDragFrom() || isReshaping() || isBoxSelecting()) {
    lastPick = undefined;
    return view.boardPointAt(e.clientX, e.clientY) ?? FAR;
  }
  const pick = view.pick(e.clientX, e.clientY);
  lastPick = pick;
  const point = aimAt(pick);
  rememberSeen(point, pick.hit?.item.kind === "part" ? pick.hit.item.ref : undefined);
  if (e.type === "pointerdown") {
    const height = pick.hit?.height;
    const plane = view.boardPointAt(e.clientX, e.clientY, height);
    press = plane ? {point, height, plane} : undefined;
    lastDragPoint = point;
  }
  return point;
}

// --- Moving the view ---

let drag: {kind: ViewDrag; x: number; y: number} | undefined;
let pinch: {distance: number; angle: number; mid: ScreenPoint} | undefined;

function measure(a: ScreenPoint, b: ScreenPoint) {
  return {distance: Math.hypot(a.x - b.x, a.y - b.y), angle: Math.atan2(b.y - a.y, b.x - a.x), mid: {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}};
}

const navigation3d: BoardNavigation = {
  startDrag(clientX, clientY, kind) {
    drag = {kind, x: clientX, y: clientY};
    noteViewMoved();
    if (kind === "pan") editor?.startPan(clientX, clientY);
    if (editor) editor.canvas.style.cursor = "grabbing";
  },

  dragTo(clientX, clientY) {
    if (!drag || !editor) return;
    const dx = clientX - drag.x, dy = clientY - drag.y;
    drag.x = clientX;
    drag.y = clientY;
    if (drag.kind === "turn") editor.turn(dx, dy);
    else editor.panTo(clientX, clientY, dx, dy);
  },

  endDrag() {
    if (!drag) return;
    if (drag.kind === "pan") editor?.endPan();
    drag = undefined;
    if (editor) editor.canvas.style.cursor = Canvas.c.style.cursor;
  },

  get dragging() {
    return !!drag || !!pinch;
  },

  startPinch(a, b) {
    pinch = measure(a, b);
    noteViewMoved();
    editor?.startPan(pinch.mid.x, pinch.mid.y);
  },

  // The board point between the fingers stays between them as they spread, move and twist.
  pinchTo(a, b) {
    if (!pinch || !editor) return;
    const now = measure(a, b);
    if (pinch.distance > 0 && now.distance > 0) editor.zoomAt(pinch.distance / now.distance, now.mid.x, now.mid.y);
    editor.spin(now.angle - pinch.angle);
    editor.panTo(now.mid.x, now.mid.y, now.mid.x - pinch.mid.x, now.mid.y - pinch.mid.y);
    pinch = now;
  },

  endPinch() {
    if (!pinch) return;
    pinch = undefined;
    editor?.endPan();
  },

  zoomStep(steps) {
    editor?.zoomStep(steps);
  },

  showWhole() {
    editor?.showWhole();
  },
};

// --- Listening ---

// A right-button press, until it moves (a turn or pan) or lets go (the menu).
let rightPress: {down: PointerEvent; kind: ViewDrag; moved: boolean} | undefined;

function onPointerDown(e: PointerEvent) {
  if (e.pointerType === "touch") return;
  if (e.button === 2) {
    e.preventDefault();
    hideBoardMenus();
    rightPress = {down: e, kind: e.shiftKey ? "pan" : rightDragAction(), moved: false};
    return;
  }
  boardMouseDown(e);
}

// Before select.ts's own window listeners (capture), which continue the drag.
function onWindowPointerMove(e: PointerEvent) {
  if (!rightPress || rightPress.moved) return;
  const {down} = rightPress;
  if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < DRAG_THRESHOLD) return;
  rightPress.moved = true;
  navigation3d.startDrag(down.clientX, down.clientY, rightPress.kind);
}

function onWindowPointerUp(e: PointerEvent) {
  if (!rightPress || e.button !== 2) return;
  const {down, moved} = rightPress;
  rightPress = undefined;
  // A right click: the menu for what's under the pointer. A drag ends in select.ts (stopPan).
  if (!moved) openContextMenuAt(down);
}

// A double click on a part moves the camera in on it; anywhere else it's the flat board's (a bend
// of the selected wire double-clicked is taken out).
function onDoubleClick(e: MouseEvent) {
  const hit = editor?.pick(e.clientX, e.clientY).hit;
  if (editor && hit?.item.kind === "part" && !hit.pin) {
    editor.focusOnPart(hit.item.ref);
    noteViewMoved();
    return;
  }
  boardDoubleClick(e);
}

// The arrow keys turn the board round, and tip it, when they've nothing to move (canNudge): only
// what no shortcut took, and not while typing or in a panel.
const TURN_KEYS: Record<string, [number, number]> = {
  ArrowLeft: [Math.PI / 12, 0], ArrowRight: [-Math.PI / 12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12],
};

function onKeyDown(e: KeyboardEvent) {
  const turn = TURN_KEYS[e.key];
  if (!editor || !turn || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const target = e.target as Node | null;
  if (target && target !== document.body && target !== document.documentElement && target !== editor.canvas) return;
  e.preventDefault();
  editor.rotateView(turn[0], turn[1]);
  noteViewMoved();
}

// Off the 3D board, nothing on it is under the pointer, unless a drag goes on off it.
function onPointerLeave(e: PointerEvent) {
  if (e.pointerType === "touch" || e.buttons !== 0 || !lastPick) return;
  lastPick = undefined;
  requestRedraw();
}

function onWheel(e: WheelEvent) {
  if (!editor) return;
  const pan = wheelPan(e, editor.canvas);
  if (pan) {
    if (drag || pinch) return;
    editor.startPan(e.clientX, e.clientY);
    editor.panTo(e.clientX + pan.dx, e.clientY + pan.dy, pan.dx, pan.dy);
    editor.endPan();
  } else {
    const pixels = wheelZoomPixels(e);
    if (!pixels) return;
    // A trackpad's pinch comes as the wheel with Ctrl held, in small steps.
    const factor = Math.min(2, Math.max(0.5, Math.pow(1.0016, e.ctrlKey ? pixels * 5 : pixels)));
    editor.zoomAt(factor, e.clientX, e.clientY);
  }
  noteViewMoved();
  // The board moved under a pointer that didn't.
  hoverAt(e);
}

// The flat board's input code sets its canvas's cursor (what a drag would do there): the 3D
// board's follows it.
function followCursor(canvas: HTMLCanvasElement): () => void {
  const observer = new MutationObserver(() => {
    if (!drag) canvas.style.cursor = Canvas.c.style.cursor;
  });
  observer.observe(Canvas.c, {attributes: true, attributeFilter: ["style"]});
  canvas.style.cursor = Canvas.c.style.cursor;
  return () => observer.disconnect();
}

function listen<K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, listener: (e: HTMLElementEventMap[K]) => void,
  options?: AddEventListenerOptions): () => void {
  target.addEventListener(type, listener, options);
  return () => target.removeEventListener(type, listener, options);
}

// After the shortcuts (which listen first, from startup), to see whether one took the key.
function listenAfterShortcuts(listener: (e: KeyboardEvent) => void): () => void {
  window.addEventListener("keydown", listener);
  return () => window.removeEventListener("keydown", listener);
}

function listenOnWindow<K extends keyof WindowEventMap>(type: K, listener: (e: WindowEventMap[K]) => void): () => void {
  window.addEventListener(type, listener, true);
  return () => window.removeEventListener(type, listener, true);
}

/** Takes the 3D board's pointer, finger and wheel input, and aims the editor's at it, until the
 *  returned function gives the flat board its own back. */
export function attachBoard3dInput(view: BoardEditor3d): () => void {
  editor = view;
  const canvas = view.canvas;
  Canvas.pointerMapper = {toDrawing, drawingPerCssPx: () => view.drawingPerCssPx(), seenPartAt};
  setBoardNavigation(navigation3d);
  const detachers = [
    listen(canvas, "pointerdown", onPointerDown),
    listen(canvas, "dblclick", onDoubleClick),
    listen(canvas, "contextmenu", e => e.preventDefault()),
    listen(canvas, "wheel", onWheel, {passive: false}),
    listen(canvas, "pointerleave", onPointerLeave),
    listenOnWindow("pointermove", onWindowPointerMove),
    listenOnWindow("pointerup", onWindowPointerUp),
    listenAfterShortcuts(onKeyDown),
    listenForBoardDrags(),
    attachTouchInput(canvas),
    attachHover(canvas),
    listen(canvas, "pointermove", onPointerMove),
    followCursor(canvas),
  ];
  return () => {
    detachers.forEach(detach => detach());
    navigation3d.endDrag();
    navigation3d.endPinch();
    rightPress = undefined;
    Canvas.pointerMapper = undefined;
    setBoardNavigation(undefined);
    editor = undefined;
    lastPick = undefined;
    press = undefined;
    seenAt.clear();
  };
}
