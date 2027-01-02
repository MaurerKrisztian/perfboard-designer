import {InlineThreeSymbol} from "../../../parts/part-symbols";
import {rotateOffset} from "../../../parts/rotate-offset";
import {Rotation} from "../../../project-file/project-file";
import {Painter, Point} from "../../painter/painter";
import {drawArrow, LEAD_WIDTH, SYMBOL_WIDTH, SymbolPaint, zigzag} from "./symbol-style";

// A potentiometer's or a changeover switch's symbol across its three pins in a row, the middle one
// the wiper or the common contact: drawn into the body, on the side away from the pins the way the
// part's drawing has its body (its unturned "up"), the outer pins' leads running up to it.

// How far into the body the symbol sits from the pin row, in drawing px.
const POT_RISE = 28;
const SWITCH_RISE = 22;
const CONTACT_RADIUS = 3;

const lead = (color: string) => ({paint: color, width: LEAD_WIDTH, cap: "round" as const, join: "round" as const});

// False when the pins aren't three in a row with the middle one halfway (a part this can't draw).
export function drawInlineThree(painter: Painter, symbol: InlineThreeSymbol, pins: Point[], rotation: Rotation, paint: SymbolPaint): boolean {
  if (pins.length !== 3) return false;
  const [a, middle, b] = pins;
  const span = Math.hypot(b.x - a.x, b.y - a.y);
  if (span === 0 || Math.hypot(middle.x - (a.x + b.x) / 2, middle.y - (a.y + b.y) / 2) > 1) return false;
  // Drawn from pin 1 to pin 3 along +x with the body at -y; the other way round when that puts the
  // body at +y.
  const up = rotateOffset(0, -1, rotation);
  let angle = Math.atan2(b.y - a.y, b.x - a.x);
  const flipped = -Math.sin(angle) * up.x + Math.cos(angle) * up.y > 0;
  if (flipped) angle += Math.PI;
  // Pin numbers of the ends at -x and +x.
  const [left, right] = flipped ? [3, 1] : [1, 3];
  const half = span / 2;
  painter.group({translate: [middle.x, middle.y], rotate: angle}, () => {
    if (symbol === "potentiometer") drawPot(painter, half, paint, left, right);
    else drawSwitch(painter, half, paint, left, right);
  });
  return true;
}

// The resistor's body between the outer pins, the wiper's arrow coming up to it from the middle pin.
function drawPot(painter: Painter, half: number, paint: SymbolPaint, left: number, right: number) {
  const box = Math.min(40, Math.max(16, 2 * half - 20));
  painter.line([{x: -half, y: 0}, {x: -half, y: -POT_RISE}, {x: -box / 2, y: -POT_RISE}], lead(paint.lead(left)));
  painter.line([{x: half, y: 0}, {x: half, y: -POT_RISE}, {x: box / 2, y: -POT_RISE}], lead(paint.lead(right)));
  if (paint.usSymbols) {
    painter.line(zigzag(box, 8).map(p => ({x: p.x, y: p.y - POT_RISE})), {paint: paint.line, width: 2, cap: "round", join: "round"});
  } else painter.rect(-box / 2, -POT_RISE - 7, box, 14, {fill: paint.fill, stroke: {paint: paint.line, width: 2}}, 2);
  drawArrow(painter, {x: 0, y: 0}, {x: 0, y: -POT_RISE + 8}, paint.lead(2), LEAD_WIDTH, 6);
}

// The common contact's lever, resting on the contact of the pin at -x.
function drawSwitch(painter: Painter, half: number, paint: SymbolPaint, left: number, right: number) {
  const contact = Math.min(18, half - 6);
  const pivot = {x: 0, y: -SWITCH_RISE + 12};
  painter.line([{x: -half, y: 0}, {x: -half, y: -SWITCH_RISE}, {x: -contact - CONTACT_RADIUS, y: -SWITCH_RISE}], lead(paint.lead(left)));
  painter.line([{x: half, y: 0}, {x: half, y: -SWITCH_RISE}, {x: contact + CONTACT_RADIUS, y: -SWITCH_RISE}], lead(paint.lead(right)));
  painter.line([{x: 0, y: 0}, {x: 0, y: pivot.y + CONTACT_RADIUS}], lead(paint.lead(2)));
  const ring = {stroke: {paint: paint.line, width: 1.8}, fill: paint.fill};
  painter.circle(-contact, -SWITCH_RISE, CONTACT_RADIUS, ring);
  painter.circle(contact, -SWITCH_RISE, CONTACT_RADIUS, ring);
  painter.circle(pivot.x, pivot.y, CONTACT_RADIUS, ring);
  // From the pivot's edge to the left contact's.
  const dx = -contact - pivot.x, dy = -SWITCH_RISE - pivot.y, length = Math.hypot(dx, dy);
  const along = (d: number) => ({x: pivot.x + dx * d / length, y: pivot.y + dy * d / length});
  painter.line([along(CONTACT_RADIUS), along(length - CONTACT_RADIUS)], {paint: paint.line, width: SYMBOL_WIDTH, cap: "round"});
}
