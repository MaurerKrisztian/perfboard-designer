import type {Device} from "./devices";
import type {QuickGroup, QuickGroups} from "./quick";

// A circuit as the solver sees it: numbered nodes with elements between them. It knows nothing of
// boards, parts or pins' names: a part's model (src/simulation/models/) builds itself out of these
// elements, and the solver (transient.ts) works out the nodes' voltages as time goes on.
//
// Everything that happens in a circuit is one of these:
// - a conductance: a resistor, a closed contact, or a supply with the resistance it has inside;
// - a capacitor or an inductor, which remember their voltage or current from one moment to the next;
// - a device whose current isn't in proportion to its voltage: a diode, a transistor (devices.ts);
// - a watch, which says when something crosses a level: a timer chip's threshold, a gate's input;
// - a timer, for what happens a while later: a gate's output following its input;
// - a processor, which runs a program and changes the circuit as that says.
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
  // The program that set it off.
  by?: Processor;
  run(time: number): void;
}

/** Something that goes from one way to another at once, and is one of a few ways: a chip's output, a
 *  contact. Told to change, it asks its circuit to (`Circuit.change()`), which has it `take()` its new
 *  way when it's time. */
export interface Switched {
  // Which way it is: a small number of its own for each.
  readonly way: number;
  /** Takes on the way it was last told to. */
  take(): void;
  /** Goes back to the way it was before that. */
  undo(): void;
  // The part of the circuit it's in that's worked out by itself while programs run, its place there,
  // and whether it's asked to change (quick.ts).
  group?: QuickGroup;
  place: number;
  asked: boolean;
}

/** Something that runs a program, in time with the circuit. */
export interface Processor {
  // How far it has got, in s.
  readonly time: number;
  // Whether it runs at all: not without a supply, or held in reset.
  readonly running: boolean;
  /** Runs on to `time`, or only until it changes something of the circuit. */
  run(time: number): void;
  /** Asked right then whether that has been answered already, and it may go on. */
  answered?: () => boolean;
}

export class Circuit {
  // How far it has run, in s: the solver moves it on.
  time = 0;
  // What a clock on the wall said as that began, in seconds since 1970 as read off it: for the parts that
  // keep the time.
  began = 0;
  // Node 0 is the reference.
  nodes = 1;
  pins = 0;
  readonly conductances: Conductance[] = [];
  readonly capacitors: Capacitor[] = [];
  readonly inductors: Inductor[] = [];
  readonly devices: Device[] = [];
  readonly watches: Watch[] = [];
  readonly processors: Processor[] = [];
  private timers: Timer[] = [];
  // A conductance changed, so the linear part of the equations has to be put together again.
  stale = true;
  // Something changed all at once (a contact closed, a chip's output flipped), so voltages may have
  // jumped: the solver works out the moment right after it before going on.
  jumped = true;
  // Programs are running on ahead of the voltages worked out so far (quick.ts), and the timers with them:
  // what changes meanwhile is kept for when they've stopped.
  ahead = false;
  readonly changes: Switched[] = [];
  readonly alterations: (() => void)[] = [];
  // A contact between two parts of the circuit opened or closed, or a supply came on: what's a supply
  // to what may not be as it was.
  rewired = true;
  // The program that what happens now comes of, however many parts are in between: none if it would have
  // happened without any.
  by?: Processor;
  // What's worked out by itself while programs run, in a circuit with any.
  quick?: QuickGroups;
  // A node's voltage at a time programs have got to: the solver knows.
  look?: (node: number, time: number) => number;
  // Has a program told of something (`hear`) once it has got there: with more than one, they aren't all
  // equally far.
  tells?: (program: Processor, hear: () => void) => void;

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
    device.circuit = this;
    this.devices.push(device);
    return device;
  }

  processor<T extends Processor>(processor: T): T {
    this.processors.push(processor);
    return processor;
  }

  /** Something was told to go another way: it does, now or as soon as programs that run ahead have
   *  stopped for it. */
  change(item: Switched) {
    if (this.ahead) {
      if (!item.asked) this.changes.push(item);
      item.asked = true;
      return;
    }
    this.make(item);
    this.jumped = true;
  }

  private make(item: Switched) {
    const from = item.way;
    item.take();
    item.group?.turned(item, from);
  }

  /** Makes the changes that were kept until now. */
  makeChanges() {
    const {changes, alterations} = this;
    if (!changes.length && !alterations.length) return;
    for (const item of changes.splice(0)) this.make(item);
    for (const apply of alterations.splice(0)) apply();
    this.jumped = true;
  }

  /** The same for something that isn't one of a few ways: what `apply` changes. */
  alter(apply: () => void) {
    if (this.ahead) {
      this.alterations.push(apply);
      return;
    }
    apply();
    this.jumped = true;
  }

  watch(watch: Watch): Watch {
    this.watches.push(watch);
    return watch;
  }

  /** Runs `run` when the simulation gets to `time`. */
  at(time: number, run: (time: number) => void) {
    const {timers, by} = this;
    let i = timers.length;
    while (i > 0 && timers[i - 1].time > time) i--;
    timers.splice(i, 0, {time, by, run});
  }

  /** Runs `run` that many seconds from now. */
  after(seconds: number, run: (time: number) => void) {
    this.at(this.time + seconds, run);
  }

  /** When the next timer is due. */
  get nextTimer(): number {
    return this.timers.length ? this.timers[0].time : Infinity;
  }

  /** Runs what's due: each at its own time, though it may be a program's instruction later by now. What it
   *  sets off is as long after it as it should be. */
  runTimers() {
    const {time, timers} = this;
    while (timers.length && timers[0].time <= time) {
      const timer = timers.shift() as Timer;
      this.time = timer.time;
      this.by = timer.by;
      timer.run(timer.time);
    }
    this.time = time;
  }

  /** A node's voltage, for a program that has got to `time`. */
  voltsAt(node: number, time: number): number {
    return this.look?.(node, time) ?? 0;
  }
}

// The ways something has been, each told from the others by what it's like then: a number for each,
// the same one again for the same way. Most are only ever a few, which are quicker looked through than up.
const FEW = 6;
export class Ways {
  private readonly first: number[] = [];
  private readonly rest = new Map<string, number>();

  of(a: number, b: number): number {
    const {first, rest} = this;
    for (let i = 0; i < first.length; i += 2) if (first[i] === a && first[i + 1] === b) return i >> 1;
    if (first.length < 2 * FEW) return (first.push(a, b) >> 1) - 1;
    const name = `${a} ${b}`;
    let way = rest.get(name);
    if (way === undefined) rest.set(name, way = FEW + rest.size);
    return way;
  }
}

interface Setting {
  siemens: number;
  volts: number;
}

/** A resistance between two terminals, with a voltage in series: i = (va - vb - volts) x siemens. */
export class Conductance implements Switched {
  // A voltage that varies: its value at a time, and the longest step that still follows it now, in s.
  wave?: (time: number) => number;
  follows = Infinity;
  group?: QuickGroup;
  place = -1;
  asked = false;
  // What it's to be, and what it was before it was that.
  private next: Setting;
  private before: Setting;
  private ways?: Ways;

  constructor(
    private readonly circuit: Circuit, readonly a: Terminal, readonly b: Terminal, public siemens: number, public volts: number,
  ) {
    this.next = this.before = {siemens, volts};
  }

  /** Changes it at once, as a contact closing does. */
  set(siemens: number, volts?: number) {
    const was = this.asked ? this.next : this;
    if (siemens === was.siemens && (volts === undefined || volts === was.volts)) return;
    this.next = {siemens, volts: volts ?? was.volts};
    this.circuit.change(this);
  }

  /** Changes it as a knob being turned does: nothing jumps. */
  adjust(siemens: number) {
    if (siemens === this.siemens) return;
    this.siemens = siemens;
    this.circuit.stale = true;
    this.group?.forget();
  }

  get way(): number {
    return (this.ways ??= new Ways()).of(this.siemens, this.volts);
  }

  take() {
    this.asked = false;
    this.before = {siemens: this.siemens, volts: this.volts};
    this.put(this.next);
  }

  undo() {
    this.put(this.before);
  }

  private put({siemens, volts}: Setting) {
    if (siemens !== this.siemens) {
      this.circuit.stale = true;
      if (!this.group) this.circuit.rewired = true;
    }
    this.siemens = siemens;
    this.volts = volts;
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
  // The most it has carried lately: what's a lot for it.
  peak = 0;

  constructor(readonly a: Terminal, readonly b: Terminal, public henries: number, readonly ohms: number, public amps: number) {}
}
