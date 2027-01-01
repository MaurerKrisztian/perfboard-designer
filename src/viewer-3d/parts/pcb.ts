import {Group, MeshStandardMaterial} from "three";
import {MODULE_BOARD_THICKNESS} from "../../parts/part-geometry";
import {fitFont, ink, LABEL_FONT, paintedTexture, SceneKit} from "../scene-kit";
import {arc, circle, lathe, Outline, prism, sheet} from "../shapes";
import {PinSpot} from "./header-pins";

// A module's own circuit board: fibreglass showing at its edges between two coats of solder mask, drilled
// right through, its tracks and white print painted on top. What stands on it is pcb-parts.ts's.

const FIBREGLASS = "#a8946a";
const COAT = 0.05;
// The mask's sheen: any glossier and a black board looks grey from straight above.
const SHEEN = 0.64;
export const SILK = "#eef1f4";

/** A hole drilled through a board, its plating `ring` mm wide round it when it's plated. */
export interface Drill extends PinSpot {
  r: number;
  ring?: number;
}

/** Paints the top of a board in mm, from its middle: x right, z toward the bottom of the 2D artwork. */
export class BoardPrint {
  constructor(readonly ctx: CanvasRenderingContext2D) {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }

  /** Copper under the mask, a shade lighter than the rest of it. */
  track(width: number, ...points: (readonly [x: number, z: number])[]) {
    this.path(points, "rgba(255,255,255,0.13)", width);
  }

  /** Tracks from a row or column of pins in to the chip at x, z, each to its place along its side. */
  fan(pins: readonly PinSpot[], x: number, z: number, width: number, depth: number, track = 0.26) {
    if (!pins.length) return;
    const across = new Set(pins.map(pin => Math.round(pin.x * 10))).size > new Set(pins.map(pin => Math.round(pin.z * 10))).size;
    const along = pins.map(pin => across ? pin.x : pin.z);
    const [low, high] = [Math.min(...along), Math.max(...along)];
    const [half, reach] = across ? [width / 2, depth / 2] : [depth / 2, width / 2];
    for (const pin of pins) {
      const share = high > low ? (across ? pin.x : pin.z) - (low + high) / 2 : 0;
      const place = (across ? x : z) + share / Math.max(1, (high - low) / 2) * half * 0.85;
      const from = across ? pin.x : pin.z, start = across ? pin.z : pin.x;
      const end = across ? z + Math.sign(pin.z - z) * reach : x + Math.sign(pin.x - x) * reach;
      // Straight in from the pin, over at 45°, then straight to the chip.
      const slant = Math.min(Math.abs(place - from), Math.abs(end - start));
      const knee = end - Math.sign(end - start) * (slant + 0.4);
      const route = [[from, start], [from, knee], [place, knee + Math.sign(end - start) * slant], [place, end]] as const;
      this.track(track, ...route.map(([a, b]) => across ? [a, b] as const : [b, a] as const));
    }
  }

  text(text: string, x: number, z: number, width: number, height: number, {turn = 0, align = "center" as CanvasTextAlign, color = SILK, weight = "600"} = {}) {
    const {ctx} = this;
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(turn * Math.PI / 180);
    ctx.fillStyle = ink(color);
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    fitFont(ctx, text, width, height, weight);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  /** The outline of a part's place. */
  frame(x: number, z: number, width: number, depth: number, turn = 0, line = 0.15) {
    const {ctx} = this;
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(turn * Math.PI / 180);
    ctx.strokeStyle = ink(SILK);
    ctx.lineWidth = line;
    ctx.strokeRect(-width / 2, -depth / 2, width, depth);
    ctx.restore();
  }

  line(...points: (readonly [x: number, z: number])[]) {
    this.path(points, ink(SILK), 0.16);
  }

  /** A line of print `width` mm across: a band, or an arc's. */
  band(width: number, ...points: (readonly [x: number, z: number])[]) {
    this.path(points, ink(SILK), width);
  }

  disc(x: number, z: number, radius: number, color = ink(SILK)) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, z, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private path(points: (readonly [number, number])[], color: string, width: number) {
    const {ctx} = this;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, z], i) => i ? ctx.lineTo(x, z) : ctx.moveTo(x, z));
    ctx.stroke();
  }
}

export interface Circuit {
  // Names what's painted on it, for boards that share one picture; without one it's this board's own.
  key?: string;
  mask: string;
  // Round its middle.
  outline: Outline;
  drills?: readonly Drill[];
  thickness?: number;
  print?: (print: BoardPrint) => void;
}

/** A board, its top face at y = 0. */
export function buildPcb(kit: SceneKit, {key, mask, outline, drills = [], thickness = MODULE_BOARD_THICKNESS, print}: Circuit): Group {
  const group = new Group();
  const bores = drills.map(({x, z, r}) => arc(x, z, r, 0, 360, 24).slice(1));
  const plain = kit.paint(mask, SHEEN);
  const coat = prism(outline, COAT, {chamfer: 0, holes: bores});
  group.add(kit.solid(prism(outline, thickness - 2 * COAT, {chamfer: 0, holes: bores, openTop: true, openBottom: true}), kit.paint(FIBREGLASS, 0.7), 0, COAT - thickness, 0));
  group.add(kit.solid(coat, plain, 0, -thickness, 0));
  group.add(kit.solid(prism(outline, COAT, {chamfer: 0, holes: bores, openTop: true, openBottom: true}), plain, 0, -COAT, 0));
  const xs = outline.map(p => p.x), zs = outline.map(p => p.y);
  const [left, back] = [Math.min(...xs), Math.min(...zs)];
  const width = Math.max(...xs) - left, depth = Math.max(...zs) - back;
  const ppm = Math.min(48, 1800 / Math.max(width, depth));
  const paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = ink(mask);
    ctx.fillRect(0, 0, w, h);
    ctx.scale(w / width, h / depth);
    ctx.translate(-left, -back);
    ctx.font = `600 1px ${LABEL_FONT}`;
    print?.(new BoardPrint(ctx));
  };
  const printed = key ? kit.printed(`pcb:${key}`, width * ppm, depth * ppm, paint, {roughness: SHEEN})
    : new MeshStandardMaterial({map: paintedTexture(width * ppm, depth * ppm, paint), roughness: SHEEN, envMapIntensity: 0.75});
  group.add(kit.solid(sheet(outline, bores), printed));
  for (const {x, z, r, ring} of drills) {
    if (!ring) continue;
    // Its rim, and its plating down the inside.
    const gold = kit.metal("gold", 0.34);
    group.add(kit.solid(sheet(circle(r + ring, 24), [circle(r, 24)]), gold, x, 0.02, z));
    group.add(kit.solid(lathe([[r, 0], [r, -thickness]], {segments: 24}), gold, x, 0, z));
  }
  return group;
}
