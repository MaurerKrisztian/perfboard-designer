import {Group} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {UPRIGHT_FACE_MM, UPRIGHT_PIN_TIP_MM} from "../../parts/part-geometry";
import {ink, PITCH, SceneKit} from "../scene-kit";
import {circle, lathe, rectangle, sheet} from "../shapes";
import {moduleJoints, modulePosts, printPads} from "./custom-module";
import {bodyBounds} from "./part-geometry";
import {buildPcb} from "./pcb";
import {BoardParts} from "./pcb-parts";

// An HC-SR04: its board stands on right-angle pins facing +z, with the two transducers out of its front
// and the crystal between them.

const HEIGHT = 20, BOTTOM = 2.5;
// The pins go through the board this far up it.
const PINS = 1.9;

/** A transducer: an aluminium can with a rolled rim, a mesh across its mouth. */
function transducer(kit: SceneKit, length: number): Group {
  const group = new Group();
  const r = 8;
  group.add(kit.solid(lathe([
    [r + 0.25, 0], [r + 0.25, 0.7], [r, 0.95], [r, length - 0.45], [r - 0.14, length - 0.12], [r - 0.45, length], [r - 0.8, length - 0.1], [r - 0.95, length - 0.4], [r - 0.95, length - 1.3],
  ], {segments: 44, crease: 40}), kit.metal("aluminium", 0.3)));
  const mesh = kit.printed("sr04-mesh", 384, 384, (ctx, w, h) => {
    const across = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    across.addColorStop(0, ink("#54595f"));
    across.addColorStop(0.45, ink("#2a2d31"));
    across.addColorStop(1, ink("#101214"));
    ctx.fillStyle = across;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = ink("#b9bfc6");
    ctx.lineWidth = w / 190;
    for (let i = 1; i < 30; i++) {
      const at = i * w / 30;
      ctx.beginPath();
      ctx.moveTo(at, 0);
      ctx.lineTo(at, h);
      ctx.moveTo(0, at);
      ctx.lineTo(w, at);
      ctx.stroke();
    }
  }, {roughness: 0.45, metalness: 0.3});
  group.add(kit.solid(sheet(circle(r - 0.9, 40)), mesh, 0, length - 1.2, 0));
  return group;
}

export function buildUltrasonicSensor(kit: SceneKit, def: AdvancedComponentDefinition, wireLegs: boolean): Group {
  const {centerX, width, front} = bodyBounds(def);
  const pins = def.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  const group = modulePosts(kit, pins, wireLegs, {top: BOTTOM + PINS, bend: UPRIGHT_PIN_TIP_MM});
  // The board as it lies, its lower edge toward +z, then stood up on that edge.
  const board = new Group();
  board.position.set(centerX, BOTTOM + HEIGHT / 2, UPRIGHT_FACE_MM);
  board.rotation.x = Math.PI / 2;
  const spots = pins.map(({x}) => ({x: x - centerX, z: HEIGHT / 2 - PINS}));
  const names = def.pinLabels ?? [];
  board.add(moduleJoints(kit, spots), buildPcb(kit, {
    key: ["hc-sr04", ...names].join("|"), mask: def.bodyColor ?? "#1a4fa0", outline: rectangle(width, HEIGHT, 0.4, {steps: 2}),
    drills: [-1, 1].flatMap(x => [-1, 1].map(z => ({x: x * 20.9, z: z * 8.4, r: 0.95, ring: 0.35}))),
    print: print => {
      printPads(print, spots);
      print.text("HC-SR04", 0, 0.4, 8.6, 2, {weight: "700"});
      spots.forEach(({x, z}, i) => print.text(names[i] ?? "", x, z - 1.8, 2.3, 1));
      print.text("T", -20.9, 0, 2.4, 2, {weight: "700"});
      print.text("R", 20.9, 0, 2.4, 2, {weight: "700"});
    },
  }));
  const on = new BoardParts(kit, board);
  for (const side of [-1, 1]) on.at(side * 13, 0).add(transducer(kit, front - UPRIGHT_FACE_MM));
  on.canCrystal(0, -5.4, 0, "4.000", [8.8, 3.6, 3]);
  on.small("rc", 90, [-3.4, 3.6], [3.4, 3.6]);
  on.finish("hc-sr04");
  return group.add(board);
}
