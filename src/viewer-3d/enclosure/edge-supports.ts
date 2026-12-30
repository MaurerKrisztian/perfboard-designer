import {Box3, Mesh} from "three";
import {solderJoints} from "../../board-render";
import {gridToPx} from "../../project-file/grid";
import type {ProjectFile} from "../../project-file/project-file";
import {isBottomWire, isSolderPath, wirePoints} from "../../project-file/wire-path";
import type {BoardModel} from "../board-model";
import {BOARD_THICKNESS, LEAD_TIP_Y} from "../scene-kit";

// Holding a board by its edges: ledges under them with a wall round the outside, and
// pegs under the lid that keep it down. All in plan, in mm from the board's centre (x right, z front).
export interface Rect {x0: number; x1: number; z0: number; z1: number}
export interface Peg {x: number; z: number}
export interface Obstacles {
  // Joints, wires and parts in the way of a ledge or the wall beside it.
  below: Rect[];
  // Parts and wires in the way of a peg coming down from the lid.
  above: Rect[];
}

export const LEDGE = 1.5;
export const PEG_RADIUS = 2.5;
// Left between a peg and the board, so the lid still closes on a slightly thick one.
export const PEG_GAP = 0.2;
const RUN = 5;
const SUPPORT_WALL = 1.6;
const JOINT_RADIUS = 1.1;
const STEP = 0.5;

export const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
const around = (x: number, z: number, r: number): Rect => ({x0: x - r, x1: x + r, z0: z - r, z1: z + r});

export function measureObstacles(project: ProjectFile, model: BoardModel): Obstacles {
  const below: Rect[] = [], above: Rect[] = [];
  const {width, depth} = model.frame;
  const place = ([col, row]: readonly number[]) => [model.frame.x(gridToPx(col)), model.frame.z(gridToPx(row))];
  for (const at of solderJoints(project)) {
    const [x, z] = place(at);
    below.push(around(x, z, JOINT_RADIUS));
  }
  // Follow each wire's route: a box round a whole diagonal one would block edges it's nowhere near.
  for (const wire of project.wires) {
    const under = isBottomWire(wire) || isSolderPath(wire);
    const points = wirePoints(wire).map(place);
    points.slice(1).forEach(([bx, bz], i) => {
      const [ax, az] = points[i];
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
      for (let n = 0; n <= steps; n++) {
        (under ? below : above).push(around(ax + (bx - ax) * n / steps, az + (bz - az) * n / steps, JOINT_RADIUS));
      }
    });
  }
  // Mesh by mesh, so the space beside a part's narrow pieces stays usable.
  const box = new Box3();
  for (const {object, item, bottom} of model.pickTargets()) {
    if (item.kind !== "part") continue;
    object.updateWorldMatrix(true, true);
    object.traverse(child => {
      if (!(child instanceof Mesh)) return;
      box.setFromObject(child);
      const rect = {x0: box.min.x - 0.3, x1: box.max.x + 0.3, z0: box.min.z - 0.3, z1: box.max.z + 0.3};
      const pastEdge = box.min.x < -width / 2 || box.max.x > width / 2 || box.min.z < -depth / 2 || box.max.z > depth / 2;
      // Ordinary leads are in the joints already.
      if (bottom || box.min.y < LEAD_TIP_Y - 0.5 || (pastEdge && box.min.y < -0.05)) below.push(rect);
      if (!bottom && box.max.y > -BOARD_THICKNESS / 2) above.push(rect);
    });
  }
  return {below, above};
}

/** How far the case's inside (its wall, or a lid post) is from each of the board's edges. */
export interface Room {left: number; right: number; back: number; front: number}

// From each corner, the first clear stretch along both of its edges. Two at the corner itself make
// an L. Where something's in the way they slide along, up to the middle of the edge.
export function edgeSupports(width: number, depth: number, clearance: number, room: Room, {below, above}: Obstacles,
  canPlacePeg?: (peg: Peg) => boolean) {
  const w = width / 2, d = depth / 2;
  // Join the wall or post when the slit left beside it would be too narrow to print.
  const outward = (free: number) => free < clearance + SUPPORT_WALL + 0.8 ? free + 0.3 : clearance + SUPPORT_WALL;
  const free = (rect: Rect, obstacles: Rect[]) => !obstacles.some(other => overlaps(rect, other));
  const supports: Rect[] = [], pegs: Peg[] = [];
  let corners = 0;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const outX = outward(sx < 0 ? room.left : room.right), outZ = outward(sz < 0 ? room.back : room.front);
    const rect = (nearX: number, farX: number, nearZ: number, farZ: number): Rect => ({
      x0: Math.min(sx * nearX, sx * farX), x1: Math.max(sx * nearX, sx * farX),
      z0: Math.min(sz * nearZ, sz * farZ), z1: Math.max(sz * nearZ, sz * farZ),
    });
    const slide = (half: number, make: (from: number, to: number, atCorner: boolean) => Rect) => {
      const run = Math.min(RUN, half);
      for (let s = 0; s <= half - run + 1e-6; s += STEP) {
        const candidate = make(half - s - run, half - s, s === 0);
        if (free(candidate, below)) return candidate;
      }
    };
    const found = [
      slide(w, (from, to, corner) => rect(from, corner ? w + outX : to, Math.max(0, d - LEDGE), d + outZ)),
      slide(d, (from, to, corner) => rect(Math.max(0, w - LEDGE), w + outX, from, corner ? d + outZ : to)),
    ].filter((item): item is Rect => !!item);
    if (found.length) corners++;
    supports.push(...found);

    const px = Math.max(0, w - PEG_RADIUS), pz = Math.max(0, d - PEG_RADIUS);
    for (let s = 0; s <= Math.max(px, pz); s += STEP) {
      const spot = [{x: px - s, z: pz}, {x: px, z: pz - s}].map(p => ({x: sx * p.x, z: sz * p.z}))
        .find((p, i) => s <= (i ? pz : px) && free(around(p.x, p.z, PEG_RADIUS), above) && (!canPlacePeg || canPlacePeg(p)));
      if (!spot) continue;
      // One is enough where a small board's corners share it.
      if (!pegs.some(p => Math.hypot(p.x - spot.x, p.z - spot.z) < 2 * PEG_RADIUS + 1)) pegs.push(spot);
      break;
    }
  }
  return {supports, pegs, corners};
}
