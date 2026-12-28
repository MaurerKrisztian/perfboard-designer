import {pinName} from "../../project-file/nets";
import type {ProjectFile} from "../../project-file/project-file";
import type {SimControl} from "../models/part-builder";
import {quantity} from "../models/values";
import type {SimulationCircuit} from "./simulation";
import {requiredNames} from "./wiring";

// What people call the things in a circuit, to find them by when a test names them: a pin by its
// part and its number or name ("U1.3", "U1.OUT", "D1.K"), a net by its own name or by any pin on it,
// a part, a switch or a supply by its ref. Nothing is guessed at: what isn't there, or could be two
// things, is said, with what there is to choose from, so whoever wrote it can put it right at once.

/** Something in a test that can't be done as it's written, in words for whoever wrote it. */
export class PlanError extends Error {}

/** Reads a piece of a test, saying `where` it is in it when it can't be done. */
export function readAt<T>(where: string, read: () => T): T {
  try {
    return read();
  } catch (err) {
    throw err instanceof PlanError ? new PlanError(`${where}: ${err.message}`) : err;
  }
}

/** What a name stands for, by places in the circuit's lists: a part, one of its pins (its place in
 *  the part's `pins`) with the net it's on, or a net. */
export type NamedThing = {part: number; pin?: undefined; net?: undefined} | {part: number; pin: number; net: number} | {part?: undefined; pin?: undefined; net: number};

// What a lead may be called in full.
const LEADS: Record<string, string> = {
  ANODE: "A", CATHODE: "K", PLUS: "+", POSITIVE: "+", MINUS: "-", NEGATIVE: "-", BASE: "B", COLLECTOR: "C", EMITTER: "E", GATE: "G", DRAIN: "D", SOURCE: "S",
};
// How many of a kind to list.
const LISTED = 16;

// Written either way: "−" is also "-", "+9V" also "9V", "u1" also "U1".
const plain = (text: string) => text.trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/^\+(?=.)/, "").toUpperCase();

/** What a control is set to, in words: "0.8", "25 °C", "3.3 V". */
export const amountText = (value: number, unit = "") => /^(lux|°C|clicks|)$/.test(unit) ? `${Number(value.toPrecision(4))} ${unit}`.trim() : quantity(value, unit);

/** "a", "a and b", "a, b and c"; no more than `most` of them. */
export function listed(items: string[], last = "and", most = LISTED): string {
  const shown = items.length > most ? [...items.slice(0, most - 1), `${items.length - most + 1} more`] : items;
  return shown.length < 2 ? shown.join("") : `${shown.slice(0, -1).join(", ")} ${last} ${shown[shown.length - 1]}`;
}

export class CircuitNames {
  private readonly refs: Map<string, number>;
  private required?: string[][];

  /** With its project, a board's nets also go by what the schematic, or the nets it's to have, call them. */
  constructor(readonly circuit: SimulationCircuit, private readonly project?: ProjectFile) {
    this.refs = new Map(circuit.parts.map(({ref}, i) => [plain(ref), i]));
  }

  // --- Finding ---

  findPart(name: string): number | undefined {
    return this.refs.get(plain(name));
  }

  part(name: string): number {
    const part = this.findPart(name);
    if (part === undefined) throw new PlanError(`There's no part “${name.trim()}” in it: its parts are ${listed(this.circuit.parts.map(({ref}) => ref))}.`);
    return part;
  }

  /** A pin written "U1.3", "U1.OUT" or "U1.3 OUT": its part, and its place in that part's pins. */
  pin(name: string): {part: number; pin: number} {
    const dot = name.indexOf(".");
    const part = this.part(dot < 0 ? name : name.slice(0, dot));
    const {ref, pins} = this.circuit.parts[part];
    const asked = dot < 0 ? "" : plain(name.slice(dot + 1));
    const texts = (i: number) => [pins[i].label, pins[i].mark].filter((text): text is string => !!text);
    const places = pins.map((_, i) => i);
    const byNumber = places.find(i => asked === `${pins[i].pin}` || texts(i).some(text => asked === plain(`${pins[i].pin}${text}`)));
    if (byNumber !== undefined) return {part, pin: byNumber};
    const called = (wanted: string) => places.filter(i => texts(i).some(text => plain(text) === wanted));
    let named = called(asked);
    if (!named.length && LEADS[asked]) named = called(LEADS[asked]);
    if (new Set(named.map(i => pins[i].net)).size === 1) return {part, pin: named[0]};
    if (named.length) throw new PlanError(`${ref} has ${named.length} pins called ${texts(named[0])[0]}: say which by its number, ${listed(named.map(i => `${ref}.${pins[i].pin}`), "or")}.`);
    const all = listed(places.map(i => [pins[i].pin, texts(i)[0]].filter(Boolean).join(" ")), "and", 44);
    throw new PlanError(`${asked ? `${ref} has no pin “${name.slice(dot + 1).trim()}”` : `“${name.trim()}” names no pin`}: its pins are ${all}, written ${ref}.${pins[0]?.pin ?? 1}.`);
  }

  /** A net, by its name or by a pin on it. */
  net(name: string): number {
    const net = this.findNet(name);
    if (net === undefined) throw new PlanError(`There's no net or pin “${name.trim()}” in it. ${this.netList()}`);
    return net;
  }

  findNet(name: string): number | undefined {
    const {nets, ground, supplies, parts} = this.circuit;
    const dot = name.indexOf(".");
    if (dot > 0 && this.findPart(name.slice(0, dot)) !== undefined) {
      const {part, pin} = this.pin(name);
      return parts[part].pins[pin].net;
    }
    const wanted = plain(name);
    if (!wanted) return undefined;
    const called = (fits: (text: string) => boolean) => nets.map((_, i) => i).filter(i => this.namesOf(i).some(fits));
    const whole = called(text => plain(text) === wanted);
    const found = whole.length ? whole : called(text => text.split("/").some(piece => plain(piece) === wanted));
    if (ground !== undefined && (found.includes(ground) || (!found.length && /^(GND|0V|GROUND|VSS)$/.test(wanted)))) return ground;
    if (found.length === 1) return found[0];
    // One rail in several pieces: the one most of it is on.
    if (found.length && found.every(i => nets[i].rail)) return found.reduce((best, i) => nets[i].pins.length > nets[best].pins.length ? i : best);
    if (found.length) {
      const which = `say which by a pin on it, ${listed(found.map(i => this.tellingPin(i)), "or", 6)}`;
      const isOne = this.project?.requirements?.nets.filter(item => plain(item.name ?? "") === wanted).length === 1;
      throw new PlanError(isOne ? `${name.trim()} is in ${found.length} pieces on the ${this.circuit.source}, which should be joined: ${which}.` : `There are ${found.length} nets called ${name.trim()}: ${which}.`);
    }
    const supply = supplies.find(item => plain(item.name) === wanted);
    if (supply) return supply.plus.net;
    // A schematic's net with no name of its own, by what a chip's pin on it is called.
    const byPin = new Set(parts.flatMap(({kind, pins}) => kind === "standard-component" ? [] : pins.filter(pin => plain(pin.mark ?? pin.label ?? "") === wanted).map(pin => pin.net)));
    if (byPin.size === 1) return [...byPin][0];
    if (byPin.size) throw new PlanError(`Several pins are called ${name.trim()}: say which, ${listed([...byPin].map(i => this.tellingPin(i)), "or", 6)}.`);
    return undefined;
  }

  /** Whatever a name stands for: a part, a pin or a net. */
  thing(name: string): NamedThing {
    const dot = name.indexOf(".");
    if (dot > 0 && this.findPart(name.slice(0, dot)) !== undefined) {
      const {part, pin} = this.pin(name);
      return {part, pin, net: this.circuit.parts[part].pins[pin].net};
    }
    const part = this.findPart(name);
    if (part !== undefined) return {part};
    const net = this.findNet(name);
    if (net !== undefined) return {net};
    throw new PlanError(`There's nothing called “${name.trim()}” in it. Its parts: ${listed(this.circuit.parts.map(item => item.ref))}. ${this.netList()}`);
  }

  /** One of the circuit's supplies: by its ref, its rail's name, or a pin or a net it feeds. */
  findSupply(name: string): number | undefined {
    const {supplies, parts} = this.circuit;
    const wanted = plain(name);
    const find = (fits: (supply: SimulationCircuit["supplies"][number]) => boolean) => {
      const at = supplies.findIndex(fits);
      return at < 0 ? undefined : at;
    };
    const own = find(supply => supply.id === name || plain(supply.name) === wanted) ?? find(({plus}) => plus.part !== undefined && plain(parts[plus.part].ref) === wanted);
    if (own !== undefined || this.findPart(name) !== undefined) return own;
    const net = this.findNet(name);
    return net === undefined ? undefined : find(({plus, wave}) => plus.net === net && !wave);
  }

  /** Something to work on a part, a button, a knob: its place in the circuit's `controls`. Undefined
   *  for a name that isn't one of its parts, or a part with nothing to work. */
  findControl(name: string): number | undefined {
    const {controls, parts} = this.circuit;
    const dot = name.indexOf(".");
    const part = this.findPart(dot < 0 ? name : name.slice(0, dot));
    if (part === undefined) return undefined;
    const own = controls.map((_, i) => i).filter(i => controls[i].part === part);
    if (!own.length) return undefined;
    // A button's contact bounce is a detail of it, not another thing to press.
    const main = own.filter(i => controls[i].id !== "bounce");
    if (dot < 0) {
      if (main.length === 1) return main[0];
      throw new PlanError(`${parts[part].ref} has several things to work: ${listed(main.map(i => this.controlText(i)))}. Say which.`);
    }
    const wanted = plain(name.slice(dot + 1));
    const by = (text: (control: SimControl) => string) => own.find(i => plain(text(controls[i])) === wanted);
    const found = by(({id}) => id) ?? by(({label, group = ""}) => `${group}.${label}`) ?? by(({id, group = ""}) => `${group}.${id}`) ?? by(({label}) => label) ?? by(({group = ""}) => group);
    if (found !== undefined) return found;
    // A dev board's pin by any of its names.
    const pins = parts[part].pins.filter(({pin, label, mark}) => [`${pin}`, label, mark].some(text => text && plain(text) === wanted));
    const names = pins.flatMap(({pin, label, mark}) => [`${pin}`, `pin ${pin}`, `pin${pin}`, label, mark]).flatMap(text => text ? [plain(text)] : []);
    const byPin = own.find(i => names.includes(plain(controls[i].group ?? "")) || names.includes(plain(controls[i].id)) || names.includes(plain(controls[i].label)));
    if (byPin !== undefined) return byPin;
    throw new PlanError(`${parts[part].ref} has no “${name.slice(dot + 1).trim()}” to work: it has ${listed(own.map(i => this.controlText(i)))}.`);
  }

  // --- Naming ---

  /** A pin as it's written: "U1.3 OUT", "D1.K", "R1.1". */
  pinText(part: number, pin: number): string {
    const {ref, kind, pins} = this.circuit.parts[part];
    const {pin: number, label, mark, at} = pins[pin];
    return pinName({ref, kind, pin: number, label: label ?? mark, at});
  }

  /** What to call a net: its name, or a pin that's on it. */
  netText(net: number): string {
    const {nets, ground} = this.circuit;
    const own = this.namesOf(net).find(name => nets.every((_, i) => i === net || !this.namesOf(i).some(text => plain(text) === plain(name))));
    return own ?? (net === ground ? "GND" : this.tellingPin(net));
  }

  /** The pins on a net, as [part, pin], the most telling first: a chip's, then those with names. */
  placesOn(net: number): [number, number][] {
    const {nets, parts} = this.circuit;
    const rank = ([part, pin]: [number, number]) => (parts[part].kind === "ic" ? 0 : parts[part].kind === "advanced-component" ? 1 : 2) * 2 + Number(!(parts[part].pins[pin].label ?? parts[part].pins[pin].mark));
    return [...nets[net].pins].sort((a, b) => rank(a) - rank(b));
  }

  pinsOn(net: number): string[] {
    return this.placesOn(net).map(([part, pin]) => this.pinText(part, pin));
  }

  /** A control as a test names it: "SW1", or "SW1.turn" when its part has others. */
  controlText(index: number): string {
    const {controls, parts} = this.circuit;
    const {part, id, group} = controls[index];
    const others = controls.filter(control => control.part === part && control.id !== "bounce");
    return others.length === 1 && others[0] === controls[index] ? parts[part].ref : `${parts[part].ref}.${group && controls.filter(control => control.part === part && control.group === group).length === 1 ? group : id}`;
  }

  /** What a control can be set to, and is: "0 to 1, now 0.5". */
  rangeText(index: number, value = this.circuit.controls[index].value): string {
    const {kind, positions = [], min = 0, max = 1, unit} = this.circuit.controls[index];
    if (kind === "button") return "a button";
    if (kind === "switch") return `${listed(positions, "or")}, now ${positions[Math.round(value)]}`;
    return `${min} to ${max}${unit ? ` ${unit}` : ""}, now ${Number(value.toPrecision(3))}`;
  }

  /** Everything there is to work, and the supplies: "SW1 (a button), J1 (a supply, 9 V)". */
  settable(): string {
    const {controls, supplies} = this.circuit;
    // Those that are set to the same things together: a dev board's many pins, a keypad's keys.
    const alike = new Map<string, string[]>(), ranges = new Map<string, string>();
    controls.forEach(({part, id, only}, i) => {
      // Nobody works a button's bounce, nor changes a fuse to see what a circuit does.
      if (/^(bounce|replace)$/.test(id) || only) return;
      const range = this.rangeText(i);
      const key = `${part} ${range}`;
      alike.set(key, [...(alike.get(key) ?? []), this.controlText(i)]);
      ranges.set(key, range);
    });
    const items = [
      ...[...alike].map(([key, names]) => `${listed(names, "and", 24)} (${names.length > 1 ? "each " : ""}${ranges.get(key)})`),
      ...supplies.filter(({wave}) => !wave).map(({name, volts}) => `${name} (a supply, ${quantity(volts, "V")})`),
    ];
    return items.length ? listed(items, "and", 14) : "nothing";
  }

  // Everything a net is called: in the schematic, by its pins or its labels, as a rail, by a note on it.
  private namesOf(net: number): string[] {
    const {circuit, project} = this;
    this.required ??= project ? requiredNames(project, circuit) : [];
    const {name, rail, inlets} = circuit.nets[net];
    return [...(this.required[net] ?? []), name, rail?.name, ...inlets.map(inlet => inlet.name)].filter((text): text is string => !!text);
  }

  private tellingPin(net: number): string {
    return this.pinsOn(net)[0]?.split(" ")[0] ?? "a net with no pins";
  }

  private netList(): string {
    const {nets} = this.circuit;
    const named = nets.map((_, i) => i).filter(i => nets[i].pins.length > 1 && this.namesOf(i).length).map(i => this.namesOf(i)[0]);
    const example = nets.findIndex(net => net.pins.length > 1);
    const names = [...new Set(named)];
    return `${names.length ? `Its nets: ${listed(names)}. Any net` : "Its nets have no names. A net"} can be named by a pin on it${example < 0 ? "" : `, as ${this.tellingPin(example)}`}.`;
  }
}
