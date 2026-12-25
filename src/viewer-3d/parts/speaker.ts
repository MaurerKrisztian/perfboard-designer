import {BufferGeometry, Float32BufferAttribute, Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {arc, drum, lathe, outline, pipe, prism, rectangle, strip, weighNormals} from "../shapes";
import {bodyBounds, pin} from "./part-geometry";

const MAGNET_BOTTOM = 1.2;
// The frame's face over the magnet's back, and everything below, in radii: the drawings of small speakers
// scale. Heights are down from the frame's face.
const DEPTH = 0.8;
const WINDOWS = 6;
// The outside of the frame's arms, from its shelf up to its rim: out from the middle, and down.
const ARM = {low: [0.676, -0.43], high: [0.847, -0.225]} as const;
const CONE = {rim: 0.835, throat: 0.27, depth: 0.33, cap: 0.32};
const RIBS = 8;

type Points = [number, number][];

// How far down the cone is at a radius: steeper toward its middle, with two ripples pressed round it.
function coneAt(r: number): number {
  const t = (r - CONE.throat) / (CONE.rim - CONE.throat);
  const ripple = Math.max(0, 1 - Math.abs(r - 0.625) / 0.03) + Math.max(0, 1 - Math.abs(r - 0.73) / 0.02) * 0.6;
  return -0.015 - CONE.depth * (1 - t) ** 1.25 + ripple * 0.012;
}

// The cone's front, out from its throat, with ribs pressed in it that fade out at both ends.
function coneFront(radius: number): BufferGeometry {
  const rings = [CONE.throat, 0.33, 0.38, 0.43, 0.5, 0.57, 0.595, 0.61, 0.625, 0.64, 0.655, 0.68, 0.71, 0.72, 0.73, 0.74, 0.75, 0.79, CONE.rim];
  // Degrees from a rib's ridge, and how much of its height it has there.
  const across = [[-22.5, 0], [-11, 0], [-4.5, 0], [-2, 0.75], [0, 1], [2, 0.75], [4.5, 0], [11, 0]];
  const round = across.length * RIBS;
  const positions: number[] = [], corners: number[] = [];
  rings.forEach((r, ring) => {
    const height = 0.016 * Math.max(0, Math.min(1, (r - 0.33) / 0.1, (0.79 - r) / 0.08));
    for (let i = 0; i < round; i++) {
      const [turn, share] = across[i % across.length];
      const angle = ((Math.floor(i / across.length) + 0.5) * 360 / RIBS + turn) * Math.PI / 180;
      positions.push(Math.sin(angle) * r * radius, (coneAt(r) + height * share) * radius, Math.cos(angle) * r * radius);
      if (ring === 0) continue;
      const [here, next] = [ring * round + i, ring * round + (i + 1) % round];
      corners.push(here - round, here, next - round, here, next, next - round);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(corners);
  geometry.computeVertexNormals();
  return geometry;
}

// One of the frame's arms, toward +z: a piece of a ring, drawn in to a cone as the rest of the pressing is.
function frameArm(radius: number): BufferGeometry {
  const [out, top] = ARM.high, tall = top - ARM.low[1];
  const plan = [...arc(0, 0, out * radius, 80, 100, 6), ...arc(0, 0, (out - 0.032) * radius, 100, 80, 6)];
  const geometry = prism(plan, tall * radius, {chamfer: 0});
  const at = geometry.getAttribute("position");
  for (let i = 0; i < at.count; i++) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
    const share = 1 - (out - ARM.low[0]) * (tall * radius - y) / tall / Math.hypot(x, z);
    at.setXYZ(i, x * share, y, z * share);
  }
  return weighNormals(geometry);
}

// The pressed steel frame: a rim turned over at its edge, a shelf that sits on the magnet, and the arms
// between them, open windows either side of each.
function frame(kit: SceneKit, scale: (points: Points) => Points, radius: number): Group {
  const group = new Group();
  const steel = kit.metal("steel", 0.3);
  const rim: Points = [
    [0.835, -0.245], [0.888, -0.18], [0.91, -0.06], [0.93, -0.045], [0.975, -0.045], [0.985, -0.06], [0.995, -0.06], [1, -0.05], [1, -0.012], [0.988, 0], [0.905, 0],
    [0.885, -0.012], [0.86, -0.17], [0.81, -0.225], [0.835, -0.245],
  ];
  const shelf: Points = [[0.38, -0.5], [0.6, -0.5], [0.635, -0.48], [0.68, -0.43], [0.655, -0.41], [0.615, -0.455], [0.59, -0.472], [0.38, -0.472], [0.38, -0.5]];
  for (const ring of [rim, shelf]) group.add(kit.solid(lathe(scale(ring), {segments: 56, crease: 40}), steel));
  const armShape = frameArm(radius);
  for (let i = 0; i < WINDOWS; i++) {
    const arm = kit.solid(armShape, steel, 0, ARM.low[1] * radius, 0);
    const turn = i / WINDOWS * Math.PI * 2;
    arm.rotation.y = turn;
    // The shelf is riveted to the magnet's top plate, a rivet in every other window.
    const rivet = kit.solid(lathe([[0.032 * radius, 0], [0.028 * radius, 0.016 * radius], [0, 0.024 * radius]], {segments: 14, crease: 80}), steel);
    const at = turn + Math.PI / WINDOWS;
    rivet.position.set(Math.sin(at) * 0.55 * radius, -0.472 * radius, Math.cos(at) * 0.55 * radius);
    group.add(arm, ...(i % 2 ? [rivet] : []));
  }
  return group;
}

// The cone and what moves with it: ribs pressed in it, its rolled edge, the dust cap, and the cloth
// spider behind it that shows through the frame's windows.
function diaphragm(kit: SceneKit, scale: (points: Points) => Points, radius: number): Group {
  const group = new Group();
  const paper = kit.paint("#2a2d31", 0.85), rubber = kit.paint("#3a3d42", 0.6), cloth = kit.paint("#a8692c", 0.8);
  const back = [CONE.throat, 0.4, 0.55, 0.7, CONE.rim].map((r): [number, number] => [r, coneAt(r) - 0.02]);
  group.add(kit.solid(coneFront(radius), paper));
  group.add(kit.solid(lathe(scale([[0.2, -0.5], [0.2, -0.36], ...back, [0.93, -0.02]]), {segments: 48, crease: 60}), paper));
  // The rolled edge, glued down to the frame round its outside.
  const roll = Array.from({length: 9}, (_, i): [number, number] => {
    const angle = i / 8 * Math.PI;
    return [0.87 + Math.cos(angle) * 0.036, 0.003 + Math.sin(angle) * 0.036];
  });
  group.add(kit.solid(lathe(scale([[0.93, 0], [0.925, 0.012], [0.906, 0.012], ...roll, [0.82, -0.012]]), {segments: 56, crease: 50}), rubber));
  // The dust cap, flared out where it's glued on, flat for a moment at its top so it shines as one curve.
  const foot = coneAt(CONE.cap);
  const dome = Array.from({length: 9}, (_, i): [number, number] => {
    const angle = i / 8 * 88 * Math.PI / 180;
    return [Math.cos(angle) * (CONE.cap - 0.03), foot + 0.025 + Math.sin(angle) * 0.095];
  });
  group.add(kit.solid(lathe(scale([[CONE.cap + 0.01, foot - 0.005], [CONE.cap - 0.02, foot + 0.012], ...dome, [0, foot + 0.12]]), {segments: 48, crease: 50}), kit.paint("#1b1c1f", 0.38)));
  // The spider's folds, its two faces.
  const folds = Array.from({length: 11}, (_, i): [number, number] => [0.2 + i * 0.043, -0.375 + (i % 2 ? 0.016 : -0.016)]);
  for (const face of [[...folds].reverse(), folds.map(([r, y]): [number, number] => [r, y - 0.012])]) {
    const shape = lathe(scale(face), {segments: 40, crease: 20});
    shape.userData.outline = false;
    group.add(kit.solid(shape, cloth));
  }
  return group;
}

// A small speaker face up on wire legs: a magnet, a pressed steel frame, a paper cone, and a tag strip
// at the back whose two solder tags stand on its legs.
export function buildSpeaker(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, centerX, centerZ} = bodyBounds(definition);
  const radius = width / 2, face = MAGNET_BOTTOM + radius * DEPTH;
  const scale = (points: Points) => points.map(([r, y]): [number, number] => [r * radius, y * radius]);
  const works = new Group();
  works.position.set(centerX, face, centerZ);
  works.add(frame(kit, scale, radius), diaphragm(kit, scale, radius));
  group.add(works);

  // The magnet: a ferrite ring between two steel plates.
  const steel = kit.metal("steel", 0.3);
  const layers = [[0.47, 0.06], [0.5, 0.19], [0.46, 0.051]];
  let y = MAGNET_BOTTOM;
  layers.forEach(([r, height], i) => {
    group.add(kit.solid(drum(r * radius, height * radius, {chamfer: 0.25, segments: 48}), i === 1 ? kit.paint("#2f3237", 0.6) : steel, centerX, y, centerZ));
    y += height * radius;
  });

  // The tag strip, on edge against the back of the frame under its rim, on a tab riveted to the arm there.
  const [plus, minus] = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const [middle, span] = [(plus.x + minus.x) / 2, Math.abs(minus.x - plus.x)];
  const top = face - radius * 0.2, tall = 4.2, tagZ = plus.z;
  const board = kit.solid(prism(rectangle(span + 7, tall, 0.5), 0.8, {chamfer: 0.08}), kit.paint("#7d4a22", 0.55), middle, top - tall / 2, tagZ + 1);
  board.rotation.x = -Math.PI / 2;
  group.add(board);
  const onArm = (y: number) => {
    const [[low, down], [high, up]] = [ARM.low, ARM.high];
    return new Vector3(middle, y, centerZ - (low + (high - low) * ((y - face) / radius - down) / (up - down)) * radius - 0.2);
  };
  const tab = [new Vector3(middle, top - 1.4, tagZ + 0.8), onArm(top - 1.4), onArm(top - 3.2)];
  group.add(kit.solid(strip(tab.map(at => [at, 3] as const), 0.4, new Vector3(1, 0, 0)), steel));
  const brass = kit.metal("brass"), print = kit.paint("#f0ead8", 0.6);
  for (const {x, z} of [plus, minus]) {
    // The tag, riveted through the strip, and the leg it narrows to.
    const tag = kit.solid(prism(outline([-1.1, 1.5], [-1.1, -0.6], [-0.4, -1.8], [0.4, -1.8], [1.1, -0.6], [1.1, 1.5]), 0.3, {chamfer: 0.05}), brass, x, top - 1.9, z + 0.2);
    tag.rotation.x = -Math.PI / 2;
    group.add(tag);
    const eyelet = kit.solid(pipe(0.7, 0.35, 0.2, {segments: 16}), brass, x, top - 1.5, z - 0.05);
    eyelet.rotation.x = -Math.PI / 2;
    group.add(eyelet, pin(kit, x, z, top - 3, 0.8, 0.3));
    // Its sign, on the strip beside it.
    for (const upright of x === plus.x ? [false, true] : [false]) {
      group.add(kit.box(upright ? 0.28 : 1.3, upright ? 1.3 : 0.28, 0.06, print, new Vector3(x + (x < middle ? -2.2 : 2.2), top - tall / 2, z + 0.19)));
    }
  }
  return group;
}
