import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {addTopLabel, bodyBounds} from "./part-geometry";

const KEYS: Record<number, string[][]> = {
  4: [["1", "2", "3", "A"], ["4", "5", "6", "B"], ["7", "8", "9", "C"], ["*", "0", "#", "D"]],
  3: [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["*", "0", "#"]],
};

// A membrane keypad lying face up, as the 2D artwork has it: the 70 × 77 mm face with its keys, the
// ribbon tail out of its bottom edge and the socket at its end, over the pins.
export function buildKeypad(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const columns = pins.length - 4, middle = (pins[0].x + pins[pins.length - 1].x) / 2;
  const width = 70, height = 77, thickness = 1, bottom = 0.3, top = bottom + thickness;
  const faceBack = bounds.back, faceFront = faceBack + height;
  const face = kit.standard("keypad-face", {color: "#1d2026", roughness: 0.7});
  const ribbon = kit.standard("keypad-ribbon", {color: "#56606c", roughness: 0.5});
  const trace = kit.standard("keypad-trace", {color: "#c9cfd6", metalness: 0.6, roughness: 0.4});
  const hole = kit.standard("keypad-socket-hole", {color: "#05070a", roughness: 0.9});

  group.add(kit.box(width, thickness, height, face, new Vector3(middle, bottom + thickness / 2, faceBack + height / 2)));

  // The keys, raised a little off the face, and what's printed on them.
  const margin = 6.5, gap = 3;
  const keyWidth = (width - 2 * margin - (columns - 1) * gap) / columns, keyDepth = (height - 2 * margin - 3 * gap) / 4;
  (KEYS[columns] ?? KEYS[4]).forEach((row, r) => row.forEach((label, k) => {
    const x = middle - width / 2 + margin + k * (keyWidth + gap) + keyWidth / 2;
    const z = faceBack + margin + r * (keyDepth + gap) + keyDepth / 2;
    const letter = /[A-D]/.test(label), symbol = label === "*" || label === "#";
    const color = letter ? "#d6453d" : symbol ? "#2f6fdb" : "#e9ecef";
    group.add(kit.box(keyWidth, 0.3, keyDepth, kit.standard(`keypad-key:${color}`, {color, roughness: 0.55}), new Vector3(x, top + 0.15, z)));
    addTopLabel(group, label, keyWidth * 0.6, keyDepth * 0.6, new Vector3(x, top + 0.32, z), letter || symbol ? "#ffffff" : "#1c1f23");
  }));

  // The ribbon tail, its traces, then the socket over the pins with an opening at each.
  const socketBack = -3 * PITCH, socketFront = 0.5 * PITCH, socketHeight = 2.5;
  const tailWidth = (pins.length - 0.4) * PITCH, tailLength = socketBack - faceFront + 1;
  group.add(kit.box(tailWidth, 0.2, tailLength, ribbon, new Vector3(middle, bottom + 0.1, faceFront - 0.5 + tailLength / 2)));
  for (const pin of pins) {
    group.add(kit.box(0.5, 0.05, tailLength, trace, new Vector3(pin.x, bottom + 0.22, faceFront - 0.5 + tailLength / 2)));
  }
  group.add(kit.box(pins.length * PITCH, socketHeight, socketFront - socketBack, kit.blackPlasticMaterial,
    new Vector3(middle, bottom + socketHeight / 2, (socketBack + socketFront) / 2)));
  for (const pin of pins) {
    group.add(kit.box(0.9, 0.05, 0.9, hole, new Vector3(pin.x, bottom + socketHeight + 0.02, pin.z)));
    group.add(kit.lead([new Vector3(pin.x, bottom + socketHeight - 0.4, pin.z), new Vector3(pin.x, LEAD_TIP_Y, pin.z)]));
  }
  return group;
}
