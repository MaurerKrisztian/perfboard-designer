import {BackSide, BufferGeometry, Group, Mesh, MeshPhysicalMaterial, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {plate, turnedX} from "../moulding";
import {PITCH, SceneKit, textPlane} from "../scene-kit";
import {strip} from "../shapes";
import {bodyBounds, pin} from "./part-geometry";

const BOTTOM = 0.4, BASE = 3.6, AXIS = 7;
// A 5 × 20 mm fuse: its glass, and the caps on its ends.
const FUSE = 20, GLASS = 2.35, CAP = 2.6, CAP_LENGTH = 5.2;
const ALONG = new Vector3(1, 0, 0), ACROSS = new Vector3(0, 0, 1);

// An open holder for a 5 × 20 mm glass fuse: a moulded base with a wall at each end, and two clips of
// folded spring metal gripping the fuse by its caps.
export function buildFuseHolder(kit: SceneKit, definition: AdvancedComponentDefinition, value?: string): Group {
  const group = new Group();
  const {left, right, front, width, depth, centerX, centerZ: z} = bodyBounds(definition);
  const spring = kit.metal("tin");
  // The base from the front: its end walls, and its floor lower between the clips.
  const wall = Math.min(1.2, right - centerX - FUSE / 2 - 0.7), top = AXIS + CAP + 0.2, step = 4.4, floor = BASE - 0.7;
  const base = plate([
    [left, BOTTOM], [left, top], [left + wall, top], [left + wall, BASE], [centerX - step, BASE], [centerX - step, floor],
    [centerX + step, floor], [centerX + step, BASE], [right - wall, BASE], [right - wall, top], [right, top], [right, BOTTOM],
  ], depth, 0.2);
  group.add(kit.solid(base, kit.blackPlasticMaterial, 0, 0, z - depth / 2));

  group.add(glass(turnedX([[GLASS, 1], [GLASS, FUSE - 1]], 32).translate(centerX - FUSE / 2, AXIS, z)));
  const at = (x: number, y: number, off = 0) => new Vector3(x, y, z + off);
  group.add(kit.bentWire([at(centerX - 8, AXIS + 0.4), at(centerX, AXIS - 0.4, 0.2), at(centerX + 8, AXIS + 0.3)], 0.09, spring, 12));
  for (const side of [-1, 1]) {
    // A cap, closed at its end, seen into through the glass.
    const cap = kit.solid(turnedX([
      [0, 0], [CAP - 0.5, 0], [CAP - 0.1, 0.15], [CAP, 0.5], [CAP, CAP_LENGTH - 0.2], [CAP - 0.1, CAP_LENGTH], [GLASS, CAP_LENGTH], [GLASS, 1], [0, 1],
    ], 32), kit.metal("nickel"), centerX + side * FUSE / 2, AXIS, z);
    cap.rotation.y = side > 0 ? Math.PI : 0;
    group.add(cap);
    const middle = centerX + side * (FUSE - CAP_LENGTH) / 2, foot = BASE + 0.15;
    for (const face of [-1, 1]) {
      group.add(kit.solid(strip([
        [at(middle, foot), 4], [at(middle, foot, face * 1.6), 4], [at(middle, AXIS, face * 2.85), 4], [at(middle, AXIS + 2.5, face * 1.9), 4], [at(middle, AXIS + 3.3, face * 2.5), 4],
      ], 0.3, ALONG, 1), spring));
    }
    // Its end, bent up to keep the fuse from sliding out.
    const stop = centerX + side * (FUSE / 2 + 0.45);
    group.add(kit.solid(strip([[at(middle, foot), 2.8], [at(stop, foot), 2.8], [at(stop, AXIS + 0.5), 2.8]], 0.3, ACROSS), spring));
  }
  if (value) {
    const label = textPlane(value, width * 0.4, 1.6, "#e2e8f0");
    label.position.set(centerX, (BOTTOM + floor) / 2, front + 0.01);
    group.add(label);
  }
  for (const {dx, dy} of definition.pinOffsets) group.add(pin(kit, dx * PITCH, dy * PITCH, BOTTOM + 0.3, 0.8, 0.5));
  return group;
}

// Glass, easier to make out than a clear LED's epoxy: a little colour of its own on its far side, and the
// room reflected in its near one.
function glass(tube: BufferGeometry): Group {
  const look = {transparent: true, depthWrite: false};
  return new Group().add(
    new Mesh(tube, new MeshPhysicalMaterial({...look, color: "#b9d3dc", roughness: 0.3, opacity: 0.3, side: BackSide})),
    new Mesh(tube, new MeshPhysicalMaterial({...look, color: "#41545c", roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 5, opacity: 0.26})),
  );
}
