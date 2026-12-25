import {Group} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {Gap, tray} from "../moulding";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {loft, rectangle} from "../shapes";
import {bodyBounds} from "./part-geometry";

const HEIGHT = 7, FLOOR = 1.5, PIN_TOP = 6;
// The slots a plug's ribs slide down: in the back wall by the first and last pins, and in each end.
const SLOT = 1.5, SLOT_FOOT = 2.7;
const WALLS = {front: 0.42, back: 0.75, left: 0.6, right: 0.6};

// A JST XH header: a thin-walled nylon shroud, open at the top, with the square pins standing in it.
export function buildJstXh(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const pins = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  const inside = bounds.back + WALLS.back;
  const gaps: Gap[] = [
    ...[pins[0], pins[pins.length - 1]].map(({x}) => ({side: "back" as const, from: x - SLOT / 2, to: x + SLOT / 2, top: SLOT_FOOT})),
    ...(["left", "right"] as const).map(side => ({side, from: inside, to: inside + SLOT, top: SLOT_FOOT})),
  ];
  group.add(kit.solid(tray(bounds, HEIGHT, FLOOR, WALLS, {gaps}), kit.paint("#e9debd", 0.5)));
  const post = loft(rectangle(0.64, 0.64), [[LEAD_TIP_Y, 0.18], [LEAD_TIP_Y + 0.5, 0], [PIN_TOP - 0.5, 0], [PIN_TOP, 0.18]]);
  for (const {x, z} of pins) group.add(kit.solid(post, kit.leadMaterial, x, 0, z));
  return group;
}
