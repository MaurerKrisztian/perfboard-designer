import {type Behaviour, behavioursOf} from "./behaviour";
import {explain, type SimulationNotice} from "./explain";
import type {Trace} from "./measure";
import type {Probe, Recorder, Simulation, SimulationCircuit, SimulationFrame} from "./simulation";

// A circuit on the test bench. It runs as far as it's told to, or until there's nothing new to see:
// everything has come to rest, or does the same over and over. What's worth knowing is kept on the
// way: what everything did, moment by moment, whatever was recorded, and what went wrong, even if
// that was over before the end.
//
// How far it may go is counted in work, not in time: on the server that agents use, the clock stands
// still while a program runs. One unit is about what it takes to solve a small circuit's equations
// once, a few millionths of a second; a bigger circuit's take more.

/** Why a run stopped where it did: that's how long it was asked for; everything had come to rest, or
 *  repeated itself; it had gone on long enough without doing either; its work was used up. */
export type Stop = "asked" | "settled" | "repeats" | "long-enough" | "cut-short";

/** A notice, with when it was so, in s since the run began. */
export interface RunNotice extends SimulationNotice {
  from: number;
  // Only when it was over by the end.
  until?: number;
}

/** What there was to see and hear in a moment, and what each supply gave, in A. */
export interface Moment extends Pick<SimulationFrame, "time" | "seconds" | "lights" | "actions" | "pitches"> {
  given: Float64Array;
}

// So many pins make a circuit's equations twice the work, and summing up a moment is as much work as
// solving them a few times. What's recorded takes little time, but it all has to be remembered.
const PINS_TWICE = 25;
const MOMENT_WORK = 3;
const RECORDING_WORK = 0.6;
// A moment is as long as an eye takes, but shorter right after something changed, so that a fast
// circuit has some too; and longer in a long run.
const MOMENT = 0.01;
const BRIEFEST = 2e-5;
const SHARE = 16;
// What was on the nets is kept only for the last half of the time since something was worked, a
// moment at a time or, in a long run, in so many parts; and looked through when there are this many.
const SPANS = 400;
const MANY_SPANS = 1200;
// How long to go on after a change even when everything is still, as something may yet happen (a
// relay, a module that blinks), unless that takes too much of the work; and the longest to wait for a
// circuit that never quite repeats itself, or is only slowly on its way somewhere.
const LEAST = 2;
const LEAST_WORK = 0.05;
const RESTLESS_FOR = 10;
const LONGEST = 120;
// How often to look whether it's steady: each time it has run this much longer.
const LOOK_AFTER = 1.15;
// How many times something has to go up and down in the half of the time that's looked at.
const REPEATS = 3;
// What of its swing, and of the supply, still counts as the same voltage; and what of a wave's height
// it may differ by from one time to the next.
const NEAR = 0.01;
const NEAR_SUPPLY = 1e-3;
const NEAR_LEAST = 1e-3;
const EVEN = 0.05;
// Too small a wave for a frame to count (simulation.ts): it's even or it isn't.
const UNCOUNTED = 0.05;
// A net that no more than this flows in and out of is left floating: where it drifts to means nothing.
const FLOATING = 1e-8;
// A chip with less of the voltage it needs than this was switched off, not short of it.
const SWITCHED_OFF = 0.2;
// A light that goes on and off more often than this seems to be on all the time, when what's on its
// pins goes up and down by so much, in V.
const FLICKER = 20;
const FLICKER_SWING = 0.5;
const LEVELS = {error: 0, warning: 1, note: 2};

export class BenchRun {
  readonly circuit: SimulationCircuit;
  /** What everything did, moment by moment, their times since the run began. */
  readonly moments: Moment[] = [];
  /** What was on every net and flowed in every pin, in the last half of the time since something was
   *  last worked at least. */
  readonly spans: SimulationFrame[] = [];
  /** The last moment, whole. */
  last?: SimulationFrame;
  /** Whether it has come to rest, or repeats itself, since something was last worked. */
  steady?: "settled" | "repeats";
  /** When something was last worked. */
  since = 0;
  private readonly start: number;
  private readonly solvesBefore: number;
  private weight: number;
  // The nets anything can be seen on: those that join two pins or more. How far each has gone.
  private readonly nets: number[];
  private readonly least: Float64Array;
  private readonly most: Float64Array;
  private readonly recorders: Recorder[] = [];
  // What went wrong so far, by what and where, each worded as it was at its worst.
  private readonly wrong = new Map<string, {notice: RunNotice; how: number; last: number}>();
  // The chips that have their supply, or a little less than that; and those that ever had.
  private readonly on = new Set<number>();
  private readonly wasOn = new Set<number>();
  // Everything that moves has done so often enough, but not twice alike.
  private restless = false;
  // How many times a second the slowest of what repeats does, signals put in by hand among it.
  private readonly waves: number[];
  private slowest = Infinity;
  private momentCount = 0;

  constructor(readonly sim: Simulation, private readonly work: number) {
    const {circuit} = sim;
    this.circuit = circuit;
    this.start = sim.time;
    this.solvesBefore = sim.effort.solves;
    this.weight = 1 + circuit.ampsCount / PINS_TWICE;
    this.nets = circuit.nets.map((_, i) => i).filter(i => circuit.nets[i].pins.length > 1);
    this.least = new Float64Array(circuit.nets.length).fill(Infinity);
    this.most = new Float64Array(circuit.nets.length).fill(-Infinity);
    this.waves = circuit.supplies.flatMap(({wave, on}) => wave && on ? [wave.hertz] : []);
  }

  /** How long it has run, in s. */
  get time(): number {
    return this.sim.time - this.start;
  }

  /** The work it has taken so far. */
  get spent(): number {
    return (this.sim.effort.solves - this.solvesBefore + MOMENT_WORK * this.momentCount) * this.weight;
  }

  /** What it did up to now isn't needed any more. */
  forget() {
    this.moments.length = 0;
  }

  // --- Recording ---

  /** Records something from now on: its place among the traces. */
  record(probe: Probe): number {
    this.weight += RECORDING_WORK;
    return this.recorders.push(this.sim.record(probe)) - 1;
  }

  /** What was recorded. Nothing more is, after that. */
  traces(): Trace[] {
    return this.recorders.map(recorder => {
      const {times, values} = recorder.take();
      this.sim.stopRecording(recorder);
      return {times: this.start ? times.map(time => time - this.start) : times, values};
    });
  }

  // --- Running ---

  /** Something is about to be worked: from here on it may do something else. */
  worked() {
    this.since = this.time;
    this.steady = undefined;
  }

  /** Runs on to a time. Returns false when its work was used up before that. */
  to(time: number): boolean {
    while (this.time < time - 1e-12) {
      if (this.spent >= this.work) return false;
      const gone = this.time - this.since;
      const moment = gone > 4 * RESTLESS_FOR ? 5 * MOMENT : gone > RESTLESS_FOR ? 2 * MOMENT : MOMENT;
      const next = this.time + Math.min(moment, Math.max(BRIEFEST, gone / SHARE));
      this.sim.advance(time - this.time, () => this.time >= next || this.spent >= this.work);
      this.takeMoment();
    }
    return true;
  }

  /** Runs on until there's nothing new to see, for `least` at the least; or as far as `most`. */
  untilSteady({least = LEAST, leastWork = LEAST_WORK, most = Infinity} = {}): Stop {
    const spent = this.spent;
    for (;;) {
      const next = Math.min(LONGEST, Math.max(2e-4, (this.time - this.since) * LOOK_AFTER));
      if (this.time >= most - 1e-12) return "asked";
      if (!this.to(Math.min(most, this.since + next))) return "cut-short";
      this.look();
      if (this.steady && (this.time - this.since >= least || this.spent - spent > leastWork * this.work)) return this.steady;
      if (this.time - this.since >= (this.restless ? RESTLESS_FOR : LONGEST) - 1e-9) return "long-enough";
    }
  }

  private takeMoment() {
    const taken = this.sim.frame();
    const frame = {...taken, time: taken.time - this.start};
    const {time, seconds, lights, actions, pitches, amps} = frame;
    this.momentCount++;
    this.moments.push({time, seconds, lights, actions, pitches, given: Float64Array.from(this.circuit.supplyAmps, ([plus]) => -amps[plus])});
    for (const net of this.nets) {
      if (frame.low[net] < this.least[net]) this.least[net] = frame.low[net];
      if (frame.high[net] > this.most[net]) this.most[net] = frame.high[net];
    }
    this.last = frame;
    this.keepSpan(frame);
    this.watch(frame);
  }

  // Every net's voltage at every moment of a long run would be far too much to remember.
  private keepSpan(frame: SimulationFrame) {
    const {spans, since} = this;
    const before = spans[spans.length - 1];
    const gone = frame.time - since;
    if (before && before.time - before.seconds >= since - 1e-9 && before.seconds + frame.seconds <= gone / SPANS) spans[spans.length - 1] = together(before, frame);
    else spans.push(frame);
    if (spans.length < MANY_SPANS) return;
    const needed = spans.findIndex(({time}) => time >= since + gone / 2);
    spans.splice(0, needed);
  }

  // --- Whether it's steady ---

  /** Looks whether it has come to rest, or repeats itself, by the last half of the time since
   *  something was last worked: every net is still, or goes as far up and down in its one half as in
   *  the other, a few times at least. */
  look() {
    const {spans, since} = this;
    const span = this.time - since;
    let first = spans.length;
    while (first && spans[first - 1].time - spans[first - 1].seconds > since + span / 2 - 1e-9) first--;
    let middle = first;
    while (middle < spans.length && spans[middle].time < since + span * 0.75) middle++;
    this.steady = undefined;
    this.restless = false;
    this.slowest = Math.min(Infinity, ...this.waves);
    if (middle - first < 2 || spans.length - middle < 2 || this.slowest * span / 2 < REPEATS) return;
    const supply = Math.max(0, ...this.circuit.supplies.map(({volts}) => Math.abs(volts)));
    let repeats = this.waves.length > 0, uneven = false;
    for (const net of this.nets) {
      const before = this.reach(net, first, middle), after = this.reach(net, middle, spans.length);
      const swing = Math.max(before.high, after.high) - Math.min(before.low, after.low);
      const near = Math.max(NEAR * (this.most[net] - this.least[net]), NEAR_SUPPLY * supply, NEAR_LEAST);
      if (swing <= near) continue;
      const edge = near + EVEN * swing;
      const [low, high] = [after.low - before.low, after.high - before.high];
      const even = Math.abs(low) <= edge && Math.abs(high) <= edge;
      const hertz = Math.max(before.hertz, after.hertz);
      if (hertz) this.slowest = Math.min(this.slowest, hertz);
      // Still on its way somewhere, or too slow to say.
      if ((swing > UNCOUNTED && hertz * span / 2 < REPEATS) || (!even && low * high > 0 && Math.min(Math.abs(low), Math.abs(high)) > edge / 2)) {
        if (this.isFloating(net)) continue;
        return;
      }
      if (even) repeats = true;
      else uneven = true;
    }
    // A motor gains speed, or a servo turns, with nothing to see of it on the nets.
    for (let i = 0; i < this.circuit.actions.length; i++) {
      if (!/spin|angle/.test(this.circuit.actions[i].kind)) continue;
      const mean = (from: number, to: number) => spans.slice(from, to).reduce((sum, {actions}) => sum + actions[i], 0) / (to - from);
      const [before, after] = [mean(first, middle), mean(middle, spans.length)];
      if (Math.abs(after - before) > 2 * NEAR * Math.max(Math.abs(after), Math.abs(before), 1)) return;
    }
    if (uneven) this.restless = true;
    else this.steady = repeats ? "repeats" : "settled";
  }

  /** When to take its numbers: in the last half of the time since something was last worked, over
   *  whole cycles of what repeats the slowest. */
  window(): {from: number; to: number} {
    const to = this.time, half = (to - this.since) / 2;
    const cycles = this.steady === "repeats" && this.slowest < Infinity ? Math.floor(half * this.slowest + 1e-6) : 0;
    return {from: cycles ? to - cycles / this.slowest : to - half, to};
  }

  /** What everything did since a time, its numbers from another on: once it did what it goes on doing. */
  behaviours(since: number, from: number): Behaviour[] {
    const {circuit, spans} = this;
    const first = Math.max(0, spans.findIndex(({time}) => time > from + 1e-9));
    return behavioursOf(circuit, this.moments.filter(({time}) => time > since + 1e-9), from).map(item => {
      if (item.kind !== "light" || !item.on || item.hertz) return item;
      const reaches = circuit.parts[item.part].pins.map(({net}) => this.reach(net, first, spans.length));
      const flicker = reaches.find(({low, high, hertz}) => hertz > FLICKER && high - low > FLICKER_SWING)?.hertz;
      // It isn't seen to go on and off, however that came out.
      return flicker ? {...item, flicker, changes: item.changes.length > 2 ? [] : item.changes} : item;
    });
  }

  private isFloating(net: number): boolean {
    const {parts, nets} = this.circuit;
    return nets[net].pins.every(([part, pin]) => Math.abs(this.last?.amps[parts[part].amps[pin]] ?? 0) < FLOATING);
  }

  // How far a net went over some spans, and how many times a second.
  private reach(net: number, from: number, to: number): {low: number; high: number; hertz: number} {
    let low = Infinity, high = -Infinity, hertz = 0;
    for (let i = from; i < to; i++) {
      const span = this.spans[i];
      if (span.low[net] < low) low = span.low[net];
      if (span.high[net] > high) high = span.high[net];
      if (span.hertz[net] > hertz) hertz = span.hertz[net];
    }
    return {low, high, hertz};
  }

  // --- What's wrong with it ---

  /** Everything there is to say of it, the worst first, once the run is over. */
  notices(): RunNotice[] {
    const {last, circuit, time} = this;
    if (!last) return [];
    for (const notice of explain(circuit, this.steady ? {...last, strain: this.heatInTheEnd(last)} : last)) {
      const isOff = notice.kind === "low-supply" && this.wasOn.has(notice.part as number) && !this.on.has(notice.part as number);
      if (!isOff) this.keep(notice, last, 0);
    }
    return [...this.wrong.values()].map(({notice, last: until}) => ({...notice, ...(until < time - 1e-9 ? {until} : {})}))
      .sort((a, b) => LEVELS[a.level] - LEVELS[b.level] || a.from - b.from);
  }

  // What's too much for something right now, and chips whose supply falls short. What's so all the time (a
  // chip with no supply, a part there's no model of) is said once, at the end.
  private watch(frame: SimulationFrame) {
    const {needs} = this.circuit;
    const isShort = needs.some(({part}, i) => !frame.powered[i] && this.on.has(part));
    if (isShort || frame.strain.some(share => share > 1)) {
      for (const notice of explain(this.circuit, frame)) {
        // One that hasn't had its supply yet may still be waiting for a capacitor to charge.
        if (notice.kind === "low-supply" ? this.on.has(notice.part as number) : /short|overload|backwards/.test(notice.kind)) this.keep(notice, frame, frame.time - frame.seconds);
      }
    }
    needs.forEach(({part, least}, i) => {
      if (frame.powered[i]) {
        this.on.add(part);
        this.wasOn.add(part);
      } else if (frame.supplied[i] < SWITCHED_OFF * least && this.on.delete(part)) {
        // It was switched off: what it had on its way there was no fault.
        const key = keyOf({kind: "low-supply", part});
        if ((this.wrong.get(key)?.notice.from ?? -1) >= this.since - 1e-9) this.wrong.delete(key);
      }
    });
  }

  private keep(notice: SimulationNotice, frame: SimulationFrame, from: number) {
    const key = keyOf(notice);
    const how = this.severity(notice, frame);
    const kept = this.wrong.get(key);
    if (!kept) {
      this.wrong.set(key, {notice: {...notice, from}, how, last: this.time});
      return;
    }
    kept.last = this.time;
    if (how > kept.how) Object.assign(kept, {notice: {...notice, from: kept.notice.from}, how});
  }

  // How bad it is, to keep the words said at its worst.
  private severity({kind, part, supply}: SimulationNotice, frame: SimulationFrame): number {
    const {limits, needs} = this.circuit;
    if (kind === "low-supply") return -Math.min(...needs.flatMap((need, i) => need.part === part ? [frame.supplied[i] / need.least] : []));
    return Math.max(0, ...limits.flatMap((limit, i) => (part !== undefined ? limit.part === part : limit.supply === supply) ? [frame.strain[i]] : []));
  }

  // Heat takes a second or so to build up, and the run may have been shorter: what each part would come
  // to if it went on like this, from how far it got in the last half of the time.
  private heatInTheEnd(last: SimulationFrame): Float64Array {
    const strain = last.strain.slice();
    const middle = this.spans.find(({time}) => time >= (this.since + this.time) / 2);
    if (!middle || !(last.time > middle.time)) return strain;
    this.circuit.limits.forEach(({over}, i) => {
      if (over < 0.2) return;
      const kept = Math.exp((middle.time - last.time) / over);
      strain[i] = Math.max(0, (last.strain[i] - middle.strain[i] * kept) / (1 - kept));
    });
    return strain;
  }
}

// Two moments, one right after the other, as one.
function together(a: SimulationFrame, b: SimulationFrame): SimulationFrame {
  const seconds = a.seconds + b.seconds;
  const mean = (one: Float64Array, other: Float64Array) => one.map((value, i) => (value * a.seconds + other[i] * b.seconds) / seconds);
  return {
    ...b, seconds, volts: mean(a.volts, b.volts), amps: mean(a.amps, b.amps), actions: mean(a.actions, b.actions),
    low: a.low.map((value, i) => Math.min(value, b.low[i])), high: a.high.map((value, i) => Math.max(value, b.high[i])),
  };
}

// What tells a notice from the others: of what's taken for granted, a part may have several.
const keyOf = ({kind, part, supply, pin, text}: Pick<SimulationNotice, "kind" | "part" | "supply" | "pin"> & {text?: string}) => [kind, part, supply, pin, kind === "assumed" ? text : ""].join();
