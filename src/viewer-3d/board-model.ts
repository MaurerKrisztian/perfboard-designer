import {Box3, Group, Material, Mesh, Object3D, Vector3} from "three";
import type {BoardPart} from "../board-render";
import {GRID_PITCH_PX, GridPos} from "../project-file/grid";
import type {ProjectFile} from "../project-file/project-file";
import {isSolderPath} from "../project-file/wire-path";
import {BoardFrame, PITCH, SceneKit, SolderedHole} from "./scene-kit";
import {
  partLabels, viewerAdvancedPart, viewerBoard, viewerIc, viewerSolderPath, viewerStandardPart, viewerWires, ViewerWire,
} from "./project-data";
import {buildBoard, buildSolderJoints, buildSolderPath, buildWire, buildWires} from "./build-board";
import {buildIc} from "./build-ics";
import {buildStandardPart} from "./build-standard-parts";
import {buildAdvancedPart} from "./build-advanced-parts";
import {chainWires, holeKey} from "./wire-paths";
import {disposeObject} from "./dispose";

// The board as a three.js scene, kept up to date with a project file piece by piece, so the 3D
// board can follow an edit at once: update() rebuilds only what changed. A part is known by how it
// looks wherever it is (its entry less its place and name), so a part that only moved is moved,
// not built again, and one that's unchanged is left alone; a jumper is known by its route as laid
// out over the others, a solder path by its holes. The board itself is built again when its size,
// type or cuts change, and the solder joints (one instanced mesh) when the soldered holes do.
// Whatever the scene says about the board comes from the file alone, like the 2D renderer.

/** What a click on the 3D board can land on: a part (by ref) or a wire (by its index in the file). */
export type ModelItem = {kind: "part"; ref: string} | {kind: "wire"; index: number};

export interface BoardModelOptions {
  // Join wires drawn before bent wires existed, two of one colour and width meeting in a hole, into
  // one bent wire, as they were meant (the read-only viewer). The editor shows each wire as it is,
  // so it can be picked on its own.
  chainWires?: boolean;
}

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
}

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

/** Every placed part of a project file, in the order the file lists them. */
export function boardParts(project: Pick<ProjectFile, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">): BoardPart[] {
  return [
    ...project.placedIcs.map((entry): BoardPart => ({kind: "ic", entry})),
    ...project.placedStandardComponents.map((entry): BoardPart => ({kind: "standard-component", entry})),
    ...project.placedAdvancedComponents.map((entry): BoardPart => ({kind: "advanced-component", entry})),
  ];
}

/** Builds one part where its entry puts it. */
export function buildPart(kit: SceneKit, part: BoardPart, label = part.entry.ref): Object3D | null {
  switch (part.kind) {
    case "ic": return buildIc(kit, viewerIc(part.entry, label));
    case "standard-component": return buildStandardPart(kit, viewerStandardPart(part.entry, label));
    case "advanced-component": return buildAdvancedPart(kit, viewerAdvancedPart(part.entry, label));
  }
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
  frame = new BoardFrame(0, 0);
  private kit = new SceneKit(this.frame);
  private sizeKey = "";
  private boardKey = "";
  private boardGroup?: Object3D;
  private parts: PlacedPartModel[] = [];
  private readonly partsGroup = new Group();
  private wireKey = "";
  private wires: WireModel[] = [];
  private readonly wiresGroup = new Group();
  private readonly solderPathsGroup = new Group();
  private chained?: Object3D;
  private chainedHoles: SolderedHole[] = [];
  private chainedCount = 0;
  private jointsKey = "";
  private joints?: Object3D;

  constructor(private readonly options: BoardModelOptions = {}) {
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
    return this.options.chainWires ? this.chainedCount : this.wires.filter(wire => !wire.key.startsWith("solder:")).length;
  }

  /** The shared materials and shapes the board is built from, for building more like it (a
   *  placement's preview). */
  get sceneKit(): SceneKit {
    return this.kit;
  }

  /** Brings the scene up to date with `project`. Returns whether anything in it changed. */
  update(project: ProjectFile): boolean {
    let changed = false;
    const sizeKey = `${project.board.cols}x${project.board.rows}`;
    if (sizeKey !== this.sizeKey) {
      // Everything is placed relative to the board's middle, so a new size moves it all.
      this.clear();
      this.sizeKey = sizeKey;
      const board = viewerBoard(project);
      this.frame = new BoardFrame(board.canvasWidth, board.canvasHeight);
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
    if (this.updateParts(project)) changed = true;
    if (this.updateWires(project)) changed = true;
    if (this.updateJoints()) changed = true;
    return changed;
  }

  private updateParts(project: ProjectFile): boolean {
    const wanted = boardParts(project).map(part => ({part, ...partLook(part), identity: identityOf(part)}));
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
    for (const gone of unused) this.dispose3d(gone.holder);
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
        model = {key: want.key, builtAt: want.at, at: want.at, holder, holes, ref: "", identity: want.identity, bounds: new Box3()};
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
      if (model.ref !== want.part.entry.ref) {
        model.ref = want.part.entry.ref;
        model.holder.name = labelOf(model.ref);
      }
      model.identity = want.identity;
      model.holder.userData.pick = {kind: "part", ref: model.ref} satisfies ModelItem;
      next.push(model);
    }
    this.parts = next;
    return changed;
  }

  // A part's soldered holes where it is now.
  private partHoles(model: PlacedPartModel): SolderedHole[] {
    const dx = model.at[0] - model.builtAt[0], dy = model.at[1] - model.builtAt[1];
    if (!dx && !dy) return model.holes;
    return model.holes.map(hole => ({
      px: hole.px + dx * GRID_PITCH_PX, py: hole.py + dy * GRID_PITCH_PX, x: hole.x + dx * PITCH, z: hole.z + dy * PITCH,
    }));
  }

  private updateWires(project: ProjectFile): boolean {
    // A wire arches over a hole holding a pin, so where the parts' pins are counts too.
    const pinHoles = this.parts.flatMap(model => this.partHoles(model).map(hole => holeKey(hole.px, hole.py))).sort();
    const wireKey = `${JSON.stringify(project.wires)}|${pinHoles.join(";")}`;
    if (wireKey === this.wireKey) return false;
    this.wireKey = wireKey;
    const laidOut = viewerWires(project);

    if (this.options.chainWires) {
      if (this.chained) this.dispose3d(this.chained);
      // A solder path's holes count as component holes: wires ending at one are joined there, not
      // one straight wire passing through.
      const componentHoles = new Set(pinHoles);
      for (const wire of project.wires) {
        if (isSolderPath(wire)) for (const hole of viewerSolderPath(wire).holes) componentHoles.add(holeKey(hole.x, hole.y));
      }
      const paths = chainWires(laidOut.filter((wire): wire is ViewerWire => !!wire), componentHoles);
      const {built, holes} = this.kit.capture(() => {
        const group = new Group();
        group.add(buildWires(this.kit, paths));
        for (const wire of project.wires) if (isSolderPath(wire)) group.add(buildSolderPath(this.kit, viewerSolderPath(wire)));
        return group;
      });
      this.chained = built;
      this.chainedHoles = holes;
      this.chainedCount = paths.length;
      this.wiresGroup.add(built);
      return true;
    }

    const pool = new Map<string, WireModel[]>();
    for (const wire of this.wires) pool.set(wire.key, [...(pool.get(wire.key) ?? []), wire]);
    const next: WireModel[] = [];
    project.wires.forEach((wire, index) => {
      const jumper = laidOut[index];
      const path = jumper ? chainWires([jumper], new Set())[0] : undefined;
      const solder = isSolderPath(wire) ? viewerSolderPath(wire) : undefined;
      const build: (() => Object3D) | undefined = solder ? () => buildSolderPath(this.kit, solder) : path ? () => buildWire(this.kit, path) : undefined;
      if (!build) return;
      const key = solder ? `solder:${JSON.stringify(solder.points)}` : `jumper:${JSON.stringify(path)}`;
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
    for (const model of this.parts) for (const hole of this.partHoles(model)) holes.set(holeKey(hole.px, hole.py), hole);
    for (const hole of this.options.chainWires ? this.chainedHoles : this.wires.flatMap(wire => wire.holes)) {
      holes.set(holeKey(hole.px, hole.py), hole);
    }
    const jointsKey = Array.from(holes.keys()).sort().join(";");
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
      ...this.parts.map(model => ({object: model.holder, bounds: model.bounds, item: {kind: "part", ref: model.ref} as ModelItem})),
      ...this.wires.map(wire => ({object: wire.object, bounds: wire.bounds, item: {kind: "wire", index: wire.index} as ModelItem})),
    ];
  }

  /** A placed part's model, by ref. */
  partObject(ref: string): Object3D | undefined {
    return this.parts.find(model => model.ref === ref)?.holder;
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
    for (const model of this.parts) this.dispose3d(model.holder);
    for (const wire of this.wires) this.dispose3d(wire.object);
    for (const object of [this.boardGroup, this.chained, this.joints]) if (object) this.dispose3d(object);
    this.parts = [];
    this.wires = [];
    this.boardGroup = this.chained = this.joints = undefined;
    this.chainedHoles = [];
    this.boardKey = this.wireKey = this.jointsKey = "";
    this.kit.dispose();
  }

  dispose() {
    this.clear();
    this.root.removeFromParent();
  }
}
