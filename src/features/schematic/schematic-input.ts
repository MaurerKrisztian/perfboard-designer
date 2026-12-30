import {wheelPan, wheelZoomFactor, wheelZoomPixels} from "../wheel-zoom";
import {symbolTextPlaces} from "../../project-file/schematic/schematic-symbols";
import {symbolBox} from "../../board-render";
import {samePoint, SavedSchematic, SchematicPoint} from "../../project-file/schematic/schematic-file";
import {addWires, detachWireEnd, itemKey, moveSelection, SchematicItem} from "../../project-file/schematic/schematic-edit";
import {SchematicState} from "../../state/SchematicState";
import {ViewState} from "../../state/ViewState";
import {changeSchematic} from "./schematic-document";
import {inBox, itemAt, itemsInBox, joinsAt, pinEndAt, wireEndAt} from "./schematic-hit";
import {
  notifyBlockedMove, notifyBlockedWire, placeLabel, placeSymbol, placeText, snapPoint, toggleNoConnect, wireClick, wireLeg, wireStartsAcross,
} from "./schematic-tools";
import {
  panSchematicBy, refreshSchematicView, schematicCanvas, setDragPreview, sheetPoint, sheetReach, zoomSchematicAt,
} from "./schematic-view";
import {commitPaste, deleteSchematicItems, editSchematicItem, stepBackSchematic} from "./schematic-actions";
import {focusWorkspace} from "./workspace";

// The schematic's pointer input: what a press, a drag and a click on its canvas do, for the
// mouse, a pen and fingers alike. A drag across bare sheet pans it (Shift: a box selecting what it
// touches); a drag on something selects and moves it, the wires on it following; a drag out of a
// pin's end draws a wire to where it's let go; with a tool armed, a click (a press let go where
// it was) uses it. The wheel and two fingers zoom; the middle or right button, or Space, pans.

// How far a press may move and still be a click, in CSS px.
const CLICK_SLOP = 4;

type Gesture =
  | {kind: "pan"; lastX: number; lastY: number; moved: boolean; button: number; startX: number; startY: number; clearsSelection: boolean}
  | {kind: "move"; startX: number; startY: number; x: number; y: number; before: SavedSchematic; items: SchematicItem[]; dx: number; dy: number; clicked: SchematicItem; moved: boolean}
  | {kind: "box"; x0: number; y0: number; base: SchematicItem[]}
  | {kind: "wire-drag"; from: SchematicPoint; across: boolean; startX: number; startY: number; moved: boolean;
    symbolId?: string; sheet: SavedSchematic; detached?: SchematicPoint}
  | {kind: "click"; startX: number; startY: number; shift: boolean};

let gesture: Gesture | undefined;
// Fingers on the canvas, by pointer id, and two of them pinching.
const fingers = new Map<number, {x: number; y: number}>();
let pinch: {distance: number; zoom: number; midX: number; midY: number} | undefined;

const moved = (startX: number, startY: number, e: PointerEvent) => Math.hypot(e.clientX - startX, e.clientY - startY) > CLICK_SLOP;
const reachFor = (e: PointerEvent) => sheetReach(e.pointerType === "touch" ? 18 : 10);
const selected = (item: SchematicItem) => SchematicState.selected.some(other => itemKey(other) === itemKey(item));

function canvasPoint(e: {clientX: number; clientY: number}) {
  const rect = schematicCanvas()?.getBoundingClientRect();
  return {x: e.clientX - (rect?.left ?? 0), y: e.clientY - (rect?.top ?? 0)};
}

function setCursor(cursor: string) {
  const canvas = schematicCanvas();
  if (canvas && canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
}

// What the pointer is over: the hovered item (with Select and Erase) and the cursor.
function hover(e: PointerEvent) {
  const point = sheetPoint(e.clientX, e.clientY);
  SchematicState.pointer = point;
  const tool = SchematicState.tool.kind;
  const schematic = SchematicState.current;
  const reach = reachFor(e);
  const pin = tool === "select" && schematic ? pinEndAt(schematic, point.x, point.y, Math.min(0.8, reach)) : undefined;
  SchematicState.hovered = (tool === "select" || tool === "erase") && schematic && !pin ? itemAt(schematic, point.x, point.y, reach) : undefined;
  if (ViewState.spacePanHeld) setCursor("grab");
  else if (tool === "select") setCursor(pin ? "crosshair" : SchematicState.hovered ? "move" : "default");
  else setCursor("crosshair");
}

function onPointerDown(e: PointerEvent) {
  const canvas = schematicCanvas();
  if (!canvas) return;
  focusWorkspace("schematic");
  canvas.setPointerCapture(e.pointerId);
  if (e.pointerType === "touch") {
    fingers.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (fingers.size === 2) {
      cancelGesture();
      startPinch();
      return;
    }
    if (fingers.size > 2) return;
  }
  const point = sheetPoint(e.clientX, e.clientY);
  SchematicState.pointer = point;
  const pan = (clearsSelection = false) => {
    gesture = {kind: "pan", lastX: e.clientX, lastY: e.clientY, moved: false, button: e.button, startX: e.clientX, startY: e.clientY, clearsSelection};
  };
  if (e.button === 1 || e.button === 2 || (e.button === 0 && ViewState.spacePanHeld)) {
    pan();
    return;
  }
  if (e.button !== 0) return;
  const schematic = SchematicState.current;
  const tool = SchematicState.tool;
  const reach = reachFor(e);
  const touch = e.pointerType === "touch";
  const drag = {kind: "wire-drag" as const, startX: e.clientX, startY: e.clientY, moved: false};
  if (schematic && tool.kind === "wire" && !tool.points.length) {
    const from = snapPoint(point.x, point.y, reach);
    if (joinsAt(schematic, from)) {
      gesture = {...drag, sheet: schematic, from, across: wireStartsAcross(from)};
      return;
    }
  }
  if (tool.kind !== "select" || !schematic) {
    gesture = {kind: "click", startX: e.clientX, startY: e.clientY, shift: e.shiftKey};
    return;
  }
  // A selected segment has a handle at each end. Dragging a handle explicitly
  // reconnects that end, while a drag in the middle preserves both connections.
  const [picked] = SchematicState.selected;
  if (!e.shiftKey && picked?.kind === "wire" && SchematicState.selected.length === 1) {
    const wire = schematic.wires[picked.index];
    const end = wire && wireEndAt(wire, point.x, point.y, reach);
    if (end) {
      gesture = {...drag, ...detachWireEnd(schematic, picked.index, end), detached: wire[end]};
      return;
    }
  }
  // Out of a pin's end, a wire (not for a finger, whose drag pans: it has the wire tool).
  const pin = !touch && !e.shiftKey ? pinEndAt(schematic, point.x, point.y, Math.min(0.8, reach)) : undefined;
  if (pin) {
    gesture = {
      ...drag, sheet: schematic, from: pin.pin.at, across: pin.pin.dir === "left" || pin.pin.dir === "right", symbolId: pin.symbol.id,
    };
    return;
  }
  const item = itemAt(schematic, point.x, point.y, reach);
  if (!item) {
    if (e.shiftKey) {
      gesture = {kind: "box", x0: point.x, y0: point.y, base: SchematicState.selected};
      SchematicState.box = {x0: point.x, y0: point.y, x1: point.x, y1: point.y};
    } else {
      pan(true);
    }
    return;
  }
  if (e.shiftKey) {
    SchematicState.selected = selected(item)
      ? SchematicState.selected.filter(other => itemKey(other) !== itemKey(item))
      : [...SchematicState.selected, item];
    refreshSchematicView();
    return;
  }
  // A finger moves only what's selected already; on anything else its drag pans, and a tap selects.
  if (touch && !selected(item)) {
    gesture = {kind: "click", startX: e.clientX, startY: e.clientY, shift: false};
    return;
  }
  if (!selected(item)) SchematicState.selected = [item];
  gesture = {
    kind: "move", startX: e.clientX, startY: e.clientY, x: point.x, y: point.y, before: schematic,
    items: SchematicState.selected, dx: 0, dy: 0, clicked: item, moved: false,
  };
  refreshSchematicView();
}

function onPointerMove(e: PointerEvent) {
  if (e.pointerType === "touch" && fingers.has(e.pointerId)) {
    fingers.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (pinch) {
      pinchMove();
      return;
    }
  }
  if (!gesture) {
    hover(e);
    refreshSchematicView();
    return;
  }
  const point = sheetPoint(e.clientX, e.clientY);
  SchematicState.pointer = point;
  switch (gesture.kind) {
    case "pan":
      if (!gesture.moved && !moved(gesture.startX, gesture.startY, e)) return;
      gesture.moved = true;
      setCursor("grabbing");
      panSchematicBy(e.clientX - gesture.lastX, e.clientY - gesture.lastY);
      gesture.lastX = e.clientX;
      gesture.lastY = e.clientY;
      return;
    case "click":
      // A press that wanders pans instead.
      if (moved(gesture.startX, gesture.startY, e)) {
        gesture = {kind: "pan", lastX: gesture.startX, lastY: gesture.startY, moved: false, button: 0, startX: gesture.startX, startY: gesture.startY, clearsSelection: false};
        onPointerMove(e);
      }
      return;
    case "move": {
      if (!gesture.moved && !moved(gesture.startX, gesture.startY, e)) return;
      gesture.moved = true;
      const dx = Math.round(point.x - gesture.x);
      const dy = Math.round(point.y - gesture.y);
      if (dx === gesture.dx && dy === gesture.dy) return;
      gesture.dx = dx;
      gesture.dy = dy;
      const movedItems = moveSelection(gesture.before, gesture.items, dx, dy);
      SchematicState.current = movedItems.schematic;
      SchematicState.selected = movedItems.selected;
      setCursor((dx || dy) && movedItems.schematic === gesture.before ? "not-allowed" : "grabbing");
      refreshSchematicView();
      return;
    }
    case "box": {
      const schematic = SchematicState.current;
      SchematicState.box = {x0: gesture.x0, y0: gesture.y0, x1: point.x, y1: point.y};
      if (schematic) {
        const box = {x: Math.min(gesture.x0, point.x), y: Math.min(gesture.y0, point.y), w: Math.abs(point.x - gesture.x0), h: Math.abs(point.y - gesture.y0)};
        const keys = new Set(gesture.base.map(itemKey));
        SchematicState.selected = [...gesture.base, ...itemsInBox(schematic, box).filter(item => !keys.has(itemKey(item)))];
      }
      refreshSchematicView();
      return;
    }
    case "wire-drag": {
      if (!gesture.moved && !moved(gesture.startX, gesture.startY, e)) return;
      gesture.moved = true;
      const to = snapPoint(point.x, point.y, reachFor(e));
      const path = wireLeg(gesture.from, to, gesture.across !== e.shiftKey, gesture.sheet);
      setDragPreview(path);
      setCursor(path.length ? "crosshair" : "not-allowed");
      refreshSchematicView();
      return;
    }
  }
}

function onPointerUp(e: PointerEvent) {
  if (e.pointerType === "touch") {
    fingers.delete(e.pointerId);
    if (pinch) {
      if (fingers.size < 2) pinch = undefined;
      return;
    }
  }
  const done = gesture;
  gesture = undefined;
  if (!done) return;
  const point = sheetPoint(e.clientX, e.clientY);
  const reach = reachFor(e);
  switch (done.kind) {
    case "pan":
      setCursor("default");
      if (done.moved) return;
      if (done.button === 2) {
        if (SchematicState.tool.kind !== "select") return stepBackSchematic();
        const schematic = SchematicState.current;
        if (!schematic) return;
        const item = itemAt(schematic, point.x, point.y, reach);
        if (!item || !selected(item)) SchematicState.selected = item ? [item] : [];
        refreshSchematicView();
        schematicCanvas()?.dispatchEvent(new CustomEvent("schematic-context", {
          bubbles: true, detail: {clientX: e.clientX, clientY: e.clientY, at: snapPoint(point.x, point.y, reach), item},
        }));
      } else if (done.clearsSelection && SchematicState.selected.length) {
        SchematicState.selected = [];
        refreshSchematicView();
      }
      return;
    case "move": {
      if (!done.moved) {
        // A click on one of several selected: it alone stays selected.
        if (SchematicState.selected.length > 1) SchematicState.selected = [done.clicked];
        refreshSchematicView();
        return;
      }
      const after = SchematicState.current as SavedSchematic;
      SchematicState.current = done.before;
      setCursor("default");
      if ((done.dx || done.dy) && after === done.before) notifyBlockedMove();
      changeSchematic(after, SchematicState.selected);
      return;
    }
    case "box":
      SchematicState.box = undefined;
      refreshSchematicView();
      return;
    case "wire-drag": {
      setDragPreview(undefined);
      setCursor("default");
      refreshSchematicView();
      const to = snapPoint(point.x, point.y, reach);
      if (done.detached && samePoint(to, done.detached)) return;
      if (!done.moved || samePoint(to, done.from)) {
        if (done.symbolId) SchematicState.selected = [{kind: "symbol", id: done.symbolId}];
        else if (!done.detached) wireClick(done.from, e.shiftKey);
        return;
      }
      const path = wireLeg(done.from, to, done.across !== e.shiftKey, done.sheet);
      if (!path.length) return notifyBlockedWire();
      changeSchematic(addWires(done.sheet, path), []);
      return;
    }
    case "click":
      clickWithTool(point, reach, done.shift);
  }
}

// A click (or tap) with the armed tool, or a tap with Select.
function clickWithTool(point: {x: number; y: number}, reach: number, shift: boolean) {
  const tool = SchematicState.tool;
  const at = snapPoint(point.x, point.y, reach);
  const schematic = SchematicState.current;
  switch (tool.kind) {
    case "select": {
      const item = schematic && itemAt(schematic, point.x, point.y, reach);
      SchematicState.selected = item ? [item] : [];
      refreshSchematicView();
      return;
    }
    case "erase": {
      const item = schematic && itemAt(schematic, point.x, point.y, reach);
      if (item) deleteSchematicItems([item]);
      return;
    }
    case "wire":
      wireClick(at, shift);
      return;
    case "symbol":
      placeSymbol(at, shift);
      return;
    case "paste":
      commitPaste(at);
      return;
    case "label":
      placeLabel(at);
      return;
    case "no-connect":
      toggleNoConnect(point.x, point.y, reach);
      return;
    case "text":
      void placeText([Math.round(point.x), Math.round(point.y)]);
      return;
  }
}

function cancelGesture() {
  if (gesture?.kind === "move" && gesture.moved) {
    SchematicState.current = gesture.before;
    SchematicState.selected = gesture.items;
  }
  if (gesture?.kind === "box") SchematicState.box = undefined;
  if (gesture?.kind === "wire-drag") setDragPreview(undefined);
  gesture = undefined;
  setCursor("default");
  refreshSchematicView();
}

function startPinch() {
  const [a, b] = [...fingers.values()];
  const mid = canvasPoint({clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2});
  pinch = {distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: SchematicState.zoom, midX: mid.x, midY: mid.y};
}

function pinchMove() {
  if (!pinch || fingers.size < 2) return;
  const [a, b] = [...fingers.values()];
  const mid = canvasPoint({clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2});
  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  // Moving the fingers together pans; spreading them zooms about where they are.
  SchematicState.panX += mid.x - pinch.midX;
  SchematicState.panY += mid.y - pinch.midY;
  pinch.midX = mid.x;
  pinch.midY = mid.y;
  if (pinch.distance > 0) zoomSchematicAt(pinch.zoom * distance / pinch.distance, mid.x, mid.y);
  else refreshSchematicView();
}

function onPointerCancel(e: PointerEvent) {
  fingers.delete(e.pointerId);
  if (fingers.size < 2) pinch = undefined;
  cancelGesture();
}

function onPointerLeave() {
  if (gesture) return;
  SchematicState.pointer = undefined;
  SchematicState.hovered = undefined;
  refreshSchematicView();
}

function onDoubleClick(e: MouseEvent) {
  const schematic = SchematicState.current;
  if (!schematic || SchematicState.tool.kind !== "select") return;
  const point = sheetPoint(e.clientX, e.clientY);
  const item = itemAt(schematic, point.x, point.y, sheetReach(8));
  if (item?.kind === "symbol") {
    const symbol = schematic.symbols.find(s => s.id === item.id);
    if (symbol && !inBox(symbolBox(symbol, false), point.x, point.y)) {
      const {ref, title} = symbolTextPlaces(symbol);
      if (Math.abs(ref.y - point.y) < Math.abs(title.y - point.y)) return void editSchematicItem(item);
      schematicCanvas()?.dispatchEvent(new CustomEvent("schematic-value", {
        bubbles: true, detail: {id: item.id, clientX: e.clientX, clientY: e.clientY},
      }));
      return;
    }
  }
  if (item) void editSchematicItem(item);
}

// The wheel zooms about the pointer, smoothly for a trackpad's small steps.
function onWheel(e: WheelEvent) {
  const canvas = schematicCanvas();
  if (!canvas) return;
  const pan = wheelPan(e, canvas);
  if (pan) return panSchematicBy(pan.dx, pan.dy);
  const pixels = wheelZoomPixels(e);
  if (!pixels) return;
  const at = canvasPoint(e);
  zoomSchematicAt(SchematicState.zoom * wheelZoomFactor(pixels, e.ctrlKey), at.x, at.y);
}

function onContextMenu(e: MouseEvent) {
  e.preventDefault();
}

// Takes the input on the schematic's canvas. Returns a function that stops it.
export function attachSchematicInput(canvas: HTMLCanvasElement): () => void {
  canvas.style.touchAction = "none";
  const listeners: [string, EventListener, AddEventListenerOptions?][] = [
    ["pointerdown", onPointerDown as EventListener],
    ["pointermove", onPointerMove as EventListener],
    ["pointerup", onPointerUp as EventListener],
    ["pointercancel", onPointerCancel as EventListener],
    ["pointerleave", onPointerLeave as EventListener],
    ["dblclick", onDoubleClick as EventListener],
    ["wheel", onWheel as EventListener, {passive: false}],
    ["contextmenu", onContextMenu as EventListener],
  ];
  for (const [type, listener, options] of listeners) canvas.addEventListener(type, listener, options);
  return () => {
    for (const [type, listener] of listeners) canvas.removeEventListener(type, listener);
    cancelGesture();
  };
}

// Whether a drag is under way (the panel's actions wait for it).
export function schematicGestureActive(): boolean {
  return !!gesture;
}

// Escape during a drag: it's dropped, the schematic as it was. False when none is under way.
export function cancelSchematicGesture(): boolean {
  if (!gesture) return false;
  cancelGesture();
  return true;
}
