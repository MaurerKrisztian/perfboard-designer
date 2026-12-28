import {Group, QuadraticBezierCurve3, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {ink, LEAD_TIP_Y, PITCH, SceneKit, tubeGeometry} from "../scene-kit";
import {drum, lathe, outline, prism} from "../shapes";
import {roundLens} from "./led";
import {stood} from "./packages";

const BASE = 2.4;
// Its leads' pitch where they come out of it, half of their holes'.
const LEG_PITCH = PITCH / 2;
const SHEET = 0.42;

// Its three dice, where each is in the cup, and the post its wire goes to: where on that it lands.
const DICE: [color: string, x: number, z: number, post: [x: number, y: number]][] = [
  ["#ff1f1f", -0.33, -0.16, [-1.75, 4.75]],
  ["#0fbf3f", 0, 0.36, [1.02, 4.7]],
  ["#1f5cff", 0.33, -0.16, [1.88, 4.5]],
];
// The cup they're in, a cone: its radius at the rim and at the floor.
const CUP = 0.95, FLOOR = 0.72;

// The floor of the cup in the light of the three dice, in mm from its middle.
function paintCup(ctx: CanvasRenderingContext2D, width: number) {
  ctx.scale(width / FLOOR / 2, width / FLOOR / 2);
  ctx.translate(FLOOR, FLOOR);
  ctx.fillStyle = ink("#5d6168");
  ctx.fillRect(-FLOOR, -FLOOR, FLOOR * 2, FLOOR * 2);
  for (const [color, x, z] of DICE) {
    const light = ctx.createRadialGradient(x, z, 0.2, x * 1.6, z * 1.6, 0.8);
    light.addColorStop(0, ink(color));
    light.addColorStop(1, `${ink(color)}00`);
    ctx.fillStyle = light;
    ctx.fillRect(-FLOOR, -FLOOR, FLOOR * 2, FLOOR * 2);
  }
}

// The stamped frame the four leads end in, `x` from the lens's middle: the common lead carries the cup with
// the dice, and the others stand round it. `side` is -1 where the common lead is the third, not the second.
function addFrame(group: Group, kit: SceneKit, centerX: number, side: number, controller: boolean) {
  const tin = kit.metal("tin", 0.3);
  const plate = (...points: [number, number][]) => group.add(stood(kit.solid(
    prism(outline(...points.map(([x, y]): [number, number] => [side * x, -y])), SHEET, {chamfer: 0.04}), tin), centerX, BASE, -SHEET / 2));
  plate([-0.9, 0.5], [-0.37, 0.5], [-0.3, 2.2], [0.2, 3.3], [0.2, 4.15], [-0.9, 4.15], [-1, 3.3], [-0.95, 2.2]);
  plate([-2.16, 0.5], [-1.65, 0.5], [-1.6, 3.4], [-1.46, 4.2], [-1.46, 4.75], [-2.1, 4.75], [-2.1, 3.4]);
  plate([0.38, 0.5], [0.89, 0.5], [0.95, 3.2], [1.3, 4], [1.3, 4.7], [0.72, 4.7], [0.72, 4], [0.44, 3.2]);
  plate([1.65, 0.5], [2.16, 0.5], [2.14, 4.5], [1.62, 4.5]);
  const cup = new Vector3(centerX - side * 0.35, BASE + 4.05, 0);
  group.add(kit.solid(lathe([[0, 0], [0.82, 0], [CUP + 0.08, 0.62], [CUP, 0.62], [FLOOR, 0.12]], {segments: 28}), tin, cup.x, cup.y, cup.z));
  const lit = kit.printed("rgb-cup", 128, 128, paintCup, {roughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.25});
  lit.emissiveMap = lit.map;
  group.add(kit.solid(drum(FLOOR, 0.1, {chamfer: 0, segments: 28}), lit, cup.x, cup.y + 0.1, cup.z));

  const wires = DICE.map(([color, x, z, [postX, postY]]) => {
    const glow = kit.standard(`rgb-die:${color}`, {color: ink(color), emissive: ink(color), emissiveIntensity: 0.5, roughness: 0.3});
    const at = new Vector3(cup.x + side * x, cup.y + 0.28, z);
    group.add(kit.box(0.4, 0.18, 0.4, glow, at, 0));
    const landing = new Vector3(centerX + side * postX, BASE + postY, 0);
    return new QuadraticBezierCurve3(at, at.clone().lerp(landing, 0.45).setY(BASE + 6), landing).getPoints(9);
  });
  group.add(kit.solid(tubeGeometry(wires, 0.03, 5), kit.metal("gold")));
  // An addressable one's driver, a chip of its own below the cup.
  if (controller) group.add(kit.box(0.76, 0.76, 0.14, kit.paint("#3c4048", 0.25), new Vector3(centerX - side * 0.38, BASE + 3.4, SHEET / 2 + 0.05), 0.03));
}

/** A four-legged 5 mm LED: water-clear epoxy round red, green and blue dice in one cup. */
export function buildRgbLed(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const pins = definition.pinOffsets, labels = definition.pinLabels ?? [];
  const centerX = pins.reduce((total, {dx}) => total + dx * PITCH, 0) / pins.length;
  pins.forEach(({dx, dy}, i) => {
    const x = dx * PITCH, z = dy * PITCH, foot = centerX + (i - 1.5) * LEG_PITCH;
    group.add(kit.lead([new Vector3(x, LEAD_TIP_Y, z), new Vector3(x, 0.45, z), new Vector3(foot, BASE - 0.3, 0), new Vector3(foot, BASE + 0.7, 0)], 0.27));
  });
  addFrame(group, kit, centerX, labels[2] === "GND" ? -1 : 1, labels.includes("DIN"));
  const lens = roundLens(5);
  lens.position.set(centerX, BASE, 0);
  group.add(lens);
  return group;
}
