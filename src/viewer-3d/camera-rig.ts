import {Box3, PerspectiveCamera, Plane, Raycaster, Vector2, Vector3} from "three";

// Where the 3D board's camera is, and how it moves: round a point on the board (turn), across it
// (pan, the point grabbed staying under the pointer), toward the point under the pointer (zoom),
// and to the preset views, smoothly. It moves only when told to: the board's input decides what a
// drag means (src/features/board-3d/), so a left drag can draw a wire or move a part as on the
// flat board, and turning is a drag on bare board or with the right button.

export type CameraView = "angled" | "top" | "front" | "bottom";

// Angles: `polar` from straight above (0) to straight below (π), `azimuth` round the board's
// vertical axis, 0 looking at the board from its front edge (the bottom of the 2D board).
const VIEWS: Record<CameraView, {polar: number; azimuth: number}> = {
  angled: {polar: 0.82, azimuth: 0.42},
  // A hair off the pole, so the board's top edge stays at the top of the screen.
  top: {polar: 0.0005, azimuth: 0},
  front: {polar: 1.12, azimuth: 0},
  // From below, turned over the way the 2D solder side is: mirrored left to right.
  bottom: {polar: Math.PI - 0.0005, azimuth: Math.PI},
};

const TWEEN_MS = 420;
const MIN_POLAR = 0.0005;
const MAX_POLAR = Math.PI - 0.0005;
// Turning: a drag the viewport's height turns the board this many times round.
const TURN_SPEED = 0.7;
// How much of the view a fitted board fills, across and down.
const FILL = {x: 0.9, y: 0.86};

export interface Pose {
  target: Vector3;
  distance: number;
  polar: number;
  azimuth: number;
}

/** Puts a camera at `pose`: `distance` from its target, at its angles. */
export function place(camera: PerspectiveCamera, {target, distance, polar, azimuth}: Pose) {
  const sin = Math.sin(polar);
  camera.position.set(
    target.x + distance * sin * Math.sin(azimuth),
    target.y + distance * Math.cos(polar),
    target.z + distance * sin * Math.cos(azimuth),
  );
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.updateMatrixWorld();
}

const ease = (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

/** How far from `target` a camera at these angles is to be for `box` to fill this much of its view: found by
 *  trying a distance and scaling it by how far the box's corners land from where they should, a few times over. */
export function fitDistance(camera: PerspectiveCamera, box: Box3, {target, polar, azimuth}: Omit<Pose, "distance">, fill: {x: number; y: number}): number {
  const probe = camera.clone();
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new Vector3(
    i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  let distance = box.getSize(new Vector3()).length() / 2 / Math.sin(probe.fov * Math.PI / 360);
  for (let i = 0; i < 8; i++) {
    place(probe, {target, distance, polar, azimuth});
    let worst = 0;
    for (const corner of corners) {
      const p = corner.clone().project(probe);
      // Behind the camera: much too close.
      worst = Math.max(worst, p.z > 1 ? 3 : Math.max(Math.abs(p.x) / fill.x, Math.abs(p.y) / fill.y));
    }
    if (Math.abs(worst - 1) < 0.01) break;
    distance *= Math.min(3, Math.max(0.3, worst));
  }
  return distance;
}

// The shortest way round from one angle to another.
function nearestTurn(from: number, to: number): number {
  const full = Math.PI * 2;
  return from + ((((to - from) % full) + full * 1.5) % full - full / 2);
}

export class CameraRig {
  readonly target = new Vector3();
  distance = 120;
  polar = VIEWS.angled.polar;
  azimuth = VIEWS.angled.azimuth;
  minDistance = 8;
  maxDistance = 1000;
  // How far (mm) from the board's middle the point turned round may go: a little past its edges.
  private reach = {x: 100, z: 100};
  private tween?: {from: Pose; to: Pose; start: number};
  private grab?: {point: Vector3; height: number};
  private readonly raycaster = new Raycaster();

  constructor(private readonly camera: PerspectiveCamera) {}

  /** The board's size (mm), to keep the camera's target on it and zoom out no further than needed. */
  setBoard(width: number, depth: number) {
    this.reach = {x: width / 2 + 10, z: depth / 2 + 10};
    this.maxDistance = Math.max(200, Math.hypot(width, depth) * 4);
    this.clampTarget();
  }

  /** Puts the camera where the rig says. */
  apply() {
    place(this.camera, this.pose());
  }

  /** Steps a move to a preset along. Returns whether it's still moving. */
  step(): boolean {
    if (!this.tween) return false;
    const {from, to, start} = this.tween;
    const t = Math.min(1, (performance.now() - start) / TWEEN_MS);
    const k = ease(t);
    this.target.lerpVectors(from.target, to.target, k);
    this.distance = from.distance + (to.distance - from.distance) * k;
    this.polar = from.polar + (to.polar - from.polar) * k;
    this.azimuth = from.azimuth + (to.azimuth - from.azimuth) * k;
    if (t >= 1) this.tween = undefined;
    this.apply();
    return true;
  }

  get moving(): boolean {
    return !!this.tween;
  }

  private pose(): Pose {
    return {target: this.target.clone(), distance: this.distance, polar: this.polar, azimuth: this.azimuth};
  }

  private moveTo(to: Pose, animate: boolean) {
    if (!animate) {
      this.tween = undefined;
      this.target.copy(to.target);
      this.distance = to.distance;
      this.polar = to.polar;
      this.azimuth = to.azimuth;
      this.apply();
      return;
    }
    const from = this.pose();
    this.tween = {from, to: {...to, azimuth: nearestTurn(from.azimuth, to.azimuth)}, start: performance.now()};
  }

  /** Where the camera shows all of `box` (the board and its parts), filling the view, from these
   *  angles. */
  private fitPose(box: Box3, polar: number, azimuth: number): Pose {
    const target = box.getCenter(new Vector3()).setY(0);
    const distance = fitDistance(this.camera, box, {target, polar, azimuth}, FILL);
    return {target, distance: Math.min(this.maxDistance, Math.max(this.minDistance, distance)), polar, azimuth};
  }

  /** The whole board (`box`: it and its parts) from one of the preset views, or from where it's
   *  seen now. */
  showBoard(box: Box3, view: CameraView | undefined, animate = true) {
    const angles = view ? {...VIEWS[view]} : {polar: this.polar, azimuth: this.azimuth};
    // On a tall screen (a phone held upright) a wide board is shown at an angle along its length.
    const size = box.getSize(new Vector3());
    if (view === "angled" && this.camera.aspect < 0.85 && size.x > size.z * 1.15) angles.azimuth += Math.PI / 2;
    this.moveTo(this.fitPose(box, angles.polar, angles.azimuth), animate);
  }

  /** Which preset the camera is at, if it's at one. */
  currentView(): CameraView | undefined {
    if (this.tween) return undefined;
    const turn = Math.PI * 2;
    const sameAngle = (a: number, b: number) => Math.abs((((a - b) % turn) + turn * 1.5) % turn - turn / 2) < 0.01;
    return (Object.keys(VIEWS) as CameraView[]).find(view =>
      Math.abs(VIEWS[view].polar - this.polar) < 0.01 && (view === "top" || sameAngle(VIEWS[view].azimuth, this.azimuth)
        || (view === "angled" && sameAngle(VIEWS[view].azimuth + Math.PI / 2, this.azimuth))));
  }

  /** Turns the camera round its target by a drag of (dx, dy) CSS px across a viewport `height` high. */
  turn(dx: number, dy: number, height: number) {
    this.tween = undefined;
    const perPx = Math.PI * 2 * TURN_SPEED / Math.max(1, height);
    this.azimuth -= dx * perPx;
    this.polar = Math.min(MAX_POLAR, Math.max(MIN_POLAR, this.polar - dy * perPx));
    this.apply();
  }

  /** Spins the board round its upright axis by `radians` (two fingers twisting), clockwise on screen. */
  spin(radians: number) {
    this.tween = undefined;
    this.azimuth += radians;
    this.apply();
  }

  /** Turns the view by these angles, smoothly (the arrow keys). */
  rotateBy(azimuth: number, polar: number) {
    const to = this.pose();
    to.azimuth += azimuth;
    to.polar = Math.min(MAX_POLAR, Math.max(MIN_POLAR, to.polar + polar));
    this.moveTo(to, true);
  }

  /** Moves in on `box` (a part) from where the board is seen now. */
  focus(box: Box3) {
    const roomy = box.clone().expandByScalar(6);
    this.moveTo(this.fitPose(roomy, this.polar, this.azimuth), true);
  }

  // Where the ray through a point of the viewport (normalized device coordinates) meets the level
  // plane at `height`, if it does in front of the camera.
  private planePoint(ndc: Vector2, height: number): Vector3 | undefined {
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = this.raycaster.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -height), new Vector3());
    return hit ?? undefined;
  }

  /** Starts a pan with the pointer at `ndc`: the point of the board's plane under it stays under it. */
  startPan(ndc: Vector2) {
    this.tween = undefined;
    const height = this.target.y;
    const point = this.planePoint(ndc, height);
    this.grab = point && point.distanceTo(this.camera.position) < this.distance * 6 ? {point, height} : undefined;
  }

  /** The pointer of a pan moved to `ndc`, by (dx, dy) CSS px across a viewport `height` high (used
   *  when the board's plane is out of sight, edge on). */
  panTo(ndc: Vector2, dx: number, dy: number, height: number) {
    const now = this.grab && this.planePoint(ndc, this.grab.height);
    if (this.grab && now) {
      const shift = this.grab.point.clone().sub(now);
      shift.y = 0;
      this.target.add(shift);
    } else {
      // Across the screen, at the target's distance.
      const perPx = 2 * this.distance * Math.tan(this.camera.fov * Math.PI / 360) / Math.max(1, height);
      const right = new Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
      const up = new Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1);
      this.target.addScaledVector(right, -dx * perPx).addScaledVector(up, dy * perPx);
    }
    this.clampTarget();
    this.apply();
  }

  endPan() {
    this.grab = undefined;
  }

  /** Moves the camera `factor` times as far away, toward (or away from) `toward` if given, so the
   *  point under the pointer stays about where it is. */
  zoom(factor: number, toward?: Vector3) {
    this.tween = undefined;
    const distance = Math.min(this.maxDistance, Math.max(this.minDistance, this.distance * factor));
    const applied = distance / this.distance;
    if (toward) {
      const shift = toward.clone().sub(this.target).multiplyScalar(1 - applied);
      shift.y = 0;
      this.target.add(shift);
    }
    this.distance = distance;
    this.clampTarget();
    this.apply();
  }

  /** The point of the board's top (or bottom) face under a point of the viewport. */
  boardPointAt(ndc: Vector2, height = 0): Vector3 | undefined {
    return this.planePoint(ndc, height);
  }

  private clampTarget() {
    this.target.x = Math.min(this.reach.x, Math.max(-this.reach.x, this.target.x));
    this.target.z = Math.min(this.reach.z, Math.max(-this.reach.z, this.target.z));
  }
}
