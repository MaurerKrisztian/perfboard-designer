import {Group, RingGeometry, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {ink, LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {drum, reshaped} from "../shapes";
import {bodyBounds} from "./part-geometry";

const RADIUS = 2.55, FACE = 2.44;

// Its face, in mm from the middle: metal laid over the orange sensing layer in two combs whose teeth lie
// between each other's, leaving a track of it winding between them.
function paintFace(ctx: CanvasRenderingContext2D, width: number) {
  ctx.scale(width / FACE / 2, width / FACE / 2);
  ctx.translate(FACE, FACE);
  const disc = (x: number, z: number, radius: number, color: string) => {
    ctx.fillStyle = ink(color);
    ctx.beginPath();
    ctx.arc(x, z, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  disc(0, 0, FACE * 1.5, "#dfb774");
  disc(0, 0, 2.14, "#b9571f");
  disc(0, 0, 2.02, "#eadbb9");
  // Where each lead's end is painted onto its comb.
  for (const side of [-1, 1]) {
    disc(side * 1.7, 0, 0.27, "#a9a79f");
    disc(side * 1.7, 0, 0.2, "#d3d3cf");
  }
  const rows = 7, pitch = 0.5;
  const reach = (row: number) => Math.min(1.24, Math.sqrt(1.72 ** 2 - ((row - 3) * pitch) ** 2));
  ctx.strokeStyle = ink("#c25d22");
  ctx.lineWidth = 0.24;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-FACE * 0.6, -3 * pitch);
  for (let row = 0; row < rows - 1; row++) {
    const x = (row % 2 ? -1 : 1) * Math.min(reach(row), reach(row + 1));
    ctx.lineTo(x, (row - 3) * pitch);
    ctx.lineTo(x, (row - 2) * pitch);
  }
  ctx.lineTo(FACE * 0.6, 3 * pitch);
  ctx.stroke();
}

/** A photoresistor: a disc of ceramic lying on its leads, its sensing face under clear lacquer. */
export function buildLdr(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {centerX, centerZ} = bodyBounds(definition);
  const bottom = 1.8, height = 1.8;
  group.add(kit.solid(drum(RADIUS, height, {chamfer: 0.14, base: 0.25, segments: 44}), kit.paint("#dfb774", 0.5), centerX, bottom, centerZ));
  // The lacquer lies in a shallow cushion over it.
  const cushion = reshaped(new RingGeometry(0, FACE, 44, 6).rotateX(-Math.PI / 2), p => {
    p.y = 0.24 * (1 - (Math.hypot(p.x, p.z) / FACE) ** 5) - 0.01;
  });
  group.add(kit.solid(cushion, kit.printed("ldr-face", 512, 512, paintFace, {roughness: 0.14}), centerX, bottom + height, centerZ));

  const glue = kit.paint("#c9a05c", 0.4);
  definition.pinOffsets.forEach(({dx, dy}, i) => {
    const x = dx * PITCH, z = dy * PITCH, foot = centerX + (i ? 1.7 : -1.7);
    group.add(kit.solid(drum(0.52, 0.3, {chamfer: 0.1, base: 0.18, segments: 14}), glue, foot, bottom - 0.16, centerZ));
    group.add(kit.lead([new Vector3(x, LEAD_TIP_Y, z), new Vector3(x, 0.35, z), new Vector3(foot, bottom - 0.25, centerZ), new Vector3(foot, bottom + 0.3, centerZ)], 0.25));
  });
  return group;
}
