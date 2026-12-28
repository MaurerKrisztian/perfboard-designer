import {Group, Material, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition, PinOffset} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit, textPlane} from "../scene-kit";
import {drum, loft, rectangle} from "../shapes";

export function bodyBounds(definition: AdvancedComponentDefinition) {
  const points = definition.bodyOutline ?? definition.pinOffsets;
  const padding = definition.bodyOutline ? 0 : PITCH * 0.5;
  const left = Math.min(...points.map(point => point.dx * PITCH)) - padding;
  const right = Math.max(...points.map(point => point.dx * PITCH)) + padding;
  const back = Math.min(...points.map(point => point.dy * PITCH)) - padding;
  const front = Math.max(...points.map(point => point.dy * PITCH)) + padding;
  return {left, right, back, front, width: right - left, depth: front - back, centerX: (left + right) / 2, centerZ: (back + front) / 2};
}

/** A straight stamped pin from `top` down through its hole, its tip drawn to a point. */
export function pin(kit: SceneKit, x: number, z: number, top: number, width = 0.6, depth = 0.4, material: Material = kit.leadMaterial): Mesh {
  const taper = Math.min(width, depth) * 0.32;
  return kit.solid(loft(rectangle(width, depth), [[LEAD_TIP_Y, taper], [LEAD_TIP_Y + 0.5, 0], [top, 0]]), material, x, 0, z);
}

export function addLeads(group: Group, kit: SceneKit, offsets: PinOffset[], top: number, width = 0.6, depth = 0.4): void {
  for (const offset of offsets) group.add(pin(kit, offset.dx * PITCH, offset.dy * PITCH, top, width, depth));
}

/** An upright cylinder round `center`, its rims just broken. */
export function cylinder(radius: number, height: number, material: Material, center: Vector3, chamfer = Math.min(0.12, radius * 0.15)): Mesh {
  return new Mesh(drum(radius, height, {chamfer}).translate(0, -height / 2, 0), material).translateX(center.x).translateY(center.y).translateZ(center.z);
}

/** Print on a face looking up. */
export function addTopLabel(group: Group, text: string, width: number, height: number, position: Vector3, color = "#e2e8f0"): void {
  const label = textPlane(text, width, height, color);
  label.rotation.x = -Math.PI / 2;
  label.position.copy(position);
  group.add(label);
}
