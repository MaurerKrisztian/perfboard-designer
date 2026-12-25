import {parseComponentValue} from "../../parts/component-value";
import {layoutProject} from "../../project-file/layouts";
import {computeNets} from "../../project-file/nets";
import type {ProjectFile} from "../../project-file/project-file";
import {type RequiredNet, type RequiredPin, turnedParts} from "../../project-file/requirements";
import {plainValue} from "./part-values";
import type {SimulationCircuit} from "./simulation";

// One circuit in two pictures of it, pin by pin: the board beside the schematic, or the breadboard
// beside the board. What's joined on the one and not on the other is what makes them do something
// else; and a net without a name on a board goes by what the schematic calls it. A resistor goes in
// either way round, so its two pins may have changed places: whether they have is worked out where
// every other check of a board has it (turnedParts()).

/** A pin, as [part, pin]: places in a picture's parts, and in that part's pins. */
export type PinPlace = [number, number];

export type WiringDifference =
  // In the reference, and not here; or the other way round.
  | {kind: "missing-part" | "extra-part"; part: number}
  // It's in the other way round here: each of its two leads where the other's net is.
  | {kind: "turned"; part: number}
  // A net of the reference (its place in the nets there) that's in several pieces here: the pins in
  // each, first the piece the supply is on, or else the biggest.
  | {kind: "split"; net: number; pieces: PinPlace[][]}
  // Nets of the reference that are one here, each with its pins in that.
  | {kind: "joined"; nets: number[]; pins: PinPlace[][]}
  // A part's value here isn't what it is there.
  | {kind: "value"; part: number; here: string; there: string};

/** Where the reference's pins are here. */
export class Beside {
  // By the reference's parts: the same one here, by its identity or else its ref.
  readonly parts: (number | undefined)[];
  private readonly turned: Map<string, [number, number]>;

  constructor(project: ProjectFile, readonly here: SimulationCircuit, readonly there: SimulationCircuit) {
    const byId = new Map(here.parts.map(({id}, i) => [id, i])), byRef = new Map(here.parts.map(({ref}, i) => [ref.toUpperCase(), i]));
    this.parts = there.parts.map(({id, ref}) => byId.get(id) ?? byRef.get(ref.toUpperCase()));
    // Which way round a part lies is a matter of a board: whichever of the two is one.
    const [layout, other] = here.source === "schematic" ? [there, here] : [here, there];
    const idOf = new Map(layout.parts.map(part => [part.ref.toUpperCase(), part.id]));
    this.turned = layout.source === "schematic" ? new Map() : turnedOn(project, layout.source, other.nets.map(({pins}) => pins.map(([part, pin]) => {
      const {id, ref, pins: own} = other.parts[part];
      return {componentId: idOf.get(ref.toUpperCase()) ?? id, pin: own[pin].pin};
    })));
  }

  /** The same pin here: nothing, for one of a part that isn't here. */
  pin([part, pin]: PinPlace): PinPlace | undefined {
    const at = this.parts[part];
    if (at === undefined) return undefined;
    const own = this.here.parts[at];
    const number = turnedPin(this.turned.get(own.id), this.there.parts[part].pins[pin].pin);
    const place = own.pins.findIndex(item => item.pin === number);
    return place < 0 ? undefined : [at, place];
  }

  /** The net here that a pin of the reference is on. */
  netOf(place: PinPlace): number | undefined {
    const at = this.pin(place);
    return at && this.here.parts[at[0]].pins[at[1]].net;
  }

  /** What's joined, there and valued otherwise here. */
  differences(): WiringDifference[] {
    const {here, there, parts} = this;
    const found: WiringDifference[] = [];
    const known = new Set(parts);
    parts.forEach((at, part) => {
      if (at === undefined) {
        // One joined to nothing isn't missed.
        if (there.parts[part].pins.some(({net}) => there.nets[net].pins.length > 1)) found.push({kind: "missing-part", part});
        return;
      }
      const [value, wanted] = [here.parts[at].value, there.parts[part].value];
      if (value && wanted && value !== wanted && amountIn(value) !== amountIn(wanted)) found.push({kind: "value", part, here: plainValue(here.parts[at]), there: plainValue(there.parts[part])});
    });
    here.parts.forEach(({pins}, part) => {
      if (!known.has(part) && pins.some(({net}) => here.nets[net].pins.length > 1)) found.push({kind: "extra-part", part});
    });
    const turned = new Set(this.turnedRound());
    for (const part of turned) found.push({kind: "turned", part});
    const fed = new Set(here.supplies.flatMap(({plus, minus}) => [plus.net, minus.net]));
    const joined = new Map<number, Map<number, PinPlace[]>>();
    there.nets.forEach(({pins}, net) => {
      const pieces = new Map<number, PinPlace[]>();
      for (const place of pins) {
        // What's only turned round is said so, and not of each of its nets.
        const [part, pin] = place;
        const at = this.netOf(turned.has(part) ? [part, 1 - pin] : place);
        if (at === undefined) continue;
        pieces.set(at, [...(pieces.get(at) ?? []), place]);
      }
      if (pieces.size > 1) found.push({kind: "split", net, pieces: [...pieces].sort(([a, one], [b, other]) => Number(fed.has(b)) - Number(fed.has(a)) || other.length - one.length).map(([, places]) => places)});
      for (const [at, places] of pieces) joined.set(at, new Map(joined.get(at) ?? []).set(net, places));
    });
    for (const nets of joined.values()) if (nets.size > 1) found.push({kind: "joined", nets: [...nets.keys()], pins: [...nets.values()]});
    return found;
  }

  // Two-lead parts in the other way round, an LED or a supply's connector.
  private turnedRound(): number[] {
    const {there} = this;
    // Where most of a net is here, but for this one part's pin.
    const mainOf = (net: number, but: number) => {
      const counts = new Map<number, number>();
      for (const place of there.nets[net].pins) {
        const at = place[0] === but ? undefined : this.netOf(place);
        if (at !== undefined) counts.set(at, (counts.get(at) ?? 0) + 1);
      }
      return [...counts].sort(([, a], [, b]) => b - a)[0]?.[0];
    };
    return there.parts.flatMap(({pins}, part) => {
      if (pins.length !== 2 || pins[0].net === pins[1].net) return [];
      const [a, b] = [0, 1].map(pin => this.netOf([part, pin]));
      const [first, second] = pins.map(({net}) => mainOf(net, part));
      return a !== undefined && b !== undefined && a !== b && a === second && b === first ? [part] : [];
    });
  }
}

/** What a project's required nets (a schematic's, an imported netlist's, those an agent gave) call
 *  each net of its board or breadboard. */
export function requiredNames(project: ProjectFile, {source, parts, nets}: Pick<SimulationCircuit, "source" | "parts" | "nets">): string[][] {
  const names = nets.map((): string[] => []);
  const required: RequiredNet[] = project.requirements?.nets ?? [];
  if (source === "schematic" || !required.some(({name}) => name)) return names;
  const turned = turnedOn(project, source, required.map(({pins}) => pins));
  const netAt = new Map(parts.flatMap(({id, pins}) => pins.map(({pin, net}): [string, number] => [`${id} ${pin}`, net])));
  for (const {name, pins} of required) {
    if (!name) continue;
    const on = new Set(pins.map(({componentId, pin}) => netAt.get(`${componentId} ${turnedPin(turned.get(componentId), pin)}`)));
    for (const net of on) if (net !== undefined) names[net].push(name);
  }
  return names;
}

const turnedPin = (pair: [number, number] | undefined, pin: number) => !pair ? pin : pin === pair[0] ? pair[1] : pin === pair[1] ? pair[0] : pin;

// The parts that lie the other way round on a board than these nets have them, by their identity.
function turnedOn(project: ProjectFile, source: "board" | "breadboard", nets: RequiredPin[][]): Map<string, [number, number]> {
  const layout = layoutProject(project, source);
  const requirements = {validate: true, components: [], unused: [], nets: nets.map((pins, i) => ({id: `net-${i}`, pins}))};
  return turnedParts({...layout, requirements}, computeNets(layout).nets);
}

// "4k7" and "4.7k" are the same.
const amountIn = (value: string) => parseComponentValue(value, "Ω") ?? parseComponentValue(value, "F") ?? parseComponentValue(value, "H") ?? value.replace(/\s+/g, "").toUpperCase();
