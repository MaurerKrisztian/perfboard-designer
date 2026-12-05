import {
  ACESFilmicToneMapping, Color, DirectionalLight, HemisphereLight, PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator,
  Scene, WebGLRenderer,
} from "three";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";

// The 3D board's stage: renderer, scene, camera and lights, drawn only when something asks for it
// (requestRender) so a still board costs nothing. The board's shadows are worked out again only
// when the board changes (boardChanged), not when the camera moves or a mark is drawn over it: the
// light stands still relative to the board.

// The bench round the board: the editor's own --ink-0.
export const BENCH_COLOR = "#0b1411";

export class BoardStage {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  // A tight near/far range keeps depth precision high enough for the thin printed-on layers
  // (bands, stripes, pads) not to flicker against what they sit on; far is refit per board.
  readonly camera = new PerspectiveCamera(38, 1, 2, 2000);
  private readonly sun = new DirectionalLight("#ffffff", 2.4);
  private frameId = 0;
  private needsRender = true;
  private running = false;
  // Run before each frame; one returning true asks for another frame (an animation).
  private readonly beforeFrame: (() => boolean)[] = [];
  private readonly afterRender: (() => void)[] = [];

  constructor() {
    this.renderer = new WebGLRenderer({antialias: true});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.scene.background = new Color(BENCH_COLOR);
    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(this.renderer), 0.04).texture;
    pmrem.dispose();
    this.scene.add(new HemisphereLight("#dfe9ff", "#1a2230", 0.7));
    this.sun.castShadow = true;
    // A phone draws a smaller shadow map, a little softer, much faster.
    const shadowSize = matchMedia("(pointer: coarse)").matches ? 1024 : 2048;
    this.sun.shadow.mapSize.set(shadowSize, shadowSize);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target);
    // Soft light from underneath so the solder side isn't pitch black from below.
    const under = new DirectionalLight("#cfd8e6", 0.8);
    under.position.set(-0.4, -1, -0.3);
    this.scene.add(under);
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  /** Lights a board this big (its radius in mm) and lets the camera see all of it. */
  fitToBoard(radius: number) {
    const shadow = this.sun.shadow.camera;
    shadow.left = shadow.bottom = -radius * 1.15;
    shadow.right = shadow.top = radius * 1.15;
    shadow.near = 1;
    shadow.far = radius * 6;
    shadow.updateProjectionMatrix();
    this.sun.position.set(radius * 0.6, radius * 2.2, radius * 1.1);
    this.camera.far = radius * 14;
    this.camera.updateProjectionMatrix();
    this.boardChanged();
  }

  /** The board itself changed: its shadows are drawn again with the next frame. */
  boardChanged() {
    this.renderer.shadowMap.needsUpdate = true;
    this.requestRender();
  }

  requestRender() {
    this.needsRender = true;
  }

  onBeforeFrame(step: () => boolean) {
    this.beforeFrame.push(step);
  }

  onAfterRender(listener: () => void) {
    this.afterRender.push(listener);
  }

  setSize(width: number, height: number) {
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.requestRender();
  }

  /** Draws now, whether asked for or not: a screenshot reads the canvas straight after. */
  render() {
    this.renderer.render(this.scene, this.camera);
    for (const listener of this.afterRender) listener();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.needsRender = true;
    const loop = () => {
      this.frameId = requestAnimationFrame(loop);
      let animating = false;
      for (const step of this.beforeFrame) if (step()) animating = true;
      if (!this.needsRender && !animating) return;
      this.needsRender = false;
      this.render();
    };
    loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
  }

  dispose() {
    this.stop();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
