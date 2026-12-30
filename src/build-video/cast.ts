import {Box3, ConeGeometry, CylinderGeometry, Euler, Group, InstancedMesh, type Material, Matrix4, Mesh, MeshStandardMaterial, type Object3D, Quaternion, Vector3} from "three";
import {gridToPx} from "../project-file/grid";
import {buildItemHoles} from "../project-file/build-order";
import {withCuts} from "../project-file/panels";
import type {ProjectFile} from "../project-file/project-file";
import {isSolderPath} from "../project-file/wire-path";
import type {BoardModel} from "../viewer-3d/board-model";
import {viewerSolderPath} from "../viewer-3d/project-data";
import {BOARD_BOTTOM_Y, PLUGGED_IN, tubeGeometry} from "../viewer-3d/scene-kit";
import {stackWires} from "../viewer-3d/wire-stack";
import {share, smooth} from "./picture";
import type {Arrival, Storyboard} from "./storyboard";

// Everything that goes on the board, moved to where it is at any time of the video. The board's model
// (src/viewer-3d/board-model.ts) is built once, whole, so that nothing on it is laid out twice; each
// piece is hidden until its time comes, drops in from the side it's put in from (a part, a chip into its
// socket) or is run from end to end (a wire), and is then left where the model has it. Solder comes with
// what it holds, and a stripboard's cuts are made in turn by a drill bit from below.

// How long a part takes to settle once it's down, in s, and how high it bounces, in mm.
const SETTLES = 0.2;
const BOUNCE = 1.1;
// How tilted a part comes in, in radians, and how small.
const TILT = 0.5;
const SMALL = 0.35;
// How long solder takes to flow, in s.
const FLOWS = 0.22;
// Next to nothing: a scale of 0 can't be undone by the shaders.
const NOTHING = 1e-4;
// The drill bit strips are cut with: 3.5 mm across, in a handle to turn it by, all in mm. It comes from so far
// off, and goes from hole to hole so far from the board.
const BIT = {radius: 1.75, length: 6, tip: 1.6, handle: 2.7, grip: 10, from: 18, clear: 5};
// How long it takes to cut a strip, to come and to go, in s.
const CUTS = 0.17;
const COMES = 0.35;

type Player = (t: number) => void;

/** Moves an object about a point of its parent's space, and puts it back where it was. */
function mover(object: Object3D, pivot: Vector3) {
  object.updateMatrix();
  const rest = object.matrix.clone(), back = new Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z).multiply(rest);
  const at = new Vector3(), turn = new Quaternion(), size = new Vector3();
  return {
    move(lift: number, tilt: number, scale: number) {
      object.matrixAutoUpdate = false;
      object.matrix.compose(at.set(pivot.x, pivot.y + lift, pivot.z), turn.setFromEuler(new Euler(tilt, 0, tilt * 0.6)), size.setScalar(scale)).multiply(back);
      object.matrixWorldNeedsUpdate = true;
    },
    rest() {
      object.matrix.copy(rest);
      object.matrixAutoUpdate = true;
      object.matrixWorldNeedsUpdate = true;
    },
  };
}

/** `line` as far along it as `length`. */
function startOf(line: readonly Vector3[], length: number): Vector3[] {
  const start = [line[0]];
  let left = length;
  for (let i = 1; i < line.length; i++) {
    const leg = line[i].distanceTo(line[i - 1]);
    if (leg >= left) return [...start, line[i - 1].clone().lerp(line[i], leg ? left / leg : 0)];
    start.push(line[i]);
    left -= leg;
  }
  return start;
}

const placeKey = (x: number, z: number) => `${x.toFixed(2)},${z.toFixed(2)}`;

export class Cast {
  private readonly players: Player[] = [];
  private readonly made: (Mesh | Material)[] = [];
  // How high above its place a part comes in.
  private readonly height: number;
  private moving = true;

  constructor(private readonly model: BoardModel, private readonly project: ProjectFile, private readonly plan: Storyboard) {
    const {width, depth} = model.frame;
    this.height = Math.min(90, Math.max(32, 0.45 * Math.hypot(width, depth)));
    model.root.updateMatrixWorld(true);
    const parts = new Map<string, Player>();
    const wires = new Map(stackWires(project, model.frame).map(wire => [wire.index, wire]));
    for (const arrival of plan.arrivals) {
      const {item} = arrival;
      if (item.kind === "part") parts.set(item.ref, this.dropIn(arrival, model.partObject(item.ref), model.partIsUnder(item.ref) || item.mounting === "bottom"));
      else if (item.kind === "chip") parts.set(`chip:${item.ref}`, this.dropIn(arrival, this.pluggedBody(item.ref, !!item.into), false));
      else if (item.kind === "wire") {
        const wire = project.wires[item.index], jumper = wires.get(item.index);
        if (isSolderPath(wire)) {
          const line = viewerSolderPath(wire).points.map(({x, y}) => model.frame.point(x, y));
          // The trail of solder lies flat on the board's copper side, as its model does.
          this.players.push(this.runOut(arrival, line, 0.5, 0.45));
        } else if (jumper) this.players.push(this.runOut(arrival, jumper.line, jumper.radius));
      }
    }
    this.players.push(...parts.values());
    this.solder();
    this.drill();
  }

  /** Puts everything where it is at `t`. Returns whether anything has moved. */
  at(t: number): boolean {
    this.moving = false;
    for (const play of this.players) play(t);
    return this.moving;
  }

  dispose() {
    for (const made of this.made) {
      if (made instanceof Mesh) {
        made.removeFromParent();
        (made as Mesh).geometry.dispose();
      } else made.dispose();
    }
  }

  // Runs `play` with how things stand at a time, until they've come to rest, and once then.
  private until(end: number, play: Player): Player {
    let done = false;
    return t => {
      if (done && t >= end) return;
      done = t >= end;
      this.moving = true;
      play(t);
    };
  }

  // What's plugged in later than what it's plugged into: a chip out of its socket, or, `into` headers that are
  // parts of their own, all of it.
  private pluggedBody(ref: string, into: boolean): Object3D | undefined {
    const part = this.model.partObject(ref);
    return into ? part : part?.getObjectByName(PLUGGED_IN);
  }

  private dropIn({from, lands}: Arrival, object: Object3D | undefined, fromBelow: boolean): Player {
    if (!object?.parent) return () => undefined;
    const box = new Box3().setFromObject(object);
    const pivot = object.parent.worldToLocal(box.getCenter(new Vector3()).setY(fromBelow ? box.max.y : Math.max(box.min.y, BOARD_BOTTOM_Y)));
    const {move, rest} = mover(object, pivot);
    const way = fromBelow ? -1 : 1;
    // Each its own way, but the same every time.
    const tilt = TILT * Math.sin(pivot.x * 1.7 + pivot.z * 2.9);
    object.visible = false;
    return this.until(lands + SETTLES, t => {
      object.visible = t >= from;
      if (t >= lands + SETTLES) return rest();
      const fall = share(t, from, lands), settling = share(t, lands, lands + SETTLES);
      const lift = fall < 1 ? this.height * (1 - fall * fall) : BOUNCE * 4 * settling * (1 - settling);
      move(way * lift, tilt * (1 - fall) ** 1.4, SMALL + (1 - SMALL) * smooth(Math.min(1, fall * 2.2)));
    });
  }

  // A wire run from its first end to its last: a stretch of it the same as the model's, which takes its place
  // once it's all there.
  private runOut({item, from, lands}: Arrival, line: readonly Vector3[], radius: number, flat = 1): Player {
    const object = item.kind === "wire" ? this.model.wireObject(item.index) : undefined;
    if (!object || line.length < 2) return () => undefined;
    let material: Mesh["material"] | undefined;
    object.traverse(child => { material ??= (child as Mesh).material; });
    const run = new Mesh(undefined, material);
    run.castShadow = true;
    run.receiveShadow = true;
    if (flat < 1) run.position.y = BOARD_BOTTOM_Y - 0.02;
    this.made.push(run);
    this.model.root.add(run);
    const length = line.reduce((sum, point, i) => i ? sum + point.distanceTo(line[i - 1]) : 0, 0);
    object.visible = run.visible = false;
    return this.until(lands, t => {
      object.visible = t >= lands;
      const so = length * smooth(share(t, from, lands));
      run.visible = t < lands && so > 0.05;
      if (!run.visible) return;
      run.geometry.dispose();
      run.geometry = tubeGeometry([startOf(line, so)], radius, 12).scale(1, flat, 1);
    });
  }

  // Each joint is there once something's soldered in it: a wire's as the wire gets to it.
  private solder() {
    const {project, plan: {arrivals}, model} = this;
    const {frame} = model;
    const flows = new Map<string, number>();
    for (const {item, from, lands} of arrivals) {
      const holes = buildItemHoles(item, project);
      holes.forEach(([col, row], i) => {
        const at = item.kind === "wire" ? from + (lands - from) * i / Math.max(1, holes.length - 1) : lands + 0.06;
        const key = placeKey(frame.x(gridToPx(col)), frame.z(gridToPx(row)));
        flows.set(key, Math.min(at, flows.get(key) ?? Infinity));
      });
    }
    model.root.getObjectByName("Solder joints")?.traverse(child => {
      if (!(child instanceof InstancedMesh)) return;
      const joints = Array.from({length: child.count}, (_, i) => {
        const matrix = new Matrix4();
        child.getMatrixAt(i, matrix);
        const place = new Vector3().setFromMatrixPosition(matrix);
        return {matrix, at: flows.get(placeKey(place.x, place.z)) ?? this.plan.built};
      });
      const size = new Matrix4(), end = Math.max(...joints.map(({at}) => at)) + FLOWS;
      this.players.push(this.until(end, t => {
        joints.forEach(({matrix, at}, i) => {
          const so = Math.max(NOTHING, smooth(share(t, at, at + FLOWS)));
          child.setMatrixAt(i, size.makeScale(so, so, so).premultiply(matrix));
        });
        child.instanceMatrix.needsUpdate = true;
      }));
      child.frustumCulled = false;
    });
  }

  // A bit turned by hand into each hole in turn, from the copper side, until the strip's cut through.
  private drill() {
    const {project, plan: {arrivals}, model} = this;
    const cuts = arrivals.flatMap(({item, lands}) => item.kind === "cut"
      ? [{at: item.at, lands, place: model.frame.point(gridToPx(item.at[0]), gridToPx(item.at[1]), BOARD_BOTTOM_Y + 0.6)}] : []);
    if (!cuts.length) return;
    let made = -1;
    this.players.push(t => {
      const now = cuts.filter(({lands}) => t >= lands);
      if (now.length === made) return;
      made = now.length;
      this.moving = true;
      model.update({...project, board: withCuts(project.board, now.map(({at}) => at))});
    });

    const steel = new MeshStandardMaterial({color: "#8f979f", metalness: 1, roughness: 0.32});
    const grip = new MeshStandardMaterial({color: "#a8402e", roughness: 0.55});
    const pieces = [
      new Mesh(new ConeGeometry(BIT.radius, BIT.tip, 18).translate(0, -BIT.tip / 2, 0), steel),
      new Mesh(new CylinderGeometry(BIT.radius, BIT.radius, BIT.length, 18).translate(0, -BIT.length / 2 - BIT.tip, 0), steel),
      // Eight-sided, to be seen turning.
      new Mesh(new CylinderGeometry(BIT.handle, BIT.handle * 0.82, BIT.grip, 8).toNonIndexed().translate(0, -BIT.tip - BIT.length - BIT.grip / 2, 0), grip),
    ];
    pieces[2].geometry.computeVertexNormals();
    const bit = new Group();
    bit.add(...pieces);
    this.made.push(...pieces, steel, grip);
    model.root.add(bit);
    const [first, last] = [cuts[0], cuts[cuts.length - 1]];
    const comes = first.lands - CUTS - COMES, away = last.lands + COMES;
    bit.visible = false;
    this.players.push(this.until(away, t => {
      bit.visible = t >= comes && t < away;
      const next = cuts.findIndex(({lands}) => t < lands), to = cuts[next] ?? last, from = cuts[next - 1];
      bit.position.copy(to.place);
      bit.rotation.y = 13 * t;
      let far = 0;
      if (next < 0) far = smooth(share(t, last.lands, away));
      else if (!from) far = 1 - smooth(share(t, comes, first.lands - CUTS));
      else {
        const cutting = Math.min(CUTS, (to.lands - from.lands) / 2), k = share(t, from.lands, to.lands - cutting);
        bit.position.lerpVectors(from.place, to.place, smooth(k));
        bit.position.y -= BIT.clear * Math.sin(Math.PI * k);
      }
      bit.position.y -= BIT.from * far;
      bit.scale.setScalar(Math.max(NOTHING, 1 - far * far));
    }));
  }
}
