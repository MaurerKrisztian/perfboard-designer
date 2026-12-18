import {DRILL_MM} from "../board-render";
import {BufferGeometry, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Shape, Vector3} from "three";

export const SURFACE_LIFT = 0.015;
export const HOLE_RADIUS = DRILL_MM / 2;
export const PAD_RADIUS = 0.95;

export function roundedRect(width: number, depth: number, radius: number): Shape {
  const x = -width / 2, y = -depth / 2;
  const shape = new Shape();
  if (!radius) {
    shape.moveTo(x, y);
    shape.lineTo(x + width, y);
    shape.lineTo(x + width, y + depth);
    shape.lineTo(x, y + depth);
    shape.closePath();
    return shape;
  }
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export function instanced(geometry: BufferGeometry, material: MeshBasicMaterial | MeshStandardMaterial, positions: Vector3[]): InstancedMesh {
  const mesh = new InstancedMesh(geometry, material, positions.length);
  const matrix = new Matrix4();
  positions.forEach((position, i) => mesh.setMatrixAt(i, matrix.makeTranslation(position.x, position.y, position.z)));
  mesh.receiveShadow = true;
  return mesh;
}
