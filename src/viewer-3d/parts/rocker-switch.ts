import {Group, Mesh, RingGeometry, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {bodyBounds} from "./part-geometry";

// A snap-in rocker switch standing on its two solder tabs, as the 2D artwork has it from above: the
// body, the bezel round its top, and the rocker, its I end pressed down (on) and its O end up.
export function buildRockerSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const bottom = 1.5, bodyHeight = 11, bezelHeight = 2;
  const bezelTop = bottom + bodyHeight + bezelHeight;
  const plastic = kit.blackPlasticMaterial;
  const rockerMaterial = kit.standard("rocker-top", {color: "#2d3137", roughness: 0.6});
  const mark = kit.standard("rocker-mark", {color: "#eef2f5", roughness: 0.5});

  group.add(kit.box(19, bodyHeight, 13, plastic, new Vector3(bounds.centerX, bottom + bodyHeight / 2, bounds.centerZ)));
  group.add(kit.box(bounds.width, bezelHeight, bounds.depth, plastic,
    new Vector3(bounds.centerX, bottom + bodyHeight + bezelHeight / 2, bounds.centerZ)));

  // Tipped about its middle, sunk in the bezel's opening.
  const rocker = new Group();
  rocker.position.set(bounds.centerX, bezelTop, bounds.centerZ);
  rocker.rotation.z = 0.12;
  const rockerTop = 2;
  rocker.add(kit.box(18, 3, 12, rockerMaterial, new Vector3(0, rockerTop - 1.5, 0)));
  rocker.add(kit.box(0.7, 0.08, 4, mark, new Vector3(-4.5, rockerTop + 0.04, 0)));
  const ring = new Mesh(new RingGeometry(1.1, 1.65, 32), mark);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(4.5, rockerTop + 0.03, 0);
  rocker.add(ring);
  group.add(rocker);

  for (const {dx, dy} of definition.pinOffsets) {
    group.add(kit.box(0.8, bottom - LEAD_TIP_Y, 2.8, kit.leadMaterial,
      new Vector3(dx * PITCH, (bottom + LEAD_TIP_Y) / 2, dy * PITCH)));
  }
  return group;
}
