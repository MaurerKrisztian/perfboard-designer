import {currentIn, quantity, type SimulationCircuit, type SimulationFrame} from "../simulation";
import type {SceneHit} from "./hit";
import type {SceneConductor} from "./scene";

// What there is to read off a running circuit, in words: a wire's voltage and current, a part's, what a
// pin gives. The same beside the pointer, in the panel and on the reading page.

export interface Reading {
  // What it's of: "R1", "OUT".
  title: string;
  // What it is, quieter: "470 Ω resistor".
  about?: string;
  // The one number to see at a glance, and the rest of what there is to say.
  main?: string;
  lines: string[];
}

// Too small to be anything but what's left over in the sums.
const NO_AMPS = 2e-9;
// How far a voltage goes up and down before it's said to, in V.
const SWINGS = 0.06;

/** A voltage in few enough digits to read at a glance: "0 V", "7.76 V", "12.0 V". */
export function shortVolts(volts: number): string {
  const size = Math.abs(volts);
  if (size < 0.0005) return "0 V";
  if (size < 1) return quantity(Math.round(volts * 1000) / 1000, "V");
  return `${volts.toFixed(size < 10 ? 2 : 1)} V`;
}

/** A current, or that there's none. */
export const shortAmps = (amps: number) => Math.abs(amps) < NO_AMPS ? "0 A" : quantity(Math.abs(amps), "A");

/** A figure beside others of its kind: one that's next to nothing among them is 0. */
export const figure = (value: number, unit: string, among = 0) => quantity(Math.abs(value) < 2e-3 * among ? 0 : value, unit).replace("-", "−");

/** How often it goes up and down: "0.52 Hz", "1.04 Hz", "38.5 kHz". */
export const shortHertz = (hertz: number) => hertz >= 0.01 && hertz < 1 ? `${hertz.toFixed(2)} Hz` : quantity(hertz, "Hz");

/** What to call a net: its name, or the pin that says the most of it. */
export function netTitle(circuit: SimulationCircuit, index: number): string {
  const {name, rail, pins} = circuit.nets[index];
  if (name) return name;
  if (rail) return rail.name;
  if (index === circuit.ground) return "0 V";
  const named = pins.map(([part, pin]) => {
    const {ref, kind, pins: all} = circuit.parts[part];
    const {label, mark, pin: number} = all[pin];
    const word = label ?? mark;
    // A chip's own pin says more than a resistor's, and what comes out of it more than what goes in.
    const says = !word ? 0 : /^(OUT|OUTPUT|Q\d*|Y\d*|.*OUT\d?)$/i.test(word) ? 4 : kind === "ic" ? 3 : all.length > 2 ? 2 : 1;
    return {text: word ? `${ref} ${word}` : `${ref} pin ${number}`, says};
  }).sort((a, b) => b.says - a.says);
  return named[0]?.text ?? "Nothing on it";
}

/** What to call a switch's positions: one that joins it to a pin, by what's on that pin. */
export function positionNames({parts, nets, ground}: SimulationCircuit, {part, positions = ["Off", "On"]}: SimulationCircuit["controls"][number]): string[] {
  const names = positions.map(name => {
    const pin = parts[part].pins.find(item => String(item.pin) === name);
    if (!pin) return name;
    const {name: called, rail, pins} = nets[pin.net];
    if (pin.label && pin.label !== name) return pin.label;
    return pins.length < 2 ? "Off" : called ?? rail?.name ?? (pin.net === ground ? "0 V" : `Pin ${name}`);
  });
  return new Set(names).size === names.length ? names : positions;
}

/** A pixel keeps its colour between bursts. The mean on DIN or DOUT says little about
 *  those pulses, and the timing of individual bits isn't a periodic duty cycle. */
function pixelData(circuit: SimulationCircuit, net: number): boolean {
  const {rail, pins} = circuit.nets[net];
  return net !== circuit.ground && !rail && pins.some(([part, pin]) => {
    const {definitionId, pins} = circuit.parts[part];
    return definitionId === "ws2812d-f5" && (pins[pin].mark === "DIN" || pins[pin].mark === "DOUT");
  });
}

export function voltageLabel(circuit: SimulationCircuit, frame: SimulationFrame, net: number): string {
  const active = frame.hertz[net] > 0 || frame.high[net] - frame.low[net] > SWINGS;
  if (active && pixelData(circuit, net)) return "DATA";
  // Six fixed-width characters keep the V in place, even for "  5 mV".
  const text = shortVolts(frame.volts[net]);
  return text === "0 V" ? "0.00 V" : text.padStart(6);
}

/** What a voltage does, in words: where it is, or what it goes between and how often. */
export function voltsRead(frame: SimulationFrame, net: number, data = false): {main: string; lines: string[]} {
  const [volts, low, high, hertz] = [frame.volts[net], frame.low[net], frame.high[net], frame.hertz[net]];
  const swings = high - low > SWINGS && (data || hertz > 0);
  const beat = data ? ["Pixel data"] : hertz > 0 ? [`${shortHertz(hertz)}, up ${Math.round(frame.duty[net] * 100)} % of the time`] : [];
  return swings
    ? {main: `${shortVolts(low)} to ${shortVolts(high)}`, lines: [`${shortVolts(volts)} on average`, ...beat]}
    : {main: shortVolts(volts), lines: beat};
}

export function netReading(circuit: SimulationCircuit, frame: SimulationFrame, net: number): Reading {
  return {title: netTitle(circuit, net), ...voltsRead(frame, net, pixelData(circuit, net))};
}

/** What goes through a stretch of wire, on top of its net's voltage. */
export function wireReading(circuit: SimulationCircuit, frame: SimulationFrame, conductor: SceneConductor): Reading {
  const {title, main, lines} = netReading(circuit, frame, conductor.net);
  const amps = currentIn(conductor, frame.amps);
  return {title, main, lines: [Math.abs(amps) < NO_AMPS ? "no current here" : `${shortAmps(amps)} through it`, ...lines]};
}

/** What a part's pin is at, and what it gives or takes. */
export function pinReading(circuit: SimulationCircuit, frame: SimulationFrame, part: number, pin: number): Reading {
  const {ref, pins, amps, blank} = circuit.parts[part];
  const {label, mark, pin: number, net} = pins[pin];
  const word = label ?? mark;
  const title = `${ref} pin ${number}${word && word !== String(number) ? ` · ${word}` : ""}`;
  if (blank.includes(number)) return {title, lines: ["Nothing sets its voltage"]};
  const {main, lines} = voltsRead(frame, net, pixelData(circuit, net));
  const into = amps.length ? frame.amps[amps[pin]] : 0;
  return {
    title, main,
    lines: [...(Math.abs(into) < NO_AMPS ? [] : [into > 0 ? `takes in ${shortAmps(into)}` : `gives ${shortAmps(into)}`]), ...lines],
  };
}

/** What a part is and does: across it and through it for one with two leads, else what it says itself. */
export function partReading(circuit: SimulationCircuit, frame: SimulationFrame, index: number, status?: string): Reading {
  const part = circuit.parts[index];
  const {ref, name, value, pins, amps} = part;
  const about = value ? `${value} ${name.toLowerCase()}` : name;
  if (!part.simulated) return {title: ref, about, lines: ["Not simulated: left out of the circuit"]};
  const lines = status ? [status] : [];
  const gives = suppliedBy(circuit, frame, index);
  if (gives) return {title: ref, about, main: gives, lines: lines.map(sentence)};
  const lights = circuit.lights.flatMap((light, i) => light.part === index ? [frame.lights[i]] : []);
  if (lights.length === 1) lines.push(brightness(lights[0]));
  if (pins.length === 2 && amps.length === 2) {
    const [a, b] = pins;
    const across = frame.volts[a.net] - frame.volts[b.net], through = frame.amps[amps[0]];
    const power = Math.abs(across * through);
    return {
      title: ref, about, main: `${shortVolts(Math.abs(across))} across`,
      lines: [`${shortAmps(through)} through it${power > 1e-6 && Math.abs(through) >= NO_AMPS ? `, ${quantity(power, "W")}` : ""}`, ...lines],
    };
  }
  const need = circuit.needs.findIndex(item => item.part === index);
  if (need >= 0) {
    const {plus} = circuit.needs[need];
    const at = pins.findIndex(item => item.pin === plus);
    const takes = at >= 0 ? frame.amps[amps[at]] : 0;
    const voltage = shortVolts(frame.supplied[need]);
    if (part.definitionId === "ws2812d-f5") {
      if (takes > NO_AMPS) lines.push(`taking ${shortAmps(takes)}`);
      return {title: ref, about, main: `${voltage} supply (VDD − GND)`, lines: lines.map(sentence)};
    }
    lines.push(`on ${voltage}${takes > NO_AMPS ? `, taking ${shortAmps(takes)}` : ""}`);
  }
  return {title: ref, about, lines: lines.map(sentence)};
}

/** What a part is doing, in a few words: "lit, 10.9 mA", "output high", "5.14 V, 10.9 mA". */
export function partSummary(circuit: SimulationCircuit, frame: SimulationFrame, index: number, status?: string): string {
  const {simulated, pins, amps} = circuit.parts[index];
  if (!simulated) return "left out";
  if (status) return status;
  const gives = suppliedBy(circuit, frame, index);
  if (gives) return gives;
  const two = pins.length === 2 && amps.length === 2;
  const through = two ? shortAmps(frame.amps[amps[0]]) : "";
  const lights = circuit.lights.flatMap((light, i) => light.part === index ? [frame.lights[i]] : []);
  if (lights.length === 1) return [lights[0] > TOO_BRIGHT ? "too bright" : brightness(lights[0]), ...(two && lights[0] > DARK ? [through] : [])].join(", ");
  return two ? `${shortVolts(Math.abs(frame.volts[pins[0].net] - frame.volts[pins[1].net]))}, ${through}` : "";
}

/** The end of a part with two that its current goes in at, for a sign that says something: the side
 *  marked for it, else the one it goes in at now. */
export function inwardPin(circuit: SimulationCircuit, frame: SimulationFrame, index: number): number {
  const {pins, amps} = circuit.parts[index];
  const marked = pins.findIndex(({mark, label}) => /^(\+|A|anode)$/i.test(mark ?? "") || /^(\+|A|anode)$/i.test(label ?? ""));
  return marked >= 0 ? marked : amps.length === 2 && frame.amps[amps[0]] < 0 ? 1 : 0;
}

/** What a battery, or a connector a supply comes in at, gives the circuit: "9.00 V, gives 16.1 mA". */
export function suppliedBy({supplies, supplyAmps}: SimulationCircuit, frame: SimulationFrame, index: number): string | undefined {
  const at = supplies.findIndex(({plus, minus, kind}) => plus.part === index && minus.part === index && kind !== "added" && kind !== "signal");
  if (at < 0) return undefined;
  const {plus, minus, on} = supplies[at];
  if (!on) return "switched off";
  return `${shortVolts(frame.volts[plus.net] - frame.volts[minus.net])}, gives ${shortAmps(frame.amps[supplyAmps[at][0]])}`;
}

const DARK = 0.03;
const TOO_BRIGHT = 1.25;
const brightness = (seen: number) => seen > TOO_BRIGHT ? "brighter than it's made for" : seen > 0.55 ? "lit" : seen > 0.2 ? "dimly lit" : seen > DARK ? "barely lit" : "dark";
/** With a capital to begin with. */
export const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What's at a place on the picture, read off. */
export function readingAt(
  hit: SceneHit, circuit: SimulationCircuit, frame: SimulationFrame, conductors: SceneConductor[], statuses: (string | undefined)[] = [],
): Reading | undefined {
  if (hit.part !== undefined && hit.pin !== undefined) return pinReading(circuit, frame, hit.part, hit.pin);
  if (hit.part !== undefined) return partReading(circuit, frame, hit.part, statuses[hit.part]);
  if (hit.conductor !== undefined) return wireReading(circuit, frame, conductors[hit.conductor]);
  return hit.net === undefined ? undefined : netReading(circuit, frame, hit.net);
}
