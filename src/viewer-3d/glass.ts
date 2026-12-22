import {EdgesGeometry, LineBasicMaterial, LineSegments, Material, Mesh, Object3D} from "three";

// A part seen through, to look and work under it: its body turned to glass with its edges drawn,
// its pins (`isPin`) left as they are. Its shapes stay, so it's still picked and lit by them.

const GLASS_OPACITY = 0.13;
// Edges only of what's at least this big across (mm): a module's board, not each of its solder dots.
const EDGED_FROM = 5;

/** Turns `part` to glass. Returns a function that puts it back as it was. */
export function turnToGlass(part: Object3D, isPin: (material: Material | Material[]) => boolean): () => void {
  const copies = new Map<Material, Material>();
  const glassOf = (material: Material): Material => {
    let copy = copies.get(material);
    if (!copy) {
      copy = material.clone();
      copy.transparent = true;
      copy.opacity = material.opacity * GLASS_OPACITY;
      copy.depthWrite = false;
      copies.set(material, copy);
    }
    return copy;
  };
  const bodies: Mesh[] = [];
  part.traverse(child => {
    const mesh = child as Mesh;
    if (mesh.isMesh && !mesh.userData.mark && !isPin(mesh.material)) bodies.push(mesh);
  });
  const edgePaint = new LineBasicMaterial({color: "#cbd5e1", transparent: true, opacity: 0.6});
  const undo = bodies.map(mesh => {
    const {material, castShadow} = mesh;
    mesh.material = Array.isArray(material) ? material.map(glassOf) : glassOf(material);
    // Its shadow would darken what it's meant to show.
    mesh.castShadow = false;
    mesh.userData.glass = true;
    let edges: LineSegments | undefined;
    mesh.geometry.computeBoundingSphere();
    const scale = Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z);
    const flat = !Array.isArray(material) && material.transparent;
    if (!flat && (mesh.geometry.boundingSphere?.radius ?? 0) * 2 * scale >= EDGED_FROM) {
      edges = new LineSegments(new EdgesGeometry(mesh.geometry, 30), edgePaint);
      edges.userData.mark = true;
      edges.raycast = () => undefined;
      mesh.add(edges);
    }
    return () => {
      mesh.material = material;
      mesh.castShadow = castShadow;
      delete mesh.userData.glass;
      edges?.removeFromParent();
      edges?.geometry.dispose();
    };
  });
  return () => {
    undo.forEach(restore => restore());
    copies.forEach(copy => copy.dispose());
    edgePaint.dispose();
  };
}
