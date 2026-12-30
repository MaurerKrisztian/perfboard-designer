import {
  BufferAttribute, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Object3D, Plane, PlaneGeometry, Raycaster, ShaderMaterial,
  ShadowMaterial, Vector2, Vector3,
} from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {Face, limit, Opening} from "../../project-file/enclosure";
import {MOUNT_MM} from "../../project-file/mounting-holes";
import {BoardStage} from "../board-stage";
import type {BoardModel} from "../board-model";
import {disposeObject} from "../dispose";
import {BOARD_THICKNESS} from "../scene-kit";
import {CasePlan, isEnd, openingHeight, SLIDE} from "./fit";
import {SNAP} from "./snap-fit";
import {CaseSolids, printLayout, PrintParts} from "./solids";

export type AssemblyView = "Exploded" | "Open" | "Closed" | "X-ray" | "Print";
export interface Display {
  view: AssemblyView;
  parts: PrintParts;
  dimensions: boolean;
  board: boolean;
  editing?: number;
}
export type CameraAngle = "angled" | Face;
type Handle = "width" | "height";
type Drag = {id: number; from: Vector2; handle?: Handle; original: Opening; draft: Opening};

const directions = {
  angled: new Vector3(0.55, 0.94, 1),
  lid: new Vector3(0, 1, 0.0001), front: new Vector3(0, 0, 1), back: new Vector3(0, 0, -1),
  right: new Vector3(1, 0, 0), left: new Vector3(-1, 0, 0),
};

// A 5 mm grid on the work surface. Fade away from the work and towards grazing angles.
function bench() {
  const floor = new Group();
  const geometry = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const grid = new Mesh(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec3 world;
      varying vec2 coord;
      void main() {
        coord = uv - .5;
        world = (modelMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
      }`,
    fragmentShader: `
      varying vec3 world;
      varying vec2 coord;
      void main() {
        vec2 p = world.xz / 5.;
        vec2 grid = abs(fract(p - .5) - .5) / fwidth(p);
        float strength = (1. - min(min(grid.x, grid.y), 1.)) * (1. - smoothstep(.08, .45, length(coord)));
        gl_FragColor = vec4(.51, .67, .62, strength * .22 * normalize(cameraPosition - world).y);
      }`,
  }));
  const shade = new Mesh(geometry, new ShadowMaterial({opacity: 0.45, depthWrite: false}));
  shade.receiveShadow = true;
  shade.renderOrder = 1;
  floor.add(grid, shade);
  floor.position.y = -0.02;
  return floor;
}

export class CasePreview {
  private stage = new BoardStage();
  private controls: OrbitControls;
  private observer: ResizeObserver;
  private ground = bench();
  private material = new MeshStandardMaterial({roughness: 0.64, metalness: 0.08, envMapIntensity: 0.4, flatShading: true});
  private base = new Mesh(undefined, this.material);
  private lid = new Mesh(undefined, this.material);
  private frame = new Mesh(undefined, new MeshStandardMaterial({color: "#e9a356", roughness: 0.7, flatShading: true}));
  private marks = document.createElement("canvas");
  private plan?: CasePlan;
  private display?: Display;
  private drag?: Drag;
  private size = 1;
  private totalHeight = 1;
  private footprint = {width: 1, depth: 1};
  // What lies on the board's underside, moved with it when the board is thinner or thicker.
  private model?: BoardModel;
  private underside: {object: Object3D; y: number}[] = [];
  private slab?: {positions: BufferAttribute; original: ArrayLike<number>};

  constructor(private host: HTMLElement,
    private editOpening: (from: Opening, to: Opening) => void) {
    const {scene, camera, canvas} = this.stage;
    this.host.append(canvas, this.marks);
    this.marks.style.pointerEvents = "none";
    canvas.style.cursor = "grab";
    this.stage.renderer.toneMappingExposure = 0.7;
    scene.background = new Color("#0c1716");
    const rim = new DirectionalLight("#d3eaff", 1.7);
    rim.position.set(-1, 1, -1);
    scene.add(this.base, this.lid, this.frame, this.ground, rim);
    for (const mesh of [this.base, this.lid, this.frame]) {
      mesh.rotation.x = -Math.PI / 2;
      mesh.receiveShadow = true;
    }
    camera.fov = 32;
    this.controls = new OrbitControls(camera, canvas);
    this.controls.addEventListener("change", () => this.stage.requestRender());
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    canvas.addEventListener("pointerdown", this.begin, true);
    canvas.addEventListener("pointermove", this.move);
    canvas.addEventListener("pointerup", this.end);
    canvas.addEventListener("pointercancel", this.end);
    this.stage.onAfterRender(() => this.annotate());
    this.resize();
    this.stage.start();
  }

  // Keep the stage, camera and controls when moving between boards.
  private attach(model: BoardModel) {
    this.model?.root.removeFromParent();
    this.model = model;
    this.stage.scene.add(model.root);
    this.slab = undefined;
    this.plan = undefined;
    const joints = model.root.getObjectByName("Solder joints");
    this.underside = [
      ...model.pickTargets().filter(({bounds}) => bounds.min.y + bounds.max.y < -2 * BOARD_THICKNESS).map(({object}) => object),
      ...(joints ? [joints] : []),
    ].map(object => ({object, y: object.position.y}));
    model.root.getObjectByName("Board")?.traverse(child => {
      if (!(child instanceof Mesh) || !(child.geometry instanceof ExtrudeGeometry)) return;
      const positions = child.geometry.getAttribute("position") as BufferAttribute;
      this.slab = {positions, original: positions.array.slice()};
    });
  }

  // Draws the board at its measured size: its outline and mounting holes move, its grid stays put.
  private resizeSlab(plan: CasePlan) {
    if (!this.slab || !this.model) return;
    const {positions, original} = this.slab;
    const {width, depth, gridWidth, gridDepth} = this.model.frame;
    const {settings} = plan;
    const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
    for (let i = 0; i < positions.count; i++) {
      const x = original[3 * i], z = original[3 * i + 2];
      const drill = plan.holeWidth > 0 && Math.hypot(Math.abs(x) - (plan.holeWidth - settings.holeWidthOffset) / 2,
        Math.abs(z) - (plan.holeDepth - settings.holeDepthOffset) / 2) < MOUNT_MM / 2 + 0.01;
      const grid = near(Math.abs(x), gridWidth / 2) && near(Math.abs(z), gridDepth / 2) && !(near(width, gridWidth) && near(depth, gridDepth));
      const dx = drill ? settings.holeWidthOffset : grid ? 0 : plan.boardWidth - width;
      const dz = drill ? settings.holeDepthOffset : grid ? 0 : plan.boardDepth - depth;
      positions.setX(i, x + Math.sign(x) * dx / 2);
      positions.setZ(i, z + Math.sign(z) * dz / 2);
    }
    positions.needsUpdate = true;
  }

  private resize() {
    const {clientWidth: w, clientHeight: h} = this.host;
    if (!w || !h) return;
    this.stage.setSize(w, h);
    const scale = this.stage.renderer.getPixelRatio();
    this.marks.width = w * scale;
    this.marks.height = h * scale;
    this.fit();
  }

  update(model: BoardModel, plan: CasePlan, solids: CaseSolids, display: Display) {
    if (model !== this.model) this.attach(model);
    if (this.plan !== plan || this.display?.editing !== display.editing || this.display?.view !== display.view) this.drag = undefined;
    const previous = this.display?.view;
    const changeView = previous !== display.view;
    const bed = display.view === "Print" ? printLayout(plan, display.parts) : undefined;
    const refit = changeView || !!this.plan?.frame !== !!plan.frame || this.plan?.height !== plan.height ||
      this.plan?.width !== plan.width || this.plan.depth !== plan.depth ||
      (bed && (this.display?.parts !== display.parts || bed.width !== this.footprint.width || bed.depth !== this.footprint.depth));
    this.plan = plan;
    this.display = display;
    const {view} = display;
    const {width, depth, height, seam, boardY, settings} = plan;
    const exploded = view === "Exploded", glass = view === "X-ray";
    this.base.geometry = solids.base;
    this.lid.geometry = solids.lid;
    this.material.color.set(settings.color);
    this.material.transparent = glass;
    this.material.opacity = glass ? 0.23 : 1;
    this.material.depthWrite = !glass;
    this.material.needsUpdate = true;
    this.base.castShadow = !glass;
    this.lid.castShadow = !glass && !exploded;
    model.root.visible = !bed && display.board;
    const slide = settings.closure === "slide";
    this.frame.visible = !!solids.frame && (!bed || display.parts === "both" || display.parts === "frame");
    if (solids.frame) this.frame.geometry = solids.frame;
    this.base.visible = !bed || display.parts === "both" || display.parts === "base";
    this.lid.visible = bed ? display.parts === "both" || display.parts === "lid" : view !== "Open";
    this.resizeSlab(plan);
    model.root.getObjectByName("Board")?.scale.setY(settings.boardThickness / BOARD_THICKNESS);
    for (const {object, y} of this.underside) object.position.y = y + BOARD_THICKNESS - settings.boardThickness;
    const gap = Math.max(plan.snaps.length ? SNAP.drop + 4 : 12, Math.min(0.65 * depth, 0.45 * width));
    const rise = exploded ? seam - boardY + gap : 0;
    model.root.position.set(plan.x, boardY + rise, plan.z);
    this.base.position.set(bed?.base.x ?? 0, 0, -(bed?.base.y ?? 0));
    this.frame.rotation.x = bed ? Math.PI / 2 : -Math.PI / 2;
    const frameRise = exploded && plan.frame ? rise + gap : 0;
    this.frame.position.set(bed?.frame.x ?? 0, bed ? seam - SLIDE.frameGap : frameRise, -(bed?.frame.y ?? 0));
    this.lid.rotation.x = bed && !slide ? Math.PI / 2 : -Math.PI / 2;
    const lidRise = exploded ? (plan.frame ? frameRise : rise) + gap : 0;
    this.lid.position.set(bed?.lid.x ?? 0, bed ? slide ? -seam : height : lidRise, -(bed?.lid.y ?? 0));
    this.totalHeight = bed ? bed.height : this.lid.visible ? height + lidRise : slide ? height : seam;
    this.footprint = bed ?? plan;
    this.size = Math.hypot(this.footprint.width, this.footprint.depth, this.totalHeight);
    this.ground.scale.setScalar(this.size * 3);
    this.stage.fitToBoard(this.size);
    this.controls.minDistance = this.size * 0.18;
    this.controls.maxDistance = this.size * 7;
    // Keep the same line of sight when comparing the fitted board with the closed or X-ray case.
    const reset = changeView && (!previous || previous === "Print" || previous === "Exploded" || bed || exploded);
    if (refit) this.fit(reset ? "angled" : undefined);
  }

  fit(angle?: CameraAngle) {
    const {camera} = this.stage;
    if (!this.plan) return;
    const {width, depth} = this.footprint;
    const direction = angle ? directions[angle].clone() : camera.position.clone().sub(this.controls.target);
    if (angle === "angled" && this.display?.view === "Exploded") direction.y = 0.53;
    if (angle === "angled" && this.display?.view === "Print") direction.set(0.35, 1.8, 1);
    direction.normalize();
    this.controls.target.set(0, this.totalHeight / 2, 0);
    camera.position.copy(this.controls.target).addScaledVector(direction, this.size);
    camera.lookAt(this.controls.target);
    camera.updateMatrixWorld();
    // Fit every corner in camera space, reserving room outside the model for witness lines.
    const tangent = Math.tan(camera.fov * Math.PI / 360);
    const {clientWidth: w, clientHeight: h} = this.host;
    const fillX = Math.min(0.82, Math.max(0.6, 1 - (w < 600 ? 142 : 240) / w));
    const fillY = Math.min(0.76, Math.max(0.62, 1 - (h < 480 ? 100 : 224) / h));
    let distance = 0;
    for (const x of [-width / 2, width / 2]) for (const y of [0, this.totalHeight]) for (const z of [-depth / 2, depth / 2]) {
      const p = new Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      distance = Math.max(distance, this.size + p.z + Math.max(Math.abs(p.x) / (camera.aspect * fillX), Math.abs(p.y) / fillY) / tangent);
    }
    camera.position.copy(this.controls.target).addScaledVector(direction, distance);
    this.controls.update();
    this.stage.requestRender();
  }

  zoom(factor: number) {
    const {camera} = this.stage;
    camera.position.sub(this.controls.target).multiplyScalar(factor).add(this.controls.target);
    this.controls.update();
  }

  private project(x: number, y: number, z: number) {
    const p = new Vector3(x, y, z).project(this.stage.camera);
    return new Vector2((p.x + 1) * this.host.clientWidth / 2, (1 - p.y) * this.host.clientHeight / 2);
  }

  private annotate() {
    const ctx = this.marks.getContext("2d");
    if (!ctx || !this.plan || !this.display) return;
    const scale = this.stage.renderer.getPixelRatio();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, this.marks.width, this.marks.height);
    const {width, depth} = this.footprint;
    const {camera} = this.stage;
    if (this.display.dimensions && camera.position.y >= 0) {
      const horizontal = camera.position.clone().sub(this.controls.target).normalize();
      const top = horizontal.y > 0.9;
      const x = (horizontal.x >= 0 && !top ? 1 : -1) * width / 2, z = (horizontal.z >= 0 ? 1 : -1) * depth / 2;
      const y = top ? this.totalHeight : 0;
      const front = this.project(x, y, z);
      const left = this.project(-x, y, z), right = this.project(x, y, -z);
      const center = this.project(0, this.totalHeight / 2, 0);
      if (Math.abs(horizontal.x) < 0.93) dimension(ctx, front, left, center, width);
      if (Math.abs(horizontal.z) < 0.93) dimension(ctx, front, right, center, depth);
      if (!top && this.display.view !== "Exploded" && this.display.view !== "Print") {
        dimension(ctx, left, this.project(-x, this.totalHeight, z), center, this.totalHeight);
      }
    }
    const selected = this.drag?.draft ?? this.selected();
    if (selected) {
      const screen = (u: number, v: number) => this.onScreen(selected, u, v);
      const mid = screen(0, 0);
      const w = selected.width / 2, h = openingHeight(selected) / 2;
      const r = selected.shape === "rectangle" ? 0 : Math.min(w, h);
      ctx.strokeStyle = this.plan.errors[this.display.editing ?? -1] ? "#ff7966" : "#ffbc72";
      ctx.fillStyle = "#eb984a40";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let side = 0; side < 4; side++) {
        for (let step = 0; step <= 12; step++) {
          const t = (side + step / 12) * Math.PI / 2;
          const p = screen((side === 0 || side === 3 ? 1 : -1) * (w - r) + r * Math.cos(t),
            (side < 2 ? 1 : -1) * (h - r) + r * Math.sin(t));
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mid.x - 6, mid.y); ctx.lineTo(mid.x + 6, mid.y);
      ctx.moveTo(mid.x, mid.y - 6); ctx.lineTo(mid.x, mid.y + 6);
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      for (const {edge, grip} of this.handles(selected)) {
        ctx.beginPath();
        ctx.moveTo(edge.x, edge.y);
        ctx.lineTo(grip.x, grip.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(grip.x, grip.y, 5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = "#39291c";
        ctx.stroke();
        ctx.restore();
      }
      if (this.drag?.handle) {
        const label = selected.shape === "round" ? "Ø" + selected.width : selected.width + " × " + selected.height;
        measurement(ctx, mid, label + " mm");
      }
    }
  }

  private onScreen(hole: Opening, du: number, dv: number) {
    const p = this.onPanel(hole.face, hole.u + du, hole.v + dv);
    return this.project(p.x, p.y, p.z);
  }

  // Keep the grips away from the crosshair even on a small aperture or a phone screen.
  private handles(hole: Opening) {
    const mid = this.onScreen(hole, 0, 0);
    const handle = (name: Handle, edge: Vector2) => {
      const offset = edge.clone().sub(mid);
      const grip = offset.length() >= 24 ? edge : offset.setLength(24).add(mid);
      return {name, edge, grip};
    };
    const grips = [handle("width", this.onScreen(hole, hole.width / 2, 0))];
    if (hole.shape !== "round") grips.push(handle("height", this.onScreen(hole, 0, hole.height / 2)));
    return grips;
  }

  private selected() {
    if (this.display?.editing === undefined || this.display.view === "Print") return;
    const opening = this.plan?.openings[this.display.editing];
    if (!opening || (opening.face === "lid" && !this.lid.visible)) return;
    const point = this.onPanel(opening.face, 0, 0);
    if (this.stage.camera.position.clone().sub(point).dot(directions[opening.face]) > 0) return opening;
  }

  private onPanel(face: Face, u: number, v: number) {
    const {width, depth, height} = this.plan as CasePlan;
    if (face === "lid") return new Vector3(u, height + this.lid.position.y, v);
    return isEnd(face) ? new Vector3((face === "right" ? 1 : -1) * width / 2, v, u)
      : new Vector3(u, v, (face === "front" ? 1 : -1) * depth / 2);
  }

  private coordinates(e: PointerEvent, hole: Opening) {
    const rect = this.host.getBoundingClientRect();
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2(2 * (e.clientX - rect.left) / rect.width - 1, 1 - 2 * (e.clientY - rect.top) / rect.height), this.stage.camera);
    const normal = directions[hole.face].clone();
    if (hole.face === "lid") normal.set(0, 1, 0);
    if (ray.ray.direction.dot(normal) >= -0.1) return;
    const plane = new Plane().setFromNormalAndCoplanarPoint(normal, this.onPanel(hole.face, 0, 0));
    const p = ray.ray.intersectPlane(plane, new Vector3());
    if (p) return new Vector2(isEnd(hole.face) ? p.z : p.x, hole.face === "lid" ? p.z : p.y);
  }

  private begin = (e: PointerEvent) => {
    const hole = this.selected();
    if (!hole || e.button !== 0 || this.drag) return;
    const point = this.coordinates(e, hole);
    if (!point) return;
    const rect = this.host.getBoundingClientRect();
    const cursor = new Vector2(e.clientX - rect.left, e.clientY - rect.top);
    const hit = e.pointerType === "touch" ? 13 : 9;
    const handle = this.handles(hole).find(({grip}) => cursor.distanceTo(grip) < hit)?.name;
    if (!handle && cursor.distanceTo(this.onScreen(hole, 0, 0)) > hit &&
      (Math.abs(point.x - hole.u) > hole.width / 2 || Math.abs(point.y - hole.v) > openingHeight(hole) / 2)) return;
    e.stopImmediatePropagation();
    this.stage.canvas.setPointerCapture(e.pointerId);
    this.drag = {id: e.pointerId, from: point, handle, original: hole, draft: {...hole}};
  };

  private move = (e: PointerEvent) => {
    if (e.pointerId !== this.drag?.id) return;
    const {original, draft, from, handle} = this.drag;
    const p = this.coordinates(e, original);
    if (!p) return;
    const delta = p.sub(from);
    if (handle === "width") draft.width = limit("width", original.width + 2 * delta.x);
    else if (handle === "height") draft.height = limit("height", original.height + 2 * delta.y);
    else {
      draft.u = original.u + delta.x;
      draft.v = original.v + delta.y;
    }
    this.stage.requestRender();
  };

  private end = (e: PointerEvent) => {
    if (e.pointerId !== this.drag?.id) return;
    const {original, draft} = this.drag;
    this.drag = undefined;
    if (e.type === "pointerup") this.editOpening(original, draft);
    this.stage.requestRender();
  };

  dispose() {
    this.observer.disconnect();
    this.controls.dispose();
    this.frame.material.dispose();
    this.material.dispose();
    disposeObject(this.ground);
    this.stage.dispose();
    this.stage.canvas.remove();
    this.marks.remove();
  }
}

function dimension(ctx: CanvasRenderingContext2D, a: Vector2, b: Vector2, center: Vector2, length: number) {
  const line = b.clone().sub(a);
  if (line.length() < 65) return;
  const normal = new Vector2(-line.y, line.x).normalize();
  if (normal.dot(a.clone().sub(center)) < 0) normal.negate();
  const start = a.clone().addScaledVector(normal, 24), end = b.clone().addScaledVector(normal, 24);
  ctx.strokeStyle = "#b1d1c7a6";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const p of [a, b]) {
    ctx.moveTo(p.x + normal.x * 5, p.y + normal.y * 5);
    ctx.lineTo(p.x + normal.x * 30, p.y + normal.y * 30);
  }
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  ctx.fillStyle = "#e9ab6e";
  for (const p of [start, end]) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.2, 0, 2 * Math.PI);
    ctx.fill();
  }
  measurement(ctx, start.lerp(end, 0.5), Number(length.toFixed(2)) + " mm");
}

function measurement(ctx: CanvasRenderingContext2D, mid: Vector2, label: string) {
  ctx.font = "500 12px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = "#101f1b";
  ctx.fillRect(mid.x - w / 2, mid.y - 10, w, 20);
  ctx.fillStyle = "#dbe7e2";
  ctx.fillText(label, mid.x, mid.y);
}
