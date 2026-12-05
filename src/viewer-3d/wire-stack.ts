import {Vector3} from "three";
import {GridPos, gridToPx} from "../project-file/grid";
import type {ProjectFile, SavedWire} from "../project-file/project-file";
import {partPins} from "../project-file/pin-positions";
import {isBottomWire, isSolderPath, solderPathHoles, wirePoints} from "../project-file/wire-path";
import {BOARD_BOTTOM_Y, BoardFrame} from "./scene-kit";
import {wireRadius} from "./wire-paths";

// Where each jumper wire lies in 3D: laid on the board in the order the file lists them (the order
// the 2D board draws them in, a later wire on top), each one lifted just enough to clear what's
// already there, then eased up and down so it rises and falls as a real wire would. Clearing is
// worked out from the wires already laid as they are (their arches, the wires they ride on), not
// from a rule per crossing, so any number of wires stack: one crossing another, three through one
// point, a wire lying along another and riding over its arches, a crossing at a shallow angle (a
// long stretch apart), a bend over a wire. A wire also rises over a hole holding a pin or another
// wire's end (the lead or the bare end standing in it), as the 2D board's wires go over them.
// Two exceptions keep wire ends where they belong:
// - near its own end hole, a wire stays under one that passes over that hole (or ends there too):
//   the 2D board has the passing wire go over the end, which slips under it into the hole;
// - a wire doesn't rise over a hole holding the end of a later wire lying along it there: that
//   wire rides on top of it, its bare end going down past it into the hole.
// Wires on the solder side do the same under the board, among themselves. Two wires of one look
// ending in a hole with nothing else in it are a bend made of two wires, as old files have them:
// those ends are joined (StackedWire.joined) at one height. Pure geometry from the project file (no
// editor state), in mm, the scene's frame.

/** A jumper wire's centreline in the scene, from its `from` hole to its `to` hole. */
export interface StackedWire {
  index: number;
  line: Vector3[];
  radius: number;
  color: string;
  width: number;
  bottom: boolean;
  // An end that's a plain bend: it and one other wire of the same look end in a hole with nothing
  // else in it, as wires drawn before bent wires existed made each bend. The two are one wire bent
  // there, not two soldered into the hole.
  joined: {from: boolean; to: boolean};
}

const DEFAULT_WIRE_COLOR = "#777676";
const DEFAULT_WIRE_WIDTH = 4;
// The clear space between a wire and one it goes over, in mm.
const GAP = 0.15;
// How high (mm, above the board, to the wire's underside) a wire passes over a hole holding a pin,
// a lead or a wire's bare end, and how near the hole's middle that counts.
const HOLE_CLEARANCE = 1.5;
const HOLE_REACH = 0.7;
// A wire turns on a curve rather than at a point, as the 2D board draws it: its radius in mm (the
// 2D view's 14 px), in this many steps.
export const BEND_RADIUS = 14 * 2.54 / 50;
const BEND_STEPS = 6;
// How finely (mm) a wire is followed while working out how high it goes.
const STEP = 0.3;
// A rise stays at its height this far either side of what it clears (mm), and eases down over a
// run that grows with how high it rose.
const PLATEAU = 0.3;
const rampFor = (lift: number) => 0.9 + 0.65 * lift;
// Points of a wire's final line closer to a straight line than this (mm) are left out.
const SIMPLIFY = 0.004;

interface FlatPoint {
  x: number;
  z: number;
  // How far along the wire (mm).
  s: number;
}

const keyOf = ([c, r]: readonly number[]) => `${c},${r}`;
const sameHole = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1];

// The wire's route through its holes, flat on the board, with each bend rounded off.
function roundedRoute(frame: BoardFrame, holes: GridPos[]): {x: number; z: number}[] {
  const points = holes.map(([c, r]) => ({x: frame.x(gridToPx(c)), z: frame.z(gridToPx(r))}))
    .filter((p, i, all) => i === 0 || p.x !== all[i - 1].x || p.z !== all[i - 1].z);
  if (points.length < 3) return points;
  const route = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const inLength = Math.hypot(b.x - a.x, b.z - a.z), outLength = Math.hypot(c.x - b.x, c.z - b.z);
    const reach = Math.min(BEND_RADIUS, inLength / 2, outLength / 2);
    const from = {x: b.x - (b.x - a.x) / inLength * reach, z: b.z - (b.z - a.z) / inLength * reach};
    const to = {x: b.x + (c.x - b.x) / outLength * reach, z: b.z + (c.z - b.z) / outLength * reach};
    for (let k = 0; k <= BEND_STEPS; k++) {
      const t = k / BEND_STEPS;
      route.push({
        x: from.x * (1 - t) * (1 - t) + b.x * 2 * (1 - t) * t + to.x * t * t,
        z: from.z * (1 - t) * (1 - t) + b.z * 2 * (1 - t) * t + to.z * t * t,
      });
    }
  }
  route.push(points[points.length - 1]);
  return route;
}

// The route sampled every STEP mm, keeping its corners.
function sampled(route: {x: number; z: number}[]): FlatPoint[] {
  const out: FlatPoint[] = [{...route[0], s: 0}];
  let s = 0;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1], b = route[i];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    if (length < 1e-6) continue;
    const steps = Math.max(1, Math.ceil(length / STEP));
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      out.push({x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, s: s + length * t});
    }
    s += length;
  }
  return out;
}

// The segments of the wires laid so far, in cells of the board, to find what's near a point fast.
// Heights are of a wire's centre above the face it lies on.
interface LaidSegment {
  ax: number; az: number; ah: number;
  bx: number; bz: number; bh: number;
  radius: number;
  wire: number;
}

class LaidWires {
  private readonly cells = new Map<string, LaidSegment[]>();
  private stamp = 0;
  private readonly seen = new WeakMap<LaidSegment, number>();
  private static readonly CELL = 2;

  add(wire: number, line: {x: number; z: number; h: number}[], radius: number) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i];
      const segment: LaidSegment = {ax: a.x, az: a.z, ah: a.h, bx: b.x, bz: b.z, bh: b.h, radius, wire};
      const pad = radius;
      for (const key of this.cellsAround(Math.min(a.x, b.x) - pad, Math.min(a.z, b.z) - pad, Math.max(a.x, b.x) + pad, Math.max(a.z, b.z) + pad)) {
        const list = this.cells.get(key);
        if (list) list.push(segment);
        else this.cells.set(key, [segment]);
      }
    }
  }

  private *cellsAround(x0: number, z0: number, x1: number, z1: number): Generator<string> {
    const size = LaidWires.CELL;
    for (let cx = Math.floor(x0 / size); cx <= Math.floor(x1 / size); cx++) {
      for (let cz = Math.floor(z0 / size); cz <= Math.floor(z1 / size); cz++) yield `${cx},${cz}`;
    }
  }

  /** Each segment within `reach` (mm, flat on the board) of (x, z), once. */
  near(x: number, z: number, reach: number, visit: (segment: LaidSegment) => void) {
    const stamp = ++this.stamp;
    for (const key of this.cellsAround(x - reach, z - reach, x + reach, z + reach)) {
      for (const segment of this.cells.get(key) ?? []) {
        if (this.seen.get(segment) === stamp) continue;
        this.seen.set(segment, stamp);
        visit(segment);
      }
    }
  }
}

// How far (flat) (x, z) is from a segment, and the segment's height there.
function nearestOn(segment: LaidSegment, x: number, z: number): {distance: number; height: number} {
  const dx = segment.bx - segment.ax, dz = segment.bz - segment.az;
  const length2 = dx * dx + dz * dz;
  const t = length2 ? Math.max(0, Math.min(1, ((x - segment.ax) * dx + (z - segment.az) * dz) / length2)) : 0;
  return {
    distance: Math.hypot(x - (segment.ax + dx * t), z - (segment.az + dz * t)),
    height: segment.ah + (segment.bh - segment.ah) * t,
  };
}

// Ramer–Douglas–Peucker: the line with points that add nothing (within SIMPLIFY) left out.
function simplified(line: Vector3[]): Vector3[] {
  if (line.length < 3) return line;
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const stack: [number, number][] = [[0, line.length - 1]];
  const segment = new Vector3(), offset = new Vector3();
  while (stack.length) {
    const [first, last] = stack.pop() as [number, number];
    segment.subVectors(line[last], line[first]);
    const length2 = segment.lengthSq();
    let worst = -1, worstDistance = SIMPLIFY;
    for (let i = first + 1; i < last; i++) {
      offset.subVectors(line[i], line[first]);
      const t = length2 ? Math.max(0, Math.min(1, offset.dot(segment) / length2)) : 0;
      const distance = offset.addScaledVector(segment, -t).length();
      if (distance > worstDistance) [worst, worstDistance] = [i, distance];
    }
    if (worst > 0) {
      keep[worst] = 1;
      stack.push([first, worst], [worst, last]);
    }
  }
  return line.filter((_, i) => keep[i]);
}

// Each leg of a wire, as grid points.
function legsOf(wire: SavedWire): [GridPos, GridPos][] {
  const points = wirePoints(wire);
  return points.slice(1).map((to, i) => [points[i], to]);
}

// Whether hole `at` lies on a leg (its ends included).
function onLeg(at: GridPos, [a, b]: [GridPos, GridPos]): boolean {
  const cross = (b[0] - a[0]) * (at[1] - a[1]) - (b[1] - a[1]) * (at[0] - a[0]);
  if (cross !== 0) return false;
  return Math.min(a[0], b[0]) <= at[0] && at[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= at[1] && at[1] <= Math.max(a[1], b[1]);
}

const parallel = ([a, b]: [GridPos, GridPos], [c, d]: [GridPos, GridPos]) =>
  (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]) === 0;

// The leg of `wire` that ends at its end `end`.
function endLeg(wire: SavedWire, end: "from" | "to"): [GridPos, GridPos] {
  const legs = legsOf(wire);
  return end === "from" ? legs[0] : legs[legs.length - 1];
}

// The legs of `wire` that pass over hole `at` (through it, or bending at it), not counting its
// own ends.
function legsOver(wire: SavedWire, at: GridPos): [GridPos, GridPos][] {
  if (sameHole(wire.from, at) || sameHole(wire.to, at)) return [];
  return legsOf(wire).filter(leg => onLeg(at, leg));
}

/** Lays out every jumper wire of `project` in the scene (see the top). */
export function stackWires(project: ProjectFile, frame: BoardFrame): StackedWire[] {
  const pins = new Set(partPins(project).flatMap(part => part.pins.map(pin => keyOf(pin.at))));
  const jumpers = project.wires.map((wire, index) => ({wire, index})).filter(({wire}) => !isSolderPath(wire));
  // The holes holding a wire's end: which wire, and which end.
  const endsAt = new Map<string, {index: number; end: "from" | "to"}[]>();
  for (const {wire, index} of jumpers) {
    for (const end of ["from", "to"] as const) {
      const key = keyOf(wire[end]);
      endsAt.set(key, [...(endsAt.get(key) ?? []), {index, end}]);
    }
  }
  // Plain bends: a hole where two wires of one side, colour and width end, with nothing else in it
  // (no pin, no solder path, no other wire's end).
  const busy = new Set(pins);
  for (const wire of project.wires) if (isSolderPath(wire)) for (const hole of solderPathHoles(wire)) busy.add(keyOf(hole));
  const looksOf = (wire: SavedWire) => `${isBottomWire(wire)}|${(wire.color ?? DEFAULT_WIRE_COLOR).toLowerCase()}|${wire.width ?? DEFAULT_WIRE_WIDTH}`;
  const plainBend = (key: string) => {
    const ends = endsAt.get(key) ?? [];
    return ends.length === 2 && ends[0].index !== ends[1].index && !busy.has(key)
      && looksOf(project.wires[ends[0].index]) === looksOf(project.wires[ends[1].index]);
  };
  const out: StackedWire[] = [];
  for (const bottom of [false, true]) {
    const laid = new LaidWires();
    let widest = 0;
    for (const {wire, index} of jumpers.filter(({wire}) => isBottomWire(wire) === bottom)) {
      const width = wire.width ?? DEFAULT_WIRE_WIDTH;
      const radius = wireRadius(width);
      const holes = wirePoints(wire);
      const path = sampled(roundedRoute(frame, holes));
      const total = path[path.length - 1].s;
      // How high each point's centre has to be, above the face it lies on.
      const need = path.map(() => radius);

      // Near each end, the wires that pass over that end's hole, or end there too, crossing it:
      // this wire stays under them there. One lying along it there, it rides on top of.
      const underNear: {wire: number; from: number; to: number}[] = [];
      for (const end of ["from", "to"] as const) {
        const hole = wire[end];
        const leg = endLeg(wire, end);
        for (const other of jumpers) {
          if (other.index >= index || isBottomWire(other.wire) !== bottom) continue;
          const passing = legsOver(other.wire, hole);
          const ending = (["from", "to"] as const).filter(e => sameHole(other.wire[e], hole)).map(e => endLeg(other.wire, e));
          const crossing = [...passing, ...ending];
          if (!crossing.length || crossing.some(l => parallel(l, leg))) continue;
          // As far along this wire as it stays within reach of the other's line.
          const legDir = [leg[1][0] - leg[0][0], leg[1][1] - leg[0][1]];
          const sines = crossing.map(([a, b]) => {
            const d = [b[0] - a[0], b[1] - a[1]];
            return Math.abs(legDir[0] * d[1] - legDir[1] * d[0]) / (Math.hypot(...legDir) * Math.hypot(...d));
          });
          const reach = Math.min(6, (radius + wireRadius(other.wire.width ?? DEFAULT_WIRE_WIDTH) + GAP + 0.3) / Math.max(0.25, Math.min(...sines)));
          underNear.push(end === "from" ? {wire: other.index, from: 0, to: reach} : {wire: other.index, from: total - reach, to: total});
        }
      }

      // Over the wires laid so far.
      path.forEach((p, k) => {
        laid.near(p.x, p.z, radius + widest + GAP, segment => {
          if (underNear.some(u => u.wire === segment.wire && p.s >= u.from && p.s <= u.to)) return;
          const clear = radius + segment.radius + GAP;
          const {distance, height} = nearestOn(segment, p.x, p.z);
          if (distance >= clear) return;
          need[k] = Math.max(need[k], height + Math.sqrt(clear * clear - distance * distance));
        });
      });

      // Over holes holding a pin or another wire's end, along its legs (not its own ends), but
      // not one holding the end of a later wire lying along it.
      for (const leg of legsOf(wire)) {
        const [a, b] = leg;
        const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let t = 0; t <= steps; t++) {
          const at: GridPos = [a[0] + (b[0] - a[0]) * t / steps, a[1] + (b[1] - a[1]) * t / steps];
          if (!Number.isInteger(at[0]) || !Number.isInteger(at[1]) || sameHole(at, wire.from) || sameHole(at, wire.to)) continue;
          const key = keyOf(at);
          const ends = (endsAt.get(key) ?? []).filter(e => e.index !== index);
          const holds = pins.has(key) || ends.some(e => {
            const other = project.wires[e.index];
            const ridesOnTop = e.index > index && isBottomWire(other) === bottom && parallel(endLeg(other, e.end), leg);
            return !ridesOnTop;
          });
          if (!holds) continue;
          const hx = frame.x(gridToPx(at[0])), hz = frame.z(gridToPx(at[1]));
          path.forEach((p, k) => {
            if (Math.hypot(p.x - hx, p.z - hz) <= HOLE_REACH) need[k] = Math.max(need[k], HOLE_CLEARANCE + radius);
          });
        }
      }

      // Eased: each rise held a little either side, then let down on a smooth curve.
      const height = need.slice();
      need.forEach((h, k) => {
        const lift = h - radius;
        if (lift <= 1e-4) return;
        const ramp = rampFor(lift);
        for (let m = k - 1; m >= 0 && path[k].s - path[m].s < PLATEAU + ramp; m--) height[m] = Math.max(height[m], radius + lift * ease(path[k].s - path[m].s, ramp));
        for (let m = k + 1; m < path.length && path[m].s - path[k].s < PLATEAU + ramp; m++) height[m] = Math.max(height[m], radius + lift * ease(path[m].s - path[k].s, ramp));
      });

      laid.add(index, path.map((p, k) => ({x: p.x, z: p.z, h: height[k]})), radius);
      widest = Math.max(widest, radius);
      const line = simplified(path.map((p, k) => new Vector3(p.x, bottom ? BOARD_BOTTOM_Y - height[k] : height[k], p.z)));
      const joined = {from: plainBend(keyOf(wire.from)), to: plainBend(keyOf(wire.to))};
      out.push({index, line, radius, color: wire.color ?? DEFAULT_WIRE_COLOR, width, bottom, joined});
    }
  }
  // The two ends of a plain bend meet at one height: the higher of the two.
  const byIndex = new Map(out.map(wire => [wire.index, wire]));
  for (const [key, ends] of endsAt) {
    if (!plainBend(key)) continue;
    const points = ends.map(({index, end}) => {
      const line = (byIndex.get(index) as StackedWire).line;
      return end === "from" ? line[0] : line[line.length - 1];
    });
    const bottom = isBottomWire(project.wires[ends[0].index]);
    const y = bottom ? Math.min(...points.map(p => p.y)) : Math.max(...points.map(p => p.y));
    for (const point of points) point.y = y;
  }
  return out.sort((a, b) => a.index - b.index);
}

// How much of a rise is left `distance` mm from what it clears: all of it on the plateau, then
// easing down to nothing over `ramp`.
function ease(distance: number, ramp: number): number {
  if (distance <= PLATEAU) return 1;
  const u = (distance - PLATEAU) / ramp;
  return u >= 1 ? 0 : (1 + Math.cos(Math.PI * u)) / 2;
}

/** A wire being drawn (its holes in order): flat on the board, its bends rounded, `radius` mm thick. */
export function flatWireLine(frame: BoardFrame, holes: GridPos[], radius: number): Vector3[] {
  return roundedRoute(frame, holes).map(p => new Vector3(p.x, radius, p.z));
}
