import type {Vec2} from "manifold-3d";
import {LIMITS, type Opening} from "../../project-file/enclosure";

// Dimensions in mm. The cantilever descends from the lid, with a square shoulder
// engaging the inside edge of a window and a ramp to push it in on assembly.
const stopDepth = 3.65;
export const SNAP = {
  width: 10, root: 1.2, tip: 0.9, fillet: 0.6, shoulder: 13, drop: 19,
  // Keep the stop clear of the board even at maximum rim clearance.
  stopDepth, gap: stopDepth + LIMITS.tolerance[1] + 0.35,
};
export type Snap = {face: Exclude<Opening["face"], "lid">; u: number};

// Section through the centre of a latch. X is outwards from the inner wall,
// the second coordinate is distance down from the lid. Negative depths join
// the plate. The arm is printed from its root towards the ramp at the tip.
export function snapProfiles(tolerance: number, engagement: number) {
  const {root, tip, fillet, shoulder, drop} = SNAP;
  const outer = -tolerance, inner = outer - root;
  const round = (x: number, sign: number): Vec2[] => Array.from({length: 9}, (_, i) => {
    const a = i * Math.PI / 16;
    return [x + sign * fillet * (1 - Math.sin(a)), fillet * (1 - Math.cos(a))];
  });
  // Round both faces of the root. Taper the inside face, leaving a flat
  // retaining ledge after the short 45° bevel on the button.
  const arm: Vec2[] = [
    [inner - fillet, -0.5], [outer + fillet, -0.5], ...round(outer, 1),
    [outer, shoulder - tolerance], [0, shoulder], [engagement - 0.15, shoulder],
    [engagement, shoulder + 0.15], [engagement, shoulder + 3.5],
    [outer, drop - 0.3], [outer, drop], [outer - tip, drop], [outer - tip, shoulder],
    ...round(inner, -1).reverse(),
  ];
  // Support the tab after it clears the wall, with 0.4 mm extra travel at
  // the shoulder. Leave a printable gap even at the widest part of the root.
  const back = outer - stopDepth, front = inner - fillet - 0.45;
  const stop: Vec2[] = [[back, -0.5], [front, -0.5], [front, 2],
    [outer - tip - engagement - 0.4, shoulder], [back, shoulder]];
  // Relieve the base under the outer fillet. The same bevel guides the
  // leading ramp during assembly, without preloading the seated clip.
  const relief: Vec2[] = [[-1, -1], [fillet + 1, -1], [-1, fillet + 1]];
  return {arm, stop, relief};
}

export function snapWindow(wall: number, tolerance: number) {
  // A 45° recess gives a fingertip access even through a thick wall. Keep
  // the inside millimetre straight to retain the hook.
  const flare = wall - 1;
  const half = SNAP.width / 2 + tolerance;
  return {half, flare, top: SNAP.shoulder - tolerance, bottom: SNAP.drop + tolerance,
    // Leave a web between the mouth of the recess and a corner or cutout.
    margin: half + flare + 1.5};
}

// Prefer a centred pinch across the shorter distance. Try both orientations,
// then slide the two tabs together so one hand can reach both release pads.
export function placeSnaps(width: number, depth: number, radius: number, wall: number, seam: number,
  window: ReturnType<typeof snapWindow>, openings: Opening[]): Snap[] {
  const horizontal = {span: width, faces: ["front", "back"]} as const;
  const vertical = {span: depth, faces: ["left", "right"]} as const;
  const pairs = width >= depth ? [horizontal, vertical] : [vertical, horizontal];
  // At a square corner keep the notch clear of the perpendicular lip as well.
  const edge = Math.max(Math.max(radius, wall) + window.margin, wall + SNAP.width / 2 + 4.4);
  const blockers = openings.filter(hole => hole.face !== "lid" &&
    hole.v + (hole.shape === "round" ? hole.width : hole.height) / 2 > seam - window.bottom - window.flare - 1.5);
  for (let distance = 0; distance <= Math.max(width, depth) / 2 - edge; distance += 0.5) {
    for (const {span, faces} of pairs) {
      if (distance > span / 2 - edge) continue;
      for (const u of distance ? [distance, -distance] : [0]) {
        if (blockers.some(hole => faces.some(face => face === hole.face) &&
          Math.abs(hole.u - u) < hole.width / 2 + window.margin)) continue;
        return faces.map(face => ({face, u}));
      }
    }
  }
  return [];
}
