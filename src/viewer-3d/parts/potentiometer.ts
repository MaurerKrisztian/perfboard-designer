import {Group, Material, Mesh, PlaneGeometry, Vector3} from "three";
import type {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {labelMaterial, LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {arc, drape, drum, dShape, lathe, Outline, outline, pipe, prism, rectangle, rounded, roundCorners, strip} from "../shapes";
import {bushing, knurledShaft, panelNut} from "./hardware";
import {bodyBounds} from "./part-geometry";

// A panel pot lying on the board with its shaft toward +z: a steel can crimped over the phenolic wafer
// that carries the track, the plate and bushing in front of it, its three terminals riveted to the wafer.

const BOTTOM = 0.6;
// Its size: its axis's height, its radii, and along the shaft from the back of the can (`back`, from its pins).
interface PotSize {
  axis: number;
  can: number;
  wafer: number;
  plate: number;
  back: number;
  deep: {can: number; wafer: number; plate: number};
  bushingEnd: number;
}

// Alps's RK163, whose outline the definition has, and the smaller one on boards from before that was corrected.
const RK163: PotSize = {
  axis: 9.7, can: 8.75, wafer: 8.9, plate: 7.8, back: -6.7, deep: {can: 5.5, wafer: 1, plate: 4}, bushingEnd: 15.5,
};
const SMALL: PotSize = {
  axis: 6.76, can: 5.7, wafer: 5.84, plate: 5.05, back: -3.6, deep: {can: 2.4, wafer: 1, plate: 1}, bushingEnd: 2.3 * PITCH + 3.6,
};
const SHAFT = 7;

const sizeOf = (definition?: AdvancedComponentDefinition) => (definition && bodyBounds(definition).width < 14 ? SMALL : RK163);

/** How high above the board its shaft is. */
export const potShaftHeight = (definition: AdvancedComponentDefinition) => sizeOf(definition).axis;

// Where the can's tabs are folded over the plate: degrees round it, 90 pointing down at the board.
const TABS = [-140, -40, 28, 152];

/** The wafer's outline: round under the can, square at the bottom for its terminals, and notched where
 *  the can's tabs go past it. */
function waferOutline({axis, wafer: radius}: PotSize): Outline {
  const half = 12, deep = 0.55;
  const round = arc(0, 0, radius, 180, 360, 60).map((p, i) => {
    const angle = 180 + i * 3;
    const notched = TABS.some(tab => Math.abs(((angle - tab + 540) % 360) - 180) < half);
    return notched ? p.multiplyScalar(1 - deep / radius) : p;
  });
  return [...round, ...arc(radius - 0.4, axis - BOTTOM - 0.4, 0.4, 0, 90, 3), ...arc(-radius + 0.4, axis - BOTTOM - 0.4, 0.4, 90, 180, 3)];
}

/** A can's lug, cut from its rim, run past what's inside it and folded down over its front. */
function crimpTab(kit: SceneKit, metal: Material, radius: number, from: number, top: number, angle: number, {width = 2.1, reach = 1.5, thick = 0.35} = {}): Mesh {
  const tab = strip([[new Vector3(radius, from, 0), width], [new Vector3(radius, top, 0), width], [new Vector3(radius - reach, top, 0), width * 0.8]], thick, new Vector3(0, 0, 1), 0.3);
  const mesh = kit.solid(tab, metal);
  mesh.rotation.y = -angle * Math.PI / 180;
  return mesh;
}

/** A terminal: its eye riveted to the wafer at `x`, `y`, its leg down through the hole at `pinX`. */
function terminal(axis: number, pinX: number, x: number, y: number): Outline {
  const head = 1.0, leg = 0.5;
  return roundCorners(outline(...([
    [x - head, y + head], [x + head, y + head], [x + head, y - 0.5], [pinX + leg, 0.5], [pinX + leg, LEAD_TIP_Y + 0.5], [pinX + 0.3, LEAD_TIP_Y],
    [pinX - 0.3, LEAD_TIP_Y], [pinX - leg, LEAD_TIP_Y + 0.5], [pinX - leg, 0.5], [x - head, y - 0.5],
  ] as const).map(([px, py]) => [px, axis - py] as const)), 0.7, 5);
}

export function buildPotentiometer(kit: SceneKit, value?: string, definition?: AdvancedComponentDefinition): Group {
  const size = sizeOf(definition);
  const {axis: AXIS_Y, can: CAN_RADIUS, plate: PLATE_RADIUS, back: BACK_Z, bushingEnd: BUSHING_END, deep: {can: CAN, wafer: WAFER, plate: PLATE}} = size;
  const PLATE_FRONT = CAN + WAFER + PLATE;
  const group = new Group();
  const cx = 2 * PITCH;
  const steel = kit.metal("steel", 0.3), nickel = kit.metal("nickel");
  // Built standing on the back of its can, then laid down: what's toward +z here faces the board.
  const pot = new Group();
  pot.rotation.x = Math.PI / 2;
  pot.position.set(cx, AXIS_Y, BACK_Z);
  group.add(pot);

  pot.add(kit.solid(lathe([
    [0, 0.3], [1.5, 0.3], [1.85, 0], ...rounded([CAN_RADIUS - 0.7, 0], [CAN_RADIUS, 0.7]), [CAN_RADIUS, CAN], [CAN_RADIUS - 0.5, CAN],
  ], {segments: 48}), steel));
  pot.add(kit.solid(prism(waferOutline(size), WAFER, {chamfer: 0.05}), kit.paint("#7a4b2a", 0.55), 0, CAN, 0));
  pot.add(kit.solid(prism(dShape(PLATE_RADIUS, PLATE_RADIUS - 0.95, 40), PLATE, {chamfer: 0.22, base: 0}), nickel, 0, CAN + WAFER, 0));
  for (const angle of TABS) pot.add(crimpTab(kit, steel, CAN_RADIUS - 0.17, CAN - 0.6, PLATE_FRONT + 0.16, angle));
  // What keeps it from turning in its panel: a tab bent up out of the plate.
  pot.add(kit.solid(prism(rectangle(0.7, 1.9, 0.2), 1.2, {chamfer: 0.12, base: 0}), nickel, PLATE_RADIUS - 0.42, PLATE_FRONT - 0.1, 0));

  pot.add(kit.solid(drum(4.1, 0.5, {chamfer: 0.2, base: 0}), nickel, 0, PLATE_FRONT, 0));
  const threaded = bushing(kit, 3.5, BUSHING_END - PLATE_FRONT);
  threaded.position.y = PLATE_FRONT;
  const washer = kit.solid(pipe(5.2, 3.4, 0.45), steel, 0, PLATE_FRONT + 1.75, 0);
  const nut = panelNut(kit, 9.6, 1.8, 3.4, {turn: 0.32});
  nut.position.y = PLATE_FRONT + 2.2;
  const shaft = knurledShaft(kit, 3, SHAFT + 0.2);
  shaft.position.y = BUSHING_END - 0.2;
  shaft.rotation.y = 0.45;
  // The clip that keeps the shaft in.
  pot.add(threaded, washer, nut, shaft, kit.solid(pipe(3.25, 2.6, 0.4, {segments: 28}), steel, 0, BUSHING_END + 0.3, 0));

  const rivet = lathe([[0.85, 0], [0.85, 0.12], ...rounded([0.75, 0.2], [0.3, 0.42], true, 4), [0, 0.3]], {segments: 16});
  for (const side of [-1, 0, 1]) {
    const x = side * 4.45, y = side ? 2.45 : 3.4;
    const leg = kit.solid(prism(terminal(AXIS_Y, side * 2 * PITCH, x, y), 0.4, {chamfer: 0.06}), kit.leadMaterial, 0, CAN + WAFER, 0);
    pot.add(leg);
    if (side) pot.add(kit.solid(rivet, kit.metal("tin"), x, CAN + WAFER + 0.35, AXIS_Y - y));
  }

  const ohms = value ? parseComponentValue(value, "Ω") : undefined;
  const text = ohms !== undefined ? formatComponentValue(ohms, "Ω") : value;
  if (text) {
    // Stamped on top of the can, and big on its back.
    const width = 6.4, height = 1.7, print = labelMaterial(text, width, height, "#23262b");
    const over = new Mesh(drape(width, height, x => Math.sqrt(CAN_RADIUS ** 2 - x ** 2) + 0.015, 12, 1), print);
    over.rotation.x = -Math.PI / 2;
    over.position.set(cx, AXIS_Y, BACK_Z + CAN / 2 + 0.32);
    const behind = new Mesh(new PlaneGeometry(width, height), print);
    behind.rotation.y = Math.PI;
    behind.position.set(cx, AXIS_Y + 3.1, BACK_Z - 0.012);
    group.add(over, behind);
  }
  return group;
}
