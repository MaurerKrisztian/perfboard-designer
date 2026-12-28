import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {drum, loft, Outline, rectangle, Ring, rounded} from "../shapes";
import {print} from "./packages";
import {bodyBounds} from "./part-geometry";

// How far its top is pressed in, inside its rim.
const PRESSED = 0.1;

const obround = (width: number, depth: number): Outline => rectangle(width, depth, depth / 2, {steps: 10});

/** An HC-49/US crystal: a low can drawn from sheet, welded by its flange to the base its leads come
 *  through, each in a bead of glass. */
export function buildCrystal(kit: SceneKit, definition: AdvancedComponentDefinition, value?: string): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.8, height = 3.5, flange = 0.5;
  const metal = kit.metal("steel", 0.24);
  // The base's rim and the can's, one on the other.
  group.add(kit.solid(loft(obround(width, depth), [
    [0, 0.12], [0.08, 0], [0.2, 0], [0.25, 0.07], [0.3, 0], [flange - 0.08, 0], [flange, 0.1],
  ]), metal, centerX, bottom, centerZ));
  // The can: a fillet where it was drawn up from its rim, a rounded shoulder, its top pressed in.
  const shoulder = rounded([0, height - 0.55], [0.55, height], true).map(([inset, y]): Ring => [y, inset]);
  group.add(kit.solid(loft(obround(width - 1, depth - 1), [
    [flange - 0.06, -0.24], [flange + 0.06, -0.09], [flange + 0.24, 0], ...shoulder, [height, 0.66], [height - PRESSED, 0.8],
  ]), metal, centerX, bottom, centerZ));

  const label = print([value || "HC-49US"], width * 0.68, 1.6, "#343b43");
  label.rotation.x = -Math.PI / 2;
  label.position.set(centerX, bottom + height - PRESSED + 0.012, centerZ);
  group.add(label);
  definition.pinOffsets.forEach(({dx, dy}, i) => {
    const x = dx * PITCH, z = dy * PITCH, foot = centerX + (i ? 2.44 : -2.44);
    group.add(kit.solid(drum(0.7, 0.4, {chamfer: 0.15, segments: 16}), kit.paint("#46564f", 0.15), foot, bottom - 0.22, centerZ));
    group.add(kit.lead([new Vector3(x, LEAD_TIP_Y, z), new Vector3(x, 0.15, z), new Vector3(foot, bottom - 0.05, centerZ), new Vector3(foot, bottom + 0.2, centerZ)], 0.23));
  });
  return group;
}
