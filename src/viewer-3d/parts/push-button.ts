import {Group, Material, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {circle, dome, lathe, loft, prism, rectangle, rounded, strip} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";

// Tactile switches: a moulded base, a stamped steel cover held on by studs melted over it or by its
// folded clips, and a round plunger up through the hole in the middle.

/** A round plunger from `bottom` to `top`, its rim rounded and its face a hair hollow. */
function plunger(kit: SceneKit, material: Material, radius: number, bottom: number, top: number, flare = 0.1): Mesh {
  const round = Math.min(0.32, radius * 0.18);
  return kit.solid(lathe([[radius + flare, bottom], [radius, top - round], ...rounded([radius, top - round], [radius - round, top], true, 5), [radius * 0.6, top - 0.02], [0, top - 0.05]], {segments: 36, crease: 45}), material);
}

/** The steel cover, with a `hole` (its radius) for the plunger, and one at each corner for a stud if
 *  that's what holds it. */
function cover(kit: SceneKit, width: number, depth: number, thick: number, hole: number, studs?: {x: number; z: number; radius: number}): Mesh {
  const corners = studs ? [-1, 1].flatMap(sx => [-1, 1].map(sz => circle(studs.radius, 14).map(p => p.set(p.x + sx * studs.x, p.y + sz * studs.z)))) : [];
  return kit.solid(prism(rectangle(width, depth, 0.4), thick, {chamfer: 0.07, holes: [circle(hole, 36), ...corners]}), kit.metal("steel", 0.28));
}

export function buildPushButton(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.6, plateTop = 3.1, thick = 0.3;
  const black = kit.blackPlasticMaterial;
  const at = (mesh: Mesh, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
  };
  at(kit.solid(loft(rectangle(width, depth, 0.5), [[0, 0.15], [0.15, 0], [1.2, 0], [1.3, 0.12], [plateTop - bottom - thick - 0.1, 0.12], [plateTop - bottom - thick, 0.22]]), black), bottom);
  for (const x of [-1, 1]) for (const z of [-1, 1]) at(kit.solid(loft(rectangle(0.9, 0.9, 0.2), [[0, 0.1], [0.65, 0]]), black), 0, x * 2.2, z * (depth / 2 - 0.8));
  at(cover(kit, width - 0.7, depth - 0.7, thick, 2.72), plateTop - thick);
  // The cover's clips, folded down over the ends of the base and into it.
  for (const side of [-1, 1]) for (const z of [-2.44, 2.44]) {
    const x = side * (width / 2 - 0.05);
    const route: [Vector3, number][] = [[new Vector3(side * (width / 2 - 0.9), plateTop - thick / 2, 0), 1.1], [new Vector3(x, plateTop - thick / 2, 0), 1.1],
      [new Vector3(x, 1.75, 0), 1.1], [new Vector3(x - side * 0.4, 1.45, 0), 0.9]];
    at(kit.solid(strip(route, thick - 0.05, new Vector3(0, 0, 1), 0.3), kit.metal("steel", 0.28)), 0, 0, z);
  }
  // The rubber boot that seals it, and the button.
  at(kit.solid(lathe([[2.7, 2.6], [2.7, 3.15], ...rounded([2.7, 3.15], [2.45, 3.45], true, 4), [2.2, 3.5], [2.05, 3.3]], {segments: 36}), kit.paint("#3a414c", 0.7)), 0);
  at(plunger(kit, kit.paint("#d9322d", 0.32), 2.0, 3.0, 4.85), 0);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.4);
  return group;
}

export function buildTactileSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const fourPin = definition.pinOffsets.length === 4;
  const black = kit.blackPlasticMaterial;
  const bottom = 0.6, plateTop = fourPin ? 3.5 : 4, top = fourPin ? 4.3 : 6, thick = 0.25;
  const at = (mesh: Mesh, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
  };

  const height = plateTop - thick - bottom;
  at(kit.solid(loft(rectangle(width, depth, 0.3), [[0, 0.12], [0.12, 0], [1.1, 0], [1.18, 0.1], [height - 0.1, 0.1], [height, 0.2]]), black), bottom);
  // The B3F-1000 has a short, ivory 3.5 mm plunger; the taller one's is black.
  const radius = fourPin ? 1.75 : 1.49, stud = fourPin ? 0.4 : 0.48;
  const corner = {x: width / 2 - 0.72, z: depth / 2 - 0.72, radius: stud + 0.1};
  at(cover(kit, width - 0.12, depth - 0.12, thick, radius + 0.36, corner), plateTop - thick);
  const melted = lathe([[stud + 0.1, 0], [stud + 0.04, thick - 0.06], ...dome(stud, thick, 0.17, 2, 5)], {segments: 16, crease: 60});
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    at(kit.solid(melted, black), plateTop - thick, x * corner.x, z * corner.z);
    at(kit.solid(loft(rectangle(0.9, 0.9, 0.2), [[0, 0.12], [bottom + 0.05, 0]]), black), 0, x * (width / 2 - 0.65), z * (depth / 2 - 0.65));
  }
  at(kit.solid(lathe([[radius + 0.33, plateTop - thick], [radius + 0.33, plateTop - 0.02], [radius + 0.24, plateTop + 0.1], [radius - 0.1, plateTop + 0.1]], {segments: 36}), black), 0);
  at(plunger(kit, fourPin ? kit.paint("#eee6c9", 0.45) : black, radius, plateTop, top, fourPin ? 0.02 : 0.12), 0);

  // The legs, formed out of the sides of the base and down to the holes, their middles sprung out.
  for (const {dx, dy} of definition.pinOffsets) {
    const x = dx * PITCH, z = dy * PITCH, side = Math.sign(x - centerX);
    const out = centerX + side * (width / 2 - 0.4), row = fourPin ? centerZ + Math.sign(z - centerZ) * 2.25 : z;
    const wide = fourPin ? 0.75 : 0.65;
    const formed: [Vector3, number][] = fourPin
      ? [[new Vector3(out, 1.35, row), wide], [new Vector3(x - side * 0.35, 1.35, row + (z - row) * 0.6), wide], [new Vector3(x + side * 0.08, 0.7, z), wide], [new Vector3(x, 0.1, z), wide]]
      : [[new Vector3(out, 1.0, z), wide], [new Vector3(x + side * 0.12, 1.0, z), wide], [new Vector3(x + side * 0.12, 0.5, z), wide], [new Vector3(x, 0.1, z), wide]];
    group.add(kit.solid(strip([...formed, [new Vector3(x, LEAD_TIP_Y + 0.5, z), wide], [new Vector3(x, LEAD_TIP_Y, z), wide * 0.5]], 0.3, new Vector3(0, 0, 1), 0.25), kit.leadMaterial));
  }
  return group;
}
