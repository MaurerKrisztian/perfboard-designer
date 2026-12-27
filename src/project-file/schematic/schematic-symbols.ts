import type {Rotation} from "../project-file";
import type {RequiredPart} from "../requirements";
import {SchematicLabelKind, SchematicPoint, SchematicSymbol, SymbolVariant} from "./schematic-file";
import {getComponentDefinition, ledColorLabel, ledPaint} from "../../parts/component-definitions";
import {plannedCatalogDefinitionFor, plannedDefinitionFor} from "../../parts/custom-parts";
import {advancedPinOffsets} from "../../parts/part-geometry";
import {isInlineThree, symbolReversed, TwoTerminalSymbol} from "../../parts/part-symbols";
import {requiredPartPins} from "../part-plans";

// Where a schematic symbol's pins end and what its body is, in sheet grid units round its origin,
// before it's mirrored and turned (toSheet() does that): worked out once here, so the drawing
// (src/board-render/schematic/), the connections (schematic-nets.ts), the editor's clicks and the
// MCP server all agree. Every pin ends on a whole grid point, where wires join it.
//
// A part is drawn as a schematic draws it: a two-lead part as its symbol between two pins
// (part-symbols.ts, its anode or + on the left), a pot, a changeover switch, a transistor, a
// four-legged push button and a regulator each as their own, and anything else as a box with its
// pins' numbers and names: a chip's as the chip has them (pin 1 top left, down the left side and
// back up the right, as seen from above), a connector's down one side, and a part with two rows
// of pins one row each side.

export type PinDirection = "left" | "right" | "up" | "down";

export interface SymbolPin {
  pin: number;
  // Its name, when it has one: a chip's VCC, a transistor's B.
  name?: string;
  // Its end, where wires join it.
  at: SchematicPoint;
  // Which way it points out of the body, the way a wire leaves it.
  dir: PinDirection;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type SymbolBody =
  // A two-terminal symbol between its pins at (-2, 0) and (2, 0); a labelled box for a part without one.
  | {kind: "two-terminal"; symbol?: TwoTerminalSymbol; label?: string; tint?: string}
  // Pins 1 and 3 the track's ends, at (-2, 0) and (2, 0); the wiper at (0, 2).
  | {kind: "pot"}
  // The common contact at (-2, 0), the throws at (2, -1) and (2, 1).
  | {kind: "spdt"}
  // The base or gate at (-2, 0), the collector or drain at (1, -2), the emitter or source at (1, 2).
  | {kind: "bjt"; pnp: boolean}
  | {kind: "mosfet"; pmos: boolean}
  // Two pins each side, each side's two joined inside: pins 1 and 2 on the left, 4 and 3 on the right.
  | {kind: "push4"}
  // A box: its input on the left, its output on the right, ground or adjust underneath.
  | {kind: "regulator"; box: Box}
  | {kind: "box"; box: Box};

export interface SymbolShape {
  pins: SymbolPin[];
  body: SymbolBody;
  // Everything it draws but its texts, round its origin: what a click on it finds.
  bounds: Box;
  // What it says beside its ref: its value, an LED's colour, a chip's name.
  title?: string;
}

const DIRECTIONS: Record<PinDirection, SchematicPoint> = {left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1]};

// About how many grid units a character of a pin's name takes, for a box wide enough for them.
const CHAR_UNITS = 0.33;

export function pinVector(dir: PinDirection): SchematicPoint {
  return DIRECTIONS[dir];
}

// A label's rotation pointing the way `dir` goes, out from the pin it's on: a net label's text
// runs that way, a supply port (up unturned) and a ground symbol (down unturned) point that way.
const LABEL_ROTATIONS: Record<SchematicLabelKind, Record<PinDirection, Rotation>> = {
  net: {right: 0, down: 90, left: 180, up: 270},
  power: {up: 0, right: 90, down: 180, left: 270},
  ground: {down: 0, left: 90, up: 180, right: 270},
};

export function labelRotationFor(kind: SchematicLabelKind, dir: PinDirection): Rotation {
  return LABEL_ROTATIONS[kind][dir];
}

// The way a label points, the other way round from labelRotationFor().
export function labelDirection(kind: SchematicLabelKind, rotation: Rotation): PinDirection {
  const entry = Object.entries(LABEL_ROTATIONS[kind]).find(([, r]) => r === rotation);
  return (entry?.[0] ?? "right") as PinDirection;
}

// A point round a symbol's origin, on the sheet: mirrored left to right first, then turned.
export function toSheet(symbol: Pick<SchematicSymbol, "at" | "rotation" | "mirror">, [x, y]: SchematicPoint): SchematicPoint {
  const [dx, dy] = turn(symbol.mirror ? -x : x, y, symbol.rotation);
  return [symbol.at[0] + dx, symbol.at[1] + dy];
}

// The same for a point with fractions (a body's corner), for drawing.
export function toSheetPoint(symbol: Pick<SchematicSymbol, "at" | "rotation" | "mirror">, x: number, y: number): {x: number; y: number} {
  const [dx, dy] = turn(symbol.mirror ? -x : x, y, symbol.rotation);
  return {x: symbol.at[0] + dx, y: symbol.at[1] + dy};
}

function turn(x: number, y: number, rotation: Rotation): SchematicPoint {
  // Clockwise on a sheet whose y runs down. (0 + 0 keeps -0 out of points.)
  switch (rotation) {
    case 90: return [-y + 0, x + 0];
    case 180: return [-x + 0, -y + 0];
    case 270: return [y + 0, -x + 0];
    default: return [x, y];
  }
}

export function sheetDirection(symbol: Pick<SchematicSymbol, "rotation" | "mirror">, dir: PinDirection): PinDirection {
  const [x, y] = DIRECTIONS[dir];
  const [dx, dy] = turn(symbol.mirror ? -x : x, y, symbol.rotation);
  return dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
}

const shapes = new WeakMap<RequiredPart, Map<string, SymbolShape>>();

// A symbol's shape: worked out once per part (parts are replaced, never changed, when edited).
export function symbolShape(symbol: Pick<SchematicSymbol, "part" | "variant">): SymbolShape {
  let byVariant = shapes.get(symbol.part);
  if (!byVariant) shapes.set(symbol.part, byVariant = new Map());
  const key = symbol.variant ?? "";
  let shape = byVariant.get(key);
  if (!shape) byVariant.set(key, shape = makeShape(symbol.part, symbol.variant));
  return shape;
}

// Its pins on the sheet, with the way each points there.
export function symbolPins(symbol: SchematicSymbol): SymbolPin[] {
  return symbolShape(symbol).pins.map(pin => ({...pin, at: toSheet(symbol, pin.at), dir: sheetDirection(symbol, pin.dir)}));
}

// Its bounds on the sheet.
export function symbolBounds(symbol: SchematicSymbol): Box {
  const {bounds} = symbolShape(symbol);
  const corners = [
    toSheetPoint(symbol, bounds.x, bounds.y), toSheetPoint(symbol, bounds.x + bounds.w, bounds.y + bounds.h),
  ];
  const x = Math.min(corners[0].x, corners[1].x), y = Math.min(corners[0].y, corners[1].y);
  return {x, y, w: Math.abs(corners[1].x - corners[0].x), h: Math.abs(corners[1].y - corners[0].y)};
}

// What a part says beside its ref: its value (an LED's colour by name), else a chip's or a
// module's short name.
export function symbolTitle(part: RequiredPart): string | undefined {
  if (part.kind === "standard-component") {
    if (getComponentDefinition(part.definitionId)?.led) return part.color ? `${ledColorLabel(part.color)} LED` : part.value;
    return part.value;
  }
  if (part.kind === "ic") return part.name;
  if (part.value) return part.value;
  if (part.custom) return part.custom.name;
  const def = plannedCatalogDefinitionFor(part);
  if (def?.gridSizable) return `${def.name} ${part.rows ?? 1}×${part.cols ?? 1}`;
  // A short name that's only its ref's letters (a transistor's Q) says nothing more.
  return def?.fallbackLabel !== def?.refPrefix ? def?.fallbackLabel : undefined;
}

const upper = (name: string | undefined) => (name ?? "").trim().toUpperCase();

function makeShape(part: RequiredPart, variant: SymbolVariant | undefined): SymbolShape {
  const pins = requiredPartPins(part);
  const title = symbolTitle(part);
  if (part.kind === "standard-component") {
    const def = getComponentDefinition(part.definitionId);
    const symbol = def?.symbol;
    const tint = def?.led && part.color ? ledPaint(part.color) : undefined;
    return twoTerminal(pins, symbol, title, symbol ? undefined : def?.fallbackLabel, tint);
  }
  if (part.kind === "ic") {
    const height = part.heightPin;
    const left = pins.slice(0, height).map(pin => pin.pin);
    const right = pins.slice(height).map(pin => pin.pin).reverse();
    return boxShape(pins, left, right, title);
  }
  const def = plannedCatalogDefinitionFor(part);
  const named = plannedDefinitionFor(part);
  if (!def || !named) return boxShape(pins, pins.map(pin => pin.pin), [], title);
  const catalogNames = (def.pinLabels ?? []).map(upper);
  const has = (...names: string[]) => names.every(name => catalogNames.includes(name));
  if (def.symbol && !isInlineThree(def.symbol) && pins.length === 2) return twoTerminal(pins, def.symbol, title);
  if (def.symbol === "potentiometer" && pins.length === 3) return potShape(pins, title);
  if (def.symbol === "switch-spdt" && pins.length === 3) return spdtShape(pins, title);
  if (pins.length === 3 && (def.id === "transistor" || has("B", "C", "E"))) return transistorShape(pins, "bjt", variant === "pnp", title);
  if (pins.length === 3 && (def.id === "mosfet" || has("G", "D", "S"))) return transistorShape(pins, "mosfet", variant === "pmos", title);
  if (pins.length === 3 && has("IN", "OUT") && (has("GND") || has("ADJ"))) return regulatorShape(pins, catalogNames, title);
  if (pins.length === 4 && (def.id === "push-button" || def.id === "tactile-6x6")) return push4Shape(pins, title);
  const [left, right] = sidesByPlace(advancedPinOffsets(def, part.rows ?? 1, part.cols ?? 1), pins.map(pin => pin.pin));
  return boxShape(pins, left, right, title);
}

type Pins = ReturnType<typeof requiredPartPins>;

const nameOf = (pins: Pins, pin: number) => pins.find(item => item.pin === pin)?.label;

function pinAt(pins: Pins, pin: number, at: SchematicPoint, dir: PinDirection): SymbolPin {
  const name = nameOf(pins, pin);
  return {pin, ...(name ? {name} : {}), at, dir};
}

// The anode or + on the left (part-symbols.ts symbolReversed), the other lead on the right.
function twoTerminal(pins: Pins, symbol: TwoTerminalSymbol | undefined, title?: string, label?: string, tint?: string): SymbolShape {
  const reversed = symbol ? symbolReversed(symbol, nameOf(pins, 1)) : false;
  const [left, right] = reversed ? [2, 1] : [1, 2];
  return {
    pins: [pinAt(pins, left, [-2, 0], "left"), pinAt(pins, right, [2, 0], "right")],
    body: {kind: "two-terminal", ...(symbol ? {symbol} : {}), ...(label ? {label} : {}), ...(tint ? {tint} : {})},
    bounds: {x: -2, y: -1.2, w: 4, h: 2.2},
    ...(title ? {title} : {}),
  };
}

function potShape(pins: Pins, title?: string): SymbolShape {
  return {
    pins: [pinAt(pins, 1, [-2, 0], "left"), pinAt(pins, 2, [0, 2], "down"), pinAt(pins, 3, [2, 0], "right")],
    body: {kind: "pot"},
    bounds: {x: -2, y: -0.8, w: 4, h: 2.8},
    ...(title ? {title} : {}),
  };
}

function spdtShape(pins: Pins, title?: string): SymbolShape {
  const common = pins.find(pin => upper(pin.label) === "COM")?.pin ?? 2;
  const [first, second] = pins.map(pin => pin.pin).filter(pin => pin !== common);
  return {
    pins: [pinAt(pins, common, [-2, 0], "left"), pinAt(pins, first, [2, -1], "right"), pinAt(pins, second, [2, 1], "right")],
    body: {kind: "spdt"},
    bounds: {x: -2, y: -1.6, w: 4, h: 3},
    ...(title ? {title} : {}),
  };
}

// A transistor's pins by their names (B, C and E, or G, D and S), else by a TO-92's usual order
// (E, B, C) or a TO-220 MOSFET's (G, D, S).
function transistorShape(pins: Pins, kind: "bjt" | "mosfet", flipped: boolean, title?: string): SymbolShape {
  const [control, top, bottom] = kind === "bjt" ? ["B", "C", "E"] : ["G", "D", "S"];
  const order = kind === "bjt" ? ["E", "B", "C"] : ["G", "D", "S"];
  const find = (name: string) => pins.find(pin => upper(pin.label) === name)?.pin;
  const named = [control, top, bottom].map(find);
  const byName = named.every(pin => pin !== undefined) && new Set(named).size === 3;
  const pinFor = (name: string) => byName ? find(name) as number : pins[order.indexOf(name)]?.pin ?? 1;
  const withName = (pin: number, name: string): SymbolPin => ({...pinAt(pins, pin, [0, 0], "left"), name});
  return {
    pins: [
      {...withName(pinFor(control), control), at: [-2, 0], dir: "left"},
      {...withName(pinFor(top), top), at: [1, -2], dir: "up"},
      {...withName(pinFor(bottom), bottom), at: [1, 2], dir: "down"},
    ],
    body: kind === "bjt" ? {kind: "bjt", pnp: flipped} : {kind: "mosfet", pmos: flipped},
    bounds: {x: -2, y: -2, w: 3.8, h: 4},
    ...(title ? {title} : {}),
  };
}

function regulatorShape(pins: Pins, catalogNames: string[], title?: string): SymbolShape {
  const pinNamed = (name: string) => pins[catalogNames.indexOf(name)]?.pin;
  const input = pinNamed("IN") as number;
  const output = pinNamed("OUT") as number;
  const common = pins.map(pin => pin.pin).find(pin => pin !== input && pin !== output) as number;
  const box = {x: -3, y: -1, w: 6, h: 3};
  return {
    pins: [pinAt(pins, input, [-4, 0], "left"), pinAt(pins, output, [4, 0], "right"), pinAt(pins, common, [0, 3], "down")],
    body: {kind: "regulator", box},
    bounds: {x: -4, y: -1, w: 8, h: 4},
    ...(title ? {title} : {}),
  };
}

function push4Shape(pins: Pins, title?: string): SymbolShape {
  return {
    pins: [
      pinAt(pins, 1, [-3, -1], "left"), pinAt(pins, 2, [-3, 1], "left"),
      pinAt(pins, 4, [3, -1], "right"), pinAt(pins, 3, [3, 1], "right"),
    ],
    body: {kind: "push4"},
    bounds: {x: -3, y: -1.8, w: 6, h: 2.8},
    ...(title ? {title} : {}),
  };
}

// Which side of a box each pin of a fixed-pin part goes on, from where its pins are: one row or
// column all down the left, as a connector's; two columns (or two rows) one each side, in the
// order they're in; anything else as a chip's, the first half down the left and the rest back up
// the right.
function sidesByPlace(offsets: {dx: number; dy: number}[], pins: number[]): [number[], number[]] {
  const placed = pins.map((pin, i) => ({pin, dx: offsets[i]?.dx ?? 0, dy: offsets[i]?.dy ?? i}));
  const xs = [...new Set(placed.map(p => p.dx))].sort((a, b) => a - b);
  const ys = [...new Set(placed.map(p => p.dy))].sort((a, b) => a - b);
  if (xs.length === 1 || ys.length === 1) return [pins, []];
  const byLine = (lines: number[], across: (p: typeof placed[number]) => number, along: (p: typeof placed[number]) => number) => {
    const sides = lines.map(line => placed.filter(p => across(p) === line).sort((a, b) => along(a) - along(b) || a.pin - b.pin).map(p => p.pin));
    return [sides[0], sides[1]] as [number[], number[]];
  };
  if (xs.length === 2) return byLine(xs, p => p.dx, p => p.dy);
  if (ys.length === 2) return byLine(ys, p => p.dy, p => p.dx);
  const half = Math.ceil(pins.length / 2);
  return [pins.slice(0, half), pins.slice(half).reverse()];
}

// A box with `left`'s pins down its left side and `right`'s down its right, top to bottom, each a
// grid step apart, wide enough for their names.
function boxShape(pins: Pins, left: number[], right: number[], title?: string): SymbolShape {
  const rows = Math.max(1, left.length, right.length);
  const top = -Math.floor((rows - 1) / 2);
  const longest = (side: number[]) => Math.max(0, ...side.map(pin => (nameOf(pins, pin) ?? "").length));
  const [nameLeft, nameRight] = [longest(left), longest(right)];
  const inner = (nameLeft + nameRight) * CHAR_UNITS + (nameLeft && nameRight ? 1.4 : 0.8);
  const half = Math.max(2, Math.ceil(inner / 2));
  const box = {x: -half, y: top - 1, w: 2 * half, h: rows + 1};
  const sidePins = [
    ...left.map((pin, i) => pinAt(pins, pin, [-half - 1, top + i], "left")),
    ...right.map((pin, i) => pinAt(pins, pin, [half + 1, top + i], "right")),
  ];
  return {
    pins: sidePins,
    body: {kind: "box", box},
    bounds: {x: -half - 1, y: box.y, w: 2 * half + (right.length ? 2 : 1), h: box.h},
    ...(title ? {title} : {}),
  };
}

export interface TextPlace {
  // The text's middle height, on the sheet, and the side it runs from there.
  x: number;
  y: number;
  align: "left" | "center" | "right";
}

// Where a symbol's ref and title go on the sheet, kept upright however it's turned: over and
// under a part lying across, beside one standing up or a transistor, over and under a box's
// left edge.
export function symbolTextPlaces(symbol: SchematicSymbol): {ref: TextPlace; title: TextPlace} {
  const shape = symbolShape(symbol);
  const box = symbolBounds(symbol);
  const kind = shape.body.kind;
  if (kind === "box" || kind === "regulator") {
    return {ref: {x: box.x, y: box.y - 0.55, align: "left"}, title: {x: box.x, y: box.y + box.h + 0.6, align: "left"}};
  }
  const across = box.w >= box.h;
  if (kind !== "bjt" && kind !== "mosfet" && across) {
    const middle = box.x + box.w / 2;
    return {ref: {x: middle, y: box.y - 0.5, align: "center"}, title: {x: middle, y: box.y + box.h + 0.5, align: "center"}};
  }
  const middle = box.y + box.h / 2;
  const x = box.x + box.w + 0.4;
  return shape.title
    ? {ref: {x, y: middle - 0.45, align: "left"}, title: {x, y: middle + 0.55, align: "left"}}
    : {ref: {x, y: middle, align: "left"}, title: {x, y: middle + 1, align: "left"}};
}
