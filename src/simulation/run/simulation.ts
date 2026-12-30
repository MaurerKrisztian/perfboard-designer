import type {MachineNotice, NetworkAsk, NetworkEvent} from "../../emulator";
import type {ProjectFile} from "../../project-file/project-file";
import {Circuit, type Terminal} from "../engine/circuit";
import type {QuickGroup, QuickGroups} from "../engine/quick";
import {Transient} from "../engine/transient";
import {modelFor} from "../models";
import {
  type BarePin, type BuiltPart, PartBuilder, type PartMemory, type ScreenPicture, type SimAction, type SimControl, type SimLight, type SimLimit, type SimScreen, type SimTalk,
} from "../models/part-builder";
import type {NoFirmware, SimulationPrograms} from "../models/programs";
import type {SerialOutput} from "../models/serial-text";
import {type SimNet, simulationNetlist, type SimPart, type SimulationSource} from "../netlist/netlist";
import {BRIEF, Meter, type Read} from "./meter";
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
  // What was made of the programs in its parts (programs.ts says which have one), for them to run.
  programs?: SimulationPrograms;
  // What a clock on the wall says as it begins, in seconds since 1970 as read off it, for its clock chips.
  began?: number;
}

/** What's the same all the time a circuit runs. Lists are in the order the frames' numbers are. */
export interface SimulationCircuit {
  source: SimulationSource;
  nets: SimNet[];
  parts: (SimPart & {
    // Its pins' places in a frame's `amps`.
    amps: number[];
    // The numbers of its pins with nothing on them, wired or its own: there's no voltage to say.
    blank: number[];
    // False for one there's no model of: it's left out, its pins joined to nothing.
    simulated: boolean;
    assumptions: string[];
    // What its controls are for, where it does nothing until they're set: one of the assumptions.
    byHand?: string;
    // It has a program: whether that runs, or why it doesn't.
    program?: "runs" | NoFirmware;
    // Someone is at its other end, to be written to and to read what comes (takeSerial()).
    talks?: SimTalk;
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
  screens: (SimScreen & {part: number})[];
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
  // What each display shows as it ends.
  screens: ScreenPicture[];
  // How much of each limit is used: over 1 is too much. Heat and currents by what they add up to.
  strain: Float64Array;
  // The voltage across each chip's supply pins, and whether it's enough.
  supplied: Float64Array;
  powered: boolean[];
  controls: Float64Array;
  // What went wrong in the programs since they started, by their part's place in the circuit's list.
  faults: {part: number; kind: MachineNotice}[];
}

/** What a circuit remembers, to carry on in one a little different: its capacitors' charge, its
 *  counters' counts, how far it had run. By part. */
export interface SimulationMemory {
  time: number;
  began?: number;
  parts: Record<string, PartMemory>;
  strain: Record<string, number>;
}

/** What's recorded as it runs: a net's voltage above another (the ground net if none is given), or
 *  the current into a pin of a part. */
export type Probe = {net: number; from?: number} | {part: number; pin: number};

// What time it is for the clocks in a circuit nobody told the time.
const BEGAN = Date.UTC(2026, 0, 1, 12) / 1000;

export class Simulation {
  readonly circuit: SimulationCircuit;
  private readonly wiring = new Circuit();
  private readonly solver: Transient;
  private readonly nodes: number[];
  // What's on the pins nothing is wired to, by their nets.
  private readonly bare = new Map<number, BarePin>();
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
    const programs = settings.programs && new Map(Object.entries(settings.programs));
    const power = findPower({source, nets, parts, loose}, addedSupplies(parts, settings.added), programs);
    const supplies = power.supplies.map(supply => {
      const {volts = supply.volts, on = supply.on} = settings.supplies?.[supply.id] ?? {};
      return {...supply, volts, on, assumed: supply.assumed && volts === supply.volts};
    });
    const ground = power.ground ?? supplies[0]?.minus.net;
    this.nodes = nets.map((_, i) => i === ground ? 0 : wiring.addNode());
    if (before) wiring.time = before.time;
    wiring.began = before?.began ?? settings.began ?? BEGAN;

    this.circuit = {
      source, nets, parts: parts.map(part => ({...part, amps: [], blank: [], simulated: false, assumptions: []})),
      ...(ground !== undefined ? {ground} : {}), supplies, supplyAmps: [], ampsCount: 0, controls: [], lights: [], actions: [], screens: [], limits: [], needs: [], floating: [],
    };
    const strain: number[] = [];
    const limitReads: Read[] = [];
    this.circuit.parts.forEach((part, index) => {
      const joined = new Set(part.pins.filter(pin => nets[pin.net].pins.length > 1).map(pin => pin.pin));
      const firmware = programs?.get(part.id);
      const builder = new PartBuilder(part, wiring, part.pins.map(pin => this.nodes[pin.net]), joined, settings.controls?.[part.id], before?.parts[part.id], firmware);
      const model = modelFor(part);
      model?.build(builder);
      const {built} = builder;
      // One nothing is wired to has no supply to miss, nor inputs left open.
      if (!joined.size) built.supplies.length = built.inputs.length = 0;
      this.built.push(built);
      for (const item of built.bare) this.bare.set(part.pins.find(({pin}) => pin === item.pin)?.net ?? -1, item);
      part.amps = built.pins;
      // A connector or a battery has nothing to work out, and nothing is missing without it.
      part.simulated = !!model || part.pins.length === 0;
      part.assumptions = built.assumptions;
      part.byHand = built.byHand;
      if (firmware) part.program = built.program ? "runs" : typeof firmware === "string" ? firmware : "failed";
      if (built.talk) part.talks = built.talk.spec;
      for (const {spec} of built.controls) this.circuit.controls.push({...spec, part: index});
      for (const {spec} of built.lights) this.circuit.lights.push({...spec, part: index});
      for (const {spec} of built.actions) this.circuit.actions.push({...spec, part: index});
      for (const {spec} of built.screens) this.circuit.screens.push({...spec, part: index});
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
    const wired = new Set([
      ...[...wiring.conductances, ...wiring.capacitors, ...wiring.inductors].flatMap(({a, b}) => [a.node, b.node]), ...wiring.devices.flatMap(({terminals}) => terminals.map(({node}) => node)),
    ]);
    for (const part of this.circuit.parts) part.blank = part.pins.filter(({net}) => !wired.has(this.nodes[net]) && !this.bare.has(net)).map(({pin}) => pin);
    this.circuit.ampsCount = wiring.pins;
    this.controlValues = Float64Array.from(this.circuit.controls, control => control.value);
    this.solver = new Transient(wiring);
    this.meter = new Meter(this.circuit, wiring, this.nodes, this.bare, this.built, limitReads, strain, before?.time ?? 0);
    this.listen();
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

  // What programs change at once is told apart from the solver's steps (engine/quick.ts), and so is what's
  // on the pins nothing is wired to.
  private listen() {
    const {solver: {quick}, meter, recorders} = this;
    for (const [net, item] of this.bare) item.changed = time => {
      meter.bared(net, item, this.solver.volts, time);
      for (const recorder of recorders) recorder.bared(item, this.solver.volts, time);
    };
    if (!quick) return;
    for (const node of meter.heard(this.solver.volts)) quick.followed.add(node);
    quick.listener = {
      regrouping: () => meter.fold(),
      regrouped: groups => {
        meter.divide(groups, quick, this.solver.volts);
        for (const recorder of recorders) recorder.find(quick, this.solver.volts);
      },
      found: (group, state, volts) => meter.found(group, state, volts),
      changed: (group, volts, time) => {
        meter.changed(group, volts, time);
        for (const recorder of recorders) recorder.changed(group, volts, time);
      },
      follows: group => recorders.some(recorder => recorder.follows(group)),
      passed: (group, states, times, count) => meter.passed(group, states, times, count),
    };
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
    return this.voltage(net)(this.solver.volts);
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

  // --- Programs ---

  /** What the programs sent to their serial monitors since this was last asked, and what came to whoever is
   *  at a part's other end (a phone), by the part's place in `circuit.parts`. */
  takeSerial(): {part: number; sent: SerialOutput[]}[] {
    return this.built.flatMap(({program, talk}, part) => {
      const sent = program?.takeSerial() ?? talk?.text.take() ?? [];
      return sent.length ? [{part, sent}] : [];
    });
  }

  /** Types something into the serial monitor of a part's program, or writes it as whoever is at its other
   *  end. */
  type(part: number, bytes: Iterable<number>) {
    const {program, talk} = this.built[part] ?? {};
    (program ?? talk)?.type(bytes);
  }

  /** What the programs did on their networks since this was last asked, by the part's place. */
  takeNetwork(): {part: number; events: NetworkEvent[]}[] {
    return this.built.flatMap(({program}, part) => {
      const events = program?.takeNetwork() ?? [];
      return events.length ? [{part, events}] : [];
    });
  }

  /** Does something on a program's network: opens a connection to it, sends it something there or hangs up. */
  net(part: number, ask: NetworkAsk) {
    this.built[part]?.program?.net(ask);
  }

  // --- Recording ---

  /** Records something as it runs: [time, value] after each step. */
  record(probe: Probe): Recorder {
    const read: Read = "net" in probe ? this.voltage(probe.net, probe.from) : this.current(probe.part, probe.pin);
    const recorder = new Recorder(read, "net" in probe ? [probe.net, probe.from ?? -1].flatMap(net => this.bare.get(net) ?? []) : []);
    if (this.solver.quick) recorder.find(this.solver.quick, this.solver.volts);
    recorder.add(this.solver.volts, this.time);
    this.recorders.push(recorder);
    this.solver.quick?.refollowed();
    return recorder;
  }

  stopRecording(recorder: Recorder) {
    const at = this.recorders.indexOf(recorder);
    if (at >= 0) this.recorders.splice(at, 1);
    this.solver.quick?.refollowed();
  }

  private voltage(net: number, from?: number): Read {
    const {nodes, bare} = this;
    const at = (net: number): Read => bare.get(net)?.read ?? (volts => volts[nodes[net]]);
    const one = at(net);
    if (from === undefined) return one;
    const other = at(from);
    return volts => one(volts) - other(volts);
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
    this.built.forEach(({part, capacitors, inductors, memory, program}) => {
      parts[part.id] = {
        capacitors: capacitors.map(item => item.volts), inductors: inductors.map(item => item.amps),
        memory: memory === undefined ? undefined : JSON.parse(JSON.stringify(memory)), ...(program ? {program: program.save()} : {}),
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
    return {time: this.time, began: this.wiring.began, parts, strain};
  }

  /** Every control's value, as settings to start another from. */
  controlSettings(): Record<string, Record<string, number>> {
    const settings: Record<string, Record<string, number>> = {};
    this.circuit.controls.forEach(({part, id}, i) => { (settings[this.circuit.parts[part].id] ??= {})[id] = this.controlValues[i]; });
    return settings;
  }
}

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
  private last = 0;
  // The groups of the circuit it's of that programs change at once.
  private groups?: ReadonlySet<QuickGroup>;

  // `bare`: the pins it's of that nothing is wired to.
  constructor(private readonly read: Read, private readonly bare: readonly BarePin[] = []) {}

  add(volts: Float64Array, time: number) {
    this.put(time, this.read(volts));
  }

  private put(time: number, value: number) {
    this.times.push(time);
    this.values.push(value);
    this.last = value;
  }

  find(quick: QuickGroups, volts: Float64Array) {
    this.groups = quick.groupsRead(this.read, volts).groups;
  }

  follows(group: QuickGroup): boolean {
    return this.groups?.has(group) ?? false;
  }

  changed(group: QuickGroup, volts: Float64Array, time: number) {
    if (!this.follows(group)) return;
    this.put(time, this.last);
    for (const device of group.devices) device.follow(volts);
    this.add(volts, time);
  }

  /** The same for a pin nothing is wired to. */
  bared(item: BarePin, volts: Float64Array, time: number) {
    if (!this.bare.includes(item)) return;
    this.put(time, this.last);
    this.add(volts, time);
  }

  /** What was recorded since it was last taken. */
  take(): {times: number[]; values: number[]} {
    const {times, values} = this;
    this.times = [];
    this.values = [];
    return {times, values};
  }
}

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
