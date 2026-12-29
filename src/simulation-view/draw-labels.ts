import type {Point} from "../board-render";
import type {SimulationCircuit, SimulationFrame} from "../simulation";
import {quantity} from "../simulation";
import {css, type Rgb, type VoltageScale, voltageColor} from "./colors";
import {voltageLabel} from "./readings";
import {pointAlong, type SimulationScene} from "./scene";
import type {Surface} from "./surface";

// Words on the picture: each net's voltage written on it, where the supplies come in, and which nets
// the scope is on. They keep their size on the screen however far it's zoomed, and keep off each other.

const FONT = "600 11px Barlow, system-ui, sans-serif";
const VOLTAGE_FONT = "600 11px ui-monospace, monospace";
const HEIGHT = 17;
const INK: Rgb = [8, 14, 12];
const PALE: Rgb = [241, 245, 249];

/** What to write on the picture, and where on it. */
export interface PictureLabel {
  text: string;
  at: Point;
  color: Rgb;
  // Filled with its colour, not only edged with it.
  solid?: boolean;
  // A fixed width keeps a changing number from moving neighbouring labels.
  width?: number;
}

/** Where each net's voltage is written: on the middle of its longest wire that shows, else on a pin. */
export function netPlaces(scene: SimulationScene, circuit: SimulationCircuit): Point[][] {
  const places: Point[][] = circuit.nets.map(() => []);
  const wires = scene.conductors.filter(({kind}) => kind === "wire" || kind === "solder").sort((a, b) => b.length - a.length);
  for (const wire of wires) {
    if (places[wire.net].length < 4) places[wire.net].push(pointAlong(wire, wire.length / 2), pointAlong(wire, wire.length / 4));
  }
  circuit.nets.forEach((net, i) => {
    for (const [part, pin] of net.pins) if (places[i].length < 8) places[i].push(scene.parts[part].pins[pin]);
  });
  return places;
}

/** Puts labels where they fit: at the first of its places that's free. */
export class LabelSheet {
  private readonly taken: {x: number; y: number; w: number}[] = [];

  constructor(private readonly surface: Surface) {
    surface.onScreen();
    const {marks} = surface.canvases;
    marks.font = FONT;
    marks.textBaseline = "middle";
    marks.textAlign = "center";
  }

  putVoltages(places: Point[][], circuit: SimulationCircuit, frame: SimulationFrame, scale: VoltageScale) {
    const {marks} = this.surface.canvases;
    marks.font = VOLTAGE_FONT;
    circuit.nets.forEach((net, i) => {
      // A pin on its own says nothing of the circuit.
      if (net.pins.length < 2) return;
      this.put({text: voltageLabel(circuit, frame, i), color: voltageColor(frame.volts[i], scale), width: 50}, places[i]);
    });
    marks.font = FONT;
  }

  put(label: Omit<PictureLabel, "at">, places: Point[], always = false): boolean {
    const {marks} = this.surface.canvases;
    const w = label.width ?? marks.measureText(label.text).width + 12;
    let first: Point | undefined;
    for (const place of places) {
      const at = this.surface.toScreen(place);
      first ??= at;
      if (this.free(at, w)) {
        this.draw(label, at, w);
        return true;
      }
    }
    if (always && first) this.draw(label, first, w);
    return always;
  }

  private free({x, y}: Point, w: number): boolean {
    return this.taken.every(other => Math.abs(other.x - x) > (other.w + w) / 2 + 2 || Math.abs(other.y - y) > HEIGHT + 2);
  }

  private draw({text, color, solid}: Omit<PictureLabel, "at">, {x, y}: Point, w: number) {
    this.taken.push({x, y, w});
    const {marks} = this.surface.canvases;
    marks.beginPath();
    marks.roundRect(x - w / 2, y - HEIGHT / 2, w, HEIGHT, HEIGHT / 2);
    marks.fillStyle = solid ? css(color) : css(INK, 0.88);
    marks.fill();
    marks.strokeStyle = solid ? css(INK, 0.7) : css(color);
    marks.lineWidth = 1.4;
    marks.stroke();
    marks.fillStyle = css(solid ? INK : PALE);
    marks.fillText(text, x, y + 0.5, w - 8);
  }
}

export function putSupplies(sheet: LabelSheet, scene: SimulationScene, circuit: SimulationCircuit) {
  for (const {plus, minus, volts, on, kind} of circuit.supplies) {
    const above = (point: Point) => [{x: point.x, y: point.y - 0.6 * scene.pitch}, {x: point.x, y: point.y + 0.6 * scene.pitch}, point];
    const text = kind === "signal" ? "~" : on ? `+${quantity(volts, "V")}` : "off";
    sheet.put({text, color: on ? [255, 120, 92] : [148, 163, 184], solid: true}, above(scene.place(plus.at)), true);
    sheet.put({text: circuit.ground === minus.net ? "0 V" : "−", color: [118, 169, 250], solid: true}, above(scene.place(minus.at)), true);
  }
}
