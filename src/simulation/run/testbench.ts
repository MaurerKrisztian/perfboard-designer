import type {ProjectFile} from "../../project-file/project-file";
import type {SimulationSource} from "../netlist/netlist";
import type {Behaviour} from "./behaviour";
import {BenchRun, type RunNotice, type Stop} from "./bench-run";
import {withDeadEnds} from "./dead-ends";
import type {Trace} from "./measure";
import {CircuitNames, PlanError, readAt} from "./names";
import {meanOver, type NetReading, netReading, type Reading, Readings} from "./readings";
import {Simulation, type SimulationCircuit, type SimulationMemory, type SimulationSettings} from "./simulation";
import type {SignalWave} from "./sources";
import {type Quantity, readAction, readExpectation, readSubject, type Subject, type TestPlan, type TestStep} from "./test-plan";

// A test of a circuit: its supplies on, its switches and knobs worked as asked, and what came of it
// written down as facts, for whoever can't watch it: what every light, sound and motor did after each
// thing that was done, what the supplies gave, what was measured, whether that's what was expected,
// and everything that went wrong on the way. Plain data, in V, A, W, Hz and s, by the names on the
// circuit; the words are for whoever shows it.

export interface TestReport {
  source: SimulationSource;
  // How long it ran, in s of its own time, and why it stopped there.
  seconds: number;
  stopped: Stop;
  // Whether it was at rest, or did the same over and over, by the end.
  steady?: "settled" | "repeats";
  // From when on the numbers are taken: once it did what it goes on doing.
  from: number;
  // What it did from the start, and after each thing that was done to it.
  stages: TestStage[];
  supplies: SupplyReading[];
  measured: Reading[];
  checks: CheckResult[];
  notices: RunNotice[];
  // Every net that joins two pins or more.
  nets: NetReading[];
  // The work it took (bench-run.ts).
  work: number;
}

export interface TestStage {
  // What was done: nothing, at the start.
  did: Pick<TestStep, "set" | "to" | "kind" | "for">[];
  at: number;
  until: number;
  behaviours: Behaviour[];
}

export interface SupplyReading {
  name: string;
  volts: number;
  on: boolean;
  // What's left across it while it's giving, on average.
  left: number;
  // What it gives: on average, and at the most in any hundredth of a second.
  amps: number;
  most: number;
  // Nothing says its voltage: why it was taken to be that.
  assumed: boolean;
  why: string;
  wave?: SignalWave;
}

export interface CheckResult {
  of: string;
  what: Quantity;
  least?: number;
  most?: number;
  is?: string;
  // When it was measured, and what: nothing, when the run didn't get that far.
  from: number;
  to: number;
  got?: number | string;
  pass: boolean;
}

/** Something recorded as it went, to draw. */
export interface PlotTrace {
  name: string;
  unit: "V" | "A" | "W";
  trace: Trace;
}

export interface TestRun {
  report: TestReport;
  traces: PlotTrace[];
  // As it was left, to carry on with.
  bench: BenchRun;
  names: CircuitNames;
}

// How long one may be asked to run, in s.
const LONGEST = 3600;
// How much of the work may go into settling before a signal is put in; how many of its cycles are
// enough to see what comes of it, and for how long to hear what it sounds like.
const BEFORE_SIGNAL = 0.3;
const CYCLES = 12;
const HEARD = 0.2;

/** Runs a circuit through a test. `work` is how much it may take. `before`: what it remembers, for one
 *  that isn't to be switched on only now. Throws a PlanError for what can't be done as it's asked,
 *  before anything is run. */
export function runTest(project: ProjectFile, source: SimulationSource, settings: SimulationSettings, plan: TestPlan, work: number, before?: SimulationMemory): TestRun {
  const {seconds} = plan;
  if (seconds !== undefined && !(seconds > 0 && seconds <= LONGEST)) throw new PlanError(`\`seconds\` is how long to run, in s of the circuit's own time: more than 0, and ${LONGEST} at most.`);
  const asked = new CircuitNames(new Simulation(project, source, settings).circuit, project);
  const steps = (plan.actions ?? []).map((action, i) => readAt(`actions[${i}]`, () => readAction(asked, action)));
  const fromStart = steps.filter(step => step.at === 0 && step.for === undefined);

  const start = withSteps(settings, asked.circuit, fromStart);
  const quiet = before ? undefined : quieted(project, source, start, work);
  const spent = quiet?.spent ?? 0;
  const sim = new Simulation(project, source, start, before ?? quiet?.memory);
  const {circuit} = sim;
  const bench = new BenchRun(sim, work - spent);
  const names = new CircuitNames(circuit, project);
  const readings = new Readings(names, bench);
  const subjectsOf = (list: "measure" | "plot") => (plan[list] ?? []).map((text, i) => readAt(`${list}[${i}]`, () => {
    const subject = readSubject(names, text);
    readings.want(subject);
    return subject;
  }));
  const measured = subjectsOf("measure"), plotted = subjectsOf("plot");
  const checks = (plan.expect ?? []).map((item, i) => readAt(`expect[${i}]`, () => {
    const check = readExpectation(names, item);
    readings.want(check.subject, check.what);
    return check;
  }));

  // --- Running it ---

  const timeline = new Timeline(bench, seconds);
  const waves = circuit.supplies.flatMap(({wave, on}) => wave && on ? [wave.hertz] : []);
  const isHeard = circuit.actions.some(({kind}) => kind === "sound");
  const steady = waves.length ? {least: Math.max(CYCLES / Math.min(...waves), isHeard ? HEARD : 0), leastWork: 0.02} : {};
  const until = Math.max(0, ...checks.map(({from = 0, to = 0}) => Math.max(from, to)));
  if (seconds !== undefined && until > seconds) throw new PlanError(`Something is expected at ${until} s, but it only runs for ${seconds} s: ask for more \`seconds\`.`);
  timeline.run(fromStart, steps.filter(step => !fromStart.includes(step)), steady, until);
  readings.finish();

  // --- What came of it ---

  const {from, to} = bench.window();
  const {moments} = bench;
  const last = timeline.stages[timeline.stages.length - 1];
  const report: TestReport = {
    source, seconds: bench.time, stopped: timeline.stopped, ...(bench.steady ? {steady: bench.steady} : {}), from, stages: timeline.stages,
    supplies: circuit.supplies.map(({id, name, volts, on, assumed, why, wave, plus, minus}, i) => {
      const amps = meanOver(moments, from, ({given}) => given[i]);
      return {
        // One that's been told how many volts to give is no guess, be it the same.
        name, volts, on, assumed: assumed && settings.supplies?.[id]?.volts === undefined, why, ...(wave ? {wave} : {}), amps,
        most: moments.reduce((most, {time, seconds: long, given}) => time > from && long > 5e-3 ? Math.max(most, given[i]) : most, amps),
        left: meanOver(bench.spans, from, span => span.volts[plus.net] - span.volts[minus.net]),
      };
    }),
    measured: measured.map(subject => readings.reading(subject, from, to, last.at)),
    checks: checks.map(({subject, what, least, most, is, ...when}): CheckResult => {
      const span = when.from === undefined && when.to === undefined ? {from, to} : {from: when.from ?? 0, to: when.to ?? to};
      const got = span.to <= to + 1e-9 ? readings.value(subject, what, span.from, span.to) : undefined;
      return {of: subject.of, what, ...(least !== undefined ? {least} : {}), ...(most !== undefined ? {most} : {}), ...(is !== undefined ? {is} : {}), ...span, ...(got !== undefined ? {got} : {}), pass: passes(got, least, most, is)};
    }),
    notices: withDeadEnds(names, bench.notices()),
    nets: circuit.nets.flatMap(({pins}, net) => pins.length > 1 ? [netReading(bench, from, net, names.netText(net))] : []),
    work: spent + bench.spent,
  };
  return {report, traces: plotted.flatMap(subject => plotOf(readings, subject)), bench, names};
}

const passes = (got: number | string | undefined, least = -Infinity, most = Infinity, is?: string) => {
  if (typeof got !== "number") return got !== undefined && is !== undefined && got.toLowerCase().includes(is.trim().toLowerCase());
  const slack = 1e-9 * Math.max(Math.abs(got), 1e-9);
  return got >= least - slack && got <= most + slack;
};

function plotOf(readings: Readings, subject: Subject): PlotTrace[] {
  const {of, only, thing} = subject;
  const amps = readings.amps(subject), volts = readings.volts(subject);
  // What's worth seeing of a part is what goes through it; of a pin or a net, its voltage.
  const unit = only ? ({volts: "V", amps: "A", watts: "W"} as const)[only] : thing.net === undefined && amps ? "A" : "V";
  const trace = unit === "W" ? readings.watts(subject) : unit === "A" ? amps : volts;
  return trace ? [{name: of, unit, trace}] : [];
}

// --- Starting it ---

// What's set from the start on, among the settings.
function withSteps(settings: SimulationSettings, circuit: SimulationCircuit, steps: TestStep[]): SimulationSettings {
  const controls = {...settings.controls};
  const supplies = {...settings.supplies};
  for (const {kind, index, value} of steps) {
    if (kind === "supply") {
      const {id} = circuit.supplies[index];
      supplies[id] = {...supplies[id], ...(value as object)};
    } else {
      const {part, id} = circuit.controls[index];
      const ref = circuit.parts[part].id;
      controls[ref] = {...controls[ref], [id]: value as number};
    }
  }
  return {...settings, controls, supplies};
}

/** What a circuit a signal is put in remembers once its supplies have been on for a while and its
 *  capacitors have charged, as on a bench: what comes of the signal is all there is to see then.
 *  Nothing, for one with no signal. */
export function quieted(project: ProjectFile, source: SimulationSource, settings: SimulationSettings, work: number): {memory: SimulationMemory; spent: number} | undefined {
  if (!settings.added?.some(({wave}) => wave)) return undefined;
  // A generator has every step be a small part of its cycle: so it's a slow one until then.
  const added = settings.added.map(item => item.wave ? {...item, wave: {...item.wave, volts: 0, hertz: 0.01}} : item);
  const bench = new BenchRun(new Simulation(project, source, {...settings, added}), work * BEFORE_SIGNAL);
  bench.untilSteady();
  return {memory: bench.sim.memory(), spent: bench.spent};
}

// --- Working it ---

// Does each thing when it's to be done, and keeps what came of it.
class Timeline {
  readonly stages: TestStage[] = [];
  stopped: Stop = "asked";
  private did: TestStep[] = [];
  private at = 0;

  constructor(private readonly bench: BenchRun, private readonly seconds?: number) {}

  /** Runs it all: what's so from the start, what's done at its time, then the rest one by one. */
  run(fromStart: TestStep[], steps: TestStep[], steady: {least?: number; leastWork?: number}, until: number) {
    this.did = fromStart;
    this.stopped = this.work(steps, steady) ? this.finish(steady, until) : "cut-short";
    this.close();
  }

  private finish(steady: {least?: number; leastWork?: number}, until: number): Stop {
    const {bench, seconds} = this;
    if (seconds !== undefined) return bench.to(seconds) ? "asked" : "cut-short";
    const stop = bench.untilSteady(steady);
    if (stop === "cut-short" || bench.time >= until) return stop;
    return bench.to(until) ? "asked" : "cut-short";
  }

  private work(steps: TestStep[], steady: {least?: number; leastWork?: number}): boolean {
    const {bench, seconds} = this;
    const timed = steps.filter(({at}) => at !== undefined), others = steps.filter(({at}) => at === undefined);
    const late = seconds !== undefined && timed.find(({at = 0}) => at >= seconds);
    if (late) throw new PlanError(`${late.set} is to be set at ${late.at} s, but it only runs for ${seconds} s: ask for more \`seconds\`.`);
    const events = timed.flatMap((step): {at: number; step: TestStep; back: boolean}[] => {
      const at = step.at as number;
      return [{at, step, back: false}, ...(step.for !== undefined ? [{at: at + step.for, step, back: true}] : [])];
    }).sort((a, b) => a.at - b.at);
    const backs = new Map<TestStep, () => void>();
    for (const {at, step, back} of events) {
      if (seconds !== undefined && at >= seconds) break;
      if (!bench.to(at)) return false;
      if (back) this.set(step, backs.get(step));
      else backs.set(step, this.begin(step));
    }
    for (let i = 0; i < others.length; i++) {
      const step = others[i];
      // As long as it takes to settle; of a time that's given, no more than leaves as much for the rest.
      const most = seconds === undefined ? Infinity : bench.time + (seconds - bench.time) / (others.length - i + 1);
      if (bench.untilSteady({...steady, most}) === "cut-short") return false;
      const back = this.begin(step);
      if (step.for === undefined) continue;
      if (!bench.to(bench.time + step.for)) return false;
      this.set(step, back);
    }
    return true;
  }

  // Starts a stage with something done, and gives what undoes it.
  private begin(step: TestStep): () => void {
    const {bench} = this;
    if (bench.time > this.at) {
      this.close();
      this.did = [];
      this.at = bench.time;
    }
    this.did.push(step);
    return this.set(step);
  }

  private set({kind, index, value}: TestStep, back?: () => void): () => void {
    const {sim, circuit} = this.bench;
    this.bench.worked();
    if (back) {
      back();
      return back;
    }
    if (kind === "supply") {
      const {volts, on} = circuit.supplies[index];
      sim.setSupply(index, value as {volts?: number; on?: boolean});
      return () => sim.setSupply(index, {volts, on});
    }
    const {part, id} = circuit.controls[index];
    const before = sim.controlSettings()[circuit.parts[part].id][id];
    sim.setControl(index, value as number);
    return () => sim.setControl(index, before);
  }

  private close() {
    const {bench, did, at} = this;
    bench.look();
    this.stages.push({
      did: did.map(({set, to, kind, for: seconds}) => ({set, to, kind, ...(seconds !== undefined ? {for: seconds} : {})})), at, until: bench.time,
      behaviours: bench.behaviours(at, bench.window().from),
    });
  }
}
