import type {SimulationCircuit, SimulationFrame} from "../simulation";

// The colours a running circuit is drawn in: each net's by its voltage, from cold to hot, and the
// lights' own, mixed as light mixes.

/** Red, green and blue, each from 0 to 255. */
export type Rgb = readonly [number, number, number];

export function rgbOf(color: string): Rgb {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
  return hex ? [parseInt(hex[1], 16), parseInt(hex[2], 16), parseInt(hex[3], 16)] : [255, 255, 255];
}

export const css = ([r, g, b]: Rgb, alpha = 1) => `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Math.round(alpha * 1000) / 1000})`;

export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// --- Voltages ---

/** The voltages the colours run between: the circuit's own, so they mean as much on 3 V as on 24. */
export interface VoltageScale {
  low: number;
  high: number;
}

// Blue at 0 V, by violet and pink to red at the highest; below 0 V to green.
const ABOVE: [number, Rgb][] = [[0, [59, 130, 246]], [0.35, [139, 92, 246]], [0.68, [236, 72, 153]], [1, [255, 91, 46]]];
const BELOW: [number, Rgb][] = [[0, [59, 130, 246]], [0.5, [34, 184, 207]], [1, [52, 211, 120]]];
const SHADES = 48;

function shadesOf(stops: [number, Rgb][]): Rgb[] {
  return Array.from({length: SHADES + 1}, (_, i) => {
    const at = i / SHADES;
    const next = Math.max(1, stops.findIndex(([place]) => place >= at));
    const [[from, a], [to, b]] = [stops[next - 1], stops[next]];
    return mix(a, b, (at - from) / (to - from));
  });
}

const HOT = shadesOf(ABOVE), COLD = shadesOf(BELOW);

/** The scale for a circuit: from its lowest supply (or 0 V) to its highest. */
export function voltageScaleOf(circuit: SimulationCircuit): VoltageScale {
  let low = 0, high = 0;
  const floor = circuit.ground;
  for (const {plus, minus, volts, on} of circuit.supplies) {
    if (!on) continue;
    // A supply with its + on the ground pulls the other way: the lower half of a split supply.
    if (plus.net === floor) low = Math.min(low, -volts);
    else if (minus.net === floor) high = Math.max(high, volts);
    else high = Math.max(high, volts);
  }
  return {low, high: high || (low ? 0 : 5)};
}

// How far past the scale a voltage has to go to count, as a share of it: a few mV below 0 V don't.
const PAST = 0.04;

/** The same scale, reaching as far as the voltages there are: a converter makes more than its supply. */
export function widened(scale: VoltageScale, frame: SimulationFrame): VoltageScale {
  let {low, high} = scale;
  const past = PAST * (high - low);
  for (const volts of frame.volts) {
    if (volts > high + past) high = volts;
    if (volts < low - past) low = volts;
  }
  return low === scale.low && high === scale.high ? scale : {low, high};
}

export function voltageColor(volts: number, {low, high}: VoltageScale): Rgb {
  const [shades, most] = volts >= 0 ? [HOT, high] : [COLD, low];
  const share = most ? Math.min(1, Math.max(0, volts / most)) : 0;
  return shades[Math.round(share * SHADES)] ?? HOT[0];
}
