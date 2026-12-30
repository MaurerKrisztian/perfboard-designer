import {
  BufferGeometry, CanvasTexture, Color, CylinderGeometry, Float32BufferAttribute, Material, Mesh,
  MeshStandardMaterial, MeshStandardMaterialParameters, Object3D, PlaneGeometry, Quaternion, SphereGeometry, SRGBColorSpace, Texture, Vector3,
} from "three";
import {GRID_PITCH_PX, HOLE_PITCH_MM} from "../project-file/grid";
import {BoardGrid, boardSizeMm} from "../project-file/board-size";
import {bent, block} from "./shapes";
import {holeKey} from "./wire-paths";

// The editor saves positions as canvas pixels with one hole every 50px (GridConfig.dotSpace).
// The 3D scene works in millimetres so parts can use real package dimensions, with the
// standard 0.1" (2.54mm) perfboard pitch mapped onto that 50px grid.
export const PX_PER_PITCH = GRID_PITCH_PX;
export const PITCH = HOLE_PITCH_MM;
const MM_PER_PX = PITCH / PX_PER_PITCH;

export const BOARD_THICKNESS = 1.6;
export const BOARD_BOTTOM_Y = -BOARD_THICKNESS;
// How far leads poke out below the board, through their solder joints.
export const LEAD_TIP_Y = BOARD_BOTTOM_Y - 1.1;
export const LEAD_RADIUS = 0.3;
// How high (mm) a part off the board (src/project-file/off-board.ts) stands over the board's top
// face: on the case there's no board under it, and lifted, its pins show below its body, with the
// leads soldered to them, where they'd otherwise end hidden under it.
export const OFF_BOARD_LIFT = 6;
// Where on such a part's pins (mm over the board's top face) a lead is soldered: near their tips,
// clear of the body.
export const OFF_BOARD_PIN_JOINT_Y = OFF_BOARD_LIFT + LEAD_TIP_Y + 0.9;
// How tall a female header stands (mm): a part plugged into one (src/project-file/plugged-parts.ts)
// stands this much higher, on top of it, its pins down in its sockets.
export const FEMALE_HEADER_HEIGHT = 8.5;

/** What a part's own body is called in its model while it stands in its socket or its female header, which
 *  are part of that model too. It's kept apart from them (merge-meshes.ts's `movable`), so that it can be
 *  plugged in, as the build video does (src/build-video/). */
export const PLUGGED_IN = "Plugged in";

export function asPluggedIn<T extends Object3D>(body: T): T {
  body.name = PLUGGED_IN;
  body.userData.movable = true;
  return body;
}

/** Maps canvas pixels onto the board: x right, z toward the viewer (canvas y runs down), y up
 *  out of the top face, with the board centered on the origin. */
export class BoardFrame {
  readonly width: number;
  readonly depth: number;

  // Canvas coordinates start at the grid, even when the slab extends beyond it.
  readonly gridWidth: number;
  readonly gridDepth: number;

  readonly sizeKey: string;

  constructor(board: BoardGrid) {
    const size = boardSizeMm(board);
    this.sizeKey = `${board.cols}x${board.rows}:${size.width}x${size.height}`;
    this.width = size.width;
    this.depth = size.height;
    this.gridWidth = board.cols * PITCH;
    this.gridDepth = board.rows * PITCH;
  }

  x(px: number): number {
    return px * MM_PER_PX - this.gridWidth / 2;
  }

  z(py: number): number {
    return py * MM_PER_PX - this.gridDepth / 2;
  }

  point(px: number, py: number, y = 0): Vector3 {
    return new Vector3(this.x(px), y, this.z(py));
  }

  /** Back from the board to canvas pixels: where (x, z) is on the 2D board. */
  toPx(x: number, z: number): {x: number; y: number} {
    return {x: (x + this.gridWidth / 2) / MM_PER_PX, y: (z + this.gridDepth / 2) / MM_PER_PX};
  }
}

const UP = new Vector3(0, 1, 0);

/** A hole something is soldered into: canvas px (to tell holes apart) and where it is on the board. */
export interface SolderedHole {
  top?: boolean;
  px: number;
  py: number;
  x: number;
  z: number;
}

/** The paint that's seen as `color` on the stage (board-stage.ts), whose light brightens what it falls on:
 *  dark colours are more than halved, white is left nearly as it is. */
function paintFor(color: string): Color {
  const paint = new Color(color);
  const luminance = 0.2126 * paint.r + 0.7152 * paint.g + 0.0722 * paint.b;
  return paint.multiplyScalar(Math.min(1, 0.42 + 0.7 * luminance ** 1.5));
}

/** paintFor() as a CSS colour, for painting textures: what's printed in ink("#1b1d20") matches a
 *  body in paint("#1b1d20"). */
export function ink(color: string): string {
  return `#${paintFor(color).getHexString()}`;
}

// The metals parts are made of: their colour and how rough they are (0 is a mirror).
const METALS = {
  // Solder-dipped or matte tin: legs' shoulders, tabs, terminals.
  tin: ["#b3b8be", 0.34],
  solder: ["#cfd4d9", 0.2],
  // Plated shells, bushings, nuts and levers.
  nickel: ["#b0aea8", 0.22],
  chrome: ["#c6cad0", 0.1],
  // Bare stamped or drawn sheet.
  steel: ["#999ea5", 0.36],
  aluminium: ["#b6babf", 0.4],
  brass: ["#b98f3c", 0.26],
  gold: ["#cf9c36", 0.24],
  copper: ["#a85a32", 0.28],
} as const;

export type Metal = keyof typeof METALS;

/** Shared geometry/material cache plus the registry of holes that end up soldered, handed to
 *  every part builder so a whole board shares a handful of GPU resources. A board kept up to date
 *  piece by piece (board-model.ts) builds each part on its own, so what's shared must outlive any
 *  one part: isShared() says what not to dispose with it. */
export class SceneKit {
  solderedHoles = new Map<string, SolderedHole>();
  readonly unitCylinder = new CylinderGeometry(1, 1, 1, 14, 1);
  readonly unitSphere = new SphereGeometry(1, 16, 12);
  private readonly materials = new Map<string, Material>();

  constructor(readonly frame: BoardFrame) {}

  /** Builds something, returning it with the holes it registered as soldered (and only those). */
  capture<T>(build: () => T): {built: T; holes: SolderedHole[]} {
    const outer = this.solderedHoles;
    this.solderedHoles = new Map();
    try {
      const built = build();
      return {built, holes: Array.from(this.solderedHoles.values())};
    } finally {
      this.solderedHoles = outer;
    }
  }

  /** Whether a geometry or material belongs to the kit, shared by every part: never disposed with one. */
  isShared(resource: BufferGeometry | Material): boolean {
    return resource === this.unitCylinder || resource === this.unitSphere
      || (resource instanceof Material && this.materials.get(resource.userData.kitKey as string) === resource);
  }

  /** Whether a material is the metal of a lead or a header pin: what a wire is soldered to. */
  isPinMaterial(material: Material | Material[]): boolean {
    if (Array.isArray(material)) return false;
    const key = material.userData.kitKey;
    return (key === "lead" || key === "gold-pin") && this.materials.get(key) === material;
  }

  /** Every material the kit holds, to dispose of the kit itself. */
  dispose() {
    for (const material of this.materials.values()) {
      for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
      material.dispose();
    }
    this.materials.clear();
    for (const geometry of [this.unitCylinder, this.unitSphere]) geometry.dispose();
  }

  standard(key: string, params: MeshStandardMaterialParameters): MeshStandardMaterial {
    let material = this.materials.get(key) as MeshStandardMaterial | undefined;
    if (!material) {
      material = new MeshStandardMaterial(params);
      material.userData.kitKey = key;
      this.materials.set(key, material);
    }
    return material;
  }

  /** A lead's or a chip leg's metal, which a wire is soldered to: only for those (isPinMaterial()). A
   *  body's metal is one of metal()'s. */
  get leadMaterial(): MeshStandardMaterial {
    return this.standard("lead", {color: "#c3c7cd", metalness: 1, roughness: 0.28});
  }

  /** A header pin's gold, which a wire is soldered to: only for those. */
  get goldPinMaterial(): MeshStandardMaterial {
    return this.standard("gold-pin", {color: "#d6a642", metalness: 1, roughness: 0.24});
  }

  get blackPlasticMaterial(): MeshStandardMaterial {
    return this.paint("#1a1c1f", 0.5);
  }

  /** Anything that isn't bare metal (plastic, epoxy, ceramic, lacquer, a solder mask), seen as `color`:
   *  0.6 rough is matte, 0.45 a moulded plastic, 0.25 glossy. */
  paint(color: string, roughness = 0.5): MeshStandardMaterial {
    return this.standard(`paint:${color}:${roughness}`, {color: paintFor(color), roughness, envMapIntensity: 0.75});
  }

  metal(metal: Metal, roughness: number = METALS[metal][1]): MeshStandardMaterial {
    return this.standard(`metal:${metal}:${roughness}`, {color: METALS[metal][0], metalness: 1, roughness});
  }

  /** A material printed with artwork that's the same wherever it's used, painted once: `key` names it.
   *  What differs from part to part (a value) is painted with paintedTexture() for that part. */
  printed(key: string, widthPx: number, heightPx: number, paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, params: MeshStandardMaterialParameters = {}): MeshStandardMaterial {
    const name = `printed:${key}`;
    return this.materials.get(name) as MeshStandardMaterial | undefined
      ?? this.standard(name, {map: paintedTexture(widthPx, heightPx, paint), roughness: 0.5, envMapIntensity: 0.75, ...params});
  }

  /** Downward-facing headers have their solder fillets on the top face. */
  solder(px: number, py: number, top = false) {
    this.solderedHoles.set(holeKey(px, py), {px, py, x: this.frame.x(px), z: this.frame.z(py), top});
  }

  rod(a: Vector3, b: Vector3, radius: number, material: Material): Mesh | null {
    const direction = new Vector3().subVectors(b, a);
    const length = direction.length();
    if (length < 1e-4) return null;
    const mesh = new Mesh(this.unitCylinder, material);
    mesh.scale.set(radius, length, radius);
    mesh.position.copy(a).addScaledVector(direction, 0.5);
    mesh.quaternion.copy(new Quaternion().setFromUnitVectors(UP, direction.normalize()));
    mesh.castShadow = true;
    return mesh;
  }

  ball(center: Vector3, radius: number, material: Material): Mesh {
    const mesh = new Mesh(this.unitSphere, material);
    mesh.scale.setScalar(radius);
    mesh.position.copy(center);
    mesh.castShadow = true;
    return mesh;
  }

  /** A block round `center`, its edges just broken (`chamfer` mm; sharp when it's too small for that to
   *  show). With an array of materials, they're its +x, -x, +y, -y, +z and -z faces', as a BoxGeometry's. */
  box(sizeX: number, sizeY: number, sizeZ: number, material: Material | Material[], center: Vector3, chamfer?: number): Mesh {
    const smallest = Math.min(sizeX, sizeY, sizeZ);
    const mesh = new Mesh(block(sizeX, sizeY, sizeZ, chamfer ?? (smallest < 0.5 ? 0 : Math.min(0.15, smallest * 0.12))), material);
    mesh.position.copy(center);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Any solid (shapes.ts) in a material, at x, y, z. */
  solid(geometry: BufferGeometry, material: Material | Material[], x = 0, y = 0, z = 0): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** A round wire through the given points, its corners bent `bend` mm round. */
  bentWire(points: Vector3[], radius: number, material: Material, bend = radius * 2.5): Mesh {
    return this.solid(tubeGeometry([bent(points, bend)], radius), material);
  }

  /** A part's round lead, from a point under its body to its tip below the board. */
  lead(points: Vector3[], radius = LEAD_RADIUS): Mesh {
    return this.bentWire(points, radius, this.leadMaterial, 0.8);
  }
}

/** A tube of `radius` along each polyline in `lines`, as one geometry: a ring of vertices at each
 *  point, square to the line there, so a wire sampled finely along its arches and rounded bends is
 *  one smooth mesh (and one draw call) instead of a rod per sample. A sharp corner keeps its
 *  thickness (the ring there is stretched across the corner, as a mitre joint), and each end is
 *  closed with a flat cap. */
export function tubeGeometry(lines: Vector3[][], radius: number, radialSegments = 10): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const ring = Array.from({length: radialSegments}, (_, k) => (k / radialSegments) * Math.PI * 2);
  for (const raw of lines) {
    // Repeated points have no direction to follow.
    const line = raw.filter((p, i) => i === 0 || p.distanceToSquared(raw[i - 1]) > 1e-10);
    if (line.length < 2) continue;
    const directions = line.slice(1).map((p, i) => p.clone().sub(line[i]).normalize());
    // A first normal square to the start, then carried along the line by the smallest turn at each
    // point (parallel transport), so the tube doesn't twist.
    const first = directions[0];
    let normal = Math.abs(first.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0);
    normal = normal.sub(first.clone().multiplyScalar(normal.dot(first))).normalize();
    let previousTangent = first;
    const base = positions.length / 3;
    for (let i = 0; i < line.length; i++) {
      const before = directions[Math.max(0, i - 1)];
      const after = directions[Math.min(directions.length - 1, i)];
      const tangent = before.clone().add(after);
      if (tangent.lengthSq() < 1e-8) tangent.copy(after);
      tangent.normalize();
      normal.applyQuaternion(new Quaternion().setFromUnitVectors(previousTangent, tangent));
      normal.sub(tangent.clone().multiplyScalar(normal.dot(tangent))).normalize();
      previousTangent = tangent;
      const binormal = new Vector3().crossVectors(tangent, normal);
      // Across a corner the ring is stretched toward its outside, so each leg keeps its radius.
      const cosHalf = Math.max(0.25, tangent.dot(after));
      const outward = after.clone().sub(before);
      const stretch = outward.lengthSq() > 1e-8 && cosHalf < 0.9999 ? 1 / cosHalf - 1 : 0;
      if (stretch) outward.normalize();
      for (const angle of ring) {
        const offset = normal.clone().multiplyScalar(Math.cos(angle)).addScaledVector(binormal, Math.sin(angle));
        if (stretch) offset.addScaledVector(outward, offset.dot(outward) * stretch);
        const p = line[i].clone().addScaledVector(offset, radius);
        positions.push(p.x, p.y, p.z);
        const n = offset.normalize();
        normals.push(n.x, n.y, n.z);
      }
    }
    for (let i = 0; i < line.length - 1; i++) {
      for (let k = 0; k < radialSegments; k++) {
        const a = base + i * radialSegments + k;
        const b = base + i * radialSegments + (k + 1) % radialSegments;
        const c = a + radialSegments, d = b + radialSegments;
        indices.push(a, b, c, b, d, c);
      }
    }
    // A flat cap on each end, facing out along the line.
    for (const [at, facing, flip] of [[0, directions[0].clone().negate(), true], [line.length - 1, directions[directions.length - 1], false]] as const) {
      const center = positions.length / 3;
      positions.push(line[at].x, line[at].y, line[at].z);
      normals.push(facing.x, facing.y, facing.z);
      for (let k = 0; k < radialSegments; k++) {
        const v = base + at * radialSegments + k;
        positions.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]);
        normals.push(facing.x, facing.y, facing.z);
      }
      for (let k = 0; k < radialSegments; k++) {
        const a = center + 1 + k, b = center + 1 + (k + 1) % radialSegments;
        if (flip) indices.push(center, b, a);
        else indices.push(center, a, b);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

/** A texture painted with the 2D canvas API (for markings, labels and silkscreen). */
export function paintedTexture(widthPx: number, heightPx: number, paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(widthPx));
  canvas.height = Math.max(2, Math.round(heightPx));
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const LABEL_FONT = "Inter, Arial, sans-serif";

/** Sets ctx.font to the largest size (capped at maxHeight) that fits text within maxWidth, in whatever
 *  units ctx draws in. */
export function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxHeight: number, weight = "600"): number {
  // Measured big: a canvas scaled to millimetres has letters smaller than a font's smallest size.
  ctx.font = `${weight} 100px ${LABEL_FONT}`;
  const size = Math.min(maxHeight, 100 * maxWidth / Math.max(1, ctx.measureText(text).width));
  ctx.font = `${weight} ${size}px ${LABEL_FONT}`;
  return size;
}

// Pixels per millimetre for painted markings: enough for crisp text up close.
const LABEL_PPM = 48;

/** A see-through label's material: `text` as big as fits `widthMm` by `heightMm`. */
export function labelMaterial(text: string, widthMm: number, heightMm: number, color: string): MeshStandardMaterial {
  const texture = paintedTexture(widthMm * LABEL_PPM, heightMm * LABEL_PPM, (ctx, w, h) => {
    fitFont(ctx, text, w * 0.92, h * 0.8);
    ctx.fillStyle = ink(color);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2);
  });
  return new MeshStandardMaterial({
    map: texture, transparent: true, roughness: 0.7, envMapIntensity: 0.75, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4,
  });
}

/** A flat, transparent label (part markings) of the given size in mm, centered on its origin
 *  and facing +z. */
export function textPlane(text: string, widthMm: number, heightMm: number, color: string): Mesh {
  return new Mesh(new PlaneGeometry(widthMm, heightMm), labelMaterial(text, widthMm, heightMm, color));
}

/** What's printed round a turned body (lathe() with `from: 180`, so its seam is at the back): `paint`
 *  draws in mm, x round it from the middle of its +z side (`round` is all the way round), y down from its
 *  top. */
export function wrappedTexture(radius: number, height: number, paint: (ctx: CanvasRenderingContext2D, round: number) => void): CanvasTexture {
  const round = 2 * Math.PI * radius;
  const ppm = Math.min(32, 1024 / Math.max(round, height));
  return paintedTexture(round * ppm, height * ppm, (ctx, w, h) => {
    ctx.scale(w / round, h / height);
    ctx.translate(round / 2, 0);
    paint(ctx, round);
  });
}
