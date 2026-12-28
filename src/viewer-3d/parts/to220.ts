import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {circle, drum, loft, Outline, outline, prism, rectangle, reshaped, strip} from "../shapes";
import {epoxy, print, stood} from "./packages";
import {bodyBounds} from "./part-geometry";

// Power packages: epoxy moulded over the foot of a copper tab, which carries the heat away. They're
// drawn from the front, x across and y up from the body's foot, and stood up: a plate's outline is
// [x, -y], and what it's raised by goes toward +z.

/** An outline drawn from the front, symmetrical about x = 0: its right-hand side's [x, y] from the bottom up. */
const mirrored = (...side: [number, number][]): Outline => outline(
  ...side.map(([x, y]): [number, number] => [x, -y]), ...side.map(([x, y]): [number, number] => [-x, -y]).reverse(),
);

const hole = (radius: number, y: number, segments = 28): Outline => circle(radius, segments).map(p => p.setY(p.y - y));

interface TabPackage {
  cx: number;
  cz: number;
  width: number;
  bottom: number;
  // The epoxy's height, and how far the tab reaches up past it.
  body: number;
  tab: number;
  // Front to back, tab and all, and the tab's own thickness.
  thickness: number;
  plate: number;
  // The cut-outs either side of the tab where it leaves the epoxy: how deep and how tall.
  notch: [deep: number, tall: number];
  value?: string;
}

// The package without its leads: the epoxy in front, the tab behind it reaching up past it with its
// mounting hole.
function addTabPackage(group: Group, kit: SceneKit, {cx, cz, width, bottom, body, tab, thickness, plate, notch: [deep, tall], value}: TabPackage) {
  const black = epoxy(kit);
  const back = cz - thickness / 2, half = width / 2;
  // The tab shows at the back down to a strip of epoxy that keys it in, and at the sides. Its front half
  // starts inside the epoxy's top, which grips it there.
  const foot = 1.3, top = body + tab, corner = 0.55, grip = plate / 2;
  const plateHalf = half - 0.14, bore = hole(1.88, top - 2.85);
  const sheet = (from: number) => mirrored(
    [plateHalf, from], [plateHalf, body + 0.15], [plateHalf - deep, body + 0.15], [plateHalf - deep, body + 0.15 + tall],
    [plateHalf, body + 0.15 + tall], [plateHalf, top - corner], [plateHalf - corner, top],
  );
  const tin = kit.metal("tin");
  group.add(stood(kit.solid(prism(sheet(foot), grip + 0.02, {base: 0.12, chamfer: 0, holes: [bore]}), tin), cx, bottom, back));
  group.add(stood(kit.solid(prism(sheet(body - 0.6), plate - grip - 0.02, {base: 0, chamfer: 0.12, holes: [bore]}), tin), cx, bottom, back + grip + 0.02));

  // The epoxy's faces lean in toward the front, the top one most, and the dimple is where a pin pushed it
  // out of the mould.
  const deepness = thickness - grip, dimple = 0.95;
  const moulded = loft(rectangle(width, body, 0, {z: -body / 2}), [
    [0, 0.05], [0.05, 0], [deepness - 0.55, 0.16], [deepness - 0.42, 0.2], [deepness, 0.62],
  ], {holes: [hole(dimple, 1.75, 20)]});
  const lean = 0.13;
  group.add(stood(kit.solid(reshaped(moulded, p => {
    if (p.z < -body / 2) p.z += p.y * lean;
  }), black), cx, bottom, back + grip));
  group.add(stood(kit.solid(drum(dimple, deepness - 0.12, {chamfer: 0.28, base: 0, segments: 20}), black), cx, bottom + 1.75, back + grip));
  group.add(kit.box(width - 0.1, foot, grip, black, new Vector3(cx, bottom + foot / 2, back + grip / 2 + 0.03), 0.1));

  if (value) {
    const label = print([value], width * 0.8, Math.min(2.4, width * 0.19));
    label.position.set(cx, bottom + body * 0.56, back + thickness + 0.012);
    group.add(label);
  }
}

// A leg straight down to its hole: wide where it leaves the body, stepping in to fit the hole.
function straightLeg(kit: SceneKit, x: number, bottom: number, wide: number, narrow: number, thickness: number): Mesh {
  const [w, n] = [wide / 2, narrow / 2];
  const shape = prism(mirrored([n * 0.6, LEAD_TIP_Y], [n, LEAD_TIP_Y + 0.4], [n, 0.45], [w, 0.95], [w, bottom + 0.6]), thickness, {chamfer: 0.05});
  return stood(kit.solid(shape, kit.leadMaterial), x, 0, -thickness / 2);
}

export function buildTo220(kit: SceneKit, value?: string, definition?: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bottom = 3.5;
  // Its leads come out near its front, but it's centred on them on a board from before that was corrected.
  const cz = definition ? bodyBounds(definition).centerZ : 0;
  addTabPackage(group, kit, {cx: PITCH, cz, width: 10, bottom, body: 9.2, tab: 6.4, thickness: cz ? 4.4 : 4.5, plate: 1.3, notch: [0.7, 1.25], value});
  for (let i = 0; i < 3; i++) group.add(straightLeg(kit, i * PITCH, bottom, 1.35, 0.8, 0.5));
  return group;
}

// A power amp's Pentawatt or Multiwatt: the body standing behind its holes, each leg bent from its place
// along the body's foot out to its hole. On a board from before that was corrected it's between their rows,
// its outline the body's own rather than taking in the legs.
export function buildStaggeredTo220(kit: SceneKit, definition: AdvancedComponentDefinition, value: string): Group {
  const group = new Group();
  const {centerX: cx, centerZ, back, width, depth} = bodyBounds(definition);
  const bottom = 5.5;
  const pins = definition.pinOffsets;
  const multiwatt = pins.length > 5;
  const real = multiwatt ? 5 : 4.4;
  const [thickness, cz] = depth > real + 1 ? [real, back + real / 2] : [depth, centerZ];
  addTabPackage(group, kit, multiwatt
    ? {cx, cz, width, bottom, body: 10.6, tab: 6.9, thickness, plate: 1.6, notch: [1.1, 2.2], value}
    : {cx, cz, width: Math.min(10.37, width - 0.3), bottom, body: 9.2, tab: 6.4, thickness, plate: 1.3, notch: [0.7, 1.25], value});
  const [pitch, legWidth] = multiwatt ? [1.27, 0.72] : [1.7, 0.9];
  pins.forEach(({dx, dy}, i) => {
    const x = dx * PITCH, z = dy * PITCH, foot = cx + (i - (pins.length - 1) / 2) * pitch;
    group.add(kit.solid(strip([
      [new Vector3(foot, bottom + 0.5, cz), legWidth], [new Vector3(foot, bottom - 0.9, cz), legWidth], [new Vector3(x, 1.3, z), legWidth],
      [new Vector3(x, LEAD_TIP_Y + 0.35, z), legWidth], [new Vector3(x, LEAD_TIP_Y, z), legWidth * 0.6],
    ], 0.5, new Vector3(1, 0, 0), 0.7), kit.leadMaterial));
  });
  return group;
}

// TO-126: smaller, epoxy all round but for the bare plate in its back, with a hole through both.
export function buildTo126(kit: SceneKit, value?: string): Group {
  const group = new Group();
  const width = 7.9, height = 10.9, thickness = 3, bottom = 3, cx = PITCH;
  const black = epoxy(kit);
  const bore = hole(1.6, height - 3.75);
  const body = loft(rectangle(width, height, 0, {z: -height / 2}), [
    [0, 0.12], [0.12, 0], [thickness - 0.5, 0.12], [thickness - 0.38, 0.17], [thickness, 0.55],
  ], {holes: [bore]});
  group.add(stood(kit.solid(body, black), cx, bottom, -thickness / 2));
  const [half, low, high] = [2.9, 2.2, height - 0.6];
  group.add(stood(kit.solid(prism(mirrored([half, low], [half, high]), 0.3, {chamfer: 0.06, holes: [hole(1.5, height - 3.75)]}), kit.metal("tin")),
    cx, bottom, -thickness / 2 - 0.07));
  for (let i = 0; i < 3; i++) group.add(straightLeg(kit, i * PITCH, bottom, 1.1, 0.75, 0.5));
  if (value) {
    const label = print([value], width * 0.82, 1.7);
    label.position.set(cx, bottom + height * 0.29, thickness / 2 + 0.012);
    group.add(label);
  }
  return group;
}
