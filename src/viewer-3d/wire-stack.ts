import {Vector3} from "three";
import {GridPos, gridToPx} from "../project-file/grid";
import {DEFAULT_WIRE_WIDTH} from "../project-file/wire-gauge";
import type {ProjectFile, SavedWire} from "../project-file/project-file";
import {partPins} from "../project-file/pin-positions";
import {isBottomWire, isSolderPath, solderPathHoles, wirePoints} from "../project-file/wire-path";
import {isLead, WireEndFittings, WireFitting, wireFittings} from "../project-file/wire-fittings";
import {BOARD_BOTTOM_Y, BoardFrame, OFF_BOARD_LIFT, OFF_BOARD_PIN_JOINT_Y} from "./scene-kit";
import {isOnBoard} from "../project-file/off-board";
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
// those ends are joined (StackedWire.joined) at one height. A lead (a wire running off the board,
// to a part on the case: wire-fittings.ts) hangs in the air instead: laid after the wires lying on
// the board, it runs from the height one end needs to the other's, clearing them. Pure geometry
// from the project file (no editor state), in mm, the scene's frame.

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
  // A lead's end fastened to a connector (wire-fittings.ts) rather than soldered: its line ends
  // there, coming down into a plug's top or in at a screw terminal's opening.
  fitted: {from?: FittedEnd; to?: FittedEnd};
  // The bare wire stops at a pin or pad on the underside, or at a lifted pin off the board.
  onPin: {from: boolean; to: boolean};
}

// How a lead's end meets a connector in the scene: a plug's housing standing on the pin, `across`
// by `deep` mm (along the board's x and z), from `base` to `top` mm up, the wire coming out of its
// top (`pale`: a JST's nylon, else a dupont's black); or a screw terminal's opening, the wire going
// in along `inward`.
interface SideEntry {opening: Vector3; inward: Vector3}

export type FittedEnd =
  | {kind: "plug"; side?: SideEntry; bottom?: boolean; at: Vector3; base: number; top: number; across: number; deep: number; pale: boolean}
  | {kind: "screw"; opening: Vector3; inward: Vector3};

// Where plugs stand (mm): a dupont housing pushed onto a header's pins sits on its plastic, one
// pushed into a female header on its top, a JST's inside the header's walls, standing out of them.
const PLUG_SIDE = 2.4;
const PLUG_HEIGHTS: Record<"pin" | "socket" | "jst", [number, number]> = {pin: [2.5, 16.5], socket: [8.5, 20.5], jst: [1.6, 10]};
const JST_DEPTH = 3.6;
// The height (mm) of a screw terminal's opening, a 2.54 mm block's lower.
const SCREW_ENTRY = 3.6;
const FINE_SCREW_ENTRY = 2.9;
// How far (mm) a lead runs straight at a screw terminal's opening, at its height, to go in.
const SCREW_APPROACH = 3;
// A lead comes straight up out of a plug's top for PLUG_RISE mm, then bends over (PLUG_BEND mm
// round) toward its other end.
const PLUG_RISE = 1;
const PLUG_BEND = 3;
const PLUG_BEND_STEPS = 10;
// A lead soldered at its end (into a hole, or to the pin of a part off the board) comes in low for
// its last LANDING mm: under the body of a part standing over its pins, as an LED or a pot does.
const LANDING = 3.5;
// A lead turns its corners on a wider curve than a wire lying on the board (mm).
const LEAD_BEND_RADIUS = 2.5;

const DEFAULT_WIRE_COLOR = "#777676";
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

interface FlatPlace {
  x: number;
  z: number;
}

// Holes in the scene, flat on the board.
function holePlaces(frame: BoardFrame, holes: GridPos[]): FlatPlace[] {
  return holes.map(([c, r]) => ({x: frame.x(gridToPx(c)), z: frame.z(gridToPx(r))}));
}

// The wire's route through its holes, flat on the board, with each bend rounded off.
function roundedRoute(frame: BoardFrame, holes: GridPos[]): FlatPlace[] {
  return rounded(holePlaces(frame, holes));
}

// A route through these places, with each bend rounded off (`radius` mm round, where its legs are long enough).
function rounded(places: FlatPlace[], radius = BEND_RADIUS): FlatPlace[] {
  const points = places.filter((p, i, all) => i === 0 || Math.hypot(p.x - all[i - 1].x, p.z - all[i - 1].z) > 1e-6);
  if (points.length < 3) return points;
  const route = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const inLength = Math.hypot(b.x - a.x, b.z - a.z), outLength = Math.hypot(c.x - b.x, c.z - b.z);
    const reach = Math.min(radius, inLength / 2, outLength / 2);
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
  const parts = partPins(project);
  const holesOf = (of: typeof parts) => new Set(of.flatMap(part => part.pins.map(pin => keyOf(pin.at))));
  const pins = holesOf(parts);
  // A surface-mount part's pads are on the copper side: a wire on top has nothing to clear there.
  const through = holesOf(parts.filter(part => part.side !== "bottom"));
  const fittings = wireFittings(project);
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
    // Leads hang in the air over the board: laid after the wires lying on it, which they clear.
    const side = jumpers.filter(({wire}) => isBottomWire(wire) === bottom);
    const inAir = (wire: SavedWire) => !bottom && isLead(wire, project.board);
    for (const {wire, index} of [...side.filter(({wire}) => !inAir(wire)), ...side.filter(({wire}) => inAir(wire))]) {
      const width = wire.width ?? DEFAULT_WIRE_WIDTH;
      const radius = wireRadius(width);
      const lead = inAir(wire);
      // A lead's ends on connectors: it goes in at a screw terminal's opening, out of a plug's top.
      const fitted = lead ? fittedEnds(fittings[index], frame, project) : {};
      const path = sampled(lead ? leadRoute(frame, wire, fitted) : roundedRoute(frame, wirePoints(wire)));
      const total = path[path.length - 1].s;
      // The height each point's centre rests at, above the face it lies on: a wire on the board
      // lies on it, a lead runs from the height one end needs to the other's.
      // A part off the board stands lifted (OFF_BOARD_LIFT), its pins showing below it: a lead
      // soldered to one is soldered there, in sight.
      const onLiftedPin = (end: "from" | "to") => !isOnBoard(project.board, wire[end]) && pins.has(keyOf(wire[end]));
      const base = lead
        ? leadHeights(path, endRest(fitted.from, radius, onLiftedPin("from")), endRest(fitted.to, radius, onLiftedPin("to")))
        : path.map(() => radius);
      // How high each point's centre has to be.
      const need = base.slice();

      // Near each end, the wires that pass over that end's hole, or end there too, crossing it:
      // this wire stays under them there. One lying along it there, it rides on top of. (A lead
      // is laid over them all.)
      const underNear: {wire: number; from: number; to: number}[] = [];
      for (const end of lead ? [] : ["from", "to"] as const) {
        const hole = wire[end];
        const leg = endLeg(wire, end);
        const next = end === "from" ? leg[1] : leg[0];
        const dx = next[0] - hole[0], dy = next[1] - hole[1];
        for (const other of jumpers) {
          if (other.index >= index || isBottomWire(other.wire) !== bottom) continue;
          const passing = legsOver(other.wire, hole);
          const ending = (["from", "to"] as const).filter(e => sameHole(other.wire[e], hole)).map(e => endLeg(other.wire, e));
          const crossing = [...passing, ...ending];
          if (!crossing.length) continue;
          // How quickly the legs separate per mm from this hole. When two ends leave in
          // opposite directions (e.g. across a T), the nearest point stays at the hole.
          const separation = crossing.map(([a, b]) => {
            if (ending.length) {
              const far = sameHole(a, hole) ? b : a;
              if (dx * (far[0] - hole[0]) + dy * (far[1] - hole[1]) <= 0) return 1;
            }
            const x = b[0] - a[0], y = b[1] - a[1];
            return Math.abs(dx * y - dy * x) / (Math.hypot(dx, dy) * Math.hypot(x, y));
          });
          if (separation.includes(0)) continue; // The legs run together: stack them.
          const reach = Math.min(6, (radius + wireRadius(other.wire.width ?? DEFAULT_WIRE_WIDTH) + GAP + 0.3) / Math.max(0.25, Math.min(...separation)));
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
          const holds = (bottom ? pins : through).has(key) || ends.some(e => {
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

      // Eased: each rise (over where it rests) held a little either side, then let down on a smooth curve.
      const height = need.slice();
      need.forEach((h, k) => {
        const lift = h - base[k];
        if (lift <= 1e-4) return;
        const ramp = rampFor(lift);
        for (let m = k - 1; m >= 0 && path[k].s - path[m].s < PLATEAU + ramp; m--) height[m] = Math.max(height[m], base[m] + lift * ease(path[k].s - path[m].s, ramp));
        for (let m = k + 1; m < path.length && path[m].s - path[k].s < PLATEAU + ramp; m++) height[m] = Math.max(height[m], base[m] + lift * ease(path[m].s - path[k].s, ramp));
      });

      laid.add(index, path.map((p, k) => ({x: p.x, z: p.z, h: height[k]})), radius);
      widest = Math.max(widest, radius);
      const points = path.map((p, k) => new Vector3(p.x, bottom ? BOARD_BOTTOM_Y - height[k] : height[k], p.z));
      if (lead) followHeaderSide(points, fitted, frame, radius);
      const laidLine = simplified(points);
      const joined = {from: plainBend(keyOf(wire.from)), to: plainBend(keyOf(wire.to))};
      const line = lead ? outOfPlugs(laidLine, fitted) : laidLine;
      const atPin = (end: "from" | "to") => bottom ? pins.has(keyOf(wire[end])) : lead && onLiftedPin(end);
      const onPin = {from: atPin("from"), to: atPin("to")};
      out.push({index, line, radius, color: wire.color ?? DEFAULT_WIRE_COLOR, width, bottom, joined, fitted, onPin});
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

// A lead's fittings in the scene.
function fittedEnds(fittings: WireEndFittings = {}, frame: BoardFrame, project: ProjectFile): StackedWire["fitted"] {
  // A connector off the board stands lifted with its part (OFF_BOARD_LIFT).
  const liftOf = (fitting: WireFitting) => isOnBoard(project.board, fitting.at) ? 0 : OFF_BOARD_LIFT;
  return {
    ...(fittings.from ? {from: fittedEnd(fittings.from, frame, liftOf(fittings.from))} : {}),
    ...(fittings.to ? {to: fittedEnd(fittings.to, frame, liftOf(fittings.to))} : {}),
  };
}

function fittedEnd(fitting: WireFitting, frame: BoardFrame, lift: number): FittedEnd {
  const [fx, fy] = fitting.facing ?? [0, 1];
  if (fitting.kind === "screw" || fitting.sidePlugLength) {
    const reach = fitting.reach ?? 1;
    const y = fitting.definitionId.startsWith("screw-terminal-254") ? FINE_SCREW_ENTRY : SCREW_ENTRY;
    const opening = new Vector3(frame.x(gridToPx(fitting.at[0] + fx * reach)), y + lift, frame.z(gridToPx(fitting.at[1] + fy * reach)));
    const inward = new Vector3(-fx, 0, -fy);
    if (fitting.sidePlugLength) {
      const length = fitting.sidePlugLength;
      opening.y = 1.4 + lift;
      return {kind: "plug", bottom: fitting.bottom, side: {opening, inward}, pale: false,
        at: opening.clone().addScaledVector(inward, length / 2), base: opening.y - PLUG_SIDE / 2, top: opening.y + PLUG_SIDE / 2,
        across: fx ? length : PLUG_SIDE, deep: fy ? length : PLUG_SIDE};
    }
    return {kind: "screw", opening, inward};
  }
  const [base, top] = PLUG_HEIGHTS[fitting.kind];
  // A JST housing is deeper than it's wide, across the header.
  const deep = fitting.kind === "jst" ? JST_DEPTH : PLUG_SIDE;
  const alongX = Math.abs(fx) > Math.abs(fy);
  return {
    kind: "plug", bottom: fitting.bottom, at: new Vector3(frame.x(gridToPx(fitting.at[0])), lift, frame.z(gridToPx(fitting.at[1]))), base: base + lift, top: top + lift,
    across: alongX ? deep : PLUG_SIDE, deep: alongX ? PLUG_SIDE : deep, pale: fitting.kind === "jst",
  };
}

// A lead's route, flat: through its holes, but into a screw terminal's opening from straight in
// front of it (as the 2D board draws it, leadLine()), rather than to its pin's hole.
function leadRoute(frame: BoardFrame, wire: SavedWire, fitted: StackedWire["fitted"]): FlatPlace[] {
  const places = holePlaces(frame, wirePoints(wire));
  const to = fitted.to?.kind === "plug" ? fitted.to.side : fitted.to;
  const from = fitted.from?.kind === "plug" ? fitted.from.side : fitted.from;
  if (to) places.splice(places.length - 1, 1, ...inAtOpening(to, places[places.length - 2]));
  if (from) places.splice(0, 1, ...inAtOpening(from, places[1]).reverse());
  return rounded(places, LEAD_BEND_RADIUS);
}

// The last of a lead's route into a screw terminal's opening, from the place before it: straight in
// from in front of the opening, unless that place is in front of it already.
function inAtOpening(end: SideEntry, before: FlatPlace | undefined): FlatPlace[] {
  const opening = {x: end.opening.x, z: end.opening.z};
  if (before) {
    // How far out in front of the opening the place before is, and how far to one side.
    const dx = before.x - opening.x, dz = before.z - opening.z;
    const out = -(dx * end.inward.x + dz * end.inward.z), aside = Math.abs(dx * end.inward.z - dz * end.inward.x);
    if (out > 0.5 && aside < 0.05) return [opening];
  }
  return [{x: opening.x - end.inward.x * SCREW_APPROACH, z: opening.z - end.inward.z * SCREW_APPROACH}, opening];
}

// Where a lead's end rests: how high its centre is there (mm), and for how far along it keeps that
// height. Over a plug, high enough to have come up out of its top and bent over; at a screw
// terminal, at its opening's height all the way in; soldered (into a hole, or to the pin of a part
// off the board), down where a wire lies; on the pin of a part off the board, lifted with it, on its
// pin below its body.
function endRest(end: FittedEnd | undefined, radius: number, onLiftedPin = false): {height: number; hold: number} {
  if (end?.kind === "plug" && end.side) return {height: end.side.opening.y, hold: SCREW_APPROACH};
  if (end?.kind === "plug") return {height: end.top + PLUG_RISE + PLUG_BEND, hold: PLUG_BEND};
  if (end?.kind === "screw") return {height: end.opening.y, hold: SCREW_APPROACH};
  if (onLiftedPin) return {height: OFF_BOARD_PIN_JOINT_Y, hold: LANDING};
  return {height: radius, hold: LANDING};
}

// The heights a lead rests at along its route: each end's held, and between them the one eased
// into the other, as a wire hanging between two places falls (or rises) from one to the other.
function leadHeights(path: FlatPoint[], from: {height: number; hold: number}, to: {height: number; hold: number}): number[] {
  const total = path[path.length - 1].s;
  // On a short lead the held stretches give way, keeping some of it to fall in.
  const share = Math.min(1, total * 0.8 / Math.max(1e-6, from.hold + to.hold));
  const start = from.hold * share, end = total - to.hold * share;
  return path.map(({s}) => {
    const u = end > start ? Math.min(1, Math.max(0, (s - start) / (end - start))) : s >= end ? 1 : 0;
    return from.height + (to.height - from.height) * u * u * (3 - 2 * u);
  });
}

// Heights so far are distances from the supporting face. A lead plugged in from
// below follows the underside until it can turn round the edge of the board.
function followHeaderSide(points: Vector3[], fitted: StackedWire["fitted"], frame: BoardFrame, radius: number) {
  const below = (end?: FittedEnd) => end?.kind === "plug" && !!end.bottom;
  const from = below(fitted.from), to = below(fitted.to);
  if (!from && !to) return;
  for (const end of [fitted.from, fitted.to]) {
    if (end?.kind !== "plug" || !end.bottom) continue;
    end.top = BOARD_BOTTOM_Y - end.top;
    end.base = BOARD_BOTTOM_Y - end.base;
  }
  if (!from) points.reverse();
  // Switch faces at the first point clear of the board. Both ends can be underneath.
  for (const point of points) {
    if (!(from && to) && (Math.abs(point.x) > frame.width / 2 + radius || Math.abs(point.z) > frame.depth / 2 + radius)) break;
    point.y = BOARD_BOTTOM_Y - point.y;
  }
  if (!from) points.reverse();
}

// The line with each end on a plug coming up out of its top: straight up, then bending over into
// the line where it runs on (endRest()).
function outOfPlugs(line: Vector3[], fitted: StackedWire["fitted"]): Vector3[] {
  let out = line;
  if (fitted.from?.kind === "plug" && !fitted.from.side) out = outOfPlug(out, fitted.from);
  if (fitted.to?.kind === "plug" && !fitted.to.side) out = outOfPlug([...out].reverse(), fitted.to).reverse();
  return out;
}

// `line` starting over the plug `end`, starting in its top instead.
function outOfPlug(line: Vector3[], end: Extract<FittedEnd, {kind: "plug"}>): Vector3[] {
  const top = new Vector3(end.at.x, end.top, end.at.z);
  const direction = end.bottom ? -1 : 1;
  const riser = new Vector3(end.at.x, end.top + direction * PLUG_RISE, end.at.z);
  const kept = withoutFirst(line, PLUG_BEND);
  const q = kept[0];
  // Which way it runs on from there: along the line, or else away from the plug.
  const heading = kept.length > 1 ? kept[1].clone().sub(q) : new Vector3(q.x - top.x, 0, q.z - top.z);
  if (heading.lengthSq() < 1e-9) heading.set(1, 0, 0);
  heading.normalize();
  // A cubic close to a quarter circle when the two ends are square to each other.
  const pull = riser.distanceTo(q) * 0.39;
  const c1 = riser.clone().add(new Vector3(0, direction * pull, 0));
  const c2 = q.clone().addScaledVector(heading, -pull);
  const bend: Vector3[] = [];
  for (let k = 1; k < PLUG_BEND_STEPS; k++) {
    const t = k / PLUG_BEND_STEPS, u = 1 - t;
    bend.push(riser.clone().multiplyScalar(u * u * u)
      .addScaledVector(c1, 3 * u * u * t).addScaledVector(c2, 3 * u * t * t).addScaledVector(q, t * t * t));
  }
  return [top, riser, ...bend, ...kept];
}

// `line` without its first `cut` mm.
function withoutFirst(line: Vector3[], cut: number): Vector3[] {
  let left = cut;
  for (let i = 1; i < line.length; i++) {
    const run = line[i].distanceTo(line[i - 1]);
    if (run > left) return [line[i - 1].clone().lerp(line[i], left / run), ...line.slice(i)];
    left -= run;
  }
  return [line[line.length - 1].clone()];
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
