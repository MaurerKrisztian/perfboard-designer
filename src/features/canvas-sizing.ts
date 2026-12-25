import {Canvas} from "../state/Canvas";

// Phone browsers refuse a bigger canvas (iOS Safari's limit is 16.7M pixels) or run out of memory
// near it, and a phone's 3x screen gets there at the default board's top zoom. Desktop browsers go
// blank past a limit too (268M pixels, or a side of 32,767 in Firefox), which several full
// breadboards or a very big board reach at the top zooms. Past these the board is drawn at a lower
// resolution and scaled up, a little soft.
const MAX_TOUCH_CANVAS_PIXELS = 12_000_000;
const MAX_CANVAS_PIXELS = 128_000_000;
const MAX_CANVAS_SIDE = 32_767;
const touchScreen = matchMedia('(pointer: coarse)');

export function applyCanvasResolution(zoom: number): void {
  if (!Canvas.isAttached) return;
  const dpr = window.devicePixelRatio || 1;
  const {drawingWidth, drawingHeight} = Canvas;
  const mostPixels = touchScreen.matches ? MAX_TOUCH_CANVAS_PIXELS : MAX_CANVAS_PIXELS;
  const effectiveScale = Math.min(dpr * zoom,
    Math.sqrt(mostPixels / (drawingWidth * drawingHeight)), MAX_CANVAS_SIDE / Math.max(drawingWidth, drawingHeight));
  const targetW = Math.round(drawingWidth * effectiveScale);
  const targetH = Math.round(drawingHeight * effectiveScale);
  const shownScale = effectiveScale < dpr * zoom ? zoom * dpr / effectiveScale : 1;

  Canvas.c.width = targetW;
  Canvas.c.height = targetH;
  // Size the element to a whole number of device pixels, so the browser shows the backing store
  // 1:1 instead of resampling it (which blurs it whenever zoom x dpr is fractional, e.g. 63%).
  Canvas.c.style.width = `${targetW * shownScale / dpr}px`;
  Canvas.c.style.height = `${targetH * shownScale / dpr}px`;
  const scaleX = targetW / drawingWidth, scaleY = targetH / drawingHeight;
  Canvas.ctx.setTransform(scaleX, 0, 0, scaleY, Canvas.margin.left * scaleX, Canvas.margin.top * scaleY);
}
