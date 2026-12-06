import {CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {bodyBounds, cylinder} from "./part-geometry";

// A round shaft with one flat `flat` from its middle, facing +x: a D shaft.
function dShaft(radius: number, flat: number): Shape {
  const half = Math.sqrt(radius * radius - flat * flat), angle = Math.acos(flat / radius);
  const shape = new Shape();
  shape.moveTo(flat, -half);
  shape.lineTo(flat, half);
  shape.absarc(0, 0, radius, angle, 2 * Math.PI - angle, false);
  return shape;
}

// A Lorlin-style rotary switch standing on its solder tags, as the 2D artwork has it from above: the
// wafer the tags come out of, the body over it with its locating lug, the stop washer and its tab, the
// bushing with the nut that holds it to the case, and the 6 mm D shaft.
export function buildRotarySwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const radius = bounds.width / 2;
  const at = (y: number, dx = 0, dz = 0) => new Vector3(bounds.centerX + dx, y, bounds.centerZ + dz);
  const wafer = kit.standard("rotary-wafer", {color: "#e4dcc4", roughness: 0.6});
  const body = kit.standard("rotary-body", {color: "#2a2e34", roughness: 0.55});
  const metal = kit.standard("rotary-metal", {color: "#c4cad2", metalness: 0.95, roughness: 0.3});
  const thread = kit.standard("rotary-thread", {color: "#9aa5b1", metalness: 0.9, roughness: 0.5});
  const shaftMaterial = kit.standard("rotary-shaft", {color: "#e5e8ec", metalness: 0.9, roughness: 0.25});

  const bottom = 2, waferHeight = 3, bodyHeight = 14;
  const bodyTop = bottom + waferHeight + bodyHeight;
  group.add(cylinder(radius - 0.6, waferHeight, wafer, at(bottom + waferHeight / 2)));
  group.add(cylinder(radius, bodyHeight, body, at(bottom + waferHeight + bodyHeight / 2)));
  // The lug that keeps it from turning in the panel, at the top as drawn.
  group.add(kit.box(2.8, 1.2, 3.2, body, at(bodyTop + 0.6, 0, -10.8)));

  // The stop washer, its tab sticking out toward the top right, setting how many positions it turns to.
  const washerHeight = 0.5;
  group.add(cylinder(8.2, washerHeight, metal, at(bodyTop + washerHeight / 2)));
  const tab = kit.box(4, washerHeight, 1.6, metal, at(bodyTop + washerHeight / 2, 8.6, -6.6));
  tab.rotation.y = 0.65;
  group.add(tab);
  // The bushing, and the nut on the panel's outside, corners to the sides as drawn.
  const bushingTop = bodyTop + 9.5;
  group.add(cylinder(4.75, bushingTop - bodyTop, thread, at((bodyTop + bushingTop) / 2)));
  const nut = new Mesh(new CylinderGeometry(8.1, 8.1, 2.4, 6), metal);
  nut.rotation.y = Math.PI / 6;
  nut.position.copy(at(bodyTop + 4.2));
  nut.castShadow = true;
  group.add(nut);
  // The shaft, its flat facing +x as drawn.
  const shaftLength = 15;
  const shaft = new Mesh(new ExtrudeGeometry(dShaft(3, 1.5), {depth: shaftLength, bevelEnabled: false, curveSegments: 16}), shaftMaterial);
  // The extrusion runs along z: tipped back a quarter turn about x, it stands up.
  shaft.rotation.x = -Math.PI / 2;
  shaft.position.copy(at(bushingTop));
  shaft.castShadow = true;
  group.add(shaft);

  // The solder tags: flat tabs down from the wafer, each pointing out from the middle.
  for (const {dx, dy} of definition.pinOffsets) {
    const x = dx * PITCH, z = dy * PITCH;
    const tag = kit.box(1.6, bottom - LEAD_TIP_Y, 0.5, kit.leadMaterial, new Vector3(x, (bottom + LEAD_TIP_Y) / 2, z));
    tag.rotation.y = -Math.atan2(z - bounds.centerZ, x - bounds.centerX);
    group.add(tag);
  }
  return group;
}
