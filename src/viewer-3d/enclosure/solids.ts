import type {Manifold, ManifoldToplevel, Vec2, Vec3} from "manifold-3d";
import {BufferAttribute, BufferGeometry, Group, Mesh} from "three";
import {STLExporter} from "three/examples/jsm/exporters/STLExporter.js";
import type {Opening} from "../../project-file/enclosure";
import {SNAP, Snap, snapProfiles, snapWindow} from "./snap-fit";
import {PEG_GAP, PEG_RADIUS, Rect} from "./edge-supports";
import {CasePlan, isEnd, openingHeight, POST_RADIUS, RIM_DEPTH, RIM_WIDTH} from "./fit";

// CAD + STL coordinates: X right, Y back, Z up. The preview rotates these same two solids
// into the board viewer's Y-up frame. The board and preview annotations never go into the STL.
export type CaseSolids = {base: BufferGeometry; lid: BufferGeometry; volume: number};
export type PrintParts = "both" | "base" | "lid";

function outline(width: number, depth: number, radius: number): Vec2[] {
  const x = width / 2, y = depth / 2;
  if (radius <= 0) return [[x, y], [-x, y], [-x, -y], [x, -y]];
  const points: Vec2[] = [];
  for (let side = 0; side < 4; side++) {
    const cx = (side === 0 || side === 3 ? 1 : -1) * (x - radius);
    const cy = (side < 2 ? 1 : -1) * (y - radius);
    for (let step = 0; step <= 12; step++) {
      const angle = (side + step / 12) * Math.PI / 2;
      points.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
    }
  }
  return points;
}

export function buildCase(cad: ManifoldToplevel, plan: CasePlan): CaseSolids {
  const {Manifold: M} = cad;
  const {width, depth, seam, height, radius, settings, lift, boardY, posts, mounts, supports, pegs} = plan;
  const {wall, tolerance, clearance, engagement} = settings;
  // Embind owns native memory even for intermediate transforms. Free it after copying the two
  // meshes, including when a boolean operation fails.
  const shapes: Manifold[] = [];
  const keep = (shape: Manifold) => { shapes.push(shape); return shape; };
  const at = (item: Manifold, x: number, z: number, y: number) => keep(item.translate(x, -z, y));
  const bore = (x: number, z: number, y: number, r: number, h: number) =>
    at(keep(M.cylinder(h, r, r, 40)), x, z, y);
  function inset(by: number, y: number, h: number) {
    return at(keep(M.extrude(outline(width - by * 2, depth - by * 2, radius - by), h)), 0, 0, y);
  }
  // Small 45° bevels leave a visible split line when closed and relieve the first print layer.
  function blank(bottom: number, top: number, lower: number, upper: number) {
    const ring = (by: number, y: number) =>
      outline(width - 2 * by, depth - 2 * by, radius - by).map(([x, v]): Vec3 => [x, v, y]);
    return keep(M.hull([...ring(lower, bottom), ...ring(0, bottom + lower),
      ...ring(0, top - upper), ...ring(upper, top)]));
  }
  function cutter(hole: Opening) {
    const {face, shape, width: w, u, v} = hole;
    const h = openingHeight(hole);
    const tool = keep(M.extrude(outline(w, h, shape === "rectangle" ? 0 : Math.min(w, h) / 2), wall + 2, 0, 0, [1, 1], true));
    if (face === "lid") return at(tool, u, v, seam + wall / 2);
    const upright = keep(tool.rotate(90, 0, 0));
    if (!isEnd(face)) return at(upright, u, (face === "front" ? 1 : -1) * (depth - wall) / 2, v);
    return at(keep(upright.rotate(0, 0, 90)), (face === "right" ? 1 : -1) * (width - wall) / 2, u, v);
  }

  // Make a tab and its matching window in one frame. Local X points out of
  // the case from the inside of the wall, Y runs along it and Z is up from
  // the seam. The button stays inside the outside dimensions of the case.
  function latch({face, u}: Snap) {
    const turn = {right: 0, back: 90, left: 180, front: -90}[face];
    const x = isEnd(face) ? (face === "right" ? 1 : -1) * (width / 2 - wall) : u;
    const z = isEnd(face) ? u : (face === "front" ? 1 : -1) * (depth / 2 - wall);
    const place = (part: Manifold) => at(keep(part.rotate(0, 0, turn)), x, z, seam);
    const box = (size: Vec3, centre: Vec3) => keep(keep(M.cube(size, true)).translate(centre));
    const section = (profile: Vec2[], span: number) =>
      keep(keep(keep(M.extrude(profile, span)).rotate(-90, 0, 0)).translate(0, -span / 2, 0));
    const profiles = snapProfiles(tolerance, engagement);
    const arm = section(profiles.arm, SNAP.width);
    const stop = place(section(profiles.stop, SNAP.width - 1));
    const relief = place(section(profiles.relief, SNAP.width + 2));
    // Three shallow grip marks identify the press pad from the outside.
    const grooves = [-2, 0, 2].map(y => box([0.6, 0.8, 2.4], [engagement + 0.05, y, -SNAP.shoulder - 2]));
    const tab = place(keep(M.difference([arm, ...grooves])));
    // Interrupt just the locating rim, leaving a gap on each side so the
    // arm flexes from the lid itself.
    const notch = place(box([5, SNAP.width + 2, RIM_DEPTH + 2], [-1.5, 0, -RIM_DEPTH / 2]));
    const {half, top, bottom} = snapWindow(wall, tolerance);
    const slot = place(box([wall + 2, half * 2, bottom - top], [wall / 2, 0, -(top + bottom) / 2]));
    const ring = (r: number): Vec3[] => {
      const by = r - 1;
      return [half + by, -half - by].flatMap(y => [[r, y, -top + by], [r, y, -bottom - by]] as Vec3[]);
    };
    const recess = place(keep(M.hull([...ring(0.8), ...ring(wall + 0.5)])));
    return {tab, stop, relief, notch, slot, recess};
  }

  function geometry(solid: Manifold) {
    if (solid.status() !== "NoError" || solid.isEmpty()) throw new Error("Could not build a closed solid.");
    const mesh = solid.getMesh();
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(mesh.vertProperties, 3));
    geometry.setIndex(new BufferAttribute(mesh.triVerts, 1));
    geometry.computeVertexNormals();
    return geometry;
  }

  try {
    const baseParts = [keep(M.difference(blank(0, seam, 0.45, 0.25), inset(wall, wall, seam)))];
    const lidParts = [blank(seam, height, 0.25, 0.45)];
    const baseCuts: Manifold[] = [], lidCuts: Manifold[] = [];
    for (const {x, z} of posts) {
      baseParts.push(bore(x, z, wall - 0.5, POST_RADIUS, seam - wall + 0.5));
      baseCuts.push(bore(x, z, wall, 1.25, seam));
      lidCuts.push(bore(x, z, seam - 1, 1.7, wall + 2));
    }
    for (const {x, z} of mounts) {
      baseParts.push(bore(x, z, wall - 0.5, 2.5, lift + 0.5));
      baseCuts.push(bore(x, z, wall, 1.25, lift + 1));
    }
    if (supports.length) {
      const block = ({x0, x1, z0, z1}: Rect, y: number, h: number) =>
        at(keep(M.cube([x1 - x0, z1 - z0, h], true)), (x0 + x1) / 2, (z0 + z1) / 2, y + h / 2);
      // Level with the board's top face, less the board itself. Kept inside a rounded corner's wall.
      const reach = plan.boardWidth / 2 + clearance, across = plan.boardDepth / 2 + clearance;
      const board = block({x0: plan.x - reach, x1: plan.x + reach, z0: plan.z - across, z1: plan.z + across}, wall + lift, height);
      const blocks = keep(M.union(supports.map(rect => block(rect, wall - 0.5, boardY - wall + 0.5))));
      baseParts.push(keep(keep(blocks.subtract(board)).intersect(inset(wall / 2, 0, seam))));
    }
    for (const {x, z} of pegs) lidParts.push(bore(x, z, boardY + PEG_GAP, PEG_RADIUS, seam - boardY - PEG_GAP + 0.5));
    if (settings.closure !== "screws") {
      const edge = wall + tolerance;
      const latches = plan.snaps.map(latch);
      const rim = keep(M.difference([inset(edge, seam - RIM_DEPTH, RIM_DEPTH + 0.5),
        inset(edge + RIM_WIDTH, seam - RIM_DEPTH - 1, RIM_DEPTH + 2), ...latches.map(item => item.notch)]));
      lidParts.push(rim);
      for (const {tab, stop, relief, slot, recess} of latches) {
        lidParts.push(tab, stop);
        baseCuts.push(slot, recess, relief);
      }
    }
    plan.openings.forEach((hole, index) => {
      if (!plan.errors[index]) (hole.face === "lid" ? lidCuts : baseCuts).push(cutter(hole));
    });
    for (const vent of plan.vents) lidCuts.push(cutter(vent));
    const base = keep(M.difference([keep(M.union(baseParts)), ...baseCuts]));
    const lid = keep(M.difference([keep(M.union(lidParts)), ...lidCuts]));
    return {base: geometry(base), lid: geometry(lid), volume: base.volume() + lid.volume()};
  } finally {
    for (const item of shapes) item.delete();
  }
}

// The bed preview and the STL share a layout. Pair across the shorter dimension to keep the
// footprint compact. Centre the finished print on the bed origin.
export function printLayout(plan: CasePlan, parts: PrintParts) {
  const {width, depth} = plan;
  const dx = parts === "both" && width <= depth ? width + 5 : 0;
  const dz = parts === "both" && width > depth ? depth + 5 : 0;
  const lidHeight = plan.settings.wall + Math.max(plan.snaps.length ? SNAP.drop : plan.settings.closure === "screws" ? 0 : RIM_DEPTH,
    plan.pegs.length ? plan.seam - plan.boardY - PEG_GAP : 0);
  // Put the shorter lid in front so the base never hides it in the print preview.
  return {x: dx / 2, z: -dz / 2, width: width + dx, depth: depth + dz, height: parts === "lid" ? lidHeight : plan.seam};
}

export function printSTL(solids: CaseSolids, plan: CasePlan, parts: PrintParts): ArrayBuffer {
  if (plan.snapError) throw new Error(plan.snapError);
  if (plan.errors.some(Boolean)) throw new Error("Fix the marked cutouts before printing.");
  const group = new Group();
  const {x, z} = printLayout(plan, parts);
  if (parts !== "lid") {
    const base = new Mesh(solids.base);
    base.position.set(-x, -z, 0);
    group.add(base);
  }
  if (parts !== "base") {
    const lid = new Mesh(solids.lid);
    // Rotate, don't mirror, with the flat outside on the bed and the locating lip pointing up.
    lid.quaternion.set(1, 0, 0, 0);
    lid.position.set(x, z, Math.fround(plan.height));
    group.add(lid);
  }
  group.updateMatrixWorld();
  return new STLExporter().parse(group, {binary: true}).buffer as ArrayBuffer;
}
