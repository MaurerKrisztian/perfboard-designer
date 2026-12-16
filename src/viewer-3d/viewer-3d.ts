import "./viewer-3d.css";
import {
  ACESFilmicToneMapping, Color, DirectionalLight, HemisphereLight, PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator,
  Scene, Spherical, Vector3, WebGLRenderer,
} from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import type {ProjectFile} from "../project-file/project-file";
import {readProjectFile} from "../project-file/read-project-file";
import {buildBoardScene, BuiltBoard} from "./build-scene";
import {exportGlb} from "./export-model";
import {LiveHighlights, type LiveRevision} from "./live-highlights";

// Read-only 3D view of a perfboard project. It only ever receives project-file data (the
// same JSON "Save Project" writes) - never the editor's live state - and is loaded on demand,
// so three.js stays out of the editor's main bundle.

type ViewName = "angled" | "top" | "bottom";

const VIEW_DIRECTIONS: Record<ViewName, Vector3> = {
  angled: new Vector3(0.35, 0.82, 0.75).normalize(),
  // A hair off the pole so OrbitControls keeps a stable "up" when looking straight down/up.
  top: new Vector3(0, 1, 0.02).normalize(),
  bottom: new Vector3(0, -1, 0.02).normalize(),
};

const TWEEN_MS = 450;

// Orbit round the board on a top-to-bottom flip. A straight line would pass
// through the board and leave the camera inside a component halfway through.
function orbitBetween(from: Vector3, to: Vector3, t: number) {
  const a = new Spherical().setFromVector3(from);
  const b = new Spherical().setFromVector3(to);
  const turn = b.theta - a.theta;
  a.theta += Math.atan2(Math.sin(turn), Math.cos(turn)) * t;
  a.phi += (b.phi - a.phi) * t;
  a.radius += (b.radius - a.radius) * t;
  return from.setFromSpherical(a);
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

// The toolbar's line icons (24-unit paths), drawn in the text colour.
const ICONS = {
  angled: ["m12 2 9 5v10l-9 5-9-5V7z", "m3 7 9 5 9-5", "M12 12v10"],
  top: ["m3 9 9-5 9 5-9 5z", "m3 15 9 5 9-5"],
  bottom: ["m3 9 9-5 9 5", "m3 15 9-5 9 5-9 5z"],
  labels: ["M3 3h9l10 10-9 9L3 12z", "M8 8h.1"],
  spin: ["M20 9c-1.6-2-4.1-3-8-3C6.5 6 2 8.7 2 12s4.5 6 10 6c5 0 9-2 10-5", "M20 4v5h-5", "M12 10v4"],
  activity: ["M2 12h5l3-9 4 18 3-9h5"],
  replay: ["M3 11a9 9 0 1 1 2 7", "M3 5v6h6"],
  download: ["M12 3v12", "m7 10 5 5 5-5", "M5 21h14"],
  camera: ["M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z", "M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"],
  folder: ["M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"],
  close: ["M18 6 6 18", "M6 6l12 12"],
};

function icon(paths: string[]): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("viewer3d-icon");
  for (const d of paths) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }
  return svg;
}

const VIEW_LABELS: Record<ViewName, string> = {angled: "Angled", top: "Top", bottom: "Bottom"};

class Viewer3d {
  private readonly overlay = element("div", "viewer3d-overlay");
  private readonly host = element("div", "viewer3d-canvas-host");
  private readonly status = element("span", "viewer3d-status");
  private readonly connection = element("span", "viewer3d-connection");
  private readonly name = element("span", "viewer3d-name");
  private readonly activity = element("button", "viewer3d-activity");
  private readonly spin = element("button", "viewer3d-view");
  private highlights?: LiveHighlights;
  private lastFrame = 0;
  private readonly viewButtons = new Map<ViewName, HTMLButtonElement>();
  private preset?: ViewName;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  // A tight near/far range keeps depth precision high enough for the thin printed-on layers
  // (bands, stripes, pads) not to flicker against what they sit on; far is refit per board.
  private readonly camera = new PerspectiveCamera(38, 1, 2, 2000);
  private readonly controls: OrbitControls;
  private readonly sun = new DirectionalLight("#ffffff", 2.4);
  private readonly resizeObserver: ResizeObserver;
  private board?: BuiltBoard;
  private frameId = 0;
  private needsRender = true;
  private readonly previousBodyOverflow = document.body.style.overflow;
  private tween?: {fromPos: Vector3; toPos: Vector3; fromTarget: Vector3; toTarget: Vector3; start: number};

  constructor(private readonly onClosed: () => void, private readonly live = false) {
    this.renderer = new WebGLRenderer({antialias: true, alpha: live});
    this.buildDom();

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.host.appendChild(this.renderer.domElement);

    if (live) {
      // The light and model only move when a revision lands, even during an orbit.
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.toneMappingExposure = 0.62;
      this.sun.intensity = 4;
    } else this.scene.background = new Color("#0b1411");
    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(this.renderer), 0.04).texture;
    pmrem.dispose();
    this.scene.add(new HemisphereLight("#dfe9ff", "#1a2230", 0.7));
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target);
    // Soft light from underneath so the solder side isn't pitch black in the bottom view.
    const under = new DirectionalLight("#cfd8e6", 0.8);
    under.position.set(-0.4, -1, -0.3);
    this.scene.add(under);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.12;
    this.controls.autoRotateSpeed = 1.5;
    this.controls.addEventListener("start", () => this.freeOrbit(false));
    this.controls.addEventListener("change", () => { this.needsRender = true; });

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      if (this.live && this.preset && !this.tween) this.setView(this.preset, false);
    });
    this.resizeObserver.observe(this.host);
    window.addEventListener("keydown", this.onKey, true);
    window.addEventListener("keyup", this.swallowKey, true);

    this.loop();
  }

  // A toolbar along the top (title, then screenshot, 3D export, open and close), and the view switch floating
  // over the bottom of the board, where a thumb reaches it.
  private buildDom() {
    const toolbar = element("div", "viewer3d-toolbar");
    const title = element("div", "viewer3d-title", this.live ? "" : "3D View");
    if (this.live) {
      this.overlay.classList.add("viewer3d-preview");
      title.classList.add("viewer3d-live");
      this.connection.setAttribute("role", "status");
      title.append(icon(ICONS.angled), this.name, this.connection);
      this.activity.type = "button";
      this.activity.setAttribute("aria-live", "polite");
      this.activity.addEventListener("click", () => this.highlights?.replay());
      this.host.append(this.activity);
    }
    title.appendChild(this.status);
    toolbar.appendChild(title);

    const actions = element("div", "viewer3d-actions");
    const button = (label: string, paths: string[], onClick: () => void, extraClass = "") => {
      const btn = element("button", `viewer3d-btn ${extraClass}`.trim());
      btn.type = "button";
      btn.title = label;
      btn.setAttribute("aria-label", label);
      btn.append(icon(paths), element("span", "viewer3d-btn-label", label));
      btn.addEventListener("click", onClick);
      actions.appendChild(btn);
      return btn;
    };
    button("Screenshot", ICONS.camera, () => this.screenshot());
    button("Export 3D", ICONS.download, () => void this.exportModel());

    if (!this.live) {
      const fileInput = element("input", "viewer3d-file");
      fileInput.type = "file";
      fileInput.accept = ".json,application/json";
      fileInput.addEventListener("change", () => {
        const file = fileInput.files?.[0];
        fileInput.value = "";
        if (file) this.openFile(file);
      });
      actions.appendChild(fileInput);
      button("Open file…", ICONS.folder, () => fileInput.click());
    }
    button("Close", ICONS.close, () => this.close(), "viewer3d-btn-close");
    toolbar.appendChild(actions);

    const views = element("div", "viewer3d-views");
    views.setAttribute("role", "group");
    views.setAttribute("aria-label", "View");
    for (const view of Object.keys(VIEW_LABELS) as ViewName[]) {
      const btn = element("button", "viewer3d-view", VIEW_LABELS[view]);
      if (this.live) btn.prepend(icon(ICONS[view]));
      btn.type = "button";
      btn.addEventListener("click", () => this.setView(view));
      views.appendChild(btn);
      this.viewButtons.set(view, btn);
    }
    if (this.live) {
      const labels = element("button", "viewer3d-view");
      for (const [btn, text, paths] of [[labels, "Labels", ICONS.labels], [this.spin, "Spin", ICONS.spin]] as const) {
        btn.type = "button";
        btn.setAttribute("aria-pressed", "false");
        btn.append(icon(paths), text);
      }
      labels.addEventListener("click", () => {
        const show = labels.getAttribute("aria-pressed") !== "true";
        labels.setAttribute("aria-pressed", String(show));
        this.highlights?.showLabels(show);
      });
      this.spin.addEventListener("click", () => this.freeOrbit(!this.controls.autoRotate));
      views.append(element("span", "viewer3d-divider"), labels, this.spin);
    }
    const touch = matchMedia("(pointer: coarse)").matches;
    const hint = element("div", "viewer3d-hint", touch
      ? "Drag to turn · Pinch to zoom · Two fingers to pan"
      : "Drag to orbit · Right-drag to pan · Scroll to zoom · Esc to close");
    const dock = element("div", "viewer3d-dock");
    dock.append(views, hint);
    this.host.appendChild(dock);
    this.overlay.append(toolbar, this.host);
    this.acceptFileDrops();
    document.body.appendChild(this.overlay);
    document.body.style.overflow = "hidden";
  }

  private openFile(file: File) {
    file.text().then(text => this.load(JSON.parse(text))).catch(() => this.showError("Couldn't read that file as a project."));
  }

  // A project file dropped on the view opens here, as Open file… does. It goes no further, or the
  // page behind would open it too, unseen.
  private acceptFileDrops() {
    const claim = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes("Files")) return false;
      e.preventDefault();
      e.stopPropagation();
      return true;
    };
    for (const type of ["dragenter", "dragover", "dragleave"] as const) this.overlay.addEventListener(type, claim);
    this.overlay.addEventListener("drop", e => {
      const file = claim(e) ? e.dataTransfer?.files[0] : undefined;
      if (file && !this.live) this.openFile(file);
    });
  }

  load(raw: unknown) {
    let built: BuiltBoard;
    try {
      built = buildBoardScene(readProjectFile(raw).project);
    } catch (e) {
      this.showError(e instanceof Error ? e.message : "Couldn't open that project.");
      return;
    }
    this.board?.dispose();
    this.board = built;
    this.scene.add(built.root);
    this.showCounts(built.partCount, built.wireCount);
    this.fitBoard();
    this.setView("angled", false);
  }

  setConnection(state: string) {
    this.connection.textContent = state;
    this.connection.classList.toggle("is-live", state === "Live");
  }

  // The preview has already read and validated this layout. Update the existing model so
  // camera controls, panning and any in-progress orbit survive incoming revisions.
  update(project: ProjectFile, edit: LiveRevision) {
    const first = !this.board;
    const oldRadius = this.boardRadius();
    try {
      if (!this.board) {
        this.board = buildBoardScene(project);
        this.scene.add(this.board.root);
        this.highlights = new LiveHighlights(this.board, this.host, () => { this.needsRender = true; });
      } else {
        this.highlights?.clear();
        this.board.update(project);
      }
    } catch (error) {
      this.showError(error instanceof Error ? error.message : "Couldn’t update the 3D board.");
      return;
    }
    this.renderer.shadowMap.needsUpdate = true;
    this.name.textContent = this.name.title = edit.name;
    this.showCounts(this.board.partCount, project.wires.length, `Rev ${edit.revision} · ${project.board.type} · `);
    this.activity.disabled = !edit.refs.length && !edit.wireIndexes.length;
    this.activity.title = this.activity.disabled ? edit.summary : `Highlight again — ${edit.summary}`;
    this.activity.setAttribute("aria-label", this.activity.title);
    this.activity.replaceChildren(icon(ICONS.activity), element("span", "", edit.summary));
    if (!this.activity.disabled) this.activity.append(icon(ICONS.replay));
    this.highlights?.update(project, edit);
    if (first) {
      this.fitBoard();
      this.setView(edit.bottom ? "bottom" : "angled", false);
    } else if (oldRadius !== this.boardRadius()) {
      // Keep relative zoom and framing across board resizes and switches to the breadboard.
      const scale = this.boardRadius() / oldRadius;
      this.camera.position.multiplyScalar(scale);
      this.controls.target.multiplyScalar(scale);
      if (this.tween) {
        const {fromPos, toPos, fromTarget, toTarget} = this.tween;
        for (const point of [fromPos, toPos, fromTarget, toTarget]) point.multiplyScalar(scale);
      }
      this.fitBoard();
      if (this.preset && !this.tween) this.setView(this.preset, false);
    }
    this.needsRender = true;
  }

  private showCounts(parts: number, wires: number, prefix = "") {
    this.status.classList.remove("viewer3d-status-error");
    const counts = `${parts} part${parts === 1 ? "" : "s"} · ${wires} wire${wires === 1 ? "" : "s"}`;
    this.status.textContent = prefix + counts;
    this.status.title = this.status.textContent;
  }

  private fitBoard() {
    const radius = this.boardRadius();
    const shadow = this.sun.shadow.camera;
    shadow.left = shadow.bottom = -radius * 1.15;
    shadow.right = shadow.top = radius * 1.15;
    shadow.near = 1;
    shadow.far = radius * 6;
    shadow.updateProjectionMatrix();
    this.sun.position.set(radius * (this.live ? -1.6 : 0.6), radius * 2.2, radius * 1.1);
    this.controls.maxDistance = radius * 8;
    this.camera.far = radius * 12;
    this.camera.updateProjectionMatrix();
    this.controls.minDistance = 8;
    // The view is fitted to the window's shape, which the resize observer may not have reported yet.
    this.resize();
  }

  private boardRadius(): number {
    if (!this.board) return 50;
    // Parts stand up to ~20mm proud of the board, so leave room above it too.
    return Math.hypot(this.board.frame.width, this.board.frame.depth) / 2 + 12;
  }

  // Far enough for the board to fill the view: by its height on a wide screen (the 0.62 allows
  // for the board lying flat), and on a tall, narrow phone screen by its width.
  private viewPosition(view: ViewName): Vector3 {
    const radius = this.boardRadius();
    const halfFov = this.camera.fov * Math.PI / 360;
    const halfHorizontalFov = Math.atan(Math.tan(halfFov) * this.camera.aspect);
    const byHeight = radius / Math.sin(halfFov) * 0.62;
    const byWidth = radius / Math.sin(halfHorizontalFov) * 0.62;
    const direction = VIEW_DIRECTIONS[view];
    let distance = Math.max(byHeight, byWidth);
    if (this.live && this.board) {
      // For a wide breadboard or a tall phone, fit all four corners in perspective.
      // Leave space for the camera controls at the bottom of the view.
      const {width, depth} = this.board.frame;
      const usableHeight = Math.max(0.55, 1 - 150 / this.host.clientHeight);
      const right = new Vector3().crossVectors(this.camera.up, direction).normalize();
      const up = new Vector3().crossVectors(direction, right);
      for (const x of [-width / 2, width / 2]) for (const z of [-depth / 2, depth / 2]) {
        const corner = new Vector3(x, 0, z);
        const horizontal = Math.abs(corner.dot(right)) / (0.92 * Math.tan(halfHorizontalFov));
        const vertical = Math.abs(corner.dot(up)) / (usableHeight * Math.tan(halfFov));
        distance = Math.max(distance, corner.dot(direction) + Math.max(horizontal, vertical));
      }
    }
    return direction.clone().multiplyScalar(distance);
  }

  private freeOrbit(spin: boolean) {
    this.tween = undefined;
    this.preset = undefined;
    this.controls.autoRotate = spin;
    this.spin.setAttribute("aria-pressed", String(spin));
    for (const btn of this.viewButtons.values()) {
      btn.classList.remove("is-active");
      btn.setAttribute("aria-pressed", "false");
    }
  }

  setView(view: ViewName, animate = true) {
    if (this.controls.autoRotate) this.freeOrbit(false);
    this.preset = view;
    for (const [name, btn] of this.viewButtons) {
      btn.classList.toggle("is-active", name === view);
      btn.setAttribute("aria-pressed", String(name === view));
    }
    const target = new Vector3(0, 0, 0);
    const position = this.viewPosition(view);
    if (!animate || (this.live && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      this.tween = undefined;
      this.camera.position.copy(position);
      this.controls.target.copy(target);
      this.controls.update();
      this.needsRender = true;
      return;
    }
    this.tween = {fromPos: this.camera.position.clone(), toPos: position, fromTarget: this.controls.target.clone(), toTarget: target, start: performance.now()};
  }

  private screenshot() {
    this.highlights?.setVisible(false);
    this.renderer.render(this.scene, this.camera);
    this.highlights?.setVisible(true);
    this.needsRender = true;
    const link = document.createElement("a");
    link.download = "perfboard-3d.png";
    link.href = this.renderer.domElement.toDataURL("image/png");
    link.click();
    hooks.onDownload?.("screenshot");
  }

  // The board as a .glb file, for other 3D programs (export-model.ts).
  private async exportModel() {
    if (!this.board) return;
    try {
      const url = URL.createObjectURL(await exportGlb(this.board.root));
      const link = document.createElement("a");
      link.download = "perfboard-3d.glb";
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      hooks.onDownload?.("model");
    } catch (e) {
      console.error(e);
      this.showError("Couldn't export the 3D model.");
    }
  }

  private showError(message: string) {
    this.status.classList.add("viewer3d-status-error");
    this.status.textContent = message;
  }

  private resize() {
    const width = this.host.clientWidth, height = this.host.clientHeight;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    if (this.live) this.camera.setViewOffset(width, height, 0, Math.min(34, height * 0.06), width, height);
    this.camera.updateProjectionMatrix();
    this.needsRender = true;
  }

  private loop = (now = performance.now()) => {
    this.frameId = requestAnimationFrame(this.loop);
    if (this.tween) {
      const t = Math.min(1, (performance.now() - this.tween.start) / TWEEN_MS);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const {fromPos, toPos, fromTarget, toTarget} = this.tween;
      this.controls.target.lerpVectors(fromTarget, toTarget, eased);
      if (this.live) {
        const offset = orbitBetween(fromPos.clone().sub(fromTarget), toPos.clone().sub(toTarget), eased);
        this.camera.position.copy(this.controls.target).add(offset);
      } else this.camera.position.lerpVectors(fromPos, toPos, eased);
      if (t >= 1) this.tween = undefined;
      this.needsRender = true;
    }
    // update() applies damping and reports whether the camera actually moved.
    if (this.controls.update(Math.min(0.1, (now - this.lastFrame) / 1000))) this.needsRender = true;
    this.lastFrame = now;
    if (!this.needsRender) return;
    this.needsRender = false;
    this.highlights?.beforeRender(this.camera.position.y < 0);
    this.renderer.render(this.scene, this.camera);
    this.highlights?.place(this.camera, this.host.clientWidth, this.host.clientHeight);
  };

  // While the viewer is open, keys must not reach the editor's shortcuts underneath it.
  private onKey = (e: KeyboardEvent) => {
    e.stopImmediatePropagation();
    if (e.key === "Escape") this.close();
  };

  private swallowKey = (e: KeyboardEvent) => {
    e.stopImmediatePropagation();
  };

  close() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener("keydown", this.onKey, true);
    window.removeEventListener("keyup", this.swallowKey, true);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.highlights?.dispose();
    this.board?.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.overlay.remove();
    document.body.style.overflow = this.previousBodyOverflow;
    this.onClosed();
  }
}

let active: Viewer3d | undefined;

/** What the viewer tells whoever opened it: a download of the model (.glb) or a screenshot. */
export interface ViewerHooks {
  onDownload?: (what: "model" | "screenshot") => void;
}

let hooks: ViewerHooks = {};

/** Opens the viewer on a project (the parsed JSON of a project file), or shows that project
 *  in the viewer if it's already open. */
export function openViewer3d(project: unknown, viewerHooks: ViewerHooks = {}) {
  hooks = viewerHooks;
  if (!active) active = new Viewer3d(() => { active = undefined; });
  active.load(project);
}

export type LiveViewer3d = Pick<Viewer3d, "update" | "setConnection" | "close">;

/** A preview owns the viewer until the user closes it or leaves that project. */
export function openLiveViewer3d(onClosed: () => void): LiveViewer3d {
  active?.close();
  hooks = {};
  active = new Viewer3d(() => {
    active = undefined;
    onClosed();
  }, true);
  return active;
}
