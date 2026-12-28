import {BufferGeometry, Group, MeshStandardMaterial, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {fitFont, ink, paintedTexture, PITCH, SceneKit, tubeGeometry} from "../scene-kit";
import {bent, drum, loft, outline, Outline, prism, rectangle, sheet} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";

// mm over the board, and either way from the body's middle. The core's laminations stand on edge along the
// board (z), stacked along x; its middle leg, through the coils, is twice as wide as its outer legs and yokes.
const CORE = {bottom: 1.2, top: 26.4, half: 15.8, leg: 5.2, stack: 17, plates: 17};
// The bobbin's flanges, and how far over the board the bars its pins stand in stop.
const BOBBIN = {x: 13.6, z: 10.4, thick: 1, bar: 2.4};
const FLANGES = {low: CORE.bottom + CORE.leg + 0.05, middle: 13.9, high: CORE.top - CORE.leg - BOBBIN.thick - 0.05};
// The coils' sides under the flanges' edges, where their ends run down to the pins.
const COIL_SIDE = BOBBIN.x - 0.65;
const WIRE = 0.2, PIN = 0.8;
const LABEL = {width: 15.2, depth: 21};

// The core: thin plates of varnished steel, each an E with an I across its legs, welded together along the
// joint.
function core(kit: SceneKit): Group {
  const group = new Group();
  const {bottom, half, leg, stack, plates} = CORE;
  const steel = kit.standard("transformer-core", {color: "#4a4d52", metalness: 0.75, roughness: 0.42});
  // Drawn lying down, up being -x, and stood on edge: `count` of them from the `first`.
  const tall = CORE.top - bottom, joint = tall - leg, thick = stack / plates;
  const lay = (plan: Outline, first = 0, count = 1) => {
    const outer = prism(plan, thick, {chamfer: 0.13}), inner = outer.clone();
    // Seen through, only the outermost are outlined: every plate's edges would hide what's under them.
    inner.userData = {outline: false};
    for (let n = first; n < first + count; n++) {
      const lamination = kit.solid(n === 0 || n === plates - 1 ? outer : inner, steel, n * thick - stack / 2, bottom, 0);
      lamination.rotation.z = -Math.PI / 2;
      group.add(lamination);
    }
  };
  lay(outline(
    [0, -half], [0, half], [-joint, half], [-joint, half - leg], [-leg, half - leg], [-leg, leg], [-joint, leg],
    [-joint, -leg], [-leg, -leg], [-leg, leg - half], [-joint, leg - half], [-joint, -half],
  ), 0, plates);
  // Under the label the I's are one block: edges as fine as theirs, so close under it, show through it.
  const across = (from: number, to: number) => rectangle(leg, to - from, 0, {x: leg / 2 - tall, z: (from + to) / 2});
  for (const outer of [0, plates - 1]) lay(across(-half, half), outer);
  const covered = LABEL.depth / 2 - 0.1;
  lay(across(covered, half), 1, plates - 2);
  lay(across(-half, -covered), 1, plates - 2);
  group.add(kit.box(stack - thick * 2, leg - 0.13, covered * 2, steel, new Vector3(0, CORE.top - leg / 2, 0)));
  for (const side of [-1, 1]) {
    const weld = kit.solid(drum(0.5, stack - 1, {segments: 12}), steel, (stack - 1) / 2, bottom + joint, side * (half - 0.28));
    weld.rotation.z = Math.PI / 2;
    group.add(weld);
  }
  return group;
}

// Where a pin's coil end comes down through the flanges.
const slotAt = (pin: Vector3) => pin.z * 0.8;

// A flange's outline, with a slot in its edge for each coil end.
function flange(pins: Vector3[]): Outline {
  const {x, z} = BOBBIN;
  const edge = (side: number) => pins.filter(pin => pin.x * side > 0).map(slotAt).sort((a, b) => (a - b) * side)
    .flatMap((at): [number, number][] => [[x, at - side * 0.5], [x - 0.95, at - side * 0.5], [x - 0.95, at + side * 0.5], [x, at + side * 0.5]].map(([across, along]) => [across * side, along]));
  return outline([x, -z], ...edge(1), [x, z], [-x, z], ...edge(-1), [-x, -z]);
}

// A coil under its tape, `tall` between two flanges: fuller in the middle, its turns showing as faint ridges.
function coil(tall: number): BufferGeometry {
  const steps = 2 * Math.round(tall / 0.9);
  return loft(rectangle(COIL_SIDE * 2, BOBBIN.z * 2 - 0.6, 3.6, {steps: 6}), Array.from({length: steps + 1}, (_, i) => {
    return [tall * i / steps, (i % 2 ? 0 : 0.05) + 0.25 * (2 * i / steps - 1) ** 4] as const;
  }));
}

// A coil's end: out from under the tape at `from`, down through the slots and over the bar's side, and a few
// turns round its pin under the bar.
function coilEnd(pin: Vector3, from: number): BufferGeometry {
  const side = Math.sign(pin.x), inward = -Math.sign(pin.z);
  const x = side * (COIL_SIDE + WIRE), slot = slotAt(pin), under = BOBBIN.bar - WIRE - 0.05;
  const radius = PIN / 2 + WIRE + 0.04;
  const turns = Array.from({length: 27}, (_, i) => {
    const angle = inward * (Math.PI / 2 + side * i / 10 * Math.PI * 2);
    return new Vector3(pin.x + Math.cos(angle) * radius, under - i / 10 * WIRE * 2.1, pin.z + Math.sin(angle) * radius);
  });
  const drop = bent([
    new Vector3(x - side * 0.5, from + 0.7, slot + inward * 1.8), new Vector3(x, from, slot), new Vector3(x, FLANGES.low, slot),
    new Vector3(x, under, turns[0].z), turns[0],
  ], 0.4);
  return tubeGeometry([[...drop, ...turns.slice(1)]], WIRE, 8);
}

// The bobbin's three flanges with a coil wound between each two, and a bar down either side of the core
// for its pins.
function bobbin(kit: SceneKit, pins: Vector3[]): Group {
  const group = new Group();
  const nylon = kit.paint("#1d1f23", 0.45), tape = kit.paint("#e0a92e", 0.3), copper = kit.metal("copper");
  const {low, middle, high} = FLANGES, {thick, bar} = BOBBIN;
  const plate = prism(flange(pins), thick, {chamfer: 0.2});
  for (const y of [low, middle, high]) group.add(kit.solid(plate, nylon, 0, y, 0));
  for (const [y, to, end] of [[low + thick, middle, -2], [middle + thick, high, 2]]) {
    group.add(kit.solid(coil(to - y), tape, 0, y, 0));
    // The tape's end, stuck down over the turn before it.
    for (const side of [-1, 1]) group.add(kit.box(0.14, to - y - 0.4, 6, tape, new Vector3(side * COIL_SIDE, (y + to) / 2, side * end), 0.04));
  }
  for (const side of [-1, 1]) {
    const inner = CORE.stack / 2 + 0.3, x = side * (inner + COIL_SIDE) / 2;
    group.add(kit.box(COIL_SIDE - inner, low + 0.2 - bar, 25.8, nylon, new Vector3(x, (bar + low + 0.2) / 2, 0), 0.2));
    // Its feet, which keep the coils' ends off the board.
    for (const z of [-12.1, 12.1]) group.add(kit.box(COIL_SIDE - inner - 0.6, bar + 0.4, 1.4, nylon, new Vector3(x, (bar + 0.4) / 2, z), 0.2));
  }
  // The primary is wound below, the secondary above.
  for (const pin of pins) group.add(kit.solid(coilEnd(pin, (pin.x < 0 ? low : middle) + thick + 1), copper));
  return group;
}

const labelTexture = (value?: string) => paintedTexture(LABEL.width * 32, LABEL.depth * 32, (ctx, w, h) => {
  ctx.fillStyle = ink("#c8ccd1");
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = ink("#30343a");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFont(ctx, "EI 30/23", w * 0.8, h * 0.2, "700");
  ctx.fillText("EI 30/23", w / 2, h * 0.24);
  if (value) {
    fitFont(ctx, value, w * 0.86, h * 0.17);
    ctx.fillText(value, w / 2, h * 0.5);
  }
  // Which side's pins are which.
  fitFont(ctx, "PRI", w * 0.24, h * 0.12, "700");
  ctx.fillText("PRI", w * 0.19, h * 0.78);
  ctx.fillText("SEC", w * 0.8, h * 0.78);
});

// An EI 30 mains transformer for a board: a laminated core round a two-chamber bobbin, the primary's pins
// down one side of it and the secondary's down the other.
export function buildTransformer(kit: SceneKit, definition: AdvancedComponentDefinition, value?: string): Group {
  const group = new Group();
  const {centerX, centerZ} = bodyBounds(definition);
  const body = new Group();
  body.position.set(centerX, 0, centerZ);
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH - centerX, 0, dy * PITCH - centerZ));
  const label = new MeshStandardMaterial({map: labelTexture(value), roughness: 0.55, envMapIntensity: 0.75});
  body.add(core(kit), bobbin(kit, pins), kit.solid(sheet(rectangle(LABEL.width, LABEL.depth, 0.8)), label, 0, CORE.top + 0.05, 0));
  group.add(body);
  addLeads(group, kit, definition.pinOffsets, BOBBIN.bar + 0.5, PIN, PIN);
  return group;
}
