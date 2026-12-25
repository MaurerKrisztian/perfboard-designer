import {CubicBezierCurve3, Group, Material, Mesh, Vector3} from "three";
import {LEAD_TIP_Y, SceneKit, tubeGeometry} from "../scene-kit";
import {arc, circle, drum, dShape, hexNut, outline, pipe, prism, rectangle, thread, toothed} from "../shapes";

// The hardware parts share: screws, nuts, bushings and shafts, and the lugs and wires they're connected
// by. A screw, nut, bushing or shaft stands on y = 0 pointing up; turn the group it comes in for one that
// points another way.

/** A screw's head, its slot (or cross) cut into it. */
export function screwHead(kit: SceneKit, radius: number, height: number, metal: Material, {cross = false, turn = 0.5} = {}): Group {
  const group = new Group();
  const cut = Math.min(height * 0.5, radius * 0.35), width = radius * 0.24;
  const slotAngle = Math.asin(width / 2 / radius) * 180 / Math.PI;
  group.add(kit.solid(drum(radius, height - cut, {chamfer: 0, segments: 24}), metal));
  if (cross) {
    const [w, r] = [width / 2, radius * 0.6];
    const slots = outline([w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w], [-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w]);
    group.add(kit.solid(prism(circle(radius, 24), cut, {chamfer: radius * 0.12, base: 0, holes: [slots]}), metal, 0, height - cut, 0));
  } else for (const side of [0, Math.PI]) {
    // What the slot leaves standing, either side of it.
    const half = kit.solid(prism(arc(0, 0, radius, slotAngle, 180 - slotAngle, 14), cut, {chamfer: radius * 0.1, base: 0}), metal, 0, height - cut, 0);
    half.rotation.y = side;
    group.add(half);
  }
  group.rotation.y = turn;
  return group;
}

/** A threaded bushing through a panel. */
export function bushing(kit: SceneKit, radius: number, length: number, {bore = 0, pitch = 0.75, metal = kit.metal("nickel") as Material} = {}): Group {
  const group = new Group();
  group.add(kit.solid(thread(radius, length, {bore, pitch}), metal));
  return group;
}

/** A hexagon nut, `flats` mm across, on its washer when it has one. */
export function panelNut(kit: SceneKit, flats: number, height: number, bore: number, {washer = 0, turn = 0.2, metal = kit.metal("nickel") as Material} = {}): Group {
  const group = new Group();
  if (washer) group.add(kit.solid(pipe(flats * 0.6, bore, washer, {chamfer: 0.08}), kit.metal("steel", 0.3)));
  const nut = kit.solid(hexNut(flats, height, bore), metal, 0, washer, 0);
  nut.rotation.y = turn;
  group.add(nut);
  return group;
}

/** A knurled shaft split by a screwdriver slot, as a potentiometer's: a smooth neck, then the teeth. */
export function knurledShaft(kit: SceneKit, radius: number, length: number, {neck = 1.2, teeth = 18, slot = 0.9, metal = kit.metal("aluminium", 0.32) as Material} = {}): Group {
  const group = new Group();
  const depth = Math.min(3, (length - neck) * 0.45);
  group.add(kit.solid(drum(radius * 0.9, neck + 0.1, {chamfer: 0}), metal));
  const knurl = toothed(radius, teeth, radius * 0.08);
  const solid = prism(knurl, length - neck - depth, {chamfer: 0, base: 0.15});
  solid.userData.outline = false;
  group.add(kit.solid(solid, metal, 0, neck, 0));
  // Either side of the slot: the teeth on that side of it.
  const above = knurl.filter(p => p.y > slot / 2);
  const start = above.findIndex((p, i) => p.distanceTo(above[(i + above.length - 1) % above.length]) > slot);
  const side = [...above.slice(start), ...above.slice(0, start)];
  for (const turn of [0, Math.PI]) {
    const half = prism(side, depth, {chamfer: 0.2, base: 0});
    half.userData.outline = false;
    const piece = kit.solid(half, metal, 0, length - depth, 0);
    piece.rotation.y = turn;
    group.add(piece);
  }
  return group;
}

/** A round shaft with a flat cut along its end half, toward +z: a D shaft. */
export function flatShaft(kit: SceneKit, radius: number, length: number, {flat = length * 0.6, metal = kit.metal("steel", 0.3) as Material} = {}): Group {
  const group = new Group();
  group.add(kit.solid(drum(radius, length - flat, {chamfer: 0}), metal));
  group.add(kit.solid(prism(dShape(radius, radius * 0.5), flat, {chamfer: 0.15, base: 0}), metal, 0, length - flat, 0));
  return group;
}

/** A solder lug hanging through its hole from `top`: a flat tab facing z, `width` across x, with an eye
 *  for the wire near its end. */
export function solderLug(kit: SceneKit, top: number, width: number, thick = 0.5): Mesh {
  const half = width / 2, tip = LEAD_TIP_Y;
  const tab = outline([half, top], [-half, top], [-half, tip + half * 0.6], [-half * 0.5, tip], [half * 0.5, tip], [half, tip + half * 0.6]);
  const lug = kit.solid(prism(tab, thick, {chamfer: 0.06, holes: [rectangle(width * 0.42, 1.25, 1, {z: -1.45, steps: 3})]}), kit.leadMaterial);
  // Drawn in x and y, standing up.
  lug.geometry.rotateX(-Math.PI / 2).translate(0, 0, thick / 2);
  return lug;
}

/** One of a cable's wires: out of a part at `from`, heading along `out`, then over and down to its
 *  tinned end in the board at `pin`. The bigger `rise`, the higher it comes down from. */
export function cableWire(kit: SceneKit, from: Vector3, out: Vector3, pin: Vector3, rise: number, radius: number, color: string): Mesh[] {
  const end = new Vector3(pin.x, 0.9, pin.z);
  const curve = new CubicBezierCurve3(from, from.clone().add(out), end.clone().setY(end.y + rise), end);
  return [
    kit.solid(tubeGeometry([curve.getPoints(24)], radius, 12), kit.paint(color, 0.4)),
    kit.lead([new Vector3(pin.x, 1.4, pin.z), new Vector3(pin.x, LEAD_TIP_Y, pin.z)]),
  ];
}
