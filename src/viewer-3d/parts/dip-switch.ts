import {Group, Mesh} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {fitFont, ink, PITCH, SceneKit} from "../scene-kit";
import {loft, prism, rectangle, sheet} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";

// A DIP switch: a red moulded body, its top sunk along the row of slots, a white slider down in each
// with its nib standing out, all of them off as the artwork has them, and its print.
export function buildDipSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, left, back, centerX, centerZ} = bodyBounds(definition);
  const bottom = 0.5, top = 5, sunk = top - 0.35, floor = top - 1.35;
  const red = kit.paint("#b5282e", 0.42), cream = kit.paint("#f5efe2", 0.45);
  const at = (mesh: Mesh, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
  };
  const columns = [...new Set(definition.pinOffsets.map(({dx}) => dx * PITCH - centerX))].sort((a, b) => a - b);
  const channel = [width - 1.4, 4.5] as const, slot = [1.55, 3.9] as const;

  const body = rectangle(width, depth, 0.3, {steps: 3});
  at(kit.solid(loft(body, [[0, 0.24], [0.15, 0.12], [1.2, 0.12], [1.3, 0], [top - bottom - 0.22, 0], [top - bottom, 0.22]], {holes: [rectangle(...channel, 0.2, {steps: 2})]}), red), bottom);
  at(kit.solid(prism(rectangle(...channel), sunk - floor + 0.3, {chamfer: 0, holes: columns.map(x => rectangle(...slot, 0.15, {x, steps: 1}))}), red), floor - 0.3);
  at(kit.solid(prism(rectangle(channel[0] + 0.2, channel[1] + 0.2), floor - bottom - 0.5, {chamfer: 0}), kit.paint("#141618", 0.6)), bottom + 0.4);
  for (const x of columns) {
    at(kit.solid(prism(rectangle(slot[0] - 0.12, 2.5), 0.3, {chamfer: 0.05}), cream), floor - 0.1, x, 0.62);
    at(kit.solid(loft(rectangle(1.2, 1.6, 0.35, {steps: 3}), [[0, 0], [top - floor + 0.2, 0.06], [top - floor + 0.45, 0.13], [top - floor + 0.55, 0.28]]), cream), floor + 0.15, x, 0.88);
  }

  const print = kit.printed(`dip-switch:${columns.length}`, width * 40, depth * 40, (ctx, w, h) => {
    ctx.scale(w / width, h / depth);
    ctx.fillStyle = ink("#fbeaea");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitFont(ctx, "ON", 3, 1.35, "700");
    ctx.fillText("ON", columns[0] + centerX - left + 0.35, 1.5);
    fitFont(ctx, "1", 2, 1.35, "700");
    columns.forEach((x, i) => ctx.fillText(String(i + 1), x + centerX - left, depth - 1.4));
  }, {transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4});
  const face = new Mesh(sheet(rectangle(width, depth), [rectangle(...channel)]), print);
  face.position.set(left + width / 2, top + 0.01, back + depth / 2);
  group.add(face);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.4, 0.5, 0.35);
  return group;
}
