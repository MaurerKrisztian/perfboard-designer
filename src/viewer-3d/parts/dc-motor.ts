import {ExtrudeGeometry, Group, Material, Mesh, Shape, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {cylinder} from "./part-geometry";

// A round section with its top and bottom cut flat, `flat` from its middle, in the (x, y) plane.
function flatSidedSection(radius: number, flat: number): Shape {
  const half = Math.sqrt(radius * radius - flat * flat), angle = Math.asin(flat / radius);
  const shape = new Shape();
  shape.moveTo(-half, flat);
  shape.lineTo(half, flat);
  shape.absarc(0, 0, radius, angle, -angle, true);
  shape.lineTo(-half, -flat);
  shape.absarc(0, 0, radius, Math.PI + angle, Math.PI - angle, true);
  return shape;
}

// A length of that section lying along x from `start`, its middle at (y, z).
function flatSidedBar(radius: number, flat: number, length: number, start: number, y: number, z: number, material: Material): Mesh {
  const mesh = new Mesh(new ExtrudeGeometry(flatSidedSection(radius, flat), {depth: length, bevelEnabled: false, curveSegments: 16}), material);
  // The extrusion runs along z: turned a quarter turn about y, it runs along x.
  mesh.rotation.y = Math.PI / 2;
  mesh.position.set(start, y, z);
  mesh.castShadow = true;
  return mesh;
}

// A "130" hobby motor lying on one of its flats, as the 2D artwork has it from above: the can with its
// bearing boss and shaft out of one end, the plastic end cap at the other, and its two solder tabs,
// each with a wire soldered on and bent down to its pin.
export function buildDcMotor(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const centerZ = (pins[0].z + pins[pins.length - 1].z) / 2;
  // A 20.1 mm can with flats 15.1 mm apart, 25.1 mm long with its end cap.
  const radius = 10.05, flat = 7.55, bottom = 0.3, axisY = bottom + flat;
  const capFace = pins[0].x - 0.9 * PITCH, capLength = 4.9, canLength = 25.1 - capLength;
  const capStart = capFace - capLength, canStart = capStart - canLength;
  const metal = kit.standard("motor-can", {color: "#b9c1ca", metalness: 0.9, roughness: 0.35});
  const plastic = kit.standard("motor-cap", {color: "#e9e4d6", roughness: 0.6});
  const brass = kit.standard("motor-tab", {color: "#d9c27a", metalness: 0.9, roughness: 0.35});
  const dark = kit.standard("motor-vent", {color: "#3b3f45", roughness: 0.8});
  const shaftMaterial = kit.standard("motor-shaft", {color: "#dfe3e8", metalness: 0.9, roughness: 0.25});
  const along = (radiusOf: number, length: number, startX: number, material: Material) => {
    const mesh = cylinder(radiusOf, length, material, new Vector3(startX + length / 2, axisY, centerZ));
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  };

  group.add(flatSidedBar(radius, flat, canLength, canStart, axisY, centerZ, metal));
  group.add(flatSidedBar(radius - 0.35, flat - 0.3, capLength, capStart, axisY, centerZ, plastic));
  group.add(kit.box(1.4, 0.1, 4, dark, new Vector3(capStart + capLength * 0.55, axisY + flat - 0.25, centerZ)));
  group.add(along(3.075, 1.7, canStart - 1.7, metal));
  group.add(along(1, 8, canStart - 8, shaftMaterial));

  // The tabs out of the end cap, and the wire soldered to each, down to its pin.
  for (const pin of pins) {
    const from = capFace - 0.5, to = pin.x + 0.6;
    group.add(kit.box(to - from, 0.4, 2.2, brass, new Vector3((from + to) / 2, axisY, pin.z)));
    group.add(kit.lead([new Vector3(pin.x, axisY + 0.2, pin.z), new Vector3(pin.x, LEAD_TIP_Y, pin.z)]));
  }
  return group;
}
