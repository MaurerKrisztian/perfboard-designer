import {CylinderGeometry, Group, Mesh, SphereGeometry, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {bodyBounds, cylinder} from "./part-geometry";

// A panel push button standing on its two solder lugs, as the 2D artwork has it from above: the body
// behind the panel, the 7 mm thread, the hex nut that holds it to the case, the collar and the round
// cap in `color`, its top a little domed.
export function buildPanelButton(kit: SceneKit, definition: AdvancedComponentDefinition, color: string): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const at = (y: number) => new Vector3(bounds.centerX, y, bounds.centerZ);
  const plastic = kit.blackPlasticMaterial;
  const metal = kit.standard("panel-button-nut", {color: "#c4cad2", metalness: 0.95, roughness: 0.3});
  const collar = kit.standard("panel-button-collar", {color: "#8e98a3", metalness: 0.6, roughness: 0.45});
  const cap = kit.standard(`panel-button-cap:${color}`, {color, roughness: 0.4});

  const bottom = 1.5, bodyHeight = 9, threadHeight = 7;
  const bodyTop = bottom + bodyHeight, threadTop = bodyTop + threadHeight;
  group.add(cylinder(4.6, bodyHeight, plastic, at(bottom + bodyHeight / 2)));
  group.add(cylinder(3.5, threadHeight, plastic, at(bodyTop + threadHeight / 2)));
  // The nut on the panel's inside, corners to the sides as drawn.
  const nut = new Mesh(new CylinderGeometry(5.9, 5.9, 2.2, 6), metal);
  nut.rotation.y = Math.PI / 6;
  nut.position.copy(at(bodyTop + 3));
  nut.castShadow = true;
  group.add(nut);
  // The collar the cap rides in, then the cap and its dome.
  const collarHeight = 1.4, capHeight = 3.2;
  group.add(cylinder(5, collarHeight, collar, at(threadTop + collarHeight / 2)));
  const capBase = threadTop + collarHeight - 0.4;
  group.add(cylinder(4.3, capHeight, cap, at(capBase + capHeight / 2)));
  const dome = new Mesh(new SphereGeometry(4.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), cap);
  dome.scale.y = 0.25;
  dome.position.copy(at(capBase + capHeight));
  dome.castShadow = true;
  group.add(dome);

  // The solder lugs: flat tabs down from the body, their faces toward each other.
  for (const {dx, dy} of definition.pinOffsets) {
    group.add(kit.box(0.5, bottom - LEAD_TIP_Y, 2.4, kit.leadMaterial,
      new Vector3(dx * PITCH, (bottom + LEAD_TIP_Y) / 2, dy * PITCH)));
  }
  return group;
}
