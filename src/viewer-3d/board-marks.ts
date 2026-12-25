import {
  BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Material, Matrix4, Mesh,
  MeshBasicMaterial, Object3D, PlaneGeometry, RingGeometry, ShaderMaterial, SphereGeometry, Texture, Vector3,
} from "three";
import type {BoardItem, BoardPart} from "../board-render";
import {GridPos, gridToPx} from "../project-file/grid";
import {columnLabel, NamedBoard, rowLabel} from "../project-file/hole-names";
import {BOARD_BOTTOM_Y, BoardFrame, LABEL_FONT, paintedTexture, PITCH, SceneKit, tubeGeometry} from "./scene-kit";
import {solderPathHoles} from "../project-file/wire-path";
import {BoardModel, buildPart, isUnderBoard, partLook} from "./board-model";
import {flatWireLine} from "./wire-stack";
import {DEFAULT_WIRE_WIDTH} from "../project-file/wire-gauge";
import {wireRadius} from "./wire-paths";

// What the editor marks on the 3D board, over the board model (board-model.ts): the 3D side of
// the 2D board's BoardView (src/board-render/board-view.ts) and its tools' previews. Parts and
// wires light up with a glow over their own surfaces (selected, under the pointer, about to be
// erased, on the lit net); holes get rings drawn through everything, so the hole a click would hit
// shows even under a part; a part about to be placed stands where it would go, see-through, and a
// wire being drawn runs along its route. A surface-mount part is under the board, so from above its glow
// and its see-through copy are drawn through it: what's selected, and where a part would go, shows from
// both sides, as it does on the flat board.

/** How the editor marks the 3D board: the parts, wires and holes it points at. */
export interface BoardMarks {
  // What's selected: parts by ref, wires by index, a hole.
  selected?: BoardItem[];
  // Under the pointer: a hole, a wire and a part can all be.
  hovered?: BoardItem[];
  // How the part or wire under the pointer is lit: as a click would select it, or erase it.
  hoverTone?: "select" | "erase";
  // Parts whose bodies are glass, by ref (board-model.ts draws them so).
  seeThrough?: string[];
  // The first click of a two-click placement.
  startHole?: GridPos;
  // A net lit up: its holes, and its wires by index.
  highlight?: {holes: GridPos[]; wires: number[]};
  // The ratsnest: a line from pin to pin for each connection the requirements still want.
  ratsnest?: {from: GridPos; to: GridPos; strong?: boolean}[];
  // Parts about to be placed, see-through.
  ghosts?: BoardPart[];
  // A wire about to be placed through these holes; `ringEnd`: ending there would connect it.
  route?: {points: GridPos[]; kind: "wire" | "solder"; color?: string; width?: number; ringEnd?: boolean};
  // Rings round holes, in a colour each (a cut about to be made or mended, where a wire would start).
  rings?: {at: GridPos; color: string}[];
  // A selection box being drawn, in drawing px.
  box?: {left: number; top: number; right: number; bottom: number};
  // The handles of the one selected wire: its ends and bends.
  handles?: GridPos[];
}

export const SELECT_COLOR = "#38bdf8";
const NET_COLOR = "#e879f9";
const ERASE_COLOR = "#ef6a54";
const HOVER_COLOR = "#f1f5f9";
const START_COLOR = "#eaa96a";

type Tone = "selected" | "net" | "hover" | "erase";
const TONE_RANK: Record<Tone, number> = {selected: 3, net: 2, erase: 1, hover: 0};

// A glow over a part's or a wire's own surfaces: a tint, stronger toward its outline.
function glowMaterial(color: string, base: number, rim: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {color: {value: new Color(color)}, base: {value: base}, rim: {value: rim}},
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform float base;
      uniform float rim;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        gl_FragColor = vec4(color, clamp(base + rim * pow(1.0 - facing, 2.0), 0.0, 1.0));
      }`,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  });
}

// Drawn over everything, through parts and the board.
function onTop<T extends Material>(material: T): T {
  material.depthTest = false;
  material.depthWrite = false;
  material.transparent = true;
  return material;
}

const flagMark = <T extends Object3D>(object: T): T => {
  object.userData.mark = true;
  object.traverse(child => { child.userData.mark = true; });
  return object;
};

// Lifted this much over the board's top face, so marks lying on it never flicker against it.
const ON_BOARD = 0.03;

interface Ghost {
  holder: Group;
  builtAt: GridPos;
  used: number;
  // Its own see-through copies of the part's materials, and the textures painted for it.
  materials: Material[];
  textures: Texture[];
}

// The textures a material shows.
function texturesOf(material: Material): Texture[] {
  const slots = material as unknown as Record<string, unknown>;
  return Object.values(slots).filter((value): value is Texture => value instanceof Texture);
}

export class BoardMarksLayer {
  readonly root = flagMark(new Group());
  private readonly glows: Record<Tone, ShaderMaterial> = {
    selected: glowMaterial(SELECT_COLOR, 0.3, 0.85),
    net: glowMaterial(NET_COLOR, 0.32, 0.75),
    hover: glowMaterial(HOVER_COLOR, 0.14, 0.7),
    erase: glowMaterial(ERASE_COLOR, 0.36, 0.75),
  };
  // The same, drawn through the board: for a part under it, seen from above.
  private readonly throughGlows: Record<Tone, ShaderMaterial> = {
    selected: onTop(glowMaterial(SELECT_COLOR, 0.3, 0.3)),
    net: onTop(glowMaterial(NET_COLOR, 0.32, 0.3)),
    hover: onTop(glowMaterial(HOVER_COLOR, 0.2, 0.3)),
    erase: onTop(glowMaterial(ERASE_COLOR, 0.36, 0.3)),
  };
  // And for a see-through part's body.
  private readonly glassGlows: Record<Tone, ShaderMaterial> = {
    selected: glowMaterial(SELECT_COLOR, 0.07, 0.15),
    net: glowMaterial(NET_COLOR, 0.07, 0.15),
    hover: glowMaterial(HOVER_COLOR, 0.04, 0.12),
    erase: glowMaterial(ERASE_COLOR, 0.1, 0.2),
  };
  // Objects of the model wearing a glow, and which.
  private glowing = new Map<Object3D, {glow: ShaderMaterial; overlays: Mesh[]}>();
  private readonly ringMaterials = new Map<string, MeshBasicMaterial>();
  private readonly ring = new RingGeometry(1.08, 1.42, 32).rotateX(-Math.PI / 2);
  private readonly wideRing = new RingGeometry(1.55, 1.9, 36).rotateX(-Math.PI / 2);
  private readonly disc = new CircleGeometry(0.62, 24).rotateX(-Math.PI / 2);
  private readonly discRim = new RingGeometry(0.62, 0.86, 24).rotateX(-Math.PI / 2);
  // Rebuilt each update: rings, handles, the box.
  private readonly transient = new Group();
  private routeKey = "";
  // The parts see-through when the glows were made.
  private seeThrough = "";
  // The face the camera looks at: the marks lying on the board go on it.
  private fromBelow = false;
  private route?: Group;
  private ratsnestKey = "";
  private ratsnest?: Group;
  private holeLabelsKey = "";
  private holeLabels?: Group;
  private readonly ghosts = new Map<string, Ghost>();
  private ghostUse = 0;
  private ghostKit?: SceneKit;

  constructor(private readonly model: BoardModel) {
    this.root.name = "Marks";
    this.root.add(this.transient);
  }

  private get frame(): BoardFrame {
    return this.model.frame;
  }

  private ringMaterial(color: string, opacity = 0.95): MeshBasicMaterial {
    const key = `${color}/${opacity}`;
    let material = this.ringMaterials.get(key);
    if (!material) {
      material = onTop(new MeshBasicMaterial({color, opacity, side: DoubleSide}));
      this.ringMaterials.set(key, material);
    }
    return material;
  }

  // How high (mm) something `lift` mm off the face the camera looks at is: over the top face, or
  // under the bottom one when the board is seen from below.
  private faceY(lift: number): number {
    return this.fromBelow ? BOARD_BOTTOM_Y - lift : lift;
  }

  private holePoint([col, row]: GridPos, lift = ON_BOARD): Vector3 {
    return this.frame.point(gridToPx(col), gridToPx(row), this.faceY(lift));
  }

  /** Draws `marks` over the board as it is now (update the model first), what lies on the board on
   *  the face the camera looks at: the bottom one when `fromBelow`. */
  update(marks: BoardMarks, fromBelow = false) {
    this.fromBelow = fromBelow;
    this.updateGlows(marks);
    this.updateGhosts(marks.ghosts ?? []);
    this.updateRoute(marks.route);
    this.updateRatsnest(marks.ratsnest ?? []);
    this.updateTransient(marks);
  }

  private updateGlows(marks: BoardMarks) {
    const seeThrough = (marks.seeThrough ?? []).join();
    if (seeThrough !== this.seeThrough) {
      this.seeThrough = seeThrough;
      this.forgetGlows();
    }
    const wanted = new Map<Object3D, Tone>();
    const hidden = new Set<Object3D>();
    const want = (object: Object3D | undefined, tone: Tone) => {
      if (!object) return;
      const had = wanted.get(object);
      if (!had || TONE_RANK[tone] > TONE_RANK[had]) wanted.set(object, tone);
    };
    const objectOf = (item: BoardItem) => {
      if (item.kind !== "part") return item.kind === "wire" ? this.model.wireObject(item.index) : undefined;
      const object = this.model.partObject(item.ref);
      if (object && !this.fromBelow && this.model.partIsUnder(item.ref)) hidden.add(object);
      return object;
    };
    for (const item of marks.hovered ?? []) want(objectOf(item), marks.hoverTone === "erase" ? "erase" : "hover");
    for (const index of marks.highlight?.wires ?? []) want(this.model.wireObject(index), "net");
    for (const item of marks.selected ?? []) want(objectOf(item), "selected");

    const glowFor = (object: Object3D, tone: Tone) => (hidden.has(object) ? this.throughGlows : this.glows)[tone];
    for (const [object, {glow, overlays}] of this.glowing) {
      const tone = wanted.get(object);
      if (tone && glowFor(object, tone) === glow) continue;
      for (const overlay of overlays) overlay.removeFromParent();
      this.glowing.delete(object);
    }
    for (const [object, tone] of wanted) {
      if (this.glowing.has(object)) continue;
      const glow = glowFor(object, tone);
      const overlays: Mesh[] = [];
      const meshes: Mesh[] = [];
      object.traverse(child => {
        const mesh = child as Mesh;
        if (!mesh.isMesh || mesh.userData.mark || (mesh as InstancedMesh).isInstancedMesh) return;
        // Not a transparent label: its glow would show its whole rectangle.
        const material = mesh.material as Material & {map?: unknown};
        if (!Array.isArray(mesh.material) && material.transparent && material.map) return;
        meshes.push(mesh);
      });
      for (const mesh of meshes) {
        // A see-through body is lit by a hint of it, so what's under it still shows.
        const overlay = new Mesh(mesh.geometry, mesh.userData.glass ? this.glassGlows[tone] : glow);
        overlay.userData.mark = true;
        overlay.renderOrder = 5;
        overlay.raycast = () => undefined;
        mesh.add(overlay);
        overlays.push(overlay);
      }
      this.glowing.set(object, {glow, overlays});
    }
  }

  // Parts about to be placed: each look built once and moved from hole to hole as the pointer goes,
  // the last few kept for when the pointer comes back or the part turns back round.
  private updateGhosts(parts: BoardPart[]) {
    for (const ghost of this.ghosts.values()) ghost.holder.visible = false;
    if (this.ghostKit && this.ghostKit !== this.model.sceneKit) this.clearGhosts();
    this.ghostKit = this.model.sceneKit;
    for (const part of parts) {
      const {key, at} = partLook(part);
      let ghost = this.ghosts.get(key);
      if (!ghost) {
        const kit = this.model.sceneKit;
        const {built} = kit.capture(() => buildPart(kit, part));
        const holder = new Group();
        if (built) holder.add(built);
        const materials: Material[] = [];
        const textures = new Set<Texture>();
        const originals = new Set<Material>();
        const see = (material: Material) => {
          if (!kit.isShared(material)) {
            texturesOf(material).forEach(texture => textures.add(texture));
            originals.add(material);
          }
          const copy = material.clone();
          copy.transparent = true;
          copy.opacity = Math.min(copy.opacity, 1) * 0.5;
          copy.depthWrite = false;
          materials.push(copy);
          return copy;
        };
        holder.traverse(child => {
          const mesh = child as Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = false;
          mesh.raycast = () => undefined;
          mesh.material = Array.isArray(mesh.material) ? mesh.material.map(see) : see(mesh.material);
        });
        // The copies show the same textures; the materials they were copied from aren't needed.
        originals.forEach(material => material.dispose());
        flagMark(holder);
        ghost = {holder, builtAt: at, used: 0, materials, textures: Array.from(textures)};
        this.ghosts.set(key, ghost);
        this.root.add(holder);
      }
      ghost.holder.position.set((at[0] - ghost.builtAt[0]) * PITCH, this.model.liftFor(part), (at[1] - ghost.builtAt[1]) * PITCH);
      const through = isUnderBoard(part) && !this.fromBelow;
      for (const material of ghost.materials) material.depthTest = !through;
      ghost.holder.visible = true;
      ghost.used = ++this.ghostUse;
    }
    // Keep the last few.
    const stale = Array.from(this.ghosts.entries()).sort((a, b) => b[1].used - a[1].used).slice(6);
    for (const [key, ghost] of stale) {
      this.disposeGhost(ghost);
      this.ghosts.delete(key);
    }
  }

  private disposeGhost(ghost: Ghost) {
    ghost.holder.removeFromParent();
    // Its shapes may be the kit's.
    ghost.holder.traverse(child => {
      const mesh = child as Mesh;
      if (mesh.isMesh && !this.model.sceneKit.isShared(mesh.geometry)) mesh.geometry.dispose();
    });
    ghost.materials.forEach(material => material.dispose());
    ghost.textures.forEach(texture => texture.dispose());
  }

  private clearGhosts() {
    for (const ghost of this.ghosts.values()) this.disposeGhost(ghost);
    this.ghosts.clear();
  }

  // A wire or solder path being drawn, on the face the camera looks at: a jumper drawn from below
  // goes on the solder side, and a solder path is on it anyway (from above it shows on top, as the
  // flat board shows it). A solder path is a trail of solder with a dark edge and a bead on each
  // hole it covers, as it will be.
  private updateRoute(route: BoardMarks["route"]) {
    const key = route && route.points.length > 1 ? `${this.fromBelow}|${JSON.stringify(route)}` : "";
    if (key === this.routeKey) return;
    this.routeKey = key;
    if (this.route) {
      this.route.removeFromParent();
      this.route.traverse(child => {
        const mesh = child as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
      });
      this.route = undefined;
    }
    if (!route || route.points.length < 2) return;
    const group = new Group();
    const add = (geometry: BufferGeometry, material: MeshBasicMaterial, order: number) => {
      const mesh = new Mesh(geometry, material);
      mesh.renderOrder = order;
      mesh.raycast = () => undefined;
      group.add(mesh);
    };
    const see = (color: string, opacity: number) => new MeshBasicMaterial({color, transparent: true, opacity, depthWrite: false});
    if (route.kind === "solder") {
      const flat = (radius: number, thickness: number) => {
        const line = route.points.map(([col, row]) => this.frame.point(gridToPx(col), gridToPx(row), 0));
        const geometry = tubeGeometry([line], radius, 12);
        geometry.scale(1, thickness / (2 * radius), 1);
        geometry.translate(0, this.faceY(thickness / 2 + 0.02), 0);
        return geometry;
      };
      add(flat(0.72, 0.36), see("#1e293b", 0.55), 6);
      add(flat(0.5, 0.42), see("#e5e9ee", 0.95), 7);
      const holes = solderPathHoles({from: route.points[0], to: route.points[route.points.length - 1], via: route.points.slice(1, -1)});
      for (const at of holes) {
        const bead = new SphereGeometry(0.82, 20, 10);
        bead.scale(1, 0.32, 1);
        const p = this.holePoint(at, 0.2);
        bead.translate(p.x, p.y, p.z);
        add(bead, see("#f1f5f9", 0.95), 8);
      }
    } else {
      const radius = wireRadius(route.width ?? DEFAULT_WIRE_WIDTH);
      const line = flatWireLine(this.frame, route.points, radius).map(p => p.setY(this.faceY(radius)));
      add(tubeGeometry([line], radius, 12), see(route.color ?? "#3b82f6", 0.7), 6);
    }
    this.route = flagMark(group);
    this.root.add(group);
  }

  // The ratsnest: a dashed arc over the board from pin to pin, higher for a longer one, so it shows
  // over the parts; thin tubes rather than lines, which a browser draws a pixel wide however near.
  private updateRatsnest(lines: NonNullable<BoardMarks["ratsnest"]>) {
    const key = lines.length ? `${this.fromBelow}|${JSON.stringify(lines)}` : "";
    if (key === this.ratsnestKey) return;
    this.ratsnestKey = key;
    if (this.ratsnest) {
      this.ratsnest.removeFromParent();
      this.ratsnest.traverse(child => {
        const mesh = child as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
      });
      this.ratsnest = undefined;
    }
    if (!lines.length) return;
    const anyStrong = lines.some(line => line.strong);
    const dashes = {strong: [] as Vector3[][], faint: [] as Vector3[][]};
    const DASH = 1.1, GAP = 0.7;
    for (const {from, to, strong} of lines) {
      const a = this.holePoint(from, 0), b = this.holePoint(to, 0);
      const height = Math.min(16, 3 + a.distanceTo(b) * 0.3);
      const arc = Array.from({length: 49}, (_, i) => {
        const t = i / 48;
        return a.clone().lerp(b, t).setY(this.faceY(Math.sin(Math.PI * t) * height + 0.4));
      });
      // Cut into dashes along its length.
      const along = [0];
      for (let i = 1; i < arc.length; i++) along.push(along[i - 1] + arc[i].distanceTo(arc[i - 1]));
      const pointAt = (distance: number) => {
        let i = 1;
        while (i < arc.length - 1 && along[i] < distance) i++;
        const run = along[i] - along[i - 1];
        return arc[i - 1].clone().lerp(arc[i], run ? (distance - along[i - 1]) / run : 0);
      };
      const total = along[along.length - 1];
      for (let start = 0; start < total; start += DASH + GAP) {
        const stop = Math.min(total, start + DASH);
        const dash = [pointAt(start), ...arc.filter((_, i) => along[i] > start && along[i] < stop), pointAt(stop)];
        (strong || !anyStrong ? dashes.strong : dashes.faint).push(dash);
      }
    }
    const group = new Group();
    for (const [kind, polylines] of Object.entries(dashes)) {
      if (!polylines.length) continue;
      const mesh = new Mesh(tubeGeometry(polylines, kind === "strong" ? 0.16 : 0.11, 6), onTop(new MeshBasicMaterial({
        color: "#fde047", opacity: kind === "strong" ? 0.95 : 0.45,
      })));
      mesh.renderOrder = 8;
      mesh.raycast = () => undefined;
      group.add(mesh);
    }
    this.ratsnest = flagMark(group);
    this.root.add(group);
  }

  private updateTransient(marks: BoardMarks) {
    const sharedShapes = new Set<BufferGeometry>([this.ring, this.wideRing, this.disc, this.discRim]);
    const sharedPaints = new Set<Material>(this.ringMaterials.values());
    for (const child of [...this.transient.children]) {
      child.removeFromParent();
      const shape = child as Mesh;
      if ((shape as unknown as InstancedMesh).isInstancedMesh) (shape as unknown as InstancedMesh).dispose();
      if (!sharedShapes.has(shape.geometry)) shape.geometry.dispose();
      const paint = shape.material as Material;
      if (!sharedPaints.has(paint)) paint.dispose();
    }
    const add = (object: Object3D, order: number) => {
      object.renderOrder = order;
      object.raycast = () => undefined;
      this.transient.add(flagMark(object));
    };
    const ringAt = (at: GridPos, color: string, wide = false, opacity = 0.95) => {
      const mesh = new Mesh(wide ? this.wideRing : this.ring, this.ringMaterial(color, opacity));
      mesh.position.copy(this.holePoint(at));
      add(mesh, 30);
    };

    const netHoles = marks.highlight?.holes ?? [];
    if (netHoles.length) {
      const mesh = new InstancedMesh(this.ring, this.ringMaterial(NET_COLOR), netHoles.length);
      const matrix = new Matrix4();
      netHoles.forEach((at, i) => {
        const p = this.holePoint(at);
        mesh.setMatrixAt(i, matrix.makeTranslation(p.x, p.y, p.z));
      });
      mesh.frustumCulled = false;
      add(mesh, 29);
    }
    for (const item of marks.selected ?? []) if (item.kind === "hole") ringAt(item.at, SELECT_COLOR);
    if (marks.startHole) ringAt(marks.startHole, START_COLOR);
    for (const {at, color} of marks.rings ?? []) ringAt(at, color, true);
    for (const item of marks.hovered ?? []) if (item.kind === "hole") ringAt(item.at, HOVER_COLOR, false, 0.8);
    const route = marks.route;
    if (route?.ringEnd && route.points.length) ringAt(route.points[route.points.length - 1], SELECT_COLOR, true);

    for (const at of marks.handles ?? []) {
      const rim = new Mesh(this.discRim, this.ringMaterial(SELECT_COLOR, 1));
      rim.position.copy(this.holePoint(at, ON_BOARD + 0.6));
      add(rim, 32);
      const fill = new Mesh(this.disc, this.ringMaterial("#ffffff", 1));
      fill.position.copy(rim.position);
      add(fill, 31);
    }

    if (marks.box) {
      const {left, top, right, bottom} = marks.box;
      const corners = [[left, top], [right, top], [right, bottom], [left, bottom]].map(([x, y]) => this.frame.point(x, y, this.faceY(ON_BOARD)));
      // Its edges as thin flat ribbons, which read better than a hairline at any zoom.
      const edges = new BufferGeometry();
      const positions: number[] = [];
      const indices: number[] = [];
      corners.forEach((a, i) => {
        const b = corners[(i + 1) % 4];
        const along = b.clone().sub(a);
        if (along.lengthSq() < 1e-8) return;
        const side = new Vector3(-along.z, 0, along.x).normalize().multiplyScalar(0.14);
        const base = positions.length / 3;
        for (const p of [a.clone().add(side), a.clone().sub(side), b.clone().add(side), b.clone().sub(side)]) positions.push(p.x, p.y, p.z);
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      });
      edges.setAttribute("position", new Float32BufferAttribute(positions, 3));
      edges.setIndex(indices);
      add(new Mesh(edges, onTop(new MeshBasicMaterial({color: SELECT_COLOR, opacity: 0.95, side: DoubleSide}))), 33);
      // A faint fill, as the 2D board's.
      const fill = new BufferGeometry();
      fill.setAttribute("position", new Float32BufferAttribute(corners.flatMap(p => [p.x, p.y, p.z]), 3));
      fill.setIndex([0, 1, 2, 0, 2, 3]);
      add(new Mesh(fill, onTop(new MeshBasicMaterial({color: SELECT_COLOR, opacity: 0.1, side: DoubleSide}))), 28);
    }
  }

  // The holes' names round the board's edge, as the flat board prints them (hole-names.ts): each
  // column's label along the top and bottom, each row's down the sides. Lying on the bench, readable
  // from above; built again when the board's size or its names change. No board: none.
  setHoleLabels(board?: NamedBoard) {
    const cols = board?.cols ?? 0;
    const rows = board?.rows ?? 0;
    const key = board ? `${cols}x${rows} ${JSON.stringify(board.holeNames ?? {})}` : "";
    if (key === this.holeLabelsKey) return;
    this.holeLabelsKey = key;
    if (this.holeLabels) {
      this.holeLabels.removeFromParent();
      this.holeLabels.traverse(child => {
        const mesh = child as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const material = mesh.material as MeshBasicMaterial;
        material.map?.dispose();
        material.dispose();
      });
      this.holeLabels = undefined;
    }
    if (!board || !cols || !rows) return;
    const {frame} = this;
    const group = new Group();
    const DEPTH = 2.4, GAP = 0.5, TEXT = 1.35;
    // A strip `length` mm long, its names at `at` mm along it (from its middle).
    const strip = (names: string[], at: number[], length: number, across: boolean) => {
      const ppm = Math.min(28, 4096 / length);
      const [w, h] = across ? [length, DEPTH] : [DEPTH, length];
      const texture = paintedTexture(w * ppm, h * ppm, (ctx, width, height) => {
        ctx.fillStyle = "#8a9a91";
        ctx.font = `600 ${TEXT * ppm}px ${LABEL_FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        names.forEach((name, i) => {
          const along = (at[i] + length / 2) * ppm;
          if (across) ctx.fillText(name, along, height / 2);
          else ctx.fillText(name, width / 2, along);
        });
      });
      const mesh = new Mesh(new PlaneGeometry(w, h).rotateX(-Math.PI / 2), new MeshBasicMaterial({
        map: texture, transparent: true, depthWrite: false, toneMapped: false,
      }));
      mesh.raycast = () => undefined;
      return mesh;
    };
    const columns = Array.from({length: cols}, (_, i) => i);
    const rowsList = Array.from({length: rows}, (_, i) => i);
    const columnNames = columns.map(i => columnLabel(board, i));
    const columnAt = columns.map(i => frame.x(gridToPx(i)));
    const rowNames = rowsList.map(i => rowLabel(board, i));
    const rowAt = rowsList.map(i => frame.z(gridToPx(i)));
    for (const side of [-1, 1]) {
      const along = strip(columnNames, columnAt, frame.width, true);
      along.position.set(0, 0, side * (frame.depth / 2 + GAP + DEPTH / 2));
      const down = strip(rowNames, rowAt, frame.depth, false);
      down.position.set(side * (frame.width / 2 + GAP + DEPTH / 2), 0, 0);
      group.add(along, down);
    }
    this.holeLabels = flagMark(group);
    this.root.add(group);
  }

  /** Hides the marks (for a screenshot), or shows them again. */
  setVisible(visible: boolean) {
    this.root.visible = visible;
    for (const glow of this.glowing.values()) for (const overlay of glow.overlays) overlay.visible = visible;
  }

  /** The model's objects changed under the marks (a part rebuilt): their glows are found again. */
  forgetGlows() {
    for (const glow of this.glowing.values()) for (const overlay of glow.overlays) overlay.removeFromParent();
    this.glowing.clear();
  }

  dispose() {
    this.setHoleLabels();
    this.forgetGlows();
    this.clearGhosts();
    this.updateRoute(undefined);
    this.updateRatsnest([]);
    this.updateTransient({});
    this.root.removeFromParent();
    for (const material of [...Object.values(this.glows), ...Object.values(this.throughGlows), ...Object.values(this.glassGlows)]) material.dispose();
    for (const material of this.ringMaterials.values()) material.dispose();
    for (const geometry of [this.ring, this.wideRing, this.disc, this.discRim]) geometry.dispose();
  }
}
