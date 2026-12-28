import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {SceneKit} from "../scene-kit";
import {arc, outline, prism, rectangle, strip} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";

// A slide switch: a cover folded from steel sheet over a black base, its sides and ends bent down with
// the corners left open, clinched underneath, and the ribbed slider in the window along its top.
export function buildSlideSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.5, top = 4.5, skirt = 0.95, thick = 0.3, bend = 0.5;
  const steel = kit.metal("tin", 0.3), black = kit.blackPlasticMaterial;
  const at = (mesh: Mesh, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
  };
  const [w, d] = [width / 2, depth / 2];

  at(kit.solid(prism(rectangle(width - 2 * thick, depth - 2 * thick), top - bottom - 0.75, {chamfer: 0.05}), black), bottom);
  // The top, let in a hair under the bends round it so they don't share a face.
  const window = rectangle(6.7, 2.3, 0.35);
  at(kit.solid(prism(rectangle(width - 2 * bend + 0.2, depth - 2 * bend + 0.2), thick, {chamfer: 0, holes: [window]}), steel), top - thick - 0.01);
  for (const side of [-1, 1]) {
    // Drawn in y (upside down) and z, and run along the switch.
    const [y, z] = [-(top - bend), side * (d - bend)];
    const turn = (radius: number, back = false) => {
      const points = arc(y, z, radius, 180, 180 - side * 90, 5);
      return back ? points.reverse() : points;
    };
    const wall = [...turn(bend), ...outline([-skirt, side * d], [-skirt, side * (d - thick)]), ...turn(bend - thick, true)];
    const length = width - 2 * bend + 0.1;
    const mesh = kit.solid(prism(wall, length, {chamfer: 0}).rotateZ(-Math.PI / 2).translate(-length / 2, 0, 0), steel);
    at(mesh, 0);
    const end = side * (w - thick / 2), middle = top - thick / 2;
    at(kit.solid(strip([[new Vector3(side * (w - bend - 0.1), middle, 0), depth - 2 * bend], [new Vector3(end, middle, 0), depth - 2 * bend], [new Vector3(end, skirt, 0), depth - 2 * bend]], thick, new Vector3(0, 0, 1), bend - thick / 2), steel), 0);
    for (const x of [-2.9, 2.9]) {
      const over = side * (d - thick / 2);
      at(kit.solid(strip([[new Vector3(0, 1.4, over), 1.1], [new Vector3(0, bottom - 0.12, over), 1.1], [new Vector3(0, bottom - 0.12, side * (d - 1)), 0.9]], thick - 0.06, new Vector3(1, 0, 0), 0.25), steel), 0, x);
    }
  }

  // The slider, at its left-hand stop as the artwork has it, ribbed for a fingertip.
  const handle = new Group();
  handle.name = "Slide handle";
  handle.userData.movable = true;
  group.add(handle);
  const slider = kit.paint("#23272e", 0.5), x = -1.72, ribs = 4, rib = 0.62;
  handle.userData.travel = -2 * x;
  const stem = outline([-1.42, 0], [-1.22, 2.7], [1.22, 2.7], [1.42, 0]);
  const addHandle = (mesh: Mesh, y: number, offset: number) => {
    mesh.position.set(centerX + offset, y, centerZ);
    handle.add(mesh);
  };
  addHandle(kit.solid(prism(stem, 1.95, {chamfer: 0.1}).rotateX(-Math.PI / 2).translate(0, 0, 0.975), slider), top - 0.3, x);
  for (let i = 0; i < ribs; i++) addHandle(kit.box(0.4, 0.6, 1.8, slider, new Vector3(), 0.1), top + 2.45, x + (i - (ribs - 1) / 2) * rib);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.2);
  return group;
}
