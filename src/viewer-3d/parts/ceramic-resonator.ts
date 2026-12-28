import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {lathe, loft, rectangle, Ring} from "../shapes";
import {print, stood} from "./packages";
import {bodyBounds} from "./part-geometry";

const LEAD = 0.26;

/** A three-legged ceramic resonator: a flat stack dipped in resin, which rounds it off and runs a little
 *  way down its leads. */
export function buildCeramicResonator(kit: SceneKit, definition: AdvancedComponentDefinition, value?: string): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 1.1, height = 5.4, soft = 1.05;
  const resin = kit.paint("#d47a2b", 0.36);
  // Its rounded edge from the side of the body to its face, for front and back.
  const edge = Array.from({length: 7}, (_, i) => {
    const angle = i / 6 * Math.PI / 2;
    return {across: soft * (1 - Math.cos(angle)), out: soft * Math.sin(angle)};
  });
  const rings: Ring[] = [
    ...edge.map(({across, out}): Ring => [soft - out, across]).reverse(),
    ...edge.map(({across, out}): Ring => [depth - soft + out, across]),
  ];
  group.add(stood(kit.solid(loft(rectangle(width, height, 1.35, {z: -height / 2, steps: 6}), rings), resin), centerX, bottom, centerZ - depth / 2));

  const label = print([value || "4.00"], width - 2.4, 1.9, "#382717");
  label.position.set(centerX, bottom + height * 0.54, centerZ + depth / 2 + 0.012);
  group.add(label);
  definition.pinOffsets.forEach(({dx, dy}, i) => {
    const x = dx * PITCH, z = dy * PITCH, foot = centerX + (i - 1) * 2.5;
    group.add(kit.solid(lathe([[LEAD, 0], [LEAD + 0.1, 0.1], [0.5, 0.5], [0.72, 0.85], [0.8, 1.2]], {segments: 14}), resin, foot, bottom - 0.62, centerZ));
    group.add(kit.lead([new Vector3(x, LEAD_TIP_Y, z), new Vector3(x, 0.1, z), new Vector3(foot, bottom - 0.5, centerZ), new Vector3(foot, bottom + 0.3, centerZ)], LEAD));
  });
  return group;
}
