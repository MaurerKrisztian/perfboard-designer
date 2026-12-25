import {Painter} from "./painter/painter";
import {LABEL_PLATE} from "./palette";

// The dark plate behind a name printed over the bare board, whose bright pads would show through the
// letters. See-through enough that a wire running under it can still be followed.

/** How much further than its text a plate reaches on either side, in drawing px. */
export const PLATE_PADDING = 3;

/** Behind a text `width` wide in a font of `size`, centred on (x, y). */
export function drawLabelPlate(painter: Painter, x: number, y: number, width: number, size: number) {
  const w = width + PLATE_PADDING * 2, h = size + 3;
  painter.rect(x - w / 2, y - h / 2, w, h, {fill: LABEL_PLATE}, 4);
}
