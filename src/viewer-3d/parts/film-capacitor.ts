import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {loft, rectangle} from "../shapes";
import {addPottedFoot, print} from "./packages";
import {bodyBounds} from "./part-geometry";

const PRINT = "#f6e6d6";

/** A box film capacitor, WIMA's MKS 2: its winding in a red moulded box, potted from below. */
export function buildFilmCapacitor(kit: SceneKit, definition: AdvancedComponentDefinition, value?: string): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.9, height = 6.6, foot = 0.7;
  const red = kit.paint("#bd2f37", 0.42);
  const box = rectangle(width, depth, 0.34, {steps: 2});
  group.add(kit.solid(loft(box, [[foot, 0], [height - 0.3, 0.03], [height, 0.33]], {openBottom: true}), red, centerX, bottom, centerZ));
  addPottedFoot(group, kit, box, rectangle(width - 0.8, depth - 0.8, 0.1, {steps: 1}), foot, red, kit.paint("#7c2f2c", 0.3), new Vector3(centerX, bottom, centerZ));

  const farads = value ? parseComponentValue(value, "F") : undefined;
  const marking = farads !== undefined ? formatComponentValue(farads, "F") : value;
  const front = print(marking ? [[marking, 1.5], "MKS 2"] : [["MKS 2", 1.5]], width - 1.1, 3.6, PRINT);
  front.position.set(centerX, bottom + height * 0.52, centerZ + depth / 2 + 0.012);
  const top = print(["WIMA"], width - 1.6, 1.45, PRINT);
  top.rotation.x = -Math.PI / 2;
  top.position.set(centerX, bottom + height + 0.012, centerZ);
  group.add(front, top);
  definition.pinOffsets.forEach(({dx, dy}, i) => {
    const x = dx * PITCH, z = dy * PITCH, leg = centerX + (i ? 2.5 : -2.5);
    group.add(kit.lead([new Vector3(x, LEAD_TIP_Y, z), new Vector3(x, 0.2, z), new Vector3(leg, bottom, centerZ), new Vector3(leg, bottom + 0.5, centerZ)], 0.27));
  });
  return group;
}
