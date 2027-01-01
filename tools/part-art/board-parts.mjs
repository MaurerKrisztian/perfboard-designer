import {DISCRETE_ART, standingRing} from "./discretes.mjs";
import {circlePath, darker, dice, EPOXY, lighter, METALS, mix, PRINT, roundRect, SILK} from "./kit.mjs";

// The small parts that stand on modules and dev boards, seen from above. It answers to the same calls as
// the 3D viewer's BoardParts (src/viewer-3d/parts/pcb-parts.ts), each part at x, z mm from its board's
// middle and `turn` degrees clockwise, so a board's layout is written once, for its model, and its
// picture is drawn from it.

/** What the 3D viewer's own shapes come to here: whatever's asked of it answers, and nothing's drawn. */
export const nothing = new Proxy(function () {}, {
  get: (_, name) => name === Symbol.toPrimitive ? () => 0 : name === Symbol.iterator ? function* () {} : name === "length" ? 0 : nothing,
  set: () => true, apply: () => nothing, construct: () => nothing, has: () => true,
});

// The legs along one side of a chip's body, which starts at x = 0, reaching toward +x.
function legs(art, count, pitch, reach, width, x) {
  const step = i => (i - (count - 1) / 2) * pitch;
  const fill = art.linear(["#fdfdfe", "#c3c9cf", "#8f979f"], 90);
  for (let i = 0; i < count; i++) art.rect(x + reach / 2, step(i), reach, width, {fill, stroke: "#4d545b", w: 0.04}, width * 0.15);
  // Where they turn down to the board.
  if (reach > 0.5) art.rect(x + reach * 0.4, 0, reach * 0.14, (count - 1) * pitch + width, {fill: "#000", op: 0.16});
}

export class BoardArt {
  constructor(art, {level = 0} = {}) {
    this.art = art;
    this.kit = nothing;
    this.marks = [];
    this.level = level;
    // What the solder mask is printed over: BoardPrint's calls.
    this.print = this;
  }

  at() {
    return nothing;
  }

  /** The underside: not seen from above. */
  below() {
    return nothing;
  }

  mark(text, x, z, y, width, height, {turn = 0, color = PRINT} = {}) {
    this.marks.push({text, x, z, width, height, turn, color});
  }

  // Everything printed on the parts, once they're all there.
  finish() {
    for (const {text, x, z, width, height, turn, color} of this.marks.splice(0)) {
      if (text === "●") this.art.circle(x, z, height * 0.42, {fill: "#0c0e10", stroke: "#565d64", w: 0.05});
      else {
        // The right way up for whoever reads it on the board as it lies here.
        const upright = ((turn % 360) + 360) % 360;
        const read = upright > 95 && upright < 265 ? turn + 180 : turn;
        this.art.text(text, x, z, height * 0.78, {color, turn: read, width: width * 0.96, op: 0.92});
      }
    }
  }

  // --- Print on the board ---

  track(width, ...points) {
    this.art.line(points, "#fff", width, {op: 0.1});
  }

  /** Tracks from a row of pins in toward x, z, over at 45° and straight on, as BoardPrint.fan runs them. */
  fanOut(pins, x, z, width, depth) {
    if (pins.length < 2) return;
    const columns = new Set(pins.map(pin => Math.round(pin.x * 10))).size, rows = new Set(pins.map(pin => Math.round(pin.z * 10))).size;
    const across = columns > rows, along = pins.map(pin => across ? pin.x : pin.z);
    const [low, high] = [Math.min(...along), Math.max(...along)];
    const [half, reach] = across ? [width / 2, depth / 2] : [depth / 2, width / 2];
    const n = v => Math.round(v * 100) / 100;
    const routes = pins.map(pin => {
      const from = across ? pin.x : pin.z, start = across ? pin.z : pin.x;
      const place = (across ? x : z) + (from - (low + high) / 2) / Math.max(1, (high - low) / 2) * half * 0.85;
      const toward = Math.sign(start - (across ? z : x)) || 1, end = (across ? z : x) + toward * reach;
      if ((start - end) * toward < 1) return "";
      const slant = Math.min(Math.abs(place - from), Math.abs(end - start) - 0.4), knee = end + toward * (slant + 0.4);
      return "M" + [[from, start], [from, knee], [from + Math.sign(place - from) * slant, knee - toward * slant], [from + Math.sign(place - from) * slant, end]]
        .map(([a, b]) => across ? `${n(a)} ${n(b)}` : `${n(b)} ${n(a)}`).join("L");
    });
    this.art.path(routes.join(""), {stroke: "#fff", w: 0.28, op: 0.13, cap: "round", join: "round"});
  }

  text(text, x, z, width, height, {turn = 0, align = "center", color = SILK, weight = "600"} = {}) {
    this.art.text(text, x, z, height * 1.02, {color, turn, width, anchor: align === "left" ? "start" : align === "right" ? "end" : "middle", weight: Number(weight) >= 600 ? 700 : 400});
  }

  frame(x, z, width, depth, turn = 0, line = 0.15) {
    this.art.rect(x, z, width, depth, {stroke: SILK, w: line, op: 0.85, ...(turn ? {transform: `rotate(${turn} ${x} ${z})`} : {})}, 0.15);
  }

  silkLine(...points) {
    this.art.line(points, SILK, 0.16, {op: 0.9});
  }

  band(width, ...points) {
    this.art.line(points, SILK, width, {op: 0.95});
  }

  disc(x, z, radius, color = SILK) {
    this.art.circle(x, z, radius, {fill: color});
  }

  // --- Chip resistors, capacitors and other two-ended ones ---

  twoEnded(x, z, turn, [length, width], body, height, draw) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      // Its solder on the pads, then the part between its tinned ends.
      art.rect(0, 0, length * 1.28, width * 1.12, {fill: "#c3c9cf", op: 0.55}, 0.12);
      art.shade(0, 0, length, width, height, 0.06, 0.9);
      art.rect(0, 0, length, width, {fill: art.linear(["#ffffff", "#c8ced4", "#8b939b"], 90), stroke: "#555c63", w: 0.05}, 0.08);
      art.rect(0, 0, length * 0.62, width, {fill: art.linear([lighter(body, 0.22), body, darker(body, 0.28)], 90)});
      draw?.(length, width);
    });
  }

  resistor(x, z, turn = 0, size = 1.6) {
    this.twoEnded(x, z, turn, [size, size * 0.52], "#212428", 0.4, (length, width) => {
      if (size > 1.8) this.art.text("R10", 0, 0, width * 0.62, {color: "#e6e9ec"});
      else this.art.rect(0, 0, length * 0.3, width * 0.16, {fill: "#dfe3e7", op: 0.75});
    });
  }

  capacitor(x, z, turn = 0, size = 1.6) {
    this.twoEnded(x, z, turn, [size, size * 0.52], "#b58a59", size * 0.45);
  }

  small(kinds, turn, ...places) {
    places.forEach(([x, z], i) => kinds[i % kinds.length] === "r" ? this.resistor(x, z, turn) : this.capacitor(x, z, turn));
  }

  led(x, z, color, turn = 0) {
    const {art} = this;
    // Lit: its glow falls on the board round it.
    art.circle(x, z, 1.9, {fill: art.radial([[0, color, 0.55], [0.45, color, 0.22], [1, color, 0]])});
    this.twoEnded(x, z, turn, [1.7, 0.85], "#e9e6da", 0.5, () => {
      art.rect(0, 0, 0.95, 0.72, {fill: art.radial(["#ffffff", [0.4, lighter(color, 0.45)], [1, color]], {r: 0.7})}, 0.12);
    });
  }

  colorLed(x, z, size = 5) {
    const {art} = this;
    art.group({x, y: z, ...(size === 5 ? {} : {scale: size / 5})}, () => {
      for (const side of [-1, 1]) for (const end of [-1, 1]) art.rect(side * 2.55, end * 1.6, 0.7, 1, {fill: "#d3d8dd", stroke: "#6d757e", w: 0.04});
      art.block(0, 0, 5, 5, "#eceae2", {r: 0.25, bevel: 0.22, height: 1.5, gloss: 0.5});
      art.circle(0, 0, 1.95, {fill: art.radial(["#fffbe8", [0.6, "#eadca4"], [1, "#b7a566"]], {x: 0.42, y: 0.38, r: 0.68}), stroke: "#8f8a78", w: 0.08});
      art.rect(-0.3, -0.35, 0.8, 0.7, {fill: "#4b5157"}, 0.05);
      for (const [dx, dy, color] of [[0.55, -0.6, "#ff5a4d"], [0.75, 0.1, "#5fe08a"], [0.45, 0.75, "#5aa2ff"]]) {
        art.line([[-0.1, 0], [dx, dy]], "#c79a3c", 0.05);
        art.circle(dx, dy, 0.2, {fill: color});
      }
      art.poly([[2.2, -2.3], [1.45, -2.3], [2.2, -1.55]], {fill: "#b9b6aa"});
    });
  }

  diode(x, z, turn = 0, [length, width, height] = [4.3, 2.6, 2.1]) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      for (const side of [-1, 1]) art.rect(side * (length / 2 + 0.2), 0, 0.8, width * 0.6, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.05}, 0.08);
      art.block(0, 0, length, width, EPOXY, {r: 0.12, bevel: 0.22, height});
      art.rect(length * 0.32, 0, length * 0.13, width - 0.3, {fill: "#cfd3d7", op: 0.9});
    });
  }

  // --- Chips ---

  // A moulded chip's top: matt, its edge catching the light.
  epoxy(width, length, height, r = 0.12) {
    const {art} = this;
    art.shade(0, 0, width, length, height, r);
    art.rect(0, 0, width, length, {fill: art.linear(["#565c63", "#2b2e33", "#101214"], 55), stroke: "#0a0b0c", w: 0.07}, r);
    const bevel = Math.min(0.24, width * 0.07);
    art.rect(0, 0, width - 2 * bevel, length - 2 * bevel, {fill: art.linear(["#373b40", "#26292d", "#1e2124"], 55)}, r * 0.6);
  }

  chip(x, z, {size: [width, length], height = 1.45, legs: count, pitch, four = false, reach = 1, legWidth = 0.4, turn = 0, mark}) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      for (const side of four ? [0, 1, 2, 3] : [0, 2]) {
        art.group({turn: side * 90}, () => legs(art, count, pitch, reach, legWidth, (side % 2 ? length : width) / 2 - 0.05));
      }
      this.epoxy(width, length, height);
      this.pinOne(width, length);
    });
    if (mark) this.chipMark(mark, x, z, length * 0.78, Math.min(width * 0.32, 1.5), four ? turn : turn - 90);
  }

  // A chip's name, with the line of lot numbers there always is under it.
  chipMark(mark, x, z, width, height, turn) {
    this.mark(mark, x, z, 0, width, height, {turn});
  }

  pinOne(width, length) {
    const inset = Math.min(0.75, width * 0.16);
    this.art.circle(-width / 2 + inset, -length / 2 + inset, inset * 0.42, {fill: "#0f1113", stroke: "#5a6168", w: 0.05});
  }

  flatChip(x, z, size, {pads = 6, height = 0.85, turn = 0, mark} = {}) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      const step = size * 0.84 / Math.max(1, pads);
      for (const side of [0, 1, 2, 3]) art.group({turn: side * 90}, () => {
        for (let i = 0; i < pads; i++) art.rect(size / 2 + 0.08, (i - (pads - 1) / 2) * step, 0.4, step * 0.52, {fill: "#d9dee3"});
      });
      this.epoxy(size, size, height, 0.06);
      this.pinOne(size, size);
    });
    if (mark) this.chipMark(mark, x, z, size * 0.78, size * 0.25, turn);
  }

  sot(x, z, turn = 0, [left, right] = [2, 1], [width, length, height] = [1.4, 2.9, 1.05]) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      const row = count => legs(art, count, count > 1 ? 1.9 / (count - 1) : 0, 0.62, 0.42, width / 2 - 0.05);
      art.group({turn: 180}, () => row(left));
      art.group({}, () => row(right));
      this.epoxy(width, length, height, 0.08);
    });
  }

  regulator(x, z, turn = 0, {mark, size: [width, length, height] = [3.5, 6.5, 1.65], legs: count = 3} = {}) {
    const {art} = this;
    const reach = 0.6 + height * 0.6, pitch = length * 0.71 / (count - 1);
    art.group({x, y: z, turn}, () => {
      art.rect(-width / 2 - reach / 2 + 0.1, 0, reach, length * 0.55, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.05}, 0.12);
      legs(art, count, pitch, reach, Math.min(0.9, pitch * 0.42), width / 2 - 0.05);
      this.epoxy(width, length, height);
    });
    if (mark) this.chipMark(mark, x, z, length * 0.8, Math.min(1.7, width * 0.34), turn + 90);
  }

  sensor(x, z, [width, depth, height], turn = 0) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      art.shade(0, 0, width, depth, height, 0.1);
      art.rect(0, 0, width, depth, {fill: "#2c5b46"}, 0.1);
      art.rect(0, 0, width - 0.14, depth - 0.14, {fill: art.metal("nickel", 50), stroke: "#6d757e", w: 0.05}, 0.22);
      art.rect(0, 0, width - 0.6, depth - 0.6, {stroke: "#fff", w: 0.06, op: 0.6}, 0.15);
      art.circle(width * 0.22, -depth * 0.2, 0.2, {fill: "#0b0c0e"});
    });
  }

  // --- Metal cans, crystals, coils ---

  shield(x, z, width, depth, height, marks = [], color = "#4b5057") {
    const {art} = this;
    art.group({x, y: z}, () => {
      art.shade(0, 0, width + 0.24, depth + 0.24, height, 0.4);
      art.rect(0, 0, width + 0.24, depth + 0.24, {fill: art.linear(["#dfe3e7", "#969ea6", "#6a727a"], 60), stroke: "#4e555c", w: 0.08}, 0.45);
      art.rect(0, 0, width - 0.3, depth - 0.3, {fill: art.linear([[0, "#f6f8f9"], [0.3, "#d5dade"], [0.52, "#e8ebee"], [0.8, "#bcc3c9"], [1, "#a9b0b8"]], 62), stroke: "#ffffff", w: 0.07}, 0.35);
      art.rect(0, 0, width - 1.2, depth - 1.2, {stroke: "#8d959d", w: 0.06, op: 0.45}, 0.3);
      // Dimples that hold the lid on.
      for (const share of [-0.28, 0.28]) for (const side of [-1, 1]) {
        art.circle(side * (width / 2 - 0.02), depth * share, 0.26, {fill: "#7a828a"});
        art.circle(width * share, side * (depth / 2 - 0.02), 0.26, {fill: "#7a828a"});
      }
    });
    const line = Math.min(1.7, depth * 0.62 / Math.max(1, marks.length));
    marks.forEach((text, i) => this.mark(text, x, z + (i - (marks.length - 1) / 2) * line * 1.15, height, width * 0.78, line * (i ? 0.72 : 1), {color}));
  }

  crystal(x, z, turn = 0, [width, depth] = [3.2, 2.5]) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      art.shade(0, 0, width, depth, 0.7, 0.1);
      art.rect(0, 0, width, depth, {fill: "#d8d2c4", stroke: "#8b8672", w: 0.05}, 0.1);
      art.rect(0, 0, width - 0.3, depth - 0.3, {fill: art.metal("nickel", 50), stroke: "#7d858d", w: 0.05}, 0.28);
      art.rect(0, 0, width - 0.8, depth - 0.75, {stroke: "#fff", w: 0.06, op: 0.75}, 0.2);
    });
  }

  canCrystal(x, z, turn = 0, mark, [length, width, height] = [11, 4.4, 3.4]) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      art.shade(0, 0, length, width, height, width / 2);
      art.rect(0, 0, length, width, {fill: art.linear(["#dfe3e7", "#8d959d", "#646c74"], 60), stroke: "#4a5158", w: 0.07}, width / 2);
      art.rect(0, 0, length - 0.8, width - 0.8, {fill: art.linear([[0, "#ffffff"], [0.3, "#cdd3d8"], [0.55, "#eceff1"], [1, "#a2aab2"]], 90)}, width / 2);
      art.rect(-0.2, -width * 0.22, length - width, 0.16, {fill: "#fff", op: 0.9}, 0.08);
    });
    if (mark) this.mark(mark, x, z, height, length * 0.62, width * 0.42, {turn, color: "#454a50"});
  }

  coil(x, z, size, height, mark) {
    const {art} = this;
    art.group({x, y: z}, () => {
      const r = size * 0.14;
      art.shade(0, 0, size, size, height, r);
      art.rect(0, 0, size, size, {fill: art.linear(["#7b828a", "#41464c", "#1f2226"], 55), stroke: "#121416", w: 0.08}, r);
      art.rect(0, 0, size - 0.4, size - 0.4, {fill: art.linear(["#4c5157", "#3a3e44", "#2e3236"], 55)}, r * 0.85);
      // The winding in the gap round its core.
      art.circle(0, 0, size * 0.43, {fill: "#5c3214"});
      art.circle(0, 0, size * 0.395, {stroke: "#d9874a", w: size * 0.035});
      art.circle(0, 0, size * 0.36, {fill: art.linear(["#686e76", "#40454b", "#2a2d32"], 55), stroke: "#17191c", w: 0.08});
    });
    if (mark) this.mark(mark, x, z, height, size * 0.54, size * 0.29, {color: "#d6dade"});
  }

  mouldedCoil(x, z, size, height, {mark, turn = 0} = {}) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      for (const side of [-1, 1]) art.rect(0, side * (size / 2 + 0.1), size * 0.45, 0.4, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.05}, 0.08);
      art.block(0, 0, size, size, "#9b9ea1", {r: 0.4, bevel: 0.24, height, gloss: 0.12});
    });
    if (mark) this.mark(mark, x, z, height, size * 0.62, size * 0.32, {turn, color: "#5d6165"});
  }

  flatCoil(x, z, diameter) {
    this.art.group({x, y: z, scale: diameter / 15.8}, () => DISCRETE_ART["toroidal-inductor"].draw(this.art));
  }

  heatSink(x, z) {
    this.art.block(x, z, 14, 20, "#131419", {height: 10, r: 0.2});
    for (let i = -3; i <= 3; i++) this.art.block(x + i * 2, z, 1, 20, "#37383c", {bevel: 0.2, r: 0.1});
  }

  ringCoil(x, z, diameter, turn = 0) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      for (const side of [-1, 1]) art.rect(0, side * diameter * 0.25, 2.6, 2, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.05}, 0.1);
      art.shade(0, 0, diameter, diameter * 0.38, diameter * 0.4, 1);
      art.group({scale: diameter / 15.8}, () => standingRing(art));
    });
  }

  capacitorCan(x, z, diameter, height, mark, turn = 0) {
    const {art} = this;
    const r = diameter / 2, half = r + 0.25, cut = half * 0.45;
    art.group({x, y: z, turn}, () => {
      for (const side of [-1, 1]) art.rect(side * (half + 0.35), 0, 1, 0.9, {fill: "#ccd2d7", stroke: "#626a72", w: 0.05}, 0.1);
      const base = [[half, half], [-half + cut, half], [-half, half - cut], [-half, -half + cut], [-half + cut, -half], [half, -half]];
      art.poly(base.map(([bx, by]) => [bx + 0.14, by + 0.18]), {fill: "#000", op: 0.3});
      art.poly(base, {fill: art.linear(["#4b5056", EPOXY, "#111315"], 55), stroke: "#0c0d0f", w: 0.08});
      art.shadeRound(0, 0, r, 3);
      art.turned(0, 0, r, "aluminium", {rim: 0.1});
      // The minus side.
      const [a, b] = [52, -52].map(degrees => [Math.cos(degrees * Math.PI / 180) * r * 0.9, Math.sin(degrees * Math.PI / 180) * r * 0.9]);
      art.path(`M${a[0]} ${a[1]}A${r * 0.9} ${r * 0.9} 0 0 0 ${b[0]} ${b[1]}Z`, {fill: art.linear(["#4a4f55", "#24272b"], 60)});
    });
    const lean = turn * Math.PI / 180;
    if (mark) this.mark(mark, x - r * 0.26 * Math.cos(lean), z - r * 0.26 * Math.sin(lean), height, r * 1.1, r * 0.5, {color: "#33383d"});
  }

  // --- What you use ---

  button(x, z, turn = 0, {size: [width, depth] = [6, 3.5], height = 2.4, color = "#1f2225"} = {}) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      for (const side of [-1, 1]) for (const end of [-1, 1]) art.rect(side * width * 0.5, end * depth * 0.27, 0.9, depth * 0.24, {fill: "#d3d8dd", stroke: "#6d757e", w: 0.04}, 0.08);
      art.shade(0, 0, width * 0.92, depth, height, 0.2);
      art.rect(0, 0, width * 0.92, depth, {fill: art.metal("nickel", 55), stroke: "#565e66", w: 0.07}, 0.25);
      art.rect(0, 0, width * 0.92 - 0.4, depth - 0.4, {stroke: "#fff", w: 0.07, op: 0.55}, 0.16);
      for (const side of [-1, 1]) for (const end of [-1, 1]) art.circle(side * width * 0.36, end * depth * 0.32, 0.17, {fill: "#6d757e"});
      art.block(0, 0, width * 0.44, depth * 0.5, color, {r: depth * 0.22, bevel: 0.18, height: 0.8, gloss: 0.24});
    });
  }

  trimmer(x, z, turn = 0, [width, depth, height] = [9.5, 4.9, 10]) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      art.block(0, 0, width, depth, "#2563c4", {r: 0.3, bevel: 0.26, height: height * 0.4, gloss: 0.2});
      const sx = -width / 2 + 1.75;
      art.circle(sx, 0, 1.5, {fill: "#173f80"});
      art.screw(sx, 0, 1.15, "brass", {turn: -35, height: 0});
      art.text("W103", width * 0.16, 0, 1.5, {color: "#e4ecfa", width: width * 0.5});
    });
  }

  smallTrimmer(x, z, size, height, turn = 25) {
    const {art} = this;
    art.group({x, y: z}, () => {
      art.block(0, 0, size, size, "#e6e2d6", {r: size * 0.12, bevel: 0.16, height, gloss: 0.4});
      art.screw(0, 0, size * 0.41, "nickel", {turn, cross: true, height: 0});
    });
  }

  // --- Sockets and headers ---

  /** A USB socket: its folded shell from above, its mouth toward -z. */
  usb(kind, x, z, turn = 0) {
    const {art} = this;
    const [width, depth, from, long] = {micro: [7.5, 5, 1, 1.9], mini: [7.7, 9, 1.6, 3.4], c: [8.94, 7.3, 1.6, 2.2]}[kind];
    art.group({x, y: z, turn}, () => {
      // The tabs it's soldered down by.
      for (const side of [-1, 1]) for (const at of kind === "micro" ? [3.1] : [2.4, depth - 1.6]) {
        art.rect(side * (width / 2 + 0.25), at, 1.1, 1.5, {fill: "#d8dde1", stroke: "#626a72", w: 0.05}, 0.2);
      }
      art.shade(0, depth / 2, width, depth, 2.6, 0.4);
      art.rect(0, depth / 2, width, depth, {fill: art.linear([[0, "#8f979f"], [0.06, "#e9ecef"], [0.3, "#cdd3d8"], [0.52, "#f4f6f7"], [0.72, "#cad0d6"], [0.94, "#a4acb4"], [1, "#737b83"]], 0), stroke: "#4e555c", w: 0.08}, kind === "c" ? 0.8 : 0.35);
      // Its rim, flared round the mouth.
      art.rect(0, 0.17, width + (kind === "micro" ? 0.3 : 0), 0.34, {fill: art.linear(["#ffffff", "#9aa2aa"], 90), stroke: "#565e66", w: 0.05}, 0.12);
      art.rect(0, depth - 0.5, width - 1, 0.12, {fill: "#5e666e", op: 0.7});
      for (const side of [-1, 1]) {
        art.rect(side * 1.75, from + long / 2, 1.2, long, {fill: "#33373c"}, 0.12);
        art.rect(side * 1.75, from + long / 2 + 0.2, 0.78, long - 0.36, {fill: art.linear(["#f5f7f8", "#aab1b9"], 90)}, 0.1);
      }
      if (kind !== "micro") art.line([[0, depth - 0.7], [0, from + long + 0.4]], "#6d757e", 0.09);
    });
  }

  cardSocket(x, z, [width, depth, height], {turn = 0, contacts = 8, mark} = {}) {
    const {art} = this;
    const [w, d] = [width / 2, depth / 2], bay = Math.min(3.2, w * 0.5);
    art.group({x, y: z, turn}, () => {
      for (const side of [-1, 1]) for (const end of [-1, 1]) art.rect(side * (w + 0.3), end * d * 0.72, 1, 1.3, {fill: "#d8dde1", stroke: "#626a72", w: 0.05}, 0.1);
      for (let i = 0; i < contacts; i++) art.rect((i - (contacts - 1) / 2) * width * 0.092, d + 0.3, 0.5, 1.1, {fill: art.linear(["#f3f5f6", "#9aa2aa"], 90), stroke: "#6d757e", w: 0.04});
      art.shade(0, 0, width, depth, height, 0.2);
      // What's inside shows in the bay the card is pushed in by, and in the windows of its springs.
      art.rect(0, -d + bay * 0.55, bay * 2.3, bay * 1.1, {fill: "#1d2023"});
      for (let i = 0; i < 6; i++) art.rect((i - 2.5) * bay * 0.33, -d + bay * 0.55, bay * 0.13, bay * 0.6, {fill: "#c79a3c", op: 0.8});
      art.path(`M${-w} ${-d}L${-bay} ${-d}A${bay} ${bay} 0 0 0 ${bay} ${-d}L${w} ${-d}L${w} ${d}L${-w} ${d}Z`, {fill: art.metal("nickel", 58), stroke: "#555c63", w: 0.09, join: "round"});
      art.path(`M${-w + 0.3} ${d - 0.3}L${-w + 0.3} ${-d + 0.3}L${-bay - 0.25} ${-d + 0.3}`, {stroke: "#fff", w: 0.1, op: 0.75});
      art.rect(-w * 0.62, depth * 0.08, width * 0.16, depth * 0.2, {fill: "#3a3f45"}, 0.1);
      art.rect(w * 0.62, depth * 0.08, width * 0.16, depth * 0.2, {fill: "#3a3f45"}, 0.1);
      for (const side of [-1, 1]) art.rect(side * w * 0.62, depth * 0.1, width * 0.09, depth * 0.17, {fill: art.linear(["#f5f7f8", "#a4acb4"], 90)}, 0.08);
      art.line([[-w * 0.36, d * 0.36], [w * 0.36, d * 0.36]], "#8f979f", 0.09, {op: 0.8});
    });
    if (mark) {
      const lean = turn * Math.PI / 180, back = d * 0.62;
      this.mark(mark, x - Math.sin(lean) * back, z + Math.cos(lean) * back, height, width * 0.62, Math.min(2.2, depth * 0.17), {turn, color: "#50565d"});
    }
  }

  aerialSocket(x, z) {
    const {art} = this;
    art.group({x, y: z}, () => {
      for (const side of [-1, 1]) art.rect(side * 1.35, 0, 0.7, 2.4, {fill: art.metal("gold", 90)});
      art.block(0, 0, 2.6, 2.6, "#e6e0d0", {r: 0.15, bevel: 0.12, height: 0.8, gloss: 0.3});
      art.circle(0, 0, 1, {fill: art.metal("gold", 50), stroke: "#7c5a1a", w: 0.07});
      art.circle(0, 0, 0.76, {fill: "#2a2114"});
      art.circle(0, 0, 0.24, {fill: "#f8dc92"});
    });
  }

  /** A JST socket from above, its opening toward -z; "sh-up" stands round x, z and opens toward us. */
  jst(kind, x, z, turn = 0) {
    const {art} = this;
    const [width, depth, pins, pitch, height] = {ph: [7.9, 7.6, 2, 2, 5.4], sh: [6, 4.25, 4, 1, 2.95], "sh-up": [6, 2.9, 4, 1, 4.25]}[kind];
    const up = kind === "sh-up", middle = up ? 0 : depth / 2, back = middle + depth / 2;
    const at = i => (i - (pins - 1) / 2) * pitch;
    art.group({x, y: z, turn}, () => {
      for (const side of [-1, 1]) art.rect(side * (width / 2 + 0.2), middle - depth * 0.22, 0.9, up ? 1.2 : 2, {fill: "#d3d8dd", stroke: "#6d757e", w: 0.04}, 0.08);
      for (let i = 0; i < pins; i++) art.rect(at(i), back + 0.4, pitch * 0.32, 1, {fill: "#d3d8dd", stroke: "#6d757e", w: 0.04});
      art.block(0, middle, width, depth, "#33373c", {r: 0.2, bevel: 0.28, height: height * 0.7, gloss: 0.16});
      if (up) art.rect(0, 0, width - 1, depth - 1, {fill: "#0d0f11", stroke: "#4b5157", w: 0.06}, 0.1);
      // The way in for the plug, and the window over it that its latch shows in.
      else art.rect(0, depth * 0.3, width - 2 * pitch * 0.8, depth * 0.6, {fill: "#0d0f11", stroke: "#4b5157", w: 0.06});
      for (let i = 0; i < pins; i++) art.rect(at(i), up ? 0 : depth * 0.36, pitch * 0.25, up ? pitch * 0.25 : depth * 0.44, {fill: art.linear(["#ffffff", "#9aa2aa"], 0)});
    });
  }

  header(x, z, cols, rows, {turn = 0, color = "#232629", fine = false} = {}) {
    const {art} = this, pitch = 2.54;
    art.group({x, y: z, turn, ...(fine ? {scale: 0.5} : {})}, () => {
      headerStrip(art, cols, rows, color);
      for (let i = 0; i < cols * rows; i++) art.pin((i % cols - (cols - 1) / 2) * pitch, (Math.floor(i / cols) - (rows - 1) / 2) * pitch, 0.68);
    });
  }

  jumper(x, z, color, turn = 0) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      art.block(0, 0, 2.4, 5, color, {r: 0.3, bevel: 0.3, height: 5, gloss: 0.25});
      art.rect(0, 0, 1.3, 3.7, {fill: darker(color, 0.62)}, 0.12);
      for (const side of [-1, 1]) art.rect(0, side * 1.27, 0.68, 0.68, {fill: art.metal("gold", 50)});
    });
  }

  // --- Radios ---

  antenna(x, z, width, depth, runs, alongX = false) {
    const [span, length] = alongX ? [depth, width] : [width, depth];
    const track = Math.min(0.55, span / runs * 0.5);
    const points = [];
    for (let i = 0; i < runs; i++) {
      const across = -span / 2 + i * span / (runs - 1), [a, b] = i % 2 ? [-1, 1] : [1, -1];
      for (const end of [a, b]) points.push([across, end * (length - track) / 2]);
    }
    const place = ([a, b]) => alongX ? [x + b, z + a] : [x + a, z + b];
    this.art.line(points.map(place).map(([px, pz]) => [px + 0.1, pz + 0.13]), "#000", track, {op: 0.3, cap: "square", join: "miter"});
    this.art.line(points.map(place), "#e0b453", track, {cap: "square", join: "miter"});
    this.art.line(points.map(place).map(([px, pz]) => [px - track * 0.18, pz - track * 0.18]), "#f9e4a6", track * 0.3, {cap: "square", join: "miter", op: 0.8});
  }

  daughter(x, z, [width, depth], {mask = "#15171a", turn = 0, pads = 0, clear = 0}, build) {
    const {art} = this;
    art.group({x, y: z, turn}, () => {
      art.shade(0, 0, width, depth, 1.2, 0.3);
      circuit(art, 0, 0, width, depth, mask, {r: 0.3});
      const rows = depth - clear - 1.6;
      // Half holes down both long edges, but for the antenna's end.
      for (let i = 0; i < pads; i++) for (const side of [-1, 1]) {
        const at = -depth / 2 + clear + 0.8 + rows * (i + 0.5) / pads, tall = Math.min(1.1, rows / pads * 0.62);
        art.rect(side * (width / 2 - 0.42), at, 0.95, tall, {fill: art.metal("gold", 90), stroke: "#7c5a1a", w: 0.05}, 0.1);
        art.circle(side * (width / 2), at, tall * 0.3, {fill: "#4a3410"});
      }
      const own = new BoardArt(art);
      build(own);
      own.finish();
    });
  }

  radio(x, z, size, {antenna = 5.5, can: [canWidth, canDepth, canHeight = 2.2], marks = [], ...board}) {
    const [width, depth] = size;
    this.daughter(x, z, size, {...board, clear: antenna}, own => {
      own.antenna(0, -depth / 2 + antenna * 0.5, width * 0.8, antenna * 0.62, Math.round(width / 1.7));
      own.shield(0, antenna / 2 + (depth - antenna - canDepth) * 0.12, canWidth, canDepth, canHeight, marks);
    });
  }
}

// The 3D viewer's BoardPrint draws lines with line(), which here is a part's own.
export const boardPrint = on => new Proxy(on, {get: (target, name) => {
  const value = target[name === "line" ? "silkLine" : name === "fan" ? "fanOut" : name];
  return typeof value === "function" ? value.bind(target) : value;
}});

/** The plastic of a pin header round its middle, grooved between its pins. */
export function headerStrip(art, cols, rows, color = "#232629") {
  const pitch = 2.54, [w, h] = [cols * pitch - 0.04, rows * pitch - 0.04];
  art.block(0, 0, w, h, color, {r: 0.34, bevel: 0.3, height: 1.6, gloss: 0.14});
  const groove = {fill: "#000", op: 0.42}, light = {fill: "#fff", op: 0.12};
  for (let i = 1; i < cols; i++) {
    art.rect(i * pitch - w / 2, 0, 0.12, h - 0.1, groove);
    art.rect(i * pitch - w / 2 + 0.12, 0, 0.08, h - 0.3, light);
  }
  for (let i = 1; i < rows; i++) {
    art.rect(0, i * pitch - h / 2, w - 0.1, 0.12, groove);
    art.rect(0, i * pitch - h / 2 + 0.12, w - 0.3, 0.08, light);
  }
}

/** A bare circuit board: its mask, lit across, the copper pour under it and its cut edge. */
export function circuit(art, x, z, width, depth, mask, {r = 0.5, seed} = {}) {
  art.rect(x, z, width, depth, {fill: art.linear([lighter(mask, 0.16), mask, darker(mask, 0.2)], 58), stroke: darker(mask, 0.55), w: 0.14}, r);
  art.rect(x, z, width - 0.34, depth - 0.34, {stroke: lighter(mask, 0.42), w: 0.09, op: 0.55}, Math.max(0.1, r - 0.17));
  if (!seed) return;
  // Vias, here and there, and the tracks between them, just showing through the mask.
  const roll = dice(seed), count = Math.min(26, Math.round(width * depth / 26));
  const spot = () => [x + (roll() - 0.5) * (width - 3), z + (roll() - 0.5) * (depth - 3)];
  const tracks = Array.from({length: count}, () => {
    const [ax, az] = spot(), run = 1.5 + roll() * Math.min(width, depth) * 0.3, slant = (0.5 + roll()) * (roll() > 0.5 ? 1 : -1);
    const inside = (px, pz) => [Math.min(x + width / 2 - 1, Math.max(x - width / 2 + 1, px)), Math.min(z + depth / 2 - 1, Math.max(z - depth / 2 + 1, pz))];
    const flat = roll() > 0.5;
    const b = flat ? inside(ax + run, az) : inside(ax, az + run);
    const c = flat ? inside(b[0] + Math.abs(slant), b[1] + slant) : inside(b[0] + slant, b[1] + Math.abs(slant));
    return [[ax, az], b, c];
  });
  const n = v => Math.round(v * 100) / 100;
  art.path(tracks.map(points => `M${points.map(([px, pz]) => `${n(px)} ${n(pz)}`).join("L")}`).join(""), {stroke: lighter(mask, 0.6), w: 0.26, op: 0.17, cap: "round", join: "round"});
  const ends = tracks.flatMap(([a, , c]) => [a, c]);
  art.path(ends.map(([px, pz]) => circlePath(px, pz, 0.27)).join(""), {fill: mix(mask, "#e0b453", 0.55), op: 0.6});
  art.path(ends.map(([px, pz]) => circlePath(px, pz, 0.12)).join(""), {fill: darker(mask, 0.6), op: 0.8});
}

export {METALS, roundRect};
