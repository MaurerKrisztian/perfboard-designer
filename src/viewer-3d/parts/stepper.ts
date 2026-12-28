import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {fitFont, ink, PITCH, SceneKit} from "../scene-kit";
import {arc, circle, drape, drum, lathe, outline, Outline, prism, rectangle, rounded} from "../shapes";
import {cableWire} from "./hardware";
import {addTopLabel} from "./part-geometry";

// The cable's wires, in its pins' order.
const WIRE_COLORS = ["#2f6fdb", "#f28bb0", "#f2c623", "#f08a24", "#d63a32"];

// mm over the board: the can's foot, its rim, the mounting plate's top, and the shaft's end.
const LEVEL = {foot: 0.5, rim: 19.2, plate: 20.1, end: 30.5};
const CAN = 14;
const EAR = {x: 17.5, radius: 3.5, hole: 2.1};
// The shaft, 8 mm off the can's middle: round, then with two flats. `flat` is each one's distance from its middle.
const SHAFT = {z: -8, radius: 2.5, flat: 1.5, round: 24};
// The cover down the can's side: its half width, where its face is, and the slot near its top the cable comes out of.
const COVER = {half: 7.3, face: CAN + 3.5, foot: 2.6, slot: 16.2, lintel: 18.4, slotHalf: 3.7, wall: 1.2};
// Where the can's edge is folded in over the plate, in degrees round it from +x: not at the ears or the cover.
const CRIMPS = [[17, 33], [39, 56], [124, 141], [147, 163], [197, 215], [221, 243], [251, 289], [297, 319], [325, 343]];

const angleAt = (across: number, radius: number) => Math.asin(across / radius) * 180 / Math.PI;

// The mounting plate: a disc with an ear and a screw hole either side, and a tongue over the cover.
function plateOutline(): Outline {
  const radius = CAN - 0.01, ear = angleAt(EAR.radius, radius), tongue = angleAt(COVER.half - 0.2, radius);
  const front = COVER.face - COVER.wall - 0.1;
  return [
    ...arc(EAR.x, 0, EAR.radius, -90, 90, 16), ...arc(0, 0, radius, ear, 90 - tongue, 10), ...outline([6, 14], [6, front], [-6, front], [-6, 14]),
    ...arc(0, 0, radius, 90 + tongue, 180 - ear, 10), ...arc(-EAR.x, 0, EAR.radius, 90, 270, 16), ...arc(0, 0, radius, 180 + ear, 360 - ear, 36),
  ];
}

// The blue cover, its foot and wings hugging the can, the cable's slot near its top, and what's behind it.
function cover(kit: SceneKit): Group {
  const group = new Group();
  const blue = kit.paint("#2a6fd6", 0.38);
  const {half, face, foot, slot, lintel, slotHalf, wall} = COVER;
  const add = (points: Outline, from: number, to: number, chamfer = 0, base = 0) =>
    group.add(kit.solid(prism(points, to - from, {chamfer, base}), blue, 0, from, 0));
  const round = (sign: number) => arc(sign * (half - 0.8), face - 0.8, 0.8, sign > 0 ? 0 : 90, sign > 0 ? 90 : 180, 4);
  add([...outline([half, 9]), ...round(1), ...round(-1), ...outline([-half, 9])], foot, slot, 0, 0.3);
  add(rectangle((half + 1.4) * 2, 4, 0.4, {z: 10.8}), foot, slot - 1, 0.25);
  // Either side of the slot, then right across over it.
  add([...outline([half - wall, 9], [half, 9]), ...round(1), ...outline([slotHalf, face], [slotHalf, face - wall], [half - wall, face - wall])], slot, lintel);
  add([...outline([-half, 9], [wall - half, 9], [wall - half, face - wall], [-slotHalf, face - wall], [-slotHalf, face]), ...round(-1)], slot, lintel);
  add([...outline([half - wall, 9], [half, 9]), ...round(1), ...round(-1), ...outline([-half, 9], [wall - half, 9], [wall - half, face - wall], [half - wall, face - wall])], lintel, LEVEL.plate + 0.2, 0.25);
  return group;
}

const canPrint = (kit: SceneKit) => kit.printed("stepper-print", 520, 360, (ctx, w, h) => {
  ctx.fillStyle = ink("#9a8148");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ["STEP MOTOR", "28BYJ-48", "5V DC"].forEach((line, i) => {
    fitFont(ctx, line, w * 0.96, h * 0.25, "500");
    ctx.fillText(line, w / 2, h * (0.19 + i * 0.31));
  });
}, {transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4});

// The 28BYJ-48 standing on its can, as the 2D artwork has it from above: the can crimped over its
// mounting plate, the plate's two ears, the shaft up through a boss off its middle, and the blue cover
// down its side that the cable comes out of, its five wires fanning out to the pins and ending tinned.
export function buildStepper(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  // The blue cover's outer face 1.4 holes short of the pins.
  const middle = new Vector3((pins[0].x + pins[pins.length - 1].x) / 2, 0, pins[0].z - 1.4 * PITCH - COVER.face);
  const body = new Group();
  body.position.copy(middle);
  group.add(body);
  const add = (...solid: Parameters<SceneKit["solid"]>) => body.add(kit.solid(...solid));
  const zinc = kit.metal("steel", 0.34), dark = kit.paint("#17191c", 0.7), brass = kit.metal("brass");
  const {foot, rim, plate, end} = LEVEL;

  // The can, its bottom pressed in.
  add(lathe([[0, foot], ...rounded([CAN - 1.4, foot], [CAN - 0.2, foot + 1.1], false, 6), [CAN - 0.2, foot + 1.3], [CAN, foot + 1.5], [CAN, rim]], {segments: 72, crease: 50}), zinc);
  const holes = [-1, 1].flatMap(side => [
    circle(EAR.hole, 24).map(p => p.clone().setX(p.x + side * EAR.x)),
    rectangle(0.7, 1.7, 0, {x: side * 12.4}),
  ]);
  add(prism(plateOutline(), plate - rim, {chamfer: 0.12, base: 0, holes}), zinc, 0, rim, 0);
  add(drum(CAN - 0.05, 0.2, {chamfer: 0}), dark, 0, rim - 0.25, 0);
  for (const [from, to] of CRIMPS) {
    const steps = Math.ceil((to - from) / 5);
    add(prism([...arc(0, 0, CAN + 0.06, from, to, steps), ...arc(0, 0, CAN - 0.95, to, from, steps)], plate - rim + 0.6, {chamfer: 0.22, base: 0.05}), zinc, 0, rim - 0.3, 0);
  }
  // The ends of the gears' axles, riveted over.
  for (const [x, z] of [[3.4, -3.6], [4.6, 1], [-1.7, 0.6], [0.9, 4.1]]) add(lathe([[0.42, 0], [0.36, 0.14], [0, 0.2]], {segments: 12, crease: 80}), zinc, x, plate, z);

  // The boss, the gear's white hub inside it, and the shaft.
  const {z, radius, flat, round} = SHAFT;
  add(lathe([[5.1, 0], [4.7, 0.2], [4.5, 0.5], [4.5, 1.1], [4.2, 1.35], [3.6, 1.35], [3.4, 1.2], [3.4, 0]], {segments: 40, crease: 60}), zinc, 0, plate, z);
  add(drum(3.45, 0.9, {chamfer: 0}), kit.paint("#e4e6e6", 0.5), 0, plate, z);
  add(drum(radius, round - plate, {chamfer: 0.1}), brass, 0, plate, z);
  const side = Math.acos(flat / radius) * 180 / Math.PI;
  const flats = [...arc(0, 0, radius, side, 180 - side, 10), ...arc(0, 0, radius, 180 + side, 360 - side, 10)];
  add(prism(flats, end - round, {chamfer: 0.35, base: 0, holes: [circle(0.5, 14)]}), brass, 0, round, z);
  add(lathe([[0.5, 0.5], [0, 0]], {segments: 14}), brass, 0, end - 0.5, z);

  body.add(cover(kit));
  body.add(kit.box((COVER.half - COVER.wall) * 2, 3.2, 0.4, dark, new Vector3(0, COVER.slot + 1.2, COVER.face - COVER.wall - 1)));
  addTopLabel(body, "28BYJ-48", 11.6, 2.8, new Vector3(0, plate + 0.02, 8.9), "#59626d");
  const print = kit.solid(drape(13, 9, x => Math.sqrt((CAN + 0.03) ** 2 - x * x), 12, 1), canPrint(kit), 0, 10.4, 0);
  print.rotation.y = Math.PI;
  body.add(print);

  // The cable: five wires side by side out of the slot.
  pins.forEach((pin, i) => {
    const from = new Vector3((i - (pins.length - 1) / 2) * 1.25, COVER.slot + 0.75, COVER.face - 1.8).add(middle);
    group.add(...cableWire(kit, from, new Vector3(0, 1, pin.z - from.z + 0.3), pin, 9, 0.55, WIRE_COLORS[i] ?? "#6b7280"));
  });
  return group;
}
