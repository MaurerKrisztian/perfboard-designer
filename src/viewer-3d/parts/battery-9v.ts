import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {addTopLabel} from "./part-geometry";

// A PP3 battery lying flat with its snap on, as the 2D artwork has it: the jacket between its metal
// ends, the snap's clip over its studs, and the snap's red and black leads out of the clip's back,
// bent down to their tinned ends, its pins.
export function buildBattery9v(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const [plus, minus] = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  const centerZ = (plus.z + minus.z) / 2;
  const bottom = 0.4, height = 17.5, width = 26.5, length = 48.5, endCap = 1.4;
  const top = bottom + height, axisY = bottom + height / 2;
  // The clip's back 1.4 holes short of the pins, the clip 8 mm deep, the battery against it.
  const clipBack = plus.x - 1.4 * PITCH, clipFront = clipBack - 8;
  const right = clipFront, left = right - length, middle = (left + right) / 2;
  const jacket = kit.standard("battery-9v-jacket", {color: "#1f2a3a", roughness: 0.45});
  const stripe = kit.standard("battery-9v-stripe", {color: "#e8a33a", roughness: 0.45});
  const metal = kit.standard("battery-9v-metal", {color: "#b9c1ca", metalness: 0.95, roughness: 0.3});
  const at = (x: number, y = axisY, z = centerZ) => new Vector3(x, y, z);

  group.add(kit.box(length - 2 * endCap, height, width, jacket, at(middle)));
  for (const x of [left + endCap / 2, right - endCap / 2]) group.add(kit.box(endCap, height - 0.3, width - 0.3, metal, at(x)));
  for (const side of [-1, 1]) {
    group.add(kit.box(length - 2 * endCap, 0.12, 0.8, stripe, at(middle, top + 0.06, centerZ + side * (width / 2 - 2.5))));
  }
  addTopLabel(group, "9V", 18, 11, at(middle - 1.5, top + 0.02), "#f1f5f9");
  addTopLabel(group, "+", 3, 3, at(right - 4.2, top + 0.02, plus.z), "#f1f5f9");
  addTopLabel(group, "−", 3, 3, at(right - 4.2, top + 0.02, minus.z), "#f1f5f9");

  group.add(kit.box(clipBack - clipFront, 14, 24, kit.blackPlasticMaterial, at((clipFront + clipBack) / 2)));

  // Each lead out of the clip's back, round a bend and down to its pin, its tinned end below.
  const red = kit.standard("battery-snap-red", {color: "#d63a32", roughness: 0.5});
  const black = kit.standard("battery-snap-black", {color: "#232529", roughness: 0.5});
  const radius = 0.65, bend = 2.4, insulationEnd = 1;
  for (const [pin, material] of [[plus, red], [minus, black]] as const) {
    const points = [at(clipBack - 0.5, axisY, pin.z), at(pin.x - bend, axisY, pin.z)];
    for (let i = 1; i <= 6; i++) {
      const angle = (i / 6) * Math.PI / 2;
      points.push(at(pin.x - bend + bend * Math.sin(angle), axisY - bend + bend * Math.cos(angle), pin.z));
    }
    points.push(at(pin.x, insulationEnd, pin.z));
    group.add(kit.bentWire(points, radius, material));
    group.add(kit.lead([at(pin.x, insulationEnd + 0.5, pin.z), at(pin.x, LEAD_TIP_Y, pin.z)]));
  }
  return group;
}
