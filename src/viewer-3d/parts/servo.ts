import {ExtrudeGeometry, Group, Mesh, Shape, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit, textPlane, tubeGeometry} from "../scene-kit";
import {cylinder} from "./part-geometry";

// The cable's wires, in its pins' order: GND, VCC, PWM.
const WIRE_COLORS = ["#6d3d1e", "#cf2f2a", "#ee8a22"];

// A 9 g micro servo standing on its case, as the 2D artwork has it from above: the case with its
// ears, the gear tower round the output shaft and the horn on it, and the cable out of the case's far
// end, its three wires fanning out to the pins and ending tinned.
export function buildServo(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const centerZ = (pins[0].z + pins[pins.length - 1].z) / 2;
  // The case's far end three holes short of the pins; the shaft 5.9 mm in from its other end.
  const caseRight = pins[0].x - 3 * PITCH, caseLeft = caseRight - 22.5, caseX = (caseLeft + caseRight) / 2;
  const width = 12, bottom = 0.6, lowerHeight = 15.9, earsHeight = 2.5, upperHeight = 4.3;
  const earsY = bottom + lowerHeight, upperY = earsY + earsHeight, top = upperY + upperHeight;
  const shaftX = caseLeft + 5.9;
  const blue = kit.standard("servo-case", {color: "#2f6bcf", roughness: 0.4});
  const ears = kit.standard("servo-ears", {color: "#2a5fb8", roughness: 0.4});
  const white = kit.standard("servo-horn", {color: "#f1f3f5", roughness: 0.55});
  const dark = kit.standard("servo-hole", {color: "#0f1a2c", roughness: 0.9});
  const metal = kit.standard("servo-screw", {color: "#9aa3ad", metalness: 0.9, roughness: 0.35});
  const at = (x: number, y: number, z = centerZ) => new Vector3(x, y, z);

  group.add(kit.box(22.5, lowerHeight, width, blue, at(caseX, bottom + lowerHeight / 2)));
  group.add(kit.box(32.2, earsHeight, width, ears, at(caseX, earsY + earsHeight / 2)));
  for (const x of [caseX - 13.9, caseX + 13.9]) group.add(cylinder(1, 0.1, dark, at(x, upperY + 0.03)));
  group.add(kit.box(22.5, upperHeight, width, blue, at(caseX, upperY + upperHeight / 2)));
  const name = textPlane("SG90", 9, 3, "#e8eef8");
  name.position.copy(at(caseX, bottom + 8, centerZ + width / 2 + 0.02));
  group.add(name);

  // The gear tower and the smaller boss beside it, the output spline, and the horn on it.
  const towerHeight = 4, splineHeight = 1.2, hornHeight = 1.6;
  group.add(cylinder(5.9, towerHeight, blue, at(shaftX, top + towerHeight / 2)));
  group.add(cylinder(2.8, 2.5, blue, at(shaftX + 6.4, top + 1.25)));
  group.add(cylinder(2.4, splineHeight, white, at(shaftX, top + towerHeight + splineHeight / 2)));
  const hornY = top + towerHeight + splineHeight;
  group.add(cylinder(3.5, hornHeight, white, at(shaftX, hornY + hornHeight / 2)));
  // The arm tapers out to its rounded tip, 15 mm along, a little lower than the hub's top.
  const armLength = 15, tipRadius = 1.75;
  const outline = new Shape();
  outline.moveTo(0, -2.75);
  outline.lineTo(armLength, -tipRadius);
  outline.absarc(armLength, 0, tipRadius, -Math.PI / 2, Math.PI / 2, false);
  outline.lineTo(0, 2.75);
  outline.closePath();
  const arm = new Mesh(new ExtrudeGeometry(outline, {depth: hornHeight - 0.2, bevelEnabled: false}), white);
  arm.rotation.x = -Math.PI / 2;
  arm.position.copy(at(shaftX, hornY));
  arm.castShadow = true;
  group.add(arm);
  group.add(cylinder(1.1, 0.3, metal, at(shaftX, hornY + hornHeight + 0.15)));

  // The cable: three wires side by side out of the case's end, near its bottom, fanning out to the
  // pins, then bending down to their tinned ends.
  const cableY = bottom + 2, radius = 0.5;
  pins.forEach((pin, i) => {
    const exitZ = centerZ + (i - (pins.length - 1) / 2) * 1.05;
    const points: Vector3[] = [];
    const startX = caseRight - 0.6, endX = pin.x - 1.1;
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const ease = t * t * (3 - 2 * t);
      points.push(at(startX + (endX - startX) * t, cableY, exitZ + (pin.z - exitZ) * ease));
    }
    points.push(at(pin.x - 0.35, cableY - 0.25, pin.z), at(pin.x, cableY - 1.1, pin.z), at(pin.x, 0.9, pin.z));
    const wire = new Mesh(tubeGeometry([points], radius), kit.standard(`servo-wire-${i}`, {color: WIRE_COLORS[i] ?? "#6b7280", roughness: 0.55}));
    wire.castShadow = true;
    group.add(wire);
    group.add(kit.lead([at(pin.x, 1.3, pin.z), at(pin.x, LEAD_TIP_Y, pin.z)]));
  });
  return group;
}
