import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {MODULE_BOARD_THICKNESS, MODULE_STANDOFF_MM, UPRIGHT_FACE_MM, UPRIGHT_PIN_TIP_MM, UprightProfile} from "../../parts/part-geometry";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {addTopLabel, bodyBounds} from "./part-geometry";

// A shared PCB and pins for custom and catalog modules. Add components to
// pcb in the flat board's frame, so the whole assembly turns together.

const DEFAULT_BOARD_COLOR = "#1f2937";
export const MODULE_BOARD_TOP = MODULE_STANDOFF_MM + MODULE_BOARD_THICKNESS;

// All module models share the same standoff and pin geometry.
export function modulePost(kit: SceneKit, group: Group, x: number, z: number, wireLegs: boolean, top = MODULE_BOARD_TOP + 1.1, bend = 0) {
  if (wireLegs) {
    const points = [new Vector3(x, LEAD_TIP_Y, z), new Vector3(x, top, z)];
    if (bend) points.push(new Vector3(x, top, z + bend));
    group.add(kit.lead(points));
    return;
  }
  const gold = kit.standard("gold-pin", {color: "#e0b54a", metalness: 1, roughness: 0.28});
  group.add(kit.box(PITCH - 0.06, MODULE_STANDOFF_MM, PITCH - 0.06, kit.blackPlasticMaterial, new Vector3(x, MODULE_STANDOFF_MM / 2, z)));
  group.add(kit.box(0.64, top - LEAD_TIP_Y, 0.64, gold, new Vector3(x, (top + LEAD_TIP_Y) / 2, z)));
  if (bend) group.add(kit.box(0.64, 0.64, Math.abs(bend), gold, new Vector3(x, top, z + bend / 2)));
}

// `label` is what's printed on the board: its name, unless the caller has its own markings.
// A socket may project past the PCB at the top of the artwork. Keep its overhang in the
// footprint but leave that much off the board itself.
export function buildModuleBoard(kit: SceneKit, def: AdvancedComponentDefinition, label: string, wireLegs: boolean, overhang = 0, upright?: UprightProfile) {
  const group = new Group();
  const pcb = upright ? new Group() : group;
  const solder = kit.standard("module-solder", {color: "#d7dbe0", metalness: 1, roughness: 0.22});
  const color = def.bodyColor ?? DEFAULT_BOARD_COLOR;
  const board = kit.standard(`custom-board:${color}`, {color, roughness: 0.45});
  const boardBottom = MODULE_STANDOFF_MM;
  const boardTop = MODULE_BOARD_TOP;

  for (const {dx, dy} of def.pinOffsets) {
    const x = dx * PITCH, z = dy * PITCH;
    modulePost(kit, group, x, z, wireLegs, upright?.bendHeightMm, upright ? upright.direction * UPRIGHT_PIN_TIP_MM : 0);
    const joint = kit.ball(new Vector3(x, boardTop, z), 0.8, solder);
    joint.scale.y = 0.45;
    pcb.add(joint);
  }

  const bounds = bodyBounds(def);
  pcb.add(kit.box(bounds.width, MODULE_BOARD_THICKNESS, bounds.depth - overhang, board,
    new Vector3(bounds.centerX, boardBottom + MODULE_BOARD_THICKNESS / 2, bounds.centerZ + overhang / 2)));
  const labelWidth = Math.max(2, bounds.width * 0.8);
  if (label) addTopLabel(pcb, label, labelWidth, Math.min(2.4, bounds.depth * 0.5), new Vector3(bounds.centerX, boardTop + 0.01, bounds.centerZ), "#f1f5f9");
  if (upright) {
    group.add(pcb);
    pcb.rotation.x = upright.direction * Math.PI / 2;
    pcb.position.set(0, upright.bendHeightMm, upright.direction * (UPRIGHT_FACE_MM - boardTop));
  }
  return {group, pcb};
}
