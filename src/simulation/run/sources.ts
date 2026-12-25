import type {Circuit, Conductance, Terminal} from "../engine/circuit";
import {Pull} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import type {SimSupply} from "./supplies";

// What feeds the circuit as it runs: a supply, which holds its voltage up to the current it gives, and
// a signal generator, as one on a bench, to see what an amplifier or a filter makes of a signal. Which
// ones there are comes from supplies.ts, and from what a person or an agent put in by hand.

/** A signal: how it goes up and down about its middle. */
export interface SignalWave {
  shape: "sine" | "square" | "triangle";
  hertz: number;
  // How far it goes either way, in V.
  volts: number;
}

/** A supply put in by hand between two pins of parts, by the parts' ids; with a `wave`, a signal
 *  generator, whose middle is at `volts`. */
export interface AddedSupply {
  plus: [string, number];
  minus: [string, number];
  volts: number;
  wave?: SignalWave;
}

type Read = (volts: Float64Array) => number;

/** Something feeding the circuit. */
export interface Feed {
  // The current it gives.
  readonly given: Read;
  set(volts: number, on: boolean): void;
}

// What a generator has inside, as every one on a bench has.
const GENERATOR_OHMS = 50;
// How many steps it takes to follow a sine, a cycle.
const A_CYCLE = 48;

/** Puts a supply in the circuit. */
export function feedFrom(wiring: Circuit, supply: SimSupply, plus: Terminal, minus: Terminal): Feed {
  return supply.wave ? new Generator(wiring, supply, supply.wave, plus, minus) : new Source(wiring, supply, plus, minus);
}

class Source implements Feed {
  private readonly item: Pull;

  constructor(private readonly wiring: Circuit, {volts, ohms, amps, on}: SimSupply, plus: Terminal, minus: Terminal) {
    this.item = wiring.device(new Pull(plus, minus, ohms, amps, volts, on));
  }

  set(volts: number, on: boolean) {
    this.item.volts = volts;
    this.item.on = on;
    this.wiring.jumped = true;
  }

  readonly given: Read = volts => -this.item.current(0, volts);
}

class Generator implements Feed {
  private readonly item: Conductance;
  private middle: number;

  constructor(private readonly wiring: Circuit, {volts, ohms, on}: SimSupply, private readonly wave: SignalWave, plus: Terminal, minus: Terminal) {
    this.middle = volts;
    this.item = wiring.conductance(plus, minus, on ? 1 / ohms : 0, volts);
    this.item.volts = this.at(wiring.time);
    if (wave.shape === "square") {
      this.flipAt(this.half(wiring.time) + 1);
    } else {
      this.item.wave = time => this.at(time);
      wiring.longestStep = Math.min(wiring.longestStep, 1 / wave.hertz / A_CYCLE);
    }
  }

  set(volts: number, on: boolean) {
    this.middle = volts;
    this.item.set(on ? 1 / GENERATOR_OHMS : 0, this.at(this.wiring.time));
  }

  // A square wave jumps at every half of a cycle.
  private flipAt(half: number) {
    this.wiring.at(half / this.wave.hertz / 2, time => {
      this.item.set(this.item.siemens, this.at(time));
      this.flipAt(half + 1);
    });
  }

  // How many halves of a cycle there have been, those that end right now among them.
  private half(time: number): number {
    return Math.floor(time * this.wave.hertz * 2 + 1e-6);
  }

  private at(time: number): number {
    const {shape, hertz, volts} = this.wave;
    const turn = time * hertz % 1;
    if (shape === "sine") return this.middle + volts * Math.sin(2 * Math.PI * turn);
    if (shape === "square") return this.middle + (this.half(time) % 2 ? -volts : volts);
    return this.middle + volts * (turn < 0.25 ? 4 * turn : turn < 0.75 ? 2 - 4 * turn : 4 * turn - 4);
  }

  readonly given: Read = volts => -this.item.current(volts);
}

/** The supplies put in by hand; one whose pins aren't in the circuit is left out. */
export function addedSupplies(parts: SimPart[], added: AddedSupply[] = []): SimSupply[] {
  return added.flatMap(({plus, minus, volts, wave}, i): SimSupply[] => {
    const [a, b] = [plus, minus].map(([id, number]) => {
      const part = parts.findIndex(item => item.id === id);
      const pin = parts[part]?.pins.find(item => item.pin === number);
      return pin && {net: pin.net, part, pin: number, at: pin.at};
    });
    if (!a || !b) return [];
    const base = {id: `added:${i}`, plus: a, minus: b, volts, assumed: false, on: true, why: "put in by hand"};
    return [wave ? {...base, name: `Signal ${i + 1}`, kind: "signal", ohms: GENERATOR_OHMS, amps: 0.4, fair: 0.4, wave}
      : {...base, name: `Supply ${i + 1}`, kind: "added", ohms: 0.05, amps: 4, fair: 2}];
  });
}
