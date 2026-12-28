import type {Point} from "../board-render";
import type {SimulationCircuit} from "../simulation";
import type {SceneConductor, ScenePart, SimulationScene} from "./scene";

// What's at a point of a running circuit's picture: for reading it off, and for working what's there.

export interface SceneHit {
  part?: number;
  // Its pin nearest the point, if that's within reach: an index into the part's pins.
  pin?: number;
  net?: number;
  conductor?: number;
}

/** The control a press there works, if any. */
export function controlAt(scene: SimulationScene, {x, y}: Point, reach: number): number | undefined {
  let best: {control: number; far: number} | undefined;
  for (const {at, radius, control} of scene.controls) {
    const far = Math.hypot(at.x - x, at.y - y);
    if (far <= Math.max(radius, reach) && (!best || far < best.far)) best = {control, far};
  }
  if (best) return best.control;
  // A slide can be pressed at either stop, beyond the circle around its centre.
  return scene.controls.find(place => place.shape === "switch" && inBody(scene.parts[place.part], {x, y}))?.control;
}

/** What's there: a pin before the part it's on, a part before a wire under it. */
export function thingAt(scene: SimulationScene, circuit: SimulationCircuit, point: Point, reach: number, below = false): SceneHit | undefined {
  let pin: {part: number; pin: number; far: number} | undefined;
  scene.parts.forEach(({pins}, part) => pins.forEach((at, i) => {
    const far = Math.hypot(at.x - point.x, at.y - point.y);
    if (far <= reach && (!pin || far < pin.far)) pin = {part, pin: i, far};
  }));
  if (pin) return {part: pin.part, pin: pin.pin, net: circuit.parts[pin.part].pins[pin.pin].net};
  if (!below) {
    // The smallest there: a part may stand over another.
    let best: {part: number; size: number} | undefined;
    scene.parts.forEach((part, i) => {
      const size = part.width * part.height;
      if (inBody(part, point) && (!best || size < best.size)) best = {part: i, size};
    });
    if (best) return {part: best.part};
  }
  let nearest: {conductor: number; far: number} | undefined;
  scene.conductors.forEach((conductor, i) => {
    if (conductor.kind === "part") return;
    const far = distanceTo(conductor, point) - conductor.width / 2;
    if (far <= reach / 2 && (!nearest || far < nearest.far)) nearest = {conductor: i, far};
  });
  return nearest && {conductor: nearest.conductor, net: scene.conductors[nearest.conductor].net};
}

/** The pin meant by a click on it, for the scope or a supply to go to: the nearest on the net there. On a
 *  part's body it's the nearest of its pins that aren't at 0 V, which nobody means. */
export function pinMeant(scene: SimulationScene, circuit: SimulationCircuit, {part, pin, net}: SceneHit, point: Point): {part: string; pin: number} | undefined {
  const far = ([of, i]: [number, number]) => Math.hypot(scene.parts[of].pins[i].x - point.x, scene.parts[of].pins[i].y - point.y);
  const pinsOf = (of: number) => {
    const {pins} = circuit.parts[of];
    const all = pins.map((_, i): [number, number] => [of, i]);
    const live = all.filter(([, i]) => pins[i].net !== circuit.ground);
    return live.length ? live : all;
  };
  const all = net !== undefined ? circuit.nets[net].pins : part !== undefined ? pinsOf(part) : [];
  const best = part !== undefined && pin !== undefined ? [part, pin] as [number, number] : [...all].sort((a, b) => far(a) - far(b))[0];
  if (!best) return undefined;
  const meant = circuit.parts[best[0]];
  return {part: meant.id, pin: meant.pins[best[1]].pin};
}

function inBody({middle, angle, width, height}: ScenePart, {x, y}: Point): boolean {
  const [dx, dy] = [x - middle.x, y - middle.y];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return Math.abs(dx * cos + dy * sin) <= width / 2 && Math.abs(dy * cos - dx * sin) <= height / 2;
}

function distanceTo({points}: SceneConductor, {x, y}: Point): number {
  let least = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const along = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    least = Math.min(least, Math.hypot(a.x + along * dx - x, a.y + along * dy - y));
  }
  return least;
}
