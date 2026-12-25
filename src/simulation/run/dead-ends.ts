import {modelFor} from "../models";
import type {RunNotice} from "./bench-run";
import {type CircuitNames, listed} from "./names";
import type {SimulationCircuit} from "./simulation";

// What can never do anything, going by the wiring alone: a light, a buzzer or a motor that no current
// gets through whatever is pressed, as it's in backwards itself, or a diode on its way is, or as a
// wire is missing. Nothing gets too much or too little then, so nothing that's measured is wrong
// (explain.ts), and "D1 stays off" is no help to whoever drew it. Only what's certain is said: every
// part is taken to let current through from any of its pins to any other, but a diode, which does so
// one way; a connector leads to who knows what.

type Way = "either" | {turned: number} | undefined;

// A part and, of a two-lead part that lets current through one way, the places of its A and K.
interface Lead {
  plus: number;
  minus: number;
}

/** What's wrong in a circuit with the reasons for what can never work first, in place of what only
 *  follows from them: a chip with no supply, behind a diode that's in backwards. */
export function withDeadEnds(names: CircuitNames, notices: RunNotice[]): RunNotice[] {
  const {circuit} = names;
  if (!circuit.supplies.some(({on}) => on)) return notices;
  const {reasons, explained} = new DeadEnds(names).find();
  return [...reasons, ...notices.filter(({kind, part}) => !(kind === "unpowered" && part !== undefined && explained.has(part)))];
}

class DeadEnds {
  private readonly circuit: SimulationCircuit;
  // Where current may come from, and where it may go.
  private readonly sources = new Set<number>();
  private readonly sinks = new Set<number>();
  // Connectors, which join none of their pins; and the parts with one way through them.
  private readonly apart = new Set<number>();
  private readonly oneWay = new Map<number, Lead>();

  constructor(private readonly names: CircuitNames) {
    const {parts, supplies, ground} = this.circuit = names.circuit;
    for (const {plus, minus, wave} of supplies) {
      this.sources.add(plus.net);
      this.sinks.add(minus.net);
      if (!wave) continue;
      this.sources.add(minus.net);
      this.sinks.add(plus.net);
    }
    if (ground !== undefined) this.sinks.add(ground);
    const supplied = new Set(supplies.flatMap(({plus, minus}) => [plus.part, minus.part]));
    parts.forEach((part, i) => {
      const lead = diodeLeads(part);
      if (lead) this.oneWay.set(i, lead);
      if (!modelFor(part)?.power?.(part).connector) return;
      this.apart.add(i);
      if (supplied.has(i)) return;
      for (const {net} of part.pins) {
        this.sources.add(net);
        this.sinks.add(net);
      }
    });
  }

  find(): {reasons: RunNotice[]; explained: Set<number>} {
    const {circuit: {parts, lights, actions, needs}, names} = this;
    // What's behind each diode that's in backwards; what's cut off from the supply, or from the way back.
    const behind = new Map<number, number[]>();
    const cut: Record<"from" | "to", number[]> = {from: [], to: []};
    const blame = (diode: number, part: number) => behind.set(diode, [...(behind.get(diode) ?? []), ...(part === diode ? [] : [part])]);
    const watched = new Set([...lights, ...actions.filter(({kind}) => kind === "sound" || kind === "spin")].map(({part}) => part));
    for (const part of watched) {
      if (parts[part].pins.length !== 2 || this.carries(part)) continue;
      const own = this.oneWay.get(part);
      const [forward, back] = [this.reach(false, part, "either"), this.reach(true, part, "either")];
      const at = (reached: Set<number>, pin: number) => reached.has(parts[part].pins[pin].net);
      if (!this.carries(part, "either")) {
        // Fed at one end, it's the other that leads nowhere.
        const isFed = parts[part].pins.some(({net}) => forward.has(net) && (this.sources.has(net) || !this.sinks.has(net)));
        cut[isFed ? "to" : "from"].push(part);
      } else if (own && !(at(forward, own.plus) && at(back, own.minus))) {
        blame(part, part);
      } else {
        const diode = [...this.oneWay.keys()].find(turned => turned !== part && this.carries(part, {turned}));
        if (diode !== undefined) blame(diode, part);
      }
    }
    const explained = new Set<number>();
    for (const {part, plus, fed} of needs) {
      const net = parts[part].pins.find(({pin}) => pin === plus)?.net;
      if (fed || net === undefined || this.reach(false, part).has(net)) continue;
      const diode = [...this.oneWay.keys()].find(turned => this.reach(false, part, {turned}).has(net));
      if (diode === undefined) continue;
      blame(diode, part);
      explained.add(part);
    }

    const say = (kind: RunNotice["kind"], part: number, text: string, advice: string): RunNotice => ({kind, level: "error", part, from: 0, text, advice});
    const refs = (list: number[]) => listed([...new Set(list)].map(part => parts[part].ref), "and", 8);
    const backwards = [...behind].map(([diode, others]) => {
      const side = names.pinText(diode, (this.oneWay.get(diode) as Lead).minus);
      return say("backwards", diode, `${parts[diode].ref} is in backwards: ${side} is on the supply's side, so no current gets through it${others.length ? ` to ${refs(others)}` : ""}.`, "Turn it round");
    });
    const cutOff = (["from", "to"] as const).flatMap(way => {
      const list = cut[way];
      if (!list.length) return [];
      const open = this.openPins(list);
      const why = open.length ? `${listed(open, "and", 5)} ${open.length === 1 ? "is" : "are"} joined to nothing` : "no wire or part leads there";
      const text = way === "from" ? `Nothing from the supply gets to ${refs(list)}: ${why}.` : `${refs(list)} ${list.length === 1 ? "has" : "have"} no way back to the supply's other side: ${why}.`;
      return [say("unpowered", list[0], text, way === "from" ? "Join what should feed it" : "Join its other side up")];
    });
    return {reasons: [...backwards, ...cutOff], explained};
  }

  // Whether current could get through a part at all, `way` diodes let it.
  private carries(part: number, way?: Way): boolean {
    const {pins} = this.circuit.parts[part];
    const [forward, back] = [this.reach(false, part, way), this.reach(true, part, way)];
    const own = way === "either" ? undefined : this.oneWay.get(part);
    return (own ? [[own.plus, own.minus]] : [[0, 1], [1, 0]]).some(([a, b]) => forward.has(pins[a].net) && back.has(pins[b].net));
  }

  // Every net current gets to from the sources, but not through `but`; `back`: that it gets to the sinks from.
  private reach(back: boolean, but: number, way?: Way): Set<number> {
    const {nets, parts} = this.circuit;
    const [starts, ends] = back ? [this.sinks, this.sources] : [this.sources, this.sinks];
    const reached = new Set(starts);
    // A set grows as it's gone through.
    for (const net of reached) {
      if (ends.has(net) && !starts.has(net)) continue;
      for (const [part, pin] of nets[net].pins) {
        if (part === but || this.apart.has(part)) continue;
        const lead = way === "either" ? undefined : this.oneWay.get(part);
        const isTurned = typeof way === "object" && way.turned === part;
        if (lead && pin !== (back !== isTurned ? lead.minus : lead.plus)) continue;
        for (const other of parts[part].pins) reached.add(other.net);
      }
    }
    return reached;
  }

  // The leads joined to nothing on what's cut off, through two-lead parts one after the other.
  private openPins(cut: number[]): string[] {
    const {nets, parts} = this.circuit;
    const seen = new Set(cut);
    const open: string[] = [];
    for (const part of seen) {
      parts[part].pins.forEach(({net}, pin) => {
        const {pins} = nets[net];
        if (pins.length === 1) open.push(this.names.pinText(part, pin));
        else if (!this.sources.has(net) && !this.sinks.has(net)) for (const [next] of pins) if (parts[next].pins.length === 2) seen.add(next);
      });
    }
    return open;
  }
}

// The places of a diode's leads, an LED's among them. A Zener lets current through both ways.
function diodeLeads({pins, definitionId = ""}: SimulationCircuit["parts"][number]): Lead | undefined {
  if (pins.length !== 2 || /zener|photo/.test(definitionId)) return undefined;
  const [plus, minus] = ["A", "K"].map(name => pins.findIndex(({mark}) => mark === name));
  return plus >= 0 && minus >= 0 ? {plus, minus} : undefined;
}
