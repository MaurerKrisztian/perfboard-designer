import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {dome, drum, lathe, loft, outline, pipe, prism, rectangle, rounded, strip} from "../shapes";
import {bushing, panelNut, solderLug} from "./hardware";
import {bodyBounds} from "./part-geometry";

// A 3PDT stomp switch standing on its nine solder lugs, as the 2D artwork has it from above: the blue
// base, the steel case strapped down over it, the M12 bushing with the nuts that clamp it in a pedal's
// lid, and the plunger's round cap.
export function buildFootswitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 2, baseTop = 10, caseTop = 18.7, caseHalf = 7.8;
  const at = (mesh: Mesh | Group, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
  };
  const blue = kit.paint("#1d4f94", 0.45), steel = kit.metal("steel", 0.3), chrome = kit.metal("chrome");

  // The base, notched either side for the case's straps, its rows of lugs parted by ribs.
  const w = width / 2, d = depth / 2, notch = 2.9, deep = w - caseHalf;
  const plan = outline([w, d], [-w, d], [-w, notch], [-w + deep, notch], [-w + deep, -notch], [-w, -notch], [-w, -d],
    [w, -d], [w, -notch], [w - deep, -notch], [w - deep, notch], [w, notch]);
  at(kit.solid(loft(plan, [[0, 0.3], [0.3, 0], [baseTop - bottom - 0.4, 0.05], [baseTop - bottom, 0.45]]), blue), bottom);
  for (const z of [-PITCH, PITCH]) at(kit.solid(prism(rectangle(width - 2, 0.9), 0.75, {chamfer: 0.1, base: 0.1}), blue), bottom - 0.7, 0, z);

  // The case, drawn from sheet, and the straps cut from it.
  at(kit.solid(loft(rectangle(caseHalf * 2 + 0.7, caseHalf * 2 + 0.7, 1.6), [[0, 0.05], [0.45, 0.05], [0.75, 0.35], [caseTop - baseTop - 0.8, 0.35],
    [caseTop - baseTop - 0.4, 0.45], [caseTop - baseTop - 0.12, 0.72], [caseTop - baseTop, 1.15]]), steel), baseTop);
  for (const side of [-1, 1]) {
    const x = side * (caseHalf + 0.22);
    const route: [Vector3, number][] = [[new Vector3(x - side * 0.6, 14.4, 0), 5.2], [new Vector3(x, 13.2, 0), 5.2], [new Vector3(x, bottom - 0.2, 0), 5.2], [new Vector3(x - side * 1.35, bottom - 0.2, 0), 4.4]];
    at(kit.solid(strip(route, 0.45, new Vector3(0, 0, 1), 0.4), steel), 0);
    for (const z of [-1, 1]) at(kit.solid(drum(0.62, 0.3, {chamfer: 0.12, base: 0, segments: 16}), steel), caseTop - 0.02, side * 6.1, z * 6.1);
  }

  // The bushing: one nut under the lid, the washer and the other on top of it.
  const bushingTop = caseTop + 9, nickel = kit.metal("nickel");
  at(kit.solid(drum(7, 0.55, {chamfer: 0.2, base: 0}), nickel), caseTop - 0.02);
  at(bushing(kit, 6, bushingTop - caseTop, {pitch: 1}), caseTop);
  at(panelNut(kit, 14, 2, 5.7, {turn: Math.PI / 6}), caseTop + 0.7);
  at(kit.solid(pipe(7.6, 5.7, 0.5, {segments: 36}), steel), caseTop + 4.5);
  at(panelNut(kit, 14, 2.3, 5.7, {turn: Math.PI / 6 + 0.35}), caseTop + 5);

  // The plunger, and the cap a foot comes down on.
  at(kit.solid(drum(3.2, 2.7, {chamfer: 0}), steel), bushingTop - 0.2);
  at(kit.solid(lathe([[0, 0], [4.3, 0], ...rounded([4.3, 0], [4.7, 0.4], false, 3), ...dome(4.7, 2.2, 2.2)], {segments: 40, crease: 40}), chrome), bushingTop + 2.4);

  for (const {dx, dy} of definition.pinOffsets) {
    const lug = solderLug(kit, bottom + 0.1, 1.9);
    lug.position.set(dx * PITCH, 0, dy * PITCH);
    group.add(lug);
  }
  return group;
}
