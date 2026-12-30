import {BufferAttribute, BufferGeometry, InstancedMesh, Material, Matrix3, Matrix4, Mesh, Object3D, Texture, Vector3} from "three";

// A part's model is put together from many small solids (a leg, a screw, a chip's body), each a mesh
// of its own as that's simple to write. Drawn that way each would be a draw call, hundreds for a dev
// board, so once a part is built everything on it made of one material becomes one mesh: a part is a
// handful of draw calls however much detail it has. What's see-through (a lens, a printed label)
// stays apart, as the renderer sorts it by distance.

// Solids at least this big across (mm) are outlined when their part is seen through (glass.ts): a
// module's board, not each of its solder joints. One that's nothing but edges (a thread, a knurl) says
// not to with its geometry's `userData.outline` false.
const OUTLINED_FROM = 5;

interface Piece {
  geometry: BufferGeometry;
  // The part of the geometry's triangles that's in this material.
  start: number;
  count: number;
  matrix: Matrix4;
}

const hasTexture = (material: Material) => Object.values(material).some(value => value instanceof Texture);

function mergePieces(material: Material, pieces: Piece[]): Mesh {
  const textured = hasTexture(material);
  const total = pieces.reduce((sum, piece) => sum + piece.geometry.getAttribute("position").count, 0);
  const positions = new Float32Array(total * 3), normals = new Float32Array(total * 3);
  const uvs = textured ? new Float32Array(total * 2) : undefined;
  const indices: number[] = [];
  const outlined: [number, number][] = [];
  const solids: [number, number][] = [];
  const p = new Vector3(), low = new Vector3(), high = new Vector3();
  const normalMatrix = new Matrix3();
  let base = 0;
  for (const {geometry, start, count, matrix} of pieces) {
    const position = geometry.getAttribute("position"), normal = geometry.getAttribute("normal"), uv = geometry.getAttribute("uv");
    normalMatrix.getNormalMatrix(matrix);
    low.setScalar(Infinity);
    high.setScalar(-Infinity);
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(matrix).toArray(positions, (base + i) * 3);
      low.min(p);
      high.max(p);
      p.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).normalize().toArray(normals, (base + i) * 3);
      if (uvs && uv) [uvs[(base + i) * 2], uvs[(base + i) * 2 + 1]] = [uv.getX(i), uv.getY(i)];
    }
    const from = indices.length;
    const corner = (i: number) => base + (geometry.index ? geometry.index.getX(i) : i);
    // A mirrored solid's triangles are turned back round to face out.
    const mirrored = matrix.determinant() < 0;
    for (let i = start; i < start + count; i += 3) {
      if (mirrored) indices.push(corner(i), corner(i + 2), corner(i + 1));
      else indices.push(corner(i), corner(i + 1), corner(i + 2));
    }
    if (geometry.userData.outline !== false && high.distanceTo(low) >= OUTLINED_FROM) outlined.push([from, indices.length - from]);
    solids.push([base, position.count]);
    base += position.count;
  }
  const merged = new BufferGeometry();
  merged.setAttribute("position", new BufferAttribute(positions, 3));
  merged.setAttribute("normal", new BufferAttribute(normals, 3));
  if (uvs) merged.setAttribute("uv", new BufferAttribute(uvs, 2));
  merged.setIndex(total > 65535 ? new BufferAttribute(new Uint32Array(indices), 1) : new BufferAttribute(new Uint16Array(indices), 1));
  const mesh = new Mesh(merged, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.outlined = outlined;
  mesh.userData.solids = solids;
  return mesh;
}

/** The solids a mesh was made of, each its own run [first, count] of the mesh's vertices: all of them for a
 *  mesh that wasn't merged. */
export function solidsOf(mesh: Mesh): [number, number][] {
  return mesh.userData.solids as [number, number][] | undefined ?? [[0, mesh.geometry.getAttribute("position").count]];
}

/** The big solids a merged mesh was made of, for outlining: each its own triangles of the mesh's. */
export function outlinedPieces(mesh: Mesh): BufferGeometry[] {
  const {geometry} = mesh;
  const index = geometry.index;
  if (!index) return [];
  return (mesh.userData.outlined as [number, number][] | undefined ?? []).map(([start, count]) => {
    const piece = new BufferGeometry();
    piece.setAttribute("position", geometry.getAttribute("position"));
    piece.setIndex(Array.from({length: count}, (_, i) => index.getX(start + i)));
    return piece;
  });
}

/** Makes one mesh of all of `root`'s that are in the same material, in `root`'s own frame. The solids
 *  it was built from are left for the garbage collector: nothing has drawn them yet. */
export function mergeMeshes<T extends Object3D>(root: T): T {
  const pieces = new Map<Material, Piece[]>();
  const add = (material: Material, piece: Piece) => {
    const list = pieces.get(material);
    if (list) list.push(piece);
    else pieces.set(material, [piece]);
  };
  const visit = (parent: Object3D, frame: Matrix4) => {
    for (const child of [...parent.children]) {
      // Merge the moving assembly in its own coordinates so it can still travel.
      if (child.userData.movable) {
        mergeMeshes(child);
        continue;
      }
      child.updateMatrix();
      const matrix = frame.clone().multiply(child.matrix);
      const mesh = child as Mesh;
      visit(child, matrix);
      const mergeable = mesh.isMesh && !(mesh as unknown as InstancedMesh).isInstancedMesh && mesh.geometry.getAttribute("normal")
        && ![mesh.material].flat().some(material => material.transparent);
      if (mergeable) {
        const {geometry, material} = mesh;
        const count = (geometry.index ?? geometry.getAttribute("position")).count;
        if (Array.isArray(material)) {
          const groups = geometry.groups.length ? geometry.groups : [{start: 0, count, materialIndex: 0}];
          for (const group of groups) {
            const own = material[group.materialIndex ?? 0];
            if (own) add(own, {geometry, start: group.start, count: Math.min(group.count, count - group.start), matrix});
          }
        } else add(material, {geometry, start: 0, count, matrix});
      }
      // A group nothing is left in goes with what was in it.
      if ((mergeable || !mesh.isMesh) && !child.children.length) child.removeFromParent();
    }
  };
  visit(root, new Matrix4());
  for (const [material, list] of pieces) root.add(mergePieces(material, list));
  return root;
}
