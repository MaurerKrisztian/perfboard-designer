import {Group, Material, Mesh, MeshStandardMaterial, PlaneGeometry, Vector3} from "three";
import {fitFont, ink, paintedTexture, SceneKit} from "../scene-kit";
import {loft, Outline, prism} from "../shapes";

// What moulded packages share: their epoxy, the resin they're potted in, and what's marked on them.

/** The black epoxy chips and transistors are moulded in. */
export const epoxy = (kit: SceneKit) => kit.paint("#292c30", 0.56);
/** What a laser writes on it. */
export const LASER = "#c2c8ce";

/** The open foot of a moulded box, the lowest `height` mm of its wall, and the resin it was filled up
 *  with from below, which sinks a little as it sets. */
export function addPottedFoot(group: Group, kit: SceneKit, wall: Outline, inside: Outline, height: number, shell: Material, resin: Material, at: Vector3): void {
  group.add(kit.solid(loft(wall, [[0, 0.06], [0.06, 0], [height, 0]], {holes: [inside], openTop: true}), shell, at.x, at.y, at.z));
  group.add(kit.solid(prism(inside, height * 0.55, {chamfer: 0}), resin, at.x, at.y + height * 0.45, at.z));
}

// Pixels per millimetre: enough for crisp print up close.
const PRINT_PPM = 64;

/** Ink on a flat face, facing +z: what `paint` draws in `color`, in mm from its middle, on `width` by
 *  `height` mm. */
export function inked(width: number, height: number, color: string, paint: (ctx: CanvasRenderingContext2D) => void): Mesh {
  const map = paintedTexture(width * PRINT_PPM, height * PRINT_PPM, (ctx, w, h) => {
    ctx.scale(w / width, h / height);
    ctx.translate(width / 2, height / 2);
    ctx.fillStyle = ctx.strokeStyle = ink(color);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    paint(ctx);
  });
  return new Mesh(new PlaneGeometry(width, height), new MeshStandardMaterial({
    map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.7, envMapIntensity: 0.75,
  }));
}

/** Text on a flat face, facing +z: `lines` one under another, as big as fit `width` by `height` mm, each
 *  `size` times as tall as the others. */
export function print(lines: readonly (string | readonly [text: string, size: number])[], width: number, height: number, color = LASER): Mesh {
  const rows = lines.map(line => typeof line === "string" ? [line, 1] as const : line);
  return inked(width, height, color, ctx => {
    const tall = rows.reduce((sum, [, size]) => sum + size, 0);
    const unit = Math.min(...rows.map(([text, size]) => fitFont(ctx, text, width * 0.98, height / tall * size) / size));
    let y = -tall * unit / 2;
    for (const [text, size] of rows) {
      fitFont(ctx, text, Infinity, unit * size);
      // Letters stand a little high of the middle of their line.
      ctx.fillText(text, 0, y + unit * size * 0.53);
      y += unit * size;
    }
  });
}

/** Stands a solid drawn from the front up, its back at `z`. */
export function stood(mesh: Mesh, x: number, y: number, z: number): Mesh {
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  return mesh;
}
