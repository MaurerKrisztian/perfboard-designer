import {
  Box3, CanvasTexture, Color, DoubleSide, Group, InstancedMesh, IUniform, Material, Matrix4, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, PointLight, Raycaster,
  RingGeometry, Sprite, SRGBColorSpace, Vector2, Vector3,
} from "three";
import type {ProjectFile} from "../project-file/project-file";
import type {BoardModel} from "./board-model";
import type {BoardStage} from "./board-stage";
import {
  Dots, edgePaint, glowPaint, glowTexture, haloPaint, lensPaint, type LiveRgb, setColor, sharedColor, type SharedColor, spotPaint, tracePaint, viewScale,
} from "./live-paint";
import {SCREEN} from "./parts/display-module";
import {BOARD_BOTTOM_Y, PITCH, PX_PER_PITCH, tubeGeometry} from "./scene-kit";
import {stackWires} from "./wire-stack";

// A running circuit on the 3D board: its wires edged in their voltages' colours, its currents moving
// along them as dots, its lamps lit and shining on what's round them, in a room gone darker so that
// they show. It knows nothing of circuits: it's told once where the metal and the lamps are (LiveCircuit)
// and, each frame, how they stand (LiveFrame). Nor of how wires and parts are built: it lays its own
// things over whatever model there is (board-model.ts), as the editor's marks do (board-marks.ts), and
// asks it only for a part's or a wire's shape. So the models can change under it, and it can go without
// a trace.

/** A place on the board, in drawing px. */
export interface LivePlace {
  x: number;
  y: number;
}

/** A stretch of metal a current runs through, all in drawing px. */
export interface LiveMetal {
  points: readonly LivePlace[];
  length: number;
  width: number;
  // The wire of the project it's on, by its index: a jumper, or some of a solder path.
  wire?: number;
  // The part with two leads it runs through, by ref.
  part?: string;
  // It's on the board's copper side.
  under: boolean;
}

export interface LiveLamp {
  // Its part, by ref.
  part: string;
  // All of its part's body is its lens, as an LED's is. Any other is a light on it, at a place of its own.
  whole: boolean;
  at: LivePlace;
  radius: number;
  // A segment of a digit: a bar with round ends.
  bar?: {from: LivePlace; to: LivePlace; width: number};
}

/** A display's glass, by what it's made of on its part's model: its size in mm. */
export interface LiveScreen {
  part: string;
  width: number;
  height: number;
}

export interface LiveCircuit {
  motors: readonly {ref: string; action: number}[];
  servos: readonly {ref: string; action: number}[];
  slides: readonly {ref: string; control: number}[];
  metal: readonly LiveMetal[];
  pins: readonly LivePlace[];
  lamps: readonly LiveLamp[];
  screens: readonly LiveScreen[];
}

export interface LiveFrame {
  turned: ArrayLike<number>;
  // How far round each servo is, in degrees, by its action: halfway is 90.
  actions: ArrayLike<number>;
  controls: ArrayLike<number>;
  // The colour of each stretch of metal and each pin; nothing while they aren't to show.
  metal?: readonly LiveRgb[];
  pins?: readonly LiveRgb[];
  // The dots on each stretch: how far along it the first is, in px, the others `spacing` apart, and how
  // plain they are, from 0 (none) to 1.
  starts: ArrayLike<number>;
  strengths: ArrayLike<number>;
  spacing: number;
  // 1 is as bright as a lamp is made to be.
  lamps: readonly {color: LiveRgb; level: number}[];
  // What each display shows: `draw` puts it on a canvas in mm, of which one takes `scale` px.
  screens: readonly {dots: Uint8Array; light: number; draw(ctx: CanvasRenderingContext2D, scale: number): void}[];
}

const MM_PER_PX = PITCH / PX_PER_PITCH;
// Over the board's face: past its pads and what's printed on it, under everything standing on it.
const TRACE_LIFT = 0.04;
const RING_LIFT = 0.05;
/** How dark the room goes, as the renderer's exposure. */
export const DARK = 0.36;
// How much of the way there it gets with each frame of the screen.
const DIMS = 0.14;
// Lamps that light what's round them: each costs every surface a little, so only the brightest do.
const SHINING = 4;
const SHINING_ON_PHONE = 2;
const SHINE = 380;
const SHINES_FOR = 60;
const UNLIT: LiveRgb = [58, 32, 36];

/** A way through the scene, with how far along it each of its points is, in mm. */
interface Track {
  points: Vector3[];
  lengths: number[];
  length: number;
  // How far out from it its dots are drawn, to be on what they run in.
  lift: number;
}

interface Stretch {
  metal: LiveMetal;
  color: SharedColor;
  // Where it's seen to run from above the board, and from below it.
  above?: Track;
  below?: Track;
}

interface Lamp {
  color: SharedColor;
  level: IUniform<number>;
  spot?: MeshBasicMaterial;
  // Round a lens, wherever it's seen from. A light lying on a part has its own there.
  glow?: Sprite;
  // Its middle, how big it is (mm), and how much it lights what's round it, beside a lens.
  at: Vector3;
  radius: number;
  share: number;
  under: boolean;
}

interface Screen {
  texture: CanvasTexture;
  ctx: CanvasRenderingContext2D;
  scale: number;
  // What's on it now.
  dots?: Uint8Array;
  light?: number;
}

const track = (points: Vector3[], lift: number): Track => {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  return {points, lengths, length: lengths[lengths.length - 1], lift};
};

// Marks are nothing to pick, to light as selected, or to save in a model file.
const asMark = <T extends Object3D>(object: T): T => {
  object.userData.mark = true;
  object.raycast = () => undefined;
  return object;
};

export class LiveCircuitLayer {
  private readonly root = asMark(new Group());
  private readonly view = viewScale();
  private readonly dots = new Dots(this.view);
  private readonly glowMap = glowTexture();
  private readonly raycaster = new Raycaster();
  private readonly size = new Vector2();
  private readonly shining: PointLight[] = [];
  private project?: ProjectFile;
  private circuit?: LiveCircuit;
  private stretches: Stretch[] = [];
  private lamps: Lamp[] = [];
  private motors: {shaft: Object3D; action: number}[] = [];
  private servos: {horn: Object3D; action: number}[] = [];
  private slides: {handle: Object3D; control: number}[] = [];
  private screens: (Screen | undefined)[] = [];
  private rings?: InstancedMesh;
  // What lies on the board's top face and on its bottom one.
  private faces = {above: asMark(new Group()), below: asMark(new Group())};
  // What it has put on the model's own things, and what's its own to dispose of.
  private worn: Mesh[] = [];
  private materials: Material[] = [];

  constructor(private readonly model: BoardModel, private readonly stage: BoardStage) {
    this.root.name = "Live circuit";
    this.dots.points.renderOrder = 8;
    asMark(this.dots.points);
    this.root.add(this.faces.above, this.faces.below, this.dots.points);
    stage.onBeforeFrame(() => this.dim());
  }

  /** Shows a circuit, in place of any before it; none takes it off the board. */
  show(circuit: LiveCircuit | undefined) {
    this.circuit = circuit;
    this.build();
    if (circuit && !this.root.parent) this.stage.scene.add(this.root);
    if (!circuit) this.root.removeFromParent();
    this.stage.requestRender();
  }

  /** The board changed: what's laid over it goes over it as it is now. */
  boardChanged(project: ProjectFile) {
    this.project = project;
    if (this.circuit) this.build();
  }

  /** Runs `listener` each time the board has been drawn. */
  onDrawn(listener: () => void) {
    this.stage.onAfterRender(listener);
  }

  private get fromBelow(): boolean {
    return this.stage.camera.position.y < BOARD_BOTTOM_Y / 2;
  }

  // The room goes dark for a circuit, and light again after it.
  private dim(): boolean {
    const {renderer} = this.stage;
    const left = (this.circuit ? DARK : 1) - renderer.toneMappingExposure;
    if (!left) return false;
    renderer.toneMappingExposure = Math.abs(left) < 0.005 ? (this.circuit ? DARK : 1) : renderer.toneMappingExposure + left * DIMS;
    return true;
  }

  // --- Where everything is ---

  private build() {
    this.clear();
    const {circuit, project, model} = this;
    if (!circuit || !project) return;
    model.root.updateMatrixWorld(true);
    for (const {ref, action} of circuit.motors) {
      const shaft = model.partObject(ref)?.getObjectByName("Motor shaft");
      if (shaft) this.motors.push({shaft, action});
    }
    for (const {ref, action} of circuit.servos) {
      const horn = model.partObject(ref)?.getObjectByName("Servo horn");
      if (horn) this.servos.push({horn, action});
    }
    for (const {ref, control} of circuit.slides) {
      const handle = model.partObject(ref)?.getObjectByName("Slide handle");
      if (handle) this.slides.push({handle, control});
    }
    this.stretches = this.layOut(circuit, project);
    this.rings = this.ringsRound(circuit.pins);
    this.lamps = circuit.lamps.map((lamp): Lamp => this.lampFor(lamp));
    this.screens = circuit.screens.map(screen => this.screenFor(screen));
    // As many lights as long as it's on: another number of them has every surface worked out anew.
    if (this.lamps.length && !this.shining.length) {
      const count = matchMedia("(pointer: coarse)").matches ? SHINING_ON_PHONE : SHINING;
      for (let i = 0; i < count; i++) this.shining.push(new PointLight("#ffffff", 0, SHINES_FOR, 2));
      this.root.add(...this.shining);
    }
  }

  private clear() {
    for (const {shaft} of this.motors) shaft.rotation.y = 0;
    this.motors = [];
    for (const {horn} of this.servos) horn.rotation.y = 0;
    if (this.servos.length) this.stage.boardChanged();
    this.servos = [];
    for (const {handle} of this.slides) handle.position.x = 0;
    this.slides = [];
    for (const mesh of this.worn) mesh.removeFromParent();
    for (const face of [this.faces.above, this.faces.below]) {
      for (const child of [...face.children]) {
        (child as Mesh).geometry.dispose();
        child.removeFromParent();
      }
    }
    for (const {glow} of this.lamps) glow?.removeFromParent();
    for (const material of this.materials) material.dispose();
    for (const screen of this.screens) screen?.texture.dispose();
    for (const light of this.shining) light.intensity = 0;
    this.rings?.removeFromParent();
    this.rings?.geometry.dispose();
    this.rings?.dispose();
    this.rings = undefined;
    this.worn = [];
    this.materials = [];
    this.stretches = [];
    this.lamps = [];
    this.screens = [];
  }

  private own<T extends Material>(material: T): T {
    this.materials.push(material);
    return material;
  }

  private layOut(circuit: LiveCircuit, project: ProjectFile): Stretch[] {
    const {model} = this;
    const jumpers = new Map(stackWires(project, model.frame).map(wire => [wire.index, wire]));
    const breadboard = project.board.type === "breadboard";
    return circuit.metal.map((metal): Stretch => {
      const color = sharedColor();
      const stretch: Stretch = {metal, color};
      if (metal.part !== undefined) {
        const way = this.wayThrough(metal.part, metal.points);
        return {...stretch, ...(way ? {above: way, below: way} : {})};
      }
      const jumper = metal.wire === undefined ? undefined : jumpers.get(metal.wire);
      if (jumper) {
        this.wear(model.wireObject(jumper.index), this.own(edgePaint(color, this.view, 0.2)), 4);
        const [x, z] = [model.frame.x(metal.points[0].x), model.frame.z(metal.points[0].y)];
        const far = (point: Vector3) => Math.hypot(point.x - x, point.z - z);
        const line = far(jumper.line[0]) <= far(jumper.line[jumper.line.length - 1]) ? jumper.line : [...jumper.line].reverse();
        const own = track(line, jumper.radius + 0.12);
        if (!metal.under) return {...stretch, above: own, below: own};
        return {...stretch, above: this.traceOn("above", metal, color), below: own};
      }
      // On the copper side: seen through the board from above, as the flat board shows it. A breadboard's
      // strips are deep in it, with nothing to see from below.
      return {...stretch, above: this.traceOn("above", metal, color), ...(breadboard ? {} : {below: this.traceOn("below", metal, color)})};
    });
  }

  // Lies flat on a face of the board, in its net's colour: under a solder path's own shape, past its edges.
  private traceOn(face: "above" | "below", metal: LiveMetal, color: SharedColor): Track {
    const strip = metal.wire === undefined, bare = face === "below" && !strip;
    const y = face === "above" ? TRACE_LIFT : BOARD_BOTTOM_Y - TRACE_LIFT;
    const way = track(metal.points.map(({x, y: across}) => this.model.frame.point(x, across, y)), bare ? 0.7 : 0.3);
    const wide = Math.max(0.25, metal.width * MM_PER_PX / 2) + (bare ? 0.35 : 0);
    const geometry = tubeGeometry([way.points.map(({x, z}) => new Vector3(x, 0, z))], wide, 8).scale(1, 0.01, 1);
    const trace = asMark(new Mesh(geometry, this.own(tracePaint(color, strip ? 0.36 : bare ? 0.9 : 0.6))));
    trace.position.y = y;
    trace.renderOrder = 3;
    this.faces[face].add(trace);
    return way;
  }

  // Up out of one hole, across at the height of its body and down into the other, as the leads of a part
  // with two go: the dots go out of sight in its body, and come out of it again.
  private wayThrough(ref: string, points: readonly LivePlace[]): Track | undefined {
    const {model} = this;
    const object = model.partObject(ref), bounds = model.partBounds(ref);
    if (!object || !bounds || model.partIsUnder(ref)) return undefined;
    const foot = model.partLift(ref);
    const from = model.frame.point(points[0].x, points[0].y, foot), to = model.frame.point(points[points.length - 1].x, points[points.length - 1].y, foot);
    const middle = from.clone().lerp(to, 0.5);
    const top = this.surfaceOf(object, middle, bounds.max.y + 1, -1), bottom = this.surfaceOf(object, middle, foot - 0.5, 1);
    if (top === undefined || bottom === undefined) return undefined;
    const height = (top + bottom) / 2;
    return track([from, new Vector3(from.x, height, from.z), new Vector3(to.x, height, to.z), to], 0.4);
  }

  // How high a part's surface is over a point, looking down on it from `y`, or up at it.
  private surfaceOf(object: Object3D, {x, z}: Vector3, y: number, way: 1 | -1): number | undefined {
    this.raycaster.set(new Vector3(x, y, z), new Vector3(0, way, 0));
    return this.raycaster.intersectObject(object, true).find(hit => !hit.object.userData.mark)?.point.y;
  }

  // Lays `material` over all of an object's shapes, or those of them that count.
  private wear(object: Object3D | undefined, material: Material, order: number, counts: (mesh: Mesh) => boolean = () => true): Mesh[] {
    const meshes: Mesh[] = [];
    object?.traverse(child => {
      const mesh = child as Mesh;
      if (mesh.isMesh && !mesh.userData.mark && !(mesh as InstancedMesh).isInstancedMesh && counts(mesh)) meshes.push(mesh);
    });
    for (const mesh of meshes) {
      const over = asMark(new Mesh(mesh.geometry, material));
      over.renderOrder = order;
      mesh.add(over);
      this.worn.push(over);
    }
    return meshes;
  }

  // A ring round every pin on the board, in its net's colour.
  private ringsRound(pins: readonly LivePlace[]): InstancedMesh | undefined {
    const {frame} = this.model;
    const on = pins.map(({x, y}) => Math.abs(frame.x(x)) < frame.gridWidth / 2 && Math.abs(frame.z(y)) < frame.gridDepth / 2 ? 1 : 0);
    if (!pins.length) return undefined;
    const material = this.own(new MeshBasicMaterial({toneMapped: false, side: DoubleSide, transparent: true, opacity: 0.95, depthWrite: false}));
    const rings = asMark(new InstancedMesh(new RingGeometry(0.92, 1.2, 28).rotateX(-Math.PI / 2), material, pins.length));
    const place = new Matrix4();
    pins.forEach(({x, y}, i) => {
      const at = frame.point(x, y);
      // One off the board has no hole to go round.
      rings.setMatrixAt(i, place.makeScale(on[i], on[i], on[i]).setPosition(at.x, 0, at.z));
      rings.setColorAt(i, new Color());
    });
    rings.renderOrder = 3;
    rings.frustumCulled = false;
    this.root.add(rings);
    return rings;
  }

  private lampFor(lamp: LiveLamp): Lamp {
    const {model} = this;
    const {frame} = model;
    const object = model.partObject(lamp.part), bounds = model.partBounds(lamp.part);
    const color = sharedColor(), level = {value: 0};
    const at = frame.point(lamp.at.x, lamp.at.y, bounds?.max.y ?? 0);
    const base = {color, level, at, radius: lamp.radius * MM_PER_PX, share: lamp.bar ? 0.3 : 1, under: model.partIsUnder(lamp.part)};
    if (!object) return base;
    if (lamp.whole) {
      const lens = new Box3();
      const meshes = this.wear(object, this.own(lensPaint(color, level, {hot: 1, dark: 0.4})), 6, mesh => !model.isPinMaterial(mesh.material));
      for (const mesh of meshes) lens.expandByObject(mesh);
      if (lens.isEmpty()) return base;
      const glow = asMark(new Sprite(this.own(glowPaint(this.glowMap))));
      glow.renderOrder = 9;
      glow.visible = false;
      this.root.add(glow);
      const size = lens.getSize(new Vector3());
      return {...base, glow, at: lens.getCenter(at), radius: Math.min(size.x, size.z) / 2};
    }
    const [from, to, width] = lamp.bar ? [lamp.bar.from, lamp.bar.to, lamp.bar.width]
      : [{x: lamp.at.x - lamp.radius / 2, y: lamp.at.y}, {x: lamp.at.x + lamp.radius / 2, y: lamp.at.y}, lamp.radius * 2];
    // The model's own, if it has one of about its size there.
    const own = this.shapeNear(object, at, (Math.abs(to.x - from.x) + width) * MM_PER_PX, (Math.abs(to.y - from.y) + width) * MM_PER_PX);
    const reach = lamp.bar ? width * MM_PER_PX * 1.9 : Math.max(1.6, lamp.radius * MM_PER_PX * 4);
    if (own) {
      this.wear(object, this.own(lensPaint(color, level, {hot: 0.45, dark: 0.8})), 6, mesh => mesh === own.mesh);
      this.haloRound(own.line, own.at.y, reach, color, level);
      return {...base, at: own.at};
    }
    // Or else a flat one on the part, wherever its surface is there.
    at.y = (this.surfaceOf(object, at, at.y + 1, -1) ?? at.y) + 0.03;
    const line = [from, to].map(({x, y}) => frame.point(x, y));
    this.haloRound(line, at.y, reach, color, level);
    const spot = this.own(spotPaint());
    const mesh = asMark(new Mesh(tubeGeometry([line], width * MM_PER_PX / 2, 12).scale(1, 0.01, 1), spot));
    mesh.position.y = at.y;
    mesh.renderOrder = 6;
    this.faces.above.add(mesh);
    return {...base, spot};
  }

  // Another picture over the one its model has on its glass, lit however dark the room is.
  private screenFor({part, width, height}: LiveScreen): Screen | undefined {
    const scale = Math.min(48, 1600 / width);
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    ctx.scale(scale, scale);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    this.wear(this.model.partObject(part), this.own(new MeshBasicMaterial({map: texture, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4})), 5,
      ({material}) => (material as Material).name === SCREEN);
    return {texture, ctx, scale};
  }

  private haloRound([from, to]: Vector3[], y: number, reach: number, color: SharedColor, level: IUniform<number>) {
    const half = from.distanceTo(to) / 2;
    const halo = asMark(new Mesh(new PlaneGeometry(2 * (half + reach), 2 * reach).rotateX(-Math.PI / 2), this.own(haloPaint(color, level, half, reach))));
    halo.position.copy(from).lerp(to, 0.5).setY(y + 0.04);
    halo.rotation.y = -Math.atan2(to.z - from.z, to.x - from.x);
    halo.renderOrder = 7;
    this.faces.above.add(halo);
  }

  // The shape of a part nearest a place on it, of about a size there, that no other lamp has: a digit's
  // segment in its model, say, or the little light on a module. With the middle of its top, and the line
  // along it that's as far from its ends as from its sides.
  private shapeNear(object: Object3D, {x, z}: Vector3, wide: number, deep: number): {mesh: Mesh; at: Vector3; line: Vector3[]} | undefined {
    let best: {mesh: Mesh; at: Vector3; line: Vector3[]; far: number} | undefined;
    const like = (size: number, wanted: number) => size > wanted * 0.45 && size < wanted * 2.2;
    object.traverse(child => {
      const mesh = child as Mesh;
      if (!mesh.isMesh || mesh.userData.mark || this.model.isPinMaterial(mesh.material) || mesh.children.some(({renderOrder}) => renderOrder === 6)) return;
      const box = new Box3().setFromObject(mesh), size = box.getSize(new Vector3()), middle = box.getCenter(new Vector3());
      const far = Math.hypot(middle.x - x, middle.z - z);
      if (!like(size.x, wide) || !like(size.z, deep) || far > Math.max(wide, deep) * 0.6 + 1 || (best && far >= best.far)) return;
      const at = middle.setY(box.max.y), half = (size.x - size.z) / 2;
      const along = half > 0 ? new Vector3(half, 0, 0) : new Vector3(0, 0, half);
      best = {mesh, at, line: [at.clone().sub(along), at.clone().add(along)], far};
    });
    return best;
  }

  // --- A frame ---

  /** Shows how it stands now. */
  paint(frame: LiveFrame) {
    if (!this.circuit) return;
    const {fromBelow, stage: {camera, renderer}} = this;
    // As it's drawn, whether the canvas is on the page or not (the build video's isn't).
    this.view.perMm.value = renderer.getSize(this.size).y / 2 * camera.projectionMatrix.elements[5];
    this.view.ratio.value = renderer.getPixelRatio();
    this.faces.above.visible = !fromBelow;
    this.faces.below.visible = fromBelow;
    for (const {shaft, action} of this.motors) shaft.rotation.y = frame.turned[action] * 2 * Math.PI;
    // Clockwise seen from above, as the flat board's arm goes.
    for (const {horn, action} of this.servos) {
      const turn = (90 - frame.actions[action]) * Math.PI / 180;
      if (horn.rotation.y === turn) continue;
      horn.rotation.y = turn;
      // Its shadow goes round with it.
      this.stage.boardChanged();
    }
    for (const {handle, control} of this.slides) handle.position.x = frame.controls[control] * handle.userData.travel;
    this.paintMetal(frame, fromBelow);
    this.paintRings(frame, fromBelow);
    this.paintLamps(frame, fromBelow);
    this.paintScreens(frame);
    this.stage.requestRender();
  }

  private paintScreens({screens}: LiveFrame) {
    this.screens.forEach((screen, i) => {
      const {dots, light, draw} = screens[i];
      if (!screen || (light === screen.light && screen.dots?.every((dot, at) => dot === dots[at]))) return;
      draw(screen.ctx, screen.scale);
      Object.assign(screen, {dots, light});
      screen.texture.needsUpdate = true;
    });
  }

  private paintMetal({metal, starts, strengths, spacing}: LiveFrame, fromBelow: boolean) {
    for (const mesh of this.worn) if (mesh.renderOrder === 4) mesh.visible = !!metal;
    for (const face of [this.faces.above, this.faces.below]) for (const child of face.children) if (child.renderOrder === 3) child.visible = !!metal;
    this.dots.clear();
    this.stretches.forEach(({metal: {length}, color, above, below}, i) => {
      if (metal) setColor(color, metal[i]);
      const way = fromBelow ? below : above;
      if (!way || !(strengths[i] > 0) || !length) return;
      // As far along its way as it is along the flat one.
      const stretched = way.length / length;
      let leg = 1;
      for (let at = starts[i]; at < length; at += spacing) {
        const far = at * stretched;
        while (leg < way.points.length - 1 && way.lengths[leg] < far) leg++;
        const [a, b] = [way.points[leg - 1], way.points[leg]];
        const share = (far - way.lengths[leg - 1]) / (way.lengths[leg] - way.lengths[leg - 1] || 1);
        this.dots.add(a, b, share, strengths[i], way.lift);
      }
    });
    this.dots.done();
  }

  private paintRings({pins}: LiveFrame, fromBelow: boolean) {
    const {rings} = this;
    if (!rings) return;
    rings.visible = !!pins;
    rings.position.y = fromBelow ? BOARD_BOTTOM_Y - RING_LIFT : RING_LIFT;
    if (!pins || !rings.instanceColor) return;
    const color = new Color();
    pins.forEach(([r, g, b], i) => rings.setColorAt(i, color.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace)));
    rings.instanceColor.needsUpdate = true;
  }

  private paintLamps({lamps}: LiveFrame, fromBelow: boolean) {
    const color = new Color();
    this.lamps.forEach((lamp, i) => {
      const {color: rgb, level} = lamps[i];
      const lit = Math.min(1, level);
      setColor(lamp.color, rgb);
      lamp.level.value = level;
      color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, SRGBColorSpace);
      lamp.spot?.color.setRGB(UNLIT[0] / 255, UNLIT[1] / 255, UNLIT[2] / 255, SRGBColorSpace).lerp(color, lit);
      if (!lamp.glow) return;
      // Only from the side of the board it's on.
      lamp.glow.visible = level > 0.01 && lamp.under === fromBelow;
      if (!lamp.glow.visible) return;
      const reach = 2 * lamp.radius * (2.6 + 2.8 * level);
      lamp.glow.scale.set(reach, reach, 1);
      lamp.glow.position.copy(lamp.at);
      lamp.glow.material.color.copy(color);
      lamp.glow.material.opacity = 0.85 * lit;
    });
    // The brightest light what's round them.
    const brightest = this.lamps.map((lamp, i) => ({lamp, i, level: lamps[i].level * lamp.share})).sort((a, b) => b.level - a.level || a.i - b.i);
    this.shining.forEach((light, slot) => {
      const best = brightest[slot];
      light.intensity = best && best.level > 0.01 ? SHINE * best.level : 0;
      if (!light.intensity) return;
      const [r, g, b] = lamps[best.i].color;
      light.color.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
      light.position.copy(best.lamp.at);
      light.position.y += best.lamp.under ? -best.lamp.radius : best.lamp.radius;
    });
  }

  // --- What's laid over the view ---

  /** Where a place on the board is on the page, and how many of the page's px one of the board's takes
   *  there: on the face toward the camera, or at the top of a part's body. */
  seenAt({x, y}: LivePlace, part?: string): {x: number; y: number; scale: number} {
    const {camera, canvas} = this.stage;
    const top = part === undefined ? undefined : this.model.partBounds(part)?.max.y;
    const point = this.model.frame.point(x, y, top ?? (this.fromBelow ? BOARD_BOTTOM_Y : 0));
    const box = canvas.getBoundingClientRect();
    const away = Math.max(1, -point.clone().applyMatrix4(camera.matrixWorldInverse).z);
    const seen = point.project(camera);
    return {
      x: box.left + (seen.x + 1) / 2 * box.width, y: box.top + (1 - seen.y) / 2 * box.height,
      scale: box.height / 2 * camera.projectionMatrix.elements[5] / away * MM_PER_PX,
    };
  }

  dispose() {
    this.circuit = undefined;
    this.clear();
    this.root.removeFromParent();
    this.dots.dispose();
    this.glowMap.dispose();
  }
}
