import {boardMountings} from "../project-file/mounting";
import {Box3, Group, Material, Mesh, Object3D, Vector3} from "three";
import {type BoardPart, boardParts, onCopperSide} from "../board-render";
import {GRID_PITCH_PX, GridPos} from "../project-file/grid";
import type {ProjectFile} from "../project-file/project-file";
import {isSolderPath} from "../project-file/wire-path";
import {BoardFrame, FEMALE_HEADER_HEIGHT, OFF_BOARD_LIFT, PITCH, SceneKit, SolderedHole} from "./scene-kit";
import {offBoardRefs} from "../project-file/off-board";
import {partPins} from "../project-file/pin-positions";
import {headerSockets, HeaderSockets, isFemaleHeader, pluggedParts, socketsFor} from "../project-file/plugged-parts";
import {partLabels, viewerAdvancedPart, viewerBoard, viewerIc, viewerSolderPath, viewerStandardPart} from "./project-data";
import {buildBoard, buildSolderJoints, buildSolderPath, buildWire} from "./build-board";
import {buildIc} from "./build-ics";
import {buildStandardPart} from "./build-standard-parts";
import {buildAdvancedPart} from "./build-advanced-parts";
import {holeKey} from "./wire-paths";
import {stackWires} from "./wire-stack";
import {disposeObject} from "./dispose";
import {turnToGlass} from "./glass";
import {mergeMeshes} from "./merge-meshes";

// The board as a three.js scene, kept up to date with a project file piece by piece, so the 3D
// board can follow an edit at once: update() rebuilds only what changed. A part is known by how it
// looks wherever it is (its entry less its place and name), so a part that only moved is moved,
// not built again, and one that's unchanged is left alone; a jumper is known by its route as laid
// out over the others, a solder path by its holes. The board itself is built again when its size,
// type or cuts change, and the solder joints (one instanced mesh) when the soldered holes do. A part
// stands lifted off the board's face where it isn't on it: off the board, or plugged into female
// headers (src/project-file/plugged-parts.ts), on top of them.
// Whatever the scene says about the board comes from the file alone, like the 2D renderer.

/** What a click on the 3D board can land on: a part (by ref) or a wire (by its index in the file). */
export type ModelItem = {kind: "part"; ref: string} | {kind: "wire"; index: number};

interface PlacedPartModel {
  // How it looks, wherever it is.
  key: string;
  // Where it was built, and where it is now: the holder is moved by the difference.
  builtAt: GridPos;
  at: GridPos;
  holder: Group;
  // The holes it's soldered into, where it was built.
  holes: SolderedHole[];
  ref: string;
  identity: string;
  bounds: Box3;
  // A surface-mount part, under the board.
  bottom?: boolean;
  // How high it's lifted: OFF_BOARD_LIFT off the board, FEMALE_HEADER_HEIGHT plugged into female
  // headers, else 0.
  lift: number;
  // While it's see-through: puts its own materials back.
  glass?: () => void;
}

interface WireModel {
  key: string;
  object: Object3D;
  holes: SolderedHole[];
  index: number;
  bounds: Box3;
}

/** A pickable piece of the board: a part or a wire, with a box round it to test against first. */
export interface PickTarget {
  object: Object3D;
  bounds: Box3;
  item: ModelItem;
  // Under the board: a surface-mount part, seen only from below.
  bottom?: boolean;
  // See-through: only its pins and edge are picked, and what's under it through the rest.
  glass?: boolean;
}

export const isUnderBoard = onCopperSide;

// An entry's fields but those named: what it looks like, without where it is or what it's called.
function lookOf(entry: object, ...left: string[]): Record<string, unknown> {
  const look: Record<string, unknown> = {...entry};
  for (const key of ["ref", "instanceId", ...left]) delete look[key];
  return look;
}

// A part's look, and the hole it's placed by: a two-lead part keeps its span in the look, so moving
// it is a move, while stretching it is a new part.
export function partLook(part: BoardPart): {key: string; at: GridPos} {
  switch (part.kind) {
    case "ic":
      return {key: `ic:${JSON.stringify(lookOf(part.entry, "at"))}`, at: part.entry.at};
    case "standard-component": {
      const {from, to} = part.entry;
      return {key: `standard:${JSON.stringify({...lookOf(part.entry, "from", "to"), span: [to[0] - from[0], to[1] - from[1]]})}`, at: from};
    }
    case "advanced-component":
      return {key: `advanced:${JSON.stringify(lookOf(part.entry, "at"))}`, at: part.entry.at};
  }
}

function partModel(kit: SceneKit, part: BoardPart, label: string): Object3D | null {
  switch (part.kind) {
    case "ic": return buildIc(kit, viewerIc(part.entry, label));
    case "standard-component": return buildStandardPart(kit, viewerStandardPart(part.entry, label));
    case "advanced-component": return buildAdvancedPart(kit, viewerAdvancedPart(part.entry, label));
  }
}

/** Builds one part where its entry puts it, everything on it of one material in one mesh. */
export function buildPart(kit: SceneKit, part: BoardPart, label = part.entry.ref): Object3D | null {
  const model = partModel(kit, part, label);
  return model && mergeMeshes(model);
}

const identityOf = (part: BoardPart) => part.entry.instanceId ?? `ref:${part.entry.ref}`;

// Transparent label planes would cast solid rectangular shadows.
function castShadows(root: Object3D) {
  root.traverse(child => {
    const material = (child as Mesh).material as Material | Material[] | undefined;
    child.castShadow = !(material && !Array.isArray(material) && material.transparent);
  });
}

export class BoardModel {
  readonly root = new Group();
  frame = new BoardFrame({type: "perfboard", cols: 0, rows: 0});
  private kit = new SceneKit(this.frame);
  private boardKey = "";
  private boardGroup?: Object3D;
  private parts: PlacedPartModel[] = [];
  private readonly partsGroup = new Group();
  private wireKey = "";
  private wires: WireModel[] = [];
  private readonly wiresGroup = new Group();
  private readonly solderPathsGroup = new Group();
  private jointsKey = "";
  private joints?: Object3D;
  // The board's own size in drawing px: solder joints are only in its holes, not on the pins of parts
  // off it (src/project-file/off-board.ts), where a wire is soldered to a pin in the air.
  private boardPx = {width: 0, height: 0};
  // The female headers' sockets, which a part plugs into (src/project-file/plugged-parts.ts).
  private sockets: HeaderSockets = {headers: new Set(), socket: new Map(), users: new Map()};

  constructor() {
    this.root.name = "Perfboard";
    this.partsGroup.name = "Parts";
    this.wiresGroup.name = "Wires";
    this.solderPathsGroup.name = "Solder paths";
    this.root.add(this.partsGroup, this.wiresGroup, this.solderPathsGroup);
  }

  get partCount(): number {
    return this.parts.length;
  }

  get wireCount(): number {
    return this.wires.filter(wire => !wire.key.startsWith("solder:")).length;
  }

  /** The shared materials and shapes the board is built from, for building more like it (a
   *  placement's preview). */
  get sceneKit(): SceneKit {
    return this.kit;
  }

  /** Brings the scene up to date with `project`. Returns whether anything in it changed. */
  update(project: ProjectFile, seeThrough: readonly string[] = []): boolean {
    let changed = false;
    const frame = new BoardFrame(project.board);
    if (frame.sizeKey !== this.frame.sizeKey) {
      // The physical outline can change even when the grid stays the same.
      this.clear();
      this.frame = frame;
      this.kit = new SceneKit(this.frame);
      changed = true;
    }
    const boardKey = JSON.stringify(project.board);
    if (boardKey !== this.boardKey) {
      this.boardKey = boardKey;
      if (this.boardGroup) this.dispose3d(this.boardGroup);
      this.boardGroup = buildBoard(this.kit, viewerBoard(project));
      this.boardGroup.name = "Board";
      this.root.add(this.boardGroup);
      changed = true;
    }
    this.boardPx = {width: project.board.cols * GRID_PITCH_PX, height: project.board.rows * GRID_PITCH_PX};
    if (this.updateParts(project)) changed = true;
    if (this.updateWires(project)) changed = true;
    if (this.updateJoints()) changed = true;
    if (this.updateGlass(new Set(seeThrough))) changed = true;
    return changed;
  }

  private updateParts(project: ProjectFile): boolean {
    const offBoard = offBoardRefs(project);
    const pins = partPins(project);
    this.sockets = headerSockets(project, pins);
    const plugged = pluggedParts(project, pins);
    const mounts = boardMountings(project, plugged);
    const wanted = boardParts(project).map(part => {
      // Include the effective mounting in the cache key when a part moves onto or off headers.
      if (part.kind !== "standard-component") part.entry = {...part.entry, mounting: mounts.get(part.entry.ref)};
      return {part, ...partLook(part), identity: identityOf(part)};
    });
    const unused = new Set(this.parts);
    const placed = new Map<(typeof wanted)[number], PlacedPartModel>();
    // The same part as before, then any part that looks the same (undo puts back a copy).
    for (const want of wanted) {
      const same = this.parts.find(model => unused.has(model) && model.identity === want.identity && model.key === want.key);
      if (same) {
        placed.set(want, same);
        unused.delete(same);
      }
    }
    for (const want of wanted) {
      if (placed.has(want)) continue;
      const alike = this.parts.find(model => unused.has(model) && model.key === want.key);
      if (alike) {
        placed.set(want, alike);
        unused.delete(alike);
      }
    }
    let changed = unused.size > 0;
    for (const gone of unused) this.disposePart(gone);
    let labels: Map<string, string> | undefined;
    const labelOf = (ref: string) => (labels ??= partLabels(project)).get(ref) ?? ref;
    const next: PlacedPartModel[] = [];
    for (const want of wanted) {
      let model = placed.get(want);
      if (!model) {
        const {built, holes} = this.kit.capture(() => buildPart(this.kit, want.part, labelOf(want.part.entry.ref)));
        const holder = new Group();
        if (built) holder.add(built);
        castShadows(holder);
        this.partsGroup.add(holder);
        model = {key: want.key, builtAt: want.at, at: want.at, holder, holes, ref: "", identity: want.identity, bounds: new Box3(), lift: 0};
        model.bounds.setFromObject(holder);
        changed = true;
      }
      if (model.at[0] !== want.at[0] || model.at[1] !== want.at[1]) {
        const shift = new Vector3((want.at[0] - model.at[0]) * PITCH, 0, (want.at[1] - model.at[1]) * PITCH);
        model.holder.position.add(shift);
        model.bounds.translate(shift);
        model.at = want.at;
        changed = true;
      }
      const ref = want.part.entry.ref;
      const lift = offBoard.has(ref) ? OFF_BOARD_LIFT : plugged.has(ref) ? FEMALE_HEADER_HEIGHT : 0;
      if (model.lift !== lift) {
        const shift = new Vector3(0, lift - model.lift, 0);
        model.holder.position.add(shift);
        model.bounds.translate(shift);
        model.lift = lift;
        changed = true;
      }
      if (model.ref !== want.part.entry.ref) {
        model.ref = want.part.entry.ref;
        model.holder.name = labelOf(model.ref);
      }
      model.identity = want.identity;
      model.bottom = isUnderBoard(want.part);
      model.holder.userData.pick = {kind: "part", ref: model.ref} satisfies ModelItem;
      next.push(model);
    }
    this.parts = next;
    return changed;
  }

  // Turns the bodies of the parts named to glass, and the others' back to what they were.
  private updateGlass(refs: ReadonlySet<string>): boolean {
    let changed = false;
    for (const model of this.parts) {
      const on = refs.has(model.ref) && !model.bottom;
      if (on === !!model.glass) continue;
      if (on) model.glass = turnToGlass(model.holder, material => this.kit.isPinMaterial(material));
      else this.makeSolid(model);
      changed = true;
    }
    return changed;
  }

  private makeSolid(model: PlacedPartModel) {
    model.glass?.();
    model.glass = undefined;
  }

  private disposePart(model: PlacedPartModel) {
    // Its own materials are what's to be disposed of, not the glass.
    this.makeSolid(model);
    this.dispose3d(model.holder);
  }

  /** A copy of the board with every part solid, for a model file. */
  solidCopy(): Object3D {
    const glass = this.parts.filter(model => model.glass);
    glass.forEach(model => this.makeSolid(model));
    const copy = this.root.clone();
    for (const model of glass) model.glass = turnToGlass(model.holder, material => this.kit.isPinMaterial(material));
    return copy;
  }

  // A part's soldered holes where it is now.
  private partHoles(model: PlacedPartModel): SolderedHole[] {
    const dx = model.at[0] - model.builtAt[0], dy = model.at[1] - model.builtAt[1];
    if (!dx && !dy) return model.holes;
    return model.holes.map(hole => ({
      ...hole, px: hole.px + dx * GRID_PITCH_PX, py: hole.py + dy * GRID_PITCH_PX, x: hole.x + dx * PITCH, z: hole.z + dy * PITCH,
    }));
  }

  private updateWires(project: ProjectFile): boolean {
    // A top wire clears through-hole pins but lies flat over pads on the underside.
    const pinHoles = this.parts.flatMap(model => this.partHoles(model).map(hole =>
      (model.bottom ? "bottom:" : "") + holeKey(hole.px, hole.py))).sort();
    const wireKey = `${JSON.stringify(project.wires)}|${pinHoles.join(";")}`;
    if (wireKey === this.wireKey) return false;
    this.wireKey = wireKey;
    // Every jumper, laid over the ones before it (wire-stack.ts).
    const stacked = stackWires(project, this.frame);

    const byIndex = new Map(stacked.map(wire => [wire.index, wire]));
    const pool = new Map<string, WireModel[]>();
    for (const wire of this.wires) pool.set(wire.key, [...(pool.get(wire.key) ?? []), wire]);
    const next: WireModel[] = [];
    project.wires.forEach((wire, index) => {
      const jumper = byIndex.get(index);
      const solder = isSolderPath(wire) ? viewerSolderPath(wire) : undefined;
      const build: (() => Object3D) | undefined = solder ? () => buildSolderPath(this.kit, solder) : jumper ? () => buildWire(this.kit, jumper) : undefined;
      if (!build) return;
      const key = solder ? `solder:${JSON.stringify(solder.points)}`
        : `jumper:${jumper?.color}:${jumper?.radius}:${jumper?.joined.from}:${jumper?.joined.to}:${JSON.stringify(jumper?.onPin)}:${JSON.stringify(jumper?.fitted ?? {})}:`
          + (jumper?.line.map(p => `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`).join(" ") ?? "");
      let model = pool.get(key)?.shift();
      if (!model) {
        const {built, holes} = this.kit.capture(build);
        (solder ? this.solderPathsGroup : this.wiresGroup).add(built);
        model = {key, object: built, holes, index, bounds: new Box3().setFromObject(built)};
      }
      model.index = index;
      model.object.userData.pick = {kind: "wire", index} satisfies ModelItem;
      next.push(model);
    });
    for (const leftovers of pool.values()) for (const gone of leftovers) this.dispose3d(gone.object);
    this.wires = next;
    return true;
  }

  private updateJoints(): boolean {
    const holes = new Map<string, SolderedHole>();
    // Nothing's soldered on a breadboard: its parts' leads are held by its contacts.
    if (this.boardKey.includes('"breadboard"')) {
      if (!this.joints) return false;
      this.dispose3d(this.joints);
      this.joints = undefined;
      this.jointsKey = "";
      return true;
    }
    const {width, height} = this.boardPx;
    const add = (hole: SolderedHole) => {
      if (hole.px <= 0 || hole.py <= 0 || hole.px >= width || hole.py >= height) return;
      const key = holeKey(hole.px, hole.py);
      if (!holes.get(key)?.top) holes.set(key, hole);
    };
    for (const model of this.parts) for (const hole of this.partHoles(model)) add(hole);
    for (const hole of this.wires.flatMap(wire => wire.holes)) add(hole);
    const jointsKey = Array.from(holes, ([key, hole]) => hole.top ? `top:${key}` : key).sort().join(";");
    if (jointsKey === this.jointsKey) return false;
    this.jointsKey = jointsKey;
    if (this.joints) this.dispose3d(this.joints);
    this.joints = buildSolderJoints(this.kit, Array.from(holes.values())) ?? undefined;
    if (this.joints) {
      this.joints.name = "Solder joints";
      this.root.add(this.joints);
    }
    return true;
  }

  /** The parts and wires a click can land on. */
  pickTargets(): PickTarget[] {
    return [
      ...this.parts.map(model => ({object: model.holder, bounds: model.bounds, item: {kind: "part", ref: model.ref} as ModelItem, bottom: model.bottom, glass: !!model.glass})),
      ...this.wires.map(wire => ({object: wire.object, bounds: wire.bounds, item: {kind: "wire", index: wire.index} as ModelItem})),
    ];
  }

  // How high (mm) a part with a pin (or anchor) at `at` stands over the board for where it is:
  // OFF_BOARD_LIFT off the board (a part goes all on it or all off it), else 0.
  private liftAt([col, row]: GridPos): number {
    const {width, height} = this.boardPx;
    const [x, y] = [col * GRID_PITCH_PX, row * GRID_PITCH_PX];
    return x >= 0 && y >= 0 && x < width && y < height ? 0 : OFF_BOARD_LIFT;
  }

  /** How high (mm) a part about to be placed would stand where its entry puts it: off the board, or
   *  plugged into the female headers there. */
  liftFor(part: BoardPart): number {
    if (isUnderBoard(part) || (part.kind === "advanced-component" && part.entry.cornerMount)) return 0;
    const lift = this.liftAt(partLook(part).at);
    if (lift || (part.kind === "advanced-component" && isFemaleHeader(part.entry))) return lift;
    const [pins] = partPins({
      placedIcs: part.kind === "ic" ? [part.entry] : [],
      placedStandardComponents: part.kind === "standard-component" ? [part.entry] : [],
      placedAdvancedComponents: part.kind === "advanced-component" ? [part.entry] : [],
    });
    return pins?.known && socketsFor(this.sockets, pins.pins) ? FEMALE_HEADER_HEIGHT : 0;
  }

  /** How high (mm) a placed part stands over the board. */
  partLift(ref: string): number {
    return this.parts.find(model => model.ref === ref)?.lift ?? 0;
  }

  /** A placed part's model, by ref. */
  partObject(ref: string): Object3D | undefined {
    return this.parts.find(model => model.ref === ref)?.holder;
  }

  /** Whether a placed part is under the board (a surface-mount one). */
  partIsUnder(ref: string): boolean {
    return !!this.parts.find(model => model.ref === ref)?.bottom;
  }

  partBounds(ref: string): Box3 | undefined {
    return this.parts.find(model => model.ref === ref)?.bounds;
  }

  /** A wire's model, by its index in the file. */
  wireObject(index: number): Object3D | undefined {
    return this.wires.find(wire => wire.index === index)?.object;
  }

  /** Every part's ref with the box round it, for labels. */
  partBoxes(): {ref: string; bounds: Box3}[] {
    return this.parts.map(model => ({ref: model.ref, bounds: model.bounds}));
  }

  isPinMaterial(material: Material | Material[]): boolean {
    return this.kit.isPinMaterial(material);
  }

  private dispose3d(object: Object3D) {
    object.removeFromParent();
    disposeObject(object, resource => this.kit.isShared(resource));
  }

  private clear() {
    for (const model of this.parts) this.disposePart(model);
    for (const wire of this.wires) this.dispose3d(wire.object);
    for (const object of [this.boardGroup, this.joints]) if (object) this.dispose3d(object);
    this.parts = [];
    this.wires = [];
    this.boardGroup = this.joints = undefined;
    this.boardKey = this.wireKey = this.jointsKey = "";
    this.kit.dispose();
  }

  dispose() {
    this.clear();
    this.root.removeFromParent();
  }
}
