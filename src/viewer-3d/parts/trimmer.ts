import {Group, Mesh, PlaneGeometry} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {fitFont, ink, SceneKit, textPlane} from "../scene-kit";
import {circle, drum, lathe, loft, prism, rectangle, sheet} from "../shapes";
import {screwHead} from "./hardware";
import {addLeads, bodyBounds} from "./part-geometry";

// A multi-turn trimmer (a 3296W): a blue moulded box standing on small feet, sealed underneath with
// resin round its pins, its brass screw down in a well at one end of the top.
export function buildTrimmer(kit: SceneKit, definition: AdvancedComponentDefinition, value?: string): Group {
  const group = new Group();
  const {left, width, depth, centerX, centerZ, front} = bodyBounds(definition);
  const bottom = 0.5, top = bottom + 10;
  const blue = kit.paint("#1a63ad", 0.42), brass = kit.metal("brass");

  // The box, its top laid on round the well that holds the screw, and the resin flush with its bottom.
  const edge = 0.22, corner = 0.35, well = 1.55, wellDepth = 1.1, screwX = left + 2.15;
  const sides = loft(rectangle(width, depth, corner, {steps: 3}), [[0, 0.1], [0.1, 0], [top - bottom - edge, 0], [top - bottom, edge]], {openTop: true});
  group.add(kit.solid(sides, blue, centerX, bottom, centerZ));
  const wellAt = circle(well, 28).map(p => p.setX(p.x + screwX - centerX));
  const lid = rectangle(width - 2 * edge + 0.01, depth - 2 * edge + 0.01, corner - edge, {steps: 3});
  group.add(kit.solid(sheet(lid, [wellAt]), blue, centerX, top, centerZ));
  group.add(kit.solid(lathe([[well, 0], [well, -wellDepth], [0, -wellDepth]], {segments: 28}), blue, screwX, top, centerZ));
  group.add(kit.solid(prism(rectangle(width - 1.1, depth - 1.1), 0.5, {chamfer: 0}), kit.paint("#2c3946", 0.35), centerX, bottom - 0.03, centerZ));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const foot = loft(rectangle(0.9, 0.7), [[0, 0.1], [0.55, 0]]);
    group.add(kit.solid(foot, blue, centerX + sx * (width / 2 - 0.6), 0, centerZ + sz * (depth / 2 - 0.5)));
  }

  const screw = screwHead(kit, 1.28, 0.95, brass, {turn: 0.7});
  screw.position.set(screwX, top - 1.05, centerZ);
  group.add(screw, kit.solid(drum(1.45, 0.12, {segments: 24}), brass, screwX, top - wellDepth, centerZ));

  // Its type and which way the screw turns it, as the artwork has them.
  const print = kit.printed("trimmer-top", 280, 224, (ctx, w, h) => {
    ctx.strokeStyle = ctx.fillStyle = ink("#e6f1fb");
    fitFont(ctx, "3296W", w * 0.94, h * 0.34, "700");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("3296W", w / 2, h * 0.3);
    ctx.lineWidth = h * 0.05;
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h * 0.72);
    ctx.lineTo(w * 0.84, h * 0.72);
    ctx.moveTo(w * 0.72, h * 0.6);
    ctx.lineTo(w * 0.84, h * 0.72);
    ctx.lineTo(w * 0.72, h * 0.84);
    ctx.stroke();
  }, {transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4});
  const onTop = new Mesh(new PlaneGeometry(4.5, 3.6), print);
  onTop.rotation.x = -Math.PI / 2;
  onTop.position.set(centerX + 1.95, top + 0.012, centerZ);
  group.add(onTop);

  const ohms = value ? parseComponentValue(value, "Ω") : undefined;
  const label = textPlane(ohms !== undefined ? formatComponentValue(ohms, "Ω") : value || "3296", width * 0.8, 2.4, "#eef5fc");
  label.position.set(centerX, bottom + 6.2, front + 0.012);
  group.add(label);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.5);
  return group;
}
