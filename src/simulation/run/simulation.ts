import type {ProjectFile} from "../../project-file/project-file";
import {Circuit, type Conductance, type Terminal} from "../engine/circuit";
import {Transient} from "../engine/transient";
import {modelFor} from "../models";
import {type BuiltPart, PartBuilder, type PartMemory, type SimAction, type SimControl, type SimLight, type SimLimit} from "../models/part-builder";
import {type SimNet, simulationNetlist, type SimPart, type SimulationSource} from "../netlist/netlist";
import {type AddedSupply, addedSupplies, type Feed, feedFrom} from "./sources";
import {type CircuitPower, findPower, type SimSupply} from "./supplies";

// A circuit running: a project's board, breadboard or schematic, its supplies found, every part built
// from its model, and the solver taking it on through time. What doesn't change as it runs is its
// `circuit` (nets, parts, what can be worked and what can go wrong); what does comes as frames, each
// what everything did since the one before: averages, so a frame of a sixtieth of a second says what
// an eye would see of something a thousand times faster.
//
// Nothing here knows of a screen, a clock or an agent: the editor's Simulate mode, the reading page
// and the MCP server all run this.

/** What a person or an agent set, apart from the project: plain facts, to keep or send as they are. */
export interface SimulationSettings {
  // By the supply's id.
  supplies?: Record<string, {volts?: number; on?: boolean}>;
  // More supplies and signals, each between two pins of parts.
  added?: AddedSupply[];
  // By the part's id, then its control's.
  controls?: Record<string, Record<string, number>>;
  // Other values to try, by the part's id, the project's own staying as they are.
  values?: Record<string, string>;
}

/** What's the same all the time a circuit runs. Lists are in the order the frames' numbers are. */
export interface SimulationCircuit {
  source: SimulationSource;
  nets: SimNet[];
  parts: (SimPart & {
    // Its pins' places in a frame's `amps`.
    amps: number[];
    // False for one there's no model of: it's left out, its pins joined to nothing.
    simulated: boolean;
    assumptions: string[];
    // What its controls are for, where it does nothing until they're set: one of the assumptions.
    byHand?: string;
  })[];
  // The net everything is measured from.
  ground?: number;
  supplies: SimSupply[];
  // Where each supply's current comes in and goes out: places in a frame's `amps`.
  supplyAmps: [number, number][];
  // How many currents a frame has.
  ampsCount: number;
  controls: (SimControl & {part: number})[];
  lights: (SimLight & {part: number})[];
  actions: (SimAction & {part: number})[];
  // Of a part, or of a supply.
  limits: (SimLimit & {part?: number; supply?: number})[];
  // Chips' supplies: the least each works with and the most it takes, the pins it comes in at, whether
  // a supply gets to the one and whether the other is joined to the circuit's 0 V.
  needs: {part: number; least: number; most: number; plus?: number; minus?: number; fed: boolean; grounded: boolean}[];
  // Pins that only listen, with nothing on them to listen to.
  floating: {part: number; pin: number}[];
}

/** What everything did over a moment. */
export interface SimulationFrame {
  // When it ended, and how long it was, in s.
  time: number;
  seconds: number;
  // Each net's voltage above the ground net: on average, the least and the most.
  volts: Float64Array;
  low: Float64Array;
  high: Float64Array;
  // How many times a second each net goes up and down, nothing for one that doesn't, and the share of
  // the time it's up.
  hertz: Float64Array;
  duty: Float64Array;
  // The current into the parts at their pins, on average, in A.
  amps: Float64Array;
  // Each light, from 0 to 1 at what it's made for, and more for more, as an eye sees it.
  lights: Float64Array;
  // A turn a second, an angle, a contact on; for a sound, how loud it is, from 0 to 1.
  actions: Float64Array;
  // The pitch of each sound, in Hz, nothing for one that can't be heard.
  pitches: Float64Array;
  // How much of each limit is used: over 1 is too much. Heat and currents by what they add up to.
  strain: Float64Array;
  // The voltage across each chip's supply pins, and whether it's enough.
  supplied: Float64Array;
  powered: boolean[];
  controls: Float64Array;
}

/** What a circuit remembers, to carry on in one a little different: its capacitors' charge, its
 *  counters' counts, how far it had run. By part. */
export interface SimulationMemory {
  time: number;
  parts: Record<string, PartMemory>;
  strain: Record<string, number>;
}

/** What's recorded as it runs: a net's voltage above another (the ground net if none is given), or
 *  the current into a pin of a part. */
export type Probe = {net: number; from?: number} | {part: number; pin: number};

// How bright a light looks beside what it's made for: an eye sees a tenth of the light as about a
// third of it.
export const seenBrightness = (share: number) => share <= 0 ? 0 : share ** 0.45;

// The lowest pitch that's heard as one, in Hz.
const HEARD_FROM = 20;
// How many of its waves a sound misses before it's another one that starts.
const SILENCE = 4;
// Less than this and it's a pin's own capacitance settling after an edge: nothing to read or show.
const BRIEF = 1e-8;

export class Simulation {
  readonly circuit: SimulationCircuit;
  private readonly wiring = new Circuit();
  private readonly solver: Transient;
  private readonly nodes: number[];
  private readonly built: BuiltPart[] = [];
  private readonly sources: Feed[] = [];
  private readonly meter: Meter;
  private readonly recorders: Recorder[] = [];
  private readonly controlValues: Float64Array;

  constructor(project: ProjectFile, source: SimulationSource, settings: SimulationSettings = {}, before?: SimulationMemory) {
    const {wiring} = this;
    const {nets, parts, loose} = simulationNetlist(project, source);
    for (const part of parts) {
      const value = settings.values?.[part.id];
      if (value !== undefined) part.value = value;
    }
    const power = findPower({source, nets, parts, loose}, addedSupplies(parts, settings.added));
    const supplies = power.supplies.map(supply => {
      const {volts = supply.volts, on = supply.on} = settings.supplies?.[supply.id] ?? {};
      return {...supply, volts, on, assumed: supply.assumed && volts === supply.volts};
    });
    const ground = power.ground ?? supplies[0]?.minus.net;
    this.nodes = nets.map((_, i) => i === ground ? 0 : wiring.addNode());
    if (before) wiring.time = before.time;

    this.circuit = {
      source, nets, parts: parts.map(part => ({...part, amps: [], simulated: false, assumptions: []})),
      ...(ground !== undefined ? {ground} : {}), supplies, supplyAmps: [], ampsCount: 0, controls: [], lights: [], actions: [], limits: [], needs: [], floating: [],
    };
    const strain: number[] = [];
    const limitReads: Read[] = [];
    this.circuit.parts.forEach((part, index) => {
      const joined = new Set(part.pins.filter(pin => nets[pin.net].pins.length > 1).map(pin => pin.pin));
      const builder = new PartBuilder(part, wiring, part.pins.map(pin => this.nodes[pin.net]), joined, settings.controls?.[part.id], before?.parts[part.id]);
      const model = modelFor(part);
      model?.build(builder);
      const {built} = builder;
      // One nothing is wired to has no supply to miss, nor inputs left open.
      if (!joined.size) built.supplies.length = built.inputs.length = 0;
      this.built.push(built);
      part.amps = built.pins;
      // A connector or a battery has nothing to work out, and nothing is missing without it.
      part.simulated = !!model || part.pins.length === 0;
      part.assumptions = built.assumptions;
      part.byHand = built.byHand;
      for (const {spec} of built.controls) this.circuit.controls.push({...spec, part: index});
      for (const {spec} of built.lights) this.circuit.lights.push({...spec, part: index});
      for (const {spec} of built.actions) this.circuit.actions.push({...spec, part: index});
      built.limits.forEach(({spec, read}, i) => {
        this.circuit.limits.push({...spec, part: index});
        strain.push(before?.strain[`${part.id}:${i}`] ?? 0);
        limitReads.push(read);
      });
      const takes = model?.power?.(part).takes ?? [];
      built.supplies.forEach(({least, most}, i) => this.circuit.needs.push({part: index, least, most, ...supplyPins(power, ground, part, takes[i] ?? takes[0])}));
      for (const number of built.inputs) {
        const pin = part.pins.find(item => item.pin === number);
        if (pin && !joined.has(number)) this.circuit.floating.push({part: index, pin: number});
      }
    });

    supplies.forEach((supply, index) => {
      const plus = this.terminalOf(supply.plus), minus = this.terminalOf(supply.minus);
      const item = feedFrom(wiring, supply, plus, minus);
      this.sources.push(item);
      this.circuit.supplyAmps.push([plus.pin, minus.pin]);
      this.circuit.limits.push({kind: "current", most: supply.fair, over: 1, supply: index});
      strain.push(before?.strain[supply.id] ?? 0);
      limitReads.push(item.given);
    });
    this.circuit.ampsCount = wiring.pins;
    this.controlValues = Float64Array.from(this.circuit.controls, control => control.value);
    this.solver = new Transient(wiring);
    this.meter = new Meter(this.circuit, wiring, this.nodes, this.built, limitReads, strain, before?.time ?? 0);
    this.solver.onStep = seconds => {
      this.meter.add(this.solver.volts, seconds);
      if (seconds >= BRIEF) for (const recorder of this.recorders) recorder.add(this.solver.volts, wiring.time);
    };
    this.solver.onJump = () => {
      this.meter.restart(this.solver.volts);
      for (const recorder of this.recorders) recorder.add(this.solver.volts, wiring.time);
    };
    // Its voltages are there to read before it has run at all.
    this.solver.catchUp();
  }

  // The supply's end: through its pin's own metal if it's on one, so that pin's current is counted.
  private terminalOf(end: SimSupply["plus"]): Terminal {
    return {node: this.nodes[end.net], pin: this.wiring.addPin()};
  }

  /** How far it has run, in s. */
  get time(): number {
    return this.wiring.time;
  }

  /** How hard it's been to work out: steps taken, equations solved, and moments it had to guess. */
  get effort(): {steps: number; solves: number; troubles: number} {
    const {steps, solves, troubles} = this.solver;
    return {steps, solves, troubles};
  }

  /** Runs on for that many seconds of the circuit's time, or until `enough` says to stop, which it's
   *  asked after each step. Returns whether it got there. */
  advance(seconds: number, enough?: () => boolean): boolean {
    return this.solver.advance(this.time + seconds, enough);
  }

  /** What everything did since the last frame. */
  frame(): SimulationFrame {
    return this.meter.take(this.solver.volts, this.time, this.controlValues);
  }

  /** What each part is doing now, in a word or two; nothing for one with nothing to say. */
  statuses(): (string | undefined)[] {
    return this.built.map(({status}) => status?.(this.solver.volts));
  }

  /** A net's voltage above the ground net, now. */
  voltsAt(net: number): number {
    return this.solver.volts[this.nodes[net]];
  }

  // --- Working it ---

  /** Works a control: its place in `circuit.controls`. */
  setControl(index: number, value: number) {
    const {part, id} = this.circuit.controls[index];
    const control = this.built[part].controls.find(({spec}) => spec.id === id);
    if (!control || this.controlValues[index] === value) return;
    this.controlValues[index] = value;
    control.set(value);
  }

  /** Changes a supply: its place in `circuit.supplies`. */
  setSupply(index: number, {volts, on}: {volts?: number; on?: boolean}) {
    const supply = this.circuit.supplies[index];
    if (volts !== undefined) supply.volts = volts;
    if (on !== undefined) supply.on = on;
    this.sources[index].set(supply.volts, supply.on);
  }

  // --- Recording ---

  /** Records something as it runs: [time, value] after each step. */
  record(probe: Probe): Recorder {
    const read: Read = "net" in probe ? this.voltage(probe.net, probe.from) : this.current(probe.part, probe.pin);
    const recorder = new Recorder(read);
    recorder.add(this.solver.volts, this.time);
    this.recorders.push(recorder);
    return recorder;
  }

  stopRecording(recorder: Recorder) {
    const at = this.recorders.indexOf(recorder);
    if (at >= 0) this.recorders.splice(at, 1);
  }

  private voltage(net: number, from?: number): Read {
    const a = this.nodes[net], b = from === undefined ? 0 : this.nodes[from];
    return volts => volts[a] - volts[b];
  }

  private current(part: number, pin: number): Read {
    const {pins, amps} = this.circuit.parts[part];
    const at = amps[pins.findIndex(item => item.pin === pin)];
    const {circuit, sources} = this;
    const parts = currentsInto(this.wiring, at);
    // On a supply's pin it's what the supply gives there.
    const own = circuit.supplies.flatMap(({plus, minus}, i) => [
      ...(plus.part === part && plus.pin === pin ? [sources[i].given] : []), ...(minus.part === part && minus.pin === pin ? [(volts: Float64Array) => -sources[i].given(volts)] : []),
    ]);
    return volts => {
      let sum = 0;
      for (const read of parts) sum += read(volts);
      for (const read of own) sum -= read(volts);
      return sum;
    };
  }

  // --- Carrying on ---

  /** What it remembers, for a circuit a little different to carry on from. */
  memory(): SimulationMemory {
    const parts: Record<string, PartMemory> = {};
    const strain: Record<string, number> = {};
    this.built.forEach(({part, capacitors, inductors, memory}) => {
      parts[part.id] = {
        capacitors: capacitors.map(item => item.volts), inductors: inductors.map(item => item.amps),
        memory: memory === undefined ? undefined : JSON.parse(JSON.stringify(memory)),
      };
    });
    const counts = new Map<number, number>();
    this.circuit.limits.forEach(({part, supply}, i) => {
      if (supply !== undefined) strain[this.circuit.supplies[supply].id] = this.meter.strain[i];
      if (part === undefined) return;
      const count = counts.get(part) ?? 0;
      counts.set(part, count + 1);
      strain[`${this.circuit.parts[part].id}:${count}`] = this.meter.strain[i];
    });
    return {time: this.time, parts, strain};
  }

  /** Every control's value, as settings to start another from. */
  controlSettings(): Record<string, Record<string, number>> {
    const settings: Record<string, Record<string, number>> = {};
    this.circuit.controls.forEach(({part, id}, i) => { (settings[this.circuit.parts[part].id] ??= {})[id] = this.controlValues[i]; });
    return settings;
  }
}

type Read = (volts: Float64Array) => number;

// How a chip's supply pins are joined to the circuit's supplies.
function supplyPins(power: CircuitPower, ground: number | undefined, part: SimPart, takes?: {plus: number; minus: number}) {
  if (!takes) return {fed: true, grounded: true};
  const netOf = (number: number) => part.pins.find(pin => pin.pin === number)?.net;
  const plus = netOf(takes.plus), minus = netOf(takes.minus);
  return {
    plus: takes.plus, minus: takes.minus, fed: plus !== undefined && power.fed.has(plus),
    grounded: minus !== undefined && (minus === ground || power.fed.has(minus)),
  };
}

/** Something recorded as the circuit runs. */
export class Recorder {
  private times: number[] = [];
  private values: number[] = [];

  constructor(private readonly read: Read) {}

  add(volts: Float64Array, time: number) {
    this.times.push(time);
    this.values.push(this.read(volts));
  }

  /** What was recorded since it was last taken. */
  take(): {times: number[]; values: number[]} {
    const {times, values} = this;
    this.times = [];
    this.values = [];
    return {times, values};
  }
}

// --- What a frame is made of ---

// The currents into a pin, one for each element that ends on it.
function currentsInto(wiring: Circuit, pin: number): Read[] {
  const reads: Read[] = [];
  for (const item of wiring.conductances) {
    if (item.a.pin === pin) reads.push(volts => item.current(volts));
    if (item.b.pin === pin) reads.push(volts => -item.current(volts));
  }
  for (const item of wiring.capacitors) {
    if (item.care === "minor") continue;
    if (item.a.pin === pin) reads.push(() => item.current);
    if (item.b.pin === pin) reads.push(() => -item.current);
  }
  for (const item of wiring.inductors) {
    if (item.a.pin === pin) reads.push(() => item.amps);
    if (item.b.pin === pin) reads.push(() => -item.amps);
  }
  for (const device of wiring.devices) {
    device.terminals.forEach((terminal, k) => {
      if (terminal.pin === pin) reads.push(volts => device.current(k, volts));
    });
  }
  return reads;
}

// Adds up, step by step, what everything does between one frame and the next.
class Meter {
  // How much of each limit is used, carried on from frame to frame.
  readonly strain: Float64Array;
  private readonly netSum: Float64Array;
  private readonly low: Float64Array;
  private readonly high: Float64Array;
  private readonly amps: Float64Array;
  private readonly before: Float64Array;
  private readonly now: Float64Array;
  private readonly lightSum: Float64Array;
  private readonly peak: Float64Array;
  private readonly sounds: Sound[];
  private readonly rhythms: Rhythm[];
  private readonly lightReads: Read[];
  private readonly wires: Conductance[];
  private seconds = 0;
  private started: number;

  constructor(
    private readonly circuit: SimulationCircuit, private readonly wiring: Circuit, private readonly nodes: number[],
    private readonly built: BuiltPart[], private readonly limitReads: Read[], strain: number[], time: number,
  ) {
    const {nets, lights, limits, ampsCount} = circuit;
    this.strain = Float64Array.from(strain);
    this.netSum = new Float64Array(nets.length);
    this.low = new Float64Array(nets.length).fill(Infinity);
    this.high = new Float64Array(nets.length).fill(-Infinity);
    this.amps = new Float64Array(ampsCount);
    this.before = new Float64Array(ampsCount);
    this.now = new Float64Array(ampsCount);
    this.lightSum = new Float64Array(lights.length);
    this.peak = new Float64Array(limits.length);
    this.lightReads = built.flatMap(part => part.lights.map(light => light.amps));
    this.sounds = built.flatMap(part => part.actions.filter(({spec}) => spec.kind === "sound").map(({read, spec}) => new Sound(read, spec.full ?? 1, spec.tone)));
    this.rhythms = nets.map(() => new Rhythm());
    this.wires = wiring.conductances.filter(item => item.a.pin >= 0 || item.b.pin >= 0);
    this.started = time;
  }

  // What goes into each pin right now, into `now`; a stray capacitance's is left out.
  private measure(volts: Float64Array) {
    const {now, wiring, wires} = this;
    now.fill(0);
    const put = (pin: number, amps: number) => {
      if (pin >= 0) now[pin] += amps;
    };
    for (const item of wires) {
      const amps = item.current(volts);
      put(item.a.pin, amps);
      put(item.b.pin, -amps);
    }
    for (const item of wiring.capacitors) {
      if (item.care === "minor") continue;
      put(item.a.pin, item.current);
      put(item.b.pin, -item.current);
    }
    for (const item of wiring.inductors) {
      put(item.a.pin, item.amps);
      put(item.b.pin, -item.amps);
    }
    for (const device of wiring.devices) {
      const {terminals} = device;
      for (let k = 0; k < terminals.length; k++) if (terminals[k].pin >= 0) now[terminals[k].pin] += device.current(k, volts);
    }
  }

  // After a step: everything went on from where it was to where it is, more or less in a line.
  add(volts: Float64Array, seconds: number) {
    const {nodes, netSum, low, high, amps, before, now, lightSum, strain, peak, limitReads} = this;
    this.seconds += seconds;
    const brief = seconds < BRIEF;
    for (let i = 0; i < nodes.length; i++) {
      const value = volts[nodes[i]];
      netSum[i] += value * seconds;
      if (brief) continue;
      if (value < low[i]) low[i] = value;
      if (value > high[i]) high[i] = value;
      this.rhythms[i].add(value, this.wiring.time);
    }
    this.measure(volts);
    const half = seconds / 2;
    for (let i = 0; i < now.length; i++) {
      amps[i] += (before[i] + now[i]) * half;
      before[i] = now[i];
    }
    this.lightReads.forEach((read, i) => { lightSum[i] += read(volts) * seconds; });
    const {limits} = this.circuit;
    for (let i = 0; i < limits.length; i++) {
      const {most, over} = limits[i];
      const share = Math.max(0, limitReads[i](volts)) / most;
      if (over <= 0) {
        if (share > peak[i] && !brief) peak[i] = share;
      } else {
        strain[i] += (share - strain[i]) * (seconds < over / 20 ? seconds / over : 1 - Math.exp(-seconds / over));
      }
    }
    for (const sound of this.sounds) sound.add(volts, this.wiring.time);
  }

  // Right after a jump: what comes next starts from here.
  restart(volts: Float64Array) {
    this.measure(volts);
    this.before.set(this.now);
  }

  take(volts: Float64Array, time: number, controls: Float64Array): SimulationFrame {
    const {circuit, nodes, seconds, strain, peak} = this;
    const still = seconds <= 0;
    const share = still ? 0 : 1 / seconds;
    circuit.limits.forEach(({over}, i) => {
      if (over <= 0 && !still) strain[i] = peak[i];
    });
    const now = (i: number) => volts[nodes[i]];
    let sound = 0;
    const heard = circuit.actions.map(({kind}) => kind === "sound" ? this.sounds[sound++].take(time) : undefined);
    const reads = this.built.flatMap(part => part.actions.map(action => action.read));
    const frame: SimulationFrame = {
      time, seconds: time - this.started,
      volts: this.netSum.map((sum, i) => still ? now(i) : sum * share),
      low: this.low.map((value, i) => Number.isFinite(value) ? value : now(i)),
      high: this.high.map((value, i) => Number.isFinite(value) ? value : now(i)),
      amps: this.amps.map((sum, i) => still ? this.before[i] : sum * share),
      lights: this.lightSum.map((sum, i) => seenBrightness((still ? this.lightReads[i](volts) : sum * share) / circuit.lights[i].nominal)),
      actions: Float64Array.from(heard, (item, i) => item ? item.loud : reads[i](volts)),
      pitches: Float64Array.from(heard, item => item?.pitch ?? 0),
      strain: strain.slice(),
      hertz: Float64Array.from(this.rhythms, rhythm => rhythm.hertz(time)),
      duty: Float64Array.from(this.rhythms, rhythm => rhythm.duty),
      supplied: Float64Array.from(this.built.flatMap(part => part.supplies.map(supply => supply.read(volts)))),
      powered: this.built.flatMap(part => part.supplies.map(supply => supply.powered)),
      controls: controls.slice(),
    };
    this.seconds = 0;
    this.started = time;
    for (const list of [this.netSum, this.amps, this.lightSum, this.peak]) list.fill(0);
    this.low.fill(Infinity);
    this.high.fill(-Infinity);
    return frame;
  }
}

// How often a voltage goes up and down, and for how much of the time it's up: from one rise through
// the middle of its last peak and dip to the next, so whatever its swing and however that changes.
class Rhythm {
  duty = 0;
  // Its last peak and dip, and as far as it has gone since the last of them.
  private peak = NaN;
  private dip = NaN;
  private furthest = NaN;
  private rising = true;
  private swing = 0;
  private middle = NaN;
  private isUp = false;
  // When it last rose through its middle, some of the last times, in turn.
  private readonly rises = new Float64Array(12);
  private count = 0;
  private upFor = 0;
  private last = 0;
  private lastTime = 0;

  add(value: number, time: number) {
    if (Number.isNaN(this.furthest)) this.furthest = value;
    if (this.rising ? value > this.furthest : value < this.furthest) {
      this.furthest = value;
    } else if (Math.abs(value - this.furthest) > Math.max(0.02, 0.25 * this.swing)) {
      // It has turned.
      if (this.rising) this.peak = this.furthest;
      else this.dip = this.furthest;
      this.rising = !this.rising;
      this.furthest = value;
      this.swing = Math.max(0, this.peak - this.dip) || 0;
      this.middle = (this.peak + this.dip) / 2;
    } else {
      // Little by little, a smaller swing than its last will do.
      this.swing *= 0.99;
    }
    const isUp = value > this.middle;
    if (isUp !== this.isUp && !Number.isNaN(this.middle)) {
      this.isUp = isUp;
      const at = this.when(value, time);
      const rose = this.count ? this.rises[(this.count - 1) % this.rises.length] : NaN;
      if (isUp) {
        if (at > rose) this.duty = this.upFor / (at - rose);
        this.rises[this.count++ % this.rises.length] = at;
      } else {
        this.upFor = at - rose;
      }
    }
    this.last = value;
    this.lastTime = time;
  }

  // When it was at its middle, between the step before and this one.
  private when(value: number, time: number): number {
    const share = (this.middle - this.last) / (value - this.last);
    return share > 0 && share < 1 ? this.lastTime + share * (time - this.lastTime) : time;
  }

  /** How many times a second, over its last few; nothing once it has kept still for much longer than
   *  it used to. */
  hertz(time: number): number {
    const {rises, count} = this;
    const kept = Math.min(count, rises.length);
    if (kept < 2) return 0;
    const last = rises[(count - 1) % rises.length];
    const one = last - rises[(count - 2) % rises.length];
    if (time - last > 3 * one + 0.05) return 0;
    // As far back as they were about as long.
    let first = count - 2;
    while (first > count - kept && Math.abs(rises[first % rises.length] - rises[(first - 1) % rises.length] - one) < 0.1 * one) first--;
    return (count - 1 - first) / (last - rises[first % rises.length]);
  }
}

// How loud something is and at what pitch, from how it swings about its middle.
class Sound {
  private low = Infinity;
  private high = -Infinity;
  private middle = 0;
  private above = false;
  private sum = 0;
  private count = 0;
  // When it last rose through its middle, some of the last times.
  private readonly rises: number[] = [];
  private starting = true;
  private rising = false;
  private last = 0;

  constructor(private readonly read: Read, private readonly full: number, private readonly tone?: number) {}

  add(volts: Float64Array, time: number) {
    const value = this.read(volts);
    if (value < this.low) this.low = value;
    if (value > this.high) this.high = value;
    this.sum += value;
    this.count++;
    const above = value > this.middle;
    if (above && !this.above) {
      const {rises} = this, last = rises[rises.length - 1];
      // After a silence it's another note, whose pitch the one before says nothing of.
      if (rises.length > 1 && time - last > SILENCE * (last - rises[rises.length - 2])) {
        rises.length = 0;
        this.starting = true;
      }
      rises.push(time);
      // Its first wave starts from rest, and so isn't as long as the rest of them.
      if (this.starting && rises.length === 3) {
        const one = rises[2] - rises[1];
        if (Math.abs(rises[1] - rises[0] - one) > 0.1 * one) rises.shift();
        this.starting = false;
      }
      if (rises.length > 64) rises.shift();
    }
    this.above = above;
    if (value !== this.last) this.rising = value > this.last;
    this.last = value;
  }

  take(time: number): {loud: number; pitch: number} {
    const {low, high, tone, full, rises} = this;
    const swing = high > low ? high - low : 0;
    // Its own pitch, for as much of the time as it's on.
    const mean = this.count ? this.sum / this.count : this.last;
    const middle = swing > full * 0.01 ? (low + high) / 2 : this.middle;
    // What rose through another middle says nothing of its pitch: as it starts, that's not known yet.
    if (Math.abs(middle - this.middle) > 0.2 * swing) {
      rises.length = 0;
      this.starting = true;
    }
    this.middle = middle;
    // The middle may have moved past where the wave is, on its way up: its rise is just now, or is still to come.
    const above = this.last > middle;
    if (above !== this.above && this.rising) {
      if (above) rises.push(time);
      else rises.pop();
    }
    this.above = above;
    while (rises.length && rises[0] < time - 0.25) rises.shift();
    const pitch = rises.length > 2 ? (rises.length - 1) / (rises[rises.length - 1] - rises[0]) : 0;
    this.low = Infinity;
    this.high = -Infinity;
    this.sum = this.count = 0;
    if (tone && !(pitch >= HEARD_FROM)) return {loud: Math.min(1, Math.max(0, mean) / full), pitch: tone};
    return {loud: Math.min(1, swing / (2 * full)), pitch: pitch >= HEARD_FROM ? pitch : 0};
  }
}
