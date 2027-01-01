import {BoardArt, boardPrint, circuit} from "./board-parts.mjs";
import {Art, circlePath, darker, METALS, roundRect} from "./kit.mjs";

// Modules and dev boards. What's on each and where is written once, for its 3D model (LOOKS in
// src/viewer-3d/parts/breakout-module.ts and dev-board.ts), and drawn here from above. What a model
// builds from shapes of its own is drawn here by hand, in EXTRAS, on the same millimetres.

/** A 5 × 7 dot-matrix font, a row of dots to a number, for what the displays show. */
const GLYPHS = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 14], I: [14, 4, 4, 4, 4, 4, 14],
  N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], 2: [14, 17, 1, 6, 8, 16, 31], 4: [2, 6, 10, 18, 31, 2, 2], 6: [6, 8, 16, 30, 17, 17, 14],
  ".": [0, 0, 0, 0, 0, 12, 12], "°": [12, 18, 12, 0, 0, 0, 0],
};

// Text in square dots, each `dot` mm: neighbours in a row drawn as one bar, which keeps the file small.
function dots(text, x, y, dot) {
  let d = "";
  [...text].forEach((letter, i) => GLYPHS[letter]?.forEach((bits, row) => {
    for (let col = 0; col < 5; col++) {
      if (!(bits >> (4 - col) & 1)) continue;
      let run = 1;
      while (col + run < 5 && bits >> (4 - col - run) & 1) run++;
      d += `M${x + (i * 6 + col) * dot} ${y + row * dot}h${(run - 0.12) * dot}v${dot * 0.88}h${-(run - 0.12) * dot}z`;
      col += run;
    }
  }));
  return d;
}

// The cell that keeps a GPS module's clock going.
const clockCell = (art, x, y) => art.group({x, y}, () => {
  art.rect(0, 0, 8, 1.6, {fill: art.metal("nickel", 90), stroke: "#565e66", w: 0.06}, 0.3);
  art.turned(0, 0, 3.1, "nickel", {height: 1.9});
  art.text("+", 0, 0, 2.2, {color: "#5b636b"});
});

const EXTRAS = {
  oled(art) {
    // Two sheets of black glass, the upper one short of the ledge its driver and ribbon are bonded to.
    art.shade(0, 0.95, 26.6, 18.6, 1.4, 0.2);
    art.rect(0, 0.95, 26.6, 18.6, {fill: art.linear(["#33383f", "#14161a", "#0b0c0f"], 55), stroke: "#05060a", w: 0.1}, 0.15);
    art.path("M-6.5 9.2L6.5 9.2L6.5 11.5L5.5 12.4L5.5 13.6L-5.5 13.6L-5.5 12.4L-6.5 11.5Z", {fill: art.linear(["#c98035", "#8f5318", "#b06a26"], 90), stroke: "#5e3510", w: 0.07});
    for (let i = 0; i < 12; i++) art.rect((i - 5.5) * 0.9, 11.6, 0.16, 3.6, {fill: "#5e3510", op: 0.55});
    art.rect(0, 8.35, 19, 1.1, {fill: art.linear(["#59616b", "#2c3138"], 90)}, 0.1);
    art.rect(0, -1.05, 26.6, 14.6, {fill: art.linear(["#23272d", "#0d0f12", "#07080a"], 55), stroke: "#3d434b", w: 0.08}, 0.15);
    art.rect(0, -0.3, 21.8, 11, {fill: "#030406"});
    const dot = 21.8 / 128, [x, y] = [-10.9, -5.8];
    const bar = (bx, by, w, h) => `M${x + bx * dot} ${y + by * dot}h${w * dot}v${h * dot}h${-w * dot}z`;
    art.rect(-0.8, -4.7, 17, 1.8, {fill: "#f3c63a", op: 0.1}, 0.5);
    art.path(dots("PERFBOARD", x + 3 * dot, y + 4 * dot, dot) + bar(108, 4, 17, 1) + bar(108, 10, 17, 1) + bar(108, 5, 1, 5) + bar(124, 5, 1, 5) + bar(125, 6, 2, 3) + bar(110, 6, 10, 3), {fill: "#f7cf4b"});
    art.path(dots("24.6°C", x + 3 * dot, y + 21 * dot, dot * 2), {fill: "#7fdcfb"});
    art.path([0, 1, 2, 3, 4].map(i => bar(86 + i * 8, 36 - i * 3 - i % 2 * 2, 5, 3 + i * 3 + i % 2 * 2)).join(""), {fill: "#5fd0f5"});
    const wave = Array.from({length: 31}, (_, i) => [x + (3 + i * 4) * dot, y + (53 - 5 * Math.sin(i * 4 / 11) - 3 * Math.sin(i * 4 / 4.3)) * dot]);
    art.line(wave, "#5fd0f5", 0.5, {op: 0.25});
    art.line(wave, "#8fe3ff", 0.2);
    art.shine("M-13.3 -8.3L-1 -8.3L-8.4 6.2L-13.3 6.2Z", 0.1, 45);
  },
  "lcd-1602"(art) {
    const [w, h] = [71.3, 26.4];
    art.group({y: 1}, () => {
      for (const side of [-1, 1]) for (const x of [-26, -9, 9, 26]) art.rect(x, side * (h / 2 + 0.4), 2.6, 1.3, {fill: "#2b2f33", stroke: "#0c0d0f", w: 0.06}, 0.2);
      art.block(0, 0, w, h, "#26292d", {r: 0.7, bevel: 0.7, height: 6, gloss: 0.12});
      art.rect(0, 0, w - 1.8, h - 1.8, {stroke: "#fff", w: 0.12, op: 0.16}, 0.5);
      art.rect(0, 0, 65.6, 15.5, {fill: "#090a0c"}, 0.7);
      art.rect(0, 0, 64.5, 14.4, {fill: art.radial([[0, "#3468f2"], [0.6, "#2350d8"], [1, "#1737a6"]], {r: 0.75})}, 0.4);
      const dot = 0.62, cells = [], lit = [];
      ["PERFBOARD", "DESIGNER"].forEach((line, row) => {
        for (let col = 0; col < 16; col++) {
          const [x, y] = [-32.25 + 4.3 + col * 3.52, -7.2 + 1.35 + row * 6.1];
          cells.push(`M${x - 0.09} ${y - 0.09}h${dot * 5.2}v${dot * 8.2}h${-dot * 5.2}z`);
          lit.push(dots(line[col] ?? "", x, y, dot));
        }
      });
      art.path(cells.join(""), {fill: "#0b2690", op: 0.42});
      art.path(lit.join(""), {fill: "#f4f8ff"});
      art.shine("M-32.2 -7.2L6 -7.2L-8 7.2L-32.2 7.2Z", 0.16, 30);
    });
  },
  "w5500-lite"(art) {
    // The RJ45 socket, its mouth over the board's back edge.
    const [w, d, z] = [16.1, 25.2, -1.4];
    art.shade(0, z, w, d, 9, 0.4);
    art.rect(0, z, w, d, {fill: art.linear([[0, "#8d959d"], [0.05, "#eceff1"], [0.3, "#c9cfd5"], [0.5, "#f3f5f6"], [0.75, "#c3cad0"], [0.96, "#98a0a8"], [1, "#6d757d"]], 0), stroke: "#4e555c", w: 0.1}, 0.4);
    art.rect(0, z - d / 2 + 0.35, w, 0.7, {fill: art.linear(["#ffffff", "#8d959d"], 90)}, 0.2);
    for (const side of [-1, 1]) {
      art.rect(side * 4.4, z - 7.2, 2.5, 6.4, {fill: "#5d656d"}, 0.3);
      art.rect(side * 4.4, z - 6.9, 2, 6, {fill: art.linear(["#fbfcfd", "#a9b1b9"], 90), stroke: "#565e66", w: 0.05}, 0.3);
      art.line([[side * 7.2, z - 10.5], [side * 7.2, z + 11.8]], "#7d858d", 0.1);
    }
    art.rect(0, z + 2.2, 11.6, 8, {stroke: "#9aa2aa", w: 0.1, op: 0.8}, 0.5);
  },
  "max485-module"(art, on, api) {
    // Turned to open toward its row of pins.
    art.group({x: 12.4, turn: -90}, () => api.terminal(art, 0, 0, 2, "#1f9d68"));
  },
  "max3232-module"(art) {
    // The DB9 socket, its shell and jack posts past the board's back edge.
    art.group({y: -11.5}, () => {
      const across = angle => art.linear([[0, "#8d959d"], [0.06, "#eceff1"], [0.35, "#c9cfd5"], [0.55, "#f3f5f6"], [0.9, "#a9b1b9"], [1, "#6d757d"]], angle);
      for (const side of [-1, 1]) {
        art.rect(side * 12.5, 5.1, 5, 9.4, {fill: art.metal("nickel", 50), stroke: "#4e555c", w: 0.08}, 0.3);
        art.circle(side * 12.5, 6.4, 1.1, {fill: "#b9c0c7", stroke: "#7d858d", w: 0.08});
        art.rect(side * 9.9, 3.9, 0.6, 7, {fill: "#dfe3e7", stroke: "#4e555c", w: 0.06});
        // The post, two of its six faces showing.
        art.rect(side * 12.5, -2.3, 5.5, 4.6, {fill: across(0), stroke: "#4e555c", w: 0.08}, 0.15);
        art.line([[side * 12.5 - 1.4, -4.5], [side * 12.5 - 1.4, 0]], "#7d858d", 0.1);
        art.line([[side * 12.5 + 1.4, -4.5], [side * 12.5 + 1.4, 0]], "#7d858d", 0.1);
      }
      // Its pins, back out of the plastic and down to the board.
      for (const [count, back] of [[4, 8.8], [5, 12]]) for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * 2.77;
        art.rect(x, 6.6 + (back - 6.6) / 2, 0.66, back - 6.6, {fill: art.metal("tin", 0), stroke: "#565e66", w: 0.05}, 0.15);
      }
      art.shade(0, 3.6, 17.2, 6.3, 9, 0.3);
      art.block(0, 3.6, 17.2, 6.3, "#26292d", {r: 0.3, bevel: 0.3, gloss: 0.14});
      art.rect(0, -3, 16.9, 6, {fill: across(0), stroke: "#4e555c", w: 0.1}, 0.5);
      art.rect(0, -5.75, 16.6, 0.3, {fill: "#fff", op: 0.5});
      for (const x of [-5.5, 0, 5.5]) art.rect(x, -2.6, 1.3, 1.9, {fill: "#8d959d", op: 0.55}, 0.3);
      art.rect(0, 0.3, 30.8, 0.6, {fill: across(0), stroke: "#4e555c", w: 0.08}, 0.1);
    });
  },
  "pn532-v3"(art) {
    // The two switches that set how it's talked to, both off.
    art.group({x: -10.2, y: 9}, () => {
      for (const side of [-1, 1]) for (const way of [-1, 1]) art.rect(side * 3.7, way * 1.27, 1.5, 0.6, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.05}, 0.08);
      art.block(0, 0, 6.2, 4.9, "#26292d", {r: 0.2, bevel: 0.25, height: 2.5, gloss: 0.16});
      for (const way of [-1, 1]) {
        art.rect(-0.7, way * 0.64, 2.6, 1, {fill: "#08090a", stroke: "#4b5157", w: 0.05}, 0.1);
        art.block(-1.4, way * 0.64, 1, 0.9, "#e8c52f", {r: 0.1, bevel: 0.12, height: 0.3, gloss: 0.3});
      }
    });
  },
  "gps-neo6m": art => clockCell(art, 4.4, -5),
  "was-gps-neo6m": art => clockCell(art, -4.4, 5),
  "sim800l-evb"(art) {
    // The radio's shield carries a label; the code on it is made up.
    art.group({x: -1.6, y: 4}, () => {
      art.rect(0, 0, 15.8, 13.9, {fill: art.linear(["#fbfaf4", "#e9e7dc"], 60), stroke: "#b8b5a6", w: 0.06}, 0.2);
      const s = 15.8 / 316;
      art.path(roundRect(0, -6.65, 15.8, 0.6) + `M-7.9 -6.95h4.95v3.65h-4.95z`, {fill: "#c63849"});
      art.text("SIM", -5.4, -5, 1.7, {color: "#fff"});
      art.text("SIM800L", 2.6, -4.6, 2.2, {color: "#2f353c"});
      art.path([[19, 96, 268], [19, 112, 147], [19, 218, 119], [19, 234, 90]].map(([x, y, w]) => `M${x * s - 7.9} ${y * s - 6.95}h${w * s}v0.35h${-w * s}z`).join(""), {fill: "#40464e"});
      art.text("CE", -4, 1.5, 2, {color: "#2f353c"});
      let code = "";
      for (let row = 0; row < 10; row++) for (let col = 0; col < 10; col++) {
        const corner = (row < 3 || row > 6) && col < 3 || row < 3 && col > 6;
        if (corner ? row % 7 !== 1 || col % 7 !== 1 : (row * 7 + col * 5 + row * col) % 3 === 0) code += `M${1 + col * 0.52} ${-0.7 + row * 0.52}h0.52v0.52h-0.52z`;
      }
      art.path(code, {fill: "#22272c"});
    });
    // The big tantalum beside it.
    art.group({x: -13.7, y: 1.6, turn: 90}, () => {
      for (const side of [-1, 1]) art.rect(side * 3.9, 0, 0.9, 2.6, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.05});
      art.block(0, 0, 7.3, 4.3, "#d9a02a", {r: 0.25, bevel: 0.3, height: 3.2, gloss: 0.2});
      art.rect(-2.6, 0, 1, 3.7, {fill: "#7b3d12"});
      art.text("477", 0.9, 0, 1.9, {color: "#5a3508"});
    });
  },
  "ds3231-module"(art) {
    art.group({y: -8.2}, () => {
      for (const side of [-1, 1]) art.rect(side * 8.9, 0, 1.9, 4.2, {fill: art.metal("steel", 90), stroke: "#4a5158", w: 0.07}, 0.2);
      art.circle(0, 0, 8.35, {fill: art.linear(["#4a4f55", "#24272b"], 60), stroke: "#101214", w: 0.1});
      art.turned(0, 0, 7.75, "nickel", {height: 2.6, rim: 0.1});
      art.circle(0, 0, 6.2, {stroke: "#8b939b", w: 0.12, op: 0.7});
      // The spring over it.
      art.shade(-6.3, 0, 3.6, 3.4, 1, 0.3);
      art.path("M-9.3 -2.4L-7.4 -2.4L-4.6 -1.5L-4.6 1.5L-7.4 2.4L-9.3 2.4Z", {fill: art.metal("nickel", 90), stroke: "#4e555c", w: 0.08, join: "round"});
      art.circle(-5.4, 0, 0.55, {fill: "#8d959d", stroke: "#4e555c", w: 0.06});
      art.path("M9.3 -2.2L7.6 -2.2L6.4 -1.7L6.4 1.7L7.6 2.2L9.3 2.2Z", {fill: art.metal("nickel", 90), stroke: "#4e555c", w: 0.08, join: "round"});
    });
  },
  "pir-hc-sr501"(art) {
    const white = "#e9e9e2";
    // What shows of its circuit either side: two trimmers, its pins' regulator, capacitors.
    art.shade(0, 0, 23.6, 23.6, 4, 1);
    art.block(0, 0, 23.6, 23.6, white, {r: 1.2, bevel: 0.5, gloss: 0.5});
    art.circle(0, 0, 11.7, {fill: art.linear(["#ffffff", "#c6c6bc"], 60), stroke: "#b1b1a6", w: 0.12});
    art.circle(0, 0, 11.1, {fill: art.radial([[0, "#ffffff"], [0.35, "#f6f6f1"], [0.72, "#dadad2"], [0.92, "#b6b6ac"], [1, "#9c9c92"]], {x: 0.4, y: 0.35, r: 0.64})});
    // Rings of small lenses, each with its own light and dark side.
    [[0, 3, 1], [3, 6.1, 8], [6.1, 8.9, 16], [8.9, 10.9, 16]].forEach(([from, to, cells], ring) => {
      const [lit, dim, edges] = [[], [], []];
      if (cells === 1) {
        art.circle(0, 0, to, {fill: art.radial([[0, "#ffffff"], [0.7, "#f1f1ea"], [1, "#c9c9be"]], {x: 0.38, y: 0.33, r: 0.7}), stroke: "#adada1", w: 0.1});
        return;
      }
      for (let i = 0; i < cells; i++) {
        const at = (radius, share) => {
          const a = (i + share + ring % 2 / 2) / cells * Math.PI * 2;
          return [radius * Math.cos(a), radius * Math.sin(a)];
        };
        const [a, b] = [at(from, 0), at(to, 0)];
        edges.push(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);
        const [cx, cy] = at((from + to) / 2, 0.5), size = Math.min(to - from, 2 * Math.PI * from / cells) * 0.34;
        lit.push(circlePath(cx - size * 0.28, cy - size * 0.32, size * 0.62));
        dim.push(circlePath(cx + size * 0.2, cy + size * 0.25, size * 0.95));
      }
      art.path(dim.join(""), {fill: "#8e8e82", op: 0.24});
      art.path(lit.join(""), {fill: "#fff", op: 0.72});
      art.path(edges.join(""), {stroke: "#a3a398", w: 0.1, op: 0.8});
      art.circle(0, 0, to, {stroke: "#a3a398", w: 0.1, op: 0.75});
    });
    art.ellipse(-3.6, -4.4, 3.4, 2.3, {fill: art.radial([[0, "#fff", 0.95], [1, "#fff", 0]])});
  },
  "pam8403-module"(art) {
    // The volume control, its shaft out to the board's edge.
    art.group({x: -1.6, y: 9}, () => {
      art.shade(0, 0, 11.6, 9.4, 6, 0.5);
      art.block(0, 0, 11.6, 9.4, "#17776a", {r: 0.5, bevel: 0.45, gloss: 0.18});
      art.shade(8.6, 0, 5.6, 6, 4, 0.2);
      art.rect(6.2, 0, 1.4, 9.9, {fill: art.metal("nickel", 90), stroke: "#4e555c", w: 0.08}, 0.15);
      for (const side of [-1, 1]) art.rect(4.7, side * 3, 2.6, 0.7, {fill: "#d3d8dd", stroke: "#626a72", w: 0.05}, 0.1);
      thread(art, 6.9, 0, 2.2, 6.8);
      knurled(art, 9.1, 0, 2.4, 5.8);
      let grooves = "";
      for (let i = 0; i < 13; i++) grooves += `M9.4 ${-2.58 + i * 0.43}L11.2 ${-2.58 + i * 0.43}`;
      art.path(grooves, {stroke: "#59616a", w: 0.1, op: 0.6});
    });
  },
  "relay-module"(art, on, api) {
    api.terminal(art, 0, -20.4, 3, "#1f5fc0", {front: -1});
    art.group({y: -4.2}, () => {
      art.shade(0, 0, 15.2, 19, 9, 0.5);
      art.block(0, 0, 15.2, 19, "#2566c9", {r: 0.5, bevel: 0.55, gloss: 0.2});
      art.rect(0, 0, 12.6, 16.4, {stroke: "#8fb5ee", w: 0.1, op: 0.45}, 0.3);
      art.circle(5.6, -7.6, 0.6, {fill: "#1a4c9a", stroke: "#7ea7e6", w: 0.1});
    });
  },
};
EXTRAS["oled-ssd1306-i2c"] = EXTRAS["oled-ssd1306-spi"] = EXTRAS.oled;

/** A threaded bushing lying along x from `x`, seen from the side. */
export function thread(art, x, y, length, across, kind = "nickel") {
  const [bright, own, second, dark, deep] = METALS[kind];
  art.rect(x + length / 2, y, length, across, {fill: art.linear([[0, deep], [0.18, own], [0.36, bright], [0.55, second], [0.8, dark], [1, darker(deep, 0.3)]], 90), stroke: darker(deep, 0.45), w: 0.08});
  let turns = "";
  for (let at = 0.45; at < length - 0.2; at += 0.62) turns += `M${x + at} ${y - across / 2}l0.22 ${across}`;
  art.path(turns, {stroke: darker(deep, 0.35), w: 0.16, op: 0.75});
}

/** A knurled shaft's end past its bushing. */
export function knurled(art, x, y, length, across, kind = "aluminium") {
  const [bright, own, second, dark, deep] = METALS[kind];
  const from = x, w = length;
  art.rect(from + w / 2, y, w, across, {fill: art.linear([[0, deep], [0.2, own], [0.38, bright], [0.56, second], [0.82, dark], [1, deep]], 90), stroke: darker(deep, 0.45), w: 0.08}, 0.12);
}

// The pins' joints, pin 1's square, and what the board itself has printed on it.
function base(art, look, print, {width, height, mask, pins, x = 0, z = 0, r, seed}) {
  circuit(art, x, z, width, height, mask, {r, seed});
  print?.();
  for (const {x: px, z: pz, r: hole, ring} of look.drills ?? []) art.drill(px, pz, hole, ring);
  pins.forEach((pin, i) => art.joint(pin.x, pin.z, {square: i === 0}));
}

/** A breakout module, from its look in the 3D viewer. */
export function drawModule(look, {id, width, height, size, pins, mask}, api) {
  const art = new Art(width, height, {size});
  const on = new BoardArt(art);
  const {overhang = 0, corner = 0.6} = look;
  // The same board as before its footprint was corrected, but for what differs.
  const name = id.replace(/^was-/, "");
  const edge = 0.08;
  // A socket reaches past its board's back edge over nothing.
  base(art, look, () => {
    on.fanOut(pins, 0, 0, width * 0.5, height * 0.5);
    look.print?.(boardPrint(on));
  }, {width: width - edge, height: height - overhang - edge, z: overhang / 2, mask, pins, r: corner, seed: name});
  look.parts?.(on);
  (EXTRAS[id] ?? EXTRAS[name])?.(art, on, api);
  on.finish();
  const body = roundRect(0, overhang / 2, width, height - overhang, corner);
  return {art, shape: overhang ? body + roundRect(0, 0, look.socketWidth, height, 0.3) : body};
}

/** A dev board, its pins' names left to the board that prints them (src/board-render/). */
export function drawDevBoard(look, {id, span, length, pins, edge}) {
  const {side, end: past, socketEnd, proud} = edge;
  const [width, depth] = [span + 2 * side, length + 2 * past + socketEnd], end = depth / 2;
  const art = new Art(width, depth + 2 * proud);
  const on = new BoardArt(art);
  const middle = -socketEnd / 2;
  const spots = pins.map(({x, z}) => ({x, z: z - middle}));
  base(art, {drills: look.drills?.(end)}, () => {
    for (const sign of [-1, 1]) on.fanOut(spots.filter(({x}) => x * sign > 0), 0, 0, width * 0.3, depth * 0.45);
    look.print?.(boardPrint(on), end);
  }, {width: width - 0.1, height: depth - 0.1, mask: look.mask, pins: spots, r: 0.9, seed: id});
  look.parts(on, end);
  on.finish();
  return {art};
}
