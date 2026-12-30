import {type Box3, type PerspectiveCamera, Ray, Vector3} from "three";
import {fitDistance, place, type Pose} from "../viewer-3d/camera-rig";
import type {BoardModel} from "../viewer-3d/board-model";
import type {VideoCamera} from "./options";
import {mix, type Picture, share, smooth} from "./picture";
import {type Storyboard, TURN} from "./storyboard";

// Where the camera is all through the video: slowly round the board, always the same way, under it while
// something's done on its copper side, and closer in on its lamps once they're lit. It's as far away as
// the whole board needs from wherever it is, evened out so that it's one calm move.

// How fast it goes round, in radians a second: slowly, most of the way round in a video.
const SPEEDS: Record<VideoCamera, number> = {still: 0, slow: 0.2, fast: 0.45};
// How far down from straight above it looks: while it's built, and once it runs. From below, as far from
// straight below.
const BUILDING = 0.7;
const RUNNING = 0.84;
// It begins a little further off, and ends that much closer in and that far toward the lamps.
const FURTHER = 0.14;
const CLOSER = 0.08;
const TOWARD = 0.35;
// When it's where the board looks best, in s after the power coming on. Its lamps are to be in clear sight, and
// its displays read, at these times from then on.
const BEST_AT = 1.8;
const SEEN_AT = [-1.5, 0, 1.5, 3];
const READ_AT = 1;
// Every so often it's worked out how far off it has to be, and evened out over so long either way, in s.
const STEP = 0.1;
const EVEN = 0.9;

type PartBox = ReturnType<BoardModel["partBoxes"]>[number];

/** Where in the picture the board's middle is at `t`, in its px: under its name as it opens, which is big then,
 *  and in the room it has beside the captions once they come. */
export function boardMiddle({room: {left, right, top, bottom}, opensAt: [x, y]}: Picture, t: number): [number, number] {
  const k = smooth(share(t, 0.9, 2.1));
  return [mix(x, (left + right) / 2, k), mix(y, (top + bottom) / 2, k)];
}

// How much of what lights up is in clear sight from a pose, from 0 to 1: with no other part before it.
function clearSight(camera: PerspectiveCamera, pose: Pose, lamps: PartBox[], parts: PartBox[]): number {
  place(camera, pose);
  const clear = lamps.filter(({ref, bounds}) => {
    const lamp = bounds.getCenter(new Vector3()).setY(bounds.max.y - 1);
    const ray = new Ray(lamp, camera.position.clone().sub(lamp).normalize());
    return !parts.some(part => part.ref !== ref && ray.intersectsBox(part.bounds));
  });
  return clear.length / lamps.length;
}

/** What's to be filmed: `box` holds the board and all on it, `lit` is which of its parts light up. */
export interface Subject {
  box: Box3;
  parts: PartBox[];
  lit: ReadonlySet<string>;
  /** How far each display is turned on the board, in degrees: it's read from below it. */
  displays: readonly number[];
}

export function cameraPath(
  camera: PerspectiveCamera, {box, parts, lit, displays}: Subject, {looks, on, seconds}: Storyboard, {width, height, room}: Picture, moves: VideoCamera,
): (t: number) => Pose {
  const speed = SPEEDS[moves], fill = {x: (room.right - room.left) / width, y: (room.bottom - room.top) / height};
  const shining = parts.filter(({ref, bounds}) => lit.has(ref) && !bounds.isEmpty());
  // The middle of what lights up, if anything does.
  const lamps = shining.length ? shining.reduce((sum, {bounds}) => sum.add(bounds.getCenter(new Vector3())), new Vector3()).divideScalar(shining.length) : undefined;
  const target = box.getCenter(new Vector3()).setY(0);
  const polarAt = (t: number) => {
    let polar = BUILDING;
    for (const {at, side} of looks) polar = mix(polar, side === "copper" ? Math.PI - BUILDING : BUILDING, smooth(share(t, at, at + TURN)));
    return mix(polar, RUNNING, smooth(share(t, on - 1.2, on + 1.2)));
  };
  const needs = (polar: number, azimuth: number) => fitDistance(camera, box, {target, polar, azimuth}, fill);

  // Where it's to be when the power has just come on: where the board looks biggest, on the lamps' side of it.
  const probe = camera.clone();
  const best = {azimuth: 0.5, worth: -Infinity};
  const least = Math.min(...Array.from({length: 12}, (_, i) => needs(RUNNING, i * Math.PI / 6)));
  for (let i = 0; i < 48; i++) {
    const azimuth = i * Math.PI / 24;
    const toward = lamps ? (Math.sin(azimuth) * (lamps.x - target.x) + Math.cos(azimuth) * (lamps.z - target.z)) / box.getSize(new Vector3()).length() : 0;
    // Square on is dull.
    const square = Math.abs(Math.cos(2 * azimuth)) ** 6;
    const distance = needs(RUNNING, azimuth);
    // From there on it goes round some more while it runs.
    const seen = shining.length ? SEEN_AT.reduce((sum, after) => sum + clearSight(probe, {target, distance, polar: RUNNING, azimuth: azimuth + speed * after}, shining, parts), 0) / SEEN_AT.length : 0;
    const read = displays.reduce((sum, turned) => sum + Math.cos(azimuth + speed * READ_AT + turned * Math.PI / 180), 0) / Math.max(1, displays.length);
    const worth = least / distance + 0.4 * toward + 0.6 * seen + read - 0.06 * square;
    if (worth > best.worth) Object.assign(best, {azimuth, worth});
  }
  const azimuthAt = (t: number) => best.azimuth + speed * (t - on - BEST_AT);

  const samples = Array.from({length: Math.ceil(seconds / STEP) + 1}, (_, i) => needs(polarAt(i * STEP), azimuthAt(i * STEP)));
  const reach = Math.round(2 * EVEN / STEP);
  const even = samples.map((_, i) => {
    let sum = 0, weight = 0;
    for (let k = -reach; k <= reach; k++) {
      const near = Math.exp(-((k * STEP / EVEN) ** 2));
      sum += near * samples[Math.min(samples.length - 1, Math.max(0, i + k))];
      weight += near;
    }
    return sum / weight;
  });
  const distanceAt = (t: number) => {
    const at = Math.min(even.length - 1, Math.max(0, t / STEP)), i = Math.min(even.length - 2, Math.floor(at));
    return mix(even[i], even[i + 1], at - i);
  };

  return t => {
    const closer = smooth(share(t, on - 0.3, on + 2.2));
    return {
      target: lamps ? target.clone().lerp(new Vector3(lamps.x, target.y, lamps.z), TOWARD * closer) : target,
      distance: distanceAt(t) * (1 + FURTHER * (1 - smooth(share(t, 0, 2.4)))) * (1 - CLOSER * closer),
      polar: polarAt(t),
      azimuth: azimuthAt(t),
    };
  };
}
