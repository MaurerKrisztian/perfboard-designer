import type {SimControl} from "../models/part-builder";
import {type Behaviour, isAlike} from "./behaviour";
import {BenchRun, type RunNotice} from "./bench-run";
import {amountText, type CircuitNames} from "./names";
import {type NetReading, netReading, voltsApart} from "./readings";
import type {TestRun} from "./testbench";

// What there is to work on a circuit, tried out one after the other, as anyone would who's handed one:
// each button is pressed and let go, each switch flipped, each knob turned to either end, and what
// that does is noted. So a circuit that waits for a button isn't taken for one that doesn't work, and
// one whose power switch is off says so. A switch that turns something on stays there for the rest.

/** Something that was tried, and what came of it. */
export interface Trial {
  set: string;
  to: string;
  kind: SimControl["kind"];
  // A button's press, in s; not for one that was held down, as nothing came of a press.
  for?: number;
  // Switches tried before it, left where they turn something on.
  with: {set: string; to: string}[];
  // Chips that have their supply only with it so, and those that lose it.
  powers: string[];
  stops: string[];
  // What did something else than before while it was so (or since a button was pressed), and what goes
  // on doing something else once it was set back: when it went on or off is counted from there, in s.
  does: Behaviour[];
  after: Behaviour[];
  // What everything did while it was so, the same as before or not.
  all: Behaviour[];
  // The nets with other voltages while it was so, those that lead out of the circuit first, then the
  // most different: all there is to tell of a knob in a circuit that lights, sounds and moves nothing.
  nets: {here: NetReading; before: NetReading}[];
  // What went wrong with it that didn't without it.
  notices: RunNotice[];
}

// No more than so many, for so much of a test's work, each until it's steady: for so long at the least
// and, for one that goes on and on, at the most, in s.
const MOST = 40;
const WORK = 0.4;
const LEAST = 0.5;
const LEAST_WORK = 0.03;
const LONGEST = 30;
// How long a button is pressed. What goes on for less than that after it was only the change itself.
const PRESS = 0.3;
const PASSING = 0.25;
const NETS = 3;
// What nobody works to see what a circuit does: a button's bounce, what a motor drives, a module's
// trimmers, a new fuse.
const DETAILS = /^(bounce|load|volts|amps|replace)$/;
const ORDER = {switch: 0, button: 1, slider: 2};

interface Option {
  index: number;
  value: number;
  to: string;
}

/** Tries what there is to work, on the circuit as a test left it. `work` is how much the test could
 *  take in all. */
export function tryControls({bench: {sim, circuit}, names}: TestRun, work: number): Trial[] {
  const options = optionsOf(names);
  if (!options.length) return [];
  const run = new BenchRun(sim, work * WORK);
  const trials: Trial[] = [];
  const kept: Trial["with"] = [];
  const settle = () => run.untilSteady({least: LEAST, leastWork: LEAST_WORK, most: run.time + LONGEST}) !== "cut-short";
  // What everything did since a time, its numbers from once it was steady; when it did, from that time on.
  const doing = (since: number, from: number) => run.behaviours(since, from).map(item => ({...item, changes: item.changes.map(({at, on}) => ({at: at - since, on}))}));
  // What it does by itself: steady all the time, and twice as much of it, to be sure how often.
  const usual = () => {
    const {from, to} = run.window();
    run.to(2 * to - from);
    return doing(from, from);
  };
  const voltages = () => {
    const {from} = run.window();
    return circuit.nets.map((_, net) => netReading(run, from, net, names.netText(net)));
  };
  const powered = () => new Set(circuit.needs.flatMap(({part}, i) => run.last?.powered[i] ? [circuit.parts[part].ref] : []));

  if (!settle()) return [];
  let before = usual(), on = powered(), volts = voltages();
  // A supply's nets only sag; an output leads to a connector nothing comes in at.
  const fed = new Set([circuit.ground, ...circuit.supplies.flatMap(({plus, minus}) => [plus.net, minus.net])]);
  const isOutput = (net: number) => circuit.nets[net].pins.some(([part]) => /^J/i.test(circuit.parts[part].ref));
  const moved = (now: NetReading[]): Trial["nets"] => now.flatMap((here, net) => {
    const far = fed.has(net) || circuit.nets[net].pins.length < 2 ? 0 : voltsApart(circuit, here, volts[net]);
    return far > 1 ? [{here, before: volts[net], far, isOut: isOutput(net)}] : [];
  }).sort((a, b) => Number(b.isOut) - Number(a.isOut) || b.far - a.far).slice(0, NETS).map(({here, before: was}) => ({here, before: was}));
  // Sets it, lets it settle, and gives what everything does since then; undefined once the work is used up.
  const set = (index: number, value: number, seconds?: number): Behaviour[] | undefined => {
    const at = run.time;
    const was = valueOf(index);
    run.worked();
    sim.setControl(index, value);
    if (seconds !== undefined) {
      if (!run.to(at + seconds)) return undefined;
      run.worked();
      sim.setControl(index, was);
    }
    return settle() ? doing(at, run.window().from) : undefined;
  };
  const changed = (all: Behaviour[]) => all.filter((item, i) => !isAlike(item, before[i]));
  const valueOf = (index: number) => {
    const {part, id} = circuit.controls[index];
    return sim.controlSettings()[circuit.parts[part].id][id];
  };
  // Whether a dev board's pin, set so, works against another chip's output: no program would do that.
  const isFought = (index: number) => {
    const {part, group} = circuit.controls[index];
    if (!group || !run.last) return false;
    const {amps, strain} = run.last;
    const nets = circuit.parts[part].pins.filter(({label, mark}) => [label, mark].includes(group)).map(({net}) => net);
    return circuit.limits.some(({kind, most, part: other}, i) => kind === "current" && other !== undefined && other !== part && strain[i] > 1
      && circuit.needs.some(need => need.part === other)
      && circuit.parts[other].pins.some(({net}, k) => nets.includes(net) && Math.abs(amps[circuit.parts[other].amps[k]]) > most / 2));
  };
  const lasts = ({changes, on: share}: Behaviour, i: number) => changes.length ? changes[changes.length - 1].at > PASSING : Math.abs(share - before[i].on) > 0.08;

  // What did nothing may do something once a latch has been set.
  const again: Option[] = [];
  for (let i = 0; i < options.length; i++) {
    const {index, value, to} = options[i];
    const {kind} = circuit.controls[index];
    const was = valueOf(index);
    if (was === value) continue;
    run.forget();
    const at = run.time;
    const name = names.controlText(index);
    const trial: Trial = {set: name, to, kind, with: kept.filter(({set: other}) => other !== name), powers: [], stops: [], does: [], after: [], all: [], nets: [], notices: []};
    // Pressed for a moment, then, if nothing came of that, held.
    const pressed = kind === "button" ? set(index, value, PRESS) : [];
    if (!pressed) break;
    const held = set(index, value);
    if (!held) break;
    if (isFought(index)) {
      if (!set(index, was)) break;
      continue;
    }
    const now = powered();
    const nets = moved(voltages());
    const byPress = changed(pressed).length > 0;
    const all = byPress ? pressed : held;
    Object.assign(trial, {
      all, nets, does: changed(all), ...(byPress ? {for: PRESS} : {}), powers: [...now].filter(ref => !on.has(ref)), stops: [...on].filter(ref => !now.has(ref)),
      notices: run.notices().filter(({from, level, kind: about}) => from >= at - 1e-9 && level !== "note" && about !== "unpowered"),
    });
    trials.push(trial);
    if (kind === "switch" && !circuit.controls[index].group && (trial.powers.length || (before.every(isIdle) && trial.does.some(item => !isIdle(item))))) {
      kept.push({set: trial.set, to});
      before = usual();
      volts = voltages();
      on = now;
      continue;
    }
    const after = set(index, was);
    if (!after) break;
    trial.after = changed(after).filter(item => lasts(item, before.findIndex(({ref, light, kind: about}) => ref === item.ref && light === item.light && about === item.kind)));
    if (!trial.does.length && !trial.after.length) again.push(options[i]);
    if (!trial.after.length) continue;
    // Something was switched on, or off, for good.
    before = usual();
    volts = voltages();
    if (options.length < 2 * MOST) options.push(...again.splice(0));
  }
  return trials.filter((trial, i) => !trials.slice(i + 1).some(({set: name, to}) => name === trial.set && to === trial.to));
}

const isIdle = ({on, kind}: Behaviour) => on === 0 || kind === "angle";

function optionsOf(names: CircuitNames): Option[] {
  const {controls} = names.circuit;
  return controls.map((control, index) => ({...control, index})).filter(({id, unit, only}) => !DETAILS.test(id) && unit !== "clicks" && !only)
    .sort((a, b) => ORDER[a.kind] - ORDER[b.kind])
    .flatMap(({kind, positions = [], min = 0, max = 1, unit = "", value, group, index}): Option[] => {
      if (kind === "button") return [{index, value: 1, to: "pressed"}];
      if (kind === "slider") return [min, max].map(end => ({index, value: end, to: amountText(end, unit)}));
      // Of all a program could do with a dev board's pin, the plainest.
      const others = positions.map((to, at) => ({index, value: at, to})).filter(({value: at, to}) => at !== value && (!group || positions.length < 3 || /^(High|Low)$/.test(to)));
      return others.slice(0, 3);
    }).slice(0, MOST);
}
