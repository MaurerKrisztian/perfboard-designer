import {BufferGeometry, EdgesGeometry, Float32BufferAttribute, LineBasicMaterial, LineSegments, Material, Mesh, Object3D} from "three";
import {outlinedPieces} from "./merge-meshes";

// A part seen through, to look and work under it: its body turned to glass with its edges drawn,
// its pins (`isPin`) left as they are. Its shapes stay, so it's still picked and lit by them.

const GLASS_OPACITY = 0.13;

// The edges of a merged mesh's big pieces, each on its own: two that touch keep their own edges.
function edgesOf(mesh: Mesh): BufferGeometry | undefined {
  const positions: number[] = [];
  for (const piece of outlinedPieces(mesh)) {
    const edges = new EdgesGeometry(piece, 30);
    positions.push(...Array.from(edges.getAttribute("position").array));
    edges.dispose();
  }
  if (!positions.length) return undefined;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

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
    const outline = edgesOf(mesh);
    if (outline) {
      edges = new LineSegments(outline, edgePaint);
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
