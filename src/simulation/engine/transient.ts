import type {Capacitor, Circuit, Inductor, Watch} from "./circuit";
import {SparseSystem} from "./sparse-system";

// Works a circuit out as time goes on: the voltage of every node, one step after another, each step
// as long as it can be while staying right.
//
// Within a step the capacitors and inductors are followed by a two-stage method (Alexander's SDIRK2)
// that's exact to the second order, damps what's too fast to follow instead of ringing with it, and
// needs nothing about how things were changing before the step: so it goes straight on after a contact
// closes or a chip's output flips. How far off a step was is worked out from how its slopes bend, and
// sets how long the next one is: a slow curve takes a few long steps, an edge many short ones.
//
// What happens in between steps is found in time, not at the next step: when a watched value (a
// timer chip's threshold, a gate's input) changes side within a step, the step is taken again to end
// just where it does. So a blinker's rate doesn't depend on how long the steps are.

// The method's one number: each stage is a step of this share of the whole.
const GAMMA = 1 - Math.SQRT1_2;
const CARRY = (1 - GAMMA) / GAMMA;
// What turns the bend of the slopes into the step's error (exact for a circuit in proportion).
const ERROR_SHARE = 0.1381;
// The moment after a jump: long enough to work out, too short for anything to charge.
const MOMENT = 1e-9;
// What a wire or a pin's own capacitance does in this long after a jump isn't followed: it's there
// by its end.
const EDGE = 2e-6;
const SHORTEST = 1e-13;
const MOST_TRIES = 40;
// After a step that couldn't be settled, how many are taken warily: a circuit about to flip (two
// transistors that each switch the other) goes faster and faster until it has.
const WARY = 10;
// Every node has a little capacitance to the reference, as every real one does (in F): so over a
// short enough step no voltage moves far, and there's an answer to find, however a circuit is made.
const SPECK = 1e-12;
// The step it takes roughly when it can't follow a circuit at any: from the first of these, longer
// each time it happens in a row, up to the second. So time always goes on.
const ROUGH = [1e-11, 1e-4];

export interface TransientOptions {
  // How far off a step may be: a share of the voltage, and this much on top, in V.
  relative?: number;
  absolute?: number;
  // The longest step to take, in s.
  longestStep?: number;
}

export class Transient {
  // Each node's voltage now.
  volts: Float64Array;
  longestStep: number;
  // Counts, for how hard it's working: steps taken, and times the equations were solved.
  steps = 0;
  solves = 0;
  // Moments it couldn't follow the circuit and went on from a rough answer.
  troubles = 0;
  // Runs after each step, with how long it was.
  onStep?: (seconds: number) => void;
  // Runs once the moment right after a jump is worked out: the voltages may be quite other ones.
  onJump?: () => void;

  private readonly system: SparseSystem;
  private readonly linear: Float64Array;
  private readonly linearRhs: Float64Array;
  private linearFor = NaN;
  // Where each node and each element goes in the equations.
  private readonly diagonal: Int32Array;
  private readonly conductanceSlots: Int32Array;
  private readonly capacitorSlots: Int32Array;
  private readonly inductorSlots: Int32Array;
  private half: Float64Array;
  private trial: Float64Array;
  private guess: Float64Array;
  private spare: Float64Array;
  // What each node's own capacitance is worked out from in a stage.
  private readonly bases: Float64Array;
  // How the voltages were changing over the last step, and how that was changing, for a first guess
  // at the next.
  private readonly trend: Float64Array;
  private readonly bend: Float64Array;
  private lastStep = 0;
  private step = 1e-6;
  // The first step that was right after the last jump: about right after the next.
  private stepAfterJump = 1e-7;
  private fresh = true;
  private jumpedAt = -1;
  private wary = 0;
  private rough = ROUGH[0];
  private readonly relative: number;
  private readonly absolute: number;

  constructor(private readonly circuit: Circuit, options: TransientOptions = {}) {
    this.relative = options.relative ?? 1.5e-3;
    this.absolute = options.absolute ?? 1e-4;
    this.longestStep = options.longestStep ?? 0.05;
    const size = circuit.nodes - 1;
    const system = this.system = new SparseSystem(size);
    const pair = (a: number, b: number) => [system.slot(a, a), system.slot(b, b), system.slot(a, b), system.slot(b, a)];
    // Every node leaks a little to the reference, so one joined to nothing has a voltage too.
    this.diagonal = Int32Array.from({length: size}, (_, i) => system.slot(i + 1, i + 1));
    this.conductanceSlots = Int32Array.from(circuit.conductances.flatMap(item => pair(item.a.node, item.b.node)));
    this.capacitorSlots = Int32Array.from(circuit.capacitors.flatMap(item => pair(item.a.node, item.b.node)));
    this.inductorSlots = Int32Array.from(circuit.inductors.flatMap(item => pair(item.a.node, item.b.node)));
    for (const device of circuit.devices) device.prepare(system);
    system.freeze();
    this.linear = new Float64Array(system.values.length);
    this.linearRhs = new Float64Array(size + 1);
    const vector = () => new Float64Array(size + 1);
    [this.volts, this.half, this.trial, this.guess, this.spare] = [vector(), vector(), vector(), vector(), vector()];
    [this.trend, this.bend, this.bases] = [vector(), vector(), vector()];
  }

  /** How far it has run. */
  get time(): number {
    return this.circuit.time;
  }

  /** Goes on to `time`, or until `enough` says to stop. Returns whether it got there. */
  advance(time: number, enough?: () => boolean): boolean {
    while (this.time < time - 1e-15) {
      this.take(time);
      if (enough?.()) return this.time >= time - 1e-15;
    }
    return true;
  }

  /** Works out where everything is at this very moment, if anything has jumped: the supplies coming
   *  on at the start, a switch thrown. A step does so first of all by itself. */
  catchUp() {
    const {circuit} = this;
    for (let round = 0; ; round++) {
      circuit.runTimers();
      if (!circuit.jumped) return;
      circuit.jumped = false;
      this.settle();
      // What the jump set off at once: a gate whose input it changed. A ring of them that never
      // comes to rest is left for the time their outputs take.
      if (!this.tellWatches(this.volts) || round > 12) return;
    }
  }

  // One step, no further than `limit`.
  private take(limit: number) {
    const {circuit} = this;
    this.catchUp();

    // As long as it can be, but no further than the next thing that's due.
    const wanted = Math.min(this.step, this.longestStep, circuit.longestStep);
    const due = Math.min(limit, circuit.nextTimer);
    const left = due - this.time;
    let h = Math.max(SHORTEST, left > wanted && left < 1.5 * wanted ? left / 2 : Math.min(wanted, left));
    let cut = h < wanted;
    let lost = false;
    let error = 0;
    let crossings = 0;
    for (let tries = 0; ; tries++) {
      if (!this.tryStep(h)) {
        lost = true;
        if (h > this.rough && tries < MOST_TRIES) {
          h = Math.max(this.rough, h / 4);
          continue;
        }
        h = Math.max(SHORTEST, Math.min(this.rough, left));
        this.takeRoughly(h);
        break;
      }
      error = this.stepError(h);
      if (error > 1 && h > 1e-12 && tries < MOST_TRIES) {
        h *= Math.max(0.1, Math.min(0.7, 0.9 * Math.pow(error, error > 5 ? -1 / 2 : -1 / 3)));
        cut = false;
        continue;
      }
      if (h > MOMENT && crossings < 12) {
        const share = this.crossingWithin();
        if (share < 1) {
          crossings++;
          h = Math.max(MOMENT, h * share);
          cut = true;
          continue;
        }
      }
      this.rough = Math.max(ROUGH[0], this.rough / 2);
      break;
    }

    // It's right: the circuit is there now.
    const {volts, trial, trend, bend, lastStep} = this;
    let faster = 1;
    for (let i = 1; i < volts.length; i++) {
      const slope = (trial[i] - volts[i]) / h;
      if (this.wary && Math.abs(slope) * h > 1e-3) faster = Math.max(faster, Math.min(4, Math.abs(slope / trend[i])));
      bend[i] = lastStep ? 2 * (slope - trend[i]) / (h + lastStep) : 0;
      trend[i] = slope;
    }
    this.lastStep = h;
    this.volts = trial;
    this.trial = volts;
    for (const item of circuit.capacitors) {
      item.volts = item.next;
      item.slope = item.slope2;
    }
    for (const item of circuit.inductors) {
      item.amps = item.next;
      item.slope = item.slope2;
    }
    for (const device of circuit.devices) device.keep();
    // There to the last digit, rather than a hair before it.
    circuit.time = h >= left ? due : this.time + h;
    this.steps++;
    if (this.fresh) {
      this.stepAfterJump = Math.max(MOMENT, Math.min(1e-3, h));
      this.fresh = false;
    }
    const next = h * Math.min(8, 0.9 * Math.pow(Math.max(error, 1e-9), -1 / 3));
    // One cut short for something due says little about how long they can be.
    this.wary = lost ? WARY : Math.max(0, this.wary - 1);
    this.step = this.wary ? Math.min(next, 1.5 * h / faster) : cut ? Math.max(next, Math.min(this.step, 8 * h)) : next;
    this.onStep?.(h);
    this.tellWatches(this.volts);
  }

  // --- One step tried ---

  // The first step after a jump: a plain backward one, in which what's too fast to follow (a pin's
  // own capacitance) settles at once, where the two stages would have it overshoot a little.
  private tryFirstStep(h: number, roughly = false): boolean {
    const {circuit, volts, half, trial, guess} = this;
    this.start();
    guess.set(volts);
    if (!this.solveStage(this.time + h, h, guess, trial, roughly ? 60 : 20, roughly)) return false;
    for (const item of circuit.capacitors) {
      item.slope2 = charging(item, trial, h);
      item.next = item.base + h * item.slope2;
    }
    for (const item of circuit.inductors) {
      item.slope2 = building(item, trial, h);
      item.next = item.base + h * item.slope2;
    }
    // Where it is a stage in, for finding what's crossed.
    for (let i = 1; i < volts.length; i++) half[i] = volts[i] + GAMMA * (trial[i] - volts[i]);
    return true;
  }

  // Every stage's capacitors, inductors and nodes are worked out from where they are now.
  private start() {
    const {circuit, bases, volts} = this;
    for (const device of circuit.devices) device.back();
    for (const item of circuit.capacitors) item.base = item.volts;
    for (const item of circuit.inductors) item.base = item.amps;
    bases.set(volts);
  }

  // A moment it can't settle however short the step, which a circuit goes back and forth in: it
  // goes on from the middle of what it goes between, which is what such a circuit comes to.
  private takeRoughly(h: number) {
    this.troubles++;
    this.rough = Math.min(ROUGH[1], this.rough * 4);
    if (this.tryFirstStep(h, true)) return;
    // Not even that: everything stays where it is.
    this.trial.set(this.volts);
    for (const item of this.circuit.capacitors) [item.next, item.slope2] = [item.volts, 0];
    for (const item of this.circuit.inductors) [item.next, item.slope2] = [item.amps, 0];
  }

  private tryStep(h: number): boolean {
    if (this.fresh) return this.tryFirstStep(h);
    const {circuit, volts, half, trial, guess, trend, bend, bases, lastStep} = this;
    const gh = GAMMA * h;
    this.start();
    // As it was going, and bending, over the last step: but no more bent than gone.
    const ahead = (lastStep + gh) / 2;
    for (let i = 1; i < volts.length; i++) {
      const going = Math.abs(trend[i]);
      guess[i] = volts[i] + (trend[i] + Math.max(-going, Math.min(going, bend[i] * ahead))) * gh;
    }
    if (!this.solveStage(this.time + gh, gh, guess, half)) return false;
    for (const item of circuit.capacitors) {
      item.slope1 = charging(item, half, gh);
      item.base = item.volts + CARRY * gh * item.slope1;
    }
    for (const item of circuit.inductors) {
      item.slope1 = building(item, half, gh);
      item.base = item.amps + CARRY * gh * item.slope1;
    }
    for (let i = 1; i < volts.length; i++) {
      const gone = half[i] - volts[i];
      bases[i] = volts[i] + CARRY * gone;
      const going = Math.abs(gone / GAMMA);
      guess[i] = volts[i] + gone / GAMMA + Math.max(-going, Math.min(going, bend[i] * h * h * (1 - GAMMA) / 2));
    }
    if (!this.solveStage(this.time + h, gh, guess, trial)) return false;
    for (const item of circuit.capacitors) {
      item.slope2 = charging(item, trial, gh);
      item.next = item.base + gh * item.slope2;
    }
    for (const item of circuit.inductors) {
      item.slope2 = building(item, trial, gh);
      item.next = item.base + gh * item.slope2;
    }
    return true;
  }

  // How far off the step tried was, as a share of what's allowed.
  private stepError(h: number): number {
    const {relative, absolute, fresh} = this;
    const first = 1 / GAMMA, middle = 1 / (GAMMA * (1 - GAMMA)), last = 1 / (1 - GAMMA);
    const scale = ERROR_SHARE * h;
    const edge = this.time + h <= this.jumpedAt + EDGE;
    let worst = 0;
    for (const item of this.circuit.capacitors) {
      const {care} = item;
      if (edge && care === "minor") continue;
      const off = fresh ? h / 2 * Math.abs(item.slope2 - item.slope) : scale * Math.abs(item.slope * first - item.slope1 * middle + item.slope2 * last);
      const size = Math.max(Math.abs(item.volts), Math.abs(item.next));
      const allowed = care === "close" ? relative * size + absolute : care === "fair" ? 20 * relative * size + 200 * absolute : 40 * relative * size + 400 * absolute;
      if (off > worst * allowed) worst = off / allowed;
    }
    for (const item of this.circuit.inductors) {
      const off = fresh ? h / 2 * Math.abs(item.slope2 - item.slope) : scale * Math.abs(item.slope * first - item.slope1 * middle + item.slope2 * last);
      const allowed = 2 * relative * Math.max(Math.abs(item.amps), Math.abs(item.next)) + 1e-6;
      if (off > worst * allowed) worst = off / allowed;
    }
    return worst;
  }

  // Solves the circuit at `time`, its capacitors and inductors `gh` on from their bases. `roughly`:
  // with the middle of its tries for an answer, when they never come together.
  private solveStage(time: number, gh: number, start: Float64Array, out: Float64Array, most = 10, roughly = false): boolean {
    const {circuit, system, linear, linearRhs} = this;
    this.loadLinear(gh);
    this.loadSources(time, gh);
    const {values, rhs} = system;
    const from = this.spare;
    from.set(start);
    // Whether `from` is the last answer, rather than somewhere on the way to it.
    let answer = false;
    for (let round = 0; ; round++) {
      values.set(linear);
      rhs.set(linearRhs);
      let right = true;
      for (const device of circuit.devices) if (!device.stamp(from, values, rhs)) right = false;
      if (right && answer) return this.finite(out);
      if (round === most) break;
      this.solves++;
      if (!system.factor()) return false;
      system.solve(out);
      // Going back and forth between two answers: meet halfway, or ever nearer to their middle.
      const share = roughly ? 4 / (4 + round) : round > 6 ? 0.5 : 1;
      answer = share === 1 || this.near(from, out);
      if (answer) from.set(out);
      else for (let i = 1; i < from.length; i++) from[i] += (out[i] - from[i]) * share;
      if (round > 3 && !this.finite(from)) return false;
    }
    if (roughly) out.set(from);
    return roughly;
  }

  private near(from: Float64Array, to: Float64Array): boolean {
    for (let i = 1; i < from.length; i++) if (!(Math.abs(to[i] - from[i]) <= 2e-5 + 1e-4 * Math.abs(to[i]))) return false;
    return true;
  }

  private finite(volts: Float64Array): boolean {
    let sum = 0;
    for (let i = 1; i < volts.length; i++) sum += volts[i];
    return Number.isFinite(sum);
  }

  // The part of the equations that's in proportion, for steps of this length.
  private loadLinear(gh: number) {
    const {circuit, linear, conductanceSlots, capacitorSlots, inductorSlots} = this;
    if (gh === this.linearFor && !circuit.stale) return;
    this.linearFor = gh;
    circuit.stale = false;
    linear.fill(0);
    const leak = 1e-12 + SPECK / gh;
    for (const slot of this.diagonal) linear[slot] += leak;
    const {conductances, capacitors, inductors} = circuit;
    for (let i = 0; i < conductances.length; i++) join(linear, conductanceSlots, 4 * i, conductances[i].siemens);
    for (let i = 0; i < capacitors.length; i++) join(linear, capacitorSlots, 4 * i, 1 / (capacitors[i].ohms + gh / capacitors[i].farads));
    for (let i = 0; i < inductors.length; i++) join(linear, inductorSlots, 4 * i, 1 / (inductors[i].ohms + inductors[i].henries / gh));
  }

  private loadSources(time: number, gh: number) {
    const {circuit, linearRhs: rhs, bases} = this;
    for (let i = 1; i < rhs.length; i++) rhs[i] = SPECK / gh * bases[i];
    for (const item of circuit.conductances) {
      if (item.wave) item.volts = item.wave(time);
      if (item.volts === 0) continue;
      const amps = item.volts * item.siemens;
      rhs[item.a.node] += amps;
      rhs[item.b.node] -= amps;
    }
    for (const item of circuit.capacitors) {
      const amps = item.base / (item.ohms + gh / item.farads);
      rhs[item.a.node] += amps;
      rhs[item.b.node] -= amps;
    }
    for (const item of circuit.inductors) {
      const amps = item.base / (1 + item.ohms * gh / item.henries);
      rhs[item.a.node] -= amps;
      rhs[item.b.node] += amps;
    }
  }

  // --- What happens in between ---

  // The voltages right after a jump: the capacitors' voltages and the inductors' currents are as
  // they were, and everything else is where they put it.
  private settle() {
    const {circuit} = this;
    this.start();
    for (const device of circuit.devices) device.changed();
    this.guess.set(this.volts);
    if (!this.solveStage(this.time, MOMENT, this.guess, this.trial, 50) && !this.solveGently()) {
      this.troubles++;
    } else {
      const settled = this.trial;
      this.trial = this.volts;
      this.volts = settled;
      for (const item of circuit.capacitors) item.slope = charging(item, settled, MOMENT);
      for (const item of circuit.inductors) item.slope = building(item, settled, MOMENT);
      for (const device of circuit.devices) device.keep();
    }
    this.trend.fill(0);
    this.bend.fill(0);
    this.lastStep = 0;
    this.step = Math.min(this.step, Math.max(EDGE, 2 * this.stepAfterJump));
    this.fresh = true;
    this.jumpedAt = this.time;
    this.onJump?.();
  }

  // A jump the solver can't follow at once, a little at a time: every node held to the reference by
  // a strong leak first, then by weaker and weaker ones.
  private solveGently(): boolean {
    const {circuit, system, linear, linearRhs, trial} = this;
    trial.fill(0);
    const from = this.guess;
    from.fill(0);
    const extra = (siemens: number) => {
      this.linearFor = NaN;
      this.loadLinear(MOMENT);
      for (const slot of this.diagonal) linear[slot] += siemens;
    };
    for (let leak = 1; leak > 1e-13; leak /= 10) {
      extra(leak > 2e-13 ? leak : 0);
      this.loadSources(this.time, MOMENT);
      let done = false;
      for (let round = 0; round < 60 && !done; round++) {
        system.values.set(linear);
        system.rhs.set(linearRhs);
        done = round > 0;
        for (const device of circuit.devices) if (!device.stamp(from, system.values, system.rhs)) done = false;
        if (done) break;
        this.solves++;
        if (!system.factor()) return this.dropLinear(false);
        system.solve(trial);
        from.set(trial);
      }
      if (!done || !this.finite(trial)) return this.dropLinear(false);
    }
    return this.dropLinear(true);
  }

  private dropLinear(result: boolean): boolean {
    this.linearFor = NaN;
    return result;
  }

  // Where in the step tried the first watched value changes side, as a share of it (1: none does, or
  // it ends near enough to where it does).
  private crossingWithin(): number {
    const {volts, half, trial} = this;
    let first = 1;
    for (const watch of this.circuit.watches) {
      const end = watch.value(trial);
      if ((end > 0) === watch.positive || Math.abs(end) <= watch.slack) continue;
      const start = watch.value(volts);
      // Already past it at the start: it's told right after this step.
      if ((start > 0) !== watch.positive) continue;
      first = Math.min(first, crossing(start, watch.value(half), end, watch));
    }
    return first;
  }

  // Tells the watches that changed side. Returns whether any did.
  private tellWatches(volts: Float64Array): boolean {
    let told = false;
    for (const watch of this.circuit.watches) {
      const positive = watch.value(volts) > 0;
      if (positive === watch.positive) continue;
      watch.positive = positive;
      watch.changed(positive, this.time);
      told = true;
    }
    return told;
  }
}

// How fast a capacitor charges, and an inductor's current builds up, at the end of a stage `gh` long
// begun from its base, with these voltages at its ends.
const charging = (item: Capacitor, volts: Float64Array, gh: number) =>
  (volts[item.a.node] - volts[item.b.node] - item.base) / (item.ohms * item.farads + gh);
const building = (item: Inductor, volts: Float64Array, gh: number) =>
  (volts[item.a.node] - volts[item.b.node] - item.ohms * item.base) / (item.henries + item.ohms * gh);

// Adds a conductance between two nodes: to both their own places, and off the two between them.
function join(linear: Float64Array, slots: Int32Array, i: number, siemens: number) {
  linear[slots[i]] += siemens;
  linear[slots[i + 1]] += siemens;
  linear[slots[i + 2]] -= siemens;
  linear[slots[i + 3]] -= siemens;
}

// Where a curve through a watched value's start, its value a stage in and its end is just past
// nothing.
function crossing(start: number, middle: number, end: number, watch: Watch): number {
  // Past it by half of what counts as there, so the step ends on the other side.
  const aim = (watch.positive ? -0.5 : 0.5) * watch.slack;
  const a = start - aim, b = middle - aim, c = end - aim;
  // c is on the other side of nothing from a (it's past by more than the slack).
  const line = a / (a - c);
  // The parabola through the three, from the line: right for a value that charges in a curve.
  const bend = (b - a - GAMMA * (c - a)) / (GAMMA * (GAMMA - 1));
  const slope = c - a - bend;
  let share = line;
  for (let i = 0; i < 4; i++) {
    const value = a + share * (slope + bend * share);
    const rise = slope + 2 * bend * share;
    if (rise === 0) break;
    share -= value / rise;
  }
  return share > 0.001 && share < 0.999 ? share : Math.max(0.001, Math.min(0.999, line));
}
