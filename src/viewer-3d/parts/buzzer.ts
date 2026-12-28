import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {drum, lathe, outline, pipe, prism} from "../shapes";
import {bodyBounds} from "./part-geometry";

const BODY = {bottom: 1.2, height: 9.5, joint: 3.9};
// The step round the top, and the hole the sound comes out of.
const TOP = {radius: 5.2, rise: 0.45};
const HOLE = {radius: 1.27, depth: 2.6};

// A 12 mm magnetic buzzer: a glossy case in two mouldings, its top stepped up inside the rim round
// the sound hole, + marked over its pin. Its pins are 6.5 mm apart, formed in to 2 holes.
export function buildBuzzer(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const {centerX, centerZ} = bounds;
  const radius = Math.min(bounds.width, bounds.depth) / 2;
  const {bottom, height, joint} = BODY, shoulder = height - TOP.rise;
  const add = (...solid: Parameters<SceneKit["solid"]>) => {
    const [geometry, material, x = 0, y = 0, z = 0] = solid;
    group.add(kit.solid(geometry, material, centerX + x, bottom + y, centerZ + z));
  };
  const shell = kit.paint("#1a1d22", 0.3), face = kit.paint("#262b33", 0.72);

  // Open underneath, round the resin its pins stand in, with a groove where the mouldings meet.
  add(lathe([
    [radius - 0.75, 0.7], [radius - 0.75, 0], [radius - 0.25, 0], [radius - 0.05, 0.25], [radius - 0.05, joint - 0.2], [radius - 0.22, joint - 0.08],
    [radius - 0.22, joint + 0.08], [radius, joint + 0.24], [radius, shoulder - 0.35], [radius - 0.1, shoulder - 0.1], [radius - 0.32, shoulder], [TOP.radius - 0.1, shoulder],
  ], {segments: 56, crease: 55}), shell);
  add(drum(radius - 0.7, 0.3, {chamfer: 0}), kit.paint("#15171a", 0.6), 0, 0.5, 0);
  // The raised face, down into the sound hole.
  add(lathe([
    [TOP.radius, shoulder - 0.05], [TOP.radius, height - 0.2], [TOP.radius - 0.2, height], [HOLE.radius + 0.18, height], [HOLE.radius, height - 0.18],
    [HOLE.radius, height - HOLE.depth], [0, height - HOLE.depth],
  ], {segments: 48, crease: 50}), face);
  add(drum(HOLE.radius, 0.1, {chamfer: 0}), kit.paint("#08090a", 0.9), 0, height - HOLE.depth, 0);

  // The + in its moulded ring, where the 2D artwork has it.
  const [arm, half] = [0.75, 0.16];
  const plus = outline([arm, half], [half, half], [half, arm], [-half, arm], [-half, half], [-arm, half], [-arm, -half], [-half, -half], [-half, -arm], [half, -arm], [half, -half], [arm, -half]);
  add(prism(plus, 0.07, {chamfer: 0.02, base: 0}), kit.paint("#e8edf3", 0.6), -2.55, height, -2.75);
  add(pipe(1.2, 1.05, 0.08, {chamfer: 0.03, segments: 24}), face, -2.55, height - 0.01, -2.75);

  definition.pinOffsets.forEach(({dx, dy}, i) => {
    const contact = centerX + (i === 0 ? -3.25 : 3.25), z = dy * PITCH;
    group.add(kit.lead([new Vector3(dx * PITCH, LEAD_TIP_Y, z), new Vector3(dx * PITCH, 0.2, z), new Vector3(contact, bottom + 0.35, centerZ), new Vector3(contact, bottom + 0.8, centerZ)]));
  });
  return group;
}
