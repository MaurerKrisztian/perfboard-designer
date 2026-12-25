import {Group, Material} from "three";
import {PinOffset} from "../../parts/advanced-component-definitions";
import {FEMALE_HEADER_HEIGHT, PITCH, SceneKit} from "../scene-kit";
import {block, Outline, prism, rectangle} from "../shapes";
import {headerOutline, headerPin, pinBlocks, PinSpot} from "./header-pins";

// A header of sockets: a tall black strip with a square way in over each contact, a little wider at its
// mouth to guide the pin.

const MOUTH = 1.5, MOUTH_DEPTH = 0.35;
const WELL = 1.05, WELL_DEPTH = 2.6;

/** The two springs of a socket's contact, seen down its well, from `top` down. */
export function socketContacts(kit: SceneKit, {x, z}: PinSpot, top: number, metal: Material, turn = 0): Group {
  const group = new Group();
  for (const side of [-1, 1]) {
    const leaf = kit.solid(block(0.09, WELL_DEPTH - 0.7, 0.8, 0), metal, side * 0.36, -(WELL_DEPTH - 0.7) / 2, 0);
    // Closing in on the pin on their way down.
    leaf.rotation.z = -side * 0.12;
    group.add(leaf);
  }
  group.position.set(x, top, z);
  group.rotation.y = turn;
  return group;
}

/** Square wells through a body's top, one at each spot, centred on [`x`, `z`]. */
export const wells = (spots: readonly PinSpot[], size: number, {x, z}: PinSpot): Outline[] =>
  spots.map(spot => rectangle(size, size, 0, {x: spot.x - x, z: spot.z - z}));

export function buildFemaleHeader(kit: SceneKit, offsets: PinOffset[], height = FEMALE_HEADER_HEIGHT, withPins = true): Group {
  const group = new Group();
  const plastic = kit.blackPlasticMaterial, contact = kit.metal("brass", 0.3);
  const spots = offsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  for (const header of pinBlocks(spots)) {
    const {x, z, cols, rows} = header;
    const outline = headerOutline(cols, rows, 0.1, 0.12);
    const own = Array.from({length: cols * rows}, (_, i) => ({
      x: x + (i % cols - (cols - 1) / 2) * PITCH, z: z + (Math.floor(i / cols) - (rows - 1) / 2) * PITCH,
    }));
    group.add(kit.solid(prism(outline, height - WELL_DEPTH, {chamfer: 0, base: 0.12}), plastic, x, 0, z));
    group.add(kit.solid(prism(outline, WELL_DEPTH - MOUTH_DEPTH, {chamfer: 0, holes: wells(own, WELL, header)}), plastic, x, height - WELL_DEPTH, z));
    group.add(kit.solid(prism(outline, MOUTH_DEPTH, {chamfer: 0.12, base: 0, holes: wells(own, MOUTH, header)}), plastic, x, height - MOUTH_DEPTH, z));
    for (const spot of own) group.add(socketContacts(kit, spot, height - MOUTH_DEPTH - 0.1, contact));
  }
  if (withPins) for (const spot of spots) group.add(headerPin(kit, spot, 0.3));
  return group;
}
