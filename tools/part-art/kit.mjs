// What the parts' pictures are drawn with: an SVG written shape by shape in millimetres, and the
// materials they share (moulded plastic, plated and brushed metal, glass, solder), all lit the same
// way, from above and a little to the top left. Gradients only, no filters: the pictures are drawn on
// a canvas and by the MCP server's own SVG renderer too.

// One hole pitch is 50 drawing px and 2.54 mm.
export const PITCH = 2.54;
export const PX_PER_MM = 50 / PITCH;

const num = n => String(Math.round(n * 100) / 100).replace(/^(-?)0\./, "$1.").replace(/^-?0$/, "0");
const escape = text => String(text).replace(/[&<>"]/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"})[ch]);

// --- Colours ---

const rgb = hex => {
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
};
const hex = channels => "#" + channels.map(c => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("");
/** `a` with `share` of `b` mixed in. */
export const mix = (a, b, share) => {
  const from = rgb(a), to = rgb(b);
  return hex(from.map((c, i) => c + (to[i] - c) * share));
};
export const lighter = (color, by) => mix(color, "#ffffff", by);
export const darker = (color, by) => mix(color, "#000000", by);

// --- Materials ---

export const EPOXY = "#25282c";
export const PRINT = "#c3c9cf";
export const SILK = "#eef1f4";

// A sheet of metal lit from its first end: bright, then its own colour with a second reflection in it.
export const METALS = {
  nickel: ["#fbfcfd", "#c6ccd2", "#e9edf0", "#a7aeb6", "#8a929b"],
  tin: ["#ffffff", "#d3d8dd", "#eef1f3", "#b1b8bf", "#949ca5"],
  steel: ["#eef1f4", "#aab1b9", "#d3d8dd", "#8b939c", "#6d757e"],
  aluminium: ["#ffffff", "#cfd4d9", "#f3f5f7", "#b9c0c7", "#9aa2ab"],
  gold: ["#fff3c4", "#e4b855", "#f8dc92", "#b98a2e", "#8a611a"],
  brass: ["#fff0bd", "#d9ac4c", "#f1d183", "#a97b28", "#7c5617"],
  copper: ["#ffd9b8", "#d98a4e", "#f3b380", "#a85f2b", "#7d4218"],
  black: ["#5b6168", "#2d3135", "#444a50", "#1b1e21", "#101214"],
};
const METAL_STOPS = [0, 0.28, 0.5, 0.78, 1];

export class Art {
  /** A picture `width` × `height` mm, its origin in its middle unless `left` and `top` say where it starts. */
  constructor(width, height, {left = -width / 2, top = -height / 2, size} = {}) {
    Object.assign(this, {width, height, left, top});
    // Its size in drawing px, given where it has to match its body's box to the last digit.
    this.size = size ?? [width * PX_PER_MM, height * PX_PER_MM];
    this.defs = [];
    this.ids = new Map();
    this.out = [];
  }

  // --- Paints ---

  define(markup) {
    let id = this.ids.get(markup);
    if (!id) {
      id = `g${this.ids.size.toString(36)}`;
      this.ids.set(markup, id);
      this.defs.push(markup.replace("ID", id));
    }
    return `url(#${id})`;
  }

  stops(stops) {
    const all = stops.map((stop, i) => Array.isArray(stop) ? stop : [i / (stops.length - 1), stop]);
    return all.map(([at, color, opacity]) => `<stop offset="${num(at)}" stop-color="${color}"${opacity === undefined ? "" : ` stop-opacity="${num(opacity)}"`}/>`).join("");
  }

  /** Across a shape's own box: `angle` 0 left to right, 90 top to bottom, 45 corner to corner. A stop is a
   *  colour, or [where, colour, opacity]. */
  linear(stops, angle = 90) {
    const a = angle * Math.PI / 180, [dx, dy] = [Math.cos(a) / 2, Math.sin(a) / 2];
    const grow = 1 / Math.max(Math.abs(dx * 2), Math.abs(dy * 2));
    const [x, y] = [dx * grow, dy * grow];
    return this.define(`<linearGradient id="ID" x1="${num(0.5 - x)}" y1="${num(0.5 - y)}" x2="${num(0.5 + x)}" y2="${num(0.5 + y)}">${this.stops(stops)}</linearGradient>`);
  }

  /** From a point in a shape's own box out: its middle, or toward the light with `x`, `y`. */
  radial(stops, {x = 0.5, y = 0.5, r = 0.5} = {}) {
    return this.define(`<radialGradient id="ID" cx="${num(x)}" cy="${num(y)}" r="${num(r)}">${this.stops(stops)}</radialGradient>`);
  }

  metal(kind = "nickel", angle = 60) {
    return this.linear(METALS[kind].map((color, i) => [METAL_STOPS[i], color]), angle);
  }

  // --- Shapes ---

  attrs({fill, stroke, w, op, cap, join, dash, rule, transform}) {
    return [
      ` fill="${fill ?? "none"}"`,
      stroke ? ` stroke="${stroke}" stroke-width="${num(w ?? 0.12)}"` : "",
      op !== undefined ? ` opacity="${num(op)}"` : "",
      cap ? ` stroke-linecap="${cap}"` : "", join ? ` stroke-linejoin="${join}"` : "", dash ? ` stroke-dasharray="${dash}"` : "",
      rule ? ` fill-rule="${rule}"` : "", transform ? ` transform="${transform}"` : "",
    ].join("");
  }

  raw(markup) {
    this.out.push(markup);
    return this;
  }

  /** Round its middle, as everything here is placed. */
  rect(x, y, w, h, style, r = 0) {
    const round = Math.min(r, w / 2, h / 2);
    return this.raw(`<rect x="${num(x - w / 2)}" y="${num(y - h / 2)}" width="${num(w)}" height="${num(h)}"${round > 0 ? ` rx="${num(round)}"` : ""}${this.attrs(style)}/>`);
  }

  circle(x, y, r, style) {
    return this.raw(`<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}"${this.attrs(style)}/>`);
  }

  ellipse(x, y, rx, ry, style) {
    return this.raw(`<ellipse cx="${num(x)}" cy="${num(y)}" rx="${num(rx)}" ry="${num(ry)}"${this.attrs(style)}/>`);
  }

  path(d, style) {
    return this.raw(`<path d="${d.replace(/-?\d*\.?\d+(e-?\d+)?/gi, n => num(Number(n))).replace(/\s+/g, " ")}"${this.attrs(style)}/>`);
  }

  poly(points, style) {
    return this.path(`M${points.map(([x, y]) => `${num(x)} ${num(y)}`).join("L")}Z`, style);
  }

  line(points, stroke, w, more = {}) {
    return this.path(`M${points.map(([x, y]) => `${num(x)} ${num(y)}`).join("L")}`, {stroke, w, cap: "round", join: "round", ...more});
  }

  /** Several shapes moved, turned (degrees clockwise) or faded together. */
  group({x = 0, y = 0, turn = 0, op, scale, clip}, draw) {
    const transform = [x || y ? `translate(${num(x)} ${num(y)})` : "", turn ? `rotate(${num(turn)})` : "", scale ? `scale(${num(scale)})` : ""].join("");
    const clipping = clip ? ` clip-path="${this.define(`<clipPath id="ID"><path d="${clip}"/></clipPath>`)}"` : "";
    this.raw(`<g${transform ? ` transform="${transform}"` : ""}${op === undefined ? "" : ` opacity="${num(op)}"`}${clipping}>`);
    draw(this);
    return this.raw("</g>");
  }

  /** In a line of its own, no wider than `width`. */
  text(text, x, y, size, {color = SILK, weight = 700, turn = 0, anchor = "middle", width, op, spacing} = {}) {
    // Arial's average, a little over for capitals and figures.
    const wide = [...String(text)].reduce((sum, ch) => sum + (/[iljtf.,:;|!'()\s-]/.test(ch) ? 0.32 : /[mwMW@]/.test(ch) ? 0.88 : /[A-Z0-9]/.test(ch) ? 0.68 : 0.56), 0);
    const fit = width ? Math.min(size, width / Math.max(0.1, wide)) : size;
    return this.raw(`<text x="${num(x)}" y="${num(y + fit * 0.36)}" font-family="Arial,sans-serif" font-size="${num(fit)}"${weight === 400 ? "" : ` font-weight="${weight}"`}`
      + ` fill="${color}"${anchor === "start" ? "" : ` text-anchor="${anchor}"`}${op === undefined ? "" : ` opacity="${num(op)}"`}${spacing ? ` letter-spacing="${num(spacing)}"` : ""}`
      + `${turn ? ` transform="rotate(${num(turn)} ${num(x)} ${num(y)})"` : ""}>${escape(text)}</text>`);
  }

  /** The same small thing in many places (a pin's joint, a chip's leg): drawn once round its middle, named by
   *  `key`, and used at each. */
  repeated(key, x, y, draw) {
    let id = this.ids.get(key);
    if (!id) {
      id = `u${this.ids.size.toString(36)}`;
      this.ids.set(key, id);
      const {out} = this;
      this.out = [];
      draw(this);
      this.defs.push(`<g id="${id}">${this.out.join("")}</g>`);
      this.out = out;
    }
    return this.raw(`<use href="#${id}" x="${num(x)}" y="${num(y)}"/>`);
  }

  // --- Light and shade ---

  /** The shadow something `height` mm high throws on what it stands on, before it's drawn itself. */
  shade(x, y, w, h, height = 1, r = 0.2, strength = 1) {
    const off = Math.min(1.6, 0.1 + height * 0.11);
    this.rect(x + off * 0.45, y + off * 0.65, w + off * 0.9, h + off * 0.9, {fill: "#000", op: 0.13 * strength}, r + off * 0.5);
    return this.rect(x + off * 0.4, y + off * 0.6, w + off * 0.25, h + off * 0.25, {fill: "#000", op: 0.24 * strength}, r + off * 0.2);
  }

  shadeRound(x, y, r, height = 1, strength = 1) {
    const off = Math.min(1.8, 0.1 + height * 0.11);
    this.circle(x + off * 0.45, y + off * 0.65, r + off * 0.45, {fill: "#000", op: 0.13 * strength});
    return this.circle(x + off * 0.4, y + off * 0.6, r + off * 0.12, {fill: "#000", op: 0.24 * strength});
  }

  /** A moulded block: its sides falling away round a lit top, `bevel` mm wide. */
  block(x, y, w, h, color, {r = 0.3, bevel = 0.3, height = 0, gloss = 0.12, edge} = {}) {
    if (height) this.shade(x, y, w, h, height, r);
    this.rect(x, y, w, h, {fill: this.linear([lighter(color, 0.24), color, darker(color, 0.38)], 60), stroke: edge ?? darker(color, 0.55), w: 0.1}, r);
    const [iw, ih] = [w - 2 * bevel, h - 2 * bevel];
    if (iw > 0 && ih > 0) {
      this.rect(x, y, iw, ih, {fill: this.linear([lighter(color, gloss), lighter(color, gloss * 0.3), darker(color, 0.1)], 60)}, Math.max(0, r - bevel * 0.6));
    }
    return this;
  }

  /** The same, turned: a round top with its edge falling away. */
  drum(x, y, r, color, {bevel = 0.35, height = 0, gloss = 0.14} = {}) {
    if (height) this.shadeRound(x, y, r, height);
    this.circle(x, y, r, {fill: this.linear([lighter(color, 0.34), color, darker(color, 0.45)], 60), stroke: darker(color, 0.6), w: 0.1});
    return this.circle(x, y, Math.max(0.05, r - bevel), {fill: this.linear([lighter(color, gloss), color, darker(color, 0.14)], 60)});
  }

  /** A turned metal top: light and dark fans round its middle, as it shows when it's faced on a lathe. */
  turned(x, y, r, kind = "aluminium", {height = 0, rim = 0.12} = {}) {
    if (height) this.shadeRound(x, y, r, height);
    const [bright, own, second, dark, deep] = METALS[kind];
    this.circle(x, y, r, {fill: this.linear([bright, own, dark, deep], 60), stroke: darker(deep, 0.45), w: 0.1});
    const inner = r * (1 - rim);
    this.circle(x, y, inner, {fill: this.linear([own, second, own, dark], 100)});
    // Two bright fans opposite each other, and two fainter across them.
    const fan = (from, to, color, op) => {
      const at = degrees => [x + inner * Math.cos(degrees * Math.PI / 180), y + inner * Math.sin(degrees * Math.PI / 180)];
      for (const turn of [0, 180]) {
        const [a, b] = [at(from + turn), at(to + turn)];
        this.path(`M${x} ${y}L${a[0]} ${a[1]}A${inner} ${inner} 0 0 1 ${b[0]} ${b[1]}Z`, {fill: color, op});
      }
    };
    fan(205, 250, "#ffffff", 0.34);
    fan(214, 241, "#ffffff", 0.3);
    fan(292, 330, darker(deep, 0.2), 0.16);
    return this;
  }

  /** A domed head with a slot (or a cross) in it. */
  screw(x, y, r, kind = "nickel", {turn = 35, cross = false, height = 0.6} = {}) {
    if (height) this.shadeRound(x, y, r, height);
    const [bright, own, , dark, deep] = METALS[kind];
    this.circle(x, y, r, {fill: this.radial([bright, [0.45, own], [0.85, dark], [1, deep]], {x: 0.36, y: 0.3, r: 0.75}), stroke: darker(deep, 0.5), w: 0.1});
    return this.group({x, y, turn}, () => {
      for (const across of cross ? [0, 90] : [0]) this.group({turn: across}, () => {
        const [l, w] = cross ? [r * 1.1, r * 0.26] : [r * 1.86, r * 0.3];
        this.rect(0, 0, l, w, {fill: darker(deep, 0.62)}, cross ? w * 0.2 : 0);
        this.rect(0, w * 0.55, l * 0.98, w * 0.16, {fill: bright, op: 0.7});
      });
    });
  }

  /** The end of a square pin standing up, cut to a point. */
  pin(x, y, size = 0.64, kind = "gold", {height = 1.4} = {}) {
    const h = size / 2, [bright, own, second, dark, deep] = METALS[kind];
    return this.repeated(`pin:${size}:${kind}:${height}`, x, y, () => {
      if (height) this.shade(0, 0, size, size, height, 0, 0.9);
      this.rect(0, 0, size, size, {fill: own, stroke: darker(deep, 0.35), w: 0.07});
      this.poly([[-h, -h], [h, -h], [0, 0]], {fill: bright});
      this.poly([[-h, -h], [0, 0], [-h, h]], {fill: second});
      this.poly([[h, -h], [h, h], [0, 0]], {fill: dark});
      this.poly([[-h, h], [0, 0], [h, h]], {fill: deep});
      this.rect(0, 0, size * 0.34, size * 0.34, {fill: lighter(bright, 0.2)});
    });
  }

  /** A pin through a board and soldered: its pad, the solder's cone, the pin's end. */
  joint(x, y, {r = 1, square = false} = {}) {
    return this.repeated(`joint:${r}:${square}`, x, y, () => {
      const pad = {fill: this.metal("gold", 60), stroke: "#6f4e14", w: 0.07};
      if (square) this.rect(0, 0, r * 1.86, r * 1.86, pad, 0.12);
      else this.circle(0, 0, r, pad);
      this.circle(0, 0, r * 0.78, {fill: this.radial(["#ffffff", [0.4, "#d7dce1"], [0.8, "#98a0a9"], [1, "#6d757e"]], {x: 0.36, y: 0.3, r: 0.74}), stroke: "#565e67", w: 0.05});
      this.rect(0, 0, 0.56, 0.56, {fill: this.linear(["#fdeebc", "#c79a3c"], 45), stroke: "#7c5a1a", w: 0.05}, 0.06);
    });
  }

  /** A hole drilled through, plated when it has a ring. */
  drill(x, y, r, ring = 0) {
    if (ring) this.circle(x, y, r + ring, {fill: this.metal("gold", 60), stroke: "#6f4e14", w: 0.06});
    this.circle(x, y, r, {fill: "#0a0f0d"});
    return this.path(`M${x - r * 0.94} ${y - r * 0.2}A${r} ${r} 0 0 1 ${x + r * 0.5} ${y - r * 0.85}`, {stroke: "#000", w: r * 0.22, op: 0.55});
  }

  /** Light off something glossy: a soft streak, `strength` at its brightest. */
  shine(d, strength = 0.35, angle = 90) {
    return this.path(d, {fill: this.linear([[0, "#fff", strength], [1, "#fff", 0]], angle)});
  }

  // --- The file ---

  svg() {
    const [w, h] = this.size.map(n => Math.round(n * 1000) / 1000);
    const [sx, sy] = [w / this.width, h / this.height];
    const at = n => String(Math.round(n * 10000) / 10000);
    const scale = Math.abs(sx - sy) < 0.0001 * sx ? at(sx) : `${at(sx)} ${at(sy)}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`
      + (this.defs.length ? `<defs>${this.defs.join("")}</defs>` : "")
      + `<g transform="scale(${scale}) translate(${at(-this.left)} ${at(-this.top)})">${this.out.join("")}</g></svg>\n`;
  }
}

/** The outline of a box round (x, y), its corners cut round, as path data. */
export function roundRect(x, y, w, h, r = 0) {
  const [l, t] = [x - w / 2, y - h / 2], c = Math.min(r, w / 2, h / 2);
  if (!c) return `M${num(l)} ${num(t)}h${num(w)}v${num(h)}h${num(-w)}z`;
  const q = (dx, dy) => `a${num(c)} ${num(c)} 0 0 1 ${num(dx)} ${num(dy)}`;
  return `M${num(l + c)} ${num(t)}h${num(w - 2 * c)}${q(c, c)}v${num(h - 2 * c)}${q(-c, c)}h${num(2 * c - w)}${q(-c, -c)}v${num(2 * c - h)}${q(c, -c)}z`;
}

export const circlePath = (x, y, r) => `M${num(x - r)} ${num(y)}a${num(r)} ${num(r)} 0 1 1 ${num(2 * r)} 0a${num(r)} ${num(r)} 0 1 1 ${num(-2 * r)} 0z`;

/** Numbers that look picked at random and come out the same every time. */
export function dice(seed) {
  let state = [...String(seed)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    state = Math.imul(state ^ state >>> 15, 2246822519) + 0x6d2b79f5 >>> 0;
    return ((state ^ state >>> 13) >>> 0) / 4294967296;
  };
}
