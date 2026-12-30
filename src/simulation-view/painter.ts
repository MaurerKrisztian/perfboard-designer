import type {Point} from "../board-render";
import type {SimulationCircuit, SimulationFrame} from "../simulation";
import {type Rgb, rgbOf, type VoltageScale, voltageScaleOf, widened} from "./colors";
import {LabelSheet, netPlaces, putSupplies} from "./draw-labels";
import {drawLamps} from "./draw-lamps";
import {dotSpacing, type DotStyle, drawDots, drawPins, drawVoltages} from "./draw-metal";
import {drawActions, drawControls, drawOverloads, Motion} from "./draw-parts";
import {drawScreens} from "./draw-screens";
import {Flow} from "./flow";
import type {SimulationScene} from "./scene";
import {solidFrame, solidOf} from "./solid";
import {type PictureView, type SimulationCanvases, Surface} from "./surface";

// Draws a running circuit over its picture, a frame at a time. Whoever runs it owns the canvases, says
// where the picture is under them and how long it's been, and gets nothing back: no page, no clock and
// no editor in here.

/** What to show. */
export interface SimulationLook {
  voltages: boolean;
  currents: boolean;
  // Each net's voltage in figures.
  values: boolean;
  // The picture is on white paper, where light can't be added.
  paper?: boolean;
  // It's the board from below, where no part shows.
  below?: boolean;
}

/** What to point out. */
export interface SimulationFocus {
  net?: number;
  control?: number;
  // What the scope is on, each in its trace's colour.
  probes?: {net: number; name: string; color: string}[];
}

// How much of the picture's light is taken away, so that what's lit stands out: more of a breadboard's,
// which is white.
const dimmed = (scene: SimulationScene) => `rgba(5, 10, 9, ${scene.source === "breadboard" ? 0.42 : scene.source === "board" ? 0.36 : 0.2})`;
const DOTS: Record<"board" | "schematic" | "paper", DotStyle> = {
  board: {color: [255, 233, 158], edge: [20, 14, 4], size: 4},
  schematic: {color: [255, 233, 158], edge: [11, 20, 17], size: 2.7},
  paper: {color: [180, 83, 9], edge: [255, 255, 255], size: 2.7},
};

export class SimulationPainter {
  private readonly flow: Flow;
  private readonly motion: Motion;
  private readonly colors: Rgb[];
  // Of each part's pins, −1 for one with nothing on it.
  private readonly nets: number[][];
  private readonly places: Point[][];
  private readonly scale: VoltageScale;
  private readonly strain: Float64Array;

  /** `before`: the one it takes over from, once a circuit has changed, whose dots go on where they were. */
  constructor(readonly scene: SimulationScene, readonly circuit: SimulationCircuit, before?: SimulationPainter) {
    this.flow = new Flow(scene);
    this.motion = new Motion(circuit);
    if (before) {
      this.flow.continueFrom(before.flow);
      this.motion.clock = before.motion.clock;
    }
    this.colors = circuit.lights.map(({color}) => rgbOf(color));
    this.nets = circuit.parts.map(({pins, blank}) => pins.map(({pin, net}) => blank.includes(pin) ? -1 : net));
    this.places = netPlaces(scene, circuit);
    this.scale = voltageScaleOf(circuit);
    this.strain = new Float64Array(circuit.parts.length);
  }

  /** The voltages its colours run between, for a key to them. */
  scaleOf(frame: SimulationFrame): VoltageScale {
    return widened(this.scale, frame);
  }

  /** Moves on what moves. `seconds`: how long since the last time, on the screen's clock; 0 while it's paused. */
  step(frame: SimulationFrame, seconds: number) {
    this.flow.step(frame.amps, seconds, dotSpacing(this.scene));
    this.motion.step(frame, seconds);
  }

  /** Draws it all over a flat picture of it. */
  paint(canvases: SimulationCanvases, view: PictureView, frame: SimulationFrame, look: SimulationLook, focus: SimulationFocus = {}) {
    const {scene, flow} = this;
    const surface = new Surface(canvases, view);
    surface.clear();
    if (!look.paper) {
      canvases.marks.fillStyle = dimmed(scene);
      canvases.marks.fillRect(0, 0, canvases.width, canvases.height);
    }
    surface.inPicture();
    const scale = this.scaleOf(frame);
    if (look.voltages) {
      drawVoltages(surface, scene, frame, scale, focus.net);
      drawPins(surface, scene, this.nets, frame, scale);
    }
    if (look.currents) drawDots(surface, scene, flow, DOTS[look.paper ? "paper" : scene.source === "schematic" ? "schematic" : "board"]);
    if (!look.below) {
      drawScreens(surface, scene.screens, this.circuit.screens, frame.screens, frame.lights);
      drawLamps(surface, scene.lamps, this.colors, frame.lights, !!look.paper);
      this.drawParts(surface, frame, focus);
    }
    this.write(surface, frame, look, focus);
  }

  /** Draws what's laid over a picture of it in 3D, which shows the metal and the lamps itself (`solid`). */
  paintOver(canvases: SimulationCanvases, seen: NonNullable<PictureView["seen"]>, frame: SimulationFrame, look: SimulationLook, focus: SimulationFocus = {}) {
    const surface = new Surface(canvases, {scale: 1, x: 0, y: 0, seen});
    surface.clear();
    if (!look.below) this.drawParts(surface, frame, focus);
    this.write(surface, frame, look, focus);
  }

  /** What a picture of it in 3D is made from, and how that stands. */
  solid() {
    return solidOf(this.scene, this.circuit, this.nets);
  }

  solidFrame(frame: SimulationFrame, {voltages, currents}: SimulationLook, {net}: SimulationFocus = {}) {
    const state = solidFrame(this.scene, this.circuit, this.nets, this.flow, this.colors, frame, this.scaleOf(frame), {voltages, currents, ...(net === undefined ? {} : {lit: net})});
    return {...state, turned: this.motion.turned};
  }

  // What its parts do, over them.
  private drawParts(surface: Surface, frame: SimulationFrame, focus: SimulationFocus) {
    const {scene, circuit, motion} = this;
    drawActions(surface, scene, circuit, frame, motion);
    drawControls(surface, scene, circuit, frame, focus.control);
    drawOverloads(surface, scene, this.strains(frame), motion.clock);
  }

  // The words on it, over everything else.
  private write(surface: Surface, frame: SimulationFrame, look: SimulationLook, focus: SimulationFocus) {
    const {scene, circuit} = this;
    const sheet = new LabelSheet(surface);
    for (const {net, name, color} of focus.probes ?? []) if (this.places[net]) sheet.put({text: name, color: rgbOf(color), solid: true}, this.places[net], true);
    putSupplies(sheet, scene, circuit);
    if (look.values) sheet.putVoltages(this.places, circuit, frame, this.scaleOf(frame));
  }

  // The most used of each part's limits.
  private strains({strain}: SimulationFrame): Float64Array {
    this.strain.fill(0);
    this.circuit.limits.forEach(({part, supply}, i) => {
      const where = part ?? (supply === undefined ? undefined : this.circuit.supplies[supply].plus.part);
      if (where !== undefined) this.strain[where] = Math.max(this.strain[where], strain[i]);
    });
    return this.strain;
  }
}
