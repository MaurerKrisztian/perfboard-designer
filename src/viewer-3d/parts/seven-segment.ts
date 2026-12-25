import {Group, Material, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {ink, SceneKit} from "../scene-kit";
import {circle, loft, Outline, outline, prism, rectangle, sheet, shrink} from "../shapes";
import {addPottedFoot} from "./packages";
import {addLeads, bodyBounds} from "./part-geometry";

// --- What LED displays share ---

/** Red epoxy with a light behind it, facing up on `width` by `depth` mm: brightest along `bars`, each a
 *  line [x1, z1, x2, z2] from the middle, `thick` mm across. The same `key` is the same one. */
export function litEpoxy(kit: SceneKit, key: string, width: number, depth: number, bars: readonly (readonly [number, number, number, number])[], thick: number): Mesh {
  const ppm = 28;
  const material = kit.printed(`lit:${key}:${width}x${depth}`, width * ppm, depth * ppm, (ctx, w, h) => {
    ctx.fillStyle = ink("#bf1026");
    ctx.fillRect(0, 0, w, h);
    ctx.scale(w / width, h / depth);
    ctx.translate(width / 2, depth / 2);
    ctx.strokeStyle = ink("#ff3438");
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.12;
    for (let i = 12; i > 0; i--) {
      ctx.lineWidth = thick * i / 12;
      ctx.beginPath();
      for (const [x1, z1, x2, z2] of bars) {
        ctx.moveTo(x1, z1);
        ctx.lineTo(x2, z2);
      }
      ctx.stroke();
    }
  }, {roughness: 0.5, envMapIntensity: 0.25, emissive: "#ffffff", emissiveIntensity: 0.55});
  material.emissiveMap = material.map;
  return new Mesh(sheet(rectangle(width, depth)), material);
}

const FACE = 0.3;

/** A display's body standing on y = 0, `outer` its outline: a shell potted from below, under a face with
 *  windows through it. What's lit goes at the height it returns, showing through them. */
export function addDisplayBody(group: Group, kit: SceneKit, outer: Outline, height: number, windows: Outline[], shell: Material, face: Material, at: Vector3): number {
  const foot = 1.1, top = height - FACE;
  group.add(kit.solid(loft(outer, [[foot, 0], [top - 0.12, 0.06], [top, 0.18]], {openBottom: true}), shell, at.x, at.y, at.z));
  addPottedFoot(group, kit, outer, shrink(outer, 0.75), foot, shell, kit.paint("#c9c3b4", 0.3), at);
  group.add(kit.solid(prism(shrink(outer, 0.16), FACE, {chamfer: 0.07, base: 0, holes: windows, crease: 40}), face, at.x, at.y + top, at.z));
  return at.y + top + 0.02;
}

// --- Seven segments: digits 0.56 inches tall, leaning a little ---

const DIGIT_WIDTH = 7.4, DIGIT_HEIGHT = 14.2, STROKE = 1.45, GAP = 0.34, LEAN = 0.16;
// A digit is left of the middle of its place, leaving room for its point.
const SHIFT = -0.5, POINT_X = 4.35, POINT_RADIUS = 0.82;

type Point = [x: number, y: number];

// A digit's windows, and the lines along their middles where the light is brightest. It's drawn upright
// from its middle with y up, and then leant over; segments that mirror another one are made from it.
function digit(): {windows: Outline[]; bars: [number, number, number, number][]} {
  const [w, h, t] = [DIGIT_WIDTH / 2, DIGIT_HEIGHT / 2, STROKE];
  // Where two segments would meet they're mitred, each stopping half the gap short of there: `s` along it.
  const s = GAP * 0.71, corner = 0.4;
  const top: Point[] = [[-w + s + corner, h], [w - s - corner, h], [w - s - corner / 2, h - corner / 2], [w - t - s, h - t], [-w + t + s, h - t], [-w + s + corner / 2, h - corner / 2]];
  const side: Point[] = [[w, h - s - corner], [w, GAP / 2], [w - t / 2 + s - GAP / 2, GAP / 2], [w - t, t / 2 + s], [w - t, h - t - s], [w - corner / 2, h - s - corner / 2]];
  const middle: Point[] = [[-w + t / 2 + s, 0], [-w + t + s, t / 2], [w - t - s, t / 2], [w - t / 2 - s, 0], [w - t - s, -t / 2], [-w + t + s, -t / 2]];
  const flip = (points: Point[], x: number, y: number) => points.map(([px, py]): Point => [px * x, py * y]);
  const place = ([x, y]: Point): Point => [SHIFT + x + y * LEAN, -y];
  const windows = [top, flip(top, 1, -1), middle, side, flip(side, -1, 1), flip(side, 1, -1), flip(side, -1, -1)]
    .map(points => outline(...points.map(place)));
  windows.push(circle(POINT_RADIUS, 20).map(p => p.set(p.x + POINT_X, p.y + h - POINT_RADIUS)));

  const [x, y] = [w - t / 2, h - t / 2];
  const lines: [Point, Point][] = [
    ...[y, 0, -y].map((level): [Point, Point] => [[-x + t, level], [x - t, level]]),
    ...[-x, x].flatMap(level => [-1, 1].map((half): [Point, Point] => [[level, half * t], [level, half * (y - t)]])),
  ];
  const bars = lines.map(([a, b]): [number, number, number, number] => [...place(a), ...place(b)]);
  bars.push([POINT_X, h - POINT_RADIUS, POINT_X + 0.01, h - POINT_RADIUS]);
  return {windows, bars};
}

/** One or more digits side by side in a pale moulded body, each with its decimal point. */
export function buildSevenSegment(kit: SceneKit, definition: AdvancedComponentDefinition, digits = 1): Group {
  const group = new Group();
  const {width, depth, left, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.6, height = 7, place = width / digits;
  const {windows, bars} = digit();
  const middles = Array.from({length: digits}, (_, i) => left + (i + 0.5) * place);
  const lit = addDisplayBody(group, kit, rectangle(width, depth), height,
    middles.flatMap(x => windows.map(window => window.map(p => p.clone().setX(p.x + x - centerX)))),
    kit.paint("#ece7df", 0.5), kit.paint("#29282b", 0.8), new Vector3(centerX, bottom, centerZ));
  for (const x of middles) {
    const epoxy = litEpoxy(kit, "digit", 12, depth - 1, bars, STROKE);
    epoxy.position.set(x, lit, centerZ);
    group.add(epoxy);
  }
  addLeads(group, kit, definition.pinOffsets, bottom + 0.8, 0.5, 0.4);
  return group;
}
