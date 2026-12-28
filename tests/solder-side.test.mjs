import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

// Exercise the board input handlers with a flat canvas and no painting.
globalThis.matchMedia = () => ({matches: false});
Object.defineProperty(globalThis, "localStorage", {value: {getItem: () => null}, configurable: true});
globalThis.window = Object.assign(new EventTarget(), {setTimeout, clearTimeout});
const vite = await createServer({
  configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
  plugins: [{name: "no-paint", load(id) {
    if (id.endsWith("/features/draw-canvas.ts")) return "export function redrawCanvas() {} export function onRedraw() {}";
  }}],
});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {setSolderSide} = await load("features/solder-view");
const {attachMouseInput} = await load("features/select");
const {attachTouchInput} = await load("features/board-touch");
const {wireDragFrom} = await load("features/wire-drag");
const {hoverAt} = await load("features/hover");
const {setSelection} = await load("features/board-selection");
const {Canvas} = await load("state/Canvas");
const {LineState} = await load("state/LineState");
const {DotState} = await load("state/DotState");
const {SelectionState} = await load("state/SelectionState");
const canvas = Object.assign(new EventTarget(), {
  style: {}, setPointerCapture() {}, getContext: () => ({}),
  getBoundingClientRect: () => ({left: 0, top: 0, width: 500, height: 500}),
});
Canvas.attach(canvas, new EventTarget());
after(attachMouseInput(canvas));
after(attachTouchInput(canvas));

function pointer(type, clientX, clientY, pointerType = "mouse") {
  const event = new Event(type);
  // Node does not consistently expose the element that owns pointer capture.
  if (pointerType === "touch") Object.defineProperty(event, "currentTarget", {value: canvas});
  return Object.assign(event, {clientX, clientY, pointerType, pointerId: 1, button: 0, shiftKey: false});
}

test("Turning the board over cancels a pad press before the drag starts", () => {
  DotState.dots = [{x: 75, y: 25}];
  const down = pointer("pointerdown", 75, 25);
  hoverAt(down);
  canvas.dispatchEvent(down);
  setSolderSide(true);
  window.dispatchEvent(pointer("pointermove", 225, 25));
  assert.equal(wireDragFrom(), undefined);
  window.dispatchEvent(pointer("pointerup", 225, 25));
  assert.equal(SelectionState.current, undefined);
});

test("Turning the board over cancels a held finger before it can select the old pad", () => {
  setSolderSide(false);
  DotState.dots = [{x: 75, y: 25}];
  canvas.dispatchEvent(pointer("pointerdown", 75, 25, "touch"));
  setSolderSide(true);
  canvas.dispatchEvent(pointer("pointerup", 75, 25, "touch"));
  assert.equal(SelectionState.current, undefined);
});

test("Solder-side hover and selection agree on nearest wire, layer ties and pads", () => {
  setSolderSide(true);
  const top = {start: {x: 25, y: 100}, end: {x: 475, y: 100}};
  const bottom = {start: {x: 125, y: 25}, end: {x: 125, y: 475}, side: "bottom"};
  LineState.lines = [top, bottom];
  DotState.dots = [top.start];
  function check(x, y, expected) {
    hoverAt(pointer("pointermove", 500 - x, y));
    assert.equal(LineState.hoverLine, expected);
    setSelection(x, y);
    assert.equal(SelectionState.line, expected);
  }
  check(128, 100, top);
  check(125, 100, bottom);
  check(225, 110, undefined);
  check(25, 100, undefined);
  assert.equal(SelectionState.dot, top.start);
});
