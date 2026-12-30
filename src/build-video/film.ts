import {Box3, type Mesh, type PlaneGeometry, type ShadowMaterial, type Texture, Vector3} from "three";
import {getAdvancedComponentDefinition} from "../parts/advanced-component-definitions";
import {getComponentDefinition} from "../parts/component-definitions";
import type {ProjectFile} from "../project-file/project-file";
import {SimulationPainter, simulationScene} from "../simulation-view";
import {BoardModel} from "../viewer-3d/board-model";
import {BoardStage} from "../viewer-3d/board-stage";
import {place, type Pose} from "../viewer-3d/camera-rig";
import {DARK, LiveCircuitLayer} from "../viewer-3d/live-circuit";
import {backdrop, shadowTable} from "../viewer-3d/table";
import {boardMiddle, cameraPath} from "./camera-path";
import {Cast} from "./cast";
import type {VideoOptions} from "./options";
import {BACKDROPS, FRAMES_PER_SECOND, mix, type Picture, pictureOf, share, smooth} from "./picture";
import type {Storyboard} from "./storyboard";
import type {Take} from "./take";

// The film itself: the 3D board on a stage of its own, drawn as it is at any time of the video. The
// board's pieces are moved by the cast (cast.ts), the camera goes its way (camera-path.ts), and once the
// power's on the live layer the editor's 3D board has (src/viewer-3d/live-circuit.ts) lights it as the
// simulator had it (take.ts). Frames are asked for one after another, not by a clock, so a slow machine
// makes the same video as a quick one, only later.

// It's laid out this much smaller than the picture, 432 px on its short side, and drawn as many times finer as the
// video is: what has a size on the screen (the dots of a current) is as big in it as on a phone.
const LAID_OUT = 0.4;
const TABLE_SHADOW = 0.5;
// How long the room takes to go dark as the power comes on, in s.
const DIMS = 0.7;

const displaysOf = (project: ProjectFile) =>
  project.placedAdvancedComponents.filter(({definitionId}) => getAdvancedComponentDefinition(definitionId)?.category === "displays");

// The parts that light up: LEDs and displays, by the catalog.
const litParts = (project: ProjectFile) => new Set([
  ...project.placedStandardComponents.filter(({definitionId}) => getComponentDefinition(definitionId)?.led).map(({ref}) => ref),
  ...displaysOf(project).map(({ref}) => ref),
]);

export class Film {
  private readonly stage = new BoardStage();
  private readonly model = new BoardModel();
  private readonly live = new LiveCircuitLayer(this.model, this.stage);
  private readonly table: Mesh<PlaneGeometry, ShadowMaterial>;
  private readonly backdrop: Texture;
  private readonly picture: Picture;
  private readonly cast: Cast;
  private readonly poseAt: (t: number) => Pose;
  private take?: Take;
  // What's drawn of its circuit, from the power coming on.
  private painter?: SimulationPainter;

  /** `project`: one build as a project of its own (layoutProject()). `width`: of the frames, in px.
   *  Throws when the browser has no WebGL to draw with. */
  constructor(private readonly project: ProjectFile, private plan: Storyboard, options: VideoOptions, width: number) {
    const {stage, model} = this;
    const picture = this.picture = pictureOf(options);
    const {width: wide, height: high, room} = picture;
    this.backdrop = backdrop(wide / 4, high / 4, BACKDROPS[options.backdrop].glow, (room.left + room.right) / 2 / wide);
    stage.renderer.setPixelRatio(width / (wide * LAID_OUT));
    stage.setSize(wide * LAID_OUT, high * LAID_OUT);
    model.update(project);
    stage.scene.background = this.backdrop;
    stage.scene.add(model.root);
    const {frame} = model, box = new Box3().setFromObject(model.root);
    // Never less than the board itself, nor flatter than a board with parts on it.
    box.expandByPoint(new Vector3(-frame.width / 2, -3, -frame.depth / 2));
    box.expandByPoint(new Vector3(frame.width / 2, 6, frame.depth / 2));
    this.table = shadowTable(frame);
    stage.scene.add(this.table);
    stage.fitToBoard(Math.hypot(frame.width, frame.depth) / 2 + 12);
    this.poseAt = cameraPath(stage.camera, {box, parts: model.partBoxes(), lit: litParts(project), displays: displaysOf(project).map(({rotation}) => rotation)}, plan, picture, options.camera);
    this.cast = new Cast(model, project, plan);
  }

  get canvas(): HTMLCanvasElement {
    return this.stage.canvas;
  }

  /** How it goes on from everything being on the board: `take`, once the power's on, if it has any. */
  follow(plan: Storyboard, take?: Take) {
    this.plan = plan;
    this.take = take;
  }

  /** Draws the board as it is at `t`, a frame on from the last time. */
  draw(t: number) {
    const {stage, table, plan, picture} = this;
    if (this.cast.at(t)) stage.boardChanged();
    const pose = this.poseAt(t);
    place(stage.camera, pose);
    const [x, y] = boardMiddle(picture, t), width = picture.width * LAID_OUT, height = picture.height * LAID_OUT;
    stage.camera.setViewOffset(width, height, width / 2 - x * LAID_OUT, height / 2 - y * LAID_OUT, width, height);
    // Its shadow lies under it: nothing of it is seen along the table, or from below.
    const above = Math.PI / 2 - pose.polar;
    table.visible = above > 0.03;
    table.material.opacity = TABLE_SHADOW * smooth(share(above, 0.03, 0.4));
    if (this.take && t >= plan.on) this.run(this.take, t - plan.on);
    stage.renderer.toneMappingExposure = this.take ? mix(1, DARK, smooth(share(t, plan.on, plan.on + DIMS))) : 1;
    stage.render();
  }

  private run({circuit, frames}: Take, t: number) {
    const {live, project} = this;
    if (!this.painter) {
      this.painter = new SimulationPainter(simulationScene(project, circuit), circuit);
      // Its lamps are looked for on the board, where everything is in its place by now.
      live.boardChanged(project);
      live.show(this.painter.solid());
    }
    // The last moment stands behind the end card.
    const frame = frames[Math.min(frames.length - 1, Math.floor(t * FRAMES_PER_SECOND + 1e-6))];
    this.painter.step(frame, 1 / FRAMES_PER_SECOND);
    live.paint(this.painter.solidFrame(frame, {voltages: false, currents: true, values: false}, {}));
  }

  dispose() {
    this.live.show(undefined);
    this.live.dispose();
    this.cast.dispose();
    this.model.dispose();
    this.backdrop.dispose();
    this.table.geometry.dispose();
    this.table.material.dispose();
    this.stage.dispose();
    // A page has only so many of these: this one's done with.
    this.stage.renderer.forceContextLoss();
  }
}
