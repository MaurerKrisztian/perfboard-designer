import {type Behaviour, behavioursOf} from "./behaviour";
import type {BenchRun, Moment} from "./bench-run";
import {measure, type Measurement, sineIn, type Trace} from "./measure";
import {type CircuitNames, listed, PlanError} from "./names";
import type {Probe, SimulationCircuit} from "./simulation";
import type {Quantity, Subject} from "./test-plan";

// What's read off a circuit on the test bench for each thing a test asks about: the voltage on a net,
// what flows into a pin, what a part takes, gives, shows or sounds. Each says before the run what it
// has to record, and after it what came of that between any two times.

/** What was read of one thing. Everything over the time its numbers are taken from, once the circuit
 *  did what it goes on doing; `since` the last thing that was done to it, for what happened only once. */
export interface Reading {
  // As it was asked for, and what that is: "U1.3 OUT", a net's name, "D1".
  of: string;
  kind: "net" | "pin" | "part";
  name: string;
  // For a part it's across it, and through it into its + side; for a supply, what it gives.
  volts?: Measurement;
  amps?: Measurement;
  watts?: number;
  since?: {volts?: Measurement; amps?: Measurement};
  // What it shows, sounds or does, and what it says of itself ("saturated", "output high").
  behaviours?: Behaviour[];
  state?: string;
  // Every pin of one with more than two.
  pins?: PinReading[];
  // Beside the signal that's put in: how much of it there is here.
  signal?: SignalReading;
}

export interface PinReading extends NetReading {
  // Into the pin, on average.
  amps: number;
}

export interface NetReading {
  name: string;
  mean: number;
  least: number;
  most: number;
  hertz?: number;
  duty?: number;
}

export interface SignalReading {
  // How far its sine goes either way here, in V, and what else there is beside it: 0.01 for a hundredth.
  volts: number;
  rest: number;
  // Against what goes in: how many times as much, in dB too, and how many degrees ahead.
  gain: number;
  decibels: number;
  phase: number;
}

// From how far a net has to go up and down for how often to be worth saying, in V.
const MOVES = 0.01;

/** What a pin or a net did from a time on, from what the bench kept. */
export function netReading({circuit, spans}: BenchRun, from: number, net: number, name: string): NetReading {
  let least = Infinity, most = -Infinity, area = 0, seconds = 0;
  for (const span of spans) {
    const lasted = Math.min(span.seconds, span.time - from);
    if (lasted <= 0) continue;
    least = Math.min(least, span.low[net]);
    most = Math.max(most, span.high[net]);
    area += span.volts[net] * lasted;
    seconds += lasted;
  }
  // Once it's still, how often it went up and down before says nothing.
  const {hertz, duty} = spans[spans.length - 1] ?? {};
  const moves = net !== circuit.ground && most - least > MOVES && hertz?.[net];
  return {name, mean: area / seconds, least, most, ...(moves ? {hertz: hertz[net], duty: duty[net]} : {})};
}

// From how much on two voltages aren't the same, in V and by a share of the supply's; and how often a
// net goes up and down.
const VOLTS = 0.1;
const VOLTS_SHARE = 0.03;
const HERTZ_SHARE = 0.05;

/** How far apart two nets' voltages are, in how many times what still counts as the same. */
export function voltsApart({supplies}: SimulationCircuit, a: NetReading, b: NetReading): number {
  const least = Math.max(VOLTS, VOLTS_SHARE * Math.max(0, ...supplies.map(({volts}) => Math.abs(volts))));
  const swing = ({least: low, most}: NetReading) => most - low;
  return Math.max(
    Math.abs(a.mean - b.mean) / least, Math.abs(swing(a) - swing(b)) / least / 2,
    a.hertz && b.hertz ? Math.abs(a.hertz - b.hertz) / Math.max(a.hertz, b.hertz) / HERTZ_SHARE : 0,
  );
}

/** On average over some moments from a time on, by how long each lasted. */
export function meanOver<Moment extends {time: number; seconds: number}>(moments: Moment[], from: number, read: (moment: Moment) => number): number {
  let area = 0, seconds = 0;
  for (const moment of moments) {
    const lasted = Math.min(moment.seconds, moment.time - from);
    if (lasted <= 0) continue;
    area += read(moment) * lasted;
    seconds += lasted;
  }
  return seconds > 0 ? area / seconds : NaN;
}

// Where a part's current goes in and comes out: places in its pins. A supply gives it; with leads that
// are alike it may go either way.
interface Leads {
  plus: number;
  minus?: number;
  gives?: boolean;
  alike?: boolean;
}

const LOOKS: Quantity[] = ["on", "brightness", "loudness", "pitch", "rpm", "angle"];

export class Readings {
  private readonly places = new Map<string, number>();
  private taken: Trace[] = [];

  constructor(private readonly names: CircuitNames, private readonly bench: BenchRun) {}

  // --- Before the run ---

  /** Has what's needed recorded to say something of it, or all there is to say; says so when there's
   *  no such thing. `what` it's for goes before that. */
  want(subject: Subject, what?: Quantity) {
    const {circuit} = this.names;
    const {thing, only} = subject;
    if (what && LOOKS.includes(what)) {
      if (!this.behavioursAt(subject, [], 0).length) throw new PlanError(`${subject.of} has no “${what}”: ${this.whatFor(subject)}`);
      return;
    }
    if (what === "state") {
      if (thing.part === undefined) throw new PlanError(`${subject.of} is a net, and only a part has a state: ${this.whatFor(subject)}`);
      return;
    }
    if (what === "hertz" && thing.part !== undefined && this.behavioursAt(subject, [], 0).some(({kind}) => /light|sound/.test(kind))) return;
    const {volts, amps} = this.probes(subject);
    const needsVolts = !what || /^(volts|hertz|duty|gain|decibels|phase|watts)/.test(what), needsAmps = !what || /^(amps|watts)/.test(what);
    if (what && ((needsVolts && !volts) || (needsAmps && !amps))) throw new PlanError(`${subject.of} has no “${what}”: ${this.whatFor(subject)}`);
    if (volts && needsVolts && only !== "amps") this.record(volts);
    if (amps && needsAmps && only !== "volts") this.record(amps);
    const input = this.input();
    if (input && volts && (!what || /^(gain|decibels|phase)$/.test(what))) this.record(input);
    if (!input && what && /^(gain|decibels|phase)$/.test(what)) throw new PlanError(`“${what}” of ${subject.of} needs a signal to compare it with: put one in with \`signals\`.`);
    if (!what && only && !volts && !amps) throw new PlanError(`${subject.of}: ${this.whatFor(subject)}`);
    if (!what && thing.part !== undefined && !circuit.parts[thing.part].pins.length) throw new PlanError(`${subject.of} has no pins to measure.`);
  }

  /** Takes what was recorded: nothing more is, after that. */
  finish() {
    this.taken = this.bench.traces();
  }

  // --- After it ---

  /** Its voltage as it went: across it, for a part. */
  volts(subject: Subject): Trace | undefined {
    const {volts} = this.probes(subject);
    return volts && this.trace(volts);
  }

  /** What flowed, as it went: into it, or out of a supply. */
  amps(subject: Subject): Trace | undefined {
    const {amps, gives} = this.probes(subject);
    const trace = amps && this.trace(amps);
    return trace && gives ? turned(trace) : trace;
  }

  /** What it turned into heat, or gave, as it went. */
  watts(subject: Subject): Trace | undefined {
    const [volts, amps] = [this.volts(subject), this.amps(subject)];
    return volts && amps && {times: volts.times, values: Array.from(volts.values, (value, i) => value * amps.values[i])};
  }

  /** Everything there is to say of it, over a span of the run; `since` when its last stage began. */
  reading(subject: Subject, from: number, to: number, since: number): Reading {
    const {circuit} = this.names;
    const {thing, only, of} = subject;
    const alike = this.probes(subject).alike;
    const both = (trace: Trace | undefined) => {
      if (!trace) return undefined;
      const now = measure(trace, from, to);
      const around = alike && now.mean < 0 ? turned(trace) : trace;
      return {now: around === trace ? now : measure(around, from, to), all: measure(around, since, to)};
    };
    const volts = only === "amps" || only === "watts" ? undefined : both(this.volts(subject)), amps = only === "volts" || only === "watts" ? undefined : both(this.amps(subject));
    const watts = only === "volts" || only === "amps" || thing.net !== undefined ? undefined : this.watts(subject);
    const signal = only === "amps" || only === "watts" ? undefined : this.signal(subject, from, to);
    const reading: Reading = {
      of, kind: thing.pin !== undefined ? "pin" : thing.net !== undefined ? "net" : "part",
      name: thing.pin !== undefined ? this.names.pinText(thing.part, thing.pin) : thing.net !== undefined ? this.names.netText(thing.net) : circuit.parts[thing.part as number].ref,
      ...(volts ? {volts: volts.now} : {}), ...(amps ? {amps: amps.now} : {}), ...(watts ? {watts: measure(watts, from, to).mean} : {}),
      since: {...(volts ? {volts: volts.all} : {}), ...(amps ? {amps: amps.all} : {})}, ...(signal ? {signal} : {}),
    };
    if (thing.part === undefined || thing.pin !== undefined || only) return reading;
    const {pins, amps: places} = circuit.parts[thing.part];
    const behaviours = this.behavioursAt(subject, this.bench.moments.filter(({time}) => time > since + 1e-9), from);
    const state = this.bench.sim.statuses()[thing.part];
    const {spans} = this.bench;
    return {
      ...reading, ...(behaviours.length ? {behaviours} : {}), ...(state ? {state} : {}),
      ...(pins.length > 2 ? {pins: pins.map((pin, i) => ({...netReading(this.bench, from, pin.net, this.names.pinText(thing.part, i)), amps: meanOver(spans, from, ({amps: all}) => all[places[i]])}))} : {}),
    };
  }

  /** One quantity of it, over a span of the run. */
  value(subject: Subject, what: Quantity, from: number, to: number): number | string | undefined {
    const {thing} = subject;
    const {circuit, moments, sim} = this.bench;
    if (what === "state") {
      const [shown] = this.behavioursAt(subject, moments.filter(({time}) => time > from + 1e-9 && time <= to + 1e-9), from).flatMap(({shows}) => shows?.slice(-1) ?? []);
      return shown?.text ?? sim.statuses()[thing.part as number] ?? (circuit.parts[thing.part as number].simulated ? "" : "not simulated");
    }
    const looks = thing.part === undefined ? [] : this.behavioursAt(subject, moments.filter(({time}) => time > from + 1e-9 && time <= to + 1e-9), from);
    if (looks.length && (LOOKS.includes(what) || (what === "hertz" && looks.some(({kind}) => /light|sound/.test(kind))))) return lookedAt(looks, what);
    const {alike} = this.probes(subject);
    const [name, part] = what.split("-");
    if (name === "gain" || name === "decibels" || name === "phase") return this.signal(subject, from, to)?.[name];
    const trace = name === "watts" ? this.watts(subject) : name === "amps" ? this.amps(subject) : this.volts(subject);
    if (!trace) return undefined;
    let found = measure(trace, from, to);
    if (alike && found.mean < 0 && name !== "watts") found = measure(turned(trace), from, to);
    if (name === "hertz") return found.hertz ?? 0;
    if (name === "duty") return found.duty ?? (found.mean > (found.least + found.most) / 2 ? 1 : 0);
    return part === "lowest" ? found.least : part === "highest" ? found.most : part === "swing" ? found.swing : part === "rms" ? found.rms : found.mean;
  }

  /** The sine that's put in, as it is here beside what goes in. */
  private signal(subject: Subject, from: number, to: number): SignalReading | undefined {
    const input = this.input(), trace = this.volts(subject);
    const wave = this.wave();
    const reference = input && this.trace(input);
    if (!wave || !reference || !trace) return undefined;
    const [there, here] = [sineIn(reference, wave.hertz, from, to), sineIn(trace, wave.hertz, from, to)];
    if (!there || !here || !(there.volts > 0)) return undefined;
    const gain = here.volts / there.volts;
    const ahead = (here.turn - there.turn + 1.5) % 1 - 0.5;
    return {volts: here.volts, rest: here.rest, gain, decibels: 20 * Math.log10(Math.max(gain, 1e-9)), phase: ahead * 360};
  }

  private wave() {
    return this.bench.circuit.supplies.find(supply => supply.wave && supply.on)?.wave;
  }

  // Where the signal goes in, after what the generator has inside.
  private input(): Probe | undefined {
    const supply = this.bench.circuit.supplies.find(({wave, on}) => wave && on);
    return supply && {net: supply.plus.net, from: supply.minus.net};
  }

  // --- What it's read from ---

  private record(probe: Probe) {
    const key = JSON.stringify(probe);
    if (!this.places.has(key)) this.places.set(key, this.bench.record(probe));
  }

  private trace(probe: Probe): Trace | undefined {
    const place = this.places.get(JSON.stringify(probe));
    return place === undefined ? undefined : this.taken[place];
  }

  private probes({thing, from}: Subject): {volts?: Probe; amps?: Probe; gives?: boolean; alike?: boolean} {
    const {parts} = this.names.circuit;
    if (thing.net !== undefined) {
      return {volts: {net: thing.net, ...(from !== undefined ? {from} : {})}, ...(thing.pin !== undefined ? {amps: {part: thing.part, pin: parts[thing.part].pins[thing.pin].pin}} : {})};
    }
    const leads = this.leads(thing.part);
    if (!leads) return {};
    const {pins} = parts[thing.part];
    return {
      amps: {part: thing.part, pin: pins[leads.plus].pin}, gives: leads.gives, alike: leads.alike,
      ...(leads.minus !== undefined ? {volts: {net: pins[leads.plus].net, from: pins[leads.minus].net}} : {}),
    };
  }

  private leads(part: number): Leads | undefined {
    const {parts, supplies, needs} = this.names.circuit;
    const {pins} = parts[part];
    const placeOf = (number: number | undefined) => pins.findIndex(({pin}) => pin === number);
    const placed = (plus: number, minus: number, more: Partial<Leads> = {}): Leads | undefined => plus < 0 ? undefined : {plus, ...(minus >= 0 ? {minus} : {}), ...more};
    const supply = supplies.find(({plus, wave}) => plus.part === part && !wave);
    if (supply) return placed(placeOf(supply.plus.pin), supply.minus.part === part ? placeOf(supply.minus.pin) : -1, {gives: true});
    const need = needs.find(item => item.part === part && item.plus !== undefined);
    if (need) return placed(placeOf(need.plus), placeOf(need.minus));
    const called = (...wanted: string[]) => pins.findIndex(({mark, label}) => wanted.includes(mark ?? label ?? ""));
    if (pins.length !== 2) return placed(called("C", "D"), called("E", "S"));
    const plus = called("A", "+");
    return plus < 0 ? placed(0, 1, {alike: true}) : placed(plus, 1 - plus);
  }

  // What the part shows or does, or one of its lights by the name of its pin.
  private behavioursAt({thing}: Subject, moments: Moment[], from: number): Behaviour[] {
    if (thing.part === undefined) return [];
    const {circuit} = this.names;
    const own = circuit.lights.filter(({part}) => part === thing.part).length + circuit.actions.filter(({part}) => part === thing.part).length;
    if (!own) return [];
    const all = behavioursOf(circuit, moments, from).filter(({part}) => part === thing.part);
    if (thing.pin === undefined) return all;
    const {label, mark} = circuit.parts[thing.part].pins[thing.pin];
    return all.filter(({light}) => light !== undefined && (light === mark || light === label));
  }

  // What can be asked about something, for whoever asked for what can't.
  private whatFor(subject: Subject): string {
    const {thing} = subject;
    const {circuit} = this.names;
    const {volts, amps} = this.probes(subject);
    const looks = new Set(this.behavioursAt(subject, [], 0).map(({kind}) => kind));
    const known: string[] = [
      ...(volts ? ["volts", "volts-lowest", "volts-highest", "volts-swing", "volts-rms", "hertz", "duty"] : []), ...(amps ? ["amps", "amps-lowest", "amps-highest"] : []),
      ...(volts && amps && thing.net === undefined ? ["watts"] : []),
      ...(looks.has("light") || looks.has("digits") ? ["on", "brightness"] : []), ...(looks.has("sound") ? ["on", "loudness", "pitch"] : []),
      ...(looks.has("spin") ? ["on", "rpm"] : []), ...(looks.has("angle") ? ["angle"] : []), ...(looks.has("contact") ? ["on"] : []), ...(thing.part !== undefined ? ["state"] : []),
    ];
    const pins = thing.part === undefined ? ` What flows is asked of a pin on it: ${listed(this.names.pinsOn(thing.net), "or", 8)}.`
      : thing.pin === undefined && !volts ? ` Its pins have more: ${listed(circuit.parts[thing.part].pins.map((_, i) => this.names.pinText(thing.part as number, i)), "and", 44)}.` : "";
    return `it has ${listed([...new Set(known)])}.${pins}`;
  }
}

const turned = ({times, values}: Trace): Trace => ({times, values: Array.from(values, value => -value)});

// One number for something with several lights: of the brightest.
function lookedAt(looks: Behaviour[], what: Quantity): number {
  const of = (...kinds: Behaviour["kind"][]) => looks.filter(({kind}) => kinds.includes(kind)).reduce<Behaviour | undefined>((best, item) => !best || item.most > best.most ? item : best, undefined);
  const light = of("light", "digits"), sound = of("sound"), spin = of("spin"), angle = of("angle");
  switch (what) {
    case "brightness": return light?.most ?? 0;
    case "loudness": return sound?.most ?? 0;
    case "pitch": return sound?.pitch?.usual ?? 0;
    case "rpm": return (spin?.level ?? 0) * 60;
    case "angle": return angle?.level ?? 0;
    case "hertz": return sound ? sound.pitch?.usual ?? 0 : light?.hertz ?? 0;
    default: return (light ?? sound ?? spin ?? of("contact") ?? angle)?.on ?? 0;
  }
}
