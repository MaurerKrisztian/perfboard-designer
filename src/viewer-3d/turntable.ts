import {Box3, CanvasTexture, DoubleSide, Mesh, PlaneGeometry, ShadowMaterial, SRGBColorSpace, Texture, Vector3} from "three";
import {initialLayout, layoutProject} from "../project-file/layouts";
import type {ProjectFile} from "../project-file/project-file";
import {BoardModel} from "./board-model";
import {BENCH_COLOR, BoardStage} from "./board-stage";
import {CameraRig, CameraView} from "./camera-rig";

// A board in 3D to look at, on a stage of its own: turned round by a drag, spinning slowly until
// somebody takes hold of it. For the page others show in a frame (embed/, which the builds site's
// posts open) and for the picture of the board a build post starts with (boardPicture(), or posed
// by its author in the Publish dialog). It reads a project file and nothing else, like the viewer.

/** Where the board is seen from, for taking the same picture of it again: the camera's angles, and
 *  how far it is as a share of the distance that shows the whole board. Without `zoom`, a picture
 *  has the board in its middle and as big as it goes. */
export interface BoardPose {
  polar: number;
  azimuth: number;
  zoom?: number;
}

// The first picture taken of a board, a little lower than the angled view, so its parts stand up.
const PICTURE_POSE: BoardPose = {polar: 0.86, azimuth: 0.46};
// How much of a picture the board takes up, across and down.
const PICTURE_FILL = {x: 0.9, y: 0.86};

// Radians a second: a turn in about three quarters of a minute.
const SPIN_SPEED = 0.14;
// A drag of this many CSS px or less is a tap.
const TAP_PX = 4;
// How far below the board its shadow falls, in mm: the board floats a little over it, so there's a shadow to see.
const SHADOW_DROP = 16;

// The light behind the board: brighter in the middle, the bench's own colour at the edges.
function backdrop(): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);
  const glow = ctx.createRadialGradient(256, 150, 10, 256, 160, 330);
  glow.addColorStop(0, "#34564a");
  glow.addColorStop(0.5, "#1a2f26");
  glow.addColorStop(1, BENCH_COLOR);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export class Turntable {
  private readonly stage = new BoardStage();
  private readonly model = new BoardModel();
  private readonly rig = new CameraRig(this.stage.camera);
  private readonly table = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({opacity: 0.5, side: DoubleSide}));
  private readonly backdrop = backdrop();
  private readonly box: Box3;
  private readonly resizeObserver = new ResizeObserver(() => this.resize());
  private readonly pointers = new Map<number, {x: number; y: number}>();
  private host?: HTMLElement;
  private spinning = false;
  private lastFrame = 0;
  private wholeDistance = 1;
  private readonly viewListeners: (() => void)[] = [];

  /** Throws when the browser has no WebGL to draw with. */
  constructor(project: ProjectFile) {
    this.model.update(layoutProject(project, initialLayout(project)));
    const {width, depth} = this.model.frame;
    this.stage.scene.background = this.backdrop;
    this.stage.scene.add(this.model.root);
    this.box = new Box3().setFromObject(this.model.root);
    // Never less than the board itself, nor flatter than a board with parts on it.
    this.box.expandByPoint(new Vector3(-width / 2, -3, -depth / 2));
    this.box.expandByPoint(new Vector3(width / 2, 6, depth / 2));

    const size = Math.hypot(width, depth) * 4;
    this.table.scale.set(size, size, 1);
    this.table.rotation.x = -Math.PI / 2;
    this.table.position.y = -SHADOW_DROP;
    this.table.receiveShadow = true;
    this.stage.scene.add(this.table);

    this.rig.setBoard(width, depth);
    this.stage.fitToBoard(Math.hypot(width, depth) / 2 + 12);
    this.stage.onBeforeFrame(() => this.step());
  }

  get canvas(): HTMLCanvasElement {
    return this.stage.canvas;
  }

  /** Puts it on the page, in `host`, and lets it be turned there. */
  mount(host: HTMLElement, {spin = false, pose}: {spin?: boolean; pose?: BoardPose} = {}) {
    this.host = host;
    host.append(this.canvas);
    this.listen();
    this.resizeObserver.observe(host);
    this.stage.setSize(host.clientWidth, host.clientHeight);
    this.setPose(pose ?? PICTURE_POSE);
    this.spinning = spin && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.lastFrame = performance.now();
    this.stage.start();
  }

  dispose() {
    this.resizeObserver.disconnect();
    this.stage.stop();
    this.canvas.remove();
    this.model.dispose();
    this.table.geometry.dispose();
    this.table.material.dispose();
    this.backdrop.dispose();
    this.stage.dispose();
  }

  // --- Where it's seen from ---

  /** How the board is seen now. */
  get pose(): BoardPose {
    return {polar: this.rig.polar, azimuth: this.rig.azimuth, zoom: this.rig.distance / this.wholeDistance};
  }

  setPose({polar, azimuth, zoom}: BoardPose) {
    this.rig.polar = polar;
    this.rig.azimuth = azimuth;
    this.rig.showBoard(this.box, undefined, false);
    this.wholeDistance = this.rig.distance;
    if (zoom) this.rig.zoom(zoom);
    this.changed();
  }

  /** Turns to one of the preset views. */
  show(view: CameraView) {
    this.hold();
    this.rig.showBoard(this.box, view);
    this.changed();
  }

  /** Which preset it's at, if any. */
  currentView(): CameraView | undefined {
    return this.spinning ? undefined : this.rig.currentView();
  }

  onViewChange(listener: () => void) {
    this.viewListeners.push(listener);
  }

  // Somebody took hold of it: it stops turning by itself.
  private hold() {
    this.spinning = false;
  }

  private changed() {
    this.updateTable();
    this.stage.requestRender();
    for (const listener of this.viewListeners) listener();
  }

  // From below, the shadow would hide the solder side.
  private updateTable() {
    this.table.visible = this.rig.polar < Math.PI / 2 - 0.02;
  }

  private step(): boolean {
    const now = performance.now();
    const seconds = Math.min(0.1, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (this.spinning) {
      this.rig.spin(-SPIN_SPEED * seconds);
      return true;
    }
    const moving = this.rig.step();
    if (moving) {
      this.updateTable();
      if (!this.rig.moving) this.changed();
    }
    return moving;
  }

  private resize() {
    if (!this.host) return;
    const {clientWidth: width, clientHeight: height} = this.host;
    if (!width || !height) return;
    const pose = this.pose;
    this.stage.setSize(width, height);
    // What was in sight stays in sight: a narrow frame shows the board from further away.
    this.setPose(pose);
  }

  // --- Turned by hand ---

  private listen() {
    const {canvas} = this;
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", e => {
      canvas.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, {x: e.clientX, y: e.clientY});
      canvas.style.cursor = "grabbing";
      let moved = 0;
      const start = {x: e.clientX, y: e.clientY};
      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== e.pointerId) return;
        const before = this.pointers.get(e.pointerId);
        if (!before) return;
        moved = Math.max(moved, Math.hypot(move.clientX - start.x, move.clientY - start.y));
        if (moved <= TAP_PX && this.spinning) return;
        this.drag(e.pointerId, before, {x: move.clientX, y: move.clientY});
      };
      const onEnd = (end: PointerEvent) => {
        if (end.pointerId !== e.pointerId) return;
        this.pointers.delete(e.pointerId);
        canvas.style.cursor = "grab";
        // A tap stops it, so it can be looked at.
        if (moved <= TAP_PX) {
          this.hold();
          this.changed();
        }
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onEnd);
        canvas.removeEventListener("pointercancel", onEnd);
      };
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onEnd);
      canvas.addEventListener("pointercancel", onEnd);
    });
    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      this.hold();
      this.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0032));
    }, {passive: false});
    canvas.addEventListener("keydown", e => {
      const turn = {ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2]}[e.key];
      if (turn) this.rig.rotateBy(turn[0], turn[1]);
      else if (e.key === "+" || e.key === "=") this.zoom(0.85);
      else if (e.key === "-") this.zoom(1 / 0.85);
      else return;
      e.preventDefault();
      this.hold();
      this.changed();
    });
  }

  private drag(pointer: number, from: {x: number; y: number}, to: {x: number; y: number}) {
    this.hold();
    const other = [...this.pointers].find(([id]) => id !== pointer)?.[1];
    this.pointers.set(pointer, to);
    if (other) {
      // Two fingers: closer or further apart zooms, turning them spins the board.
      const before = {x: from.x - other.x, y: from.y - other.y}, after = {x: to.x - other.x, y: to.y - other.y};
      const apart = Math.hypot(after.x, after.y);
      if (apart > 1) this.zoom(Math.hypot(before.x, before.y) / apart);
      const twist = Math.atan2(after.y, after.x) - Math.atan2(before.y, before.x);
      this.rig.spin(-Math.atan2(Math.sin(twist), Math.cos(twist)));
    } else {
      this.rig.turn(to.x - from.x, to.y - from.y, Math.max(260, this.canvas.clientHeight));
    }
    this.changed();
  }

  private zoom(factor: number) {
    this.rig.zoom(factor);
    this.changed();
  }

  // --- Pictures ---

  // The outermost points of the board and its parts, whose places in a picture say what of it they take up.
  private outline(): Vector3[] {
    const {width, depth} = this.model.frame;
    const boxes = this.model.partBoxes().map(({bounds}) => bounds).filter(bounds => !bounds.isEmpty());
    boxes.push(new Box3(new Vector3(-width / 2, -1.6, -depth / 2), new Vector3(width / 2, 0, depth / 2)));
    return boxes.flatMap(({min, max}) => [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z)));
  }

  // Puts the board in the middle of a picture, as big as fits. What's nearer looks bigger, so its middle isn't
  // where the camera points; and moving the camera changes how much bigger, so it takes a few goes.
  private fillFrame(width: number, height: number) {
    const {camera} = this.stage;
    const points = this.outline();
    for (let i = 0; i < 5; i++) {
      camera.clearViewOffset();
      const seen = points.map(point => point.clone().project(camera));
      const [left, right] = [Math.min(...seen.map(p => p.x)), Math.max(...seen.map(p => p.x))];
      const [bottom, top] = [Math.min(...seen.map(p => p.y)), Math.max(...seen.map(p => p.y))];
      const size = Math.max((right - left) / 2 / PICTURE_FILL.x, (top - bottom) / 2 / PICTURE_FILL.y);
      camera.setViewOffset(width, height, (left + right) / 4 * width, -(top + bottom) / 4 * height, width, height);
      if (Math.abs(size - 1) < 0.01) return;
      this.rig.zoom(size);
    }
  }

  /** A picture of the board as it's seen from `pose`, or from where it's seen now. */
  picture(width: number, height: number, pose: BoardPose = this.pose): Promise<Blob> {
    const {renderer, camera} = this.stage;
    const shown = {pose: this.pose, ratio: renderer.getPixelRatio()};
    renderer.setPixelRatio(1);
    this.stage.setSize(width, height);
    this.setPose(pose);
    if (!pose.zoom) this.fillFrame(width, height);
    this.stage.render();
    camera.clearViewOffset();
    // Copied off the canvas now, before the page is painted and it's cleared.
    const copy = document.createElement("canvas");
    copy.width = width;
    copy.height = height;
    copy.getContext("2d")?.drawImage(this.canvas, 0, 0, width, height);
    renderer.setPixelRatio(shown.ratio);
    if (this.host) this.stage.setSize(this.host.clientWidth, this.host.clientHeight);
    this.setPose(shown.pose);
    return new Promise((resolve, reject) => {
      copy.toBlob(blob => blob ? resolve(blob) : reject(new Error("The picture couldn't be made.")), "image/png");
    });
  }
}

/** A picture of a board from `pose`, without showing it anywhere. Throws when there's no WebGL. */
export async function boardPicture(project: ProjectFile, {width, height, pose = PICTURE_POSE}: {width: number; height: number; pose?: BoardPose}): Promise<Blob> {
  const turntable = new Turntable(project);
  try {
    return await turntable.picture(width, height, pose);
  } finally {
    turntable.dispose();
  }
}
