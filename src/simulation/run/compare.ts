import type {ProjectFile} from "../../project-file/project-file";
import {modelFor} from "../models";
import type {SimulationSource} from "../netlist/netlist";
import {type Behaviour, isAlike} from "./behaviour";
import type {RunNotice} from "./bench-run";
import {type Trial, tryControls} from "./explore";
import {CircuitNames, PlanError, readAt} from "./names";
import {type NetReading, netReading, voltsApart} from "./readings";
import {Simulation, type SimulationCircuit, type SimulationSettings} from "./simulation";
import {readSubject, settingsFor, type TestPlan, type TrialSettings} from "./test-plan";
import {runTest, type TestRun} from "./testbench";
import {Beside, type PinPlace, type WiringDifference} from "./wiring";

// Does the board do what the schematic says, or the breadboard what the board does? Both are put on
// the bench with the same supplies, worked the same way, and what they do is laid side by side: what
// lights, sounds or moves otherwise first, as that's what anyone would notice, then what the supplies
// give and the voltages. Their wiring is laid side by side too: where that differs is why, and the
// difference closest to what does something else is the likeliest reason for it.

export interface Comparison {
  // What was checked, and what it's to do the same as.
  source: SimulationSource;
  reference: SimulationSource;
  // Whether they do the same, as far as anyone can see and hear; for a circuit with nothing to see or
  // hear, whether its nets have the same voltages.
  same: boolean;
  // What does something else, the first first.
  effects: Effect[];
  // How it's wired otherwise, the likeliest reason for the first of those first.
  wiring: WiringDifference[];
  // What's wrong here that isn't there, `after` something was tried on both.
  notices: (RunNotice & {after?: Done[]})[];
  // A supply that gives more or less, in A; one whose voltage isn't the same, in V.
  supplies: {name: string; unit: "A" | "V"; here: number; there: number}[];
  // Nets with other voltages on them, by a pin on each, the most different first.
  nets: {pin: string; here: NetReading; there: NetReading}[];
  // Supplies of the reference's put in here by hand, as what they come in at isn't here.
  added: {name: string; volts: number}[];
  here: TestRun;
  there: TestRun;
  // What working its controls did on both, when the test works none.
  tried: {here: Trial[]; there: Trial[]};
  // The work was used up before the end.
  cut: boolean;
  // The most it may have taken.
  work: number;
}

export interface Done {
  set: string;
  to: string;
  for?: number;
}

export interface Effect {
  // What had been done, by the test or trying it out: nothing, at the start.
  after: Done[];
  // Only right after that: it goes on doing the same as there.
  passing: boolean;
  here: Behaviour;
  there: Behaviour;
}

interface Both<T> {
  here: T;
  there: T;
}

// How much of the work each of the two runs may take, and trying out the controls of each.
const RUN = 0.35;
const TRY = 0.15;
// From how much on, and by what share, a supply's current is another. How many nets to name.
const AMPS = 1e-3;
const AMPS_SHARE = 0.15;
const NETS = 6;

/** Runs the circuit as `source` has it beside `reference`. Throws a PlanError for what can't be done
 *  as it's asked. */
export function compareSources(project: ProjectFile, source: SimulationSource, reference: SimulationSource, trial: TrialSettings, plan: TestPlan, work: number): Comparison {
  const circuitOf = (which: SimulationSource, settings: SimulationSettings) => new Simulation(project, which, settings).circuit;
  const on = <T>(which: SimulationSource, read: () => T) => readAt(`On the ${which}`, read);
  const asked = {there: on(reference, () => settingsFor(project, reference, trial)), here: on(source, () => settingsFor(project, source, trial))};
  const {settings, added, shorted} = withSameSupplies(new Beside(project, circuitOf(source, asked.here), circuitOf(reference, asked.there)), asked);

  const there = on(reference, () => runTest(project, reference, settings.there, plan, work * RUN));
  const here = on(source, () => {
    const circuit = circuitOf(source, settings.here);
    const names = {here: new CircuitNames(circuit, project), there: there.names};
    return runTest(project, source, settings.here, planHere(plan, names, new Beside(project, circuit, there.bench.circuit)), work * RUN);
  });
  // As it was asked, whatever it's called here.
  here.report.measured.forEach((item, i) => { item.of = plan.measure?.[i] ?? item.of; });
  here.report.checks.forEach((item, i) => { item.of = plan.expect?.[i].of ?? item.of; });
  const beside = new Beside(project, here.bench.circuit, there.bench.circuit);

  // What isn't worked may still be broken: one with a button does nothing until it's pressed.
  const cut = [here, there].some(({report}) => report.stopped === "cut-short");
  const isTried = !cut && !plan.actions?.length;
  const tried = {here: isTried ? tryControls(here, work * TRY) : [], there: isTried ? tryControls(there, work * TRY) : []};
  const trials = tried.there.flatMap(item => {
    const same = tried.here.find(({set, to}) => set === item.set && to === item.to);
    return same ? [{after: [doneIn(item)], here: same, there: item}] : [];
  });

  const effects = effectsOf(beside, [
    ...there.report.stages.map(({did, behaviours}, i) => ({after: did.map(doneIn), there: behaviours, here: here.report.stages[i]?.behaviours ?? []})),
    ...trials.map(({after, ...item}) => ({after, here: item.here.all, there: item.there.all})),
  ]);
  const notices = [
    ...shorted,
    ...onlyHere(beside, here.report.notices, there.report.notices),
    ...trials.flatMap(({after, ...item}) => onlyHere(beside, item.here.notices, item.there.notices).map(notice => ({...notice, after}))),
  ];
  const nets = netsApart(beside, here, there);
  // What lights, sounds or moves there, and isn't here at all.
  const seen = there.report.stages[0].behaviours;
  const lost = seen.find(({part}) => beside.parts[part] === undefined);
  return {
    source, reference, same: !effects.length && !lost && !notices.some(({level}) => level === "error") && (seen.length > 0 || !nets.length),
    effects, wiring: likeliestFirst(beside, beside.differences(), (effects[0]?.there ?? lost)?.part), notices, supplies: suppliesApart(beside, here, there), nets, added,
    here, there, tried, cut, work: here.report.work + there.report.work + (isTried ? 2 * TRY * work : 0),
  };
}

/** Whether the circuit is wired the same in two of its pictures, with the same parts: then there's no
 *  need to run both. */
export function isWiredAlike(project: ProjectFile, source: SimulationSource, reference: SimulationSource): boolean {
  const [here, there] = [source, reference].map(which => new Simulation(project, which).circuit);
  return !new Beside(project, here, there).differences().length;
}

const doneIn = ({set, to, for: seconds}: Done): Done => ({set, to, ...(seconds !== undefined ? {for: seconds} : {})});

// --- The same for both ---

// The same supplies for both, coming in at the same place. Where nothing says a voltage each guesses
// for itself; where a supply's connector is cut off here, or shorted, or not here at all, what this
// one is supplied from would be a guess too. Where both say a voltage, and not the same, each has its own.
function withSameSupplies(beside: Beside, {here, there}: Both<SimulationSettings>): {settings: Both<SimulationSettings>; added: Comparison["added"]; shorted: RunNotice[]} {
  const settings = {here: {...here, supplies: {...here.supplies}, added: [...here.added ?? []]}, there: {...there, supplies: {...there.supplies}}};
  const added: Comparison["added"] = [], shorted: RunNotice[] = [];
  for (const supply of beside.there.supplies) {
    if (supply.wave) continue;
    const {id, name, volts} = supply;
    const [plus, minus] = waysIn(beside.there, supply).map(places => pinHere(beside, places));
    if (plus && minus && plus.net === minus.net) {
      const {ref} = beside.here.parts[plus.part];
      shorted.push({
        kind: "short", level: "error", part: plus.part, from: 0, text: `${ref} is shorted: its + and its − are joined, so nothing it supplies can work.`,
        advice: "Find the wire or the strip that joins the two",
      });
      for (const guess of beside.here.supplies) if (guess.assumed) settings.here.supplies[guess.id] = {on: false};
      continue;
    }
    const same = supplyHere(beside, supply);
    if (same && (!plus || same.plus.net === plus.net) && (!minus || same.minus.net === minus.net)) {
      if (same.volts === volts) continue;
      if (same.assumed) settings.here.supplies[same.id] = {...settings.here.supplies[same.id], volts};
      else if (supply.assumed) settings.there.supplies[id] = {...settings.there.supplies[id], volts: same.volts};
    } else if (plus && minus) {
      settings.here.added.push({plus: plus.pin, minus: minus.pin, volts});
      if (beside.here.parts[plus.part].id !== supplyPart(beside.there, supply)?.id) added.push({name, volts});
    }
  }
  return {settings, added, shorted};
}

type Supply = SimulationCircuit["supplies"][number];

// The connector a supply comes in at: the one it's said to, else one that's on both of its nets.
function supplyPart({parts}: SimulationCircuit, {plus, minus}: Supply) {
  if (plus.part !== undefined) return parts[plus.part];
  return parts.find(part => {
    const {connector, source} = modelFor(part)?.power?.(part) ?? {};
    return (connector || source) && [plus, minus].every(({net}) => part.pins.some(pin => pin.net === net));
  });
}

// The pins of its + net, and of its − net, those of its connector first.
function waysIn(circuit: SimulationCircuit, supply: Supply): PinPlace[][] {
  const at = circuit.parts.findIndex(part => part === supplyPart(circuit, supply));
  return [supply.plus, supply.minus].map(({net}) => [...circuit.nets[net].pins].sort(([a], [b]) => Number(b === at) - Number(a === at)));
}

// The same supply here: the same part's, or one on the same net.
function supplyHere(beside: Beside, {id, plus}: Supply) {
  const {supplies} = beside.here;
  const nets = beside.there.nets[plus.net].pins.map(place => beside.netOf(place));
  return supplies.find(supply => supply.id === id) ?? supplies.find(supply => !supply.wave && nets.includes(supply.plus.net));
}

function pinHere(beside: Beside, pins: PinPlace[]): {part: number; pin: [string, number]; net: number} | undefined {
  for (const place of pins) {
    const at = beside.pin(place);
    if (!at) continue;
    const {id, pins: own} = beside.here.parts[at[0]];
    return {part: at[0], pin: [id, own[at[1]].pin], net: own[at[1]].net};
  }
  return undefined;
}

// The same to look at, by what it's called here: a net with a name there may have none here, or be in
// pieces, and is then the one its most telling pin is on.
function planHere(plan: TestPlan, {here, there}: Both<CircuitNames>, beside: Beside): TestPlan {
  const nameHere = (of: string): string => {
    try {
      readSubject(here, of);
      return of;
    } catch (err) {
      const {thing, only, from} = readSubject(there, of);
      const pinOn = (net: number) => there.placesOn(net).map(place => beside.pin(place)).find(place => place);
      const [place, back] = [thing.net, from].map(net => net === undefined ? undefined : pinOn(net));
      if (!(err instanceof PlanError) || !place || (from !== undefined && !back)) throw err;
      const name = here.pinText(...place);
      return only ? `V(${name}${back ? `,${here.pinText(...back)}` : ""})` : name;
    }
  };
  const {measure, expect, plot} = plan;
  return {
    ...plan, ...(measure ? {measure: measure.map(nameHere)} : {}), ...(expect ? {expect: expect.map(item => ({...item, of: nameHere(item.of)}))} : {}),
    ...(plot ? {plot: plot.map(nameHere)} : {}),
  };
}

// --- What isn't the same ---

function effectsOf(beside: Beside, stages: ({after: Done[]} & Both<Behaviour[]>)[]): Effect[] {
  const told = new Set<string>();
  const keyOf = ({part, kind, light = ""}: Behaviour) => `${part} ${kind} ${light}`;
  // How far apart: one that does something and one that doesn't are further than any two lights.
  const apart = ({here, there}: Effect) => Number(!here.on !== !there.on) + Math.abs(here.on - there.on);
  const effects = stages.flatMap(({after, here, there}) => {
    const found = there.flatMap((item): Effect[] => {
      const same = here.find(({part, kind, light}) => part === beside.parts[item.part] && kind === item.kind && light === item.light);
      // Once is enough for one that never does what it should.
      if (!same || told.has(keyOf(item)) || isAlike(item, same)) return [];
      return [{after, passing: isAlike({...item, level: 1, changes: []}, {...same, level: 1, changes: []}) && (!item.on || isAlike({...item, changes: []}, {...same, changes: []})), here: same, there: item}];
    });
    for (const {passing, there: item} of found) if (!passing) told.add(keyOf(item));
    return found.sort((a, b) => apart(b) - apart(a));
  });
  return [...effects.filter(({passing}) => !passing), ...effects.filter(({passing}) => passing)];
}

function onlyHere(beside: Beside, here: RunNotice[], there: RunNotice[]): RunNotice[] {
  const isSame = (a: RunNotice, b: RunNotice) => a.kind === b.kind && (a.part === undefined ? b.part === undefined : b.part !== undefined && beside.parts[b.part] === a.part);
  return here.filter(notice => notice.level !== "note" && !there.some(other => isSame(notice, other)));
}

function suppliesApart(beside: Beside, here: TestRun, there: TestRun): Comparison["supplies"] {
  return there.report.supplies.flatMap((wanted, i): Comparison["supplies"] => {
    const same = supplyHere(beside, beside.there.supplies[i]);
    if (!same || wanted.wave) return [];
    const got = here.report.supplies[beside.here.supplies.indexOf(same)];
    const {name} = wanted;
    if (Math.abs(got.volts - wanted.volts) > 1e-6) return [{name, unit: "V", here: got.volts, there: wanted.volts}];
    const least = Math.max(AMPS, AMPS_SHARE * Math.max(Math.abs(got.amps), Math.abs(wanted.amps)));
    return Math.abs(got.amps - wanted.amps) > least ? [{name, unit: "A", here: got.amps, there: wanted.amps}] : [];
  });
}

function netsApart(beside: Beside, here: TestRun, there: TestRun): Comparison["nets"] {
  const {nets, ground} = beside.there;
  const read = ({bench, names, report}: TestRun, net: number) => netReading(bench, report.from, net, names.netText(net));
  return nets.flatMap(({pins}, net) => {
    if (pins.length < 2 || net === ground) return [];
    const wanted = read(there, net);
    const done = new Set<number | undefined>([undefined]);
    // Every piece it's in here.
    return there.names.placesOn(net).flatMap(place => {
      const at = beside.netOf(place);
      if (at === undefined || done.has(at)) return [];
      done.add(at);
      const got = read(here, at);
      const far = voltsApart(beside.there, got, wanted);
      return far > 1 ? [{far, pin: there.names.pinText(...place), here: got, there: wanted}] : [];
    });
  }).sort((a, b) => b.far - a.far).slice(0, NETS).map(({pin, ...item}) => ({pin, here: item.here, there: item.there}));
}

// --- Why ---

// The differences in wiring by how near they are to a part that does something else, counted in parts
// from one to the next; by way of the supply everything is next to everything, so that doesn't count.
function likeliestFirst(beside: Beside, differences: WiringDifference[], part: number | undefined): WiringDifference[] {
  if (part === undefined) return differences;
  const {parts, nets, supplies, ground} = beside.there;
  const feeds = new Set([ground, ...supplies.flatMap(({plus, minus}) => [plus.net, minus.net]), ...nets.flatMap(({rail}, i) => rail ? [i] : [])]);
  const steps = new Map([[part, 0]]);
  // A map grows as it's gone through.
  for (const [at, step] of steps) {
    for (const {net} of parts[at].pins) if (!feeds.has(net)) for (const [next] of nets[net].pins) if (!steps.has(next)) steps.set(next, step + 1);
  }
  const nearest = (places: PinPlace[]) => Math.min(Infinity, ...places.map(([at]) => steps.get(at) ?? Infinity));
  const stepsTo = (difference: WiringDifference): number => {
    switch (difference.kind) {
      case "missing-part": case "turned": case "value": return nearest([[difference.part, 0]]);
      // What's cut off is what goes without.
      case "split": return nearest(difference.pieces.slice(1).flat());
      case "joined": {
        const pins = difference.pins.filter((_, i) => !feeds.has(difference.nets[i]));
        return pins.length ? nearest(pins.flat()) : 0;
      }
      default: return Infinity;
    }
  };
  return differences.map(difference => ({difference, far: stepsTo(difference)})).sort((a, b) => a.far === b.far ? 0 : a.far - b.far).map(({difference}) => difference);
}
