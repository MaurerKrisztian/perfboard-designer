import {Group, SphereGeometry} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {SceneKit} from "../scene-kit";
import {loft, rectangle, reshaped} from "../shapes";
import {stood} from "./packages";
import {addLeads, bodyBounds} from "./part-geometry";

/** An infrared receiver standing on its leads: moulded all of a piece in epoxy only infrared goes
 *  through, its lens bulging from the front (+z). */
export function buildIrReceiver(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, back, front, centerX} = bodyBounds(definition);
  const bottom = 1.2, height = 6.95, bulge = 1.6;
  const deep = front - bulge - back, seam = -back;
  // Drafted both ways from where its leads lie, its back edges cut away.
  group.add(stood(kit.solid(loft(rectangle(width, height, 0, {z: -height / 2}), [
    [0, 0.8], [0.7, 0.14], [seam, 0], [deep - 0.28, 0.14], [deep, 0.38],
  ], {crease: 46}), kit.paint("#1e2125", 0.38)), centerX, bottom, back));

  // Half a ball drawn out upward, polished.
  const radius = 1.92, drawn = 0.42;
  const lens = reshaped(new SphereGeometry(radius, 26, 20, 0, Math.PI), p => {
    p.y += Math.abs(p.y) < 1e-6 ? 0 : Math.sign(p.y) * drawn;
    p.z *= bulge / radius;
  });
  group.add(kit.solid(lens, kit.paint("#24282d", 0.12), centerX, bottom + height * 0.59, front - bulge));
  addLeads(group, kit, definition.pinOffsets, bottom + 0.4, 0.42, 0.42);
  return group;
}
