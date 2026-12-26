import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {drum, loft, rectangle} from "../shapes";
import {addTopLabel, bodyBounds} from "./part-geometry";

export function buildHiLink(kit: SceneKit, def: AdvancedComponentDefinition, {height, rating, inline}: NonNullable<AdvancedComponentDefinition["hiLink"]>): Group {
  const group = new Group();
  const {centerX, centerZ, width, depth} = bodyBounds(def);
  const shell = loft(rectangle(width, depth, 0.6), [[0, 0.2], [0.3, 0], [height - 0.4, 0], [height, 0.4]]);
  group.add(kit.solid(shell, kit.paint(def.bodyColor ?? "#292a2d", 0.52), centerX, 0, centerZ));
  const label = (text: string, w: number, h: number, x: number, z: number) =>
    addTopLabel(group, text, w, h, new Vector3(x, height + 0.02, z));
  const row = centerZ + (inline ? -2.7 : 0);
  label("Hi-Link", 14, 3.8, centerX, row - 2.2);
  label(rating, 15, 2, centerX, row + 1.5);
  label(def.fallbackLabel, 15, 2.4, centerX, row + 4);
  def.pinOffsets.forEach(({dx, dy}, i) => {
    const x = dx * PITCH, z = dy * PITCH;
    group.add(kit.solid(drum(0.4, 0.1 - LEAD_TIP_Y), kit.leadMaterial, x, LEAD_TIP_Y, z));
    if (def.pinLabels) label(def.pinLabels[i], 2.4, 1.5, inline ? x : x - Math.sign(x - centerX) * 2, inline ? centerZ + 5 : z);
  });
  return group;
}
