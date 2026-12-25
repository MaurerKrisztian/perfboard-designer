import {Group, Object3D, Vector3} from "three";
import {getComponentDefinition} from "../parts/component-definitions";
import {buildDiode, buildInductor, buildResistor} from "./parts/axial";
import {buildLed} from "./parts/led";
import {buildCeramicCapacitor, buildElectrolyticCapacitor, radialLeads} from "./parts/radial";
import {buildSmd} from "./parts/smd";
import {ViewerStandardPart} from "./project-data";
import {SceneKit} from "./scene-kit";

// Every two-lead part is modelled in a local frame where the start hole is the origin and the
// end hole lies on +x, then the frame is swung onto the real hole positions. So "-x side" in its
// builder always means "toward the start dot", which is how the 2D artwork orients polarity.

function buildUnknown(kit: SceneKit, span: number): Group {
  const group = new Group();
  group.add(kit.box(Math.max(2, span * 0.6), 2, 2, kit.blackPlasticMaterial, new Vector3(span / 2, 1.5, 0)));
  group.add(radialLeads(kit, span, Math.max(1, span * 0.3), 0.5));
  return group;
}

export function buildStandardPart(kit: SceneKit, part: ViewerStandardPart): Object3D | null {
  const {frame} = kit;
  const start = frame.point(part.startX, part.startY);
  const end = frame.point(part.endX, part.endY);
  const span = start.distanceTo(end);
  if (span < 0.01) return null;

  kit.solder(part.startX, part.startY);
  kit.solder(part.endX, part.endY);

  let group: Group;
  const def = getComponentDefinition(part.definitionId);
  const can = def?.can;
  if (def?.smd) group = buildSmd(kit, span, def, part.value, part.color);
  else if (can) group = buildElectrolyticCapacitor(kit, span, can, part.value);
  else switch (part.definitionId) {
    case "resistor": group = buildResistor(kit, span, part.value); break;
    case "zener-diode":
    case "schottky-diode":
    case "diode": group = buildDiode(kit, span, part.value); break;
    case "inductor": group = buildInductor(kit, span); break;
    case "ceramic-capacitor": group = buildCeramicCapacitor(kit, span, part.value); break;
    case "led": group = buildLed(kit, span, part.color); break;
    case "led-3mm": group = buildLed(kit, span, part.color, 3); break;
    default: group = buildUnknown(kit, span);
  }
  group.position.copy(start);
  // Swing local +x onto the start->end direction (rotation about y maps +x to (cos θ, 0, -sin θ)).
  group.rotation.y = -Math.atan2(end.z - start.z, end.x - start.x);
  return group;
}
