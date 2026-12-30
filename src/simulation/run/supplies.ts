import {MINUS, PLUS, railSide, railVolts} from "../../project-file/rails";
import {modelFor} from "../models";
import type {PowerRole, PowerSource} from "../models/part-builder";
import {voltsOf} from "../models/values";
import type {SimNetlist, SimPart, SimPin, SimPlace} from "../netlist/netlist";
import type {SignalWave} from "./sources";

// Where a circuit's power comes from. Nobody draws the bench supply their board is wired to: it's a
// screw terminal with + and − beside it, a jack, a "+9V" written by a hole, a VCC on a schematic. So
// this reads a circuit as a person would, to run it with nothing to set up:
//
// 1. batteries, wherever they are;
// 2. what a supply plugs into or is wired to: a jack, or a connector whose pins are marked as one or
//    are on the circuit's supply rails, unless that rail is fed already (by a battery, or by another
//    connector through a diode, a switch or a regulator: then this one leads out);
// 3. a dev board's USB cable, when nothing else feeds it;
// 4. rails that a note, a power port or a breadboard's edge names, and nothing feeds;
// 5. with none of those, across the chips' supply pins, or the one connector there is.
//
// How many volts is what's written, else what the parts on it are made for. Everything it decided is
// said in `why`, and can be changed. A supply pin nothing feeds is left as it is, and reported: that's
// a mistake to find, not one to mend.

export interface SupplyEnd {
  net: number;
  // The pin it's put in at: a part of the netlist's, and the pin's number.
  part?: number;
  pin?: number;
  at: SimPlace;
}

export interface SimSupply {
  id: string;
  // What to call it: "BT1", "J1", "VCC".
  name: string;
  kind: PowerSource["kind"] | "connector" | "rail" | "added" | "signal";
  plus: SupplyEnd;
  minus: SupplyEnd;
  volts: number;
  // The resistance it has inside, the most it gives at all, and the most it should for long.
  ohms: number;
  amps: number;
  fair: number;
  // Why it's taken to be there, and to have that voltage.
  why: string;
  // Its voltage is a guess: nothing says it.
  assumed: boolean;
  on: boolean;
  // A signal generator's: `volts` is its middle then.
  wave?: SignalWave;
}

export interface CircuitPower {
  supplies: SimSupply[];
  // The net everything is measured from.
  ground?: number;
  // The nets a supply gets to, straight or through switches, diodes and regulators.
  fed: ReadonlySet<number>;
}

// What a supply with nothing said about it is like: a bench supply set to give up to 3 A.
const BENCH = {ohms: 0.05, amps: 4, fair: 2};
// How near a pin a note on an empty hole still says something of it, in holes.
const BESIDE = 3.2;

const labelOf = (pin: SimPin) => pin.label ?? pin.mark ?? "";
const isPlus = (pin: SimPin) => [pin.label, pin.mark].some(name => name !== undefined && (PLUS.test(name) || railSide(name) === "positive"));
const isMinus = (pin: SimPin) => [pin.label, pin.mark].some(name => name !== undefined && (MINUS.test(name) || ["ground", "low"].includes(railSide(name) ?? "")));
const isNegative = (pin: SimPin) => railSide(pin.label ?? "") === "negative";
const quoted = (volts: number) => `${Number(volts.toFixed(2))} V`;

/** The circuit's supplies, those `added` by hand among them, so that nothing is taken to be there for
 *  what they feed. */
export function findPower(netlist: SimNetlist, added: SimSupply[] = [], programs?: ReadonlyMap<string, unknown>): CircuitPower {
  return new PowerFinder(netlist, added, programs).find();
}

class PowerFinder {
  private readonly roles: PowerRole[];
  // From each net, the nets its supply gets to at once, whether that's through a part that makes
  // another voltage of it, and whether one gets back the same way.
  private readonly onward: {to: number; changes: boolean; back: boolean}[][];
  // The nets a part gives a supply when it has one: what's on them is fed by it.
  private readonly given = new Set<number>();
  private readonly supplies: SimSupply[] = [];
  // The nets a signal generator is on: a connector there is where a signal comes in.
  private readonly signals: ReadonlySet<number>;

  constructor(private readonly netlist: SimNetlist, private readonly added: SimSupply[], programs?: ReadonlyMap<string, unknown>) {
    const {nets, parts} = netlist;
    this.signals = new Set(added.filter(supply => supply.wave).map(supply => supply.plus.net));
    // A sketch can use a board's USB supply, serial port and LEDs without any external wiring.
    // Leave unused boards and bare chips out of the supply search as before.
    const wired = (part: SimPart) => part.pins.some(pin => nets[pin.net].pins.length > 1);
    this.roles = parts.map(part => {
      const role = modelFor(part)?.power?.(part) ?? {};
      const standalone = role.source?.kind === "usb" && programs?.has(part.id);
      return wired(part) || standalone || (role.source && !role.source.spare) ? role : {};
    });
    this.onward = nets.map(() => []);
    this.roles.forEach(({passes = [], gives = []}, i) => {
      const out = new Set(gives.map(({pin}) => this.netOf(i, pin)));
      for (const [from, to, way] of passes) {
        const a = this.netOf(i, from), b = this.netOf(i, to);
        if (a === undefined || b === undefined || a === b) continue;
        const back = way !== "one-way";
        this.onward[a].push({to: b, changes: out.has(b), back});
        if (back) this.onward[b].push({to: a, changes: out.has(a), back});
      }
    });
    // A regulator with nothing that could feed its input gives nothing: it's in backwards, say.
    const entries = nets.flatMap((net, n) => net.inlets.some(({level}) => level !== "ground") || net.pins.some(([i]) => this.roles[i].connector || this.roles[i].source) ? [n] : []);
    this.roles.forEach(({takes = [], gives = [], source}, i) => {
      const inputs = takes.map(({plus}) => this.netOf(i, plus));
      if (!source && inputs.length && !entries.some(n => inputs.some(input => input !== undefined && this.reach(n).has(input)))) return;
      for (const {pin} of gives) {
        const net = this.netOf(i, pin);
        if (net !== undefined) this.given.add(net);
      }
    });
  }

  find(): CircuitPower {
    const {added} = this;
    this.supplies.push(...added.filter(supply => !supply.wave));
    this.addSources(source => source.kind === "battery" || source.kind === "ac-dc");
    this.addConnectors();
    this.addSources(source => !!source.spare);
    this.addRails();
    if (!this.supplies.some(supply => supply.on)) this.addForChips();
    if (!this.supplies.some(supply => supply.on) && !this.signals.size) this.addForLoneConnector();
    return {supplies: [...this.supplies.filter(supply => !added.includes(supply)), ...added], ground: this.ground(), fed: this.fed()};
  }

  // --- Reading the circuit ---

  private pinOf(part: number, pin: number): SimPin | undefined {
    return this.netlist.parts[part].pins.find(item => item.pin === pin);
  }

  private netOf(part: number, pin: number): number | undefined {
    return this.pinOf(part, pin)?.net;
  }

  /** Every net a supply on `net` gets to; `straight`: only those it gets to at its own voltage. */
  private reach(net: number, straight = false): Set<number> {
    const reached = new Set([net]);
    // A set grows as it's gone through.
    for (const at of reached) for (const {to, changes} of this.onward[at]) if (!straight || !changes) reached.add(to);
    return reached;
  }

  /** The nets that are one with a net through a part: those of a board's several GND pins, the two
   *  sides of a switch in the wire back to the battery. */
  private oneWith(net: number): Set<number> {
    const reached = new Set([net]);
    for (const at of reached) for (const {to, changes, back} of this.onward[at]) if (back && !changes) reached.add(to);
    return reached;
  }

  private fed(): Set<number> {
    const nets = new Set<number>();
    for (const {plus, minus, on} of this.supplies) {
      if (!on) continue;
      for (const net of this.reach(plus.net)) nets.add(net);
      for (const net of this.oneWith(minus.net)) nets.add(net);
    }
    return nets;
  }

  private takes(): {part: number; plus: number; minus: number; volts: number; most: number; plusPin: number; minusPin: number}[] {
    return this.roles.flatMap(({takes = []}, part) => takes.flatMap(({plus, minus, volts, most}) => {
      const a = this.netOf(part, plus), b = this.netOf(part, minus);
      return a === undefined || b === undefined ? [] : [{part, plus: a, minus: b, volts, most, plusPin: plus, minusPin: minus}];
    }));
  }

  // The circuit's 0 V: a net called so, the one with the most on it if there are several.
  private groundNet(): number | undefined {
    const {nets} = this.netlist;
    const grounds = nets.map((net, i) => ({net, i})).filter(({net}) => net.rail?.level === "ground" || net.inlets.some(inlet => inlet.level === "ground"));
    if (grounds.length) return grounds.reduce((best, item) => item.net.pins.length > best.net.pins.length ? item : best).i;
    return this.takes()[0]?.minus;
  }

  private ground(): number | undefined {
    const ends = this.supplies.filter(supply => supply.on).flatMap(({minus, plus}) => [minus.net, plus.net]);
    const named = this.groundNet();
    return named !== undefined && ends.some(end => this.oneWith(end).has(named)) ? named : ends[0];
  }

  private endAt(part: number, pin: SimPin): SupplyEnd {
    return {net: pin.net, part, pin: pin.pin, at: pin.at};
  }

  // A net's own place: where the project says its supply comes in, else a pin of it.
  private endOf(net: number): SupplyEnd {
    const {inlets, pins} = this.netlist.nets[net];
    if (inlets.length) return {net, at: inlets[0].at};
    const [part, pin] = pins[0];
    return {net, at: this.netlist.parts[part].pins[pin].at};
  }

  // --- Batteries and dev boards ---

  private addSources(wanted: (source: PowerSource) => boolean) {
    this.roles.forEach(({source, connector, takes = []}, i) => {
      if (!source || connector || !wanted(source)) return;
      const part = this.netlist.parts[i];
      const plus = this.pinOf(i, source.plus), minus = this.pinOf(i, source.minus);
      if (!plus || !minus) return;
      const fed = source.spare ? this.fed() : new Set<number>();
      const on = ![plus.net, ...takes.map(take => this.netOf(i, take.plus))].some(net => net !== undefined && fed.has(net));
      this.supplies.push({
        id: `part:${part.id}`, name: source.kind === "usb" ? `${part.ref}'s USB` : part.ref, kind: source.kind, plus: this.endAt(i, plus), minus: this.endAt(i, minus),
        volts: source.volts, ohms: source.ohms, amps: source.amps, fair: source.fair ?? source.amps / 2, assumed: false, on,
        why: on ? `${part.ref} is ${source.what}` : `${part.ref} is supplied by the circuit, so its USB cable is out`,
      });
    });
  }

  // --- Connectors ---

  private addConnectors() {
    const candidates = this.connectorEnds();
    // One that another at least as likely feeds through a diode, a switch or a regulator leads out.
    const upstream = candidates.filter(({pin, strength}) => !candidates.some(other =>
      other.strength >= strength && other.pin.net !== pin.net && this.reach(other.pin.net).has(pin.net) && !this.reach(pin.net).has(other.pin.net)));
    for (const {part, pin, strength, source} of upstream) {
      const fed = this.fed();
      if (fed.has(pin.net)) continue;
      // What it would feed has a supply already, so it leads to something the circuit works.
      const spare = this.supplies.some(supply => supply.on) && this.wants(pin.net).every(net => fed.has(net));
      if (strength < 4 && (spare || this.given.has(pin.net) || this.isDriven(pin.net))) continue;
      const minus = this.minusFor(part, pin, source);
      if (minus) this.addAt(this.endAt(part, pin), minus, source);
    }
    // A split supply's negative side, from the connector's own ground.
    this.netlist.parts.forEach((part, i) => {
      if (!this.roles[i].connector) return;
      const negative = part.pins.find(isNegative), ground = part.pins.find(isMinus);
      if (!negative || !ground || this.fed().has(negative.net) || this.given.has(negative.net)) return;
      const volts = Math.abs(railVolts(labelOf(negative)) ?? this.supplies.find(supply => supply.minus.net === ground.net)?.volts ?? 9);
      this.supplies.push({
        ...BENCH, id: `pin:${part.id}:${negative.pin}`, name: `${part.ref} (−)`, kind: "connector", plus: this.endAt(i, ground), minus: this.endAt(i, negative),
        volts, assumed: railVolts(labelOf(negative)) === undefined, on: true, why: `${part.ref}'s pin ${negative.pin} is marked ${labelOf(negative)}`,
      });
    });
  }

  // The nets that need a supply that one on `net` gets to: named rails, and chips' supply pins.
  private wants(net: number): number[] {
    const {nets} = this.netlist;
    const taken = new Set(this.takes().map(take => take.plus));
    return [...this.reach(net)].filter(at => nets[at].rail?.level === "positive" || taken.has(at));
  }

  private isGround(net: number): boolean {
    const level = this.netlist.nets[net].rail?.level;
    return level === "ground" || level === "negative" || (!level && this.takes().some(take => take.minus === net));
  }

  // Whether a chip or a transistor works a net. Not a chip with its own supply there, whose reset or
  // input is tied to it, nor by what it gives others, which `given` knows of.
  private isDriven(net: number): boolean {
    const {nets, parts} = this.netlist;
    return nets[net].pins.some(([i, k]) => {
      const {pins} = parts[i], {pin} = pins[k];
      const {takes, gives = [], oneWay, passes} = this.roles[i];
      if (takes) return !takes.some(take => this.netOf(i, take.plus) === net) && !gives.some(give => give.pin === pin);
      return pins.length === 3 && !!oneWay && passes?.[0][0] === pin && !this.wants(net).includes(net);
    });
  }

  // The connectors' pins a supply's + may come in at, the likeliest first.
  private connectorEnds() {
    const {parts, nets} = this.netlist;
    const ends = parts.flatMap((part, i) => {
      const {connector, source} = this.roles[i];
      if (!connector || part.pins.some(pin => this.signals.has(pin.net))) return [];
      // One a supply comes in at mostly has its other pin on the circuit's 0 V: one that goes to a
      // fan or a relay has it on a transistor.
      const both = part.pins.some(pin => this.isGround(pin.net) || isMinus(pin));
      return part.pins.flatMap(pin => {
        const strength = source ? (pin.pin === source.plus ? 4 : 0)
          : isMinus(pin) || isNegative(pin) || this.isGround(pin.net) ? 0
          : isPlus(pin) ? 3
          : nets[pin.net].rail?.level === "positive" ? (both ? 2 : 1)
          : this.wants(pin.net).length ? (both ? 1.5 : 0.5) : 0;
        return strength ? [{part: i, pin, strength, source: source && {...source}, size: part.pins.length, header: /header/.test(part.definitionId ?? "")}] : [];
      });
    });
    return ends.sort((a, b) => b.strength - a.strength || Number(a.header) - Number(b.header) || a.size - b.size || a.part - b.part);
  }

  // Where that supply's − goes: on the same connector, else on another one, else the circuit's ground.
  private minusFor(part: number, plus: SimPin, source?: PowerSource): SupplyEnd | undefined {
    const {parts, nets} = this.netlist;
    if (source) {
      const pin = this.pinOf(part, source.minus);
      if (pin && pin.net !== plus.net) return this.endAt(part, pin);
    }
    const order = [part, ...parts.map((_, i) => i).filter(i => i !== part && this.roles[i].connector && !this.roles[i].source)];
    for (const fits of [isMinus, (pin: SimPin) => this.isGround(pin.net)]) {
      for (const i of order) {
        const pin = parts[i].pins.find(item => item.net !== plus.net && fits(item));
        if (pin) return this.endAt(i, pin);
      }
    }
    // A plain two-pin connector with its other pin on a net of no name.
    if (parts[part].pins.length === 2) {
      const other = parts[part].pins.find(pin => pin.net !== plus.net && !isPlus(pin) && nets[pin.net].rail?.level !== "positive");
      if (other) return this.endAt(part, other);
    }
    const ground = this.groundNet();
    return ground === undefined || ground === plus.net ? undefined : this.endOf(ground);
  }

  private addAt(plus: SupplyEnd, minus: SupplyEnd, source?: PowerSource) {
    const part = this.netlist.parts[plus.part as number];
    const said = this.statedVolts(plus);
    // One plugs in what suits the circuit; a USB cable gives what it gives.
    const usual = said || source?.kind === "usb" ? undefined : this.usualVolts(plus.net);
    const volts = said?.volts ?? usual?.volts ?? source?.volts ?? 5;
    const pin = part.pins.find(item => item.pin === plus.pin);
    const marked = pin && isPlus(pin) ? `${part.ref}'s pin ${pin.pin} is marked ${labelOf(pin)}` : `${part.ref} is on the circuit's supply`;
    this.supplies.push({
      ...BENCH, ...(source ? {ohms: source.ohms, amps: source.amps, fair: source.fair ?? source.amps / 2} : {}),
      id: `part:${part.id}`, name: part.ref, kind: source?.kind ?? "connector", plus, minus, volts, on: true,
      assumed: !said && !(source?.kind === "usb"),
      why: `${source ? `${part.ref} takes ${source.what}` : marked}; ${said?.why ?? usual?.why ?? (source ? `${quoted(volts)} is usual for one` : "5 V, as nothing says how many")}`,
    });
  }

  // --- How many volts ---

  // The voltage written on or by where a supply comes in.
  private statedVolts({net, part, pin: number, at}: SupplyEnd): {volts: number; why: string} | undefined {
    const {nets, parts, loose} = this.netlist;
    const say = (volts: number | undefined, why: string) => volts !== undefined && volts > 0 ? {volts, why} : undefined;
    const connector = part === undefined ? undefined : parts[part];
    const pin = connector?.pins.find(item => item.pin === number);
    const value = connector && !this.roles[part as number].source ? voltsOf(connector.value) : voltsOf(connector?.value);
    const found = say(value, `its value is ${connector?.value}`)
      ?? say(pin && railVolts(labelOf(pin)), "that's its voltage");
    if (found) return found;
    for (const reached of this.reach(net, true)) {
      const {inlets, rail, name} = nets[reached];
      const inlet = inlets.find(item => (item.volts ?? 0) > 0);
      const stated = say(inlet?.volts, `it says ${inlet?.name} there`) ?? say(rail?.volts, `that net is ${rail?.name}`) ?? say(railVolts(name ?? ""), `that net is ${name}`);
      if (stated) return stated;
    }
    const near = loose.filter(note => (note.volts ?? 0) > 0).map(note => ({note, away: Math.hypot(note.at[0] - at[0], note.at[1] - at[1])}))
      .filter(({away}) => away <= BESIDE).sort((a, b) => a.away - b.away)[0];
    return near && say(near.note.volts, `it says ${near.note.name} beside it`);
  }

  // What the parts it supplies are made for: as much as they usually run from, and no more than the
  // most delicate of them takes.
  private usualVolts(net: number): {volts: number; why: string} | undefined {
    const reached = this.reach(net, true);
    const takers = this.takes().filter(take => reached.has(take.plus));
    if (!takers.length) return undefined;
    const most = Math.min(...takers.map(take => take.most));
    const fitting = takers.filter(take => take.volts <= most);
    const best = (fitting.length ? fitting : takers).reduce((a, b) => b.volts > a.volts ? b : a);
    const {ref, name} = this.netlist.parts[best.part];
    return {volts: best.volts, why: `${quoted(best.volts)}, which suits ${ref} (${name})`};
  }

  // --- Rails ---

  private addRails() {
    this.netlist.nets.forEach((net, i) => {
      const inlet = net.inlets.find(item => item.level !== "ground");
      if (!inlet || this.fed().has(i) || this.given.has(i)) return;
      const ground = this.groundNet();
      if (ground === undefined || ground === i) return;
      const negative = inlet.level === "negative";
      const said = negative ? {volts: Math.abs(inlet.volts ?? 0) || undefined, why: ""} : this.statedVolts({net: i, at: inlet.at});
      const usual = said?.volts ? undefined : negative ? this.supplies[0] : this.usualVolts(i);
      const here = this.endOf(i), other = this.endOf(ground);
      const where = {note: `a note says ${inlet.name}`, label: `the schematic's ${inlet.name}`, breadboard: `the breadboard's ${inlet.name} rail`}[inlet.by];
      const volts = said?.volts ?? usual?.volts ?? 5;
      this.supplies.push({
        ...BENCH, id: `rail:${inlet.name}`, name: inlet.name, kind: "rail", plus: negative ? other : here, minus: negative ? here : other,
        volts, assumed: !said?.volts, on: true,
        why: `${where}; ${said?.volts ? quoted(volts) : (usual && "why" in usual && !negative && usual.why) || "5 V, as nothing says how many"}`,
      });
    });
  }

  // --- With nothing said ---

  private addForChips() {
    const takes = this.takes();
    // Not one that another feeds, and the one most of them are on.
    const count = (net: number) => takes.filter(take => take.plus === net).length * 100 + this.netlist.nets[net].pins.length;
    const first = takes.filter(({plus}) => !takes.some(other => other.plus !== plus && this.reach(other.plus).has(plus) && !this.reach(plus).has(other.plus)))
      .sort((a, b) => count(b.plus) - count(a.plus))[0];
    if (!first) return;
    const {ref} = this.netlist.parts[first.part];
    const plusPin = this.pinOf(first.part, first.plusPin), minusPin = this.pinOf(first.part, first.minusPin);
    const said = this.statedVolts({net: first.plus, at: this.endOf(first.plus).at});
    const usual = this.usualVolts(first.plus);
    const name = this.netlist.nets[first.plus].name ?? (plusPin && labelOf(plusPin)) ?? "Supply";
    if (!plusPin || !minusPin) return;
    this.supplies.push({
      ...BENCH, id: `rail:${name}`, name, kind: "rail", plus: this.endOf(first.plus), minus: this.endOf(first.minus),
      volts: said?.volts ?? usual?.volts ?? first.volts, assumed: true, on: true,
      why: `nothing here says where its power comes in, so it's taken to be across ${ref}'s ${labelOf(plusPin) || `pin ${plusPin.pin}`} and ${labelOf(minusPin) || `pin ${minusPin.pin}`}`
        + (said ? `; ${said.why}` : usual ? `; ${usual.why}` : ""),
    });
  }

  // A connector with nothing on it to go by: the one, and the way round, that suits the others best.
  private addForLoneConnector() {
    const ways = this.netlist.parts.flatMap(({pins}, i) => {
      if (!this.roles[i].connector || pins.length !== 2 || pins[0].net === pins[1].net) return [];
      const [a, b] = pins;
      return [[a, b], [b, a]].map(([plus, minus]) => ({i, plus, minus, suits: this.suits(i, plus.net, minus.net)}));
    });
    if (!ways.length) return;
    const {i, plus, minus, suits} = ways.reduce((best, way) => way.suits > best.suits ? way : best);
    const other = ways.find(way => way.i === i && way.plus !== plus);
    const {id, ref} = this.netlist.parts[i];
    const said = this.statedVolts(this.endAt(i, plus)) ?? this.statedVolts(this.endAt(i, minus));
    const usual = this.usualVolts(plus.net);
    const round = this.isGround(minus.net) ? `as pin ${minus.pin} is on 0 V` : suits === other?.suits ? "though nothing says which way round" : "the way round that suits the other parts";
    this.supplies.push({
      ...BENCH, id: `part:${id}`, name: ref, kind: "connector", plus: this.endAt(i, plus), minus: this.endAt(i, minus),
      volts: said?.volts ?? usual?.volts ?? 5, assumed: true, on: true,
      why: `${ref} is where its power can come in, with + on pin ${plus.pin}, ${round}; ${said?.why ?? usual?.why ?? "5 V, as nothing says how many"}`,
    });
  }

  // How well the circuit works with its + and its 0 V on these two nets: how much of what only works one
  // way round carries current from the one to the other. Not at all with the + where the circuit has its
  // 0 V, or where a diode would short it: one across a coil or a supply has its band to the +.
  private suits(connector: number, plus: number, minus: number): number {
    const {nets, parts} = this.netlist;
    const from = this.along(plus, minus, connector), to = this.along(minus, plus, connector, true);
    const working = parts.reduce((sum, _, i) => sum + this.waysThrough(i).filter(([a, b]) => from.has(a) && to.has(b)).length, 0);
    // Of two that suit it alike, the one with more on it: the other leads to a button or a motor.
    const much = 0.001 * (nets[plus].pins.length + nets[minus].pins.length);
    return working + much + (this.isGround(plus) ? -1000 : this.isGround(minus) ? 1000 : 0) - (this.reach(plus, true).has(minus) ? 100 : 0);
  }

  // The nets that current from one net gets to, or, `back`, that it can get there from, short of the
  // supply's other net: through the parts that only work one way round that way, the others either way.
  private along(net: number, end: number, connector: number, back = false): Set<number> {
    const {nets, parts} = this.netlist;
    const reached = new Set([net]);
    for (const at of reached) {
      for (const [i] of nets[at].pins) {
        if (i === connector) continue;
        const ways = this.waysThrough(i);
        const on = ways.length ? ways.filter(way => way[back ? 1 : 0] === at).map(way => way[back ? 0 : 1]) : parts[i].pins.map(pin => pin.net);
        for (const to of on) if (to !== end) reached.add(to);
      }
    }
    return reached;
  }

  // The nets current goes in and out at, of a part that only works one way round: as its model says,
  // else by its marks.
  private waysThrough(i: number): [number, number][] {
    const {pins} = this.netlist.parts[i];
    const {oneWay} = this.roles[i];
    const marked = (...names: RegExp[]) => pins.length === 2 ? pins.find(pin => names.some(name => name.test(labelOf(pin))))?.net : undefined;
    const ways = oneWay ? oneWay.map(([into, out]) => [this.netOf(i, into), this.netOf(i, out)]) : [[marked(/^A$/, PLUS), marked(/^K$/, MINUS)]];
    return ways.filter((way): way is [number, number] => way[0] !== undefined && way[1] !== undefined);
  }
}
