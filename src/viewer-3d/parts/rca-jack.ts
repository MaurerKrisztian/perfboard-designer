import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {alongX, tray, turnedX} from "../moulding";
import {PITCH, SceneKit} from "../scene-kit";
import {rectangle, strip} from "../shapes";
import {bodyBounds, pin} from "./part-geometry";

const HOUSING = 10, HEIGHT = 13, BOTTOM = 0.4, BEZEL = 1.6;
const AXIS = BOTTOM + 6.5, BARREL = 4.15;
const ACROSS = new Vector3(0, 0, 1);

// An RCA jack opening toward +x: a square coloured housing behind a plated barrel, with its centre contact
// down the insulator inside it.
export function buildRcaJack(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {left, right, depth, centerZ: z} = bodyBounds(definition);
  const plastic = kit.paint(definition.bodyColor ?? "#1c1f23", 0.42), nickel = kit.metal("nickel"), tin = kit.metal("tin");
  const face = left + HOUSING, top = BOTTOM + HEIGHT;
  const [tip, sleeve] = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));

  // Moulded top down, a little smaller than the bezel in front of it, with a slot behind for the tip's leg,
  // and closed below by a plate.
  const half = depth / 2 - 0.3;
  const shell = tray({left, right: face - BEZEL + 0.2, front: half, back: -half}, HEIGHT - 0.3, 1.2, 0.8, {gaps: [{side: "left", from: -1.6, to: 1.6, top: 5}], radius: 0.5, edge: 0.25});
  group.add(kit.solid(shell.rotateX(Math.PI), plastic, 0, top - 0.3, z));
  group.add(kit.box(face - BEZEL - left - 1, 0.6, half * 2 - 1.7, plastic, new Vector3((left + face - BEZEL + 1) / 2, BOTTOM + 0.5, z)));
  group.add(kit.solid(alongX(rectangle(HEIGHT, depth, 0.7, {x: -HEIGHT / 2}), BEZEL, {chamfer: 0.3, base: 0.2}), plastic, face - BEZEL, BOTTOM, z));

  const length = right - face, wall = 0.45;
  group.add(kit.solid(turnedX([
    [BARREL + 0.6, -0.1], [BARREL + 0.6, 0.7], [BARREL + 0.4, 0.9], [BARREL, 0.9], [BARREL, length - 0.35], [BARREL - 0.2, length], [BARREL - wall + 0.1, length], [BARREL - wall, length - 0.1], [BARREL - wall, 0],
  ], 40), nickel, face, AXIS, z));
  const hole = 1.7, sunk = 0.7;
  group.add(kit.solid(turnedX([[BARREL - wall, 0], [BARREL - wall, 0.01], [hole + 0.25, 0.01], [hole, -0.24], [hole, -8], [0, -8]], 32), plastic, right - sunk, AXIS, z));
  group.add(kit.solid(turnedX([[1.62, -7], [1.62, -0.5], [1.5, -0.4], [1.35, -0.4], [1.25, -0.5], [1.25, -7]], 24), tin, right - sunk, AXIS, z));

  group.add(kit.solid(strip([[new Vector3(tip.x, 8, z), 2.4], [new Vector3(tip.x, 1.7, z), 2.4], [new Vector3(tip.x, 1, z), 0.81], [new Vector3(tip.x, 0.4, z), 0.81]], 0.3, ACROSS), tin));
  for (const {x, z: at} of [tip, sleeve]) group.add(pin(kit, x, at, 0.5, 0.3, 0.81));
  return group;
}
