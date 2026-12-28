import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {SceneKit} from "../scene-kit";
import {drum, lathe, Outline, outline, pipe, prism, roundCorners, strip} from "../shapes";
import {bushing, knurledShaft} from "./hardware";
import {addLeads, bodyBounds} from "./part-geometry";

// A 9 mm dual pot (an Alps RK097) lying on the board with its shaft toward +x: the plate its bushing is
// in, then one gang behind the other, each a black cup over its wafer, held together by a steel strap
// down either side.
export function buildDualPot(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {left, right, depth, centerZ} = bodyBounds(definition);
  const bottom = 0.5, height = 11, axisY = bottom + height / 2;
  const front = left + 9.55, neckEnd = front + 7;
  const nickel = kit.metal("nickel"), steel = kit.metal("steel", 0.3);
  const black = kit.blackPlasticMaterial, phenolic = kit.paint("#7a4b2a", 0.55);

  // Built standing on its back, then laid down: what's toward -x here is on top.
  const pot = new Group();
  pot.rotation.z = -Math.PI / 2;
  pot.position.set(left, axisY, centerZ);
  group.add(pot);
  // A section through it, `inset` mm in from the plate's edge: square at the board, round at the top.
  const section = (inset: number, sides = inset): Outline => {
    const [w, h] = [depth / 2 - sides, height / 2 - inset];
    return roundCorners(outline([h, -w], [h, w], [h - 1, w], [-h, w], [-h, -w], [h - 1, -w]), 1.6);
  };
  const slab = (from: number, to: number, points: Outline, material = black, chamfer = 0.18) =>
    pot.add(kit.solid(prism(points, to - from, {chamfer}), material, 0, from, 0));

  // From the back: a gang, the posts that space it off the next one, that one, and the plate.
  slab(0.45, 2.1, section(0.35, 0.65));
  slab(2.1, 2.8, section(0.1, 0.45), phenolic, 0.05);
  for (const x of [-3.9, 3.9]) for (const z of [-2.9, 2.9]) pot.add(kit.solid(drum(0.75, 1, {chamfer: 0, segments: 14}), black, x, 2.7, z));
  pot.add(kit.solid(drum(2.4, 1, {chamfer: 0, segments: 24}), kit.paint("#d9d5c6", 0.5), 0, 2.7, 0));
  slab(3.4, 5.1, section(0.35, 0.65));
  slab(5.1, 5.8, section(0.1, 0.45), phenolic, 0.05);
  slab(5.8, 8.4, section(0.35, 0.65), kit.metal("aluminium"));
  slab(8.35, 9.55, section(0), nickel, 0.25);

  // The straps, cut from the plate, folded back along its sides and over its back.
  for (const side of [-1, 1]) {
    const z = side * (depth / 2 - 0.25);
    const route: [Vector3, number][] = [[new Vector3(0, 9.0, z), 4.6], [new Vector3(0, 7.6, z), 4.6], [new Vector3(0, 6.9, z), 3.2],
      [new Vector3(0, 0.2, z), 3.2], [new Vector3(0, 0.2, side * (depth / 2 - 2.2)), 2.4]];
    pot.add(kit.solid(strip(route, 0.4, new Vector3(1, 0, 0), 0.35), steel));
  }
  // The end of the shaft, riveted over where it comes through at the back.
  pot.add(kit.solid(lathe([[1.7, 0.45], [1.5, 0.15], [0.6, 0.15], [0.5, 0.3], [0, 0.3]].reverse() as [number, number][], {segments: 24}), steel));

  const neck = bushing(kit, 3.5, neckEnd - front - 0.4);
  neck.position.y = front - left + 0.4;
  const shaft = knurledShaft(kit, 3, right - neckEnd + 0.2, {neck: 2});
  shaft.position.y = neckEnd - left - 0.2;
  shaft.rotation.y = 0.35;
  pot.add(neck, shaft, kit.solid(drum(4.2, 0.6, {chamfer: 0.2, base: 0}), nickel, 0, front - left - 0.1, 0),
    kit.solid(pipe(3.2, 2.6, 0.4, {segments: 28}), steel, 0, neckEnd - left + 0.4, 0));
  addLeads(group, kit, definition.pinOffsets, bottom + 0.4, 0.4, 0.9);
  return group;
}
