import {BackSide, Group, Material, Mesh, MeshBasicMaterial, MeshStandardMaterialParameters, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {mergeMeshes} from "../merge-meshes";
import {fitFont, ink, PITCH, SceneKit} from "../scene-kit";
import {arc, circle, drum, lathe, loft, outline, Outline, prism, rectangle, sheet, toothed} from "../shapes";
import {cableWire, screwHead} from "./hardware";

// The cable's wires, in its pins' order: GND, VCC, PWM.
const WIRE_COLORS = ["#6d3d1e", "#cf2f2a", "#ee8a22"];

// mm over the board: the foot of the case, the top of its bottom cover, its ears, and its top.
const LEVEL = {foot: 0.6, cover: 4.4, ears: 16.5, gears: 19, top: 23.3};
const CASE = {length: 22.5, width: 12, corner: 0.7};
// How far from the case's middle its ears reach, and their screw holes, each open to the ear's end.
const EAR = {end: 16.1, hole: 13.9, radius: 1, slot: 0.6};
// The gear turret round the shaft, and the smaller one beside it.
const TURRET = {radius: 5.9, height: 4, cup: 3};
const SMALL = {radius: 2.8, x: 6.4, height: 3.4};
const HORN = {hub: 3.5, root: 2.75, length: 15, tip: 1.75, bottom: 28.4, thick: 1.4, top: 30.2};

// An ear's plan, its screw hole open to its end by a slot, with the case's middle at 0.
function earOutline(): Outline {
  const [inner, side, corner] = [CASE.length / 2, CASE.width / 2, 0.9];
  const mouth = Math.asin(EAR.slot / EAR.radius) * 180 / Math.PI;
  return [
    ...outline([inner, side], [inner, -side]), ...arc(EAR.end - corner, corner - side, corner, -90, 0, 4), ...outline([EAR.end, -EAR.slot]),
    ...arc(EAR.hole, 0, EAR.radius, 360 - mouth, mouth, 18), ...outline([EAR.end, EAR.slot]), ...arc(EAR.end - corner, side - corner, corner, 0, 90, 4),
  ];
}

// The outside of the case, round its middle: the bottom cover, the middle with its ears and their ribs,
// and the gears' cover with its turrets, a fine line between each. `shaft` is where the output shaft is.
function caseMouldings(kit: SceneKit, shaft: number, plastic: Material): Group {
  const group = new Group();
  const add = (...solid: Parameters<SceneKit["solid"]>) => group.add(kit.solid(...solid));
  const plan = rectangle(CASE.length, CASE.width, CASE.corner);
  const {foot, cover, ears, gears, top} = LEVEL;
  add(loft(plan, [[foot, 0.4], [foot + 0.15, 0.12], [foot + 0.4, 0], [cover - 0.12, 0], [cover, 0.14]], {openTop: true}), plastic);
  add(loft(plan, [[cover, 0.14], [cover + 0.12, 0], [gears - 0.12, 0], [gears, 0.14]], {openTop: true, openBottom: true}), plastic);
  add(loft(plan, [[gears, 0.14], [gears + 0.12, 0], [top - 0.4, 0], [top - 0.15, 0.12], [top, 0.4]], {openBottom: true}), plastic);
  for (const side of [1, -1]) {
    const ear = kit.solid(prism(earOutline(), gears - ears, {chamfer: 0.3}), plastic, 0, ears, 0);
    ear.rotation.y = side > 0 ? 0 : Math.PI;
    group.add(ear);
    for (const z of [-4.4, 3.4]) {
      const rib = kit.solid(prism(outline([0, 0], [side * 3.4, 0], [0, 3.4]), 1), plastic, side * CASE.length / 2, ears + 0.05, z);
      // Drawn lying down: stood up, hanging under the ear.
      rib.rotation.x = Math.PI / 2;
      group.add(rib);
    }
  }
  const {radius, height, cup} = TURRET;
  add(lathe([
    [radius, 0], [radius, height - 0.4], [radius - 0.12, height - 0.12], [radius - 0.4, height], [radius - 0.8, height], [radius - 1, height - 0.1], [radius - 1.05, height - 0.3],
    [radius - 1.05, cup + 0.15], [radius - 1.25, cup], [2.5, cup], [2.5, cup - 1.4],
  ], {segments: 48, crease: 50}), plastic, shaft, top, 0);
  // The smaller turret, as far as the big one's side.
  const meet = (SMALL.x ** 2 + radius ** 2 - SMALL.radius ** 2) / (2 * SMALL.x);
  const [own, other] = [Math.acos((meet - SMALL.x) / SMALL.radius), Math.acos(meet / radius)].map(angle => angle * 180 / Math.PI);
  add(prism([...arc(SMALL.x, 0, SMALL.radius, -own, own, 24), ...arc(0, 0, radius, other, -other, 8).slice(1, -1)], SMALL.height, {chamfer: 0.3, base: 0, openBottom: true}), plastic, shaft, top, 0);
  add(prism(rectangle(6.6, 8.4, 0.4), 0.25, {chamfer: 0.1, base: 0, openBottom: true}), plastic, CASE.length / 2 - 4.4, top, 0);
  return group;
}

// Clear blue nylon: its far side is drawn first, deep blue, then its near one, glossy, over what's inside.
function clearCase(kit: SceneKit, shaft: number): Group {
  const group = new Group();
  const clear = (key: string, tint: string, params: MeshStandardMaterialParameters) =>
    kit.standard(key, {color: ink(tint), emissive: ink(tint), emissiveIntensity: 0.15, transparent: true, ...params});
  const inside = clear("servo-inside", "#1440b8", {roughness: 0.5, opacity: 0.94, side: BackSide, depthWrite: false});
  const outside = clear("servo-outside", "#1c55dc", {roughness: 0.1, opacity: 0.6});
  // Its mouldings are made one while they're solid: what's see-through isn't merged.
  const {geometry, userData} = mergeMeshes(caseMouldings(kit, shaft, new MeshBasicMaterial())).children[0] as Mesh;
  const [far, near] = [new Mesh(geometry, inside), new Mesh(geometry, outside)];
  near.userData.outlined = userData.outlined;
  group.add(far, near);
  return group;
}

const sticker = (kit: SceneKit) => kit.printed("servo-sticker", 560, 480, (ctx, w, h) => {
  ctx.fillStyle = ink("#7a3b96");
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ctx.fillStyle = ink("#f4f1f7");
  ctx.lineWidth = 7;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFont(ctx, "MICRO SERVO", w * 0.76, 90, "700");
  ctx.fillText("MICRO SERVO", w / 2, h * 0.2);
  fitFont(ctx, "9 g", w * 0.76, 84, "700");
  ctx.fillText("9 g", w / 2, h * 0.82);
  ctx.fillStyle = ink("#15161a");
  ctx.fillRect(24, h * 0.32, w - 48, h * 0.35);
  ctx.fillStyle = ink("#f4f1f7");
  fitFont(ctx, "SG90", w * 0.7, 170, "800");
  ctx.fillText("SG90", w / 2, h * 0.505);
}, {roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2});

// The horn, its hub's bottom at y = 0, its arm along +x: holes along it for a push rod, a screw down its middle.
function horn(kit: SceneKit, white: Material): Group {
  const group = new Group();
  const {hub, root, length, tip, thick, top, bottom} = HORN;
  // Where the arm's tapering sides leave the hub, and how far off square they meet the tip.
  const lean = (root - tip) / length;
  const [a, b, c] = [1 + lean * lean, -2 * root * lean, root * root - hub * hub];
  const x = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  const leave = Math.atan2(root - lean * x, x) * 180 / Math.PI, off = Math.atan(lean) * 180 / Math.PI;
  const plan = [...arc(0, 0, hub, leave, 360 - leave, 30), ...arc(length, 0, tip, off - 90, 90 - off, 12)];
  const bore = circle(1.7, 24);
  const holes = [0, 1, 2, 3, 4].map(i => circle(0.55, 14).map(p => p.clone().setX(p.x + 4.48 + i * 2.54)));
  const tall = top - bottom;
  group.add(kit.solid(prism(plan, thick, {chamfer: 0.15, holes: [bore, ...holes]}), white, 0, tall - thick - 0.2, 0));
  group.add(kit.solid(prism(circle(hub, 36), tall, {chamfer: 0.25, base: 0.15, holes: [bore]}), white));
  group.add(kit.solid(drum(1.75, 0.5, {chamfer: 0}), white, 0, 0.3, 0));
  const screw = screwHead(kit, 1.35, 0.8, kit.metal("steel", 0.3), {cross: true, turn: 0});
  screw.position.y = 0.8;
  group.add(screw);
  return group;
}

// What the case shows a little of, in the blues it's seen as through it: the motor, its circuit and
// the gears. The long screws up its corners show their heads underneath.
function works(kit: SceneKit, shaft: number): Group {
  const group = new Group();
  const dim = kit.paint("#16245a", 0.4), light = kit.paint("#5f93f5", 0.5), steel = kit.metal("steel", 0.3);
  group.add(kit.solid(drum(4.7, 11, {chamfer: 0.5}), dim, 5.2, 5.2, 0));
  group.add(kit.solid(drum(4.6, 7), dim, shaft, 5.5, 0));
  group.add(kit.box(15, 0.8, 9.5, dim, new Vector3(1.5, 3.6, 0)));
  for (const [x, y, radius, teeth] of [[5.2, 17.4, 1.6, 10], [1.4, 17.6, 3.2, 24], [shaft, 19.4, 4.6, 32], [shaft + 6.4, 20.8, 2, 14]]) {
    const gear = prism(toothed(radius, teeth, 0.5), 1.4, {chamfer: 0});
    gear.userData.outline = false;
    group.add(kit.solid(gear, light, x, y, 0));
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const [atX, atZ] = [x * (CASE.length / 2 - 1.5), z * (CASE.width / 2 - 1.5)];
    group.add(kit.solid(drum(0.5, 15, {chamfer: 0, segments: 10}), light, atX, LEVEL.foot + 0.2, atZ));
    const head = screwHead(kit, 0.95, 0.55, steel, {cross: true, turn: x * z * 0.5});
    // Looking down, just proud of the bottom cover.
    head.rotation.x = Math.PI;
    head.position.set(atX, LEVEL.foot + 0.3, atZ);
    group.add(head);
  }
  return group;
}

// A 9 g micro servo standing on its case, as the 2D artwork has it from above: the case with its
// ears, the gear turret round the output shaft and the horn on it, and the cable out of the case's far
// end, its three wires fanning out to the pins and ending tinned.
export function buildServo(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const centerZ = (pins[0].z + pins[pins.length - 1].z) / 2;
  // The case's far end three holes short of the pins; the shaft 5.9 mm in from its other end.
  const caseEnd = pins[0].x - 3 * PITCH, caseX = caseEnd - CASE.length / 2;
  const shaft = TURRET.radius - CASE.length / 2;
  const white = kit.paint("#e9ecef", 0.4);
  const body = new Group();
  body.position.set(caseX, 0, centerZ);
  group.add(body);

  body.add(works(kit, shaft), clearCase(kit, shaft));
  const label = kit.solid(sheet(rectangle(13.8, 11.4, 0.5)), sticker(kit), 0, 10.6, CASE.width / 2 + 0.05);
  label.rotation.x = Math.PI / 2;
  body.add(label);
  // The output spline, up out of the turret into the horn.
  const spline = prism(toothed(2.35, 21, 0.25), HORN.bottom - LEVEL.top - TURRET.cup + 1.4, {chamfer: 0});
  spline.userData.outline = false;
  // The horn turns on it, as a running circuit has it: here it's halfway, at 90°.
  const arm = horn(kit, white);
  arm.name = "Servo horn";
  arm.userData.movable = true;
  arm.position.set(shaft, HORN.bottom, 0);
  arm.add(kit.solid(spline, white, 0, LEVEL.top + TURRET.cup - 1.2 - HORN.bottom, 0));
  body.add(arm);

  // The cable: three wires side by side out of the case's end, near its bottom.
  const radius = 0.55;
  pins.forEach((pin, i) => {
    const from = new Vector3(caseEnd - 1.5, LEVEL.foot + 2, centerZ + (i - (pins.length - 1) / 2) * radius * 2);
    group.add(...cableWire(kit, from, new Vector3(6.5, 0, 0), pin, 2.6, radius, WIRE_COLORS[i] ?? "#6b7280"));
  });
  return group;
}
