import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {alongX, cut, lining, section} from "../moulding";
import {PITCH, SceneKit} from "../scene-kit";
import {circle, outline, prism, rectangle, roundCorners, strip} from "../shapes";
import {screwHead} from "./hardware";
import {addLeads, bodyBounds} from "./part-geometry";

// A terminal block, a pole at a time: moulded with a step in its front, a screw down a well in its top
// and, behind an opening in its front, the metal cage the screw closes on a wire.

interface Block {
  pole: number;
  height: number;
  // The wire opening, width and height, round `entry`: SCREW_ENTRY and FINE_SCREW_ENTRY in wire-stack.ts,
  // where the wires are drawn going in.
  opening: [number, number];
  entry: number;
  well: number;
  screw: number;
  // The front from the top down to its ledge, back from the front edge.
  step: [z: number, y: number][];
  // How far its edges are broken, which is what shows where one pole ends and the next begins.
  edge: number;
}

const WIDE: Block = {
  pole: 5.08, height: 8.8, opening: [4.1, 4.1], entry: 3.6, well: 1.95, screw: 1.72,
  step: [[-2.35, 8.8], [-0.95, 6.35], [0, 6.15]], edge: 0.22,
};
const FINE: Block = {
  pole: 2.54, height: 7.1, opening: [2.02, 2.9], entry: 2.9, well: 1, screw: 0.88,
  step: [[-1.75, 7.1], [-0.7, 4.95], [0, 4.8]], edge: 0.13,
};
// How high the block stands on its feet.
const FOOT = 0.35;

export function buildScrewTerminal(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {front, back, left} = bodyBounds(definition);
  const [first, second] = definition.pinOffsets;
  const block = Math.abs(second.dx - first.dx) === 1 ? FINE : WIDE;
  const {pole, height, opening: [wide, tall], entry, well, screw, edge} = block;
  const plastic = kit.paint("#17935c", 0.45);

  const step = block.step.map(([z, y]) => [front + z, y] as const);
  const screwZ = back + (step[0][0] - back) * 0.52, sunk = height - edge * 3.5 - screw * 0.75;
  const profile = section([back, 0], [back, height], ...step, [front, 0], [front - 1.1, 0], [front - 1.1, FOOT], [back + 1.1, FOOT], [back + 1.1, 0]);
  const onTop = (radius: number, y: number) => circle(radius, 28).map(p => new Vector3(pole / 2 + p.x, y, screwZ + p.y));
  const inFront = (width: number, high: number, z: number) => rectangle(width, high).map(p => new Vector3(pole / 2 + p.x, entry + p.y, z));
  const bevel = edge * 2, clear: [number, number] = [wide - bevel * 1.2, tall - bevel * 1.4];
  let body = alongX(roundCorners(profile, edge * 0.6, 1), pole, {chamfer: edge});
  body = cut(body, [onTop(well + edge * 0.6, height), onTop(well, height - edge * 0.6), onTop(well, sunk)], {floor: true});
  body = cut(body, [inFront(wide, tall, front), inFront(...clear, front - bevel), inFront(...clear, front - bevel * 1.6)]);

  // Dovetails on one end, and what they'd slide into on the other: blocks lock together side by side.
  const rib = edge * 1.6, low = FOOT + 0.3, high = entry + tall * 0.42;
  const ribs = [back + (front - back) * 0.24, back + (front - back) * 0.7];
  let last = body;
  for (const z of ribs) {
    const dovetail = prism(outline([0.1, edge * 2], [-rib, edge * 2.8], [-rib, -edge * 2.8], [0.1, -edge * 2]), high - low - 0.1, {chamfer: 0.06});
    group.add(kit.solid(dovetail, plastic, left, low, z));
    const slot = (x: number) => rectangle(edge * 6.4, high - low).map(p => new Vector3(x, (low + high) / 2 + p.y, z + p.x));
    last = cut(last, [slot(pole), slot(pole - rib)], {floor: true});
  }

  definition.pinOffsets.forEach(({dx}, i, {length}) => {
    const x = dx * PITCH;
    group.add(kit.solid(i === length - 1 ? last : body, plastic, x - pole / 2));
    const head = screwHead(kit, screw, screw * 0.75, kit.metal("tin"), {turn: -0.75 - i * 0.4});
    head.position.set(x, sunk, screwZ);
    group.add(head);
    const cage = wireCage(kit, clear, edge * 1.5);
    cage.position.set(x, entry, front - bevel * 1.6);
    group.add(cage);
  });
  // Each pin runs up to the cage it's part of.
  addLeads(group, kit, definition.pinOffsets, entry - clear[1] / 2, 0.8, 0.7);
  return group;
}

// The cage behind an opening `width` by `height`, its near end at the origin and looking to +z: a frame of
// `metal` mm sheet, dark inside, with the plate the screw presses on the wire.
function wireCage(kit: SceneKit, [width, height]: [number, number], metal: number): Group {
  const group = new Group();
  const nickel = kit.metal("nickel"), thick = 0.6;
  const [wide, tall] = [width - metal * 2, height - metal * 2];
  const frame = prism(rectangle(width + metal, height + metal), thick, {chamfer: 0, holes: [rectangle(wide, tall)]}).rotateX(Math.PI / 2);
  group.add(kit.solid(frame, nickel, 0, 0, -thick));
  const inside = lining([-thick, -4.8].map(z => rectangle(wide, tall).map(p => new Vector3(p.x, p.y, z))));
  group.add(kit.solid(inside, kit.paint("#0d2a20", 0.8)));
  const plate = strip([[new Vector3(0, 0.3, 0), wide * 0.8], [new Vector3(0, 0, -0.7), wide * 0.8], [new Vector3(0, 0, -3), wide * 0.8]], 0.3, new Vector3(1, 0, 0));
  group.add(kit.solid(plate, nickel, 0, tall / 2 - metal * 0.8, -thick - 0.1));
  return group;
}
