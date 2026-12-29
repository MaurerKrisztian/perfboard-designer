import type {Capacitor, Circuit, Conductance, Inductor, Watch} from "./circuit";
import {type QuickGroup, QuickGroups} from "./quick";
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
//
// With programs in the circuit there's a third thing within a step: they run up to its end once it's
// worked out, together with what answers them at once (quick.ts). Where one changes something that takes
// time, the step is taken again to end there.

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
// How many times the voltages are tried for a step there's no other way for.
const PATIENT = 60;
// After a step that couldn't be settled, how many are taken warily: a circuit about to flip (two
// transistors that each switch the other) goes faster and faster until it has.
const WARY = 10;
// Every node has a little capacitance to the reference, as every real one does (in F): so over a
// short enough step no voltage moves far, and there's an answer to find, however a circuit is made.
const SPECK = 1e-12;
// The step it takes roughly when it can't follow a circuit at any: from the first of these, longer
// each time it happens in a row, up to the second. So time always goes on.
const ROUGH = [1e-11, 1e-4];
// How long a coil or a capacitor takes to have no say in what a supply gives, in s.
const LASTING = 1e-2;
// The longest step while programs run, in s.
const WITH_PROGRAMS = 4e-3;
// How far a node with nothing to hold it goes from one try to the next, in V.
const STRIDE = 10;
// How long a coil's most current counts for how closely it's followed, in s.
const LATELY = 1e-2;
// How many steps are taken with every little capacitance after one that had no answer without.
const WHOLE = 8;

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
  // What programs change that's over at once, when there are any.
  readonly quick?: QuickGroups;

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
  // What each node is given to make up for groups that are worked out on their own, in A.
  private readonly evened: Float64Array;
  private readonly imagined: Float64Array;
  // While programs run, the little capacitance of pins and wires is left out, as if it had long settled:
  // they change something every moment, and what's over in a few nanoseconds isn't worth following each
  // time. Unless a step has no answer that way: then so many are taken with it.
  private still = false;
  private whole = 0;
  /** With programs: whether that has all settled in the voltages there are now. */
  rested = false;
  private readonly minor: readonly Capacitor[];
  private readonly major: readonly Capacitor[];
  // The sources that vary.
  private readonly waves: readonly Conductance[];
  // Every device was last worked out for voltages the circuit isn't at.
  private astray = false;
  // Where the step tried starts, and how long it is.
  private triedFrom = 0;
  private tried = 0;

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
    [this.evened, this.imagined] = [vector(), vector()];
    this.waves = circuit.conductances.filter(({wave}) => wave);
    this.minor = circuit.capacitors.filter(({care}) => care === "minor");
    this.major = circuit.capacitors.filter(({care}) => care !== "minor");
    if (!circuit.processors.length) return;
    this.quick = new QuickGroups(circuit, this);
    this.longestStep = Math.min(this.longestStep, WITH_PROGRAMS);
    circuit.look = (node, time) => this.voltsAt(node, time);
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
    const {circuit, quick} = this;
    this.catchUp();
    circuit.by = undefined;
    quick?.refresh();

    // As long as it can be, but no further than the next thing that's due: with programs, those run up to
    // that and past it.
    let wanted = Math.min(this.step, this.longestStep);
    for (const {follows} of this.waves) if (follows < wanted) wanted = follows;
    const due = quick ? limit : Math.min(limit, circuit.nextTimer);
    const left = due - this.time;
    let h = Math.max(SHORTEST, left > wanted && left < 1.5 * wanted ? left / 2 : Math.min(wanted, left));
    let cut = h < wanted;
    let lost = false;
    let error = 0;
    let crossings = 0;
    this.still = !!quick && this.whole === 0;
    for (let tries = 0; ; tries++) {
      if (!this.tryStep(h)) {
        if (this.still) {
          this.still = false;
          this.whole = WHOLE;
          h = Math.min(h, EDGE);
          continue;
        }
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

    let end = h >= left ? due : this.time + h;
    if (quick) {
      this.triedFrom = this.time;
      this.tried = h;
      const got = quick.run(end);
      if (got < end) {
        // Something has to change on the way: the same again, but only that far.
        end = got;
        h = got - this.time;
        cut = true;
        if (h <= SHORTEST) {
          this.arrive();
          circuit.makeChanges();
          return;
        }
        // What changed meanwhile is looked for from where it is by now, and for longer if need be: there's
        // no going back to a shorter step.
        quick.ready();
        if (!this.tryStep(h, true)) this.takeRoughly(h);
      }
      if (this.whole) this.whole--;
    }

    // It's right: the circuit is there now.
    this.rested = this.still;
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
      item.peak = Math.max(Math.abs(item.amps), item.peak * Math.max(0, 1 - h / LATELY));
    }
    for (const device of circuit.devices) device.keep();
    // There to the last digit, rather than a hair before it.
    circuit.time = end;
    this.steps++;
    this.arrive();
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
    circuit.makeChanges();
  }

  // --- With programs ---

  // What the groups changed while the programs ran ahead, in the voltages the circuit has got to.
  private arrive() {
    const {quick, circuit} = this;
    if (!quick) return;
    quick.arrived();
    if (this.astray) for (const device of circuit.devices) device.follow(this.volts);
    this.astray = false;
  }

  /** A group's nodes have other voltages than the last step gave them. */
  put({nodes, strays, devices}: QuickGroup) {
    const {volts, trend, bend} = this;
    for (const node of nodes) trend[node] = bend[node] = 0;
    for (const item of strays) {
      item.volts = volts[item.a.node] - volts[item.b.node];
      item.slope = 0;
    }
    for (const device of devices) device.follow(volts);
  }

  /** What a node's voltage is at a time within the step tried, for a program that has got there. */
  private voltsAt(node: number, time: number): number {
    const {volts, trial, circuit, quick, triedFrom, tried} = this;
    if (!circuit.ahead || quick?.groupOf(node)) return volts[node];
    const share = Math.max(0, Math.min(1, (time - triedFrom) / tried));
    return volts[node] + (trial[node] - volts[node]) * share;
  }

  /** Where everything would come to rest right now, with every switch as it is: the capacitors' voltages
   *  and the inductors' currents as they are, and what little capacitance pins have left out. */
  imagine(): Float64Array | undefined {
    const {circuit, imagined, guess} = this;
    this.astray = true;
    this.start();
    guess.set(this.volts);
    if (this.solveStage(this.time, MOMENT, guess, imagined, 50, {still: true})) return imagined;
    for (const device of circuit.devices) device.changed();
    return undefined;
  }

  /** What each node gives way for each amp taken from it, at once or in the long run, in ohms. */
  ohms(): Float64Array {
    const {circuit, system, spare} = this;
    const ohms = new Float64Array(circuit.nodes);
    for (const gh of [LASTING, MOMENT]) {
      if (!this.refactor(gh)) return ohms.fill(Infinity, 1);
      for (let node = 1; node < circuit.nodes; node++) {
        system.rhs.fill(0);
        system.rhs[node] = 1;
        system.solve(spare);
        ohms[node] = Math.max(ohms[node], Math.abs(spare[node]));
      }
    }
    return ohms;
  }

  /** Has the equations ready for how the circuit is right now. */
  refactor(gh = MOMENT): boolean {
    const {circuit, system, volts} = this;
    this.loadLinear(gh, true);
    system.values.set(this.linear);
    for (const device of circuit.devices) {
      device.follow(volts);
      device.stamp(volts, system.values, system.rhs);
    }
    return system.factor();
  }

  /** How much each of these nodes goes with each of these supplies when that moves, a row a node: from
   *  the equations as they were last solved. */
  sharesOf(nodes: number[], supplies: number[]): Float64Array {
    const {system, spare} = this;
    const count = supplies.length;
    const shares = new Float64Array(nodes.length * count);
    // Where the supplies, and the nodes, go for an amp let in at each supply.
    const rows = supplies.map(supply => {
      system.rhs.fill(0);
      system.rhs[supply] = 1;
      system.solve(spare);
      return [...supplies, ...nodes].map(node => spare[node]);
    });
    if (!eliminate(rows, count)) return shares;
    for (let i = 0; i < nodes.length; i++) for (let k = 0; k < count; k++) shares[i * count + k] = rows[k][count + i];
    return shares;
  }

  /** Makes up for what groups take now by what they take on average. */
  evenOut(groups: readonly QuickGroup[]) {
    const {evened} = this;
    evened.fill(0);
    for (const {loads, state, average, supplies} of groups) {
      if (loads && state) for (let i = 0; i < supplies.length; i++) evened[supplies[i]] += state.amps[i] - average[i];
    }
  }

  // --- One step tried ---

  // The first step after a jump: a plain backward one, in which what's too fast to follow (a pin's
  // own capacitance) settles at once, where the two stages would have it overshoot a little.
  private tryFirstStep(h: number, roughly = false, patient = false): boolean {
    const {circuit, volts, half, trial, guess} = this;
    this.start();
    guess.set(volts);
    if (!this.solveStage(this.time + h, h, guess, trial, roughly || patient ? PATIENT : 20, {roughly, still: this.still})) return false;
    for (const item of this.followed) {
      item.slope2 = charging(item, trial, h);
      item.next = item.base + h * item.slope2;
    }
    this.settleMinor(trial);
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

  // `patient`: it's worth many tries, as it can't be made any shorter.
  private tryStep(h: number, patient = false): boolean {
    if (this.fresh) return this.tryFirstStep(h, false, patient);
    const {circuit, volts, half, trial, guess, trend, bend, bases, lastStep} = this;
    const gh = GAMMA * h;
    this.start();
    // As it was going, and bending, over the last step: but no more bent than gone.
    const ahead = (lastStep + gh) / 2;
    for (let i = 1; i < volts.length; i++) {
      const going = Math.abs(trend[i]);
      guess[i] = volts[i] + (trend[i] + Math.max(-going, Math.min(going, bend[i] * ahead))) * gh;
    }
    const {still, followed} = this;
    const most = patient ? PATIENT : still ? 25 : 10;
    if (!this.solveStage(this.time + gh, gh, guess, half, most, {still})) return false;
    for (const item of followed) {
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
    if (!this.solveStage(this.time + h, gh, guess, trial, most, {still})) return false;
    for (const item of followed) {
      item.slope2 = charging(item, trial, gh);
      item.next = item.base + gh * item.slope2;
    }
    this.settleMinor(trial);
    for (const item of circuit.inductors) {
      item.slope2 = building(item, trial, gh);
      item.next = item.base + gh * item.slope2;
    }
    return true;
  }

  // The capacitors a step works out: not those that have long settled at its end.
  private get followed(): readonly Capacitor[] {
    return this.still ? this.major : this.circuit.capacitors;
  }

  private settleMinor(volts: Float64Array) {
    if (!this.still) return;
    for (const item of this.minor) {
      item.next = volts[item.a.node] - volts[item.b.node];
      item.slope2 = 0;
    }
  }

  // How far off the step tried was, as a share of what's allowed.
  private stepError(h: number): number {
    const {relative, absolute, fresh, quick} = this;
    const first = 1 / GAMMA, middle = 1 / (GAMMA * (1 - GAMMA)), last = 1 / (1 - GAMMA);
    const scale = ERROR_SHARE * h;
    const edge = this.time + h <= this.jumpedAt + EDGE;
    let worst = 0;
    for (const item of this.followed) {
      const {care} = item;
      if (edge && care === "minor") continue;
      const off = fresh ? h / 2 * Math.abs(item.slope2 - item.slope) : scale * Math.abs(item.slope * first - item.slope1 * middle + item.slope2 * last);
      const size = Math.max(Math.abs(item.volts), Math.abs(item.next));
      const allowed = care === "close" ? relative * size + absolute : care === "fair" ? 20 * relative * size + 200 * absolute : 40 * relative * size + 400 * absolute;
      if (off > worst * allowed) worst = off / allowed;
    }
    for (const item of this.circuit.inductors) {
      const off = fresh ? h / 2 * Math.abs(item.slope2 - item.slope) : scale * Math.abs(item.slope * first - item.slope1 * middle + item.slope2 * last);
      // A motor's current that's switched by a program dies away through its diode each time: how it does
      // in its last microamps is left out.
      const size = quick ? item.peak : Math.max(Math.abs(item.amps), Math.abs(item.next));
      const allowed = 2 * relative * size + 1e-6;
      if (off > worst * allowed) worst = off / allowed;
    }
    return worst;
  }

  // Solves the circuit at `time`, its capacitors and inductors `gh` on from their bases. `roughly`:
  // with the middle of its tries for an answer, when they never come together. `still`: with the little
  // capacitance of pins and wires left out, as if it had long settled.
  private solveStage(
    time: number, gh: number, start: Float64Array, out: Float64Array, most = 10, {roughly = false, still = false}: {roughly?: boolean; still?: boolean} = {},
  ): boolean {
    const {circuit, system, linear, linearRhs} = this;
    this.loadLinear(gh, still);
    this.loadSources(time, gh, still);
    const {values, rhs} = system;
    const from = this.spare;
    from.set(start);
    // Whether `from` is the last answer, rather than somewhere on the way to it.
    let answer = false;
    // How far the last tries were from the ones before.
    let gap = Infinity, nearing = 0;
    for (let round = 0; ; round++) {
      values.set(linear);
      rhs.set(linearRhs);
      let right = true;
      for (const device of circuit.devices) if (!device.stamp(from, values, rhs, round > 0)) right = false;
      if (right && answer) return this.finite(out);
      if (round === most) break;
      this.solves++;
      if (!system.factor()) return false;
      system.solve(out);
      // With nothing to hold a node, a coil's current would have it a thousand volts up at the second
      // try, and what should catch it there has let go by then: so it goes there in strides.
      if (still && this.stride(from, out)) {
        answer = false;
        continue;
      }
      // Going back and forth between two answers, rather than ever nearer to one: meet halfway, or ever
      // nearer to their middle.
      const far = this.apart(from, out);
      nearing = far < 0.6 * gap ? nearing + 1 : 0;
      gap = far;
      const share = roughly ? 4 / (4 + round) : round > 6 && nearing < 2 ? 0.5 : 1;
      answer = share === 1 || this.near(from, out);
      if (answer) from.set(out);
      else for (let i = 1; i < from.length; i++) from[i] += (out[i] - from[i]) * share;
      if (round > 3 && !this.finite(from)) return false;
    }
    if (roughly) out.set(from);
    return roughly;
  }

  // Moves the voltages on, each no more than a stride. Returns whether any had further to go.
  private stride(from: Float64Array, to: Float64Array): boolean {
    let far = false;
    for (let i = 1; i < from.length; i++) if (!(Math.abs(to[i] - from[i]) <= STRIDE)) far = true;
    if (far) for (let i = 1; i < from.length; i++) from[i] += Math.max(-STRIDE, Math.min(STRIDE, to[i] - from[i]));
    return far;
  }

  private apart(from: Float64Array, to: Float64Array): number {
    let most = 0;
    for (let i = 1; i < from.length; i++) most = Math.max(most, Math.abs(to[i] - from[i]));
    return most;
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
  private loadLinear(gh: number, still = false) {
    const {circuit, linear, conductanceSlots, capacitorSlots, inductorSlots} = this;
    const kind = still ? -gh : gh;
    if (kind === this.linearFor && !circuit.stale) return;
    this.linearFor = kind;
    circuit.stale = false;
    linear.fill(0);
    const leak = 1e-12 + (still ? 0 : SPECK / gh);
    for (const slot of this.diagonal) linear[slot] += leak;
    const {conductances, capacitors, inductors} = circuit;
    for (let i = 0; i < conductances.length; i++) join(linear, conductanceSlots, 4 * i, conductances[i].siemens);
    for (let i = 0; i < capacitors.length; i++) {
      const {care, ohms, farads} = capacitors[i];
      if (!still || care !== "minor") join(linear, capacitorSlots, 4 * i, 1 / (ohms + gh / farads));
    }
    for (let i = 0; i < inductors.length; i++) join(linear, inductorSlots, 4 * i, 1 / (inductors[i].ohms + inductors[i].henries / gh));
  }

  private loadSources(time: number, gh: number, still = false) {
    const {circuit, linearRhs: rhs, bases, evened} = this;
    const speck = still ? 0 : SPECK / gh;
    for (let i = 1; i < rhs.length; i++) rhs[i] = speck * bases[i] + evened[i];
    for (const item of circuit.conductances) {
      if (item.wave) item.volts = item.wave(time);
      if (item.volts === 0) continue;
      const amps = item.volts * item.siemens;
      rhs[item.a.node] += amps;
      rhs[item.b.node] -= amps;
    }
    for (const item of circuit.capacitors) {
      if (still && item.care === "minor") continue;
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
    const {circuit, quick} = this;
    this.start();
    for (const device of circuit.devices) device.changed();
    this.guess.set(this.volts);
    // With programs that change something every moment, what's over in a few nanoseconds isn't followed.
    const still = !!quick && this.solveStage(this.time, MOMENT, this.guess, this.trial, 50, {still: true});
    this.rested = still;
    if (quick && !still) this.guess.set(this.volts);
    if (!still && !this.solveStage(this.time, MOMENT, this.guess, this.trial, 50) && !this.solveGently()) {
      this.troubles++;
    } else {
      const settled = this.trial;
      this.trial = this.volts;
      this.volts = settled;
      for (const item of circuit.capacitors) {
        if (still && item.care === "minor") {
          item.volts = settled[item.a.node] - settled[item.b.node];
          item.slope = 0;
        } else {
          item.slope = charging(item, settled, MOMENT);
        }
      }
      for (const item of circuit.inductors) item.slope = building(item, settled, MOMENT);
      for (const device of circuit.devices) device.keep();
      quick?.settled();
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

// Solves for `count` unknowns at once, for as many right-hand sides as the rows go on with: they're what
// the rows are left with. False when there's no answer.
function eliminate(rows: number[][], count: number): boolean {
  for (let k = 0; k < count; k++) {
    let best = k;
    for (let r = k + 1; r < count; r++) if (Math.abs(rows[r][k]) > Math.abs(rows[best][k])) best = r;
    [rows[k], rows[best]] = [rows[best], rows[k]];
    const pivot = rows[k][k];
    if (!(Math.abs(pivot) > 1e-12)) return false;
    rows[k] = rows[k].map(value => value / pivot);
    for (let r = 0; r < count; r++) {
      if (r === k) continue;
      const factor = rows[r][k];
      if (factor) rows[r] = rows[r].map((value, i) => value - factor * rows[k][i]);
    }
  }
  return true;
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
