import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const {wheelZoomPixels, wheelZoomFactor, restoreWheelZoomPreference, toggleWheelZoomModifier} =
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
