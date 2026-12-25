import {boardAppearance} from "../project-file/board-appearance";
import {boardSizeMm} from "../project-file/board-size";
import {Box3, Intersection, Mesh, Object3D, Raycaster, Vector2, Vector3} from "three";
import type {GridPos} from "../project-file/grid";
import {gridToPx} from "../project-file/grid";
import type {ProjectFile} from "../project-file/project-file";
import {BoardModel, ModelItem} from "./board-model";
import {BoardMarks, BoardMarksLayer} from "./board-marks";
import {BoardLabel, BoardLabelsLayer, PinLabel} from "./board-labels";
import {BoardStage} from "./board-stage";
import {CameraRig, CameraView} from "./camera-rig";
import {BOARD_BOTTOM_Y, PITCH} from "./scene-kit";
import {LiveCircuitLayer} from "./live-circuit";
import {exportGlb} from "./export-model";

// The 3D board the editor edits on (src/features/board-3d/): the board model kept up to date with
// each change (board-model.ts), the editor's marks over it (board-marks.ts), a camera the editor
// moves (camera-rig.ts), and what's under the pointer, so the editor's own tools work on it as on
// the flat board. It knows nothing of the editor: it's handed project files and marks, and answers
// in the board's terms (drawing px, refs, wire indexes), never touching the editor's state. Loaded
// on demand, like the read-only viewer, so three.js stays out of the editor's main bundle.

export type {BoardMarks} from "./board-marks";
export type {BoardLabel, PinLabel} from "./board-labels";
export type {CameraView} from "./camera-rig";

/** What's under a point of the 3D board's view. */
export interface BoardPick {
  // The point of the board's face toward the camera (its top, or from below its bottom) under the
  // pointer, in drawing px (x right, y down from the board's top-left corner, as the 2D board's).
  board?: {x: number; y: number};
  // The part or wire in front of everything else there, if any: where on the board it is (drawing
  // px, under the point hit), how high the point hit is (mm over the top face), and whether it's a
  // lead or a pin (what a wire is soldered to) rather than a part's body.
  hit?: {item: ModelItem; at: {x: number; y: number}; height: number; pin: boolean};
}

const MM_PER_PX = PITCH / 50;
// How far in from its edge a see-through part is still picked: at least this (mm), and more on a board
// seen small, to stay this wide on screen (CSS px), up to a limit.
const GLASS_EDGE_MM = 0.8;
const GLASS_EDGE_ON_SCREEN = 10;
const GLASS_EDGE_MAX_MM = 1.8;

export class BoardEditor3d {
  private readonly stage = new BoardStage();
  private readonly rig = new CameraRig(this.stage.camera);
  private readonly model = new BoardModel();
  private readonly marks = new BoardMarksLayer(this.model);
  // Parts' and pins' names, over the view.
  private readonly names = new BoardLabelsLayer(this.model, () => this.stage.requestRender());
  // A circuit running on it, while there's one.
  readonly live = new LiveCircuitLayer(this.model, this.stage);
  private readonly raycaster = new Raycaster();
  private readonly resizeObserver: ResizeObserver;
  private host?: HTMLElement;
  private sizeKey = "";
  private fitWhenSized = true;
  private readonly viewListeners: (() => void)[] = [];
  private lastView: CameraView | undefined = "angled";
  private readonly faceListeners: ((fromBelow: boolean) => void)[] = [];
  private lastFromBelow = false;

  constructor() {
    this.stage.scene.add(this.model.root, this.marks.root);
    this.stage.onBeforeFrame(() => {
      const moving = this.rig.step();
      const view = this.rig.currentView();
      if (view !== this.lastView) {
        this.lastView = view;
        for (const listener of this.viewListeners) listener();
      }
      const fromBelow = this.fromBelow;
      if (fromBelow !== this.lastFromBelow) {
        this.lastFromBelow = fromBelow;
        for (const listener of this.faceListeners) listener(fromBelow);
      }
      return moving;
    });
    this.stage.onAfterRender(() => this.placeLabels());
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.rig.apply();
  }

  get canvas(): HTMLCanvasElement {
    return this.stage.canvas;
  }

  /** Puts the view on the page, in `host`, and starts drawing it. */
  mount(host: HTMLElement) {
    this.host = host;
    host.append(this.canvas, this.names.element);
    this.resizeObserver.observe(host);
    this.resize();
    this.stage.start();
  }

  /** Takes it off the page, keeping the board for when it's back. */
  unmount() {
    this.stage.stop();
    this.resizeObserver.disconnect();
    this.canvas.remove();
    this.names.element.remove();
    this.host = undefined;
  }

  private resize() {
    if (!this.host) return;
    const {clientWidth: width, clientHeight: height} = this.host;
    if (!width || !height) return;
    this.stage.setSize(width, height);
    if (this.fitWhenSized && this.sizeKey) {
      this.fitWhenSized = false;
      this.rig.showBoard(this.boardBox(), "angled", false);
    }
    this.rig.apply();
    this.stage.requestRender();
  }

  // The board and everything on it.
  private boardBox(): Box3 {
    const box = new Box3().setFromObject(this.model.root);
    // Never less than the board itself, nor flatter than a board with parts on it.
    box.expandByPoint(new Vector3(-this.model.frame.width / 2, -3, -this.model.frame.depth / 2));
    box.expandByPoint(new Vector3(this.model.frame.width / 2, 6, this.model.frame.depth / 2));
    return box;
  }

  private boardRadius(): number {
    // Parts stand up to ~20mm proud of the board, so leave room above it too.
    return Math.hypot(this.model.frame.width, this.model.frame.depth) / 2 + 12;
  }

  /** Shows `project` with the editor's `marks` over it, `labels` over its parts and `pins`' names
   *  by them. */
  show(project: ProjectFile, marks: BoardMarks, labels: BoardLabel[] = [], pins: PinLabel[] = []) {
    const changed = this.model.update(project, marks.seeThrough);
    const board = project.board;
    // Boards with margins carry their own printed labels, and so do breadboards. Bare grids use
    // the external guides.
    const external = board.type !== "breadboard" && boardAppearance(board).silk !== "none" && !boardSizeMm(board).bordered;
    this.marks.setHoleLabels(external ? board : undefined);
    const sizeKey = this.model.frame.sizeKey;
    if (sizeKey !== this.sizeKey) {
      const first = !this.sizeKey;
      this.sizeKey = sizeKey;
      this.marks.forgetGlows();
      this.rig.setBoard(this.model.frame.width, this.model.frame.depth);
      this.stage.fitToBoard(this.boardRadius());
      // A new board is shown whole; the first, once the view knows its size.
      if (first && !this.canvas.clientWidth) this.fitWhenSized = true;
      else {
        this.fitWhenSized = false;
        this.rig.showBoard(this.boardBox(), first ? "angled" : undefined, !first);
      }
    }
    if (changed) this.stage.boardChanged();
    if (changed) this.live.boardChanged(project);
    this.marks.update(marks, this.fromBelow);
    this.names.update(project, labels, pins);
    this.stage.requestRender();
  }

  // --- What's under the pointer ---

  private ndc(clientX: number, clientY: number): Vector2 {
    const rect = this.canvas.getBoundingClientRect();
    return new Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  }

  /** Whether the camera is under the board, looking at its solder side. */
  get fromBelow(): boolean {
    return this.stage.camera.position.y < BOARD_BOTTOM_Y / 2;
  }

  // The height (mm) of the board's face toward the camera.
  private get faceHeight(): number {
    return this.fromBelow ? BOARD_BOTTOM_Y : 0;
  }

  /** The point of the board's face under the pointer, or of the level plane `height` mm over the top
   *  face, in drawing px. */
  boardPointAt(clientX: number, clientY: number, height = this.faceHeight): {x: number; y: number} | undefined {
    const point = this.rig.boardPointAt(this.ndc(clientX, clientY), height);
    return point ? this.model.frame.toPx(point.x, point.z) : undefined;
  }

  /** What's under the pointer: the board's face, and the part or wire in front, if any. */
  pick(clientX: number, clientY: number): BoardPick {
    const ndc = this.ndc(clientX, clientY);
    this.raycaster.setFromCamera(ndc, this.stage.camera);
    const ray = this.raycaster.ray;
    const facePoint = this.rig.boardPointAt(ndc, this.faceHeight);
    const pick: BoardPick = facePoint ? {board: this.model.frame.toPx(facePoint.x, facePoint.z)} : {};
    // The board is solid: nothing behind its face (from this side) can be hit. Off the board's
    // edges there's nothing to hide behind.
    const onBoard = !!facePoint && Math.abs(facePoint.x) <= this.model.frame.width / 2 && Math.abs(facePoint.z) <= this.model.frame.depth / 2;
    const faceDistance = onBoard && facePoint ? facePoint.distanceTo(ray.origin) : Infinity;
    let best: {hit: Intersection; item: ModelItem} | undefined;
    // From below, only the wires, solder and surface-mount parts under the board are seen to pick:
    // the other parts are on its other side, but for the tips of their leads. From above, those
    // surface-mount parts are hidden under it.
    const fromBelow = this.fromBelow;
    for (const target of this.model.pickTargets()) {
      if (target.item.kind === "part" && fromBelow !== !!target.bottom) continue;
      if (!ray.intersectsBox(target.bounds)) continue;
      const hits = this.raycaster.intersectObject(target.object, true).filter(hit => !hit.object.userData.mark);
      const first = target.glass ? hits.find(hit => this.catchesClick(hit, target.bounds)) : hits[0];
      if (first && first.distance < faceDistance && (!best || first.distance < best.hit.distance)) best = {hit: first, item: target.item};
    }
    if (best) {
      const {point, object} = best.hit;
      pick.hit = {
        item: best.item,
        at: this.model.frame.toPx(point.x, point.z),
        height: point.y,
        pin: best.item.kind === "part" && this.model.isPinMaterial((object as Mesh).material),
      };
    }
    return pick;
  }

  // Whether a see-through part is hit where it's picked: on a pin, or along the edge of its body. The
  // rest lets the pointer through to what's under it, as on the flat board (part-see-through.ts).
  private catchesClick({object, point}: Intersection, bounds: Box3): boolean {
    if (this.model.isPinMaterial((object as Mesh).material)) return true;
    const reach = Math.max(GLASS_EDGE_MM, Math.min(GLASS_EDGE_MAX_MM, GLASS_EDGE_ON_SCREEN * this.drawingPerCssPx() * MM_PER_PX));
    return Math.min(point.x - bounds.min.x, bounds.max.x - point.x, point.z - bounds.min.z, bounds.max.z - point.z) <= reach;
  }

  /** Drawing px per CSS px, about the middle of the view: how big things look. */
  drawingPerCssPx(): number {
    const height = this.canvas.clientHeight || 1;
    const perPx = 2 * this.rig.distance * Math.tan(this.stage.camera.fov * Math.PI / 360) / height;
    return perPx / MM_PER_PX;
  }

  private toScreen(point: Vector3): {x: number; y: number} {
    const rect = this.canvas.getBoundingClientRect();
    const projected = point.clone().project(this.stage.camera);
    return {x: rect.left + (projected.x + 1) / 2 * rect.width, y: rect.top + (1 - projected.y) / 2 * rect.height};
  }

  /** Where hole [col, row] is on the page, on the face toward the camera. */
  holeToScreen([col, row]: GridPos): {x: number; y: number} {
    return this.toScreen(this.model.frame.point(gridToPx(col), gridToPx(row), this.faceHeight));
  }

  /** Where a part's middle is on the page, to point at it. */
  partToScreen(ref: string): {x: number; y: number} | undefined {
    const bounds = this.model.partBounds(ref);
    return bounds && !bounds.isEmpty() ? this.toScreen(bounds.getCenter(new Vector3())) : undefined;
  }

  // --- Moving the camera ---

  /** Turns the board round by a drag of (dx, dy) CSS px. */
  turn(dx: number, dy: number) {
    this.rig.turn(dx, dy, this.canvas.clientHeight);
    this.stage.requestRender();
  }

  /** Spins the board round its upright axis (two fingers twisting). */
  spin(radians: number) {
    if (!radians) return;
    this.rig.spin(radians);
    this.stage.requestRender();
  }

  startPan(clientX: number, clientY: number) {
    this.rig.startPan(this.ndc(clientX, clientY));
  }

  panTo(clientX: number, clientY: number, dx: number, dy: number) {
    this.rig.panTo(this.ndc(clientX, clientY), dx, dy, this.canvas.clientHeight);
    this.stage.requestRender();
  }

  endPan() {
    this.rig.endPan();
  }

  /** Zooms by `factor` (under 1 is closer) toward the point of the board under the pointer. */
  zoomAt(factor: number, clientX: number, clientY: number) {
    this.rig.zoom(factor, this.rig.boardPointAt(this.ndc(clientX, clientY), 0));
    this.stage.requestRender();
  }

  /** Zooms in (or with a negative step, out) about the middle of the view. */
  zoomStep(steps: number) {
    this.rig.zoom(Math.pow(0.8, steps));
    this.stage.requestRender();
  }

  /** The whole board, from one of the preset views, or as it's seen now. */
  showWhole(view?: CameraView) {
    this.rig.showBoard(this.boardBox(), view);
    this.stage.requestRender();
  }

  /** Turns the view by these angles (radians round the board, and up or down), smoothly. */
  rotateView(azimuth: number, polar: number) {
    this.rig.rotateBy(azimuth, polar);
    this.stage.requestRender();
  }

  /** Moves the camera in on a part. */
  focusOnPart(ref: string) {
    const bounds = this.model.partBounds(ref);
    if (!bounds || bounds.isEmpty()) return;
    this.rig.focus(bounds);
    this.stage.requestRender();
  }

  /** Which preset view the camera is at, if any. */
  currentView(): CameraView | undefined {
    return this.rig.currentView();
  }

  onViewChange(listener: () => void) {
    this.viewListeners.push(listener);
  }

  /** Runs `listener` when the camera goes under the board, to its solder side, or back over it. */
  onFaceChange(listener: (fromBelow: boolean) => void) {
    this.faceListeners.push(listener);
  }

  // --- Names over the parts and pins ---

  private placeLabels() {
    const {width, height} = this.canvas.getBoundingClientRect();
    this.names.place(this.stage.camera, width, height, this.fromBelow);
  }

  // --- Pictures and models of it ---

  /** The board as it's seen now, without the editor's marks, as a PNG data URL. */
  screenshot(): string {
    this.marks.setVisible(false);
    this.names.element.hidden = true;
    this.stage.render();
    const url = this.canvas.toDataURL("image/png");
    this.marks.setVisible(true);
    this.names.element.hidden = false;
    this.stage.requestRender();
    return url;
  }

  /** The board as a .glb file, for other 3D programs (export-model.ts). */
  exportModel(): Promise<Blob> {
    return exportGlb(this.model.solidCopy());
  }

  /** A part's or wire's model (for a test or a look). */
  objectOf(item: ModelItem): Object3D | undefined {
    return item.kind === "part" ? this.model.partObject(item.ref) : this.model.wireObject(item.index);
  }

  dispose() {
    this.unmount();
    this.names.dispose();
    this.live.dispose();
    this.marks.dispose();
    this.model.dispose();
    this.stage.dispose();
  }
}

/** Starts a 3D board: throws if the browser has no WebGL. */
export function createBoardEditor3d(): BoardEditor3d {
  return new BoardEditor3d();
}
