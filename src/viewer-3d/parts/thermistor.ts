import {Group, SphereGeometry, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {lathe} from "../shapes";
import {bodyBounds} from "./part-geometry";

const LEAD = 0.27;

/** An NTC thermistor: a chip dipped in grey lacquer, which hangs in a bead on its two leads, with a dab
 *  of blue on its crown. */
export function buildThermistor(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const middle = 4.7, up = 1.95, down = 2.1;
  const lacquer = kit.paint("#8f9aa6", 0.34);
  // Round on top, and fuller below, where it hung.
  const profile = Array.from({length: 23}, (_, i): [number, number] => {
    const angle = (i / 22 - 0.5) * Math.PI;
    const full = angle < 0 ? 0.76 : 1;
    return [Math.cos(angle) ** full, Math.sign(angle) * Math.abs(Math.sin(angle)) ** full * (angle < 0 ? down : up)];
  });
  const bead = kit.solid(lathe(profile, {segments: 40}), lacquer, centerX, middle, centerZ);
  bead.scale.set(width / 2, 1, depth / 2);
  group.add(bead);
  // The dab lies on the bead, a little to the front of its top.
  const dab = kit.solid(new SphereGeometry(1, 28, 5, 0, Math.PI * 2, 0, 0.44).rotateX(0.3), kit.paint("#236eb4", 0.3), centerX, middle, centerZ);
  dab.scale.set(width / 2, up, depth / 2).multiplyScalar(1.012);
  group.add(dab);

  for (const {dx, dy} of definition.pinOffsets) {
    const x = dx * PITCH, z = dy * PITCH;
    // The lacquer that ran down each lead.
    group.add(kit.solid(lathe([[LEAD, 0], [0.37, 0.12], [0.44, 0.6], [0.46, 1.1], [0.38, 1.7], [0, 2]], {segments: 16}), lacquer, x, 1.9, centerZ));
    group.add(kit.lead([new Vector3(x, LEAD_TIP_Y, z), new Vector3(x, 2.4, z)], LEAD));
  }
  return group;
}
