import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {outline, rectangle} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";
import {addDisplayBody, litEpoxy} from "./seven-segment";

const BAR_WIDTH = 1.5, BAR_LENGTH = 5;

/** Ten red bars in a row in one black body, the corner by pin 1 cut off. */
export function buildLedBargraph(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.5, height = 8, cut = 1;
  const [w, d] = [width / 2, depth / 2];
  const bars = [...new Set(definition.pinOffsets.map(({dx}) => dx * PITCH - centerX))];
  const black = kit.paint("#2a2a2e", 0.7);
  const lit = addDisplayBody(group, kit, outline([-w, -d], [w, -d], [w, d], [-w + cut, d], [-w, d - cut]), height,
    bars.map(x => rectangle(BAR_WIDTH, BAR_LENGTH, 0, {x})), black, black, new Vector3(centerX, bottom, centerZ));
  const half = BAR_LENGTH / 2 - BAR_WIDTH * 0.6;
  const epoxy = litEpoxy(kit, "bargraph", width - 1, BAR_LENGTH + 0.4, bars.map(x => [x, -half, x, half] as const), BAR_WIDTH);
  epoxy.position.set(centerX, lit, centerZ);
  group.add(epoxy);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.8, 0.5, 0.3);
  return group;
}
