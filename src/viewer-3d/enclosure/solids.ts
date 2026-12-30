import type {Manifold, ManifoldToplevel, Vec2, Vec3} from "manifold-3d";
import {BufferAttribute, BufferGeometry, Group, Mesh} from "three";
import {STLExporter} from "three/examples/jsm/exporters/STLExporter.js";
import {pilotDiameter, type Opening} from "../../project-file/enclosure";
import {SNAP, Snap, snapProfiles, snapWindow} from "./snap-fit";
import {PEG_GAP, PEG_RADIUS, Rect} from "./edge-supports";
import {CasePlan, isEnd, openingHeight, POST_RADIUS, RIM_DEPTH, RIM_WIDTH, SLIDE} from "./fit";

// CAD + STL coordinates: X right, Y back, Z up. The preview rotates these same solids
// into the board viewer's Y-up frame. The board and preview annotations never go into the STL.
export type CaseSolids = {base: BufferGeometry; lid: BufferGeometry; frame?: BufferGeometry; volume: number};
export type PrintParts = "both" | "base" | "lid" | "frame";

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
  // Embind owns native memory even for intermediate transforms. Free it after copying the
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
  const sliding = settings.closure === "slide";
  // A continuous pair of 45° rails. Extrude towards the front from the
  // inside of the back wall, which doubles as the end stop.
  function slideShell() {
    const half = width / 2 - wall, back = depth / 2 - wall;
    const run = (profile: Vec2[], length: number) =>
      at(keep(keep(M.extrude(profile, length)).rotate(90, 0, 0)), 0, -back, 0);
    const throat = half - SLIDE.rail;
    const cavity = run([[-half, wall], [half, wall], [half, seam - SLIDE.rail],
      [throat, seam], [-throat, seam], [-half, seam - SLIDE.rail]], depth - 2 * wall);
    const channel = (side: number, top: number, extra: number): Vec2[] => [
      [-side, seam], [side, seam], [side, height - (side - top)],
      [top - extra, height + extra], [-top + extra, height + extra],
      [-side, height - (side - top)],
    ];
    const groove = run(channel(half, throat, 1), depth - wall + 1);
    const body = keep(M.difference([blank(0, height, 0.45, 0.25), cavity, groove]));
    const panel = run(channel(half - tolerance, throat - 2 * tolerance, 0), depth - wall);
    // Recessed thumb grip stays below the top plane and prints face up.
    const grooves = [2, 3.8, 5.6].map(offset =>
      at(keep(M.cube([Math.min(22, 2 * throat - 6), 1, 1.6], true)), 0, depth / 2 - offset, height));
    return {body, panel: keep(M.difference([panel, ...grooves]))};
  }

  function retainingFrame(frame: NonNullable<CasePlan["frame"]>) {
    const {band, frameThickness: thick, frameGap} = SLIDE;
    const top = seam - frameGap;
    const plate = (x: number, z: number, dx: number, dz: number, h = thick) =>
      at(keep(M.cube([dx, dz, h], true)), x, z, top - thick / 2);
    const outer = plate(0, 0, frame.width, frame.depth);
    const inner = plate(0, 0, frame.width - 2 * band, frame.depth - 2 * band, thick + 1);
    // Flat top on the print bed, arms and feet printed without supports.
    return keep(M.union([
      keep(outer.subtract(inner)),
      ...frame.arms.map(({x0, x1, z0, z1}) => plate((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0)),
      ...pegs.map(({x, z}) => bore(x, z, boardY + PEG_GAP, PEG_RADIUS, top - boardY - PEG_GAP)),
    ]));
  }

  function cutter(hole: Opening) {
    const {face, shape, width: w, u, v} = hole;
    const h = openingHeight(hole);
    const thickness = face === "lid" ? height - seam : wall;
    const tool = keep(M.extrude(outline(w, h, shape === "rectangle" ? 0 : Math.min(w, h) / 2), thickness + 2, 0, 0, [1, 1], true));
    if (face === "lid") return at(tool, u, v, seam + thickness / 2);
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
    const slide = sliding ? slideShell() : undefined;
    const frame = plan.frame && retainingFrame(plan.frame);
    const baseParts = [slide?.body ?? keep(M.difference(blank(0, seam, 0.45, 0.25), inset(wall, wall, seam)))];
    const lidParts = [slide?.panel ?? blank(seam, height, 0.25, 0.45)];
    const baseCuts: Manifold[] = [], lidCuts: Manifold[] = [];
    for (const {x, z} of posts) {
      baseParts.push(bore(x, z, wall - 0.5, POST_RADIUS, seam - wall + 0.5));
      baseCuts.push(bore(x, z, wall, 1.25, seam));
      lidCuts.push(bore(x, z, seam - 1, 1.7, wall + 2));
    }
    for (const {x, z} of mounts) {
      baseParts.push(bore(x, z, wall - 0.5, settings.postDiameter / 2, lift + 0.5));
      baseCuts.push(bore(x, z, wall, pilotDiameter(settings.boardScrew) / 2, lift + 1));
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
    if (!sliding) for (const {x, z} of pegs) lidParts.push(bore(x, z, boardY + PEG_GAP, PEG_RADIUS, seam - boardY - PEG_GAP + 0.5));
    if (!sliding && settings.closure !== "screws") {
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
    return {base: geometry(base), lid: geometry(lid), frame: frame && geometry(frame),
      volume: base.volume() + lid.volume() + (frame?.volume() ?? 0)};
  } finally {
    for (const item of shapes) item.delete();
  }
}

// Lay out the actual footprints on the bed, in CAD coordinates. Centre
// each piece in its row with 5 mm of separation. The sliding panel ends
// at the inside face of the rear wall, so its centre is offset by half a wall.
export function printLayout(plan: CasePlan, parts: PrintParts) {
  const {width, depth, settings, frame, seam, boardY} = plan;
  const slide = settings.closure === "slide";
  const base = {width, depth, height: slide ? plan.height : seam, x: 0, y: 0};
  const lip = plan.snaps.length ? SNAP.drop : settings.closure === "screws" ? 0 : RIM_DEPTH;
  const lid = {
    width: slide ? width - 2 * (settings.wall + settings.tolerance) : width,
    depth: slide ? depth - settings.wall : depth,
    height: slide ? plan.height - seam : settings.wall + Math.max(lip, plan.pegs.length ? seam - boardY - PEG_GAP : 0),
    x: 0, y: 0,
  };
  const ring = {width: frame?.width ?? 0, depth: frame?.depth ?? 0, height: seam - SLIDE.frameGap - boardY - PEG_GAP, x: 0, y: 0};
  const pieces = {base, lid, frame: ring};
  const selected = parts === "both" ? frame ? [base, lid, ring] : [base, lid] : [pieces[parts]];
  const span = (items: typeof selected, key: "width" | "depth") =>
    items.reduce((sum, item) => sum + item[key] + 5, -5);
  // Long narrow boards fit in one row or column. Use two rows for three
  // pieces if that yields a smaller maximum bed dimension.
  const across = span(selected, "width"), along = span(selected, "depth");
  const compact = selected.length === 3 && Math.max(width + lid.width + 5, depth + ring.depth + 5) < Math.min(across, along);
  const rows = compact ? [[base, lid], [ring]] : across <= along ? [selected] : selected.map(item => [item]);
  const bedDepth = span(rows.map(row => row[0]), "depth");
  let y = bedDepth / 2;
  for (const row of rows) {
    let x = -span(row, "width") / 2;
    for (const item of row) {
      item.x = x + item.width / 2;
      item.y = y - row[0].depth / 2;
      x += item.width + 5;
    }
    y -= row[0].depth + 5;
  }
  if (slide) lid.y += settings.wall / 2;
  return {...pieces, width: Math.max(...rows.map(row => span(row, "width"))), depth: bedDepth,
    height: Math.max(...selected.map(item => item.height))};
}

export function printSTL(solids: CaseSolids, plan: CasePlan, parts: PrintParts): ArrayBuffer {
  if (plan.mountError) throw new Error(plan.mountError);
  if (plan.slideError) throw new Error(plan.slideError);
  if (parts === "frame" && !solids.frame) throw new Error("No retaining frame in this design.");
  if (plan.snapError) throw new Error(plan.snapError);
  if (plan.errors.some(Boolean)) throw new Error("Fix the marked cutouts before printing.");
  const group = new Group();
  const bed = printLayout(plan, parts);
  if (parts === "both" || parts === "base") {
    const base = new Mesh(solids.base);
    base.position.set(bed.base.x, bed.base.y, 0);
    group.add(base);
  }
  if (parts === "both" || parts === "lid") {
    const lid = new Mesh(solids.lid);
    // Rotate, don't mirror, with the flat outside on the bed and the locating lip pointing up.
    const slide = plan.settings.closure === "slide";
    if (!slide) lid.quaternion.set(1, 0, 0, 0);
    lid.position.set(bed.lid.x, bed.lid.y, Math.fround(slide ? -plan.seam : plan.height));
    group.add(lid);
  }
  if (solids.frame && (parts === "both" || parts === "frame")) {
    const frame = new Mesh(solids.frame);
    frame.quaternion.set(1, 0, 0, 0);
    frame.position.set(bed.frame.x, bed.frame.y, Math.fround(plan.seam - SLIDE.frameGap));
    group.add(frame);
  }
  group.updateMatrixWorld();
  return new STLExporter().parse(group, {binary: true}).buffer as ArrayBuffer;
}
