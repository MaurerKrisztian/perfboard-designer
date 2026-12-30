import {isWheelPan, wheelZoomFactor, wheelZoomPixels} from "./wheel-zoom";
import type {IDot} from "../interfaces/dot.interface";
import {Canvas} from "../state/Canvas";
import {ViewState} from "../state/ViewState";
import {applyCanvasResolution} from "./canvas-sizing";
import {onBoardMarginChange, redrawCanvas} from "./draw-canvas";
import {notifyEditorChanged} from "./editor-events";
import {navigationOverride} from "./board-navigation";

// How big the board is shown (ViewState.zoom, 1 = 100%), and the zoom controls: the buttons,
// Fit, the mouse wheel and pinches (board-touch.ts) all come here. Zooming changes the canvas's
// resolution as well as its size, so the board stays sharp (canvas-sizing.ts). While the 3D board
// shows, the buttons, keys and Fit move its camera instead (board-navigation.ts).

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 3.0;
const STEP = 0.15;

export function clampZoom(zoom: number): number {
  // A full breadboard is wider than a phone at 20%. Pinching out can always
  // reach the fitted size, even if it is below the normal manual zoom limit.
  const minimum = zoom < MIN_ZOOM ? Math.min(MIN_ZOOM, fitZoom() ?? MIN_ZOOM) : MIN_ZOOM;
  return Math.min(MAX_ZOOM, Math.max(minimum, zoom));
}

export function setZoom(zoom: number) {
  ViewState.zoom = clampZoom(zoom);
  applyCanvasResolution(ViewState.zoom);
  redrawCanvas();
}

// Zooms while keeping the content point under (anchorClientX, anchorClientY) fixed on screen,
// so zoom expands around that point instead of always growing toward the container's bottom-right.
// It's the user's own zoom (the wheel, the buttons, a pinch), so the board is no longer kept fitted:
// the Fit button fits again, and a part growing the canvas doesn't pull the view back out.
export function applyZoomAnchored(zoom: number, anchorClientX: number, anchorClientY: number) {
  ViewState.fitMode = false;
  const beforeRect = Canvas.c.getBoundingClientRect();
  const fracX = beforeRect.width > 0 ? (anchorClientX - beforeRect.left) / beforeRect.width : 0.5;
  const fracY = beforeRect.height > 0 ? (anchorClientY - beforeRect.top) / beforeRect.height : 0.5;

  setZoom(zoom);

  const afterRect = Canvas.c.getBoundingClientRect();
  Canvas.viewport.scrollLeft += afterRect.left + fracX * afterRect.width - anchorClientX;
  Canvas.viewport.scrollTop += afterRect.top + fracY * afterRect.height - anchorClientY;
}

// From a fitted overview to a working view centred on the selected contact.
export function zoomToHole(dot: IDot) {
  resetZoom();
  const viewport = Canvas.viewport;
  const frame = viewport.getBoundingClientRect();
  const canvas = Canvas.c.getBoundingClientRect();
  viewport.scrollLeft += canvas.left + (Canvas.margin.left + Canvas.mirrorX(dot.x)) * canvas.width / Canvas.drawingWidth - frame.left - frame.width / 2;
  viewport.scrollTop += canvas.top + (Canvas.margin.top + dot.y) * canvas.height / Canvas.drawingHeight - frame.top - frame.height / 2;
}

// Zooms in or out by a step, about the middle of the board's viewport.
function zoomBy(step: number) {
  const rect = Canvas.viewport.getBoundingClientRect();
  applyZoomAnchored(ViewState.zoom + step, rect.left + rect.width / 2, rect.top + rect.height / 2);
}

export function zoomIn() {
  const view = navigationOverride();
  if (view?.zoomStep) view.zoomStep(1);
  else zoomBy(STEP);
}

export function zoomOut() {
  const view = navigationOverride();
  if (view?.zoomStep) view.zoomStep(-1);
  else zoomBy(-STEP);
}

// The Fit button and the 0 key: the whole board on screen, the flat board's way (Fit, or back to
// 100% when it already fits) or the 3D board's (the camera back on all of it).
export function fitBoard(force?: boolean) {
  const view = navigationOverride();
  if (view?.showWhole) view.showWhole();
  else fitToScreen(force);
}

// Back to 100%, the Fit button with it.
export function resetZoom() {
  ViewState.fitMode = false;
  setZoom(1.0);
}

// Fits the flat board: zooms to show the whole board, or back to 100% when it already did. `force`
// always fits (after the layout around the board changed).
export function fitToScreen(force?: boolean) {
  if (!force && ViewState.fitMode) {
    resetZoom();
    return;
  }
  const fitScale = fitZoom();
  if (fitScale === undefined) return;
  Canvas.viewport.classList.remove("wheel-pan");
  ViewState.fitMode = true;
  setZoom(fitScale);
}

// The zoom at which the whole board fits in its viewport.
function fitZoom(): number | undefined {
  if (!Canvas.isAttached) return undefined;
  const viewport = Canvas.viewport;
  // Inside the viewport's padding (the phone layout's leaves room for the buttons over the board).
  const style = getComputedStyle(viewport);
  const availableWidth = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 4;
  const availableHeight = viewport.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - 4;
  if (availableWidth <= 0 || availableHeight <= 0) return undefined;
  return Math.min(availableWidth / Canvas.drawingWidth, availableHeight / Canvas.drawingHeight) * 0.95;
}

// Does something that leaves the board more or less room on the page (a panel opened or dragged wider).
// Once that has settled the board is fitted again if it was, or if all of it showed and no longer would.
export function keepBoardInView(change: () => void) {
  const shows = (room: number | undefined) => room !== undefined && ViewState.zoom * 0.95 <= room;
  const whole = shows(fitZoom());
  change();
  setTimeout(() => {
    if (ViewState.fitMode || (whole && !shows(fitZoom()))) fitToScreen(true);
  }, 80);
}

// With Fit on, the board stays fitted when a part reaches past its edge and the canvas grows.
export function keepFitAsMarginChanges() {
  onBoardMarginChange(() => {
    if (ViewState.fitMode) fitToScreen(true);
  });
}

// Mouse wheel zoom, anchored to the cursor so the point under it stays put, and coalesced to at
// most one resize and redraw per frame. Returns a function that detaches it again.
export function attachWheelZoom(stage: HTMLElement): () => void {
  let pending: {zoom: number; x: number; y: number} | undefined;
  const onWheel = (e: WheelEvent) => {
    if (!ViewState.board3d && isWheelPan(e) && Canvas.isAttached &&
        (e.target === Canvas.c || e.target === Canvas.viewport || e.target === Canvas.c.parentElement)) {
      // Give a fitted board room to scroll without moving it as the margins appear.
      const viewport = Canvas.viewport;
      if (!viewport.classList.contains("wheel-pan")) {
        const before = Canvas.c.getBoundingClientRect();
        viewport.classList.add("wheel-pan");
        const after = Canvas.c.getBoundingClientRect();
        viewport.scrollLeft += after.left - before.left;
        viewport.scrollTop += after.top - before.top;
        ViewState.fitMode = false;
        notifyEditorChanged();
      }
      return;
    }
    // Firefox binds even vertical Alt-wheel to history. Catch it over the padding
    // and floating controls too, but leave ordinary scrolling there alone.
    if (e.target !== Canvas.c && !e.altKey) return;
    if (ViewState.board3d) {
      // The 3D canvas handles its own zoom after capture.
      e.preventDefault();
      return;
    }
    const pixels = wheelZoomPixels(e);
    if (!pixels) return;
    const base = pending?.zoom ?? ViewState.zoom;
    const first = !pending;
    pending = {zoom: base * wheelZoomFactor(pixels, e.ctrlKey), x: e.clientX, y: e.clientY};
    if (!first) return;
    requestAnimationFrame(() => {
      if (!pending) return;
      applyZoomAnchored(pending.zoom, pending.x, pending.y);
      pending = undefined;
    });
  };
  stage.addEventListener("wheel", onWheel, {capture: true, passive: false});
  return () => {
    stage.removeEventListener("wheel", onWheel, {capture: true});
    pending = undefined;
  };
}

// Moving the window to a screen of another pixel density redraws the board at that density.
export function watchDevicePixelRatio() {
  const mql = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
  mql.addEventListener('change', () => {
    applyCanvasResolution(ViewState.zoom);
    redrawCanvas();
    watchDevicePixelRatio();
  }, {once: true});
}
