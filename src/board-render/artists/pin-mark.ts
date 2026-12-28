import {Font, Painter} from "../painter/painter";
import {SELECTION_COLOR} from "../palette";

// The mark on a pin a part's body would hide, drawn over every part: a blue ring with the pin's
// dot in it (pin 1's blue). Fixed-pin parts mark every pin; a two-lead part only the leads its
// body covers.

export const PIN_MARKER_RADIUS = 3;
export const PIN1_MARKER_RADIUS = 4;
export const PIN_COLOR = "#cbd5e1";
export const PIN1_COLOR = "#38bdf8";
// The ring, inside the pad around the pin, and the dark edge that keeps it readable on any body.
const PIN_RING_RADIUS = 6.2;
const PIN_RING_EDGE = "rgba(4,12,24,0.45)";

export function drawPinMark(painter: Painter, x: number, y: number, first = false) {
  painter.circle(x, y, PIN_RING_RADIUS, {stroke: {paint: PIN_RING_EDGE, width: 3.6}});
  painter.circle(x, y, PIN_RING_RADIUS, {stroke: {paint: SELECTION_COLOR, width: 1.7}});
  painter.circle(x, y, first ? PIN_MARKER_RADIUS : PIN_MARKER_RADIUS - 0.5, {fill: first ? PIN1_COLOR : PIN_COLOR});
}

// Its name's half height and room either side of it, and how wide a character is of its size.
const NAME_HALF_HEIGHT = 7, NAME_PADDING = 3.6, MONO_CHAR_WIDTH = 0.6;
const NAME_GROUND = "rgba(8,16,28,0.86)";
const NAME_COLOR = "#f1f5f9";

/** The mark of a pin whose name goes on the pin itself: a tag as round as the ring, the name in it. */
export function drawNamedPinMark(painter: Painter, x: number, y: number, name: string, font: Font, first = false) {
  const half = Math.max(NAME_HALF_HEIGHT, name.length * font.size * MONO_CHAR_WIDTH / 2 + (name.length > 1 ? NAME_PADDING : 0));
  const tag = {fill: NAME_GROUND, stroke: {paint: SELECTION_COLOR, width: 1.6}};
  painter.rect(x - half, y - NAME_HALF_HEIGHT, half * 2, NAME_HALF_HEIGHT * 2, tag, NAME_HALF_HEIGHT);
  painter.text(name, x, y, {font, color: first ? PIN1_COLOR : NAME_COLOR, align: "center", baseline: "middle"});
}
