import type {Terminal, Watch} from "../engine/circuit";
import {Diode, Driver, type JunctionSpec} from "../engine/devices";
import type {PartBuilder, SimSupplied} from "./part-builder";

// Digital chips, as seen from their pins. Each input is high or low by its voltage against the chip's
// own supply; each output is pulled to that supply or to ground through what its family has inside,
// a little after what makes it change. So a CD4000 chip can't light an LED well from 5 V, a signal
// from a 3.3 V part may not be high enough for a 9 V one, and a chip without its supply does nothing.
// What a chip does in between, its gates, its counting, is said in a line or two (logic-chips.ts).
//
// A chip starts from nothing when its supply comes on. When only the circuit round it was changed, it
// goes on from where it was: a counter keeps its count.

export interface LogicFamily {
  // The supply it's made for, in V.
  least: number;
  most: number;
  // How much of its supply an input goes high at and goes low at.
  rises: number;
  falls: number;
  // What an output has inside, and the most it gives, by the supply.
  ohms: (supply: number) => number;
  limit: (supply: number) => number;
  // An output pulled up not all the way, by this much.
  short?: number;
  // How long an output takes to follow, in s.
  delay: number;
  // The most an output should give, in A.
  outputAmps: number;
  // What it runs on, in A.
  idleAmps: number;
  // Its inputs feed a little out, so one left open is high, and nothing to speak of.
  floatsHigh?: boolean;
  // Its inputs take more than its own supply.
  tolerant?: boolean;
  // It's on a board that sees to its inputs, so one left open isn't worth a word.
  mounted?: boolean;
}

export const HC: LogicFamily = {least: 2, most: 6, rises: 0.5, falls: 0.48, ohms: () => 40, limit: () => 0.06, delay: 20e-9, outputAmps: 0.025, idleAmps: 20e-6};
// 74HCT and 74LS chips read what a 5 V circuit calls high from 1.5 V up.
export const HCT: LogicFamily = {...HC, least: 4.5, most: 5.5, rises: 0.29, falls: 0.27};
export const LS: LogicFamily = {...HCT, ohms: () => 60, limit: () => 0.03, short: 1.2, delay: 15e-9, outputAmps: 0.016, idleAmps: 4e-3, floatsHigh: true};
// Made for 3.3 V and less, and what a 5 V circuit gives does its inputs no harm.
export const LVC: LogicFamily = {...HC, least: 1.65, most: 5.5, ohms: () => 25, limit: () => 0.09, delay: 5e-9, tolerant: true};
export const CD4000: LogicFamily = {
  least: 3, most: 15, rises: 0.5, falls: 0.48, ohms: supply => 2000 / Math.max(3, supply), limit: supply => 0.15e-3 * Math.max(1, supply) ** 2,
  delay: 100e-9, outputAmps: 0.02, idleAmps: 20e-6,
};

/** The same family with the wide gap between high and low of a Schmitt trigger's inputs. */
export const schmitt = (family: LogicFamily): LogicFamily => ({...family, rises: family.rises * 1.12, falls: family.falls * 0.72});

/** The family a chip's name says: "74HC00", "74LS00", "CD4017", "HEF4093". */
export function familyOf(name: string): LogicFamily {
  if (/74(A?HCT|ACT)/i.test(name)) return HCT;
  if (/74(LS|S|ALS|F)?\d/i.test(name)) return LS;
  if (/74(LVC|LCX)/i.test(name)) return LVC;
  if (/74/.test(name)) return HC;
  return CD4000;
}

export interface LogicInput {
  readonly high: boolean;
  readonly watch: Watch;
}

export interface LogicOutput {
  /** High, low, or neither: let go of. */
  drive(level: boolean | undefined): void;
  /** The same at once: it's what it would have come to by now. */
  put(level: boolean | undefined): void;
  /** What its `strength` says is another now. */
  altered(): void;
  readonly driver: Driver;
}

/** How long the circuit round a chip takes to come to where it starts from, in s: the little
 *  capacitance its wires have starts empty. What a chip's inputs do until then says nothing. */
export const SETTLING = 20e-6;

// The two diodes an input has, to its supply and from its ground, with the resistance beside them:
// they're there against static, and what holds an oscillator's capacitor from pushing it further.
const CLAMP: JunctionSpec = {volts: 0.6, amps: 1e-3, n: 1, ohms: 100};

interface ChipMemory {
  // Whether it had its supply, and which of its inputs were high.
  on: boolean;
  highs: Record<number, boolean>;
}

export class LogicChip {
  powered: boolean;
  /** Whether it has enough of a supply, and how much. */
  readonly supply: SimSupplied;
  // It was running when the circuit was changed, and holds everything as it was until that has settled.
  private holding: boolean;
  // Until when a change at an input is only it finding its level.
  private quiet = 0;
  // What its levels go by, and the pin its supply comes in at, if it's only one.
  private readonly vcc: Terminal;
  private readonly gnd: Terminal;
  private readonly vccPin?: number;
  private readonly memory: ChipMemory;
  private readonly outputs: {show(): void}[] = [];
  private work: () => void = () => undefined;
  private started: (() => void)[] = [];
  private forget: (() => void)[] = [];

  /** `vcc` and `gnd`: the numbers of its supply's pins, or where that comes in on a module's board. `runs`:
   *  what its chip runs from, if a regulator on its board makes that of its supply. */
  constructor(
    readonly b: PartBuilder, vcc: number | Terminal, gnd: number | Terminal, readonly family: LogicFamily, {idleAmps = family.idleAmps, runs}: {idleAmps?: number; runs?: Terminal} = {},
  ) {
    const plus = typeof vcc === "number" ? b.pin(vcc) : vcc;
    this.gnd = typeof gnd === "number" ? b.pin(gnd) : gnd;
    this.vcc = runs ?? plus;
    if (typeof vcc === "number") this.vccPin = vcc;
    if (idleAmps) b.resistor(plus, this.gnd, 5 / idleAmps);
    this.memory = b.remember<ChipMemory>({on: false, highs: {}});
    this.powered = this.holding = this.memory.on;
    this.supply = b.supply(plus, this.gnd, family, on => {
      if (!this.holding) this.power(on);
    });
    if (!this.holding) return;
    b.circuit.after(SETTLING, () => {
      this.holding = false;
      this.power(this.supply.powered);
    });
  }

  private power(on: boolean) {
    const {b, memory} = this;
    if (on && !memory.on) {
      this.quiet = b.circuit.time + SETTLING;
      for (const forget of this.forget) forget();
      for (const started of this.started) started();
    }
    this.powered = memory.on = on;
    if (on) this.work();
    for (const output of this.outputs) output.show();
  }

  /** What its outputs follow from its inputs and what it remembers: run whenever one changes. Said
   *  last, once it has them all. */
  works(work: () => void) {
    this.work = work;
    if (!this.powered) return;
    work();
    for (const output of this.outputs) output.show();
  }

  /** Whether a change at an input is one it goes by. */
  get hears(): boolean {
    return this.powered && !this.holding && this.b.circuit.time >= this.quiet;
  }

  /** It was told something other than at an input: its outputs follow. */
  follow() {
    this.work();
  }

  /** What it remembers as long as it has its supply, as a plain object to change in place: `initial`
   *  each time that comes on. */
  remember<T extends object>(initial: T): T {
    const memory = this.memory as ChipMemory & T;
    const fresh = JSON.stringify(initial);
    const kept = memory.on ? {...memory} : {};
    const forget = () => { Object.assign(memory, JSON.parse(fresh)); };
    this.forget.push(forget);
    forget();
    return Object.assign(memory, kept);
  }

  /** What it remembers without a supply too, as a memory chip does. */
  keep<T extends object>(initial: T): T {
    const memory = this.memory as ChipMemory & T;
    return Object.assign(memory, {...JSON.parse(JSON.stringify(initial)) as T, ...memory});
  }

  /** How far its supply is above this many volts, for a watch. */
  above(least: number): (volts: Float64Array) => number {
    const {vcc, gnd} = this;
    return volts => volts[vcc.node] - volts[gnd.node] - least;
  }

  /** What goes by whether it has its supply, besides its outputs: run each time that comes on or goes. */
  shows(show: () => void) {
    this.outputs.push({show});
  }

  /** What else happens as its supply comes on. */
  starts(started: () => void) {
    this.started.push(started);
  }

  /** How far a terminal is above its ground, now. */
  voltsOn({node}: Terminal): number {
    const {b: {circuit}, gnd} = this;
    return circuit.voltsAt(node, circuit.time) - circuit.voltsAt(gnd.node, circuit.time);
  }

  /** Its pin that only listens: spoken of when nothing is joined to it, unless it's high by itself. */
  listens(pin: number): Terminal {
    return this.family.floatsHigh || this.family.mounted ? this.b.pin(pin) : this.b.input(pin);
  }

  /** An input. `edge` is told when it goes high (true) or low, before the chip's outputs follow. */
  input(pin: number, edge?: (high: boolean) => void, family = this.family): LogicInput {
    const {b, vcc, gnd, memory} = this;
    const terminal = this.listens(pin);
    b.stray(terminal, gnd, 5e-12);
    if (b.used(pin)) {
      b.device(new Diode(this.gnd, terminal, CLAMP));
      if (family.floatsHigh) b.source(vcc, terminal, 0.9, 11e3);
      // A chip whose supply isn't joined to anything would run from its inputs: some do.
      else if (!family.tolerant && (this.vccPin === undefined || b.used(this.vccPin))) b.device(new Diode(terminal, vcc, CLAMP));
    }
    const state = {high: memory.on && memory.highs[pin] === true};
    const {rises, falls} = family;
    const watch = b.circuit.watch({
      value: volts => volts[terminal.node] - volts[gnd.node] - (volts[vcc.node] - volts[gnd.node]) * (state.high ? falls : rises),
      positive: state.high, slack: 1e-3,
      changed: high => {
        state.high = memory.highs[pin] = high;
        if (!this.powered || this.holding) return;
        if (b.circuit.time >= this.quiet) edge?.(high);
        this.work();
      },
    });
    if (!family.tolerant) b.limit("input", 1, volts => this.powered ? volts[terminal.node] - volts[vcc.node] : 0, {over: 0.01, where: `pin ${pin}`});
    return Object.assign(state, {watch});
  }

  inputs(...pins: number[]): LogicInput[] {
    return pins.map(pin => this.input(pin));
  }

  /** An output. `opens`: it only pulls down, as an open collector does. `ohms` and `amps` are its own
   *  strength, for one that isn't like the rest of its family, and `strength` one that's set as it runs. */
  output(pin: number, {delay = this.family.delay, opens = false, ohms, amps, strength: own, short = this.family.short ?? 0}: {
    delay?: number; opens?: boolean; ohms?: number; amps?: number; strength?: () => {ohms: number; limit: number}; short?: number;
  } = {}): LogicOutput {
    const {b, vcc, gnd, family} = this;
    const terminal = b.pin(pin);
    const strength = own ?? (ohms === undefined ? (supply: number) => ({ohms: family.ohms(supply), limit: family.limit(supply)}) : () => ({ohms, limit: (amps ?? 0.02) * 2}));
    const driver = b.device(new Driver(terminal, vcc, gnd, strength, short));
    // No two are quite as quick: two gates that each hold the other would never settle if they were.
    const after = delay * (1 + 0.1 * b.spread());
    let level: boolean | undefined;
    let change = 0;
    const show = () => driver.drive(!this.powered || (opens && level) ? undefined : level);
    this.outputs.push({show});
    b.limit("current", amps ?? family.outputAmps, volts => Math.abs(driver.current(0, volts)), {over: 0.1, where: `pin ${pin}`});
    return {
      drive(next) {
        if (next === level) return;
        level = next;
        const now = ++change;
        // One that changes back before it got there never shows it.
        b.circuit.after(after, () => {
          if (now === change) show();
        });
      },
      put(next) {
        level = next;
        change++;
        show();
      },
      altered: () => driver.altered(),
      driver,
    };
  }

  outputsOn(...pins: number[]): LogicOutput[] {
    return pins.map(pin => this.output(pin));
  }
}

/** Several inputs as a number, the first the smallest bit. */
export const numberOf = (bits: LogicInput[]) => bits.reduce((sum, bit, i) => sum + (bit.high ? 2 ** i : 0), 0);

/** Drives several outputs as a number's bits, the first the smallest. */
export const driveNumber = (outputs: LogicOutput[], value: number) => outputs.forEach((output, i) => output.drive(Math.floor(value / 2 ** i) % 2 === 1));
