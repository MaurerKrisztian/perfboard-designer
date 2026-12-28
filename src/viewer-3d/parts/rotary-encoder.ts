import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {drum, pipe, prism, rectangle, strip} from "../shapes";
import {bushing, knurledShaft} from "./hardware";
import {bodyBounds} from "./part-geometry";

// An EC11 encoder: a black body clasped by a frame folded from steel sheet, the bushing and knurled
// shaft on top of it, its three terminals out of the front and its push switch's two out of the back.
export function buildRotaryEncoder(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.5, top = 7, bushingTop = top + 5, shaft = 13;
  const nickel = kit.metal("nickel"), steel = kit.metal("steel", 0.3), black = kit.blackPlasticMaterial;
  const at = (mesh: Mesh | Group, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
  };

  // The body in two mouldings, and the ledges its terminals come out of.
  at(kit.solid(prism(rectangle(width - 1.1, depth - 1.1, 0.5), 3.9), black), bottom);
  at(kit.solid(prism(rectangle(width - 1.4, depth - 0.7, 0.4), 1.9), black), bottom + 4.05);
  for (const side of [-1, 1]) at(kit.solid(prism(rectangle(width - 4.2, 1.6, 0.2), 1.9), black), bottom, 0, side * (depth / 2 - 0.8));

  // The frame: over the top and down both sides, with a tab at each corner bent under the body and a
  // mounting leg between them. Those are too wide for a board's holes, so they're folded under too.
  const thick = 0.6, x = width / 2 - thick / 2, y = top - thick / 2;
  const across = new Vector3(0, 0, 1);
  const point = (px: number, py: number) => new Vector3(px, py, 0);
  at(kit.solid(strip([[point(-x, 3.6), depth - 1.4], [point(-x, 5.4), depth - 1.4], [point(-x, 5.7), depth], [point(-x, y), depth],
    [point(x, y), depth], [point(x, 5.7), depth], [point(x, 5.4), depth - 1.4], [point(x, 3.6), depth - 1.4]], thick, across, 0.55), steel), 0);
  for (const side of [-1, 1]) {
    for (const [z, wide, foot] of [[-4.4, 2.2, 0.38], [0, 2.6, 0.2], [4.4, 2.2, 0.38]] as const) {
      at(kit.solid(strip([[point(side * x, 3.8), wide], [point(side * x, foot), wide], [point(side * (x - 1.5), foot), wide * 0.8]], thick - 0.2, across, 0.35), steel), 0, 0, z);
    }
    for (const z of [-1, 1]) at(kit.solid(drum(0.6, 0.25, {chamfer: 0.1, base: 0, segments: 14}), steel), top - 0.02, side * (width / 2 - 1.45), z * (depth / 2 - 1.45));
  }

  at(kit.solid(drum(4.2, 0.55, {chamfer: 0.2, base: 0}), nickel), top - 0.02);
  at(bushing(kit, 3.5, bushingTop - top), top);
  const knob = knurledShaft(kit, 3, shaft + 0.2, {neck: 5.4});
  knob.rotation.y = -0.4;
  at(knob, bushingTop - 0.2);
  at(kit.solid(pipe(3.2, 2.6, 0.4, {segments: 28}), steel), bushingTop + 0.3);

  // The terminals: flat, out of the ledges and bent down through the board.
  for (const {dx, dy} of definition.pinOffsets) {
    const px = dx * PITCH, pz = dy * PITCH, inside = centerZ + Math.sign(pz - centerZ) * (depth / 2 - 0.5);
    group.add(kit.solid(strip([[new Vector3(px, 1.6, inside), 1.1], [new Vector3(px, 1.6, pz), 1.1], [new Vector3(px, 0.9, pz), 1.1], [new Vector3(px, 0.4, pz), 0.8],
      [new Vector3(px, LEAD_TIP_Y + 0.5, pz), 0.8], [new Vector3(px, LEAD_TIP_Y, pz), 0.4]], 0.4, new Vector3(1, 0, 0), 0.4), kit.leadMaterial));
  }
  return group;
}
