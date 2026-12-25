import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {SceneKit} from "../scene-kit";
import {loft, outline, prism, rectangle, strip} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";

// A self-locking push switch: a blue housing clipped over a black base, the square plunger up through it,
// and down its front the leaf spring that presses the latch's pin into the plunger's track.
export function buildLatchingSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.5, seam = 2.5, top = 9, plungerTop = 13;
  const blue = kit.paint("#2b4a73", 0.45), white = kit.paint("#e5e7eb", 0.4), steel = kit.metal("steel", 0.3);
  const at = (mesh: Mesh, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
  };
  const [w, d] = [width / 2, depth / 2];
  at(kit.solid(prism(rectangle(width - 0.2, depth - 0.2, 0.3), seam - bottom), kit.blackPlasticMaterial), bottom);

  // The housing, with a groove down its front for the spring.
  const groove = 1.75, deep = 0.5;
  const plan = outline([w, d], [groove, d], [groove, d - deep], [-groove, d - deep], [-groove, d], [-w, d], [-w, -d], [w, -d]);
  at(kit.solid(prism(plan, top - seam, {chamfer: 0.2, holes: [rectangle(4.5, 4.5, 0.3)]}), blue), seam);
  at(kit.solid(prism(rectangle(4.6, 4.6), 1, {chamfer: 0}), kit.paint("#15181c", 0.7)), top - 2.2);
  for (const side of [-1, 1]) at(kit.box(1.7, 1, 0.3, blue, new Vector3()), seam + 0.1, side * 2.7, -d + 0.05);
  const front = d - deep / 2 - 0.05;
  at(kit.solid(strip([[new Vector3(0, 1.6, front), 2.2], [new Vector3(0, 4.4, front), 2.2], [new Vector3(0, 4.9, front), 3.1], [new Vector3(0, top + 0.2, front), 3.1], [new Vector3(0, top + 0.2, 2.5), 2.4]], 0.32, new Vector3(1, 0, 0), 0.35), steel), 0);

  // The plunger, necked for the cap that snaps onto it, its top hollow.
  const square = (side: number) => rectangle(side, side, 0.3, {steps: 3});
  const [neck, head] = [plungerTop - 2.3, plungerTop - 1.75];
  at(kit.solid(loft(square(3.6), [[0, 0], [neck - top + 1.8, 0], [neck - top + 2, 0.35], [head - top + 1.9, 0.35], [head - top + 2, 0.12]]), white), top - 2);
  at(kit.solid(loft(square(3.6), [[0, 0.1], [0.12, 0], [1.4, 0.04], [1.75, 0.28]], {holes: [rectangle(2.1, 2.1, 0.2)]}), white), head);
  at(kit.solid(prism(rectangle(2.2, 2.2), 1, {chamfer: 0}), kit.paint("#cbd0d6", 0.5)), plungerTop - 1.4);
  at(kit.solid(prism(rectangle(0.95, 0.3, 0.14), 0.2, {chamfer: 0.04}), kit.paint("#8b929c", 0.5)), plungerTop - 0.42);
  // The latch pin, hooked over from the spring into the track in its side.
  at(kit.bentWire([new Vector3(0.7, top - 0.6, 2.9), new Vector3(0.7, top + 0.75, 2.75), new Vector3(0.7, top + 0.75, 1.6)], 0.22, steel, 0.4), 0);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.4, 0.5, 0.3);
  return group;
}
