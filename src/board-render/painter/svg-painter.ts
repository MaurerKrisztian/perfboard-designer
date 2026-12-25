import {estimateTextWidth, fontFamily} from "./fonts";
import {Font, GroupOptions, IconSize, Paint, Painter, PathData, Point, ShapeStyle, Stamp, Stroke, TextStyle} from "./painter";

// A Painter that writes an SVG document, as a string: no DOM, so it runs anywhere (browser,
// Node, Cloudflare Workers). Gradients, clip paths, stamps and icons go into <defs> once and are
// referenced by id; ids start with `idPrefix`, so several of these SVGs can share one HTML page.

// An icon's SVG source, by file name ("resistor.svg"); undefined when it isn't available.
export type SvgIcons = (icon: string) => string | undefined;

export interface SvgPainterOptions {
  icons?: SvgIcons;
  idPrefix?: string;
  // For a picture of part of a drawing: only what reaches this box is written.
  window?: Box;
}

// A box, in drawing px.
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Where a group puts what's drawn in it: x' = a x + c y + e, y' = b x + d y + f.
type Matrix = readonly [a: number, b: number, c: number, d: number, e: number, f: number];

// The same with another group inside it.
function inside([a, b, c, d, e, f]: Matrix, {flipX, translate: [tx, ty] = [0, 0], rotate = 0, scale = 1}: GroupOptions): Matrix {
  const mirror = flipX === undefined ? 1 : -1;
  const cos = Math.cos(rotate) * scale, sin = Math.sin(rotate) * scale;
  const [ga, gb, gc, gd, ge, gf] = [mirror * cos, sin, -mirror * sin, cos, mirror * tx + (flipX ?? 0), ty];
  return [a * ga + c * gb, b * ga + d * gb, a * gc + c * gd, b * gc + d * gd, a * ge + c * gf + e, b * ge + d * gf + f];
}

const num = (n: number) => String(Math.round(n * 100) / 100);

const escapeXml = (text: string) => text.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);

// Colours can come from a project file, which anyone can write, and the SVG may be served as is:
// only plain colour syntax ("#b7733b", "red", "rgba(2,6,23,0.9)") gets in, never markup or url().
const COLOR = /^(?!url)[#a-z0-9\s(),.%-]+$/i;
const safeColor = (color: string) => COLOR.test(color) ? color : "none";

// An icon's own size, from its root <svg>'s width and height, else its viewBox.
function readIconSize(svg: string): IconSize | undefined {
  const root = /<svg\b[^>]*>/i.exec(svg)?.[0];
  if (!root) return undefined;
  const attr = (name: string) => new RegExp(`\\s${name}="([\\d.]+)(px)?"`).exec(root)?.[1];
  const width = Number(attr("width")), height = Number(attr("height"));
  if (width > 0 && height > 0) return {width, height};
  const viewBox = /\sviewBox="([^"]+)"/.exec(root)?.[1]?.trim().split(/[\s,]+/).map(Number);
  return viewBox && viewBox[2] > 0 && viewBox[3] > 0 ? {width: viewBox[2], height: viewBox[3]} : undefined;
}

export class SvgPainter implements Painter {
  private out: string[] = [];
  private readonly defs: string[] = [];
  private readonly ids = new Map<string, string>();
  private nextId = 0;
  private readonly iconSizes = new Map<string, IconSize | undefined>();
  private window: Box | undefined;
  private at: Matrix = [1, 0, 0, 1, 0, 0];

  constructor(private readonly options: SvgPainterOptions = {}) {
    this.window = options.window;
  }

  // Whether a shape drawn here, between these corners and `room` round them, reaches the window.
  private shows(x1: number, y1: number, x2: number, y2: number, room = 0): boolean {
    if (!this.window) return true;
    const [a, b, c, d, e, f] = this.at;
    const corners = [[x1 - room, y1 - room], [x2 + room, y1 - room], [x1 - room, y2 + room], [x2 + room, y2 + room]];
    const xs = corners.map(([x, y]) => a * x + c * y + e), ys = corners.map(([x, y]) => b * x + d * y + f);
    const {x, y, w, h} = this.window;
    return Math.min(...xs) <= x + w && Math.max(...xs) >= x && Math.min(...ys) <= y + h && Math.max(...ys) >= y;
  }

  private showsAll(points: Point[], stroke?: Stroke): boolean {
    if (!this.window) return true;
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    return this.shows(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), stroke?.width);
  }

  // The finished document, `width` × `height` drawing pixels shown at `scale`.
  // (left, top): where the picture starts, for one that shows more than the board's own area.
  toSvg(width: number, height: number, scale = 1, left = 0, top = 0): string {
    const defs = this.defs.length ? `<defs>${this.defs.join("")}</defs>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${num(left)} ${num(top)} ${num(width)} ${num(height)}" width="${num(width * scale)}" height="${num(height * scale)}">`
      + `${defs}<g stroke-miterlimit="10">${this.out.join("")}</g></svg>`;
  }

  circle(cx: number, cy: number, r: number, style: ShapeStyle) {
    if (!this.shows(cx - r, cy - r, cx + r, cy + r, style.stroke?.width)) return;
    this.out.push(`<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}"${this.styleAttrs(style)}/>`);
  }

  arc(cx: number, cy: number, r: number, start: number, end: number, style: ShapeStyle) {
    if (!this.shows(cx - r, cy - r, cx + r, cy + r, style.stroke?.width)) return;
    const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
    const large = end - start > Math.PI ? 1 : 0;
    this.writePath(`M ${num(x1)} ${num(y1)} A ${num(r)} ${num(r)} 0 ${large} 1 ${num(x2)} ${num(y2)} Z`, style);
  }

  rect(x: number, y: number, w: number, h: number, style: ShapeStyle, cornerRadius = 0) {
    if (!this.shows(x, y, x + w, y + h, style.stroke?.width)) return;
    const r = Math.min(cornerRadius, w / 2, h / 2);
    const rounded = r > 0 ? ` rx="${num(r)}"` : "";
    this.out.push(`<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${rounded}${this.styleAttrs(style)}/>`);
  }

  line(points: Point[], stroke: Stroke) {
    // From the first leg that reaches the window to the last (a dashed line whole, to keep its dashes in place).
    const legs = points.slice(1).map((point, i) => this.showsAll([points[i], point], stroke));
    const first = legs.indexOf(true);
    if (first < 0) return;
    const shown = stroke.dash ? points : points.slice(first, legs.lastIndexOf(true) + 2);
    this.out.push(`<polyline points="${shown.map(p => `${num(p.x)},${num(p.y)}`).join(" ")}"${this.styleAttrs({stroke})}/>`);
  }

  polygon(points: Point[], style: ShapeStyle) {
    if (points.length < 3 || !this.showsAll(points, style.stroke)) return;
    this.out.push(`<polygon points="${points.map(p => `${num(p.x)},${num(p.y)}`).join(" ")}"${this.styleAttrs(style)}/>`);
  }

  path(d: PathData, style: ShapeStyle) {
    // Not read: whatever it draws, arcs and all, is within twice its biggest number of the origin.
    const reach = 2 * Math.max(0, ...(this.window ? d.match(/[\d.]+/g) ?? [] : []).map(Number));
    if (this.shows(-reach, -reach, reach, reach, style.stroke?.width)) this.writePath(d, style);
  }

  private writePath(d: PathData, style: ShapeStyle) {
    this.out.push(`<path d="${d}"${this.styleAttrs(style)}/>`);
  }

  text(text: string, x: number, y: number, style: TextStyle) {
    const {font} = style;
    // Its width is only estimated: twice that is room enough.
    const wide = 2 * estimateTextWidth(text, font);
    if (!text || !this.shows(x - wide, y - font.size, x + wide, y + font.size, style.halo?.width)) return;
    const anchor = style.align === "center" ? "middle" : style.align === "right" ? "end" : "start";
    const attrs = [
      `x="${num(x)}"`, `y="${num(y)}"`,
      `font-family="${fontFamily(font)}"`, `font-size="${num(font.size)}"`,
      ...(font.weight && font.weight !== 400 ? [`font-weight="${font.weight}"`] : []),
      `fill="${safeColor(style.color)}"`,
      ...(anchor !== "start" ? [`text-anchor="${anchor}"`] : []),
      ...(style.baseline === "middle" ? [`dominant-baseline="central"`] : []),
      ...(style.halo ? [
        `stroke="${safeColor(style.halo.color)}"`, `stroke-width="${num(style.halo.width)}"`,
        `stroke-linejoin="round"`, `paint-order="stroke"`,
      ] : []),
      ...(style.maxWidth !== undefined && estimateTextWidth(text, font) > style.maxWidth
        ? [`textLength="${num(style.maxWidth)}"`, `lengthAdjust="spacingAndGlyphs"`] : []),
    ];
    this.out.push(`<text ${attrs.join(" ")}>${escapeXml(text)}</text>`);
  }

  measureText(text: string, font: Font): number {
    return estimateTextWidth(text, font);
  }

  iconSize(icon: string): IconSize | undefined {
    if (!this.iconSizes.has(icon)) {
      const svg = this.options.icons?.(icon);
      this.iconSizes.set(icon, svg ? readIconSize(svg) : undefined);
    }
    return this.iconSizes.get(icon);
  }

  image(icon: string, x: number, y: number, w: number, h: number): boolean {
    const size = this.iconSize(icon);
    const svg = this.options.icons?.(icon);
    if (!size || !svg) return false;
    if (!this.shows(x, y, x + w, y + h)) return true;
    // Each icon once, as a <symbol> holding it as an image: stretched to the box like drawImage,
    // and kept apart from the document, so ids inside different icons can't clash.
    const id = this.defineOnce(`icon:${icon}`, id =>
      `<symbol id="${id}" viewBox="0 0 ${num(size.width)} ${num(size.height)}" preserveAspectRatio="none">`
      + `<image width="${num(size.width)}" height="${num(size.height)}" href="data:image/svg+xml,${encodeURIComponent(svg)}"/></symbol>`);
    this.out.push(`<use href="#${id}" x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"/>`);
    return true;
  }

  group(options: GroupOptions, draw: () => void) {
    const transform = [
      options.flipX !== undefined ? `translate(${num(options.flipX)} 0) scale(-1 1)` : "",
      options.translate ? `translate(${num(options.translate[0])} ${num(options.translate[1])})` : "",
      options.rotate ? `rotate(${num((options.rotate * 180) / Math.PI)})` : "",
      options.scale !== undefined && options.scale !== 1 ? `scale(${num(options.scale)})` : "",
    ].filter(Boolean).join(" ");
    const attrs = [
      transform ? `transform="${transform}"` : "",
      options.opacity !== undefined && options.opacity !== 1 ? `opacity="${num(options.opacity)}"` : "",
      options.clip ? `clip-path="url(#${this.defineOnce(`clip:${options.clip}`, id => `<clipPath id="${id}"><path d="${options.clip}"/></clipPath>`)})"` : "",
    ].filter(Boolean).join(" ");
    const {at, out} = this;
    const start = out.push(attrs ? `<g ${attrs}>` : "<g>");
    if (this.window) this.at = inside(at, options);
    draw();
    this.at = at;
    if (this.window && out.length === start) out.pop();
    else out.push("</g>");
  }

  stamp(stamp: Stamp, points: Point[]) {
    if (!points.length) return;
    const id = this.defineOnce(`stamp:${stamp.id}`, id => `<g id="${id}">${this.capture(() => stamp.draw(this))}</g>`);
    for (const p of points) {
      if (this.shows(p.x, p.y, p.x, p.y, stamp.radius)) this.out.push(`<use href="#${id}" x="${num(p.x)}" y="${num(p.y)}"/>`);
    }
  }

  // What `draw` paints, as markup, instead of adding it to the document: all of it, wherever it goes.
  private capture(draw: () => void): string {
    const {out, window} = this;
    this.out = [];
    this.window = undefined;
    draw();
    const inner = this.out.join("");
    this.out = out;
    this.window = window;
    return inner;
  }

  // The id of a def, writing it the first time it's asked for.
  private defineOnce(key: string, write: (id: string) => string): string {
    let id = this.ids.get(key);
    if (!id) {
      id = `${this.options.idPrefix ?? "b"}${this.nextId++}`;
      this.ids.set(key, id);
      this.defs.push(write(id));
    }
    return id;
  }

  private paint(paint: Paint): string {
    if (typeof paint === "string") return safeColor(paint);
    const key = `grad:${JSON.stringify(paint)}`;
    const [tag, place] = paint.kind === "radial"
      ? ["radialGradient", `cx="${num(paint.cx)}" cy="${num(paint.cy)}" r="${num(paint.r)}"`]
      : ["linearGradient", `x1="${num(paint.x1)}" y1="${num(paint.y1)}" x2="${num(paint.x2)}" y2="${num(paint.y2)}"`];
    return `url(#${this.defineOnce(key, id =>
      `<${tag} id="${id}" gradientUnits="userSpaceOnUse" ${place}>`
      + paint.stops.map(s => `<stop offset="${num(s.offset)}" stop-color="${safeColor(s.color)}"/>`).join("")
      + `</${tag}>`)})`;
  }

  private styleAttrs({fill, stroke}: ShapeStyle): string {
    let attrs = ` fill="${fill ? this.paint(fill) : "none"}"`;
    if (stroke) {
      attrs += ` stroke="${this.paint(stroke.paint)}" stroke-width="${num(stroke.width)}"`;
      if (stroke.cap && stroke.cap !== "butt") attrs += ` stroke-linecap="${stroke.cap}"`;
      if (stroke.join && stroke.join !== "miter") attrs += ` stroke-linejoin="${stroke.join}"`;
      if (stroke.dash?.length) attrs += ` stroke-dasharray="${stroke.dash.join(" ")}"`;
    }
    return attrs;
  }
}
