import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {cut, Gap, ringX, tray, turnedX} from "../moulding";
import {PITCH, SceneKit} from "../scene-kit";
import {rectangle, strip} from "../shapes";
import {addTopLabel, bodyBounds, pin} from "./part-geometry";

const HEIGHT = 5, AXIS = 2.5;
// The plug's bore, through the ferrule and on into the body.
const BORE = 1.8, NOSE = 2.45, NOSE_LENGTH = 1;
const UP = new Vector3(0, 1, 0);

// A low 3.5 mm stereo jack opening toward +x, like its 2D artwork: a moulded body with a metal ferrule,
// the tip's and the ring's springs lying in windows either side of the plug.
export function buildAudioJack(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {left, right, front, back, centerZ: z} = bodyBounds(definition);
  const spring = kit.metal("tin", 0.26);
  const [sleeve, ...sprung] = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));

  // Moulded top down, with a slot in each side for a terminal, and closed below by a plate.
  const slot = 2, slotTop = 2.6;
  const gaps = sprung.map(({x, z: at}): Gap => ({side: at > z ? "back" : "front", from: x - slot / 2, to: x + slot / 2, top: HEIGHT - slotTop}));
  let body = tray({left, right, front: -back, back: -front}, HEIGHT, 1, 0.8, {gaps, radius: 0.7, edge: 0.2}).rotateX(Math.PI).translate(0, HEIGHT, 0);
  body = cut(body, [ringX(BORE + 0.3, right, AXIS, z, 28), ringX(BORE + 0.3, left + 2, AXIS, z, 28)], {floor: true});
  for (const {x, z: at} of sprung) {
    const side = Math.sign(at - z);
    const window = (grow: number, y: number) => rectangle(6 + grow, 2.4 + grow, 0.4).map(p => new Vector3(x + 0.9 + p.x, y, z + side * 3.75 + p.y));
    body = cut(body, [window(0.3, HEIGHT), window(0, HEIGHT - 0.15), window(0, 1)], {floor: true});
    // Along the window, then in to press on the plug.
    const route = [[x - 1.7, 4.75], [x + 2, 4.6], [x + 3, 2.9], [x + 3.6, 3.5]] as const;
    group.add(kit.solid(strip(route.map(([along, off]) => [new Vector3(along, 2.75, z + side * off), 2.7]), 0.25, UP, 0.5), spring));
    group.add(kit.box(1.5, 2.6, 0.35, spring, new Vector3(x, 2.1, at)), pin(kit, x, at, 1, 0.8, 0.35));
  }
  group.add(kit.solid(body, kit.blackPlasticMaterial), pin(kit, sleeve.x, sleeve.z, 0.5, 0.8, 0.35));
  group.add(kit.box(right - left - 1.8, 0.3, front - back - 1.8, kit.blackPlasticMaterial, new Vector3((left + right) / 2, 0.25, z)));

  // Its root is let into the front wall.
  const inside = 0.5, tip = inside + NOSE_LENGTH;
  const ferrule = turnedX([[BORE, 0], [NOSE, 0], [NOSE, tip - 0.2], [NOSE - 0.2, tip], [BORE + 0.2, tip], [BORE, tip - 0.2], [BORE, 0]], 36);
  group.add(kit.solid(ferrule, kit.metal("nickel"), right - inside, AXIS, z));
  addTopLabel(group, "3.5", 4.4, 2, new Vector3(left + 3.1, HEIGHT + 0.01, z), "#aeb8c4");
  return group;
}
