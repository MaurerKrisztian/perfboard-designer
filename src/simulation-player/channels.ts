import type {SimulationCircuit, SimulationFrame, Trace} from "../simulation";
import {netTitle, type SimulationFocus} from "../simulation-view";
import type {ProbeSpec} from "./messages";

// What the scope is on: a trace for each thing, kept as long as there's room, and what to put it on for
// someone who hasn't picked anything yet.

const CHANNEL_COLORS = ["#ffb454", "#5ad1ff", "#ff7ab6", "#a3e635"] as const;

/** Something the scope shows: what's recorded, and the colour it's drawn in. */
export interface ScopeChannel extends ProbeSpec {
  color: string;
  // Picked by the simulator, for want of any picked by hand.
  auto?: boolean;
}

export type ProbePlace = Pick<ProbeSpec, "what" | "part" | "pin" | "from">;

export const channelId = ({what, part, pin, from}: ProbePlace) => [what, part, pin, ...(from ? [from.part, from.pin] : [])].join(":");

/** What it's on, as a person would say it. */
export function channelName(circuit: SimulationCircuit, {what, part, pin, from}: ProbePlace): string {
  const on = circuit.parts.find(({id}) => id === part);
  const net = on?.pins.find(item => item.pin === pin)?.net;
  if (!on || net === undefined) return "Not in this circuit";
  if (from) return from.part === part ? `Across ${on.ref}` : `${netTitle(circuit, net)}, from ${circuit.parts.find(({id}) => id === from.part)?.ref ?? "?"}`;
  return what === "volts" ? netTitle(circuit, net) : on.pins.length === 2 ? `Current in ${on.ref}` : `Current into ${on.ref} pin ${pin}`;
}

/** The net a channel's voltage is of. */
export function channelNet(circuit: SimulationCircuit, {what, part, pin}: ProbePlace): number | undefined {
  return what === "volts" ? circuit.parts.find(({id}) => id === part)?.pins.find(item => item.pin === pin)?.net : undefined;
}

/** Where its probes are on the circuit's picture, each with its number on the scope. */
export function probesOn(circuit: SimulationCircuit, channels: ScopeChannel[]): NonNullable<SimulationFocus["probes"]> {
  return channels.flatMap((channel, i) => {
    const net = channelNet(circuit, channel);
    return net === undefined ? [] : [{net, name: String(i + 1), color: channel.color}];
  });
}

/** With one more thing on it, picked by hand, in place of what it picked itself; the one it's had
 *  longest goes when it has no more room. */
export function withChannel(channels: ScopeChannel[], probe: ProbePlace): ScopeChannel[] {
  const own = channels.filter(({auto}) => !auto);
  const id = channelId(probe);
  if (own.some(channel => channel.id === id)) return channels;
  const kept = own.slice(-(CHANNEL_COLORS.length - 1));
  return [...kept, {...probe, id, color: freeColor(kept)}];
}

/** Without one of them. The others are picked by hand from here on, so it doesn't come back by itself. */
export function withoutChannel(channels: ScopeChannel[], id: string): ScopeChannel[] {
  return channels.filter(channel => channel.id !== id).map(({id: own, what, part, pin, from, color}) => ({id: own, what, part, pin, ...(from ? {from} : {}), color}));
}

const freeColor = (channels: ScopeChannel[]) => CHANNEL_COLORS.find(color => channels.every(channel => channel.color !== color)) ?? CHANNEL_COLORS[0];

// How many samples a trace keeps, at least: the older half goes when there are twice as many.
const KEPT = 120_000;

/** A trace that grows at its end and forgets at its start. */
export class TraceBuffer implements Trace {
  times = new Float64Array(0);
  values = new Float64Array(0);
  private allTimes = new Float64Array(1024);
  private allValues = new Float64Array(1024);
  private count = 0;

  append(times: Float64Array, values: Float64Array) {
    if (!times.length) return;
    // Started again from nothing.
    if (this.count && times[0] < this.allTimes[this.count - 1]) this.count = 0;
    if (this.count + times.length > 2 * KEPT) this.forget(Math.max(0, this.count + times.length - KEPT));
    const need = this.count + times.length;
    if (need > this.allTimes.length) {
      let size = this.allTimes.length;
      while (size < need) size *= 2;
      [this.allTimes, this.allValues] = [this.allTimes, this.allValues].map(old => {
        const more = new Float64Array(size);
        more.set(old.subarray(0, this.count));
        return more;
      });
    }
    this.allTimes.set(times, this.count);
    this.allValues.set(values, this.count);
    this.count = need;
    this.show();
  }

  clear() {
    this.count = 0;
    this.show();
  }

  private forget(samples: number) {
    const from = Math.min(samples, this.count);
    this.allTimes.copyWithin(0, from, this.count);
    this.allValues.copyWithin(0, from, this.count);
    this.count -= from;
  }

  private show() {
    this.times = this.allTimes.subarray(0, this.count);
    this.values = this.allValues.subarray(0, this.count);
  }
}

// How much of the way to where it is now what a net reached once is forgotten, at each frame: over
// some seconds, so what it did as the power came on doesn't count for ever.
const FORGETS = 0.004;

/** How far each net goes up and down lately, and how often it does. */
export class NetRanges {
  readonly low: Float64Array;
  readonly high: Float64Array;
  readonly hertz: Float64Array;

  constructor(nets: number) {
    this.low = new Float64Array(nets).fill(Infinity);
    this.high = new Float64Array(nets).fill(-Infinity);
    this.hertz = new Float64Array(nets);
  }

  add({low, high, hertz, volts}: SimulationFrame) {
    for (let i = 0; i < this.low.length; i++) {
      this.low[i] = Math.min(low[i], this.low[i] === Infinity ? low[i] : this.low[i] + (volts[i] - this.low[i]) * FORGETS);
      this.high[i] = Math.max(high[i], this.high[i] === -Infinity ? high[i] : this.high[i] + (volts[i] - this.high[i]) * FORGETS);
      this.hertz[i] = hertz[i];
    }
  }
}

interface PartPin {
  part: string;
  pin: number;
}

// The pins that may be worth a look on a scope, by their names alone, before anything has run.
function mayBeWorthSeeing(circuit: SimulationCircuit, most = 6): PartPin[] {
  return bestOf(circuit.nets.flatMap((_, i) => signalPin(circuit, i) ?? []), most);
}

// The pins most worth a look: of nets that go up and down by themselves, a chip's output first, then
// what it times or listens by, then what else swings. When nothing does, the one that may be.
function worthSeeing(circuit: SimulationCircuit, {low, high, hertz}: NetRanges, most = 2): PartPin[] {
  const full = Math.max(1, ...circuit.supplies.filter(({on, wave}) => on && !wave).map(({volts}) => volts));
  const moving = circuit.nets.flatMap((_, i) => {
    const swing = high[i] - low[i];
    const pin = swing >= 0.02 * full ? signalPin(circuit, i) : undefined;
    // How often a slow one turns isn't known for a while: its pin's name says it does.
    return pin && (hertz[i] > 0 || pin.known) ? [{...pin, score: pin.score + Math.min(1, swing / full)}] : [];
  });
  return moving.length ? bestOf(moving, most) : mayBeWorthSeeing(circuit, 1);
}

const bestOf = (pins: (PartPin & {score: number})[], most: number): PartPin[] =>
  pins.sort((a, b) => b.score - a.score).slice(0, most).map(({part, pin}) => ({part, pin}));

// The pin that says the most of what a net's for, and how much that says: nothing for a supply's.
function signalPin(circuit: SimulationCircuit, index: number): PartPin & {score: number; known: boolean} | undefined {
  const net = circuit.nets[index];
  if (net.rail || index === circuit.ground) return undefined;
  const pins = net.pins.map(([part, pin]) => ({part: circuit.parts[part], pin: circuit.parts[part].pins[pin]}));
  const says = (word: RegExp) => pins.find(({pin}) => word.test(pin.label ?? "") || word.test(pin.mark ?? ""));
  const output = says(/^(\/?OUT\w*|\/?\w?Q\d*|\d?Y\d?)$/i);
  const senses = says(/^(TRIG|THRESH|THR|IN\d?|RC|CT|CX\w*)$/i);
  // On its own it's worth less than any that lead somewhere, and only as an output.
  const alone = pins.length < 2;
  const best = output ?? (alone ? undefined : senses ?? pins.find(({part}) => part.kind === "ic") ?? pins[0]);
  if (!best) return undefined;
  return {part: best.part.id, pin: best.pin.pin, score: (alone ? -1 : output ? 2 : senses ? 1 : 0) + (net.name ? 0.4 : 0), known: !alone && !!(output ?? senses)};
}

// When a circuit is looked over for what to put on the scope, in s from when it was built: a slow blinker
// takes a while to show what it does.
const LOOKS = [0.4, 1.1, 2.4, 4, 7, 12];

const voltsAt = ({part, pin}: PartPin): ProbeSpec => ({id: channelId({what: "volts", part, pin}), what: "volts", part, pin});

/** Watches a circuit as it runs for what's worth having on the scope, until someone picks. */
export class Lookout {
  readonly ranges: NetRanges;
  // What the scope may be on next: recorded too, so what it turns out to be on is there from the start.
  likely: ProbeSpec[];
  // How long it's been running since it was built, on the screen's clock.
  ranFor = 0;
  private looks = 0;

  constructor(private readonly circuit: SimulationCircuit) {
    this.ranges = new NetRanges(circuit.nets.length);
    this.likely = mayBeWorthSeeing(circuit).map(voltsAt);
  }

  /** What the scope should be on from here on, when it's time to say. */
  look(channels: ScopeChannel[]): ScopeChannel[] | undefined {
    if (this.looks >= LOOKS.length || this.ranFor < LOOKS[this.looks]) return undefined;
    this.looks++;
    const {circuit} = this;
    const last = this.looks === LOOKS.length;
    if (last) this.likely = [];
    if (channels.some(({auto}) => !auto)) {
      this.looks = LOOKS.length;
      return undefined;
    }
    const picks = worthSeeing(circuit, this.ranges).map(voltsAt);
    // One that's on it already keeps its place and its colour.
    const next = channels.filter(({id}) => picks.some(pick => pick.id === id));
    for (const pick of picks) {
      if (next.some(({id}) => id === pick.id)) continue;
      next.push({...pick, auto: true, color: freeColor(next)});
    }
    const same = next.length === channels.length && next.every(({id}, i) => channels[i].id === id);
    // Two that were worth seeing when the circuit was first built still are when it's built again.
    if (!same && (next.length >= channels.length || !channels.every(({part}) => circuit.parts.some(({id}) => id === part)))) return next;
    // The same, now that nothing else has to be recorded.
    return last ? channels : undefined;
  }
}
