import {Painter, Point} from "../../painter/painter";
import {GHOST_OPACITY, SELECTION_COLOR} from "../../palette";
import {PartLook} from "../part-artist";

// How the circuit view draws parts (each artist's drawSymbol): flat line drawings in silkscreen
// white on the dark board, in the look of the learn/ articles' schematic
// (assets/images/learn/diagrams/555-led-blinker-schematic.svg), each lead in its pin's net's colour.

export const SYMBOL_COLOR = "#e2e8f0";
export const SYMBOL_WIDTH = 2.5;
// Thinner than a jumper, so a lead doesn't read as one.
export const LEAD_WIDTH = 2.5;
// A box (a chip, a module, any part without a symbol): darker than the board, its edge quieter
// than a symbol's lines, so the pins' net colours stand out on it.
export const BOX_FILL = "#0e1713";
export const BOX_EDGE = "#5d7068";
export const BOX_TEXT = "#a5b4ab";
const SELECTED_FILL = "#132a4a";

export interface SymbolPaint {
  // The symbol's lines.
  line: string;
  // What a box or a resistor's body is filled with.
  fill: string;
  // A box's edge.
  edge: string;
  // The US (ANSI) symbols: a resistor as a zigzag, not a box.
  usSymbols?: boolean;
  // Pin `pin`'s lead: its net's colour (the circuit view's), else the symbol's own.
  lead(pin: number): string;
}

export function symbolPaint(look: PartLook): SymbolPaint {
  const selected = !!look.selected;
  return {
    line: selected ? SELECTION_COLOR : SYMBOL_COLOR,
    fill: selected ? SELECTED_FILL : BOX_FILL,
    edge: selected ? SELECTION_COLOR : BOX_EDGE,
    usSymbols: look.usSymbols,
    lead: pin => selected ? SELECTION_COLOR : look.pinColor?.(pin) ?? SYMBOL_COLOR,
  };
}

// A placement's preview is see-through, as in the realistic view.
export function withGhost(painter: Painter, look: PartLook, draw: () => void) {
  if (look.ghost) painter.group({opacity: GHOST_OPACITY}, draw);
  else draw();
}

// The US (ANSI) resistor's zigzag, three peaks each way: `length` long along x round (0, 0),
// reaching `rise` either side of it.
export function zigzag(length: number, rise: number): Point[] {
  return [0, 1, 3, 5, 7, 9, 11, 12].map((step, i) => ({x: length * (step / 12 - 0.5), y: i % 7 ? (i % 2 ? -rise : rise) : 0}));
}

// A line with an arrowhead at `to`.
export function drawArrow(painter: Painter, from: Point, to: Point, color: string, width: number, head = 5) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const wing = (turn: number) => ({x: to.x - head * Math.cos(angle + turn), y: to.y - head * Math.sin(angle + turn)});
  painter.line([from, to], {paint: color, width, cap: "round"});
  painter.line([wing(0.5), to, wing(-0.5)], {paint: color, width, cap: "round", join: "round"});
}

// A small + beside a polarized part's positive end, drawn as two lines so it reads at any angle.
export function drawPlus(painter: Painter, x: number, y: number, color: string) {
  painter.line([{x: x - 3.5, y}, {x: x + 3.5, y}], {paint: color, width: 1.8});
  painter.line([{x, y: y - 3.5}, {x, y: y + 3.5}], {paint: color, width: 1.8});
}
