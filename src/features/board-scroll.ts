import {Canvas} from "../state/Canvas";
import {ViewState} from "../state/ViewState";
import {applyZoomAnchored, clampZoom} from "./zoom";
import type {BoardNavigation, ScreenPoint} from "./board-navigation";

// The flat board's view moving (board-navigation.ts): a drag scrolls the viewport the board sits
// in, and two fingers scale the canvas as a picture while they move, zooming for real when they
// lift, since redrawing a big board takes a phone too long to keep up.

let pan: {startX: number; startY: number; scrollLeft: number; scrollTop: number} | undefined;

// Where the fingers started (distance, midpoint, the board's corner) and the scale shown now.
let pinch: {distance: number; zoom: number; startX: number; startY: number; left: number; top: number; scale: number; midX: number; midY: number} | undefined;

const apart = (a: ScreenPoint, b: ScreenPoint) => ({distance: Math.hypot(a.x - b.x, a.y - b.y), midX: (a.x + b.x) / 2, midY: (a.y + b.y) / 2});

export const scrollNavigation: BoardNavigation = {
  startDrag(clientX, clientY) {
    pan = {startX: clientX, startY: clientY, scrollLeft: Canvas.viewport.scrollLeft, scrollTop: Canvas.viewport.scrollTop};
    Canvas.c.style.cursor = 'grabbing';
  },

  dragTo(clientX, clientY) {
    if (!pan) return;
    Canvas.viewport.scrollLeft = pan.scrollLeft - (clientX - pan.startX);
    Canvas.viewport.scrollTop = pan.scrollTop - (clientY - pan.startY);
  },

  endDrag() {
    if (!pan) return;
    pan = undefined;
    Canvas.c.style.cursor = ViewState.spacePanHeld ? 'grab' : 'crosshair';
  },

  get dragging() {
    return !!pan;
  },

  startPinch(a, b) {
    const {distance, midX, midY} = apart(a, b);
    const {left, top} = Canvas.c.getBoundingClientRect();
    pinch = {distance, zoom: ViewState.zoom, startX: midX, startY: midY, left, top, scale: 1, midX, midY};
    Canvas.c.style.transformOrigin = '0 0';
  },

  pinchTo(a, b) {
    if (!pinch) return;
    const {distance, midX, midY} = apart(a, b);
    if (pinch.distance > 0) pinch.scale = clampZoom(pinch.zoom * distance / pinch.distance) / pinch.zoom;
    pinch.midX = midX;
    pinch.midY = midY;
    // The board point first between the fingers follows their midpoint.
    const tx = midX - pinch.left - (pinch.startX - pinch.left) * pinch.scale;
    const ty = midY - pinch.top - (pinch.startY - pinch.top) * pinch.scale;
    Canvas.c.style.transform = `translate(${tx}px, ${ty}px) scale(${pinch.scale})`;
  },

  // Zooms for real so the point that was between the fingers is between them again.
  endPinch() {
    if (!pinch) return;
    const done = pinch;
    pinch = undefined;
    Canvas.c.style.transform = '';
    if (done.scale === 1 && done.midX === done.startX && done.midY === done.startY) return;
    applyZoomAnchored(done.zoom * done.scale, done.startX, done.startY);
    Canvas.viewport.scrollLeft -= done.midX - done.startX;
    Canvas.viewport.scrollTop -= done.midY - done.startY;
  },
};
