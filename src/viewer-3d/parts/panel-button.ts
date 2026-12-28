import {Group, Mesh} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {dome, lathe, pipe, prism, rectangle, rounded} from "../shapes";
import {bushing, panelNut, solderLug} from "./hardware";
import {bodyBounds} from "./part-geometry";

// A panel push button standing on its two solder lugs, as the 2D artwork has it from above: the body
// behind the panel, the 7 mm thread, the washer and hex nut that hold it to the case, the bezel and the
// round cap in `color` riding in it.
export function buildPanelButton(kit: SceneKit, definition: AdvancedComponentDefinition, color: string): Group {
  const group = new Group();
  const {centerX, centerZ} = bodyBounds(definition);
  const at = (mesh: Mesh | Group, y: number) => {
    mesh.position.set(centerX, y, centerZ);
    group.add(mesh);
  };
  const nickel = kit.metal("nickel"), black = kit.blackPlasticMaterial;
  const bottom = 1.5, bodyTop = 10.5, bezel = 17.4;

  at(kit.solid(lathe([[0, 0], [3.8, 0], [4.1, 0.3], [4.1, 2.4], [4.6, 2.9], [4.6, 7.9], ...rounded([4.6, 7.9], [4.1, 8.4], true, 3), [3.9, 8.4], [3.9, 9], [0, 9]], {segments: 36}), black), bottom);
  // The lugs' housings, either side of the block between them.
  at(kit.solid(prism(rectangle(6.6, 3.4, 0.3), 0.6, {chamfer: 0.15}), black), bottom - 0.45);
  at(bushing(kit, 3.5, bezel - bodyTop), bodyTop);
  at(kit.solid(pipe(5.2, 3.4, 0.45, {segments: 32}), kit.metal("steel", 0.3)), bodyTop + 1.7);
  at(panelNut(kit, 10.2, 2.1, 3.4, {turn: Math.PI / 6}), bodyTop + 2.15);
  at(kit.solid(lathe([[0, 0], [4.7, 0], [5, 0.25], [5, 0.9], ...rounded([5, 0.9], [4.62, 1.5], true, 4), [4.45, 1.5], [4.42, 1.35], [4.42, 0.5], [0, 0.5]], {segments: 40}), nickel), bezel);
  // The cap: a rounded shoulder, then its face, a little domed inside a groove.
  at(kit.solid(lathe([[0, 0], [4.3, 0], ...rounded([4.3, 3.7], [3.6, 4.4], true, 5), [3.45, 4.4], [3.35, 4.25], ...dome(3.25, 4.25, 0.57, 2.3)], {segments: 40}), kit.paint(color, 0.3)), bezel + 0.55);

  // The solder lugs, their faces toward each other.
  for (const {dx, dy} of definition.pinOffsets) {
    const lug = solderLug(kit, bottom - 0.3, 2.4);
    lug.rotation.y = Math.PI / 2;
    lug.position.set(dx * PITCH, 0, dy * PITCH);
    group.add(lug);
  }
  return group;
}
