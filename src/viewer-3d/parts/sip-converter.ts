import {Group, Vector3} from "three";
import type {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit, textPlane} from "../scene-kit";
import {drum, loft, rectangle} from "../shapes";
import {addLeads, addTopLabel, bodyBounds} from "./part-geometry";

/** Potted SIP converters, with a dot on the marked face at pin 1. */
export function buildSipConverter(kit: SceneKit, def: AdvancedComponentDefinition): Group {
  const isolated = def.pinOffsets.length === 4;
  const height = isolated ? 10.16 : 10.4;
  const group = new Group();
  const {centerX, centerZ, front, width, depth} = bodyBounds(def);
  addLeads(group, kit, def.pinOffsets, 0.6, 0.5, 0.25);
  const shell = kit.paint(def.bodyColor ?? "#26282c", 0.55);
  // Its corners reach half a millimetre lower than what it's filled with.
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    group.add(kit.box(0.8, 0.6, 0.8, shell, new Vector3(centerX + x * (width / 2 - 0.42), 0.3, centerZ + z * (depth / 2 - 0.42)), 0.05));
  }
  group.add(kit.solid(loft(rectangle(width, depth, 0.3), [[0.51, 0.1], [0.65, 0], [height - 0.25, 0], [height, 0.25]]), shell, centerX, 0, centerZ));
  addTopLabel(group, isolated ? "MORNSUN" : "RECOM", 7.8, 1.9, new Vector3(centerX, height + 0.02, centerZ), "#5a5f67");
  const mark = (text: string, w: number, h: number, y: number) => {
    const label = textPlane(text, w, h, "#e2e6ea");
    label.position.set(centerX, y, front + 0.02);
    group.add(label);
  };
  mark(def.fallbackLabel, width - 2, 1.9, 6.9);
  mark(isolated ? "1 W" : "0.5 A", 5, 1.3, 4.9);
  group.add(kit.solid(drum(0.4, 0.04, {chamfer: 0}).rotateX(Math.PI / 2), kit.paint("#e2e6ea", 0.6), def.pinOffsets[0].dx * PITCH, 1.9, front));
  return group;
}
