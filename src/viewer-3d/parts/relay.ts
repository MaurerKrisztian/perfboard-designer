import {Group, MeshStandardMaterial} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {ink, LABEL_FONT, paintedTexture, SceneKit} from "../scene-kit";
import {drum, loft, pipe, rectangle, sheet, shrink} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";

const CASE = "#1c548c", PRINT = "#e6eff8";
// mm over the board: the base's underside, where the case meets it, and the case's top.
const LEVEL = {base: 0.4, joint: 1.05, top: 11.9};
// How far in from the case's sides its flat top starts, past its rounded edges and its draft.
const EDGE = 0.7;

// The top's print, as the 2D artwork has it (its numbers are the artwork's, 0.0508 mm each): the type,
// its contacts and its value, the coil and contacts as a circuit, and a bar over pin 1.
const topPrint = (note: string) => paintedTexture(1140, 510, (ctx, w, h) => {
  ctx.fillStyle = ink(CASE);
  ctx.fillRect(0, 0, w, h);
  const inset = EDGE / 0.0508;
  ctx.scale(w / (404 - 2 * inset), h / (199 - 2 * inset));
  ctx.translate(-inset, -inset);
  ctx.fillStyle = ctx.strokeStyle = ink(PRINT);
  ctx.font = `700 38px ${LABEL_FONT}`;
  ctx.fillText("G5V-2", 44, 72);
  ctx.font = `500 23px ${LABEL_FONT}`;
  ctx.fillText(note, 46, 106, 300);
  ctx.fillRect(20, 136, 12, 40);
  ctx.lineWidth = 3.5;
  ctx.strokeRect(58, 144, 32, 20);
  const line = (...points: [number, number][]) => {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
  };
  line([40, 154], [58, 154]);
  line([90, 154], [108, 154]);
  // Each pole's arm, resting on its normally closed contact.
  for (const x of [136, 226]) {
    line([x, 154], [x + 28, 154], [x + 54, 141]);
    line([x + 46, 138], [x + 74, 138]);
    line([x + 46, 166], [x + 74, 166]);
  }
});

// A G5V-2 signal relay: a moulded case dropped over its base and sealed to it with resin, on two rows of pins.
export function buildRelay(kit: SceneKit, definition: AdvancedComponentDefinition, value?: string): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const {base, joint, top} = LEVEL;
  const plastic = kit.paint(CASE, 0.42), resin = kit.paint("#17191d", 0.35);
  const plan = rectangle(width, depth, 0.85);
  // Straight up from its lip, with a little draft and rounded edges, its printed top a face of its own.
  const cover = loft(plan, [
    [joint, 0.12], [joint + 0.12, 0], [joint + 0.7, 0], [joint + 0.82, 0.1], [top - 0.65, 0.2], [top - 0.3, 0.27], [top - 0.1, 0.42], [top, EDGE],
  ], {openTop: true});
  const print = new MeshStandardMaterial({map: topPrint(value ? `DPDT  ${value}` : "DPDT"), roughness: 0.42, envMapIntensity: 0.75});
  group.add(kit.solid(cover, plastic, centerX, 0, centerZ), kit.solid(sheet(shrink(plan, EDGE)), print, centerX, top, centerZ));
  // The base, a line of dark resin showing round it, on feet that keep it off the board.
  group.add(kit.solid(loft(rectangle(width - 0.5, depth - 0.5, 0.5), [[base, 0.1], [base + 0.1, 0], [joint + 0.05, 0]]), resin, centerX, 0, centerZ));
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    group.add(kit.solid(drum(0.55, base + 0.05, {segments: 16}), resin, centerX + x * (width / 2 - 1.6), 0, centerZ + z * (depth / 2 - 3.6)));
  }
  // The nib over its vent, cut off once the board's been washed.
  const [nibX, nibZ] = [centerX + width / 2 - 1.9, centerZ - depth / 2 + 1.9];
  group.add(kit.solid(pipe(0.62, 0.28, 0.35, {segments: 20}), plastic, nibX, top - 0.05, nibZ));
  group.add(kit.solid(drum(0.3, 0.12, {chamfer: 0, segments: 12}), resin, nibX, top, nibZ));
  addLeads(group, kit, definition.pinOffsets, base + 0.3, 0.6, 0.35);
  return group;
}
