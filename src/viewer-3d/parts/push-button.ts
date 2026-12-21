import {Group, LatheGeometry, Mesh, Vector2, Vector3} from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {addLeads, bodyBounds, cylinder} from "./part-geometry";

export function buildPushButton(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const bottom = 0.6, height = 2.3;
  group.add(kit.box(bounds.width, height, bounds.depth, kit.blackPlasticMaterial,
    new Vector3(bounds.centerX, bottom + height / 2, bounds.centerZ)));
  group.add(kit.box(bounds.width - 0.3, 0.35, bounds.depth - 0.3, kit.leadMaterial,
    new Vector3(bounds.centerX, bottom + height, bounds.centerZ)));
  const radius = Math.min(bounds.width, bounds.depth) * 0.28;
  group.add(cylinder(radius + 0.3, 0.25, kit.blackPlasticMaterial,
    new Vector3(bounds.centerX, bottom + height + 0.22, bounds.centerZ)));
  group.add(cylinder(radius, 1.8, kit.standard("button-red", {color: "#d9413c", roughness: 0.45}),
    new Vector3(bounds.centerX, bottom + height + 1, bounds.centerZ)));
  for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
      group.add(cylinder(0.25, 0.12, kit.blackPlasticMaterial,
        new Vector3(bounds.centerX + sideX * (bounds.width / 2 - 0.65), bottom + height + 0.22,
          bounds.centerZ + sideZ * (bounds.depth / 2 - 0.65))));
    }
  }
  addLeads(group, kit, definition.pinOffsets, bottom + 0.4);
  return group;
}

export function buildTactileSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const fourPin = definition.pinOffsets.length === 4;
  const plastic = kit.blackPlasticMaterial;
  const plateY = fourPin ? 3.5 : 4;
  const top = fourPin ? 4.3 : 6;
  const height = plateY - 0.8;
  const housing = new Mesh(new RoundedBoxGeometry(width, height, depth, 2, 0.18), plastic);
  housing.position.set(centerX, 0.6 + height / 2, centerZ);
  housing.castShadow = true;
  const plate = new Mesh(new RoundedBoxGeometry(width - 0.1, 0.22, depth - 0.1, 2, 0.1), kit.leadMaterial);
  plate.position.set(centerX, plateY - 0.1, centerZ);
  plate.receiveShadow = true;
  group.add(housing, plate);

  for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
      const x = centerX + sideX * (width / 2 - 0.7);
      const z = centerZ + sideZ * (depth / 2 - 0.7);
      group.add(kit.box(0.85, 0.7, 0.85, plastic, new Vector3(x, 0.35, z)));
      const stud = kit.ball(new Vector3(x, plateY, z), fourPin ? 0.35 : 0.48, plastic);
      stud.scale.y = 0.25;
      group.add(stud);
    }
  }

  // The B3F-1000 has a short, ivory 3.5 mm diameter plunger.
  const material = fourPin ? kit.standard("button-ivory", {color: "#eee6c9", roughness: 0.5}) : plastic;
  const radius = fourPin ? 1.75 : 1.49;
  group.add(cylinder(radius + 0.27, 0.14, plastic, new Vector3(centerX, plateY + 0.05, centerZ)));
  const profile = [
    new Vector2(radius + 0.14, plateY), new Vector2(radius, top - 0.21), new Vector2(radius - 0.04, top - 0.08),
    new Vector2(radius - 0.13, top - 0.01), new Vector2(radius - 0.24, top), new Vector2(0, top),
  ];
  const cap = new Mesh(new LatheGeometry(profile, 40), material);
  cap.position.set(centerX, 0, centerZ);
  cap.castShadow = true;
  group.add(cap);

  if (fourPin) {
    // The formed leads turn in from the 7.62 × 5.08 mm grid to the housing's 4.5 mm row spacing.
    addLeads(group, kit, definition.pinOffsets, 1.15, 0.3, 0.7);
    for (const pin of definition.pinOffsets) {
      const x = pin.dx * PITCH, z = pin.dy * PITCH;
      const dx = centerX + Math.sign(x - centerX) * (width / 2 - 0.3) - x;
      const dz = centerZ + Math.sign(z - centerZ) * 2.25 - z;
      const bend = kit.box(Math.hypot(dx, dz), 0.3, 0.7, kit.leadMaterial, new Vector3(x + dx / 2, 1, z + dz / 2));
      bend.rotation.y = -Math.atan2(dz, dx);
      group.add(bend);
    }
  } else {
    addLeads(group, kit, definition.pinOffsets, 0.95, 0.28, 0.55);
  }
  return group;
}
