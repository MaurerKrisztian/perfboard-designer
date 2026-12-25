import type {SimulationCircuit, SimulationFrame} from "../../simulation";
import type {SimulationPicture} from "../../simulation-player";
import type {SimulationFocus, SimulationLook, SimulationPainter, SimulationScene} from "../../simulation-view";
import {Canvas} from "../../state/Canvas";
import type {BoardEditor3d} from "../../viewer-3d/board-editor-3d";
import {liveBoard3d} from "../board-3d/board-3d";

// The running circuit on the 3D board, while that shows in place of the flat one: its layer there
// (src/viewer-3d/live-circuit.ts) is told where the circuit's metal and lamps are and, at every frame,
// how they stand; the words, the knobs and what moves go over it on the canvases the flat board has them
// on, each time it has been drawn, so they stay with it as it's turned. The two know nothing of each
// other: this is all there is between them.

type Layer = BoardEditor3d["live"];

let layer: Layer | undefined;
// What it shows, and what it's told of it.
let painter: SimulationPainter | undefined;
let over: (() => void) | undefined;
let told = "";
const listening = new WeakSet<Layer>();

/** `seconds`: how long since the last time, 0 while it's paused. */
export function paintBoard3d(picture: SimulationPicture, frame: SimulationFrame | undefined, seconds: number, look: SimulationLook, focus: SimulationFocus) {
  const now = liveBoard3d();
  if (!now || !frame || !picture.painter) {
    if (now) leaveBoard3d();
    picture.clear();
    return;
  }
  const shown = picture.painter;
  if (now !== layer || shown !== painter) {
    layer = now;
    painter = shown;
    layer.show(shown.solid());
    told = "";
  }
  if (!listening.has(now)) {
    listening.add(now);
    now.onDrawn(() => over?.());
  }
  const {parts} = shown.circuit;
  over = () => picture.paintOver(frame, (place, part) => now.seenAt(place, part === undefined ? undefined : parts[part].ref), look, focus);
  // A still board is left still.
  const key = seconds > 0 ? "" : JSON.stringify([look, focus, frame.time, Array.from(frame.controls)]);
  if (key && key === told) return;
  told = key;
  shown.step(frame, seconds);
  now.paint(shown.solidFrame(frame, look, focus));
}

/** The control a press on the 3D board works: one shown under the pointer, or the only one of the part
 *  seen there, wherever on it that is. `reach`: how far off one still counts, in the screen's px. */
export function controlSeenAt(e: PointerEvent, {controls}: SimulationScene, {parts}: SimulationCircuit, reach: number): number | undefined {
  const now = liveBoard3d();
  if (!now) return undefined;
  let best: {control: number; far: number} | undefined;
  for (const {part, control, at, radius} of controls) {
    const {x, y, scale} = now.seenAt(at, parts[part].ref);
    const far = Math.hypot(x - e.clientX, y - e.clientY);
    if (far <= Math.max(radius * scale, reach) && (!best || far < best.far)) best = {control, far};
  }
  if (best) return best.control;
  const {x, y} = Canvas.toDrawingCoordinates(e);
  const ref = Canvas.pointerMapper?.seenPartAt(x, y)?.ref;
  const own = controls.filter(({part}) => parts[part].ref === ref);
  return own.length === 1 ? own[0].control : undefined;
}

export function leaveBoard3d() {
  layer?.show(undefined);
  layer = painter = over = undefined;
}
