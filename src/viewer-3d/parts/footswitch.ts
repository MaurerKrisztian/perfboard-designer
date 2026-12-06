import {CylinderGeometry, Group, Mesh, SphereGeometry, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {bodyBounds, cylinder} from "./part-geometry";

// A 3PDT stomp switch standing on its nine solder lugs, as the 2D artwork has it from above: the blue
// base, the metal case over it, the M12 bushing with a washer and its nut, and the plunger's round cap.
export function buildFootswitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const bottom = 2, baseHeight = 8, caseHeight = 8.7, caseSide = 15.6;
  const caseTop = bottom + baseHeight + caseHeight;
  const at = (y: number) => new Vector3(bounds.centerX, y, bounds.centerZ);
  const base = kit.standard("footswitch-base", {color: "#1d4f94", roughness: 0.5});
  const metal = kit.standard("footswitch-metal", {color: "#c4cad2", metalness: 0.95, roughness: 0.3});
  const thread = kit.standard("footswitch-thread", {color: "#9aa5b1", metalness: 0.9, roughness: 0.5});
  const cap = kit.standard("footswitch-cap", {color: "#dfe3e8", metalness: 0.9, roughness: 0.25});

  group.add(kit.box(bounds.width, baseHeight, bounds.depth, base, at(bottom + baseHeight / 2)));
  group.add(kit.box(caseSide, caseHeight, caseSide, metal, at(bottom + baseHeight + caseHeight / 2)));

  // The bushing, with the washer and nut that hold it to a pedal's lid.
  const bushingHeight = 9;
  group.add(cylinder(6, bushingHeight, thread, at(caseTop + bushingHeight / 2)));
  group.add(cylinder(7.6, 0.6, metal, at(caseTop + 2.2)));
  // Corners to the sides, as drawn.
  const nut = new Mesh(new CylinderGeometry(8.1, 8.1, 2.4, 6), metal);
  nut.rotation.y = Math.PI / 6;
  nut.position.copy(at(caseTop + 3.8));
  nut.castShadow = true;
  group.add(nut);

  // The plunger out of the bushing, and the cap a foot comes down on.
  const plungerBase = caseTop + bushingHeight, plungerHeight = 2.4, capHeight = 3;
  group.add(cylinder(3.2, plungerHeight, metal, at(plungerBase + plungerHeight / 2)));
  const capBase = plungerBase + plungerHeight;
  group.add(cylinder(4.7, capHeight, cap, at(capBase + capHeight / 2)));
  const dome = new Mesh(new SphereGeometry(4.7, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), cap);
  dome.scale.y = 0.3;
  dome.position.copy(at(capBase + capHeight));
  dome.castShadow = true;
  group.add(dome);

  // The solder lugs: flat tabs down from the base.
  for (const {dx, dy} of definition.pinOffsets) {
    group.add(kit.box(1.9, bottom - LEAD_TIP_Y, 0.5, kit.leadMaterial,
      new Vector3(dx * PITCH, (bottom + LEAD_TIP_Y) / 2, dy * PITCH)));
  }
  return group;
}
