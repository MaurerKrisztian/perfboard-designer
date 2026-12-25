import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {arc, circle, lathe, pipe, prism, rectangle, rounded, strip} from "../shapes";
import {bushing, flatShaft, panelNut, solderLug} from "./hardware";
import {bodyBounds} from "./part-geometry";

// A Lorlin-style rotary switch standing on its solder tags, as the 2D artwork has it from above: the
// base the tags are moulded into, clipped into the body over it with its locating lug, the stop washer
// and its tab, the bushing with the nut that holds it to the case, and the 6 mm D shaft.
export function buildRotarySwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, centerX, centerZ} = bodyBounds(definition);
  const radius = width / 2;
  const at = (mesh: Mesh | Group, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
    return mesh;
  };
  const cream = kit.paint("#e2d8bc", 0.55), black = kit.paint("#24272c", 0.5), steel = kit.metal("steel", 0.3);
  const bottom = 2, skirt = 4.4, skirtTop = 9, bodyTop = 19;

  // The base, a clip of it standing in each window of the body's skirt.
  at(kit.solid(lathe([[0, 0.5], [radius - 2, 0.5], [radius - 1.8, 0], [radius - 0.9, 0], ...rounded([radius - 0.9, 0], [radius - 0.5, 0.4], false, 3), [radius - 0.5, 2.2], [radius - 1.1, 2.4], [radius - 1.1, 7.4]], {segments: 56}), cream), bottom);
  const clips = 4, gap = 11;
  for (let i = 0; i < clips; i++) {
    const turn = 45 + i * 360 / clips;
    const wall = [...arc(0, 0, radius, turn + gap, turn + 90 - gap, 16), ...arc(0, 0, radius - 1, turn + 90 - gap, turn + gap, 16)];
    at(kit.solid(prism(wall, skirtTop - skirt, {chamfer: 0.15}), black), skirt);
    const clip = kit.solid(prism(rectangle(1.2, 3.4, 0.35), 3.4, {chamfer: 0.25}), cream, radius - 1.3, 0, 0);
    const turned = new Group();
    turned.add(clip);
    turned.rotation.y = -turn * Math.PI / 180;
    at(turned, 4.6);
  }
  // The body, its top sunk round a ring of holes for the stop washer's tab, one for each position.
  const [inner, outer, floor] = [8.7, 12.3, bodyTop - 0.7];
  at(kit.solid(lathe([[radius - 1.6, skirtTop - 0.3], [radius, skirtTop - 0.3], [radius, skirtTop], [radius - 0.25, skirtTop + 0.3], [radius - 0.25, bodyTop - 0.8],
    ...rounded([radius - 0.25, bodyTop - 0.8], [radius - 1, bodyTop], true, 4), [outer + 0.1, bodyTop], [outer, floor - 1.2]], {segments: 56, crease: 40}), black), 0);
  at(kit.solid(lathe([[inner, floor - 1.2], [inner, bodyTop - 0.1], [inner - 0.1, bodyTop], [0, bodyTop]], {segments: 40}), black), 0);
  const holes = Array.from({length: 12}, (_, i) => {
    const angle = (i * 30 + 21.3) * Math.PI / 180;
    return circle(0.75, 10).map(p => p.set(p.x + Math.cos(angle) * 10.45, p.y + Math.sin(angle) * 10.45));
  });
  at(kit.solid(prism(circle(outer + 0.05, 56), 0.9, {chamfer: 0, holes: [...holes, circle(inner - 0.05, 40)]}), black), floor - 0.9);
  at(kit.solid(prism(circle(outer, 40), 0.3, {chamfer: 0}), kit.paint("#101214", 0.8)), floor - 1.2);
  // The lug that keeps it from turning in the panel, at the top as drawn.
  at(kit.solid(prism(rectangle(2.8, 3.2, 0.5), 2.2, {chamfer: 0.35, base: 0}), black), floor - 0.3, 0, -10.8);

  // The stop washer, its tab down in a hole toward the top right, setting how many positions it turns to.
  at(kit.solid(pipe(8.2, 4.7, 0.5, {segments: 40}), steel), bodyTop);
  const tab = strip([[new Vector3(7.4, 0.25, 0), 1.6], [new Vector3(10.45, 0.25, 0), 1.6], [new Vector3(10.45, -1.1, 0), 1.1]], 0.48, new Vector3(0, 0, 1), 0.35);
  at(kit.solid(tab, steel), bodyTop).rotation.y = 38.7 * Math.PI / 180;
  const bushingTop = bodyTop + 9.5;
  at(bushing(kit, 4.75, bushingTop - bodyTop, {pitch: 0.95}), bodyTop);
  // The nut that goes on over the panel, corners to the sides as drawn.
  at(kit.solid(pipe(7.3, 4.6, 0.45, {segments: 36}), steel), bodyTop + 3.4);
  at(panelNut(kit, 14, 2.4, 4.6, {turn: Math.PI / 6}), bodyTop + 3.85);
  // The shaft, its flat facing +x as drawn.
  at(kit.solid(pipe(3.7, 2.8, 0.5, {segments: 28}), steel), bushingTop);
  at(flatShaft(kit, 3, 15.2, {flat: 11.5, metal: kit.metal("aluminium", 0.32)}), bushingTop - 0.2).rotation.y = Math.PI / 2;

  // The solder tags, each pointing out from the middle, out of a boss on the base.
  for (const {dx, dy} of definition.pinOffsets) {
    const x = dx * PITCH, z = dy * PITCH;
    const tag = new Group();
    tag.add(solderLug(kit, bottom + 0.6, 1.6), kit.solid(prism(rectangle(2.5, 1.4, 0.3, {steps: 1}), 0.9, {chamfer: 0, base: 0.15}), cream, 0, bottom - 0.05, 0));
    tag.position.set(x, 0, z);
    tag.rotation.y = -Math.atan2(z - centerZ, x - centerX);
    group.add(tag);
  }
  return group;
}
