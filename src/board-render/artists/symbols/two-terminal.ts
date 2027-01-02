import {TwoTerminalSymbol} from "../../../parts/part-symbols";
import {Painter, Point} from "../../painter/painter";
import {drawArrow, drawPlus, LEAD_WIDTH, SYMBOL_WIDTH, SymbolPaint, zigzag} from "./symbol-style";

// A two-terminal part's schematic symbol (a resistor's box, a capacitor's plates, a diode's
// triangle and bar...) between its two terminals, pins 1 and 2, each joined to it by a lead in its
// net's colour: a flexible-lead part's between its leads' holes, a fixed-pin part's between its pins.
// Kept small, so it stays inside the part's realistic body, where clicks find the part.

// Room left round each terminal's hole for the net's dot, before a symbol has to shrink.
const TERMINAL_CLEAR = 10;
// How small a symbol may shrink on a short span.
const MIN_SCALE = 0.4;

interface Shape {
  // How far apart its two leads attach, at full size: the symbol is drawn centred on (0, 0) along
  // +x, its first terminal (an anode, a +) at -length / 2.
  length: number;
  draw(painter: Painter, paint: SymbolPaint, tint?: string): void;
  // A letter printed in its middle, kept upright however the part is turned: a motor's M.
  letter?: string;
}

const stroke = (paint: SymbolPaint, width = SYMBOL_WIDTH) => ({paint: paint.line, width, cap: "round" as const});

// IEC's box, as the learn/ schematic draws it.
function resistorBox(painter: Painter, paint: SymbolPaint) {
  painter.rect(-20, -7, 40, 14, {fill: paint.fill, stroke: stroke(paint, 2)}, 2);
}

// A resistor's body, in either standard. The box also stands in for parts without a symbol.
function resistorBody(painter: Painter, paint: SymbolPaint) {
  if (paint.usSymbols) painter.line(zigzag(40, 8), {...stroke(paint, 2), join: "round"});
  else resistorBox(painter, paint);
}

const SHAPES: Record<TwoTerminalSymbol, Shape> = {
  resistor: {length: 40, draw: resistorBody},
  capacitor: {
    length: 12,
    draw(painter, paint) {
      for (const x of [-6, 6]) painter.line([{x, y: -15}, {x, y: 15}], stroke(paint, 3));
    },
  },
  "polarized-capacitor": {
    length: 12,
    draw(painter, paint) {
      painter.line([{x: -6, y: -15}, {x: -6, y: 15}], stroke(paint, 3));
      painter.path("M 11 -15 Q 1 0 11 15", {stroke: stroke(paint, 3)});
      drawPlus(painter, -14, -12, paint.line);
    },
  },
  inductor: {
    length: 44,
    draw(painter, paint) {
      painter.path("M -22 0 A 5.5 5.5 0 0 1 -11 0 A 5.5 5.5 0 0 1 0 0 A 5.5 5.5 0 0 1 11 0 A 5.5 5.5 0 0 1 22 0", {stroke: stroke(paint)});
    },
  },
  diode: {
    length: 22,
    draw(painter, paint) {
      painter.polygon([{x: -11, y: -11}, {x: -11, y: 11}, {x: 11, y: 0}], {fill: paint.line});
      painter.line([{x: 11, y: -11}, {x: 11, y: 11}], stroke(paint, 3));
    },
  },
  photodiode: {
    length: 22,
    draw(painter, paint) {
      SHAPES.diode.draw(painter, paint);
      for (const x of [-5, 4]) drawArrow(painter, {x: x + 8, y: -23}, {x, y: -13}, paint.line, 1.8, 4.5);
    },
  },
  tvs: {
    length: 22,
    draw(painter, paint) {
      SHAPES.diode.draw(painter, paint);
      painter.path("M 5 -14 L 11 -11 M 11 11 L 17 14", {stroke: stroke(paint, 3)});
    },
  },
  ferrite: {
    length: 32,
    draw(painter, paint) {
      painter.path("M -16 0 H 16 M -4 -10 L 12 -10 L 4 10 L -12 10 Z", {stroke: stroke(paint, 2)});
    },
  },
  // Filled with the LED's own colour, its light going out above it.
  led: {
    length: 22,
    draw(painter, paint, tint) {
      painter.polygon([{x: -11, y: -11}, {x: -11, y: 11}, {x: 11, y: 0}], {fill: tint ?? paint.line});
      painter.line([{x: 11, y: -11}, {x: 11, y: 11}], stroke(paint, 3));
      const glow = tint ?? paint.line;
      drawArrow(painter, {x: -4, y: -13}, {x: 4, y: -23}, glow, 1.8, 4.5);
      drawArrow(painter, {x: 5, y: -13}, {x: 13, y: -23}, glow, 1.8, 4.5);
    },
  },
  crystal: {
    length: 24,
    draw(painter, paint) {
      for (const x of [-12, 12]) painter.line([{x, y: -10}, {x, y: 10}], stroke(paint, 3));
      painter.rect(-6, -13, 12, 26, {fill: paint.fill, stroke: stroke(paint, 2)}, 1);
    },
  },
  fuse: {
    length: 36,
    draw(painter, paint) {
      painter.rect(-18, -7, 36, 14, {fill: paint.fill, stroke: stroke(paint, 2)}, 2);
      painter.line([{x: -18, y: 0}, {x: 18, y: 0}], stroke(paint, 1.8));
    },
  },
  // Two cells, each a long thin plate (+) and a short thick one (−).
  battery: {
    length: 24,
    draw(painter, paint) {
      for (const x of [-12, 4]) painter.line([{x, y: -15}, {x, y: 15}], stroke(paint, 2.5));
      for (const x of [-4, 12]) painter.line([{x, y: -8}, {x, y: 8}], stroke(paint, 5));
      drawPlus(painter, -20, -13, paint.line);
    },
  },
  // A resistor with light falling on it.
  photoresistor: {
    length: 40,
    draw(painter, paint) {
      resistorBody(painter, paint);
      drawArrow(painter, {x: -14, y: -27}, {x: -6, y: -11}, paint.line, 1.8, 4.5);
      drawArrow(painter, {x: -3, y: -27}, {x: 5, y: -11}, paint.line, 1.8, 4.5);
    },
  },
  // A resistor with the slanted line of a value that follows something (here, the temperature).
  thermistor: {
    length: 40,
    draw(painter, paint) {
      resistorBody(painter, paint);
      painter.line([{x: -24, y: 14}, {x: -16, y: 14}, {x: 16, y: -14}], {...stroke(paint, 1.8), join: "round"});
    },
  },
  // A dome on its two legs.
  buzzer: {
    length: 24,
    draw(painter, paint) {
      painter.path("M -12 0 A 12 12 0 0 1 12 0 Z", {fill: paint.fill, stroke: stroke(paint, 2)});
      drawPlus(painter, -18, -10, paint.line);
    },
  },
  // The magnet and its cone.
  speaker: {
    length: 12,
    draw(painter, paint) {
      painter.rect(-6, -5, 12, 10, {fill: paint.fill, stroke: stroke(paint, 2)});
      painter.polygon([{x: -6, y: -5}, {x: 6, y: -5}, {x: 13, y: -17}, {x: -13, y: -17}], {fill: paint.fill, stroke: {...stroke(paint, 2), join: "round"}});
      drawPlus(painter, -17, 6, paint.line);
    },
  },
  // Its two contacts, the lever swung up off the second: open.
  switch: {
    length: 28,
    draw(painter, paint) {
      painter.line([{x: -14, y: 0}, {x: 11, y: -12}], stroke(paint, 2.5));
      for (const x of [-14, 14]) painter.circle(x, 0, 2.8, {fill: paint.fill, stroke: stroke(paint, 2)});
    },
  },
  // Its two contacts, the bridge held up over them, and the plunger that presses it down: open until
  // pushed.
  "push-button": {
    length: 28,
    draw(painter, paint) {
      painter.line([{x: -15, y: -8}, {x: 15, y: -8}], stroke(paint, 2.5));
      painter.line([{x: 0, y: -8}, {x: 0, y: -17}], stroke(paint, 2));
      painter.line([{x: -6, y: -17}, {x: 6, y: -17}], stroke(paint, 2.5));
      for (const x of [-14, 14]) painter.circle(x, 0, 2.8, {fill: paint.fill, stroke: stroke(paint, 2)});
    },
  },
  // A circle round its M.
  motor: {
    length: 30,
    draw(painter, paint) {
      painter.circle(0, 0, 15, {fill: paint.fill, stroke: stroke(paint, 2.5)});
    },
    letter: "M",
  },
};

// A part without a symbol of its own: a plain box, its short name over it.
const LABELLED_BOX: Shape = {length: 40, draw: resistorBox};
const LABEL_FONT = {family: "sans", size: 11, weight: 700} as const;

export interface TwoTerminalOptions {
  // Printed level over a part without a symbol (its short name).
  label?: string;
  // The symbol turned round: its anode or + at the second terminal (part-symbols.ts symbolReversed).
  reversed?: boolean;
  // An LED's colour, which its triangle is filled with.
  tint?: string;
  // How much bigger than usual it may be drawn where there's room: for a part with a big body (a
  // battery holder), whose symbol would otherwise be lost in it.
  grow?: number;
}

// The two contacts of a four-leg tactile switch are the rows 1–2 and 4–3.
export function drawFourPinButton(painter: Painter, pins: Point[], paint: SymbolPaint) {
  function contact(a: number, b: number) {
    const first = pins[a - 1], second = pins[b - 1];
    const center = {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2};
    painter.line([first, center], {paint: paint.lead(a), width: LEAD_WIDTH});
    painter.line([second, center], {paint: paint.lead(b), width: LEAD_WIDTH});
    return center;
  }
  const top = contact(1, 2), bottom = contact(4, 3);
  drawTwoTerminal(painter, "push-button", top, bottom, {...paint, lead: () => paint.line});
}

// The symbol between `a` and `b` (drawing px), scaled down to fit a short span; a labelled box for a
// part without one.
export function drawTwoTerminal(painter: Painter, symbol: TwoTerminalSymbol | undefined, a: Point, b: Point, paint: SymbolPaint, options: TwoTerminalOptions = {}) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  if (length === 0) return;
  const shape = symbol ? SHAPES[symbol] : LABELLED_BOX;
  const scale = Math.max(MIN_SCALE, Math.min(options.grow ?? 1, (length - 2 * TERMINAL_CLEAR) / shape.length));
  const half = shape.length * scale / 2;
  painter.group({translate: [a.x, a.y], rotate: Math.atan2(b.y - a.y, b.x - a.x)}, () => {
    if (length / 2 > half) {
      painter.line([{x: 0, y: 0}, {x: length / 2 - half, y: 0}], {paint: paint.lead(1), width: LEAD_WIDTH, cap: "round"});
      painter.line([{x: length / 2 + half, y: 0}, {x: length, y: 0}], {paint: paint.lead(2), width: LEAD_WIDTH, cap: "round"});
    }
    painter.group(options.reversed ? {flipX: length} : {}, () => {
      painter.group({translate: [length / 2, 0], scale}, () => shape.draw(painter, paint, options.tint));
    });
  });
  if (shape.letter) {
    painter.text(shape.letter, (a.x + b.x) / 2, (a.y + b.y) / 2, {
      font: {...LABEL_FONT, size: 17 * scale}, color: paint.line, align: "center", baseline: "middle",
    });
  }
  if (!symbol && options.label) {
    painter.text(options.label, (a.x + b.x) / 2, (a.y + b.y) / 2, {
      font: LABEL_FONT, color: paint.line, align: "center", baseline: "middle", maxWidth: 36, halo: {color: paint.fill, width: 3},
    });
  }
}
