import {Painter} from "../painter/painter";
import {SELECTION_COLOR} from "../palette";

// The mark on a pin a part's body would hide, drawn over every part: a blue ring with the pin's
// dot in it (pin 1's blue). Fixed-pin parts mark every pin; a two-lead part only the leads its
// body covers.

export const PIN_MARKER_RADIUS = 3;
export const PIN1_MARKER_RADIUS = 4;
export const PIN_COLOR = "#cbd5e1";
export const PIN1_COLOR = "#38bdf8";
// The ring, inside the pad around the pin.
const PIN_RING_RADIUS = 7;

export function drawPinMark(painter: Painter, x: number, y: number, first = false) {
  painter.circle(x, y, PIN_RING_RADIUS, {stroke: {paint: SELECTION_COLOR, width: 2}});
  painter.circle(x, y, PIN_MARKER_RADIUS, {fill: first ? PIN1_COLOR : PIN_COLOR});
}
