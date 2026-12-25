import {BufferGeometry, Plane, ShapeUtils, Vector2, Vector3} from "three";
import {arc, circle, lathe, LoftOptions, Outline, outline, prism, weighNormals} from "./shapes";

// What's moulded hollow, or lying down, for the connectors and holders: solids along the board, openings
// cut into them, and open-topped boxes with gaps in their walls. Pure geometry in mm, like shapes.ts.

/** A section's corners, [z, y] as it stands, as an outline to raise and lay along +x (alongX()). */
export const section = (...corners: (readonly [z: number, y: number])[]): Outline => outline(...corners.map(([z, y]) => [-y, z] as const));

/** A solid `length` mm long lying along +x from x = 0. */
export function alongX(points: Outline, length: number, options?: LoftOptions & {chamfer?: number; base?: number}): BufferGeometry {
  return prism(points, length, options).rotateZ(-Math.PI / 2);
}

/** A turned solid lying along +x: a lathe()'s profile, its y along x. */
export const turnedX = (profile: Parameters<typeof lathe>[0], segments = 32): BufferGeometry => lathe(profile, {segments}).rotateZ(-Math.PI / 2);

/** A circle of points facing +x round (x, y, z), a ring of an opening to cut(). */
export const ringX = (radius: number, x: number, y: number, z: number, segments = 32): Vector3[] => circle(radius, segments).map(p => new Vector3(x, y + p.x, z + p.y));

/** A plate cut to an outline of [x, y] corners, its thickness from z = 0 toward +z. */
export function plate(corners: readonly (readonly [x: number, y: number])[], thickness: number, chamfer = 0.05): BufferGeometry {
  return prism(outline(...corners.map(([x, y]) => [x, -y] as const)), thickness, {chamfer}).rotateX(Math.PI / 2);
}

// Which way a flat ring of points faces, seen as going round anticlockwise; as long as twice its area.
const facing = (ring: readonly Vector3[]) => ring.reduce((sum, p, i) => sum.add(p.clone().cross(ring[(i + 1) % ring.length])), new Vector3());

const place = (p: Vector3) => p.toArray().map(v => Math.round(v * 1000)).join();

// The triangles, three points each, of a flat face inside its first loop and outside the rest. A triangle
// whose side runs past a point of a loop is split there: left whole, light shows through where the next
// face has a corner and it has none.
function fill(loops: Vector3[][], out: Vector3): Vector3[] {
  const [x, y, z] = out.toArray().map(Math.abs);
  const axis = x > y && x > z ? 0 : y > z ? 1 : 2;
  const [outer, ...holes] = loops.map(loop => loop.map(p => new Vector2(p.getComponent((axis + 1) % 3), p.getComponent((axis + 2) % 3))));
  const all = loops.flat();
  const split = (corners: Vector3[]): Vector3[] => {
    for (let k = 0; k < 3; k++) {
      const [from, to, far] = [corners[k], corners[(k + 1) % 3], corners[(k + 2) % 3]];
      const passed = all.find(p => {
        const before = p.distanceTo(from), after = p.distanceTo(to);
        return before > 1e-6 && after > 1e-6 && before + after - from.distanceTo(to) < 1e-9;
      });
      if (passed) return [...split([from, passed, far]), ...split([passed, to, far])];
    }
    return corners;
  };
  return ShapeUtils.triangulateShape(outer, holes).flatMap(triangle => {
    const [a, b, c] = triangle.map(i => all[i]);
    return split(facing([a, b, c]).dot(out) > 0 ? [a, b, c] : [a, c, b]);
  });
}

// The outline of a flat face made of `triangles`, then those of the holes in it: the edges that no two of
// them share, end to end.
function loopsOf(triangles: Vector3[][], out: Vector3): Vector3[][] {
  const edges = new Map<string, Vector3[]>();
  for (const corners of triangles) corners.forEach((from, k) => {
    const to = corners[(k + 1) % 3];
    if (!edges.delete(`${place(to)} ${place(from)}`)) edges.set(`${place(from)} ${place(to)}`, [from, to]);
  });
  const onward = new Map(Array.from(edges.values(), edge => [place(edge[0]), edge]));
  const loops: Vector3[][] = [];
  for (const start of Array.from(onward.keys())) {
    const loop: Vector3[] = [];
    for (let at = start, edge = onward.get(at); edge; at = place(edge[1]), edge = onward.get(at)) {
      loop.push(edge[0]);
      onward.delete(at);
    }
    if (loop.length) loops.push(loop);
  }
  const size = (loop: Vector3[]) => facing(loop).dot(out);
  return loops.sort((a, b) => size(b) - size(a));
}

// A hole's sides, looking into it, from its edge through each of its rings, and its floor.
function sidesOf(rings: Vector3[][], out: Vector3, floor: boolean): Vector3[] {
  const inward = facing(rings[0]).dot(out) > 0 ? rings : rings.map(ring => [...ring].reverse());
  const sides = inward.slice(1).flatMap((ring, k) => ring.flatMap((p, i) => {
    const n = (i + 1) % ring.length;
    return [inward[k][i], inward[k][n], ring[n], inward[k][i], ring[n], p];
  }));
  return floor ? [...sides, ...fill([rings[rings.length - 1]], out)] : sides;
}

/** The inside of a hole, to line one with: its rings of points from its edge in, each as many as the last,
 *  and its floor. */
export function lining(rings: Vector3[][], crease = 50): BufferGeometry {
  const middle = (ring: Vector3[]) => ring.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(ring.length);
  const out = middle(rings[0]).sub(middle(rings[rings.length - 1]));
  return weighNormals(new BufferGeometry().setFromPoints(sidesOf(rings, out, true)), crease);
}

/** `solid` with an opening cut into one of its flat faces (the only one in its plane), its rings as a
 *  lining()'s: two for a straight hole, three for one with its edge bevelled. It's open at its end unless
 *  it has a `floor`. */
export function cut(solid: BufferGeometry, rings: Vector3[][], {floor = false, crease = 50} = {}): BufferGeometry {
  const plane = new Plane().setFromCoplanarPoints(...[0, 1, 2].map(i => rings[0][Math.floor(rings[0].length * i / 3)]) as [Vector3, Vector3, Vector3]);
  const position = solid.getAttribute("position");
  const face: Vector3[][] = [], rest: Vector3[] = [];
  for (let i = 0; i < position.count; i += 3) {
    const corners = [0, 1, 2].map(k => new Vector3().fromBufferAttribute(position, i + k));
    if (corners.every(p => Math.abs(plane.distanceToPoint(p)) < 1e-3)) face.push(corners);
    else rest.push(...corners);
  }
  const out = face.reduce((sum, corners) => sum.add(facing(corners)), new Vector3()).normalize();
  const points = [...rest, ...fill([...loopsOf(face, out), rings[0]], out), ...sidesOf(rings, out, floor)];
  return weighNormals(new BufferGeometry().setFromPoints(points), crease);
}

const SIDES = ["front", "left", "back", "right"] as const;
type Side = typeof SIDES[number];

/** Where a tray's wall is lower than the rest: from one x (or z) to another along one side. */
export interface Gap {
  side: Side;
  from: number;
  to: number;
  top: number;
}

/** An open-topped box standing on y = 0: its floor, `floor` mm thick, and the walls round it, `walls` mm
 *  thick (each side's own, or one for all), `height` mm high but for its `gaps`. */
export function tray(
  {left, right, back, front}: Record<Side, number>, height: number, floor: number, walls: number | Record<Side, number>,
  {gaps = [], radius = 0.3, edge = 0.08}: {gaps?: Gap[]; radius?: number; edge?: number} = {},
): BufferGeometry {
  const thick = (side: Side) => typeof walls === "number" ? walls : walls[side];
  // Round it as seen from above, clockwise from its front right corner: each side after its corner, a
  // side's gaps in the order they come.
  const inOrder = SIDES.map((side, k) => gaps.filter(gap => gap.side === side)
    .map(({from, to, top}) => ({ends: k < 2 ? [Math.max(from, to), Math.min(from, to)] : [Math.min(from, to), Math.max(from, to)], top}))
    .sort((a, b) => (a.ends[0] - b.ends[0]) * (k < 2 ? -1 : 1)));
  const ring = (deep: (side: Side) => number) => {
    const [r, l, f, b] = [right - deep("right"), left + deep("left"), front - deep("front"), back + deep("back")];
    return ([[r, f, -1, -1], [l, f, 1, -1], [l, b, 1, 1], [r, b, -1, 1]] as const).flatMap(([x, z, inX, inZ], k) => {
      const round = Math.max(0, radius - deep(SIDES[k]));
      const along = inOrder[k].flatMap(({ends}) => ends).map(at => k % 2 ? new Vector2(x, at) : new Vector2(at, z));
      return [...arc(x + inX * round, z + inZ * round, round, k * 90, k * 90 + 90, 4), ...along];
    });
  };
  const rings = [() => 0, () => edge, (side: Side) => thick(side) - edge, thick].map(ring);
  const tops = inOrder.flatMap(those => [...Array<number>(5).fill(height), ...those.flatMap(({top}) => [top, height])]);
  const at = (k: number, i: number, y: number) => new Vector3(rings[k][i].x, y, rings[k][i].y);
  // The top of the wall at one place, from its outside to its inside; and its sides' heights where a gap
  // beside it ends, so that they meet corner to corner.
  const over = (i: number, top: number) => [at(0, i, top - edge), at(1, i, top), at(2, i, top), at(3, i, top - edge)];
  const lower = Array.from(new Set(gaps.map(({top}) => top - edge))).sort((a, b) => a - b);
  const points = tops.flatMap((top, i) => {
    const next = (i + 1) % tops.length, before = tops[(i + tops.length - 1) % tops.length];
    const between = lower.filter(y => y < top - edge - 1e-6);
    const [here, there] = [i, next].map(p => [
      at(1, p, 0), at(0, p, edge), ...between.map(y => at(0, p, y)), ...over(p, top), ...between.map(y => at(3, p, y)).reverse(), at(3, p, floor),
    ]);
    const wall = here.slice(1).flatMap((p, k) => [here[k], p, there[k + 1], here[k], there[k + 1], there[k]]);
    if (top === before) return wall;
    const step = at(0, next, 0).sub(at(0, i, 0)).multiplyScalar(before - top);
    return [...wall, ...fill([[...over(i, Math.max(top, before)), ...over(i, Math.min(top, before)).reverse()]], step)];
  });
  const flat = (k: number, y: number) => tops.map((_, i) => at(k, i, y));
  points.push(...fill([flat(1, 0)], new Vector3(0, -1, 0)), ...fill([flat(3, floor)], new Vector3(0, 1, 0)));
  return weighNormals(new BufferGeometry().setFromPoints(points));
}
