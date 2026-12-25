import {getComponentDefinition} from "../../parts/component-definitions";
import type {ProjectFile} from "../../project-file/project-file";
import {railVolts} from "../../project-file/rails";
import type {SimControl} from "../models/part-builder";
import {quantity} from "../models/values";
import type {SimulationSource} from "../netlist/netlist";
import {amountText, CircuitNames, listed, type NamedThing, PlanError, readAt} from "./names";
import {unitOf, valueText} from "./part-values";
import {Simulation, type SimulationCircuit, type SimulationSettings} from "./simulation";
import type {AddedSupply, SignalWave} from "./sources";
import {requiredNames} from "./wiring";

// A test of a circuit as it's written down, by a person or an agent: what to try on it, what to work
// and when, what to look at, and what's expected of it. Everything goes by the names on the circuit
// (names.ts), and amounts as people write them ("10 mA", "4k7", "off"). This reads one into what the
// simulation takes; what can't be read is said, never left out quietly. testbench.ts runs it.

/** What to try, beside what the project says: nothing of it is saved. */
export interface TrialSettings {
  // Its supplies by their refs or their rails' names: volts, "off", "on". Where there's no supply, on
  // a net or a pin, one is put in, from there to the circuit's 0 V.
  supplies?: Record<string, number | string | boolean>;
  // Other values for parts, by their refs.
  values?: Record<string, number | string>;
  signals?: TrialSignal[];
}

/** A signal generator, as one on a bench, put in between two pins or nets. */
export interface TrialSignal {
  // A pin, a net, or a connector with one pin a signal can go in at.
  into: string;
  // Its other side: the circuit's 0 V when it isn't given.
  back?: string;
  shape?: SignalWave["shape"];
  hertz: number;
  // How far it goes either way, in V, and what about.
  volts: number;
  middle?: number;
}

/** Something to work while it runs: a control ("SW1", "RV1") or a supply ("J1"). */
export interface TestAction {
  set: string;
  // A position's name, "pressed", a number; for a supply its volts, "off" or "on". A button's is
  // "pressed" when it isn't given.
  to?: number | string | boolean;
  // When, in s from the start: 0 is how it is from the start. Without it, once everything has settled
  // after what came before, so several are done one after the other.
  at?: number;
  // For how long, in s, after which it goes back. For good without it; but a button is let go after a
  // moment, unless it's to be "held".
  for?: number;
}

/** What can be expected of something, with the unit it's in. Volts, amps and watts are averages. */
export const QUANTITIES = {
  "volts": "V", "volts-lowest": "V", "volts-highest": "V", "volts-swing": "V", "volts-rms": "V",
  "amps": "A", "amps-lowest": "A", "amps-highest": "A", "watts": "W",
  "hertz": "Hz", "duty": "", "on": "", "brightness": "", "loudness": "", "pitch": "Hz", "rpm": "rpm", "angle": "°",
  "gain": "", "decibels": "dB", "phase": "°", "state": "",
} as const;

export type Quantity = keyof typeof QUANTITIES;

export interface Expectation {
  // What it's about: a pin, a net or a part.
  of: string;
  what: Quantity;
  least?: number | string;
  most?: number | string;
  // For "state": what it has to say, or a part of it.
  is?: string;
  // Between which times, in s. Once the circuit has settled when neither is given.
  from?: number;
  to?: number;
}

export interface TestPlan {
  // For how long, in s of the circuit's time. As long as it takes to see what it does when it isn't given.
  seconds?: number;
  actions?: TestAction[];
  // Pins, nets and parts.
  measure?: string[];
  expect?: Expectation[];
  // More to record, to draw as it went.
  plot?: string[];
}

// --- Amounts ---

const SCALES: Record<string, number> = {p: 1e-12, n: 1e-9, u: 1e-6, "µ": 1e-6, "μ": 1e-6, m: 1e-3, "": 1, k: 1e3, K: 1e3, M: 1e6, G: 1e9};

/** An amount as it's written, "10 mA", "1k", "50 %", in its unit's own size. */
export function amountOf(given: number | string, unit: string): number {
  if (typeof given === "number") return given;
  const match = /^([+\-−]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(.*)$/i.exec(given.trim());
  const rest = (match?.[2] ?? "?").replace(/°/g, "").trim();
  const plainUnit = unit.replace(/°/g, "");
  const prefix = plainUnit && rest.toLowerCase().endsWith(plainUnit.toLowerCase()) ? rest.slice(0, -plainUnit.length).trim() : rest;
  const scale = rest === "%" ? 0.01 : prefix in SCALES ? SCALES[prefix] : undefined;
  if (!match || scale === undefined) throw new PlanError(`“${given}” isn't a number${unit ? ` of ${unit}` : ""}.`);
  return Number(match[1].replace("−", "-")) * scale;
}

// --- Working it ---

const DOWN = /^(pressed|press|push(ed)?|down|on|closed?|held|hold|true|1)$/i;
const HELD = /^(held|hold)$/i;
const UP = /^(released?|up|off|open(ed)?|let go|false|0)$/i;
// How long a press takes, in s.
const PRESS = 0.2;

/** Something to work, as the simulation takes it: a control or a supply, by its place in the
 *  circuit's list, with what it's called there and what it's set to in words. */
export interface TestStep {
  set: string;
  to: string;
  kind: SimControl["kind"] | "supply";
  at?: number;
  for?: number;
  index: number;
  value: number | {volts?: number; on?: boolean};
}

export function readAction(names: CircuitNames, {set, to, at, for: seconds}: TestAction): TestStep {
  const {circuit} = names;
  for (const [name, time] of [["at", at], ["for", seconds]] as const) {
    if (time !== undefined && !(time >= 0)) throw new PlanError(`\`${name}\` is a time in s, 0 or more.`);
  }
  const when = {...(at !== undefined ? {at} : {}), ...(seconds !== undefined ? {for: seconds} : {})};
  const index = names.findControl(set);
  if (index !== undefined) {
    const {kind, positions, unit} = circuit.controls[index];
    const value = controlSetting(names, index, to);
    const held = typeof to === "string" && HELD.test(to.trim());
    return {
      set: names.controlText(index), kind, index, value, ...(kind === "button" && value && !held ? {for: PRESS} : {}), ...when,
      to: kind === "button" ? value ? held ? "held" : "pressed" : "released" : positions?.[value] ?? amountText(value, unit),
    };
  }
  const supply = names.findSupply(set);
  if (supply === undefined) throw new PlanError(`“${set}” is nothing to work. What there is: ${names.settable()}.`);
  const value = supplySetting(to);
  return {set: circuit.supplies[supply].name, kind: "supply", index: supply, value, ...when, to: value.volts !== undefined ? quantity(value.volts, "V") : value.on ? "on" : "off"};
}

/** What setting a control to something as written comes to, as the simulation takes it. */
export function controlSetting(names: CircuitNames, index: number, to: TestAction["to"]): number {
  const {kind, positions = [], min = 0, max = 1, unit = ""} = names.circuit.controls[index];
  const name = names.controlText(index);
  const text = `${to ?? ""}`.trim();
  if (kind === "button") {
    if (to === undefined || DOWN.test(text)) return 1;
    if (UP.test(text)) return 0;
    throw new PlanError(`${name} is a button: it's “pressed” or “released”, not “${text}”.`);
  }
  if (kind === "switch") {
    const at = positions.findIndex(position => position.toLowerCase() === text.toLowerCase());
    if (at >= 0) return at;
    if (typeof to === "boolean" && positions.length === 2) return Number(to);
    throw new PlanError(`${name} ${text ? `has no position “${text}”: it's` : "needs a position to be set to:"} ${listed(positions.map(position => `“${position}”`), "or")}.`);
  }
  if (to === undefined || typeof to === "boolean") throw new PlanError(`${name} needs a number to be set to, from ${min} to ${max}${unit ? ` ${unit}` : ""}.`);
  const value = typeof to === "string" && /%\s*$/.test(to) ? min + (max - min) * amountOf(to, "") : amountOf(to, unit);
  if (value < min || value > max) throw new PlanError(`${name} goes from ${min} to ${max}${unit ? ` ${unit}` : ""}, and ${text} is outside that.`);
  return value;
}

/** What a supply is set to as written: its volts, off or on. */
export function supplySetting(to: number | string | boolean | undefined): {volts?: number; on?: boolean} {
  if (to === false || (typeof to === "string" && /^(off|out|unplugged|disconnected|none)$/i.test(to.trim()))) return {on: false};
  if (to === true || (typeof to === "string" && /^(on|in|plugged in|connected)$/i.test(to.trim()))) return {on: true};
  if (to === undefined) throw new PlanError("A supply needs volts to be set to, “off” or “on”.");
  return {volts: amountOf(to, "V"), on: true};
}

// --- What to look at ---

/** Something to look at, as it's written: "OUT", "U1.3", "D1", or as in SPICE, "V(OUT,GND)", "I(D1)",
 *  "P(R1)". */
export interface Subject {
  of: string;
  thing: NamedThing;
  // The net its voltage is measured from, when that isn't the circuit's 0 V.
  from?: number;
  // Only this of it.
  only?: "volts" | "amps" | "watts";
}

const LETTERS = {V: "volts", I: "amps", P: "watts"} as const;

export function readSubject(names: CircuitNames, of: string): Subject {
  const spice = /^\s*([VIP])\s*\(\s*([^,()]+?)\s*(?:,\s*([^,()]+?)\s*)?\)\s*$/i.exec(of);
  if (!spice) return {of: of.trim(), thing: names.thing(of)};
  const only = LETTERS[spice[1].toUpperCase() as keyof typeof LETTERS];
  if (spice[3] !== undefined && only !== "volts") throw new PlanError(`“${of}”: only a voltage is between two pins, as V(${spice[2]},${spice[3]}).`);
  const thing = names.thing(spice[2]);
  return {of: of.trim(), thing, only, ...(spice[3] !== undefined ? {from: names.net(spice[3])} : {})};
}

/** What's expected of something, as numbers in its quantity's unit. */
export interface TestCheck {
  subject: Subject;
  what: Quantity;
  least?: number;
  most?: number;
  is?: string;
  from?: number;
  to?: number;
}

export function readExpectation(names: CircuitNames, {of, what, least, most, is, from, to}: Expectation): TestCheck {
  if (!(what in QUANTITIES)) throw new PlanError(`There's no “${what}” to expect. What there is: ${listed(Object.keys(QUANTITIES), "and", 40)}.`);
  const subject = readSubject(names, of);
  const isState = what === "state";
  if (isState ? is === undefined : least === undefined && most === undefined) {
    throw new PlanError(`Say ${isState ? "what its state `is`, or a part of it" : "`least`, `most` or both"}, for “${what}” of ${of}.`);
  }
  if (from !== undefined && to !== undefined && !(to > from)) throw new PlanError("`to` is before `from`.");
  const amount = (value: number | string | undefined, name: string) => value === undefined ? {} : {[name]: amountOf(value, QUANTITIES[what])};
  return {subject, what, ...amount(least, "least"), ...amount(most, "most"), ...(is !== undefined ? {is} : {}), ...(from !== undefined ? {from} : {}), ...(to !== undefined ? {to} : {})};
}

// --- What to try on it ---

/** A trial's settings as the simulation takes them, by the parts' and the supplies' ids. */
export function settingsFor(project: ProjectFile, source: SimulationSource, trial: TrialSettings): SimulationSettings {
  const {supplies = {}, signals = []} = trial;
  const names = new CircuitNames(new Simulation(project, source).circuit, project);
  const values = readAt("values", () => valuesFor(names, trial.values ?? {}));
  const added: AddedSupply[] = signals.map((signal, i) => readAt(`signals[${i}]`, () => generatorFor(names, signal)));
  for (const [name, to] of Object.entries(supplies)) {
    if (readAt("supplies", () => names.findSupply(name)) === undefined) added.push(readAt(`supplies: ${name}`, () => supplyAt(names, name, to)));
  }
  const settings: SimulationSettings = {...(added.length ? {added} : {}), ...(Object.keys(values).length ? {values} : {})};

  // With those in, others may be taken for supplies than before.
  const isAsBefore = !added.length && !settings.values;
  const {circuit} = isAsBefore ? names : new Simulation(project, source, settings);
  const now = isAsBefore ? names : new CircuitNames(circuit, project);
  const found = plannedSupplies(project, circuit);
  for (const [name, to] of Object.entries(supplies)) {
    if (names.findSupply(name) === undefined) continue;
    const at = now.findSupply(name);
    const wanted = readAt(`supplies: ${name}`, () => supplySetting(to));
    // Off is what it is then anyway.
    if (at === undefined && wanted.on === false) continue;
    if (at === undefined) throw new PlanError(`supplies: ${name} is no supply any more with what else is put in: ${listed(circuit.supplies.map(supply => supply.name))} supplies it.`);
    const {id} = circuit.supplies[at];
    found[id] = {...found[id], ...wanted};
  }
  // A value no model could read would be a usual one instead, and the test one of something else.
  for (const [ref, value] of Object.entries(trial.values ?? {})) {
    const part = circuit.parts[now.part(ref)];
    const [, guess] = part.assumptions.map(text => /^is taken as ([^,]*)/.exec(text)).find(match => match) ?? [];
    if (guess) throw new PlanError(`values: “${value}” isn't one the simulator knows for ${part.ref} (${part.name}): it would be taken as ${guess}. Write it as on the part, e.g. ${example(part.definitionId, unitOf(part))}.`);
  }
  return {...settings, ...(Object.keys(found).length ? {supplies: found} : {})};
}

// The supplies nothing on a board says the voltage of, by what the schematic or the netlist it's made
// from calls the nets they feed: "+9V".
function plannedSupplies(project: ProjectFile, circuit: SimulationCircuit): NonNullable<SimulationSettings["supplies"]> {
  const names = requiredNames(project, circuit);
  const voltsOn = (net: number) => names[net].map(railVolts).find(volts => volts !== undefined) ?? 0;
  return Object.fromEntries(circuit.supplies.flatMap(({id, plus, minus, assumed, wave}) => {
    const volts = assumed && !wave ? voltsOn(plus.net) - voltsOn(minus.net) : 0;
    return volts > 0 ? [[id, {volts}]] : [];
  }));
}

const example = (definitionId = "", unit?: string) =>
  unit === "Ω" ? "“4k7”" : unit === "F" ? "“100n” or “47u”" : unit === "H" ? "“10m”" : /mosfet/.test(definitionId) ? "“IRLZ44N”" : /transistor/.test(definitionId) ? "“BC547”" : "a type or a voltage";

function valuesFor(names: CircuitNames, values: NonNullable<TrialSettings["values"]>): Record<string, string> {
  return Object.fromEntries(Object.entries(values).map(([ref, value]) => {
    const part = names.circuit.parts[names.part(ref)];
    if (part.kind === "standard-component" && getComponentDefinition(part.definitionId ?? "")?.led) {
      throw new PlanError(`${part.ref} is an LED, whose value is only its colour. Try another resistor beside it instead.`);
    }
    return [part.id, valueText(part, value)];
  }));
}

const pinOf = (names: CircuitNames, part: number, pin: number): [string, number] => [names.circuit.parts[part].id, names.circuit.parts[part].pins[pin].pin];

/** The jacks a sound comes in at with nothing coming in yet, by the pin it would go in at: "J1.1 TIP". */
export function freeInputs(names: CircuitNames): string[] {
  const {parts, nets, supplies} = names.circuit;
  const fed = new Set(supplies.flatMap(({plus, minus}) => [plus.net, minus.net]));
  return parts.flatMap(({definitionId = "", pins}, part) => /^(audio|phone|rca)-jack/.test(definitionId)
    ? pins.flatMap(({net}, pin) => fed.has(net) || isGround(names, net) || nets[net].pins.length < 2 ? [] : [names.pinText(part, pin)]) : []);
}

const isGround = (names: CircuitNames, net: number) => {
  const {ground, nets} = names.circuit;
  return ground === undefined ? nets[net].rail?.level === "ground" : net === ground;
};

// Where something put in by hand has its + side: a pin, a net, or a connector's one pin for it.
function plusPin(names: CircuitNames, name: string): [string, number] {
  const {nets, parts} = names.circuit;
  const thing = names.thing(name);
  if (thing.pin !== undefined) return pinOf(names, thing.part, thing.pin);
  if (thing.net !== undefined) {
    const [first] = nets[thing.net].pins;
    if (!first) throw new PlanError(`No pin is on ${name}, so nothing can be put in there.`);
    return pinOf(names, ...first);
  }
  const {ref, pins} = parts[thing.part];
  const free = pins.map((_, i) => i).filter(i => !isGround(names, pins[i].net) && nets[pins[i].net].pins.length > 1);
  if (free.length === 1) return pinOf(names, thing.part, free[0]);
  throw new PlanError(`Say which of ${ref}'s pins it goes in at, ${listed(pins.map(({pin}) => `“${ref}.${pin}”`), "or")}.`);
}

// A supply put in where there was none: from there to 0 V.
function supplyAt(names: CircuitNames, name: string, to: number | string | boolean): AddedSupply {
  const {volts, on} = supplySetting(to);
  const plus = plusPin(names, name);
  if (volts === undefined) throw new PlanError(`It isn't a supply to turn ${on ? "on" : "off"}. What can be set: ${names.settable()}.`);
  const minus = groundPin(names, plus);
  // Its − is the one that goes to 0 V, whichever way round it's asked for.
  return volts < 0 ? {plus: minus, minus: plus, volts: -volts} : {plus, minus, volts};
}

// The circuit's 0 V, for what's put in without saying where its other side goes.
function groundPin(names: CircuitNames, plus: [string, number]): [string, number] {
  const {nets} = names.circuit;
  const net = nets.map((_, i) => i).filter(i => isGround(names, i) && nets[i].pins.length).sort((a, b) => nets[b].pins.length - nets[a].pins.length)[0];
  if (net === undefined) throw new PlanError("It needs a way back, and no net here is called GND: put a supply or a `signals` entry in with `back`, the pin its other side goes to.");
  const pins = nets[net].pins.map(([part, pin]) => pinOf(names, part, pin));
  if (pins.some(([id, pin]) => id === plus[0] && pin === plus[1])) throw new PlanError("That's the circuit's 0 V itself, which everything is measured from.");
  // On its own part if it's there, as a jack's two tags.
  return pins.find(([id]) => id === plus[0]) ?? pins[0];
}

function generatorFor(names: CircuitNames, {into, back, shape = "sine", hertz, volts, middle = 0}: TrialSignal): AddedSupply {
  if (!(hertz > 0)) throw new PlanError("Its `hertz` has to be more than 0.");
  const plus = plusPin(names, into);
  const minus = back === undefined ? groundPin(names, plus) : plusPin(names, back);
  return {plus, minus, volts: middle, wave: {shape, hertz, volts}};
}
