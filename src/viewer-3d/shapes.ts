import {BufferAttribute, BufferGeometry, Float32BufferAttribute, Shape, ShapeUtils, Vector2, Vector3} from "three";

// The solids the 3D parts are made of, in mm: moulded and stamped things rather than bare boxes and
// cylinders. Real edges are never perfectly sharp, and the light they catch is most of what makes a
// part look real, so blocks and prisms have small chamfers, shaded as if they were rounded: a flat
// face stays flat to its edge and the chamfer blends from one face to the next, which looks round
// for the price of one strip of triangles (weighNormals()). A chamfer is still two edges of 45°, so a
// see-through part (glass.ts) keeps its outline.
// Every solid is plain geometry with normals and UVs, so parts can be merged into a few draw calls
// (merge-meshes.ts), lit, picked and exported like any other. Pure: no DOM, no materials.

const DEGREES = Math.PI / 180;

// Points closer than this (mm) are the same corner of a solid.
const SAME_POINT = 1e-3;
// A corner's place as one exact number: 17 bits an axis, which is ±65 mm in SAME_POINT steps.
const AXIS = 2 ** 17;
const cell = (v: number) => ((Math.round(v / SAME_POINT) % AXIS) + AXIS) % AXIS;
const cornerKey = (x: number, y: number, z: number) => (cell(x) * AXIS + cell(y)) * AXIS + cell(z);
// A triangle smaller than this (mm²) is only a line.
const SLIVER = 1e-7;

// `geometry` (its corners not shared) without its triangles that have no area: where two of a shape's
// corners fall together (a chamfer of nothing, a taper that ends in a point) there's nothing to see and
// no way for it to face.
function withoutSlivers(geometry: BufferGeometry): BufferGeometry {
  const position = geometry.getAttribute("position");
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  const kept: number[] = [];
  for (let i = 0; i < position.count; i += 3) {
    [a, b, c].forEach((corner, k) => corner.fromBufferAttribute(position, i + k));
    if (b.sub(a).cross(c.sub(a)).length() / 2 >= SLIVER) kept.push(i, i + 1, i + 2);
  }
  if (kept.length === position.count) return geometry;
  geometry.setIndex(kept);
  return geometry.toNonIndexed();
}

/** Shades `source` with a normal at each corner blended from the faces that meet there within
 *  `crease` degrees of each other, each counting for as much as the whole flat face it's part of. So
 *  big faces stay flat, the chamfers between them look round, and sharper edges stay sharp. */
export function weighNormals(source: BufferGeometry, crease = 50): BufferGeometry {
  const geometry = withoutSlivers(source.index ? source.toNonIndexed() : source);
  const position = geometry.getAttribute("position");
  const triangles = position.count / 3;
  interface Face {normal: Vector3; area: number}
  const faces = new Map<string, Face>();
  const faceOf: Face[] = [];
  const meeting = new Map<number, Set<Face>>();
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  // Off the round numbers dimensions are, so two triangles of one face never round apart.
  const step = (v: number) => Math.round(v * 200 + 0.1234567);
  for (let t = 0; t < triangles; t++) {
    a.fromBufferAttribute(position, t * 3);
    b.fromBufferAttribute(position, t * 3 + 1);
    c.fromBufferAttribute(position, t * 3 + 2);
    const corners = [cornerKey(a.x, a.y, a.z), cornerKey(b.x, b.y, b.z), cornerKey(c.x, c.y, c.z)];
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    const area = normal.length() / 2;
    normal.divideScalar(area * 2);
    const key = `${step(normal.x)},${step(normal.y)},${step(normal.z)},${step(normal.dot(a))}`;
    let face = faces.get(key);
    if (!face) faces.set(key, face = {normal, area: 0});
    face.area += area;
    faceOf.push(face);
    for (const corner of corners) {
      const there = meeting.get(corner);
      if (there) there.add(face);
      else meeting.set(corner, new Set([face]));
    }
  }
  const normals = new Float32Array(position.count * 3);
  const within = Math.cos(crease * DEGREES);
  const sum = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const own = faceOf[Math.floor(i / 3)];
    sum.set(0, 0, 0);
    for (const face of meeting.get(cornerKey(position.getX(i), position.getY(i), position.getZ(i))) ?? []) {
      if (face === own || face.normal.dot(own.normal) > within) sum.addScaledVector(face.normal, face.area);
    }
    sum.normalize().toArray(normals, i * 3);
  }
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  return geometry;
}

// Triangles gathered corner by corner, with UVs, into a solid.
class Solid {
  private readonly positions: number[] = [];
  private readonly uvs: number[] = [];

  triangle(a: Vector3, b: Vector3, c: Vector3, uv: (p: Vector3) => readonly [number, number]) {
    for (const p of [a, b, c]) {
      this.positions.push(p.x, p.y, p.z);
      this.uvs.push(...uv(p));
    }
  }

  // Corners in order round the face, seen from outside: anticlockwise.
  quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, uv: (p: Vector3) => readonly [number, number]) {
    this.triangle(a, b, c, uv);
    this.triangle(a, c, d, uv);
  }

  geometry(crease?: number): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(this.uvs, 2));
    return weighNormals(geometry, crease);
  }
}

// --- Blocks ---

/** A block centred on the origin, its edges chamfered by `chamfer` mm and shaded round. Its faces have
 *  a BoxGeometry's groups (+x, -x, +y, -y, +z, -z, the chamfers with the first) and UVs (the top's u
 *  along +x, v = 1 at -z), so one can be printed on. */
export function block(width: number, height: number, depth: number, chamfer = 0.15): BufferGeometry {
  const half = new Vector3(width / 2, height / 2, depth / 2);
  const c = Math.max(0, Math.min(chamfer, half.x * 0.9, half.y * 0.9, half.z * 0.9));
  const positions: number[] = [], normals: number[] = [], uvs: number[] = [], indices: number[] = [];
  const at: Record<string, number> = {};
  const signs = [-1, 1];
  // Each corner of the block is three points, one on each face that meets there.
  for (const sx of signs) for (const sy of signs) for (const sz of signs) {
    for (const axis of [0, 1, 2]) {
      const p = [sx * (half.x - (axis === 0 ? 0 : c)), sy * (half.y - (axis === 1 ? 0 : c)), sz * (half.z - (axis === 2 ? 0 : c))];
      at[`${sx},${sy},${sz},${axis}`] = positions.length / 3;
      positions.push(...p);
      normals.push(...[sx, sy, sz].map((s, i) => i === axis ? s : 0));
      const [u, v, w] = [p[0] / width, p[1] / height, p[2] / depth];
      uvs.push(...(axis === 0 ? [0.5 - sx * w, 0.5 + v] : axis === 1 ? [0.5 + u, 0.5 - sy * w] : [0.5 + sz * u, 0.5 + v]));
    }
  }
  const point = (i: number) => new Vector3().fromArray(positions, i * 3);
  // Whichever way round faces out of the block.
  const face = (...corners: number[]) => {
    const [a, b, d] = [point(corners[0]), point(corners[1]), point(corners[2])];
    const out = b.clone().sub(a).cross(d.clone().sub(a)).dot(a.clone().add(b).add(d)) > 0;
    const ring = out ? corners : [...corners].reverse();
    for (let i = 1; i < ring.length - 1; i++) indices.push(ring[0], ring[i], ring[i + 1]);
  };
  const corner = (s: number[], axis: number) => at[`${s[0]},${s[1]},${s[2]},${axis}`];
  const around = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const signsAt = (axis: number, own: number, su: number, sv: number) => {
    const s = [0, 0, 0];
    [s[axis], s[(axis + 1) % 3], s[(axis + 2) % 3]] = [own, su, sv];
    return s;
  };
  const geometry = new BufferGeometry();
  if (c) {
    for (const axis of [0, 1, 2]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      // The four edges along this axis, each a strip between the two faces that meet there.
      for (const su of signs) for (const sv of signs) {
        const [low, high] = [signsAt(axis, -1, su, sv), signsAt(axis, 1, su, sv)];
        face(corner(low, u), corner(high, u), corner(high, v), corner(low, v));
      }
    }
    for (const sx of signs) for (const sy of signs) for (const sz of signs) face(...[0, 1, 2].map(axis => corner([sx, sy, sz], axis)));
  }
  [0, 1, 2].forEach(axis => [1, -1].forEach((own, side) => {
    const start = indices.length;
    face(...around.map(([su, sv]) => corner(signsAt(axis, own, su, sv), axis)));
    const from = axis + side ? start : 0;
    geometry.addGroup(from, indices.length - from, axis * 2 + side);
  }));
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

// --- Outlines: closed rings of points, [x, z] on the board, for prisms ---

export type Outline = Vector2[];

/** An arc's points from angle `from` to `to` (degrees, clockwise seen from above as z runs toward the
 *  viewer: 0 is +x, 90 is +z), both ends included. */
export function arc(x: number, z: number, radius: number, from: number, to: number, steps = 8): Outline {
  return Array.from({length: steps + 1}, (_, i) => {
    const angle = (from + (to - from) * i / steps) * DEGREES;
    return new Vector2(x + Math.cos(angle) * radius, z + Math.sin(angle) * radius);
  });
}

export function circle(radius: number, segments = 32): Outline {
  return arc(0, 0, radius, 0, 360, segments).slice(0, -1);
}

/** A rectangle round the origin (or round `x`, `z`), its corners rounded to `radius`. */
export function rectangle(width: number, depth: number, radius = 0, {x = 0, z = 0, steps = 4} = {}): Outline {
  const w = width / 2, d = depth / 2;
  const r = Math.min(radius, w, d);
  if (r <= 0) return [new Vector2(x + w, z + d), new Vector2(x - w, z + d), new Vector2(x - w, z - d), new Vector2(x + w, z - d)];
  return dedupe([
    ...arc(x + w - r, z + d - r, r, 0, 90, steps), ...arc(x - w + r, z + d - r, r, 90, 180, steps),
    ...arc(x - w + r, z - d + r, r, 180, 270, steps), ...arc(x + w - r, z - d + r, r, 270, 360, steps),
  ]);
}

/** A regular polygon, `flats` mm across its flats, a flat facing +z. */
export function polygon(flats: number, sides = 6): Outline {
  const radius = flats / 2 / Math.cos(Math.PI / sides);
  return Array.from({length: sides}, (_, i) => {
    const angle = Math.PI / 2 + Math.PI / sides + i * 2 * Math.PI / sides;
    return new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
  });
}

/** A circle cut off by a straight side at z = `flat` (or, negative, at the back): a TO-92's section, a D
 *  shaft's, an LED flange's. */
export function dShape(radius: number, flat: number, segments = 28): Outline {
  const half = Math.asin(Math.min(1, Math.abs(flat) / radius)) / DEGREES;
  return flat >= 0 ? arc(0, 0, radius, 180 - half, 360 + half, segments) : arc(0, 0, radius, -half, 180 + half, segments);
}

/** A toothed ring: a knurled shaft's or knob's section. */
export function toothed(radius: number, teeth: number, depth: number, share = 0.5): Outline {
  const points: Outline = [];
  for (let i = 0; i < teeth; i++) {
    for (const [at, r] of [[0, radius - depth], [(1 - share) / 2, radius], [(1 + share) / 2, radius]] as const) {
      const angle = (i + at) / teeth * Math.PI * 2;
      points.push(new Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
    }
  }
  return points;
}

/** An outline from [x, z] pairs. */
export const outline = (...points: (readonly [number, number])[]): Outline => points.map(([x, z]) => new Vector2(x, z));

/** Any outline's corners rounded to `radius` (less where its sides are too short). */
export function roundCorners(points: Outline, radius: number, steps = 4): Outline {
  const out: Outline = [];
  points.forEach((p, i) => {
    const before = points[(i + points.length - 1) % points.length], after = points[(i + 1) % points.length];
    const into = before.clone().sub(p), away = after.clone().sub(p);
    const [a, b] = [into.length(), away.length()];
    into.normalize();
    away.normalize();
    const half = Math.acos(Math.max(-1, Math.min(1, into.dot(away)))) / 2;
    if (half > 89.5 * DEGREES || half < 1e-3) {
      out.push(p.clone());
      return;
    }
    const reach = Math.min(radius / Math.tan(half), a * 0.499, b * 0.499);
    const from = p.clone().addScaledVector(into, reach), to = p.clone().addScaledVector(away, reach);
    const middle = p.clone().addScaledVector(into.clone().add(away).normalize(), reach / Math.cos(half));
    const start = from.clone().sub(middle), end = to.clone().sub(middle);
    const sweep = Math.atan2(start.x * end.y - start.y * end.x, start.dot(end));
    for (let k = 0; k <= steps; k++) out.push(start.clone().rotateAround(new Vector2(), sweep * k / steps).add(middle));
  });
  return dedupe(out);
}

function dedupe(points: Outline): Outline {
  return points.filter((p, i) => p.distanceToSquared(points[(i + points.length - 1) % points.length]) > 1e-8);
}

const signedArea = (points: Outline) => points.reduce((sum, p, i) => {
  const q = points[(i + 1) % points.length];
  return sum + p.x * q.y - q.x * p.y;
}, 0) / 2;

// `points` (anticlockwise as [x, z] numbers) moved in by `by` mm, each corner along its mitre. A side that
// shrinks to nothing on the way (a rounded corner's all do, moved in by more than its radius) leaves its
// ends together, where the sides still there on either side of it meet: as many points come out as went in.
function inset(points: Outline, by: number): Outline {
  if (!by) return points;
  const n = points.length;
  const along = points.map((p, i) => points[(i + 1) % n].clone().sub(p).normalize());
  const gone = along.map(() => false);
  const inward = (side: number) => new Vector2(-along[side].y, along[side].x);
  const mitre = (i: number) => {
    const [into, away] = [inward((i + n - 1) % n), inward(i)];
    const normal = into.clone().add(away);
    if (normal.lengthSq() < 1e-8) return points[i].clone();
    normal.normalize();
    // A mitre no longer than three times the inset, at a corner that's nearly a spike.
    return points[i].clone().addScaledVector(normal, by / Math.max(0.34, normal.dot(into)));
  };
  const meeting = (a: number, b: number) => {
    const [from, to] = [a, b].map(side => points[side].clone().addScaledVector(inward(side), by));
    const turn = along[a].cross(along[b]);
    if (Math.abs(turn) < 1e-4) return from.add(to).multiplyScalar(0.5);
    return from.clone().addScaledVector(along[a], to.sub(from).cross(along[b]) / turn);
  };
  for (;;) {
    const moved = points.map((_, i) => {
      let [before, after] = [(i + n - 1) % n, i];
      if (!gone[before] && !gone[after]) return mitre(i);
      while (gone[before]) before = (before + n - 1) % n;
      while (gone[after]) after = (after + 1) % n;
      return meeting(before, after);
    });
    const backward = along.flatMap((d, i) => !gone[i] && moved[(i + 1) % n].clone().sub(moved[i]).dot(d) < -1e-6 ? [i] : []);
    if (!backward.length || gone.filter(side => !side).length - backward.length < 3) return moved;
    for (const side of backward) gone[side] = true;
  }
}

/** An outline moved in by `by` mm all round (out, when negative): a shell's inside from its outside. */
export const shrink = (points: Outline, by: number): Outline => inset(signedArea(points) > 0 ? points : [...points].reverse(), by);

// --- Prisms ---

/** How far a prism's outline is moved in at a height: [y, inset], from the bottom up. */
export type Ring = readonly [y: number, inset: number];

export interface LoftOptions {
  // Straight holes through it.
  holes?: Outline[];
  // Edges sharper than this many degrees stay sharp.
  crease?: number;
  // Left open at the top or bottom, where nothing shows.
  openTop?: boolean;
  openBottom?: boolean;
}

/** A solid with `points` as its outline, moved in by each ring's inset at its height: a moulded body
 *  with its draft and its chamfers, a cap with a rounded rim. Its top's UVs run over the outline's
 *  box as a BoxGeometry's do. */
export function loft(points: Outline, rings: readonly Ring[], {holes = [], crease = 50, openTop = false, openBottom = false}: LoftOptions = {}): BufferGeometry {
  const shape = signedArea(points) > 0 ? points : [...points].reverse();
  const xs = shape.map(p => p.x), zs = shape.map(p => p.y);
  const [left, back] = [Math.min(...xs), Math.min(...zs)];
  const width = Math.max(...xs) - left || 1, depth = Math.max(...zs) - back || 1;
  const [low, high] = [rings[0][0], rings[rings.length - 1][0]];
  const flat = (p: Vector3) => [(p.x - left) / width, 1 - (p.z - back) / depth] as const;
  const upright = (p: Vector3) => [(p.x - left) / width, (p.y - low) / (high - low || 1)] as const;
  const solid = new Solid();
  const raise = (ring: Outline, y: number) => ring.map(p => new Vector3(p.x, y, p.y));
  const levels = rings.map(([y, by]) => raise(inset(shape, by), y));
  for (let k = 1; k < levels.length; k++) {
    const [below, above] = [levels[k - 1], levels[k]];
    for (let i = 0; i < shape.length; i++) {
      const j = (i + 1) % shape.length;
      solid.quad(below[i], above[i], above[j], below[j], upright);
    }
  }
  const bores = holes.map(hole => signedArea(hole) > 0 ? [...hole].reverse() : hole);
  for (const bore of bores) {
    const [below, above] = [raise(bore, low), raise(bore, high)];
    bore.forEach((_, i) => {
      const j = (i + 1) % bore.length;
      solid.quad(below[i], above[i], above[j], below[j], upright);
    });
  }
  const cap = (level: number, up: boolean) => {
    const ring = dedupe(inset(shape, rings[level][1]));
    const all = raise([...ring, ...bores.flat()], rings[level][0]);
    for (const [a, b, c] of ShapeUtils.triangulateShape(ring, bores)) {
      if (up) solid.triangle(all[a], all[c], all[b], flat);
      else solid.triangle(all[a], all[b], all[c], flat);
    }
  };
  if (!openTop) cap(rings.length - 1, true);
  if (!openBottom) cap(0, false);
  return solid.geometry(crease);
}

/** A flat face at y = 0 looking up, to print on: UVs over its outline's box, as a BoxGeometry's top has
 *  them (u along +x, v = 1 at the back). */
export function sheet(points: Outline, holes: Outline[] = []): BufferGeometry {
  const shape = signedArea(points) > 0 ? points : [...points].reverse();
  const xs = shape.map(p => p.x), zs = shape.map(p => p.y);
  const [left, back] = [Math.min(...xs), Math.min(...zs)];
  const width = Math.max(...xs) - left || 1, depth = Math.max(...zs) - back || 1;
  const bores = holes.map(hole => signedArea(hole) > 0 ? [...hole].reverse() : hole);
  const all = [...shape, ...bores.flat()].map(p => new Vector3(p.x, 0, p.y));
  const solid = new Solid();
  for (const [a, b, c] of ShapeUtils.triangulateShape(shape, bores)) {
    solid.triangle(all[a], all[c], all[b], p => [(p.x - left) / width, 1 - (p.z - back) / depth]);
  }
  return solid.geometry();
}

/** `points` raised from y = 0 to `height`, its top edges chamfered by `chamfer` mm and its bottom ones
 *  by `base`. */
export function prism(points: Outline, height: number, {chamfer = 0.15, base = chamfer, ...options}: LoftOptions & {chamfer?: number; base?: number} = {}): BufferGeometry {
  const [top, bottom] = [Math.min(chamfer, height * 0.45), Math.min(base, height * 0.45)];
  return loft(points, [
    ...(bottom > 0 ? [[0, bottom], [bottom, 0]] as Ring[] : [[0, 0]] as Ring[]),
    ...(top > 0 ? [[height - top, 0], [height, top]] as Ring[] : [[height, 0]] as Ring[]),
  ], options);
}

/** A shape drawn with three's path tools as an outline, and its holes. */
export function outlineOf(shape: Shape, steps = 6): {points: Outline; holes: Outline[]} {
  const {shape: points, holes} = shape.extractPoints(steps);
  return {points: dedupe(points), holes: holes.map(dedupe)};
}

// --- Turned solids ---

/** A solid turned round the y axis from a profile of [radius, y] points, bottom to top along its
 *  outside: bends sharper than `crease` degrees stay sharp, the rest are smooth. `from` and `sweep`
 *  (degrees, 0 at +z and turning toward +x) make a part of the way round. UVs: u round it, v up it. */
export function lathe(profile: readonly (readonly [number, number])[], {segments = 32, crease = 35, from = 0, sweep = 360} = {}): BufferGeometry {
  const points = profile.filter(([r, y], i) => i === 0 || Math.hypot(r - profile[i - 1][0], y - profile[i - 1][1]) > 1e-6);
  const legs = points.slice(1).map(([r, y], i) => {
    const [dr, dy] = [r - points[i][0], y - points[i][1]];
    const length = Math.hypot(dr, dy);
    return {length, normal: new Vector2(dy / length, -dr / length)};
  });
  const ys = points.map(([, y]) => y);
  const low = Math.min(...ys), tall = Math.max(...ys) - low || 1;
  const within = Math.cos(crease * DEGREES);
  // A bend's normal: blended by length, so a long straight side stays straight up to its rounding.
  const blended = (leg: number, other: number) => {
    const [own, next] = [legs[leg], legs[other]];
    if (!next || own.normal.dot(next.normal) < within) return own.normal;
    return own.normal.clone().multiplyScalar(own.length).addScaledVector(next.normal, next.length).normalize();
  };
  const positions: number[] = [], normals: number[] = [], uvs: number[] = [], indices: number[] = [];
  legs.forEach((_, i) => {
    const base = positions.length / 3;
    const ends = [{point: points[i], normal: blended(i, i - 1)}, {point: points[i + 1], normal: blended(i, i + 1)}];
    for (const {point: [r, y], normal} of ends) {
      for (let k = 0; k <= segments; k++) {
        const angle = (from + sweep * k / segments) * DEGREES;
        const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
        positions.push(r * sin, y, r * cos);
        normals.push(normal.x * sin, normal.y, normal.x * cos);
        uvs.push(k / segments, (y - low) / tall);
      }
    }
    for (let k = 0; k < segments; k++) {
      const [a, b, c, d] = [base + k, base + k + 1, base + segments + 1 + k, base + segments + 2 + k];
      if (points[i][0] > 1e-6) indices.push(a, b, d);
      if (points[i + 1][0] > 1e-6) indices.push(a, d, c);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

/** A disc or rod standing on y = 0, both rims chamfered. Its UVs lie flat over it, as seen from above
 *  (u along +x, v = 1 at -z), so its top can be printed on. */
export function drum(radius: number, height: number, {chamfer = 0.12, base = chamfer, segments = 32} = {}): BufferGeometry {
  const [top, bottom] = [chamfer, base].map(c => Math.min(c, radius * 0.6, height * 0.45));
  const geometry = lathe([[0, 0], [radius - bottom, 0], [radius, bottom], [radius, height - top], [radius - top, height], [0, height]], {segments, crease: 50});
  const position = geometry.getAttribute("position"), uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + position.getX(i) / radius / 2, 0.5 - position.getZ(i) / radius / 2);
  return geometry;
}

/** A pipe standing on y = 0, both ends' rims chamfered. */
export function pipe(radius: number, bore: number, height: number, {chamfer = 0.1, segments = 32} = {}): BufferGeometry {
  const c = Math.min(chamfer, (radius - bore) * 0.3, height * 0.3);
  return lathe([
    [bore, c], [bore + c, 0], [radius - c, 0], [radius, c], [radius, height - c], [radius - c, height], [bore + c, height], [bore, height - c], [bore, c],
  ], {segments, crease: 50});
}

/** A threaded rod (or, with a `bore`, a bushing) standing on y = 0: rings of thread rather than a
 *  spiral, which at this size looks the same. */
export function thread(radius: number, height: number, {pitch = 0.75, bore = 0, segments = 28} = {}): BufferGeometry {
  const turns = Math.max(1, Math.round((height - 0.5) / pitch));
  const step = (height - 0.5) / turns, depth = Math.min(pitch * 0.5, radius * 0.2);
  const profile: [number, number][] = bore ? [[bore, 0]] : [[0, 0]];
  profile.push([radius - depth - 0.05, 0], [radius - depth, 0.25]);
  for (let i = 0; i < turns; i++) profile.push([radius, 0.25 + (i + 0.4) * step], [radius, 0.25 + (i + 0.6) * step], [radius - depth, 0.25 + (i + 1) * step]);
  profile.push([radius - depth - 0.05, height], bore ? [bore, height] : [0, height]);
  if (bore) profile.push([bore, 0]);
  const geometry = lathe(profile, {segments, crease: 20});
  geometry.userData.outline = false;
  return geometry;
}

/** A hexagon nut standing on y = 0, `flats` mm across, its corners turned off as a real one's are so
 *  each flat has its arc. */
export function hexNut(flats: number, height: number, bore: number, {double = true} = {}): BufferGeometry {
  const round = 8 * 6;
  const inner = flats / 2 * 0.98;
  const fall = Math.tan(30 * DEGREES);
  const solid = new Solid();
  const uv = (p: Vector3) => [p.x / flats + 0.5, p.z / flats + 0.5] as const;
  const at = (i: number) => {
    const angle = i / round * Math.PI * 2;
    const off = (((angle * 180 / Math.PI) % 60) + 60) % 60 - 30;
    const reach = flats / 2 / Math.cos(off * DEGREES);
    const drop = Math.max(0, reach - inner) * fall;
    const p = (r: number, y: number) => new Vector3(Math.sin(angle) * r, y, Math.cos(angle) * r);
    return {
      bottomBore: p(bore, 0), bottomRim: p(double ? inner : reach, 0), low: p(reach, double ? drop : 0),
      high: p(reach, height - drop), topRim: p(inner, height), topBore: p(bore, height),
    };
  };
  for (let i = 0; i < round; i++) {
    const [a, b] = [at(i), at(i + 1)];
    solid.quad(a.low, b.low, b.high, a.high, uv);
    solid.quad(a.high, b.high, b.topRim, a.topRim, uv);
    solid.quad(a.topRim, b.topRim, b.topBore, a.topBore, uv);
    solid.quad(a.bottomBore, b.bottomBore, b.bottomRim, a.bottomRim, uv);
    if (double) solid.quad(a.bottomRim, b.bottomRim, b.low, a.low, uv);
    if (bore > 0) solid.quad(b.bottomBore, a.bottomBore, a.topBore, b.topBore, uv);
  }
  return solid.geometry(28);
}

/** A profile's quarter round for lathe(), from [r0, y0] to [r1, y1]: first out (or in) and then up, or
 *  with `up` first up and then across. */
export function rounded(from: readonly [number, number], to: readonly [number, number], up = false, steps = 5): [number, number][] {
  const [dr, dy] = [to[0] - from[0], to[1] - from[1]];
  return Array.from({length: steps + 1}, (_, i) => {
    const angle = i / steps * Math.PI / 2;
    const [early, late] = [Math.sin(angle), 1 - Math.cos(angle)];
    return [from[0] + dr * (up ? late : early), from[1] + dy * (up ? early : late)];
  });
}

/** A cap's profile (for `lathe`) from its side at [radius, y], over its shoulder and in to the middle,
 *  `height` further up. The higher `full`, the flatter its top and the tighter its shoulder. */
export function dome(radius: number, y: number, height: number, full = 2.6, steps = 12): [number, number][] {
  return Array.from({length: steps + 1}, (_, i) => {
    const angle = i / steps * Math.PI / 2;
    return [radius * Math.cos(angle) ** (2 / full), y + height * Math.sin(angle) ** (2 / full)];
  });
}

/** A solid pushed into another shape: `move` shifts each of its corners, and it's shaded as it then is. */
export function reshaped(geometry: BufferGeometry, move: (corner: Vector3) => void, crease = 50): BufferGeometry {
  const position = geometry.getAttribute("position");
  const corner = new Vector3();
  for (let i = 0; i < position.count; i++) {
    move(corner.fromBufferAttribute(position, i));
    position.setXYZ(i, corner.x, corner.y, corner.z);
  }
  return weighNormals(geometry, crease);
}

/** A patch for a label, facing +z and `width` by `height` mm round its origin, laid over a curved face:
 *  `depth` is how far back (z) the face is at x, y. */
export function drape(width: number, height: number, depth: (x: number, y: number) => number, cols = 10, rows = 6): BufferGeometry {
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  for (let row = 0; row <= rows; row++) for (let col = 0; col <= cols; col++) {
    const [u, v] = [col / cols, row / rows];
    const [x, y] = [(u - 0.5) * width, (v - 0.5) * height];
    positions.push(x, y, depth(x, y));
    uvs.push(u, v);
    if (row && col) {
      const [d, c] = [row * (cols + 1) + col, row * (cols + 1) + col - 1];
      const [b, a] = [d - cols - 1, c - cols - 1];
      indices.push(a, b, d, a, d, c);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// --- Bent metal ---

/** A route through `points` with each corner rounded to `radius` mm (less where its legs are short), as
 *  a lead bent round a tool. */
export function bent(points: readonly Vector3[], radius: number, steps = 5): Vector3[] {
  const route = points.filter((p, i) => i === 0 || p.distanceToSquared(points[i - 1]) > 1e-10);
  if (route.length < 3 || !radius) return route.map(p => p.clone());
  const out = [route[0].clone()];
  for (let i = 1; i < route.length - 1; i++) {
    const p = route[i];
    const into = route[i - 1].clone().sub(p), away = route[i + 1].clone().sub(p);
    const [a, b] = [into.length(), away.length()];
    into.normalize();
    away.normalize();
    const half = Math.acos(Math.max(-1, Math.min(1, into.dot(away)))) / 2;
    if (half > 88 * DEGREES || half < 1e-3) {
      out.push(p.clone());
      continue;
    }
    // Half of a leg shared with another bend, nearly all of one that isn't.
    const reach = Math.min(radius / Math.tan(half), a * (i === 1 ? 0.95 : 0.5), b * (i === route.length - 2 ? 0.95 : 0.5));
    const middle = p.clone().addScaledVector(into.clone().add(away).normalize(), reach / Math.cos(half));
    const start = p.clone().addScaledVector(into, reach).sub(middle), end = p.clone().addScaledVector(away, reach).sub(middle);
    const axis = start.clone().cross(end).normalize();
    const sweep = start.angleTo(end);
    for (let k = 0; k <= steps; k++) out.push(start.clone().applyAxisAngle(axis, sweep * k / steps).add(middle));
  }
  out.push(route[route.length - 1].clone());
  return out;
}

/** A corner of a flat strip's route, and how wide the strip is there. */
export type StripPoint = readonly [at: Vector3, width: number];

/** A flat strip of metal `thickness` mm thick along a route, its width along `side`: an IC's leg, a
 *  solder lug, a contact. It bends at the route's corners, `bend` mm round, and narrows evenly between
 *  points of different widths. */
export function strip(route: readonly StripPoint[], thickness: number, side: Vector3, bend = 0.3): BufferGeometry {
  const points = route.map(([at]) => at);
  const line = bent(points, bend, 4);
  // The rounded line's width at a point: the route's, where it's nearest.
  const widthNear = (p: Vector3) => {
    let best = {distance: Infinity, width: route[0][1]};
    for (let i = 1; i < points.length; i++) {
      const leg = points[i].clone().sub(points[i - 1]);
      const t = Math.max(0, Math.min(1, p.clone().sub(points[i - 1]).dot(leg) / (leg.lengthSq() || 1)));
      const distance = points[i - 1].clone().addScaledVector(leg, t).distanceTo(p);
      if (distance < best.distance - 1e-6) best = {distance, width: route[i - 1][1] + (route[i][1] - route[i - 1][1]) * t};
    }
    return best.width;
  };
  const across = side.clone().normalize();
  const rings = line.map((p, i) => {
    const before = line[Math.max(0, i - 1)], after = line[Math.min(line.length - 1, i + 1)];
    const [into, away] = [p.clone().sub(before).normalize(), after.clone().sub(p).normalize()];
    const tangent = into.add(away).normalize();
    const normal = tangent.clone().cross(across).normalize();
    // Across a sharp corner the strip keeps its thickness.
    const square = Math.max(0.5, away.lengthSq() ? Math.abs(tangent.dot(away)) : 1);
    const [w, t] = [across.clone().multiplyScalar(widthNear(p) / 2), normal.multiplyScalar(thickness / 2 / square)];
    return [p.clone().add(w).add(t), p.clone().sub(w).add(t), p.clone().sub(w).sub(t), p.clone().add(w).sub(t)];
  });
  const solid = new Solid();
  // Never printed on: plain UVs.
  const uv = () => [0, 0] as const;
  for (let i = 1; i < rings.length; i++) {
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      solid.quad(rings[i - 1][k], rings[i - 1][n], rings[i][n], rings[i][k], uv);
    }
  }
  const [first, last] = [rings[0], rings[rings.length - 1]];
  solid.quad(first[3], first[2], first[1], first[0], uv);
  solid.quad(last[0], last[1], last[2], last[3], uv);
  return solid.geometry(40);
}
