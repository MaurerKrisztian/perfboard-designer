import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {arc, circle, drum, lathe, loft, Outline, outline, prism, shrink, strip} from "../shapes";
import {cableWire} from "./hardware";

// mm: a 20.1 mm can with flats 15.1 mm apart, 25.1 mm long with its end cap.
const CAN = {radius: 10.05, flat: 7.55, corner: 1.6, length: 20.2, thick: 0.5};
const CAP = {radius: 9.7, flat: 7.25, length: 4.9};
const BOTTOM = 0.3;
const SHAFT = {radius: 1, length: 8};
// How far from the front the can's round-over reaches, and how far the works lie under its top.
const FRONT = 2.6, UNDER = 1.5;
// The window over a brush in the cap's top, from the can: where it starts and ends, and half its width.
const WINDOW = {from: 1.9, to: 3, half: 1.93, floor: 6.5};
// The notches in the cap's sides the can's tongues fold into.
const NOTCH = {radius: 1.15, z: 8.5};
const SEAM = 0.03;
const IVORY = "#e0d9c4";

// A round section with two sides cut flat, `flat` from its middle (at +x and -x), their corners rounded.
// `side` is what its round sides, at +z and -z, are made of between two angles.
function flatSided(radius: number, flat: number, corner: number, side = (from: number, to: number): Outline => arc(0, 0, radius, from, to, 18)): Outline {
  const x = flat - corner, z = Math.sqrt((radius - corner) ** 2 - x * x);
  const turn = Math.atan2(z, x) * 180 / Math.PI;
  return [
    ...arc(x, z, corner, 0, turn, 4), ...side(turn, 180 - turn).slice(1, -1), ...arc(-x, z, corner, 180 - turn, 180, 4),
    ...arc(-x, -z, corner, 180, 180 + turn, 4), ...side(180 + turn, 360 - turn).slice(1, -1), ...arc(x, -z, corner, 360 - turn, 360, 4),
  ];
}

// The can, its open end at y = 0 and its shaft's end up, one flat toward +x: louvres in that flat, the
// bearing's boss, and the shaft.
function can(kit: SceneKit): Group {
  const group = new Group();
  const add = (...solid: Parameters<SceneKit["solid"]>) => group.add(kit.solid(...solid));
  const zinc = kit.metal("steel", 0.32), dark = kit.paint("#1c1e22", 0.6), bright = kit.metal("nickel");
  const {radius, flat, corner, length, thick} = CAN;
  const section = flatSided(radius, flat, corner);
  const back = length - FRONT;
  add(loft(section, [[back, 0], [length - 1.7, 0], [length - 1.05, 0.13], [length - 0.5, 0.5], [length - 0.13, 1.05], [length, 1.7]], {openBottom: true}), zinc);
  // Behind that its top is a sheet of its own, with the works in the dark under it.
  const edge = section[0].y;
  add(loft([...section, ...outline([flat - UNDER, -edge], [flat - UNDER, edge])], [[0, 0], [back, 0]], {openTop: true}), zinc);
  group.add(kit.box(0.1, back, edge * 2, dark, new Vector3(flat - UNDER, back / 2, 0)), kit.box(UNDER, 0.2, edge * 2, dark, new Vector3(flat - UNDER / 2 - 0.1, back - 0.2, 0)));
  const louvre = outline([-6.4, 1.9], [-6.4, 3], [-8.2, 4.1], [-12.2, 4.1], [-12.2, 1.9]);
  const mirrored = louvre.map(p => p.clone().setY(-p.y));
  // Drawn lying down, along -x: stood up against the flat.
  const top = new Group();
  top.rotation.z = -Math.PI / 2;
  top.position.x = flat - thick;
  top.add(kit.solid(prism(outline([0, edge], [-back, edge], [-back, -edge], [0, -edge]), thick, {chamfer: 0, holes: [louvre, mirrored]}), zinc));
  for (const side of [1, -1]) {
    // Each louvre's flap, pressed in along its outer edge.
    const flap = kit.solid(prism(shrink(side > 0 ? louvre : mirrored, 0.02).map(p => p.clone().setY(p.y - side * 1.9)), 0.3, {chamfer: 0.05}), zinc, 0, thick - 0.31, side * 1.9);
    flap.rotation.x = side * 0.36;
    top.add(flap);
  }
  group.add(top);
  add(lathe([[3.2, 0], [3.075, 0.15], [3.075, 1.58], [2.95, 1.7], [2.45, 1.7], [2.35, 1.6], [2.35, 0.5]], {segments: 36, crease: 30}), zinc, 0, length, 0);
  add(drum(2.4, 0.4, {chamfer: 0}), dark, 0, length + 0.15, 0);
  const shaft = new Group();
  shaft.name = "Motor shaft";
  shaft.userData.movable = true;
  shaft.position.y = length;
  shaft.add(kit.solid(drum(SHAFT.radius, SHAFT.length, {chamfer: 0.2, base: 0, segments: 20}), bright));
  // A witness mark makes rotation visible even on the cylindrical shaft.
  shaft.add(kit.box(0.65, 5, 0.1, dark, new Vector3(0, 5, SHAFT.radius - 0.04)));
  group.add(shaft);
  return group;
}

// The end cap, hanging from y = 0: a window over a brush in its top, the can's tongues folded into its
// sides, and a boss round the shaft's other end.
function endCap(kit: SceneKit): Group {
  const group = new Group();
  const plastic = kit.paint(IVORY, 0.45), zinc = kit.metal("steel", 0.32);
  const {radius, flat, length} = CAP, {from, to, half, floor} = WINDOW;
  const add = (points: Outline, rings: [number, number][], options = {}) => group.add(kit.solid(loft(points, rings, options), plastic));
  const section = flatSided(radius, flat, CAN.corner);
  const mouth = Math.asin(NOTCH.radius / radius) * 180 / Math.PI;
  const notched = flatSided(radius, flat, CAN.corner, (start, end) => {
    const turn = start > 180 ? 180 : 0, z = turn ? -NOTCH.z : NOTCH.z;
    return [...arc(0, 0, radius, start, turn + 90 - mouth, 9), ...arc(0, z, NOTCH.radius, turn + 360, turn + 180, 12), ...arc(0, 0, radius, turn + 90 + mouth, end, 9)];
  });
  // Its three slices, each ending a little way inside the next.
  add(notched, [[-length, 1], [0.1 - length, 0.6], [0.35 - length, 0.25], [0.8 - length, 0], [-to, 0], [SEAM - to, SEAM]]);
  add([...section, ...outline([flat, -half], [floor, -half], [floor, half], [flat, half])], [[-to - SEAM, SEAM], [-to, 0], [-from, 0], [SEAM - from, SEAM]]);
  add(section, [[-from - SEAM, SEAM], [-from, 0], [-1.1, 0], [-1, 0.12], [-0.9, 0], [0.05, 0]]);
  group.add(kit.box(0.1, to - from, half * 2, kit.paint("#1c1e22", 0.6), new Vector3(floor + 0.05, -(from + to) / 2, 0)));
  for (const side of [-1, 1]) {
    const tongue = [[0.6, 9.9], [-to - 0.2, 9.9], [-to - 0.2, 8.1]].map(([y, z]) => [new Vector3(0, y, side * z), 1.9] as const);
    group.add(kit.solid(strip(tongue, 0.35, new Vector3(1, 0, 0), 0.35), zinc));
  }
  add(flatSided(3.5, 3, 0.5), [[-length - 1.2, 0.3], [-length - 1.1, 0.1], [-length - 0.9, 0], [-length + 0.1, 0]], {holes: [circle(1.3, 20)]});
  group.add(kit.solid(drum(SHAFT.radius, 1.2, {chamfer: 0.2, base: 0.2, segments: 20}), kit.metal("nickel"), 0, -length - 1, 0));
  return group;
}

// A "130" hobby motor lying on one of its flats, as the 2D artwork has it from above: the can with its
// bearing boss and shaft out of one end, the plastic end cap at the other, and its two solder tabs,
// each with a wire soldered on and down to its pin. It runs either way round, so its wires are alike.
export function buildDcMotor(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const centerZ = (pins[0].z + pins[pins.length - 1].z) / 2;
  const axisY = BOTTOM + CAN.flat, capFace = pins[0].x - 0.9 * PITCH;
  const body = new Group();
  body.add(can(kit), endCap(kit));
  // Laid down, its shaft toward -x.
  body.rotation.z = Math.PI / 2;
  body.position.set(capFace - CAP.length, axisY, centerZ);
  group.add(body);

  const brass = kit.metal("brass"), solder = kit.metal("solder");
  for (const {x, z} of pins) {
    const from = capFace - 0.5, to = x + 1.1, half = 1.1;
    const tab = outline([from, -half], [to - 0.5, -half], [to, -half + 0.5], [to, half - 0.5], [to - 0.5, half], [from, half]);
    const hole = circle(0.5, 14).map(p => p.clone().setX(p.x + x));
    group.add(kit.solid(prism(tab, 0.4, {chamfer: 0.06, holes: [hole]}), brass, 0, axisY - 0.2, z));
    group.add(kit.box(0.5, 1.3, half * 2 + 0.4, kit.paint(IVORY, 0.45), new Vector3(capFace + 0.1, axisY, z)));
    // The wire's bare end up through the tab, soldered over.
    group.add(kit.solid(drum(0.3, 2, {segments: 12}), solder, x, axisY - 1.2, z));
    group.add(kit.solid(lathe([[0.85, 0], [0.78, 0.16], [0.6, 0.34], [0.36, 0.49], [0.12, 0.55], [0, 0.555]], {segments: 20, crease: 80}), solder, x, axisY + 0.19, z));
    group.add(...cableWire(kit, new Vector3(x, axisY - 0.7, z), new Vector3(0.9, -2, 0), new Vector3(x, 0, z), 2.2, 0.6, "#23262b"));
  }
  return group;
}
