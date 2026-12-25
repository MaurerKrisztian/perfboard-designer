import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {fitFont, LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {loft, rectangle, strip} from "../shapes";
import {epoxy, inked, LASER} from "./packages";
import {bodyBounds} from "./part-geometry";

// What each corner of its top is marked with, as strokes in mm: its pins are +, −, ~ and ~.
const MARKS: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  "+": ctx => {
    ctx.moveTo(-0.5, 0);
    ctx.lineTo(0.5, 0);
    ctx.moveTo(0, -0.5);
    ctx.lineTo(0, 0.5);
  },
  "−": ctx => {
    ctx.moveTo(-0.5, 0);
    ctx.lineTo(0.5, 0);
  },
  "~": ctx => {
    ctx.moveTo(-0.55, 0.15);
    ctx.bezierCurveTo(-0.3, -0.45, 0.3, 0.45, 0.55, -0.15);
  },
};

/** A bridge rectifier in a four-legged DIP: a drafted block of epoxy, a formed leg out of its side by each
 *  corner. */
export function buildBridgeRectifier(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.5, height = 3.2, seam = 1.35;
  // Its two mould halves part where the legs come out.
  group.add(kit.solid(loft(rectangle(width, depth), [
    [0, 0.42], [0.18, 0.2], [seam - 0.12, 0.03], [seam - 0.12, 0], [seam + 0.12, 0], [seam + 0.12, 0.03], [height - 0.32, 0.26], [height, 0.62],
  ]), epoxy(kit), centerX, bottom, centerZ));

  const legs = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  for (const {x, z} of legs) {
    const side = Math.sign(x - centerX), y = bottom + seam;
    // Wide out of the body and down to the board, then narrow through its hole.
    group.add(kit.solid(strip([
      [new Vector3(centerX + side * (width / 2 - 0.5), y, z), 1.15], [new Vector3(x, y, z), 1.15], [new Vector3(x, 0.75, z), 1.15],
      [new Vector3(x, 0.4, z), 0.55], [new Vector3(x, LEAD_TIP_Y + 0.4, z), 0.55], [new Vector3(x, LEAD_TIP_Y, z), 0.34],
    ], 0.3, new Vector3(0, 0, 1), 0.3), kit.leadMaterial));
  }

  const labels = definition.pinLabels ?? [];
  const top = inked(width - 1.3, depth - 1.3, LASER, ctx => {
    ctx.lineWidth = 0.2;
    ctx.lineCap = "round";
    legs.forEach(({x, z}, i) => {
      ctx.save();
      ctx.translate((x < centerX ? -1 : 1) * (width / 2 - 1.35), z - centerZ);
      ctx.beginPath();
      MARKS[labels[i]]?.(ctx);
      ctx.stroke();
      ctx.restore();
    });
    fitFont(ctx, "DF10M", width - 1.9, 1.35, "700");
    ctx.fillText("DF10M", 0, -0.75);
    // The four diodes' square, on its corner.
    ctx.lineWidth = 0.16;
    ctx.beginPath();
    for (const [x, y] of [[0, 0.35], [0.95, 1.55], [0, 2.75], [-0.95, 1.55]]) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.stroke();
  });
  top.rotation.x = -Math.PI / 2;
  top.position.set(centerX, bottom + height + 0.012, centerZ);
  group.add(top);
  return group;
}
