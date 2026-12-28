import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {cut, Gap, ringX, tray} from "../moulding";
import {PITCH, SceneKit} from "../scene-kit";
import {rectangle, strip} from "../shapes";
import {bushing, panelNut} from "./hardware";
import {addTopLabel, bodyBounds, pin} from "./part-geometry";

const BOTTOM = 0.4, HEIGHT = 15, NOSE = 2.92, REAR = 3;
const BORE = 3.2;
const ALONG = new Vector3(1, 0, 0), ACROSS = new Vector3(0, 0, 1);

// A Neutrik M series 6.35 mm jack, built opening toward +x and turned round when it opens to the left: a moulded box with its contacts' legs down slots in
// its sides, a short block behind it, and a threaded nose with its nut.
export function buildPhoneJack(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {left, right, front, back, centerX, centerZ: z} = bodyBounds(definition);
  const turned = definition.front?.side === "left";
  const plastic = kit.blackPlasticMaterial, tin = kit.metal("tin");
  const face = right - NOSE, tail = left + REAR, axis = BOTTOM + HEIGHT / 2, top = BOTTOM + HEIGHT;
  const pins = definition.pinOffsets.map(({dx, dy}) => (turned
    ? {x: 2 * centerX - dx * PITCH, z: 2 * z - dy * PITCH}
    : {x: dx * PITCH, z: dy * PITCH}));

  // Moulded top down, then turned over onto the board and closed below by a plate.
  const slot = 2.4, slotTop = 8;
  const gaps = pins.map(({x, z: at}): Gap => ({side: at > z ? "back" : "front", from: x - slot / 2, to: x + slot / 2, top: top - slotTop}));
  let body = tray({left: tail, right: face, front: -back, back: -front}, HEIGHT, 1.4, 1.3, {gaps, radius: 0.8, edge: 0.3}).rotateX(Math.PI).translate(0, top, 0);
  body = cut(body, [ringX(BORE + 0.6, face, axis, z), ringX(BORE + 0.6, tail + 1, axis, z)], {floor: true});
  const middle = (face + tail) / 2, sunk = top - 0.25;
  const panel = (grow: number, y: number) => rectangle(face - tail - 3 + grow, front - back - 3 + grow, 0.8).map(p => new Vector3(middle + p.x, y, z + p.y));
  body = cut(body, [panel(0.3, top), panel(0, sunk)], {floor: true});
  group.add(kit.solid(body, plastic));
  group.add(kit.box(face - tail - 2.8, 0.6, front - back - 2.8, plastic, new Vector3(middle, BOTTOM + 0.5, z)));
  group.add(kit.box(REAR + 1, HEIGHT * 0.72, 11.4, plastic, new Vector3(left + (REAR + 1) / 2, axis, z), 0.3));
  const label = (text: string, size: number, toward: number) => {
    const print = new Group();
    addTopLabel(print, text, 9, size, new Vector3(0, 0, turned ? -toward : toward), "#9aa5b1");
    if (turned) print.children[0].rotation.z = Math.PI;
    print.position.set(middle, sunk + 0.01, z);
    group.add(print);
  };
  label("6.35", 3.4, -1.2);
  label(definition.pinOffsets.length > 4 ? "STEREO" : "MONO", 2, 2);

  for (const {x, z: at} of pins) {
    const inward = Math.sign(z - at);
    group.add(kit.solid(strip([[new Vector3(x, 7.4, at + inward * 1.2), 1.8], [new Vector3(x, 6.4, at), 1.8], [new Vector3(x, 1.6, at), 1.8], [new Vector3(x, 0.9, at), 0.9], [new Vector3(x, 0.4, at), 0.9]], 0.35, ALONG), tin));
    group.add(pin(kit, x, at, 0.5, 0.9, 0.35));
  }
  // The springs that grip the plug, down its bore.
  for (const side of [-1, 1]) {
    group.add(kit.solid(strip([[new Vector3(face - 3, axis + side * 3.6, z), 2.4], [new Vector3(face - 7, axis + side * 2.4, z), 2.4], [new Vector3(tail + 2, axis + side * 3.4, z), 2.4]], 0.3, ACROSS, 1.5), tin));
  }
  for (const [piece, x] of [[bushing(kit, 4.35, NOSE + 0.6, {bore: BORE, pitch: 0.7}), face - 0.6], [panelNut(kit, 11.2, 1.5, 4.2, {washer: 0.4}), face]] as const) {
    piece.rotation.z = -Math.PI / 2;
    piece.position.set(x, axis, z);
    group.add(piece);
  }
  if (!turned) return group;
  group.rotation.y = Math.PI;
  group.position.set(2 * centerX, 0, 2 * z);
  return new Group().add(group);
}
