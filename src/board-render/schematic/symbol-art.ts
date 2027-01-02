import {SCHEMATIC_GRID_PX, SchematicSymbol} from "../../project-file/schematic/schematic-file";
import {sheetDirection, symbolShape, symbolTextPlaces, toSheetPoint, pinVector} from "../../project-file/schematic/schematic-symbols";
import {Painter, Point, Stroke} from "../painter/painter";
import {drawTwoTerminal} from "../artists/symbols/two-terminal";
import {zigzag} from "../artists/symbols/symbol-style";
import {SCHEMATIC_FONTS, SCHEMATIC_LINE} from "./schematic-palette";

// A schematic symbol's drawing (schematic-symbols.ts says where its pins are and what its body
// is): the body as a schematic draws it, its pins' ends, numbers and names, and its ref and value
// kept upright beside it however it's turned. Two-lead parts share the circuit view's symbols
// (artists/symbols/two-terminal.ts).

export interface SymbolStyle {
  line: string;
  fill: string;
  edge: string;
  pinNumber: string;
  pinName: string;
  ref: string;
  title: string;
  usSymbols?: boolean;
}

const G = SCHEMATIC_GRID_PX;

export function drawSymbolArt(painter: Painter, symbol: SchematicSymbol, style: SymbolStyle, pinNumbers = true, switchPosition = 0) {
  const shape = symbolShape(symbol);
  const at = (x: number, y: number): Point => {
    const p = toSheetPoint(symbol, x, y);
    return {x: p.x * G, y: p.y * G};
  };
  const stroke = (width = SCHEMATIC_LINE): Stroke => ({paint: style.line, width, cap: "round", join: "round"});
  const line = (points: [number, number][], width?: number) => painter.line(points.map(([x, y]) => at(x, y)), stroke(width));
  const ring = (x: number, y: number) => {
    const c = at(x, y);
    painter.circle(c.x, c.y, 0.13 * G, {fill: style.fill, stroke: stroke(1.6)});
  };
  const head = (tipX: number, tipY: number, fromX: number, fromY: number) => {
    const tip = at(tipX, tipY), from = at(fromX, fromY);
    const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
    const size = 0.34 * G;
    const wing = (turn: number) => ({x: tip.x - size * Math.cos(angle + turn), y: tip.y - size * Math.sin(angle + turn)});
    painter.polygon([tip, wing(0.42), wing(-0.42)], {fill: style.line});
  };
  const body = shape.body;

  switch (body.kind) {
    case "two-terminal": {
      const paint = {line: style.line, fill: style.fill, edge: style.edge, usSymbols: style.usSymbols, lead: () => style.line};
      const [a, b] = [at(-2, 0), at(2, 0)];
      const options = {...(body.label ? {label: body.label} : {}), ...(body.tint ? {tint: body.tint} : {})};
      if (symbol.mirror) drawTwoTerminal(painter, body.symbol, b, a, paint, {...options, reversed: true});
      else drawTwoTerminal(painter, body.symbol, a, b, paint, options);
      break;
    }
    case "pot":
      line([[-2, 0], [-1, 0]]);
      line([[1, 0], [2, 0]]);
      if (style.usSymbols) line(zigzag(2, 0.4).map(p => [p.x, p.y]));
      else painter.polygon([at(-1, -0.35), at(1, -0.35), at(1, 0.35), at(-1, 0.35)], {fill: style.fill, stroke: stroke()});
      line([[0, 2], [0, 0.5]]);
      head(0, 0.42, 0, 2);
      break;
    case "spdt": {
      const side = switchPosition ? 1 : -1;
      line([[-2, 0], [-0.72, 0]]);
      ring(-0.6, 0);
      ring(0.75, -1);
      ring(0.75, 1);
      line([[0.88, -1], [2, -1]]);
      line([[0.88, 1], [2, 1]]);
      line([[-0.5, side * 0.08], [0.6, side * 0.88]], 2.4);
      break;
    }
    case "bjt": {
      const c = at(0.3, 0);
      painter.circle(c.x, c.y, 1.35 * G, {stroke: stroke(1.8)});
      line([[-2, 0], [-0.35, 0]]);
      line([[-0.35, -0.75], [-0.35, 0.75]], 3.2);
      line([[-0.35, -0.35], [1, -1.05], [1, -2]]);
      line([[-0.35, 0.35], [1, 1.05], [1, 2]]);
      if (body.pnp) head(-0.2, 0.43, 1, 1.05);
      else head(0.88, 0.99, -0.35, 0.35);
      break;
    }
    case "mosfet": {
      const c = at(0.3, 0);
      painter.circle(c.x, c.y, 1.35 * G, {stroke: stroke(1.8)});
      line([[-2, 0], [-0.65, 0]]);
      line([[-0.65, -0.75], [-0.65, 0.75]], 2.4);
      for (const [from, to] of [[-0.8, -0.45], [-0.18, 0.18], [0.45, 0.8]]) line([[-0.3, from], [-0.3, to]], 3);
      line([[-0.3, -0.62], [1, -0.62], [1, -2]]);
      line([[-0.3, 0.62], [1, 0.62], [1, 2]]);
      line([[-0.3, 0], [1, 0], [1, 0.62]]);
      if (body.pmos) head(0.62, 0, -0.2, 0);
      else head(-0.2, 0, 0.6, 0);
      break;
    }
    case "push4":
      line([[-3, -1], [-2, -1], [-2, 1], [-3, 1]]);
      line([[-2, 0], [-1.13, 0]]);
      ring(-1, 0);
      line([[3, -1], [2, -1], [2, 1], [3, 1]]);
      line([[2, 0], [1.13, 0]]);
      ring(1, 0);
      line([[-1.3, -0.5], [1.3, -0.5]], 2.4);
      line([[0, -0.5], [0, -1.25]]);
      line([[-0.45, -1.25], [0.45, -1.25]], 2.4);
      break;
    case "regulator":
    case "box": {
      const {x, y, w, h} = body.box;
      painter.polygon([at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)], {fill: style.fill, stroke: {paint: style.edge, width: SCHEMATIC_LINE, join: "round"}});
      for (const pin of shape.pins) {
        const [dx, dy] = pinVector(pin.dir);
        const tip = at(pin.at[0], pin.at[1]);
        const edge = at(pin.at[0] - dx, pin.at[1] - dy);
        painter.line([tip, edge], stroke());
        drawPinTexts(painter, tip, edge, sheetDirection(symbol, pin.dir), pin.pin, pin.name, style, pinNumbers);
      }
      break;
    }
  }

  // Transistors' pins named by what they are, small, beside each lead's end.
  if (body.kind === "bjt" || body.kind === "mosfet") {
    for (const pin of shape.pins) {
      if (!pin.name) continue;
      const [dx, dy] = pinVector(pin.dir);
      const p = at(pin.at[0] - dx * 0.55 + (dy ? 0.42 : 0), pin.at[1] - dy * 0.55 + (dx ? -0.42 : 0));
      painter.text(pin.name, p.x, p.y, {font: SCHEMATIC_FONTS.pinNumber, color: style.pinNumber, align: "center", baseline: "middle"});
    }
  }

  const places = symbolTextPlaces(symbol);
  painter.text(symbol.ref, places.ref.x * G, places.ref.y * G, {font: SCHEMATIC_FONTS.ref, color: style.ref, align: places.ref.align, baseline: "middle"});
  if (shape.title) {
    painter.text(shape.title, places.title.x * G, places.title.y * G, {font: SCHEMATIC_FONTS.title, color: style.title, align: places.title.align, baseline: "middle"});
  }
}

// A box's pin: its number over its line, its name inside the box, upright or reading up the page.
function drawPinTexts(painter: Painter, tip: Point, edge: Point, dir: string, pin: number, name: string | undefined, style: SymbolStyle, numbers: boolean) {
  const across = dir === "left" || dir === "right";
  const middle = {x: (tip.x + edge.x) / 2, y: (tip.y + edge.y) / 2};
  const inset = 4;
  if (numbers) {
    const number = String(pin);
    if (across) painter.text(number, middle.x, middle.y - 3, {font: SCHEMATIC_FONTS.pinNumber, color: style.pinNumber, align: "center"});
    else painter.group({translate: [middle.x - 3, middle.y], rotate: -Math.PI / 2}, () =>
      painter.text(number, 0, 0, {font: SCHEMATIC_FONTS.pinNumber, color: style.pinNumber, align: "center"}));
  }
  if (!name) return;
  const font = SCHEMATIC_FONTS.pinName;
  const color = style.pinName;
  if (dir === "left") painter.text(name, edge.x + inset, edge.y, {font, color, align: "left", baseline: "middle"});
  else if (dir === "right") painter.text(name, edge.x - inset, edge.y, {font, color, align: "right", baseline: "middle"});
  else painter.group({translate: [edge.x, edge.y + (dir === "up" ? inset : -inset)], rotate: -Math.PI / 2}, () =>
    painter.text(name, 0, 0, {font, color, align: dir === "up" ? "right" : "left", baseline: "middle"}));
}
