import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const {wheelPan, wheelZoomPixels, wheelZoomFactor, restoreWheelZoomPreference, toggleWheelZoomModifier} =
  await vite.ssrLoadModule("/src/features/wheel-zoom.ts");
const {ViewState} = await vite.ssrLoadModule("/src/state/ViewState.ts");

function wheel(options) {
  const event = {deltaY: 100, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...options};
  return [wheelZoomPixels(event), event.defaultPrevented];
}

test("Small trackpad events accumulate by distance, and horizontal scrolling never zooms", () => {
  assert.deepEqual(wheel({deltaX: 120, deltaY: 0}), [0, true]);
  assert.deepEqual(wheel({deltaY: -3, deltaMode: 1}), [-48, true]);
  const small = wheelZoomFactor(-1, false);
  assert.ok(small > 1 && small < 1.002);
  assert.ok(Math.abs(small ** 100 - wheelZoomFactor(-100, false)) < 1e-12);
});

test("Requiring Option/Alt allows normal scrolling and prevents Ctrl-wheel browser zoom", t => {
  assert.deepEqual(wheel({}), [100, true]);
  ViewState.requireAltForZoom = true;
  t.after(() => { ViewState.requireAltForZoom = false; });
  assert.deepEqual(wheel({}), [0, false]);
  assert.deepEqual(wheel({ctrlKey: true}), [0, true]);
  assert.deepEqual(wheel({altKey: true}), [100, true]);
});

test("Schematic and 3D wheel pans use both axes and respect the zoom modifier", t => {
  const canvas = {clientWidth: 800, clientHeight: 600};
  function pan(options = {}) {
    const event = {deltaX: 2, deltaY: -3, preventDefault() { this.prevented = true; }, ...options};
    return [wheelPan(event, canvas), !!event.prevented];
  }
  assert.deepEqual(pan(), [undefined, false]);
  ViewState.requireAltForZoom = true;
  t.after(() => { ViewState.requireAltForZoom = false; });
  assert.deepEqual(pan(), [{dx: -2, dy: 3}, true]);
  assert.deepEqual(pan({deltaMode: 1}), [{dx: -32, dy: 48}, true]);
  assert.deepEqual(pan({deltaMode: 2}), [{dx: -1600, dy: 1800}, true]);
  for (const key of ["altKey", "ctrlKey", "metaKey"]) {
    assert.deepEqual(pan({[key]: true}), [undefined, false]);
  }
});

test("History swipe protection follows the saved zoom preference through Option release", t => {
  const classes = new Set();
  globalThis.document = {documentElement: {classList: {
    toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name); },
  }}};
  globalThis.localStorage = {getItem: () => "true", setItem() {}};
  t.after(() => {
    delete globalThis.document;
    delete globalThis.localStorage;
    ViewState.requireAltForZoom = false;
  });
  restoreWheelZoomPreference();
  assert.ok(classes.has("require-alt-wheel-zoom"));
  assert.deepEqual(wheel({altKey: true, deltaX: 20, deltaY: 0}), [0, true]);
  assert.deepEqual(wheel({deltaX: 10, deltaY: 0}), [0, false]);
  assert.ok(classes.has("require-alt-wheel-zoom"));
  toggleWheelZoomModifier();
  assert.ok(!classes.has("require-alt-wheel-zoom"));
});

test("Board stage cancels Firefox Alt-wheel history over padding and overlays", async t => {
  globalThis.matchMedia = () => ({matches: false});
  globalThis.localStorage = {getItem: () => null};
  let frames = 0;
  globalThis.requestAnimationFrame = () => ++frames;
  t.after(() => {
    delete globalThis.matchMedia;
    delete globalThis.localStorage;
    delete globalThis.requestAnimationFrame;
    ViewState.requireAltForZoom = false;
    ViewState.board3d = false;
  });
  const {attachWheelZoom} = await vite.ssrLoadModule("/src/features/zoom.ts");
  const stage = new EventTarget();
  const detach = attachWheelZoom(stage);
  function scroll(altKey, deltaY) {
    const event = Object.assign(new Event("wheel", {cancelable: true}), {altKey, deltaY});
    stage.dispatchEvent(event);
    return event.defaultPrevented;
  }
  ViewState.requireAltForZoom = true;
  assert.equal(scroll(false, 120), false);
  ViewState.board3d = true;
  assert.equal(scroll(true, 120), true);
  assert.equal(frames, 0);
  ViewState.board3d = false;
  assert.equal(scroll(true, 120), true);
  assert.equal(scroll(true, -120), true);
  assert.equal(frames, 1);
  detach();
  assert.equal(scroll(true, 120), false);
});

test("3D right-drag uses platform defaults and remembers overrides independently of scrolling", async t => {
  globalThis.matchMedia = () => ({matches: false});
  const saved = new Map();
  globalThis.localStorage = {getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value)};
  const {attachBoard3dInput, restoreRightDragPreference, setRightDragAction} =
    await vite.ssrLoadModule("/src/features/board-3d/board-3d-input.ts");
  const {Canvas} = await vite.ssrLoadModule("/src/state/Canvas.ts");
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const device = {platform: "MacIntel"};
  Object.defineProperty(globalThis, "navigator", {value: device, configurable: true});
  globalThis.window = new EventTarget();
  globalThis.MutationObserver = class { observe() {} disconnect() {} };
  Canvas.c = {style: {}};
  const canvas = Object.assign(new EventTarget(), {style: {}});
  const moves = [];
  const detach = attachBoard3dInput({
    canvas, startPan() {}, endPan() {},
    panTo() { moves.push("pan"); }, turn() { moves.push("turn"); },
  });
  t.after(() => {
    detach();
    saved.clear();
    restoreRightDragPreference();
    delete Canvas.c;
    delete globalThis.window;
    delete globalThis.matchMedia;
    delete globalThis.localStorage;
    delete globalThis.MutationObserver;
    if (originalNavigator) Object.defineProperty(globalThis, "navigator", originalNavigator);
    else delete globalThis.navigator;
    ViewState.requireAltForZoom = false;
  });
  function rightDrag(shiftKey = false) {
    const pointer = (type, clientX) => Object.assign(new Event(type), {
      pointerType: "mouse", button: 2, clientX, clientY: 10, shiftKey,
    });
    canvas.dispatchEvent(pointer("pointerdown", 10));
    window.dispatchEvent(pointer("pointermove", 12)); // Still below the drag threshold.
    window.dispatchEvent(pointer("pointermove", 30));
    window.dispatchEvent(pointer("pointerup", 30));
    return moves.splice(0);
  }
  for (const required of [false, true]) {
    ViewState.requireAltForZoom = required;
    saved.clear();
    restoreRightDragPreference();
    device.platform = "MacIntel";
    assert.deepEqual(rightDrag(), ["pan"]);
    device.platform = "Win32";
    assert.deepEqual(rightDrag(), ["turn"]);
    assert.deepEqual(rightDrag(true), ["pan"]);
    setRightDragAction("pan");
    assert.deepEqual(rightDrag(), ["pan"]);
    assert.equal(saved.get("board3d_right_drag"), "pan");
    device.platform = "MacIntel";
    setRightDragAction("turn");
    restoreRightDragPreference();
    assert.deepEqual(rightDrag(), ["turn"]);
    assert.deepEqual(rightDrag(true), ["pan"]);
    assert.equal(ViewState.requireAltForZoom, required);
    saved.set("board3d_right_drag", "unknown");
    restoreRightDragPreference();
    assert.deepEqual(rightDrag(), ["pan"]);
  }
});

test("First plain scroll adds room around the fitted board without shifting its anchor", async t => {
  globalThis.matchMedia = () => ({matches: false});
  const {attachWheelZoom} = await vite.ssrLoadModule("/src/features/zoom.ts");
  const {Canvas} = await vite.ssrLoadModule("/src/state/Canvas.ts");
  const viewport = Object.assign(new EventTarget(), {
    classList: {contains: () => expanded, add: () => { expanded = true; }},
    scrollLeft: 0, scrollTop: 0,
  });
  let expanded = false;
  Canvas.viewport = viewport;
  Canvas.c = {getBoundingClientRect: () => expanded ? {left: 300, top: 200} : {left: 100, top: 50}};
  ViewState.requireAltForZoom = ViewState.fitMode = true;
  const detach = attachWheelZoom(viewport);
  t.after(() => {
    detach();
    delete globalThis.matchMedia;
    delete Canvas.viewport;
    delete Canvas.c;
    ViewState.requireAltForZoom = ViewState.fitMode = false;
  });
  const wheel = Object.assign(new Event("wheel", {cancelable: true}), {deltaX: 40, deltaY: 10});
  viewport.dispatchEvent(wheel);
  assert.equal(wheel.defaultPrevented, false);
  assert.equal(ViewState.fitMode, false);
  assert.deepEqual([viewport.scrollLeft, viewport.scrollTop], [200, 150]);
});
