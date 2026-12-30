import {ViewState} from "../state/ViewState";
import {notifyEditorChanged} from "./editor-events";

const STORAGE_KEY = "require_alt_wheel_zoom";

function setWheelZoomModifier(required: boolean) {
  ViewState.requireAltForZoom = required;
  document.documentElement.classList.toggle("require-alt-wheel-zoom", required);
}

export function restoreWheelZoomPreference() {
  let required = ViewState.requireAltForZoom;
  try {
    required = localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    // Storage may be disabled. Keep the session preference.
  }
  setWheelZoomModifier(required);
}

export function toggleWheelZoomModifier() {
  setWheelZoomModifier(!ViewState.requireAltForZoom);
  try {
    localStorage.setItem(STORAGE_KEY, String(ViewState.requireAltForZoom));
  } catch {
    // The preference still works for this session.
  }
  notifyEditorChanged();
}

export function isWheelPan(e: WheelEvent): boolean {
  return ViewState.requireAltForZoom && !e.altKey && !e.ctrlKey && !e.metaKey;
}

// The schematic and 3D camera move their content in the opposite direction
// to the scroll offset. The flat board uses native scrolling instead.
export function wheelPan(e: WheelEvent, canvas: HTMLCanvasElement) {
  if (!isWheelPan(e)) return;
  e.preventDefault();
  const mode = e.deltaMode;
  const scale = mode === 1 ? 16 : 1;
  return {
    dx: -e.deltaX * (mode === 2 ? canvas.clientWidth : scale),
    dy: -e.deltaY * (mode === 2 ? canvas.clientHeight : scale),
  };
}

// Leave ordinary scrolling to the viewport when the modifier is required.
// Ctrl-wheel can be a trackpad pinch, so keep it from zooming the browser.
export function wheelZoomPixels(e: WheelEvent): number {
  if (ViewState.requireAltForZoom && !e.altKey) {
    if (e.ctrlKey) e.preventDefault();
    return 0;
  }
  e.preventDefault();
  return e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
}

// Small trackpad movements should add up to the same zoom as one larger scroll.
export function wheelZoomFactor(pixels: number, pinch: boolean): number {
  return Math.exp(-pixels * (pinch ? 0.01 : 0.0015));
}
