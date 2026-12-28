import type {Device} from "./devices";

// A circuit as the solver sees it: numbered nodes with elements between them. It knows nothing of
// boards, parts or pins' names: a part's model (src/simulation/models/) builds itself out of these
// elements, and the solver (transient.ts) works out the nodes' voltages as time goes on.
//
// Everything that happens in a circuit is one of these:
// - a conductance: a resistor, a closed contact, or a supply with the resistance it has inside;
// - a capacitor or an inductor, which remember their voltage or current from one moment to the next;
// - a device whose current isn't in proportion to its voltage: a diode, a transistor (devices.ts);
// - a watch, which says when something crosses a level: a timer chip's threshold, a gate's input;
// - a timer, for what happens a while later: a gate's output following its input.
//
// Voltages are in volts, currents in amps, times in seconds. A current is positive going into an
// element at a terminal.

export interface Terminal {
  // The node it's on. Node 0 is the reference every voltage is measured from.
  readonly node: number;
  // Which pin's current it counts towards, or -1 for a terminal inside a part.
  readonly pin: number;
}

/** Something whose changing sign is an event, found in time to within a hair. */
export interface Watch {
  // What's watched, from the nodes' voltages.
  value(volts: Float64Array): number;
  // The side it was last on: above nothing, or not.
  positive: boolean;
  // How near to nothing counts as there, in the value's own unit.
  slack: number;
  changed(positive: boolean, time: number): void;
}

interface Timer {
  time: number;
  run(time: number): void;
}

export class Circuit {
  // How far it has run, in s: the solver moves it on.
  time = 0;
  // Node 0 is the reference.
  nodes = 1;
  pins = 0;
  readonly conductances: Conductance[] = [];
  readonly capacitors: Capacitor[] = [];
  readonly inductors: Inductor[] = [];
  readonly devices: Device[] = [];
  readonly watches: Watch[] = [];
  private timers: Timer[] = [];
  // The longest step any element lets the solver take: a source that varies needs following.
  longestStep = Infinity;
  // A conductance changed, so the linear part of the equations has to be put together again.
  stale = true;
  // Something changed all at once (a contact closed, a chip's output flipped), so voltages may have
  // jumped: the solver works out the moment right after it before going on.
  jumped = true;

  addNode(): number {
    return this.nodes++;
  }

  addPin(): number {
    return this.pins++;
  }

  conductance(a: Terminal, b: Terminal, siemens: number, volts = 0): Conductance {
    const element = new Conductance(this, a, b, siemens, volts);
    this.conductances.push(element);
    return element;
  }

  capacitor(a: Terminal, b: Terminal, farads: number, ohms = 0, volts = 0, care: Care = "close"): Capacitor {
    const element = new Capacitor(a, b, farads, ohms, volts, care);
    this.capacitors.push(element);
    return element;
  }

  inductor(a: Terminal, b: Terminal, henries: number, ohms = 0, amps = 0): Inductor {
    const element = new Inductor(a, b, henries, ohms, amps);
    this.inductors.push(element);
    return element;
  }

  device<T extends Device>(device: T): T {
    this.devices.push(device);
    return device;
  }

  watch(watch: Watch): Watch {
    this.watches.push(watch);
    return watch;
  }

  /** Runs `run` when the simulation gets to `time`. */
  at(time: number, run: (time: number) => void) {
    let i = this.timers.length;
    while (i > 0 && this.timers[i - 1].time > time) i--;
    this.timers.splice(i, 0, {time, run});
  }

  /** Runs `run` that many seconds from now. */
  after(seconds: number, run: (time: number) => void) {
    this.at(this.time + seconds, run);
  }

  /** When the next timer is due. */
  get nextTimer(): number {
    return this.timers.length ? this.timers[0].time : Infinity;
  }

  /** Runs what's due. */
  runTimers() {
    while (this.timers.length && this.timers[0].time <= this.time) (this.timers.shift() as Timer).run(this.time);
  }
}

/** A resistance between two terminals, with a voltage in series: i = (va - vb - volts) x siemens. */
export class Conductance {
  // A voltage that varies: its value at a time.
  wave?: (time: number) => number;

  constructor(
    private readonly circuit: Circuit, readonly a: Terminal, readonly b: Terminal, public siemens: number, public volts: number,
  ) {}

  /** Changes it at once, as a contact closing does. */
  set(siemens: number, volts = this.volts) {
    if (siemens === this.siemens && volts === this.volts) return;
    if (siemens !== this.siemens) this.circuit.stale = true;
    this.siemens = siemens;
    this.volts = volts;
    this.circuit.jumped = true;
  }

  /** Changes it as a knob being turned does: nothing jumps. */
  adjust(siemens: number) {
    if (siemens === this.siemens) return;
    this.siemens = siemens;
    this.circuit.stale = true;
  }

  /** The current going in at `a` and out at `b`. */
  current(volts: Float64Array): number {
    return (volts[this.a.node] - volts[this.b.node] - this.volts) * this.siemens;
  }
}

/** How closely a capacitor is followed: "close", one of the circuit's own; "fair", one inside an
 *  amplifier, whose feedback puts right what it's off by; "minor", a transistor's or a pin's own small
 *  capacitance, there so fast changes take a moment rather than none. */
export type Care = "close" | "fair" | "minor";

/** A capacitor with the resistance it has in series: the voltage on its plates carries on from one
 *  moment to the next. */
export class Capacitor {
  // How fast its voltage is changing, in volts a second.
  slope = 0;
  // While a step is being tried: the voltage it's worked out from, and how fast it changed in each
  // half of it.
  base = 0;
  slope1 = 0;
  slope2 = 0;
  next = 0;

  // `volts` is what its plates are charged to.
  constructor(
    readonly a: Terminal, readonly b: Terminal, public farads: number, readonly ohms: number, public volts: number, readonly care: Care,
  ) {}

  get current(): number {
    return this.farads * this.slope;
  }
}

/** An inductor with its winding's resistance: its current carries on from one moment to the next. */
export class Inductor {
  // How fast its current is changing, in amps a second.
  slope = 0;
  base = 0;
  slope1 = 0;
  slope2 = 0;
  next = 0;

  constructor(readonly a: Terminal, readonly b: Terminal, public henries: number, readonly ohms: number, public amps: number) {}
}
