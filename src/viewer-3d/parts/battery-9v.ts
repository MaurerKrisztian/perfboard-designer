import {BufferGeometry, Float32BufferAttribute, Group, Vector2, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {alongX, turnedX} from "../moulding";
import {fitFont, ink, LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {Outline, pipe, polygon, prism, rectangle} from "../shapes";

const BOTTOM = 0.4, HEIGHT = 17.5, WIDTH = 26.5, LENGTH = 48.5, CORNER = 2.8;
const AXIS = BOTTOM + HEIGHT / 2;
// How far the can shows past its jacket at each end, and its studs before the snap covers them.
const RIM = 0.9, STUDS = 1.3;

// A battery's section, all but its corners' rounding, `inset` mm in.
const can = (inset: number): Outline => rectangle(HEIGHT - 2 * inset, WIDTH - 2 * inset, CORNER - inset, {x: -AXIS, steps: 6});

// A PP3 battery lying flat with its snap on, as the 2D artwork has it: a printed jacket round a steel can,
// rolled in at its ends, the snap over its studs, and the snap's red and black leads out of its back, bent
// down to their tinned ends, its pins.
export function buildBattery9v(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const [plus, minus] = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  const z = (plus.z + minus.z) / 2;
  // The snap's back 1.4 holes short of the pins, 8 mm from there to the battery.
  const snapBack = plus.x - 1.4 * PITCH, right = snapBack - 8, left = right - LENGTH;
  const steel = kit.metal("steel", 0.3), black = kit.blackPlasticMaterial;

  const long = LENGTH - 2 * RIM;
  group.add(kit.solid(jacket(long), kit.printed("battery-9v", 1024, 1792, (ctx, w, h) => printJacket(ctx, w, h, long), {roughness: 0.38}), left + RIM, 0, z));
  for (const [x, plateX, plate] of [[left, left + 0.5, steel], [right - 1.2, right - 0.9, kit.paint("#2a2420", 0.7)]] as const) {
    group.add(kit.solid(alongX(can(0.12), 1.2, {chamfer: 0.35, holes: [can(1.1)]}), steel, x, 0, z));
    group.add(kit.solid(alongX(can(1), 0.4, {chamfer: 0}), plate, plateX, 0, z));
  }
  // The studs: a plain round one, and a bigger one, six-sided.
  group.add(kit.solid(turnedX([[2.9, 0], [2.9, 2.5]], 24), kit.metal("nickel"), right - 0.5, AXIS, plus.z));
  group.add(kit.solid(prism(polygon(7.6), 2.5, {chamfer: 0}).rotateZ(-Math.PI / 2), kit.metal("nickel"), right - 0.5, AXIS, minus.z));

  const snap = right + STUDS, back = 1.4;
  group.add(kit.solid(alongX(rectangle(14, 24, 2.2, {x: -AXIS}), snapBack - back - snap, {chamfer: 0.5}), black, snap, 0, z));
  group.add(kit.solid(alongX(rectangle(10.5, 20.5, 1.6, {x: -AXIS}), back + 0.5, {chamfer: 0.5, base: 0}), black, snapBack - back - 0.5, 0, z));
  for (const [pin, colour] of [[plus, "#d63a32"], [minus, "#232529"]] as const) {
    const at = (x: number, y: number) => new Vector3(x, y, pin.z);
    group.add(kit.solid(pipe(1.3, 0.6, 1).rotateZ(-Math.PI / 2), black, snapBack - 0.3, AXIS, pin.z));
    group.add(kit.bentWire([at(snapBack - 0.5, AXIS), at(pin.x, AXIS), at(pin.x, 1)], 0.65, kit.paint(colour, 0.45), 2.4));
    group.add(kit.lead([at(pin.x, 1.5), at(pin.x, LEAD_TIP_Y)], 0.36));
  }
  return group;
}

// The jacket's skin, `length` mm along x, with UVs that unroll it: u along it, v round it from the middle
// of its underside, up its front, over its top and down its back.
function jacket(length: number): BufferGeometry {
  const points = [new Vector2(-BOTTOM, 0), ...can(0)];
  const skin = alongX(points, length, {chamfer: 0});
  const round = [0];
  points.forEach((p, i) => round.push(round[i] + p.distanceTo(points[(i + 1) % points.length])));
  const whole = round[points.length];
  const position = skin.getAttribute("position");
  const uvs: number[] = [];
  for (let i = 0; i < position.count; i += 3) {
    const at = [0, 1, 2].map(k => {
      const here = new Vector2(-position.getY(i + k), position.getZ(i + k));
      return round[points.findIndex(p => p.distanceTo(here) < 1e-3)] / whole;
    });
    // Where the way round ends is where it began.
    const last = Math.max(...at) > 0.75;
    at.forEach((v, k) => uvs.push(position.getX(i + k) / length, last && v === 0 ? 1 : v));
  }
  skin.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  return skin;
}

// The print, in mm, unrolled: the middle of its top is the middle of the sheet.
function printJacket(ctx: CanvasRenderingContext2D, w: number, h: number, length: number) {
  const straight = [HEIGHT, WIDTH].map(side => side - 2 * CORNER), round = 2 * (straight[0] + straight[1]) + 2 * Math.PI * CORNER;
  const side = straight[1] / 2 + Math.PI * CORNER / 2 + straight[0] / 2;
  ctx.scale(w / length, h / round);
  ctx.translate(length / 2, round / 2);
  ctx.fillStyle = ink("#1f2a3a");
  ctx.fillRect(-length / 2, -round / 2, length, round);
  ctx.fillStyle = ink("#e8a33a");
  for (const y of [-1, 1]) ctx.fillRect(-length / 2, y * (WIDTH / 2 - 2.6) - 0.45, length, 0.9);
  ctx.fillStyle = ink("#f1f5f9");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const write = (text: string, x: number, y: number, size: number, turned = false) => {
    ctx.save();
    ctx.translate(x, y);
    if (turned) ctx.rotate(Math.PI);
    fitFont(ctx, text, 40, size, "800");
    ctx.fillText(text, 0, size * 0.04);
    ctx.restore();
  };
  write("9V", -1.5, 0, 13);
  write("9V", -1.5, side, 9);
  write("9V", 1.5, -side, 9, true);
  write("+", length / 2 - 3.6, -PITCH * 2.5, 4.4);
  write("−", length / 2 - 3.6, PITCH * 2.5, 4.4);
}
