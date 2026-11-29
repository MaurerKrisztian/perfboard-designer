import {Font, Painter, Point} from "../../painter/painter";
import {Rect} from "../advanced-geometry";
import {BOX_TEXT, SymbolPaint} from "./symbol-style";

// A part without a symbol, as a schematic draws a chip or a module: its body's outline as a box,
// its name inside along the box's longer side. And the dashed outline round a part drawn as a
// symbol, which shows how much of the board it takes.

const NAME_FONT: Font = {family: "sans", size: 13, weight: 700};
// A big box's name is printed bigger, up to this.
const MAX_NAME_SIZE = 26;
// How close a name may come to a pin's centre: clear of its net's dot.
const PIN_CLEAR = 10;
const SELECTED_TEXT = "#e0f2fe";
const FOOTPRINT_EDGE = "#4a5e55";

// Its outline polygon, or the box when it has none.
export function drawBox(painter: Painter, outline: Point[], rect: Rect, paint: SymbolPaint, corner = 2) {
  const style = {fill: paint.fill, stroke: {paint: paint.edge, width: 2, join: "round" as const}};
  if (outline.length >= 3) painter.polygon(outline, style);
  else painter.rect(rect.x, rect.y, rect.w, rect.h, style, corner);
}

export function drawFootprint(painter: Painter, outline: Point[], rect: Rect, paint: SymbolPaint, selected: boolean) {
  const stroke = {paint: selected ? paint.edge : FOOTPRINT_EDGE, width: 1.5, dash: [6, 5], join: "round" as const};
  if (outline.length >= 3) painter.polygon(outline, {stroke});
  else painter.rect(rect.x, rect.y, rect.w, rect.h, {stroke}, 2);
}

// `name` along the longer side of `rect` (bottom to top when it's the taller), as big as the box
// allows: on `at`, or moved across the box to the nearest spot clear of its `pins`, whose nets' dots
// would hide it, and smaller if that's what it takes. Left out when nowhere in the box is clear.
export function drawBoxName(painter: Painter, name: string, rect: Rect, at: Point, selected: boolean, pins: Point[] = []) {
  if (!name) return;
  const tall = rect.h > rect.w * 1.3;
  const long = tall ? rect.h : rect.w, across = tall ? rect.w : rect.h;
  const big = Math.round(Math.max(NAME_FONT.size, Math.min(MAX_NAME_SIZE, across * 0.28)));
  for (const size of big > NAME_FONT.size ? [big, NAME_FONT.size] : [NAME_FONT.size]) {
    const font = {...NAME_FONT, size};
    const halfLong = Math.min(painter.measureText(name, font), long - 12) / 2 + 2;
    const halfAcross = size * 0.6 + 2;
    if (halfLong < 10) return;
    const [halfW, halfH] = tall ? [halfAcross, halfLong] : [halfLong, halfAcross];
    const step = size * 0.6;
    for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) {
      const spot = tall ? {x: at.x + k * step, y: at.y} : {x: at.x, y: at.y + k * step};
      const inside = spot.x - halfW >= rect.x && spot.x + halfW <= rect.x + rect.w && spot.y - halfH >= rect.y && spot.y + halfH <= rect.y + rect.h;
      const clear = pins.every(p => Math.abs(p.x - spot.x) >= halfW + PIN_CLEAR || Math.abs(p.y - spot.y) >= halfH + PIN_CLEAR);
      if (!inside || !clear) continue;
      painter.group({translate: [spot.x, spot.y], ...(tall ? {rotate: -Math.PI / 2} : {})}, () => {
        painter.text(name, 0, 0, {font, color: selected ? SELECTED_TEXT : BOX_TEXT, align: "center", baseline: "middle", maxWidth: 2 * halfLong - 4});
      });
      return;
    }
  }
}
