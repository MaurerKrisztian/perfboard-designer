import {BufferGeometry, Material, Mesh, Object3D, Texture} from "three";

// Freeing what a piece of the scene holds on the GPU once it's gone: its geometries, materials and
// their textures, except what `keep` says is shared with the rest of the scene (the SceneKit's), and
// the marks drawn over it (board-marks.ts), which borrow its geometry and share their materials.

export function disposeObject(root: Object3D, keep: (resource: BufferGeometry | Material) => boolean = () => false) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  root.traverse(object => {
    const mesh = object as Mesh;
    if (!mesh.geometry || !mesh.material || mesh.userData.mark) return;
    if (!keep(mesh.geometry)) geometries.add(mesh.geometry);
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (!keep(material)) materials.add(material);
    }
  });
  const textures = new Set<Texture>();
  for (const material of materials) {
    const slots = material as unknown as Record<string, unknown>;
    for (const key of Object.keys(slots)) {
      const value = slots[key];
      if (value instanceof Texture) textures.add(value);
    }
    material.dispose();
  }
  geometries.forEach(geometry => geometry.dispose());
  textures.forEach(texture => texture.dispose());
}
