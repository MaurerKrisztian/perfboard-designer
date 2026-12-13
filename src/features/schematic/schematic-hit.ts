import {labelBox, SheetBox, symbolBox, textBox} from "../../board-render";
import {pointKey, samePoint, SavedSchematic, SchematicPoint, SchematicSymbol, SchematicWire} from "../../project-file/schematic/schematic-file";
import {SchematicItem} from "../../project-file/schematic/schematic-edit";
import {onWireInside} from "../../project-file/schematic/schematic-nets";
import {PinDirection, symbolPins, SymbolPin} from "../../project-file/schematic/schematic-symbols";

// What's where on the schematic, in grid steps (not rounded): what a click lands on, the pin end a
// wire starts from, what a box encloses, and what a wire's end would join.

export const inBox = (box: SheetBox, x: number, y: number, pad = 0) =>
  x >= box.x - pad && x <= box.x + box.w + pad && y >= box.y - pad && y <= box.y + box.h + pad;

// How far a point is from a wire.
function distanceToWire(x: number, y: number, {from, to}: SchematicWire): number {
  const [ax, ay] = from;
  const [bx, by] = to;
  const length = (bx - ax) ** 2 + (by - ay) ** 2;
  const t = length ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length)) : 0;
  return Math.hypot(x - (ax + t * (bx - ax)), y - (ay + t * (by - ay)));
}

// A pin's end within `reach` of the point, the nearest.
export function pinEndAt(schematic: SavedSchematic, x: number, y: number, reach: number): {symbol: SchematicSymbol; pin: SymbolPin} | undefined {
  let best: {symbol: SchematicSymbol; pin: SymbolPin; distance: number} | undefined;
  for (const symbol of schematic.symbols) {
    for (const pin of symbolPins(symbol)) {
      const distance = Math.hypot(pin.at[0] - x, pin.at[1] - y);
      if (distance <= reach && (!best || distance < best.distance)) best = {symbol, pin, distance};
    }
  }
  return best && {symbol: best.symbol, pin: best.pin};
}

// Prefer an actual contact (including a wire end or a label) over the grid.
// Limit the attraction at low zoom so the grid immediately beside a pin stays usable.
export function contactAt(schematic: SavedSchematic, x: number, y: number, reach: number): SchematicPoint | undefined {
  let best: SchematicPoint | undefined;
  let distance = Math.min(reach, 0.8);
  const consider = (at: SchematicPoint) => {
    const d = Math.hypot(at[0] - x, at[1] - y);
    if (d <= distance) {
      best = at;
      distance = d;
    }
  };
  for (const symbol of schematic.symbols) for (const pin of symbolPins(symbol)) consider(pin.at);
  for (const label of schematic.labels) consider(label.at);
  for (const wire of schematic.wires) {
    consider(wire.from);
    consider(wire.to);
  }
  if (best) return best;
  for (const wire of schematic.wires) {
    const horizontal = wire.from[1] === wire.to[1];
    const at: SchematicPoint = horizontal ? [Math.round(x), wire.from[1]] : [wire.from[0], Math.round(y)];
    if (onWireInside(at, wire)) consider(at);
  }
  return best;
}

export function wireEndAt(wire: SchematicWire, x: number, y: number, reach: number) {
  const distance = ([a, b]: SchematicPoint) => Math.hypot(x - a, y - b);
  const from = distance(wire.from), to = distance(wire.to);
  if (Math.min(from, to) <= Math.min(reach, 0.8)) return from <= to ? "from" : "to";
}

// The topmost thing under the point: words, marks, labels, then symbols (by their bodies), then
// wires; `reach` is how near counts (a few screen pixels, in grid steps).
export function itemAt(schematic: SavedSchematic, x: number, y: number, reach: number): SchematicItem | undefined {
  for (let i = schematic.texts.length - 1; i >= 0; i--) {
    if (inBox(textBox(schematic.texts[i]), x, y, reach / 2)) return {kind: "text", index: i};
  }
  for (let i = schematic.noConnects.length - 1; i >= 0; i--) {
    const [mx, my] = schematic.noConnects[i];
    if (Math.abs(mx - x) <= 0.45 && Math.abs(my - y) <= 0.45) return {kind: "no-connect", index: i};
  }
  for (let i = schematic.labels.length - 1; i >= 0; i--) {
    if (inBox(labelBox(schematic.labels[i]), x, y, reach / 3)) return {kind: "label", index: i};
  }
  // A wire right under the point beats the box of a symbol it runs past.
  let nearestWire: {index: number; distance: number} | undefined;
  schematic.wires.forEach((wire, index) => {
    const distance = distanceToWire(x, y, wire);
    if (distance <= reach && (!nearestWire || distance < nearestWire.distance)) nearestWire = {index, distance};
  });
  if (nearestWire && nearestWire.distance <= reach / 2) return {kind: "wire", index: nearestWire.index};
  for (let i = schematic.symbols.length - 1; i >= 0; i--) {
    const symbol = schematic.symbols[i];
    if (inBox(symbolBox(symbol, false), x, y, 0.15)) return {kind: "symbol", id: symbol.id};
  }
  for (let i = schematic.symbols.length - 1; i >= 0; i--) {
    const symbol = schematic.symbols[i];
    if (inBox(symbolBox(symbol), x, y)) return {kind: "symbol", id: symbol.id};
  }
  return nearestWire ? {kind: "wire", index: nearestWire.index} : undefined;
}

const overlaps = (a: SheetBox, b: SheetBox) => a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;

function wireCrossesBox(box: SheetBox, {from, to}: SchematicWire): boolean {
  if (inBox(box, from[0], from[1]) || inBox(box, to[0], to[1])) return true;
  // A straight wire across or down (as the editor draws them) running through the box.
  if (from[1] === to[1]) return from[1] >= box.y && from[1] <= box.y + box.h && Math.min(from[0], to[0]) <= box.x + box.w && Math.max(from[0], to[0]) >= box.x;
  if (from[0] === to[0]) return from[0] >= box.x && from[0] <= box.x + box.w && Math.min(from[1], to[1]) <= box.y + box.h && Math.max(from[1], to[1]) >= box.y;
  return false;
}

// Everything a box touches.
export function itemsInBox(schematic: SavedSchematic, box: SheetBox): SchematicItem[] {
  return [
    ...schematic.symbols.filter(symbol => overlaps(box, symbolBox(symbol, false))).map(symbol => ({kind: "symbol" as const, id: symbol.id})),
    ...schematic.wires.flatMap((wire, index) => wireCrossesBox(box, wire) ? [{kind: "wire" as const, index}] : []),
    ...schematic.labels.flatMap((label, index) => overlaps(box, labelBox(label)) ? [{kind: "label" as const, index}] : []),
    ...schematic.noConnects.flatMap((mark, index) => inBox(box, mark[0], mark[1]) ? [{kind: "no-connect" as const, index}] : []),
    ...schematic.texts.flatMap((text, index) => overlaps(box, textBox(text)) ? [{kind: "text" as const, index}] : []),
  ];
}

// Whether a wire ending at `point` would join something there: a pin's end, a wire's end or one
// running through it, or a label.
export function joinsAt(schematic: SavedSchematic, point: SchematicPoint): boolean {
  const key = pointKey(point);
  return schematic.symbols.some(symbol => symbolPins(symbol).some(pin => pointKey(pin.at) === key))
    || schematic.wires.some(wire => samePoint(wire.from, point) || samePoint(wire.to, point) || onWireInside(point, wire))
    || schematic.labels.some(label => samePoint(label.at, point));
}

// Which way a label at `point` would point, away from what it joins there: a pin's end out the way
// the pin points, a wire's end on along the wire. Undefined where nothing ends.
export function directionAwayAt(schematic: SavedSchematic, point: SchematicPoint): PinDirection | undefined {
  for (const symbol of schematic.symbols) {
    for (const pin of symbolPins(symbol)) if (samePoint(pin.at, point)) return pin.dir;
  }
  for (const wire of schematic.wires) {
    const [end, other] = samePoint(wire.to, point) ? [wire.to, wire.from] : samePoint(wire.from, point) ? [wire.from, wire.to] : [];
    if (!end || !other) continue;
    if (end[0] > other[0]) return "right";
    if (end[0] < other[0]) return "left";
    if (end[1] > other[1]) return "down";
    if (end[1] < other[1]) return "up";
  }
  return undefined;
}
