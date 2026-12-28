import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LABEL_FONT, PITCH, SceneKit} from "../scene-kit";
import {arc, circle, lathe, Outline, prism, rectangle, sheet, strip} from "../shapes";
import {bodyBounds, pin} from "./part-geometry";

const BASE = 1.6, CELL = 3.2, CELL_RADIUS = 10, WALL_TOP = 4.4;
const ACROSS = new Vector3(0, 0, 1);

// Open CR2032 holder: a round moulded base with a wall most of the way round the cell, and a spring clip
// over the cell from the + side, standing on a tab of the base (none on the footprint from before, drawn round).
export function buildCoinCellHolder(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {left, right, width, depth, centerZ: z} = bodyBounds(definition);
  const plastic = kit.blackPlasticMaterial, spring = kit.metal("nickel");
  const radius = Math.min(width, depth) / 2, tabbed = width > depth + 1;
  const centerX = tabbed ? right - radius : (left + right) / 2, cellX = tabbed ? centerX : centerX + 0.4, bed = BASE + 0.4;
  const [plus, minus] = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));

  group.add(kit.solid(prism(circle(radius, 48), BASE, {chamfer: 0.2, base: 0.1}), plastic, centerX, 0, z));
  if (tabbed) {
    const inner = centerX - Math.sqrt((radius - 0.4) ** 2 - 3.75 ** 2);
    group.add(kit.solid(prism(rectangle(inner - left, 7.5), BASE, {chamfer: 0.2, base: 0.1}), plastic, (left + inner) / 2, 0, z));
  }
  // The wall: gaps for the clip on the left and for a fingertip on the right.
  const outer = radius - 0.25;
  for (const [from, to] of [[32, 162], [198, 328]]) {
    const inside: Outline = arc(cellX - centerX, 0, CELL_RADIUS + 0.2, to, from, 24);
    group.add(kit.solid(prism([...arc(0, 0, outer, from, to, 24), ...inside], WALL_TOP - BASE + 0.1, {chamfer: 0.15, base: 0}), plastic, centerX, BASE - 0.1, z));
  }

  // The cell: its can, + up, crimped over the grommet round the smaller - cap under it.
  const can = kit.metal("tin", 0.28);
  group.add(kit.solid(lathe([[0, 0], [8.8, 0], [9, 0.2], [9, 0.6]], {segments: 48}), can, cellX, bed, z));
  group.add(kit.solid(lathe([[9, 0.45], [9.4, 0.45], [9.7, 0.6]], {segments: 48}), plastic, cellX, bed, z));
  group.add(kit.solid(lathe([[9.55, 0.4], [9.85, 0.5], [CELL_RADIUS, 0.8], [CELL_RADIUS, CELL - 0.3], [CELL_RADIUS - 0.3, CELL], [CELL_RADIUS - 0.9, CELL]], {segments: 48}), can, cellX, bed, z));
  const face = kit.printed("coin-cell", 1024, 1024, printFace, {metalness: 1, roughness: 0.3, envMapIntensity: 1});
  group.add(kit.solid(sheet(circle(CELL_RADIUS - 0.9, 48)), face, cellX, bed + CELL, z));

  // The clip, up from the + pin and over the cell, its tip pressing on it.
  const over = bed + CELL + 0.2, reach = 6.3, foot = plus.x + (tabbed ? 0 : -0.7);
  group.add(kit.solid(strip([
    [new Vector3(foot, 0.4, z), 4], [new Vector3(foot, over + 0.55, z), 4], [new Vector3(plus.x + reach - 1.6, over, z), 4], [new Vector3(plus.x + reach, over + 0.35, z), 1.2],
  ], 0.35, ACROSS, 0.5), spring));
  group.add(pin(kit, plus.x, plus.z, BASE * 0.5, 0.6, 0.4), pin(kit, minus.x, minus.z, BASE * 0.5, 0.6, 0.4));
  return group;
}

// The can's face: bare metal, its size and + pressed into it, clear of the clip.
function printFace(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const mm = w / 2 / (CELL_RADIUS - 0.9);
  ctx.scale(mm, mm);
  ctx.translate(w / 2 / mm, h / 2 / mm);
  ctx.fillStyle = "#b3b8be";
  ctx.fillRect(-w, -h, 2 * w, 2 * h);
  ctx.strokeStyle = "#8d939b";
  ctx.lineWidth = 0.12;
  ctx.beginPath();
  ctx.arc(0, 0, 8.3, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#4a5058";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 2.9px ${LABEL_FONT}`;
  ctx.fillText("CR2032", 2.2, -0.1);
  ctx.font = `700 4px ${LABEL_FONT}`;
  ctx.fillText("+", 2.2, 4);
}
