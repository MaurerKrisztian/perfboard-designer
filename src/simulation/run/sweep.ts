import {parseComponentValue} from "../../parts/component-value";
import type {ProjectFile} from "../../project-file/project-file";
import type {SimulationSource} from "../netlist/netlist";
import {amountText, CircuitNames, PlanError} from "./names";
import {unitOf, valueText} from "./part-values";
import {Simulation, type SimulationSettings} from "./simulation";
import {amountOf, controlSetting, supplySetting, type TestPlan} from "./test-plan";
import {quieted, runTest, type TestReport} from "./testbench";

// The same test again and again, with one thing a little different each time: a resistor's value, how
// far a knob is turned, a supply's voltage, a signal's frequency. The last gives what an amplifier or
// a filter does at each frequency, with where it falls off.

export interface SweepPlan {
  // A part ("R2"), a control ("RV1"), a supply ("J1"), or "hertz" for how fast the signal is.
  set: string;
  // Either each value, or from where to where in how many steps: in equal ratios when that's ten
  // times or more, else in equal amounts.
  values?: (number | string)[];
  from?: number | string;
  to?: number | string;
  steps?: number;
}

export interface SweepReport {
  // What was varied, as it's called on the circuit.
  set: string;
  rows: SweepRow[];
  // For a signal's frequency, of each thing measured: where it's the most, and the frequencies below
  // and above that where it's 3 dB less, as far as they're within the sweep.
  corners?: Corner[];
  // Its work was used up before the last of them.
  cut: boolean;
  work: number;
}

export interface SweepRow {
  to: string;
  report: TestReport;
}

export interface Corner {
  of: string;
  hertz: number;
  decibels: number;
  low?: number;
  high?: number;
}

const MOST_ROWS = 40;
const STEPS = 7;
const PER_DECADE = 5;
// Half the power, in dB.
const HALF = 10 * Math.log10(2);

interface Point {
  to: string;
  settings: SimulationSettings;
}

export function runSweep(project: ProjectFile, source: SimulationSource, settings: SimulationSettings, sweep: SweepPlan, plan: TestPlan, work: number): SweepReport {
  const names = new CircuitNames(new Simulation(project, source, settings).circuit, project);
  const isSignal = /^(hertz|hz|frequency)$/i.test(sweep.set.trim());
  const {set, points} = isSignal ? frequencies(settings, sweep) : pointsOf(names, settings, sweep);
  const rows: SweepRow[] = [];
  let left = work;
  const run = (these: SimulationSettings, share: number) => {
    const {report} = runTest(project, source, these, plan, left * share, quiet?.memory);
    left -= report.work;
    return report;
  };
  // Its capacitors charge the same whatever the frequency: once is enough.
  const quiet = isSignal ? quieted(project, source, settings, work) : undefined;
  if (quiet) left -= quiet.spent;
  let cut = false;
  for (const [i, {to, settings: these}] of points.entries()) {
    // Some is left for where it falls off.
    const report = run(these, 1 / (points.length - i + (isSignal ? 1 : 0)));
    cut ||= report.stopped === "cut-short";
    rows.push({to, report});
  }
  const corners = isSignal ? cornersOf(rows, hertz => left > work / 50 ? run(withHertz(settings, hertz), 1 / 3) : undefined) : undefined;
  return {set, rows, ...(corners ? {corners} : {}), cut, work: work - left};
}

// --- What to vary ---

function pointsOf(names: CircuitNames, settings: SimulationSettings, sweep: SweepPlan): {set: string; points: Point[]} {
  const {circuit} = names;
  const name = sweep.set;
  const index = names.findControl(name);
  let unfit: unknown;
  if (index !== undefined) {
    const {part, id, unit = "", min = 0, max = 1, kind, positions, log} = circuit.controls[index];
    const {id: owner, value} = circuit.parts[part];
    try {
      const given = sweep.values ?? (kind === "slider" ? steps(sweep, text => amountOf(text, unit), {from: min, to: max, log}) : kind === "button" ? ["released", "pressed"] : positions);
      return {
        set: names.controlText(index), points: (given ?? []).map(to => {
          const setting = controlSetting(names, index, to);
          return {to: positions?.[setting] ?? (kind === "button" ? `${to}` : amountText(setting, unit)), settings: {...settings, controls: {...settings.controls, [owner]: {...settings.controls?.[owner], [id]: setting}}}};
        }),
      };
    } catch (err) {
      // A potentiometer's "50k" is what it is, not how far it's turned.
      if (!value && !unitOf(circuit.parts[part])) throw err;
      unfit = err;
    }
  }
  const supply = names.findSupply(name);
  if (supply !== undefined && index === undefined) {
    const {id, name: called} = circuit.supplies[supply];
    const given = sweep.values ?? steps(sweep, text => amountOf(text, "V"));
    return {set: called, points: given.map(to => {
      const setting = supplySetting(to);
      return {to: setting.volts !== undefined ? amountText(setting.volts, "V") : `${to}`, settings: {...settings, supplies: {...settings.supplies, [id]: setting}}};
    })};
  }
  const part = circuit.parts[names.part(name)];
  const unit = unitOf(part);
  if (!unit && !sweep.values) throw unfit ?? new PlanError(`${part.ref} has no value in numbers to go through: give the \`values\` one by one.`);
  const read = (text: number | string) => {
    const value = typeof text === "number" ? text : unit && parseComponentValue(text, unit);
    if (value === undefined) throw unfit ?? new PlanError(`“${text}” isn't a value in ${unit}.`);
    return value;
  };
  const given = sweep.values ?? steps(sweep, read);
  return {set: part.ref, points: given.map(to => {
    if (unit && typeof to === "string") read(to);
    const value = valueText(part, to);
    return {to: value, settings: {...settings, values: {...settings.values, [part.id]: value}}};
  })};
}

function frequencies(settings: SimulationSettings, sweep: SweepPlan): {set: string; points: Point[]} {
  if (!settings.added?.some(({wave}) => wave)) throw new PlanError("“hertz” is how fast a signal is: put one in with `signals`, as {\"into\": \"J1.1\", \"hertz\": 1000, \"volts\": 0.1}.");
  const hertz = (sweep.values ?? steps(sweep, text => amountOf(text, "Hz"), {log: true})).map(value => amountOf(value, "Hz"));
  if (hertz.some(value => !(value > 0))) throw new PlanError("A signal's hertz has to be more than 0.");
  return {set: "hertz", points: hertz.map(value => ({to: amountText(value, "Hz"), settings: withHertz(settings, value)}))};
}

// With the first of the signals as fast as that.
function withHertz(settings: SimulationSettings, hertz: number): SimulationSettings {
  const {added = []} = settings;
  const first = added.findIndex(({wave}) => wave);
  return {...settings, added: added.map((item, i) => i === first && item.wave ? {...item, wave: {...item.wave, hertz}} : item)};
}

// From one value to another, both in it.
function steps({set, from, to, steps: count}: SweepPlan, read: (text: number | string) => number, usual: {from?: number; to?: number; log?: boolean} = {}): number[] {
  const [first, last] = [from ?? usual.from, to ?? usual.to];
  if (first === undefined || last === undefined) throw new PlanError(`Say what to set ${set} to: \`values\` one by one, or \`from\` and \`to\`.`);
  const [a, b] = [read(first), read(last)];
  if (a === b) return [a];
  const ratio = a > 0 && b > 0 ? Math.max(a / b, b / a) : 0;
  const isEven = ratio >= 9.99 || (usual.log && ratio > 1);
  const wanted = count ?? (usual.log ? Math.ceil(Math.log10(ratio) * PER_DECADE) + 1 : STEPS);
  if (!(wanted >= 2 && wanted <= MOST_ROWS)) throw new PlanError(`\`steps\` is how many values to try: 2 to ${MOST_ROWS}.`);
  const places = Array.from({length: Math.round(wanted)}, (_, i) => i / (Math.round(wanted) - 1));
  // To three figures, as anyone would write them.
  return places.map(share => Number((isEven ? a * (b / a) ** share : a + (b - a) * share).toPrecision(share % 1 ? 3 : 12)));
}

// --- Where it falls off ---

interface Gain {
  hertz: number;
  decibels: number;
}

// How often to measure closer to a corner: each time it's many times nearer.
const CLOSER = 2;

// `run`: the test at one more frequency, as long as there's work left for it.
function cornersOf(rows: SweepRow[], run: (hertz: number) => TestReport | undefined): Corner[] {
  const first = rows[0]?.report.measured ?? [];
  return first.flatMap(({of}, i): Corner[] => {
    const read = (report: TestReport): Gain[] => {
      const signal = report.measured[i]?.signal;
      const wave = report.supplies.find(supply => supply.wave)?.wave;
      return signal && wave ? [{hertz: wave.hertz, decibels: signal.decibels}] : [];
    };
    const points = rows.flatMap(({report}) => read(report)).sort((a, b) => a.hertz - b.hertz);
    if (points.length < 3) return [];
    const top = points.reduce((best, point) => point.decibels > best.decibels ? point : best);
    const place = points.indexOf(top);
    const line = top.decibels - HALF;
    // Between one it's above that at and one it's below it at, along a line on a frequency scale of equal
    // ratios; then measured there, and again between that and the nearer of the two.
    const corner = (above: Gain, below: Gain) => {
      const crossing = () => above.hertz * (below.hertz / above.hertz) ** ((line - above.decibels) / (below.decibels - above.decibels));
      for (let k = 0; k < CLOSER; k++) {
        const report = run(crossing());
        const [point] = report ? read(report) : [];
        if (!point || point.decibels === line) break;
        if (point.decibels > line) above = point;
        else below = point;
      }
      return crossing();
    };
    const right = points.findIndex((point, k) => k > place && point.decibels < line);
    let left = place - 1;
    while (left >= 0 && points[left].decibels >= line) left--;
    return [{of, ...top, ...(left >= 0 ? {low: corner(points[left + 1], points[left])} : {}), ...(right > 0 ? {high: corner(points[right - 1], points[right])} : {})}];
  });
}
