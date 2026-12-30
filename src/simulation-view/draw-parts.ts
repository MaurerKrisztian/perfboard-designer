import type {Point} from "../board-render";
import type {SimulationCircuit, SimulationFrame} from "../simulation";
import {css, type Rgb} from "./colors";
import type {SceneAction, SceneControl} from "./places";
import type {ScenePart, SimulationScene} from "./scene";
import type {Surface} from "./surface";

// What parts do while they run, over their pictures: a motor turning, a servo's arm, a relay pulled in,
// a speaker sounding, knobs and buttons as they stand, and a part that's getting too much.

const COPPER: Rgb = [240, 168, 92];
const PALE: Rgb = [241, 245, 249];
const DARK: Rgb = [8, 14, 12];
const RED: Rgb = [255, 72, 60];
const TURN = 2 * Math.PI;

const ringOf = (ctx: CanvasRenderingContext2D, {x, y}: Point, radius: number, from = 0, to = TURN) => {
  ctx.beginPath();
  ctx.arc(x, y, radius, from, to);
};

// --- What moves and sounds ---

/** How far each part that spins has turned, and a clock for what pulses. */
export class Motion {
  readonly turned: Float64Array;
  clock = 0;

  constructor(private readonly circuit: SimulationCircuit) {
    this.turned = new Float64Array(circuit.actions.length);
  }

  step({actions}: SimulationFrame, seconds: number) {
    this.clock += seconds;
    this.circuit.actions.forEach(({kind}, i) => {
      // No more of a turn at a time than the eye follows, or it would seem to stand still.
      if (kind === "spin") {
        const speed = actions[i];
        const visible = Math.sign(speed) * Math.min(Math.abs(speed), 1 + Math.abs(speed) / 160);
        this.turned[i] = (this.turned[i] + Math.max(-0.12, Math.min(0.12, visible * seconds))) % 1;
      }
    });
  }
}

/** Its model in 3D has an arm of its own that turns (a servo's horn), so none is drawn over it there. */
export const turnsIn3d = ({actions, parts}: SimulationCircuit, action: number) =>
  actions[action].kind === "angle" && parts[actions[action].part].definitionId === "servo-sg90";

export function drawActions(surface: Surface, scene: SimulationScene, circuit: SimulationCircuit, frame: SimulationFrame, motion: Motion) {
  scene.actions.forEach((place, i) => {
    if (surface.view.seen && turnsIn3d(circuit, i)) return;
    if (!surface.shows({x: place.at.x, y: place.at.y, w: 0, h: 0}, place.radius * 3)) return;
    const value = frame.actions[i];
    surface.about(place.at, place.part);
    switch (circuit.actions[i].kind) {
      case "spin": return drawFan(surface, place, motion.turned[i], value);
      case "angle": return drawArm(surface, place, value);
      case "contact": return drawContact(surface, scene.parts[place.part], value > 0.5);
      case "sound": return drawSound(surface, place, value, motion.clock);
    }
  });
}

// Blades on its shaft, seen from the end; a blur once it's fast.
function drawFan({canvases: {marks}}: Surface, {at, radius, angle}: SceneAction, turned: number, perSecond: number) {
  const fast = Math.min(1, Math.abs(perSecond) / 25);
  ringOf(marks, at, radius);
  marks.fillStyle = css(DARK, 0.55);
  marks.fill();
  marks.strokeStyle = css(COPPER, 0.9);
  marks.lineWidth = Math.max(1.5, radius * 0.06);
  marks.stroke();
  if (fast > 0.3) {
    ringOf(marks, at, radius * 0.88);
    marks.fillStyle = css(PALE, 0.22 * fast);
    marks.fill();
  }
  marks.fillStyle = css(PALE, 0.95 - 0.25 * fast);
  for (let blade = 0; blade < 3; blade++) {
    if (blade === 2) marks.fillStyle = css(COPPER);
    const turn = angle + TURN * (turned + blade / 3);
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const point = (along: number, across: number): [number, number] => [at.x + radius * (along * cos - across * sin), at.y + radius * (along * sin + across * cos)];
    marks.beginPath();
    marks.moveTo(...point(0.08, 0));
    marks.bezierCurveTo(...point(0.3, -0.34), ...point(0.8, -0.4), ...point(0.86, -0.06));
    marks.bezierCurveTo(...point(0.7, 0.06), ...point(0.35, 0.05), ...point(0.08, 0));
    marks.fill();
  }
  ringOf(marks, at, radius * 0.14);
  marks.fillStyle = css(COPPER);
  marks.fill();
}

// An arm on a servo's or a stepper's shaft, over the way it can go.
function drawArm({canvases: {marks}}: Surface, {at, radius, angle}: SceneAction, degrees: number) {
  const turn = angle + (degrees - 90) * Math.PI / 180;
  ringOf(marks, at, radius * 0.96);
  marks.fillStyle = css(DARK, 0.35);
  marks.fill();
  marks.strokeStyle = css(PALE, 0.35);
  marks.lineWidth = 1.5;
  marks.stroke();
  const tip = {x: at.x + radius * 0.84 * Math.cos(turn), y: at.y + radius * 0.84 * Math.sin(turn)};
  for (const [color, width] of [[DARK, radius * 0.24], [COPPER, radius * 0.17]] as const) {
    marks.beginPath();
    marks.moveTo(at.x, at.y);
    marks.lineTo(tip.x, tip.y);
    marks.strokeStyle = css(color, 0.95);
    marks.lineWidth = width;
    marks.stroke();
  }
  ringOf(marks, at, radius * 0.17);
  marks.fillStyle = css(PALE);
  marks.fill();
}

// A relay's contacts pulled over: its body lights up along its edge.
function drawContact(surface: Surface, part: ScenePart, on: boolean) {
  if (!on) return;
  const {marks} = surface.canvases;
  outline(surface, part, 2);
  marks.strokeStyle = css(COPPER, 0.95);
  marks.lineWidth = 4;
  marks.stroke();
}

// Waves going out from it, plainer the louder.
function drawSound({canvases: {marks}}: Surface, {at, radius}: SceneAction, loud: number, clock: number) {
  const strength = Math.min(1, loud);
  if (strength < 0.01) return;
  const plain = 0.35 + 0.65 * Math.sqrt(strength);
  marks.lineWidth = Math.max(2, radius * 0.07);
  for (let wave = 0; wave < 3; wave++) {
    const out = (clock * 1.1 + wave / 3) % 1;
    marks.strokeStyle = css(PALE, plain * (1 - out) * Math.min(1, out * 6));
    for (const side of [0, Math.PI]) {
      ringOf(marks, at, radius * (0.75 + 1.1 * out), side - 0.75, side + 0.75);
      marks.stroke();
    }
  }
}

// --- What's worked ---

export function drawControls(surface: Surface, scene: SimulationScene, circuit: SimulationCircuit, frame: SimulationFrame, over?: number) {
  for (const place of scene.controls) {
    if (!surface.shows({x: place.at.x, y: place.at.y, w: 0, h: 0}, place.radius + 10)) continue;
    const {min = 0, max = 1, log} = circuit.controls[place.control];
    const value = frame.controls[place.control];
    const lit = place.control === over;
    surface.about(place.at, place.part);
    switch (place.shape) {
      case "button": drawButton(surface, place, value > 0.5, lit); break;
      case "knob": drawKnob(surface, place, log ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min), lit); break;
      case "lever": drawLever(surface, place, value > 0.5, lit); break;
      case "switch": {
        const slide = circuit.parts[place.part].definitionId === "slide-switch";
        if (slide && scene.source !== "schematic" && !surface.view.seen) {
          drawSlide(surface, place, value > 0.5, lit);
        } else if (lit) drawRing(surface, place, 0.8);
        break;
      }
    }
  }
}

function drawRing({canvases: {marks}}: Surface, {at, radius}: SceneControl, strength: number) {
  ringOf(marks, at, radius);
  marks.strokeStyle = css(COPPER, strength);
  marks.lineWidth = 3;
  marks.stroke();
}

function drawButton(surface: Surface, place: SceneControl, down: boolean, lit: boolean) {
  const {marks} = surface.canvases;
  if (down) {
    ringOf(marks, place.at, place.radius * 0.92);
    marks.fillStyle = css(DARK, 0.5);
    marks.fill();
  }
  if (down || lit) drawRing(surface, place, down ? 1 : 0.75);
}

// A dial round it: how far it's turned, from the bottom left round to the bottom right.
const DIAL_FROM = 0.75 * Math.PI, DIAL_SWEEP = 1.5 * Math.PI;

function drawKnob({canvases: {marks}}: Surface, {at, radius}: SceneControl, share: number, lit: boolean) {
  const turn = DIAL_FROM + DIAL_SWEEP * Math.max(0, Math.min(1, share));
  ringOf(marks, at, radius);
  marks.fillStyle = css(DARK, lit ? 0.72 : 0.6);
  marks.fill();
  marks.lineWidth = Math.max(3, radius * 0.16);
  ringOf(marks, at, radius * 0.8, DIAL_FROM, DIAL_FROM + DIAL_SWEEP);
  marks.strokeStyle = css(PALE, 0.25);
  marks.stroke();
  ringOf(marks, at, radius * 0.8, DIAL_FROM, turn);
  marks.strokeStyle = css(COPPER);
  marks.stroke();
  marks.beginPath();
  marks.moveTo(at.x + radius * 0.12 * Math.cos(turn), at.y + radius * 0.12 * Math.sin(turn));
  marks.lineTo(at.x + radius * 0.56 * Math.cos(turn), at.y + radius * 0.56 * Math.sin(turn));
  marks.strokeStyle = css(PALE);
  marks.stroke();
}

// Cover the static slider in the board artwork, leaving its metal case visible.
function drawSlide({canvases: {marks}}: Surface, {at, angle}: SceneControl, on: boolean, lit: boolean) {
  marks.save();
  marks.translate(at.x, at.y);
  marks.rotate(angle);
  marks.fillStyle = css(DARK);
  marks.fillRect(-66, -22, 132, 44);
  marks.translate(on ? 34 : -34, 0);
  marks.fillStyle = css(on || lit ? COPPER : PALE);
  marks.fillRect(-26, -19, 52, 38);
  marks.fillStyle = css(DARK, 0.65);
  for (const x of [-12, 0, 12]) marks.fillRect(x - 2, -13, 4, 26);
  marks.restore();
}

// A DIP switch's slide in its slot.
function drawLever({canvases: {marks}}: Surface, {at, angle, radius}: SceneControl, on: boolean, lit: boolean) {
  const reach = radius * 0.8;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const spot = (along: number) => [at.x + along * cos, at.y + along * sin] as const;
  marks.beginPath();
  marks.moveTo(...spot(-reach));
  marks.lineTo(...spot(reach));
  marks.strokeStyle = css(lit ? COPPER : DARK);
  marks.lineWidth = 24;
  marks.stroke();
  marks.strokeStyle = css(DARK);
  marks.lineWidth = 19;
  marks.stroke();
  marks.beginPath();
  marks.arc(...spot((on ? 1 : -1) * reach * 0.8), 8, 0, TURN);
  marks.fillStyle = css(on ? COPPER : PALE);
  marks.fill();
}

// --- Too much ---

// A box round a part's body, turned with it; in 3D, where it's seen from any side, a ring.
function outline({canvases: {marks: ctx}, view}: Surface, {middle, angle, width, height}: ScenePart, room: number) {
  if (view.seen) return ringOf(ctx, middle, Math.min(width, height) / 2 + room + 6);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [w, h] = [width / 2 + room, height / 2 + room];
  ctx.beginPath();
  for (const [x, y] of [[-w, -h], [w, -h], [w, h], [-w, h]]) ctx.lineTo(middle.x + x * cos - y * sin, middle.y + x * sin + y * cos);
  ctx.closePath();
}

/** Parts getting more than they take: `strain` by part, over 1 for too much. */
export function drawOverloads(surface: Surface, scene: SimulationScene, strain: ArrayLike<number>, clock: number) {
  const {marks, light} = surface.canvases;
  const pulse = 0.5 + 0.5 * Math.sin(clock * 7);
  scene.parts.forEach((part, i) => {
    const {middle, width, height} = part;
    if (!(strain[i] > 1) || !surface.shows({x: middle.x, y: middle.y, w: 0, h: 0}, width + height + 80)) return;
    surface.about(middle, i);
    outline(surface, part, 5);
    marks.strokeStyle = css(RED, 0.55 + 0.45 * pulse);
    marks.lineWidth = 5;
    marks.stroke();
    const reach = Math.max(width, height) * 0.9;
    const heat = light.createRadialGradient(middle.x, middle.y, 0, middle.x, middle.y, reach);
    heat.addColorStop(0, css(RED, 0.3 + 0.3 * pulse));
    heat.addColorStop(1, css(RED, 0));
    light.fillStyle = heat;
    light.fillRect(middle.x - reach, middle.y - reach, 2 * reach, 2 * reach);
    if (strain[i] > 1.5) drawSmoke(marks, middle, Math.min(1, (strain[i] - 1.5) / 1.5), clock + i * 0.37);
  });
}

function drawSmoke(ctx: CanvasRenderingContext2D, {x, y}: Point, thick: number, clock: number) {
  const PUFFS = 7;
  for (let puff = 0; puff < PUFFS; puff++) {
    const up = (clock * 0.45 + puff / PUFFS) % 1;
    const sway = Math.sin(clock * 1.7 + puff * 2.4) * 14 * up;
    ctx.beginPath();
    ctx.arc(x + sway, y - 95 * up, 6 + 22 * up, 0, TURN);
    ctx.fillStyle = `rgba(203, 213, 225, ${(0.34 * (0.5 + 0.5 * thick) * (1 - up) * Math.min(1, up * 8)).toFixed(3)})`;
    ctx.fill();
  }
}
