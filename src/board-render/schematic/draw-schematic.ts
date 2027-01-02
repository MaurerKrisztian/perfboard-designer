import {
  labelKey, SavedSchematic, SCHEMATIC_GRID_PX, SchematicLabel, SchematicPoint, SchematicSymbol, SchematicText,
} from "../../project-file/schematic/schematic-file";
import {schematicConnections, SchematicConnections, schematicPinKey} from "../../project-file/schematic/schematic-nets";
import {labelDirection, pinVector, symbolBounds, symbolPins, symbolShape, symbolTextPlaces} from "../../project-file/schematic/schematic-symbols";
import {itemKey} from "../../project-file/schematic/schematic-edit";
import {Painter, Point} from "../painter/painter";
import {estimateTextWidth} from "../painter/fonts";
import {GHOST_OPACITY} from "../palette";
import {drawSymbolArt, SymbolStyle} from "./symbol-art";
import {SCHEMATIC_FONTS, SCHEMATIC_LINE, SCHEMATIC_PALETTES, SCHEMATIC_WIRE, SchematicPalette, SchematicTheme} from "./schematic-palette";

// Draws a project's schematic (src/project-file/schematic/) onto any Painter, like the board: the
// editor's schematic canvas, SVG downloads, the project PDF and the MCP server's pictures. A grid
// step is SCHEMATIC_GRID_PX drawing pixels; the sheet's point (0, 0) is drawing point (0, 0).

const G = SCHEMATIC_GRID_PX;

export interface SchematicView {
  theme?: SchematicTheme;
  switchPosition?: (id: string) => number;
  // Items by itemKey() ("symbol:<id>", "wire:3"), drawn selected or under the pointer.
  selected?: ReadonlySet<string>;
  hovered?: string;
  // A net or a problem lit up: its wires, labels, points and pins (schematicPinKey) and symbols.
  highlight?: SchematicHighlight;
  // Rings on pins' ends with nothing on them yet: where to wire next (the editor's).
  openPins?: boolean;
  // Pin numbers on boxes' pins. Default: shown.
  pinNumbers?: boolean;
  // The US (ANSI) symbols: resistors and potentiometers with a zigzag.
  usSymbols?: boolean;
}

export interface SchematicHighlight {
  wires: number[];
  labels: number[];
  points: SchematicPoint[];
  pins?: string[];
  symbols?: string[];
}

export const px = (p: SchematicPoint): Point => ({x: p[0] * G, y: p[1] * G});

export function schematicPalette(theme: SchematicTheme = "dark"): SchematicPalette {
  return SCHEMATIC_PALETTES[theme];
}

function symbolStyle(palette: SchematicPalette, state: "plain" | "selected" | "hovered" | "lit"): SymbolStyle {
  if (state === "plain") {
    return {line: palette.symbol, fill: palette.fill, edge: palette.edge, pinNumber: palette.pinNumber, pinName: palette.pinName, ref: palette.ref, title: palette.title};
  }
  const color = state === "selected" ? palette.selected : state === "hovered" ? palette.hovered : palette.highlight;
  return {line: color, fill: state === "selected" ? palette.selectedFill : palette.fill, edge: color, pinNumber: palette.pinNumber, pinName: palette.pinName, ref: color, title: palette.title};
}

export function drawSchematic(
  painter: Painter, schematic: SavedSchematic, view: SchematicView = {},
  connections: SchematicConnections = schematicConnections(schematic),
) {
  const palette = schematicPalette(view.theme);
  const selected = view.selected ?? new Set<string>();
  const lit = view.highlight;
  const litWires = new Set(lit?.wires ?? []);
  const litLabels = new Set(lit?.labels ?? []);
  const litSymbols = new Set(lit?.symbols ?? []);

  // Wires under everything, a lit or selected one with a glow under it.
  schematic.wires.forEach((wire, i) => {
    const key = itemKey({kind: "wire", index: i});
    const on = selected.has(key) ? palette.selected : view.hovered === key ? palette.hovered : litWires.has(i) ? palette.highlight : undefined;
    if (on) painter.line([px(wire.from), px(wire.to)], {paint: on, width: 7, cap: "round"});
  });
  schematic.wires.forEach(wire => painter.line([px(wire.from), px(wire.to)], {paint: palette.wire, width: SCHEMATIC_WIRE, cap: "round"}));
  for (const point of connections.junctions) {
    const p = px(point);
    painter.circle(p.x, p.y, 3.6, {fill: palette.wire});
  }

  for (const symbol of schematic.symbols) {
    const key = itemKey({kind: "symbol", id: symbol.id});
    const state = selected.has(key) ? "selected" : view.hovered === key ? "hovered" : litSymbols.has(symbol.id) ? "lit" : "plain";
    drawSymbolArt(painter, symbol, {...symbolStyle(palette, state), usSymbols: view.usSymbols}, view.pinNumbers ?? true, view.switchPosition?.(symbol.id));
  }

  schematic.labels.forEach((label, i) => {
    const key = itemKey({kind: "label", index: i});
    const color = selected.has(key) ? palette.selected : view.hovered === key ? palette.hovered : litLabels.has(i) ? palette.highlight : undefined;
    drawLabel(painter, label, palette, color);
  });

  schematic.noConnects.forEach((mark, i) => {
    const key = itemKey({kind: "no-connect", index: i});
    const color = selected.has(key) ? palette.selected : view.hovered === key ? palette.hovered : palette.noConnect;
    drawNoConnect(painter, mark, color);
  });

  schematic.texts.forEach((text, i) => {
    const key = itemKey({kind: "text", index: i});
    const color = selected.has(key) ? palette.selected : view.hovered === key ? palette.hovered : palette.text;
    text.text.split("\n").forEach((line, row) => {
      painter.text(line, text.at[0] * G, text.at[1] * G + row * 16, {font: SCHEMATIC_FONTS.text, color, baseline: "middle"});
    });
  });

  if (view.openPins) {
    for (const {symbolId, pin} of connections.unconnected) {
      const symbol = schematic.symbols.find(item => item.id === symbolId);
      const end = symbol && symbolPins(symbol).find(item => item.pin === pin);
      if (!end) continue;
      const p = px(end.at);
      painter.circle(p.x, p.y, 3.2, {stroke: {paint: palette.open, width: 1.6}});
    }
  }

  // A lit net's pins and points, ringed.
  if (lit) {
    const ring = (p: Point) => painter.circle(p.x, p.y, 5, {stroke: {paint: palette.highlight, width: 2}});
    for (const point of lit.points) ring(px(point));
    const pins = new Set(lit.pins ?? []);
    if (pins.size) {
      for (const symbol of schematic.symbols) {
        for (const pin of symbolPins(symbol)) if (pins.has(schematicPinKey(symbol.id, pin.pin))) ring(px(pin.at));
      }
    }
  }
}

// A label at its point, pointing the way its rotation says: a net label's name on a tag, a
// supply's port (a bar), a ground's symbol (three bars).
export function drawLabel(painter: Painter, label: SchematicLabel, palette: SchematicPalette, color?: string) {
  const dir = labelDirection(label.kind, label.rotation);
  const [dx, dy] = pinVector(dir);
  const at = px(label.at);
  const along = (d: number) => ({x: at.x + dx * d, y: at.y + dy * d});
  const across = (p: Point, d: number) => ({x: p.x - dy * d, y: p.y + dx * d});
  if (label.kind === "net") {
    const font = SCHEMATIC_FONTS.label;
    const width = painter.measureText(label.name, font);
    const start = 7, end = start + width + 7, half = 8;
    const tag = [at, across(along(start), -half), across(along(end), -half), across(along(end), half), across(along(start), half)];
    painter.polygon(tag, {fill: palette.background, stroke: {paint: color ?? palette.labelEdge, width: 1.6, join: "round"}});
    const textAt = along(start + 3);
    const style = {font, color: color ?? palette.label, baseline: "middle" as const};
    if (dir === "right") painter.text(label.name, textAt.x, textAt.y, {...style, align: "left"});
    else if (dir === "left") painter.text(label.name, textAt.x, textAt.y, {...style, align: "right"});
    else painter.group({translate: [textAt.x, textAt.y], rotate: -Math.PI / 2}, () =>
      painter.text(label.name, 0, 0, {...style, align: dir === "up" ? "left" : "right"}));
    return;
  }
  const paint = color ?? (label.kind === "ground" ? palette.ground : palette.power);
  const stroke = {paint, width: SCHEMATIC_LINE, cap: "round" as const};
  const stem = along(12);
  painter.line([at, stem], stroke);
  let textAt: Point;
  if (label.kind === "power") {
    painter.line([across(stem, -9), across(stem, 9)], {...stroke, width: 2.6});
    textAt = along(21);
  } else {
    [[0, 10], [5, 6.5], [10, 3]].forEach(([d, half]) => {
      const p = along(12 + d);
      painter.line([across(p, -half), across(p, half)], {...stroke, width: 2.2});
    });
    textAt = along(31);
  }
  const font = SCHEMATIC_FONTS.label;
  const align = dir === "left" ? "right" : dir === "right" ? "left" : "center";
  painter.text(label.name, textAt.x, textAt.y, {font, color: color ?? paint, align, baseline: "middle"});
}

export function drawNoConnect(painter: Painter, mark: SchematicPoint, color: string) {
  const p = px(mark);
  const r = 5.5;
  const stroke = {paint: color, width: 2, cap: "round" as const};
  painter.line([{x: p.x - r, y: p.y - r}, {x: p.x + r, y: p.y + r}], stroke);
  painter.line([{x: p.x - r, y: p.y + r}, {x: p.x + r, y: p.y - r}], stroke);
}

// A symbol about to be placed, or a label: see-through, as the board's placement previews are.
export function drawSchematicGhost(painter: Painter, item: {symbol?: SchematicSymbol; label?: SchematicLabel}, theme: SchematicTheme = "dark", usSymbols?: boolean) {
  const palette = schematicPalette(theme);
  painter.group({opacity: GHOST_OPACITY}, () => {
    if (item.symbol) drawSymbolArt(painter, item.symbol, {...symbolStyle(palette, "plain"), usSymbols});
    if (item.label) drawLabel(painter, item.label, palette);
  });
}

// A box on the sheet, in grid units.
export interface SheetBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Grows a box as points are added to it; undefined until one is.
class BoxBuilder {
  x0 = Infinity;
  y0 = Infinity;
  x1 = -Infinity;
  y1 = -Infinity;

  add(x: number, y: number) {
    this.x0 = Math.min(this.x0, x);
    this.y0 = Math.min(this.y0, y);
    this.x1 = Math.max(this.x1, x);
    this.y1 = Math.max(this.y1, y);
  }

  addBox(box: SheetBox) {
    this.add(box.x, box.y);
    this.add(box.x + box.w, box.y + box.h);
  }

  get box(): SheetBox | undefined {
    return this.x0 === Infinity ? undefined : {x: this.x0, y: this.y0, w: this.x1 - this.x0, h: this.y1 - this.y0};
  }
}

// What a symbol covers: its body and pins, and with `texts` its ref and title too.
export function symbolBox(symbol: SchematicSymbol, texts = true): SheetBox {
  const box = new BoxBuilder();
  box.addBox(symbolBounds(symbol));
  if (!texts) return box.box as SheetBox;
  const places = symbolTextPlaces(symbol);
  const title = symbolShape(symbol).title ?? "";
  for (const [place, text, font] of [[places.ref, symbol.ref, SCHEMATIC_FONTS.ref], [places.title, title, SCHEMATIC_FONTS.title]] as const) {
    if (!text) continue;
    const width = estimateTextWidth(text, font) / G;
    const left = place.align === "left" ? place.x : place.align === "right" ? place.x - width : place.x - width / 2;
    box.add(left, place.y - 0.5);
    box.add(left + width, place.y + 0.5);
  }
  return box.box as SheetBox;
}

// What a label covers: a net label's tag, a port's or ground's symbol and name.
export function labelBox(label: SchematicLabel): SheetBox {
  const box = new BoxBuilder();
  const [dx, dy] = pinVector(labelDirection(label.kind, label.rotation));
  const reach = label.kind === "net" ? (estimateTextWidth(label.name, SCHEMATIC_FONTS.label) + 17) / G : label.kind === "power" ? 1.6 : 2;
  const sideways = label.kind === "net" ? 0.5 : Math.max(0.6, estimateTextWidth(label.name, SCHEMATIC_FONTS.label) / G / 2);
  box.add(label.at[0] + dx * reach - dy * sideways, label.at[1] + dy * reach + dx * sideways);
  box.add(label.at[0] + dy * sideways, label.at[1] - dx * sideways);
  if (label.kind !== "net") box.add(label.at[0] + dx * reach + dy * sideways, label.at[1] + dy * reach - dx * sideways);
  return box.box as SheetBox;
}

// What words on the sheet cover.
export function textBox(text: SchematicText): SheetBox {
  const lines = text.text.split("\n");
  const width = Math.max(...lines.map(line => estimateTextWidth(line, SCHEMATIC_FONTS.text))) / G;
  return {x: text.at[0], y: text.at[1] - 0.5, w: width, h: (lines.length - 1) * 0.8 + 1};
}

// Everything a schematic draws, in sheet grid units: its symbols with their texts, wires, labels,
// marks and notes. Undefined for an empty one.
export function schematicBounds(schematic: SavedSchematic): SheetBox | undefined {
  const box = new BoxBuilder();
  for (const symbol of schematic.symbols) box.addBox(symbolBox(symbol));
  for (const wire of schematic.wires) {
    box.add(...wire.from);
    box.add(...wire.to);
  }
  for (const label of schematic.labels) box.addBox(labelBox(label));
  for (const mark of schematic.noConnects) box.addBox({x: mark[0] - 0.5, y: mark[1] - 0.5, w: 1, h: 1});
  for (const text of schematic.texts) box.addBox(textBox(text));
  return box.box;
}

// The label names on a schematic, each once, as written first.
export function labelNames(schematic: SavedSchematic): string[] {
  const seen = new Map<string, string>();
  for (const label of schematic.labels) if (!seen.has(labelKey(label.name))) seen.set(labelKey(label.name), label.name);
  return [...seen.values()];
}
