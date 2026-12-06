import {ExtrudeGeometry, Group, Mesh, Shape, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit, textPlane, tubeGeometry} from "../scene-kit";
import {cylinder} from "./part-geometry";

// The cable's wires, in its pins' order.
const WIRE_COLORS = ["#2f6fdb", "#f28bb0", "#f2c623", "#f08a24", "#d63a32"];

// A round shaft with two flats `flat` from its middle, facing ±x: a stepper's double-D shaft.
function doubleD(radius: number, flat: number): Shape {
  const half = Math.sqrt(radius * radius - flat * flat), angle = Math.acos(flat / radius);
  const shape = new Shape();
  shape.moveTo(flat, -half);
  shape.lineTo(flat, half);
  shape.absarc(0, 0, radius, angle, Math.PI - angle, false);
  shape.lineTo(-flat, -half);
  shape.absarc(0, 0, radius, Math.PI + angle, 2 * Math.PI - angle, false);
  return shape;
}

// The 28BYJ-48 standing on its can, as the 2D artwork has it from above: the can, the flange across
// its top with an ear and a screw hole either side, the boss and the shaft off its middle, and the blue
// cover down its side that the cable comes out of, its five wires fanning out to the pins and ending
// tinned.
export function buildStepper(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const centerX = (pins[0].x + pins[pins.length - 1].x) / 2;
  // The blue cover's outer face 1.4 holes short of the pins, standing 3.5 mm proud of the can.
  const coverFace = pins[0].z - 1.4 * PITCH, radius = 14, centerZ = coverFace - 3.5 - radius;
  const bottom = 0.5, canHeight = 19, top = bottom + canHeight, plate = 0.8;
  const metal = kit.standard("stepper-can", {color: "#b9c1ca", metalness: 0.9, roughness: 0.4});
  const flange = kit.standard("stepper-flange", {color: "#c4ccd4", metalness: 0.9, roughness: 0.35});
  const blue = kit.standard("stepper-cover", {color: "#2f63c7", roughness: 0.5});
  const dark = kit.standard("stepper-hole", {color: "#0c1116", roughness: 0.9});
  const shaftMaterial = kit.standard("stepper-shaft", {color: "#e5e8ec", metalness: 0.9, roughness: 0.25});
  const at = (x: number, y: number, z: number) => new Vector3(x, y, z);

  group.add(cylinder(radius, canHeight, metal, at(centerX, bottom + canHeight / 2, centerZ)));
  // The flange: a plate across the top, round-ended ears out to its screw holes 35 mm apart.
  const span = 35, earWidth = 7;
  group.add(kit.box(span, plate, earWidth, flange, at(centerX, top + plate / 2, centerZ)));
  for (const side of [-1, 1]) {
    const x = centerX + side * span / 2;
    group.add(cylinder(earWidth / 2, plate, flange, at(x, top + plate / 2, centerZ)));
    group.add(cylinder(2.1, plate + 0.1, dark, at(x, top + plate / 2, centerZ)));
  }
  // The boss and the shaft, 8 mm off the middle, away from the cover.
  const shaftZ = centerZ - 8, bossHeight = 1.5, shaftHeight = 9.5;
  group.add(cylinder(4.5, bossHeight, flange, at(centerX, top + bossHeight / 2, shaftZ)));
  const shaft = new Mesh(new ExtrudeGeometry(doubleD(2.5, 1.5), {depth: shaftHeight, bevelEnabled: false, curveSegments: 12}), shaftMaterial);
  // The extrusion runs along z: tipped back a quarter turn about x, it stands up.
  shaft.rotation.x = -Math.PI / 2;
  shaft.position.copy(at(centerX, top + bossHeight, shaftZ));
  shaft.castShadow = true;
  group.add(shaft);

  // The cover down the can's side, with the part's name on it.
  const coverDepth = 7.5, coverHeight = 16;
  group.add(kit.box(17, coverHeight, coverDepth, blue, at(centerX, bottom + coverHeight / 2, coverFace - coverDepth / 2)));
  const name = textPlane("28BYJ-48", 14, 2.6, "#eef3f8");
  name.position.copy(at(centerX, bottom + 10, coverFace + 0.02));
  group.add(name);

  // The cable: five wires side by side out of the cover near its foot, fanning out to the pins, then
  // bending down to their tinned ends.
  const cableY = bottom + 2.5, wireRadius = 0.5;
  pins.forEach((pin, i) => {
    const exitX = centerX + (i - (pins.length - 1) / 2) * 1.2;
    const startZ = coverFace - 0.6, endZ = pin.z - 1.1;
    const points: Vector3[] = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, ease = t * t * (3 - 2 * t);
      points.push(at(exitX + (pin.x - exitX) * ease, cableY, startZ + (endZ - startZ) * t));
    }
    points.push(at(pin.x, cableY - 0.25, pin.z - 0.35), at(pin.x, cableY - 1.1, pin.z), at(pin.x, 0.9, pin.z));
    const wire = new Mesh(tubeGeometry([points], wireRadius), kit.standard(`stepper-wire-${i}`, {color: WIRE_COLORS[i] ?? "#6b7280", roughness: 0.55}));
    wire.castShadow = true;
    group.add(wire);
    group.add(kit.lead([at(pin.x, 1.3, pin.z), at(pin.x, LEAD_TIP_Y, pin.z)]));
  });
  return group;
}
