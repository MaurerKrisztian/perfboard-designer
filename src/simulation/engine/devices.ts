import type {Circuit, Switched, Terminal} from "./circuit";
import type {QuickGroup} from "./quick";
import type {SparseSystem} from "./sparse-system";

// The elements whose current isn't in proportion to their voltage: diodes, transistors, amplifiers,
// and outputs and supplies that can only give so much. The solver finds the voltages by trying some,
// asking each device for its currents there and how they'd change (its slopes), solving as if they
// changed in a straight line, and trying again from the answer, until the answer stays where it is.
//
// A junction's current grows ten times for each 60 mV, so a try too far up gives a current with a
// hundred zeros. So a device may work its currents out at voltages nearer than those it's asked for
// (evaluate() moves them) and say so, and the solver then goes on trying.

// kT/q at 27 °C, the temperature data sheets and SPICE go by.
export const THERMAL_VOLTAGE = 0.025852;
// A leak across every junction: nothing real is without one, and it keeps the equations solvable.
const LEAK = 1e-12;
// How far a device's current may be from what its slopes said it would be, for voltages to be right:
// a share of the current, and this much on top, in A.
const RIGHT = 2e-4;
const RIGHT_AMPS = 1e-9;
// Moved no further than this, its slopes still say all there is to say, in V.
const STILL = 2e-5;
// What's as good a way through as tanh says: tries from any further out than 1.09 of it go from one side
// to the other for ever. So past this it stops in between first.
const ACROSS = 1;

export abstract class Device {
  // The circuit it's in.
  circuit?: Circuit;
  group?: QuickGroup;
  // While it's a set: every device whose current is asked for, to see what a reading is made of.
  static asked?: Set<Device>;

  // The current going in at each terminal, and how it changes with each terminal's voltage, a row a
  // terminal: at the voltages in `at`.
  protected readonly amps: Float64Array;
  protected readonly slopes: Float64Array;
  // Where on its curve it was worked out last, which how far it may move at once goes by.
  protected readonly last = [0, 0];
  private readonly kept = [0, 0];
  private readonly at: Float64Array;
  private readonly said: Float64Array;
  // Whether they're for the voltages in `at` themselves, not for nearer ones, and still hold.
  private worked = false;
  private readonly nodes: Int32Array;
  private slots = new Int32Array(0);

  constructor(readonly terminals: readonly Terminal[]) {
    const count = terminals.length;
    this.amps = new Float64Array(count);
    this.slopes = new Float64Array(count * count);
    this.at = new Float64Array(count);
    this.said = new Float64Array(count);
    this.nodes = Int32Array.from(terminals, item => item.node);
  }

  /** Works out `amps` and `slopes` at the terminals' voltages, or at nearer ones, which it writes
   *  over them. Returns whether it did that. `said`: the currents these voltages were solved with, if they
   *  were. */
  protected abstract evaluate(volts: Float64Array, said?: Float64Array): boolean;

  /** Whether it conducts at all: one switched off adds nothing. */
  protected get active(): boolean {
    return true;
  }

  /** Its last voltages were right: the next ones are looked for from here. */
  keep() {
    [this.kept[0], this.kept[1]] = this.last;
  }

  /** Something of it was changed: what it worked out before no longer holds. */
  changed() {
    this.worked = false;
  }

  /** Changes something of it at once that isn't one of a few ways it goes: what a slider sets. */
  protected alter(change: () => void) {
    const apply = () => {
      change();
      this.changed();
      this.group?.forget();
    };
    if (this.circuit) this.circuit.alter(apply);
    else apply();
  }

  /** Its last voltages came to nothing: back to where it was. */
  back() {
    [this.last[0], this.last[1]] = this.kept;
  }

  /** Asks for its places in the equations. */
  prepare(system: SparseSystem) {
    const {terminals} = this;
    this.slots = Int32Array.from(terminals.flatMap(row => terminals.map(col => system.slot(row.node, col.node))));
  }

  /** Adds it to the equations at these voltages. Returns whether its currents there are what it last
   *  said they'd be: once every device's are, voltages solved from what they said are right. `solved`: these
   *  are, rather than a guess. */
  stamp(volts: Float64Array, values: Float64Array, rhs: Float64Array, solved = false): boolean {
    if (!this.active) return true;
    const {nodes, amps, slopes, at, said} = this;
    const count = nodes.length;
    let still = this.worked;
    for (let col = 0; col < count && still; col++) if (!(Math.abs(volts[nodes[col]] - at[col]) <= STILL)) still = false;
    if (still) {
      this.load(values, rhs);
      return true;
    }
    for (let row = 0; row < count; row++) said[row] = amps[row];
    for (let col = 0; col < count; col++) {
      const now = volts[nodes[col]];
      const by = now - at[col];
      at[col] = now;
      if (by !== 0) for (let row = 0, i = col; row < count; row++, i += count) said[row] += slopes[i] * by;
    }
    let right = !this.evaluate(at, solved ? said : undefined);
    this.worked = right;
    for (let row = 0; row < count; row++) {
      // Written so that something that isn't a number is never right.
      if (!(Math.abs(amps[row] - said[row]) <= RIGHT * Math.abs(amps[row]) + RIGHT_AMPS)) right = false;
    }
    this.load(values, rhs);
    return right;
  }

  // Its currents and slopes, in the equations.
  private load(values: Float64Array, rhs: Float64Array) {
    const {nodes, amps, slopes, at, slots} = this;
    const count = nodes.length;
    for (let row = 0, i = 0; row < count; row++) {
      let current = amps[row];
      for (let col = 0; col < count; col++, i++) {
        const slope = slopes[i];
        if (slope === 0) continue;
        values[slots[i]] += slope;
        current -= slope * at[col];
      }
      rhs[nodes[row]] -= current;
    }
  }

  /** Goes straight to these voltages, which are right: its currents are for them from here on. */
  follow(volts: Float64Array) {
    if (!this.active) return;
    const {at, nodes} = this;
    // One that only goes a stride at a time gets there in a few.
    for (let stride = 0; stride < 30; stride++) {
      for (let i = 0; i < nodes.length; i++) at[i] = volts[nodes[i]];
      if (!this.evaluate(at)) break;
    }
    this.worked = true;
    this.keep();
  }

  /** The current going in at its terminal `index`, as the last solve had it. */
  current(index: number, volts: Float64Array): number {
    Device.asked?.add(this);
    if (!this.active) return 0;
    const {nodes, amps, slopes, at} = this;
    const count = nodes.length;
    let current = amps[index];
    for (let col = 0; col < count; col++) current += slopes[index * count + col] * (volts[nodes[col]] - at[col]);
    return current;
  }
}

/** A device that's one of a few ways at a time, each a number: which way a chip's output pulls. */
export abstract class SwitchedDevice extends Device implements Switched {
  way = 0;
  place = -1;
  asked = false;
  private next = 0;
  private before = 0;

  /** Has it go another way, as soon as its circuit is there. */
  protected go(way: number) {
    if (way === (this.asked ? this.next : this.way)) return;
    this.next = way;
    if (this.circuit) this.circuit.change(this);
    else this.take();
  }

  take() {
    this.asked = false;
    this.before = this.way;
    this.way = this.next;
    this.changed();
  }

  undo() {
    this.way = this.before;
    this.changed();
  }
}

/** One that's on or off. */
export abstract class OnOffDevice extends SwitchedDevice {
  protected constructor(terminals: readonly Terminal[], on: boolean) {
    super(terminals);
    this.turn(on);
  }

  get on(): boolean {
    return this.way === 1;
  }

  turn(on: boolean) {
    this.go(on ? 1 : 0);
  }

  protected get active(): boolean {
    return this.way === 1;
  }
}

// w such that w + ln(w) = x: a junction's current with a resistance in series is one of these, so
// the two need no node between them.
function omega(x: number): number {
  if (x < -36) return Math.exp(x);
  const start = Math.exp(Math.min(x, 1));
  let w = x > 1 ? x - Math.log(x) : start / (1 + start);
  // Each round makes it four times as many digits right.
  for (let i = 0; i < 2; i++) {
    const r = x - w - Math.log(w);
    const t = 1 + w;
    const u = t * (t + (2 / 3) * r);
    w *= 1 + (r / t) * (u - r / 2) / (u - r);
  }
  return w;
}

export interface JunctionSpec {
  // Its current at a voltage across the junction itself, which with `n` says all of its curve.
  volts: number;
  amps: number;
  // How gently its current rises: 1 for an ideal junction, about 2 for most LEDs.
  n: number;
  // The resistance in series with it.
  ohms: number;
}

// One junction with its series resistance: i = Is (exp(vj / nVt) - 1), v = vj + i R.
export class Junction {
  amps = 0;
  siemens = 0;
  // The voltage they're for.
  volts = 0;
  private readonly slope: number;
  private readonly logSaturation: number;
  private readonly saturation: number;
  private readonly critical: number;
  private readonly offset: number;
  // The voltage across the junction itself.
  junction = 0;

  constructor(private readonly ohms: number, spec: Omit<JunctionSpec, "ohms">) {
    this.slope = spec.n * THERMAL_VOLTAGE;
    this.logSaturation = Math.log(spec.amps) - spec.volts / this.slope;
    this.saturation = Math.exp(this.logSaturation);
    // Where it's well into conducting, some 20 to 40 mA.
    this.critical = this.slope * (Math.log(this.slope / Math.SQRT2) - this.logSaturation);
    this.offset = this.logSaturation + Math.log(ohms / this.slope);
  }

  /** Works it out at a voltage, or at one nearer to where its junction was last. Returns whether it was.
   *  `carries`: the current that voltage was solved with. */
  evaluate(volts: number, last: number, carries?: number): boolean {
    const {slope, ohms} = this;
    const w = omega(this.offset + volts / slope);
    let junction = volts - slope * w;
    let limited = false;
    if (junction > this.critical && junction - last > 2 * slope) {
      junction = last >= this.critical ? last + slope * Math.log(1 + (junction - last) / slope) : this.critical;
      limited = true;
    } else if (carries !== undefined && last - junction > slope / 2) {
      // Down its curve each try would only go a little further: it goes to where it carries that much.
      const to = carries > this.saturation ? slope * (Math.log(carries) - this.logSaturation) : 0;
      if (to < junction) {
        junction = to;
        limited = true;
      }
    }
    this.junction = junction;
    const forward = limited ? Math.exp(this.logSaturation + junction / slope) : slope * w / ohms;
    this.volts = limited ? junction + forward * ohms : volts;
    this.siemens = 1 / (ohms + slope / (forward + 1e-300)) + LEAK;
    this.amps = forward - this.saturation + LEAK * this.volts;
    return limited;
  }
}

/** A diode from its anode to its cathode, with a breakdown the other way if it has one. */
export class Diode extends Device {
  private readonly forward: Junction;
  private readonly reverse?: Junction;

  constructor(anode: Terminal, cathode: Terminal, forward: JunctionSpec, breakdown?: JunctionSpec) {
    super([anode, cathode]);
    this.forward = new Junction(forward.ohms, forward);
    if (breakdown) this.reverse = new Junction(breakdown.ohms, breakdown);
  }

  protected evaluate(volts: Float64Array, said?: Float64Array): boolean {
    const across = volts[0] - volts[1];
    let amps: number, siemens: number, at: number, limited: boolean;
    if (this.reverse && across < 0) {
      limited = this.reverse.evaluate(-across, this.last[1], said && -said[0]);
      this.last[0] = 0;
      this.last[1] = this.reverse.junction;
      amps = -this.reverse.amps;
      siemens = this.reverse.siemens;
      at = -this.reverse.volts;
    } else {
      limited = this.forward.evaluate(across, this.last[0], said?.[0]);
      this.last[0] = this.forward.junction;
      this.last[1] = 0;
      amps = this.forward.amps;
      siemens = this.forward.siemens;
      at = this.forward.volts;
    }
    if (limited) volts[0] = volts[1] + at;
    this.amps[0] = amps;
    this.amps[1] = -amps;
    this.slopes[0] = this.slopes[3] = siemens;
    this.slopes[1] = this.slopes[2] = -siemens;
    return limited;
  }
}

/** A way through that can only carry so much: a chip's output pulling to a rail, an open collector,
 *  a supply. i = limit x tanh((va - vb - volts) / (ohms x limit)). */
export class Pull extends OnOffDevice {
  constructor(a: Terminal, b: Terminal, private ohms: number, private limit: number, private volts = 0, on = true) {
    super([a, b], on);
  }

  /** Changes what it carries, and up to what voltage it holds. */
  set({ohms = this.ohms, limit = this.limit, volts = this.volts}: {ohms?: number; limit?: number; volts?: number}) {
    this.alter(() => {
      this.ohms = ohms;
      this.limit = limit;
      this.volts = volts;
    });
  }

  protected evaluate(volts: Float64Array): boolean {
    const {ohms, limit} = this;
    let level = (volts[0] - volts[1] - this.volts) / (ohms * limit);
    // From as much as it can carry one way to as much the other: it stops in between first, and goes
    // on from there either way.
    const limited = Math.abs(level) > ACROSS && level * this.last[0] < 0;
    if (limited) {
      level = 0;
      volts[0] = volts[1] + this.volts;
    }
    this.last[0] = level;
    const t = Math.tanh(level);
    const amps = limit * t;
    // Never quite flat, so a node with nothing else on it still has a voltage.
    const siemens = (1 - t * t) / ohms + 1e-9;
    this.amps[0] = amps;
    this.amps[1] = -amps;
    this.slopes[0] = this.slopes[3] = siemens;
    this.slopes[1] = this.slopes[2] = -siemens;
    return limited;
  }
}

// The ways a chip's output goes that holds itself somewhere between its two rails: this many and on, a way for
// each 255th of the way up. What it's like inside, in ohms.
const HELD = 16, HELD_STEPS = 255, HELD_OHMS = 100;

/** What a chip's output has inside: a way up to its supply and one down to its ground, of which one is
 *  open, or neither. How good a way it is goes by how high the supply is. A microcontroller's has a
 *  resistor either way besides, for when neither is. */
export class Driver extends SwitchedDevice {
  constructor(
    output: Terminal, high: Terminal, low: Terminal, private readonly strength: (supply: number) => {ohms: number; limit: number},
    // How far below its supply it stays when it pulls up, and the resistors it has, in ohms.
    private readonly short = 0, private readonly resistors: {up?: number; down?: number} = {},
  ) {
    super([output, high, low]);
  }

  /** What its strength is said to be has changed. */
  altered() {
    this.alter(() => undefined);
  }

  /** Has it pull up (true) or down, or let go. `held`: only by the resistor it has to that side. */
  drive(level: boolean | undefined, held?: boolean) {
    this.go(this.wayFor(level, held));
  }

  /** Has it hold itself at that share of the way from its low rail to its high one, as a DAC does. */
  hold(share: number) {
    this.go(HELD + Math.round(share * HELD_STEPS));
  }

  /** Which way that is. */
  wayFor(level: boolean | undefined, held?: boolean): number {
    const {up, down} = this.resistors;
    return level !== undefined ? level ? 2 : 1 : held === true && up ? 3 : held === false && down ? 4 : 0;
  }

  protected get active(): boolean {
    return this.way !== 0;
  }

  // The current into its output, and how it changes with the voltage across the open way.
  private through(across: number, supply: number): {amps: number; slope: number} {
    const {ohms, limit} = this.strength(supply);
    const t = Math.tanh(across / (ohms * limit));
    return {amps: limit * t, slope: (1 - t * t) / ohms + 1e-9};
  }

  protected evaluate(volts: Float64Array): boolean {
    const {amps, slopes, short, way, resistors} = this;
    const up = way === 2 || way === 3;
    const rail = up ? 1 : 2;
    if (way >= HELD) {
      const share = (way - HELD) / HELD_STEPS, siemens = 1 / HELD_OHMS, shares = [-1, share, 1 - share];
      const current = siemens * (volts[0] - share * volts[1] - (1 - share) * volts[2]);
      // What it takes in goes to either rail as far as it's that one's.
      for (let row = 0; row < 3; row++) {
        amps[row] = -shares[row] * current;
        for (let col = 0; col < 3; col++) slopes[3 * row + col] = shares[row] * shares[col] * siemens;
      }
      return false;
    }
    if (way > 2) {
      const siemens = 1 / ((up ? resistors.up : resistors.down) ?? Infinity);
      amps.fill(0);
      slopes.fill(0);
      amps[0] = (volts[0] - volts[rail]) * siemens;
      amps[rail] = -amps[0];
      slopes[0] = slopes[3 * rail + rail] = siemens;
      slopes[rail] = slopes[3 * rail] = -siemens;
      return false;
    }
    const target = up ? volts[1] - short : volts[2];
    const supply = volts[1] - volts[2];
    const {ohms, limit} = this.strength(supply);
    let across = volts[0] - target;
    // From as much as it can one way to as much the other: it stops in between first.
    const limited = Math.abs(across) > ACROSS * ohms * limit && across * this.last[0] < 0;
    if (limited) {
      across = 0;
      volts[0] = target;
    }
    this.last[0] = across;
    const {amps: current, slope} = this.through(across, supply);
    const bySupply = (this.through(across, supply + 1e-3).amps - current) / 1e-3;
    amps.fill(0);
    slopes.fill(0);
    amps[0] = current;
    amps[rail] = -current;
    slopes[0] = slope;
    slopes[rail] = -slope;
    slopes[1] += bySupply;
    slopes[2] -= bySupply;
    for (let col = 0; col < 3; col++) slopes[3 * rail + col] = -slopes[col];
    return limited;
  }
}

// How much current a supply that only gives lets out, for how far its output is short of its target:
// none when it isn't short, and no more than its limit. With how that changes with the shortfall.
const SHORTFALL = 0.002;
function given(short: number, ohms: number, limit: number): {amps: number; slope: number} {
  const lack = soft(short / SHORTFALL);
  const t = Math.tanh(SHORTFALL * lack.value / (ohms * limit));
  return {amps: limit * t, slope: (1 - t * t) * lack.slope / ohms};
}

export interface RegulatorSpec {
  // What it holds its output at, above its common pin.
  volts: number;
  // How much more its input needs to have.
  dropout: number;
  ohms: number;
  // The most it gives.
  limit: number;
}

/** What a regulator does between its pins: lets as much current from its input to its output as
 *  holds the output at its voltage above its common pin, as near as the input allows. It never takes
 *  any back. With `volts` out of reach it's an output that stays its dropout below its supply, as a
 *  555's does when it's high. */
export class Regulator extends OnOffDevice {
  private readonly polarity: number;

  constructor(input: Terminal, common: Terminal, output: Terminal, private spec: RegulatorSpec, negative = false, on = true) {
    super([input, common, output], on);
    this.polarity = negative ? -1 : 1;
  }

  /** Changes what it holds its output at. */
  set(spec: Partial<RegulatorSpec>) {
    this.alter(() => { this.spec = {...this.spec, ...spec}; });
  }

  protected evaluate(volts: Float64Array): boolean {
    const {polarity: p, amps, slopes} = this;
    const {volts: wanted, dropout, ohms, limit} = this.spec;
    const reach = soft((wanted - p * (volts[0] - volts[1]) + dropout) / 0.02);
    const target = wanted - 0.02 * reach.value;
    let short = target - p * (volts[2] - volts[1]);
    // From giving all it can to giving nothing, or back: it stops in between first.
    const level = short / (ohms * limit);
    const limited = (level > 1.5 && this.last[0] < 0) || (level < -0.2 && this.last[0] > 1.5);
    if (limited) {
      short = 0.3 * ohms * limit;
      volts[2] = volts[1] + p * (target - short);
    }
    this.last[0] = limited ? 0.3 : level;
    const {amps: through, slope} = given(short, ohms, limit);
    const byInput = slope * reach.slope;
    amps[0] = p * through;
    amps[1] = 0;
    amps[2] = -p * through;
    // The same shortfall for the same rise of all three.
    slopes[0] = byInput;
    slopes[2] = -slope;
    slopes[1] = slope - byInput;
    slopes[3] = slopes[4] = slopes[5] = 0;
    for (let col = 0; col < 3; col++) slopes[6 + col] = -slopes[col];
    return limited;
  }
}

export interface ConverterSpec {
  ohms: number;
  limit: number;
  // The share of the power it takes that it gives.
  efficiency: number;
}

/** Buck, boost or buck-boost operation. */
export type ConverterWay = "down" | "up" | "either";

/** Average switching model. The output follows the soft-start target within the
 *  topology's voltage bounds. Input power includes conversion losses. */
export class Converter extends Device {
  constructor(
    inPlus: Terminal, inMinus: Terminal, outPlus: Terminal, outMinus: Terminal, aim: Terminal, private spec: ConverterSpec, private readonly way: ConverterWay = "down",
  ) {
    super([inPlus, inMinus, outPlus, outMinus, aim]);
  }

  /** Changes what it gives. */
  set(spec: Partial<ConverterSpec>) {
    this.alter(() => { this.spec = {...this.spec, ...spec}; });
  }

  protected evaluate(volts: Float64Array): boolean {
    const {amps, slopes, way} = this;
    const boost = way === "up";
    const {ohms, limit, efficiency} = this.spec;
    const input = volts[0] - volts[1], aim = volts[4];
    // A buck converter's output stays below its input; a boost one's coil and diode let its input
    // through whatever it aims at. One that goes either way has no such bound.
    const room = way === "either" ? {value: 0, slope: 0} : soft((boost ? input - 0.4 - aim : aim - 0.95 * input + 0.5) / 0.05);
    const target = boost ? aim + 0.05 * room.value : aim - 0.05 * room.value;
    const targetByInput = boost ? room.slope : 0.95 * room.slope;
    let short = target - (volts[2] - volts[3]);
    const level = short / (ohms * limit);
    const limited = (level > 1.5 && this.last[0] < 0) || (level < -0.2 && this.last[0] > 1.5);
    if (limited) {
      short = 0.3 * ohms * limit;
      volts[2] = volts[3] + target - short;
    }
    this.last[0] = limited ? 0.3 : level;
    const output = Math.max(0, volts[2] - volts[3]);
    const {amps: out, slope} = given(short, ohms, limit);
    const divisor = efficiency * Math.max(input, 1);
    const taken = output * out / divisor;
    // By the input, the output and the aim.
    const outBy = [slope * targetByInput, -slope, slope * (1 - room.slope)];
    const takenBy = outBy.map(by => output * by / divisor);
    if (input > 1) takenBy[0] -= taken / input;
    if (output > 0) takenBy[1] += out / divisor;
    amps[0] = taken;
    amps[1] = -taken;
    amps[2] = -out;
    amps[3] = out;
    slopes.fill(0);
    ([[0, takenBy, 1], [1, takenBy, -1], [2, outBy, -1], [3, outBy, 1]] as const).forEach(([row, by, sign]) => {
      slopes[5 * row] = sign * by[0];
      slopes[5 * row + 1] = -sign * by[0];
      slopes[5 * row + 2] = sign * by[1];
      slopes[5 * row + 3] = -sign * by[1];
      slopes[5 * row + 4] = sign * by[2];
    });
    return limited;
  }
}

export interface BjtSpec {
  // What a base current is multiplied by, at small currents.
  gain: number;
  // The same with collector and emitter swapped.
  reverseGain?: number;
  // The saturation current, which sets its base-emitter voltage (1e-14: about 0.65 V at 1 mA).
  saturation: number;
  // How flat its collector current is as its voltage rises (the Early voltage).
  early?: number;
  // The collector current its gain has fallen to half at.
  knee?: number;
}

/** A bipolar transistor: collector, base, emitter. */
export class Bjt extends Device {
  private readonly polarity: number;
  private readonly critical: number;

  constructor(collector: Terminal, base: Terminal, emitter: Terminal, private readonly spec: BjtSpec, pnp = false) {
    super([collector, base, emitter]);
    this.polarity = pnp ? -1 : 1;
    this.critical = THERMAL_VOLTAGE * Math.log(THERMAL_VOLTAGE / (Math.SQRT2 * spec.saturation));
  }

  // No further up a junction's curve than its current can take.
  private near(volts: number, last: number): number {
    if (volts <= this.critical || volts - last <= 2 * THERMAL_VOLTAGE) return volts;
    return last >= this.critical ? last + THERMAL_VOLTAGE * Math.log(1 + (volts - last) / THERMAL_VOLTAGE) : this.critical;
  }

  protected evaluate(volts: Float64Array): boolean {
    const {polarity: p, spec, amps, slopes} = this;
    const askedBe = p * (volts[1] - volts[2]);
    const askedBc = p * (volts[1] - volts[0]);
    const be = this.near(askedBe, this.last[0]);
    const bc = this.near(askedBc, this.last[1]);
    this.last[0] = be;
    this.last[1] = bc;
    const limited = be !== askedBe || bc !== askedBc;
    if (limited) {
      volts[2] = volts[1] - p * be;
      volts[0] = volts[1] - p * bc;
    }

    const {saturation, gain, reverseGain = 2, early = 100, knee = Infinity} = spec;
    const expBe = Math.exp(be / THERMAL_VOLTAGE);
    const expBc = Math.exp(bc / THERMAL_VOLTAGE);
    const forward = saturation * (expBe - 1);
    const reverse = saturation * (expBc - 1);
    const slopeBe = saturation * expBe / THERMAL_VOLTAGE;
    const slopeBc = saturation * expBc / THERMAL_VOLTAGE;
    // How the gain changes with voltage and current (Gummel and Poon's base charge).
    const q1 = 1 / Math.max(0.1, 1 - bc / early);
    const root = Math.sqrt(1 + 4 * Math.max(0, forward) / knee);
    const charge = q1 * (1 + root) / 2;
    const through = (forward - reverse) / charge;
    const chargeBe = forward > 0 ? q1 * slopeBe / knee / root : 0;
    const chargeBc = q1 * charge / early;
    const throughBe = (slopeBe - through * chargeBe) / charge;
    const throughBc = (-slopeBc - through * chargeBc) / charge;

    const collector = through - reverse / reverseGain - LEAK * bc;
    const base = forward / gain + reverse / reverseGain + LEAK * (be + bc);
    amps[0] = p * collector;
    amps[1] = p * base;
    amps[2] = -p * (collector + base);
    const cBe = throughBe, cBc = throughBc - slopeBc / reverseGain - LEAK;
    const bBe = slopeBe / gain + LEAK, bBc = slopeBc / reverseGain + LEAK;
    slopes[0] = -cBc;
    slopes[1] = cBe + cBc;
    slopes[2] = -cBe;
    slopes[3] = -bBc;
    slopes[4] = bBe + bBc;
    slopes[5] = -bBe;
    for (let col = 0; col < 3; col++) slopes[6 + col] = -(slopes[col] + slopes[3 + col]);
    return limited;
  }
}

export interface MosfetSpec {
  // The gate voltage it starts to conduct at (below nothing for one that's on until it's turned off).
  threshold: number;
  // Its transconductance factor, in A/V²: fully on, its resistance is 1 / (factor x (gate - threshold)).
  factor: number;
  // How much its current still rises with its voltage once it's saturated, per volt.
  modulation?: number;
}

/** A field-effect transistor's channel: drain, gate, source. */
export class Mosfet extends Device {
  private readonly polarity: number;

  constructor(drain: Terminal, gate: Terminal, source: Terminal, private readonly spec: MosfetSpec, pChannel = false) {
    super([drain, gate, source]);
    this.polarity = pChannel ? -1 : 1;
  }

  protected evaluate(volts: Float64Array): boolean {
    const {polarity: p, spec, amps, slopes} = this;
    // Its source is whichever end is lower: the channel works both ways round.
    const swapped = p * (volts[0] - volts[2]) < 0;
    const drain = swapped ? 2 : 0, source = swapped ? 0 : 2;
    const across = p * (volts[drain] - volts[source]);
    const asked = p * (volts[1] - volts[source]);
    // A gate moved a long way at once is followed in strides.
    const gate = Math.max(this.last[0] - 5, Math.min(this.last[0] + 5, asked));
    const limited = gate !== asked;
    this.last[0] = gate;
    if (limited) volts[1] = volts[source] + p * gate;

    // Over the threshold it's the gate's overdrive; under it, it fades away smoothly.
    const smooth = 2 * THERMAL_VOLTAGE;
    const x = (gate - spec.threshold) / smooth;
    const drive = x > 40 ? x * smooth : smooth * Math.log1p(Math.exp(x));
    const driveSlope = x > 40 ? 1 : 1 / (1 + Math.exp(-x));
    const lambda = spec.modulation ?? 0.01;
    const lift = 1 + lambda * across;
    let channel: number, byDrive: number, byAcross: number;
    if (across < drive) {
      channel = (drive - across / 2) * across;
      byDrive = across;
      byAcross = drive - across;
    } else {
      channel = drive * drive / 2;
      byDrive = drive;
      byAcross = 0;
    }
    const current = spec.factor * channel * lift + LEAK * across;
    const byGate = spec.factor * byDrive * lift * driveSlope;
    const byDrain = spec.factor * (byAcross * lift + channel * lambda) + LEAK;
    amps[1] = 0;
    amps[drain] = p * current;
    amps[source] = -p * current;
    slopes[3 * drain + drain] = byDrain;
    slopes[3 * drain + 1] = byGate;
    slopes[3 * drain + source] = -(byDrain + byGate);
    slopes[3] = slopes[4] = slopes[5] = 0;
    for (let col = 0; col < 3; col++) slopes[3 * source + col] = -slopes[3 * drain + col];
    return limited;
  }
}

/** A voltage made of others: `output` is above `reference` by each input's voltage times its factor,
 *  and `volts` more, behind a resistance. The inputs aren't loaded by it. */
export class Follower extends Device {
  constructor(output: Terminal, reference: Terminal, private readonly ohms: number, inputs: [Terminal, number][], public volts = 0) {
    super([output, reference, ...inputs.map(([terminal]) => terminal)]);
    const count = inputs.length + 2;
    [1, -1, ...inputs.map(([, factor]) => -factor)].forEach((factor, col) => {
      this.slopes[col] = factor / ohms;
      this.slopes[count + col] = -factor / ohms;
    });
  }

  protected evaluate(volts: Float64Array): boolean {
    let current = -this.volts / this.ohms;
    for (let col = 0; col < volts.length; col++) current += this.slopes[col] * volts[col];
    this.amps[0] = current;
    this.amps[1] = -current;
    return false;
  }
}

export interface AmplifierSpec {
  // Its gain times bandwidth, in Hz, and how fast its output can move, in V/s.
  bandwidth: number;
  slewRate: number;
  // Its gain at a standstill.
  gain: number;
  // How near its output gets to its positive and negative supply, in V.
  fromPositive: number;
  fromNegative: number;
  // Its output's resistance, and the most it gives and takes, in A.
  ohms: number;
  sourceLimit: number;
  sinkLimit: number;
}

// The capacitor inside an amplifier that makes it slower the more it amplifies.
export const AMPLIFIER_FARADS = 100e-12;

/** An operational amplifier: its two inputs, the node inside it its gain works on (which has
 *  AMPLIFIER_FARADS to the reference), its output, its supplies and the reference. What its output
 *  gives comes out of its supply pins, as in a real one. */
export class Amplifier extends Device {
  private readonly stageLimit: number;
  private readonly stageSlope: number;
  private readonly leak: number;

  constructor(
    plus: Terminal, minus: Terminal, inside: Terminal, output: Terminal, positive: Terminal, negative: Terminal, reference: Terminal,
    private readonly spec: AmplifierSpec,
  ) {
    super([plus, minus, inside, output, positive, negative, reference]);
    this.stageLimit = spec.slewRate * AMPLIFIER_FARADS;
    this.stageSlope = 2 * Math.PI * spec.bandwidth * AMPLIFIER_FARADS;
    this.leak = this.stageSlope / spec.gain;
  }

  protected evaluate(volts: Float64Array): boolean {
    const {spec, amps, slopes, stageLimit, stageSlope} = this;
    amps.fill(0);
    slopes.fill(0);
    let limited = false;

    // The first stage: a current into the node inside, as large as the inputs are apart, up to what
    // makes it slew.
    let level = (volts[0] - volts[1]) * stageSlope / stageLimit;
    if (Math.abs(level) > 2 && level * this.last[0] < 0) {
      level = 0;
      volts[0] = volts[1];
      limited = true;
    }
    this.last[0] = level;
    const t = Math.tanh(level);
    const drive = stageLimit * t;
    const driveSlope = stageSlope * (1 - t * t);
    const inside = volts[2];
    // What holds it within reach of the supplies; with too little between them, at one point there.
    const top = volts[4] - spec.fromPositive, bottom = volts[5] + spec.fromNegative;
    const powered = top > bottom;
    const share5 = spec.fromPositive / (spec.fromPositive + spec.fromNegative);
    const point = volts[4] * (1 - share5) + volts[5] * share5;
    const softness = 0.01;
    const firmness = 100 * stageLimit;
    const over = soft((inside - (powered ? top : point)) / softness);
    const under = soft(((powered ? bottom : point) - inside) / softness);
    const hold = firmness * softness * (over.value - under.value);
    const holdSlope = firmness * (over.slope + under.slope);
    const insideAmps = -drive + hold + this.leak * inside;
    const insideSlope = holdSlope + this.leak;
    const topSlope = -firmness * over.slope, bottomSlope = -firmness * under.slope;
    amps[2] = insideAmps;
    amps[6] = -insideAmps;
    slopes[7 * 2 + 0] = -driveSlope;
    slopes[7 * 2 + 1] = driveSlope;
    slopes[7 * 2 + 2] = insideSlope;
    slopes[7 * 2 + 4] = powered ? topSlope : (topSlope + bottomSlope) * (1 - share5);
    slopes[7 * 2 + 5] = powered ? bottomSlope : (topSlope + bottomSlope) * share5;
    for (let col = 0; col < 7; col++) slopes[7 * 6 + col] = -slopes[7 * 2 + col];

    // The output: the node inside through a resistance, up to what it can give or take.
    let push = (inside - volts[3]) / spec.ohms;
    const limit = push > 0 ? spec.sourceLimit : spec.sinkLimit;
    if (Math.abs(push) > 1.5 * limit && push * this.last[1] < 0) {
      push = 0;
      volts[3] = inside;
      limited = true;
    }
    this.last[1] = push;
    const u = Math.tanh(push / limit);
    const given = limit * u;
    const givenSlope = (1 - u * u) / spec.ohms + 1e-9;
    // Given, it's from the positive supply; taken, it's to the negative one.
    const share = 0.5 * (1 + Math.tanh(given / 1e-4));
    const shareSlope = given * 0.5 * (1 - Math.tanh(given / 1e-4) ** 2) / 1e-4;
    const fromPositive = given * share, fromPositiveSlope = givenSlope * (share + shareSlope);
    const toNegative = given * (1 - share), toNegativeSlope = givenSlope * (1 - share - shareSlope);
    amps[3] = -given;
    amps[4] = fromPositive;
    amps[5] = toNegative;
    slopes[7 * 3 + 2] = -givenSlope;
    slopes[7 * 3 + 3] = givenSlope;
    slopes[7 * 4 + 2] = fromPositiveSlope;
    slopes[7 * 4 + 3] = -fromPositiveSlope;
    slopes[7 * 5 + 2] = toNegativeSlope;
    slopes[7 * 5 + 3] = -toNegativeSlope;
    return limited;
  }
}

// Nothing below 0, and x - 1/2 above 1, with a curve between them: a limit that takes hold softly, and
// not at all before it's reached.
function soft(x: number): {value: number; slope: number} {
  return x <= 0 ? NOTHING : x >= 1 ? {value: x - 0.5, slope: 1} : {value: x * x / 2, slope: x};
}
const NOTHING = {value: 0, slope: 0};
