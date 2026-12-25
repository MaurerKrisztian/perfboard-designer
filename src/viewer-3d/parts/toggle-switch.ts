import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {SceneKit} from "../scene-kit";
import {drum, lathe, loft, pipe, prism, rectangle, rounded, strip} from "../shapes";
import {bushing, panelNut} from "./hardware";
import {addLeads, bodyBounds} from "./part-geometry";

// A miniature toggle switch (an MTS-102, or an MTS-202 with a second pole): a blue moulded case held in
// a steel frame that folds down over its ends and under it, a threaded bushing with a nut, and the chrome
// bat lever thrown toward +x.
export function buildToggleSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.6, top = bottom + 9.5, bushingTop = top + 7;
  const blue = kit.paint("#1d4f94", 0.42), steel = kit.metal("steel", 0.3), chrome = kit.metal("chrome");
  const at = (mesh: Mesh | Group, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
    return mesh;
  };

  // The case: a foot, then its walls with their draft, stiffened by a rib up the middle of each.
  const thick = 0.5, inside = width - 2 * thick;
  at(kit.solid(prism(rectangle(inside, depth - 0.1, 0.35), 1.9, {chamfer: 0.2}), blue), bottom);
  at(kit.solid(loft(rectangle(inside, depth - 0.7, 0.3), [[0, 0], [top - bottom - 2.3, 0.12]]), blue), bottom + 1.8);
  for (const side of [-1, 1]) at(kit.solid(prism(rectangle(3.4, 1.2, 0.2), top - bottom - 2.3, {chamfer: 0.15}), blue), bottom + 1.8, 0, side * (depth / 2 - 0.7));

  // The frame, its straps narrower than its top, folded under just short of the end pins.
  const x = width / 2 - thick / 2, y = top - thick / 2, foot = bottom - 0.2, strap = Math.min(5.6, depth * 0.62);
  const across = new Vector3(0, 0, 1);
  const leg = (side: number): [Vector3, number][] => [
    [new Vector3(side * x, y, 0), depth], [new Vector3(side * x, top - 1.5, 0), depth], [new Vector3(side * x, top - 1.8, 0), strap],
    [new Vector3(side * x, foot, 0), strap], [new Vector3(side * (x - 0.55), foot, 0), strap],
  ];
  at(kit.solid(strip([...leg(-1).reverse(), ...leg(1)], thick, across, 0.5), steel), 0);
  // Pressed in where it holds the case.
  for (const side of [-1, 1]) {
    const dimple = kit.solid(lathe([[1.1, 0], [0.75, 0.22], [0, 0.22]], {segments: 18}), steel);
    dimple.rotation.z = -side * Math.PI / 2;
    at(dimple, 4.6, side * (width / 2 - 0.02));
  }

  const nickel = kit.metal("nickel");
  at(kit.solid(drum(3.9, 0.5, {chamfer: 0.18, base: 0}), nickel), top - 0.02);
  at(bushing(kit, 3, bushingTop - top, {bore: 2.35, pitch: 0.8}), top);
  at(kit.solid(pipe(4.5, 2.9, 0.45, {segments: 32}), steel), top + 1.9);
  at(panelNut(kit, 8, 1.9, 2.9, {turn: Math.PI / 6}), top + 2.35);

  // The lever, turning on a ball that fills the bushing's mouth.
  const pivot = bushingTop - 1.7, length = 11.6;
  const lever = new Group();
  lever.add(kit.solid(lathe([[1.25, 0], [1.1, 1.6], [1.12, 4], [1.42, length - 2], [1.45, length - 1.45], ...rounded([1.45, length - 1.45], [0, length], true, 7)], {segments: 24}), chrome));
  lever.add(kit.ball(new Vector3(), 2.25, chrome));
  lever.rotation.z = -0.32;
  at(lever, pivot);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.3, 0.9, 0.5);
  return group;
}
