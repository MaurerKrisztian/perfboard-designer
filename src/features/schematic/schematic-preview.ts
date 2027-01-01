import {drawNoConnect, drawSchematicGhost, schematicPalette, schematicPx} from "../../board-render";
import type {Painter} from "../../board-render";
import type {SchematicPoint} from "../../project-file/schematic/schematic-file";
import {insertInWire} from "../../project-file/schematic/schematic-edit";
import {symbolPins} from "../../project-file/schematic/schematic-symbols";
import {SchematicState} from "../../state/SchematicState";
import {ViewState} from "../../state/ViewState";
import {armedLabelAt, snapPoint, symbolAt, wireLeg, wireToolAcross} from "./schematic-tools";
import {joinsAt, pinEndAt} from "./schematic-hit";
import {emptySchematic} from "../../project-file/schematic/schematic-file";

// What the armed tool would put down where the pointer is, drawn over the schematic: the wire
// being drawn and its next leg, a symbol or label see-through where it would go, a not-connected
// mark on the pin it would mark. `drag`: a wire being dragged out of a pin with Select.

export function drawSchematicPreview(painter: Painter, reach: number, drag?: SchematicPoint[]) {
  const palette = schematicPalette(SchematicState.theme);
  const {tool, pointer, current, selected, zoom} = SchematicState;
  const ring = (point: SchematicPoint, paint: string, filled = false) => {
    const {x, y} = schematicPx(point);
    const size = Math.min(7, 5 / zoom);
    painter.circle(x, y, size, {stroke: {paint, width: size / 3}, ...(filled ? {fill: palette.background} : {})});
  };
  const wire = (points: SchematicPoint[], ends: boolean) => {
    if (points.length >= 2) painter.line(points.map(schematicPx), {paint: palette.wire, width: 2, cap: "round", join: "round"});
    if (!ends) return;
    const end = schematicPx(points[points.length - 1]);
    const last = points[points.length - 1];
    if (current && joinsAt(current, last)) ring(last, palette.selected);
    else painter.circle(end.x, end.y, 3, {fill: palette.wire});
  };
  if (tool.kind === "select" && current && !drag && selected.length === 1 && selected[0].kind === "wire") {
    const picked = current.wires[selected[0].index];
    if (picked) {
      ring(picked.from, palette.selected, true);
      ring(picked.to, palette.selected, true);
    }
  }
  if (!pointer) return;
  const at = snapPoint(pointer.x, pointer.y, reach);
  if (drag) {
    if (drag.length) wire(drag, true);
    else ring(at, palette.noConnect);
    return;
  }
  if (tool.kind === "select" && current) {
    const pin = pinEndAt(current, pointer.x, pointer.y, Math.min(0.8, reach));
    if (pin) ring(pin.pin.at, palette.selected);
  } else if (tool.kind === "wire") {
    if (!tool.points.length) {
      ring(at, current && joinsAt(current, at) ? palette.selected : palette.wire);
      return;
    }
    const last = tool.points[tool.points.length - 1];
    const leg = wireLeg(last, at, wireToolAcross(tool));
    wire([...tool.points, ...leg.slice(1)], !!leg.length);
    if (!leg.length) ring(at, palette.noConnect);
  } else if (tool.kind === "symbol") {
    const sheet = current ?? emptySchematic();
    const symbol = symbolAt(sheet, tool.symbol, at);
    drawSchematicGhost(painter, {symbol}, SchematicState.theme, ViewState.usSymbols);
    const inserted = insertInWire(sheet, symbol);
    if (inserted) for (const pin of symbolPins(symbol)) ring(pin.at, inserted === "blocked" ? palette.noConnect : palette.selected);
  } else if (tool.kind === "label") {
    const label = armedLabelAt(at);
    if (label) drawSchematicGhost(painter, {label}, SchematicState.theme);
  } else if (tool.kind === "no-connect") {
    const schematic = SchematicState.current;
    const pin = schematic && pinEndAt(schematic, pointer.x, pointer.y, reach);
    if (pin) painter.group({opacity: 0.55}, () => drawNoConnect(painter, pin.pin.at, palette.noConnect));
  }
}
