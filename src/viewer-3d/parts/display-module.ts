import {Vector3} from "three";
import {ink, SceneKit} from "../scene-kit";
import {prism, rectangle, sheet, strip} from "../shapes";
import {ModuleLook} from "./custom-module";
import {Drill} from "./pcb";

// The display modules' screens, each lit and showing something, on its own board.

// A 5 × 7 dot-matrix font for what they show: a row of dots to a number.
const GLYPHS: Record<string, readonly number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 14], I: [14, 4, 4, 4, 4, 4, 14],
  N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], 2: [14, 17, 1, 6, 8, 16, 31], 4: [2, 6, 10, 18, 31, 2, 2], 6: [6, 8, 16, 30, 17, 17, 14],
  ".": [0, 0, 0, 0, 0, 12, 12], "°": [12, 18, 12, 0, 0, 0, 0],
};

// `text` in dots of `dot`, the font's own gap between letters.
function dotText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, dot: number) {
  Array.from(text).forEach((letter, i) => GLYPHS[letter]?.forEach((bits, row) => {
    for (let col = 0; col < 5; col++) if (bits >> (4 - col) & 1) ctx.fillRect(x + (i * 6 + col) * dot, y + row * dot, dot * 0.88, dot * 0.88);
  }));
}

/** A lit screen lying on something: `paint` draws what it shows. */
function litScreen(kit: SceneKit, key: string, [width, depth]: readonly [number, number], glow: number, paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const ppm = Math.min(48, 1600 / width);
  const material = kit.printed(`screen:${key}`, width * ppm, depth * ppm, paint, {roughness: 0.14, envMapIntensity: 0.15, emissive: "#ffffff", emissiveIntensity: glow});
  material.emissiveMap = material.map;
  return kit.solid(sheet(rectangle(width, depth)), material);
}

const holes = (r: number, x: number, z: number): Drill[] => [-1, 1].flatMap(sx => [-1, 1].map(sz => ({x: sx * x, z: sz * z, r, ring: 0.4})));

/** A 0.96" OLED: two sheets of black glass, the upper one short of the ledge its driver and its ribbon are
 *  bonded to, with a two-colour picture. */
export const OLED: ModuleLook = {
  drills: holes(1.1, 11.6, 11.8),
  parts(on) {
    const {kit} = on;
    const glass = kit.standard("oled-glass", {color: "#07080b", roughness: 0.08, envMapIntensity: 0.35});
    const panel = on.at(0, 0);
    panel.add(kit.box(26.6, 0.5, 18.6, glass, new Vector3(0, 0.3, 0.95), 0.08));
    panel.add(kit.box(26.6, 0.48, 14.6, glass, new Vector3(0, 0.79, -1.05), 0.08));
    panel.add(kit.box(19, 0.22, 1.1, kit.paint("#3a4048", 0.2), new Vector3(0, 0.66, 7.4), 0));
    panel.add(kit.solid(strip([
      [new Vector3(0, 0.62, 8.5), 13], [new Vector3(0, 0.62, 10.5), 13], [new Vector3(0, 0.08, 10.9), 11], [new Vector3(0, 0.08, 13), 11],
    ], 0.1, new Vector3(1, 0, 0), 0.25), kit.paint("#a3621f", 0.35)));
    const screen = litScreen(kit, "oled", [21.8, 11], 1, (ctx, w, h) => {
      const dot = w / 128;
      ctx.fillStyle = "#030406";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f3c63a";
      dotText(ctx, "PERFBOARD", 3 * dot, 4 * dot, dot);
      // A battery, three parts full.
      for (const [x, y, width, height] of [[108, 4, 17, 1], [108, 10, 17, 1], [108, 4, 1, 7], [124, 4, 1, 7], [125, 6, 2, 3], [110, 6, 10, 3]]) ctx.fillRect(x * dot, y * dot, width * dot, height * dot);
      ctx.fillStyle = "#5fd0f5";
      dotText(ctx, "24.6°C", 3 * dot, 21 * dot, dot * 2);
      for (let i = 0; i < 122; i++) {
        const y = 53 - Math.round(5 * Math.sin(i / 11) + 3 * Math.sin(i / 4.3));
        ctx.fillRect((3 + i) * dot, y * dot, dot, dot * 1.6);
      }
      for (let i = 0; i < 5; i++) ctx.fillRect((86 + i * 8) * dot, (36 - i * 3 - i % 2 * 2) * dot, 5 * dot, (3 + i * 3 + i % 2 * 2) * dot);
    });
    screen.position.set(0, 1.04, -0.3);
    panel.add(screen);
  },
};

/** A two-line character LCD: a black steel frame folded over its glass, which shows white on blue. */
export const CHARACTER_LCD: ModuleLook = {
  drills: holes(1.5, 37.5, 15.5),
  print: print => print.text("LCD 1602", 27.5, 16.2, 14, 1.6),
  parts(on) {
    const {kit} = on;
    const [width, depth, height] = [71.3, 26.4, 6.8];
    const window = rectangle(64.5, 14.4, 0.5);
    const frame = kit.paint("#1b1d20", 0.34), rim = 1.1;
    const body = on.at(0, 1);
    body.add(kit.solid(prism(rectangle(width, depth, 0.5), height - rim, {chamfer: 0, base: 0.1}), frame));
    body.add(kit.solid(prism(rectangle(width, depth, 0.5), rim, {chamfer: 0.4, base: 0, holes: [window]}), frame, 0, height - rim, 0));
    // The tabs that hold it to the board, twisted over beside it.
    for (const side of [-1, 1]) for (const x of [-26, -9, 9, 26]) {
      const tab = kit.box(2.6, 0.5, 1.1, frame, new Vector3(x, 0.25, side * (depth / 2 + 0.25)), 0);
      tab.rotation.y = 0.35;
      body.add(tab);
    }
    const screen = litScreen(kit, "lcd", [64.5, 14.4], 0.55, (ctx, w, h) => {
      const mm = w / 64.5;
      ctx.fillStyle = ink("#1737b8");
      ctx.fillRect(0, 0, w, h);
      const dot = 0.62 * mm;
      ["PERFBOARD", "DESIGNER"].forEach((line, row) => {
        for (let col = 0; col < 16; col++) {
          const [x, y] = [(4.3 + col * 3.52) * mm, (1.35 + row * 6.1) * mm];
          ctx.fillStyle = "#2349d6";
          ctx.fillRect(x - dot * 0.15, y - dot * 0.15, dot * 5.2, dot * 8.2);
          ctx.fillStyle = "#f2f6ff";
          dotText(ctx, line[col] ?? "", x, y, dot);
        }
      });
    });
    screen.position.y = height - rim + 0.05;
    body.add(screen);
    // The backlight's leads, at the side it shines in from.
    for (const z of [-1.4, 1.4]) body.add(kit.box(1.6, 0.35, 1, kit.metal("tin"), new Vector3(width / 2 + 1, 0.18, z), 0));
  },
};
