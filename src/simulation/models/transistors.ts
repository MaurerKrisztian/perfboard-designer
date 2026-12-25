import {Bjt, type BjtSpec, Diode, Mosfet, type MosfetSpec} from "../engine/devices";
import type {Terminal} from "../engine/circuit";
import type {SimPart} from "../netlist/netlist";
import {junction, RECTIFIER} from "./diodes";
import {type PartBuilder, type PartModel, pinNamed, type PowerRole} from "./part-builder";
import {unread} from "./values";

// Transistors: bipolar ones, Darlingtons, MOSFETs and JFETs, by the type their value (or the name
// someone gave the package) says, else a usual one of the kind their symbol is.

interface BipolarType {
  spec: BjtSpec;
  pnp?: boolean;
  // Two in one package, the first driving the second.
  darlington?: boolean;
  // The most it takes: collector current, collector voltage, and heat with no heat sink.
  amps: number;
  volts: number;
  watts: number;
  // Its legs from the left, its flat side towards you.
  legs: string;
}

const bipolar = (
  gain: number, saturation: number, knee: number, amps: number, volts: number, watts: number, legs: string, more: Partial<BipolarType> = {},
): BipolarType => ({spec: {gain, saturation, knee, early: 80}, amps, volts, watts, legs, ...more});

const pnp = {pnp: true};
const NPN_SMALL = bipolar(200, 6.7e-15, 0.2, 0.2, 40, 0.6, "EBC");
const PNP_SMALL = bipolar(180, 1.4e-15, 0.15, 0.2, 40, 0.6, "EBC", pnp);
const NPN_POWER = bipolar(60, 4e-13, 3, 3, 60, 2, "BCE");
const PNP_POWER = bipolar(60, 4e-13, 3, 3, 60, 2, "BCE", pnp);
const NPN_TO126 = bipolar(100, 5e-14, 1.2, 1.5, 80, 1.25, "ECB");
const PNP_TO126 = bipolar(100, 5e-14, 1.2, 1.5, 80, 1.25, "ECB", pnp);
const darlington = (volts: number, more: Partial<BipolarType> = {}) => bipolar(60, 1e-13, 4, 5, volts, 2, "BCE", {darlington: true, ...more});

const BIPOLAR_TYPES: [RegExp, BipolarType][] = [
  [/P?N2222/, bipolar(200, 1.43e-14, 0.6, 0.6, 40, 0.5, "EBC")],
  [/P?N2907/, bipolar(200, 6.5e-16, 0.8, 0.6, 60, 0.5, "EBC", pnp)],
  [/2N3904/, NPN_SMALL],
  [/2N3906/, PNP_SMALL],
  [/2N5551/, bipolar(120, 2.5e-15, 0.3, 0.6, 160, 0.6, "EBC")],
  [/2N5401/, bipolar(120, 2.5e-15, 0.3, 0.6, 150, 0.6, "EBC", pnp)],
  [/BC5(4[6-9]|50)/, bipolar(300, 1.8e-14, 0.14, 0.1, 45, 0.5, "CBE")],
  [/BC5(5[6-9]|60)/, bipolar(300, 1.8e-14, 0.1, 0.1, 45, 0.5, "CBE", pnp)],
  [/BC33[78]/, bipolar(250, 4e-14, 0.6, 0.8, 45, 0.6, "CBE")],
  [/BC32[78]/, bipolar(250, 4e-14, 0.6, 0.8, 45, 0.6, "CBE", pnp)],
  [/BC517/, bipolar(150, 2e-14, 0.5, 1, 30, 0.6, "CBE", {darlington: true})],
  [/BC516/, bipolar(150, 2e-14, 0.5, 1, 30, 0.6, "CBE", {darlington: true, pnp: true})],
  [/MPSA1[34]/, bipolar(100, 2e-14, 0.5, 0.5, 30, 0.6, "EBC", {darlington: true})],
  [/MPSA42/, bipolar(80, 1e-14, 0.2, 0.5, 300, 0.6, "EBC")],
  [/S?S8050/, bipolar(200, 3e-14, 0.8, 0.5, 25, 0.6, "EBC")],
  [/S?S8550/, bipolar(200, 3e-14, 0.8, 0.5, 25, 0.6, "EBC", pnp)],
  [/S9012/, bipolar(150, 2e-14, 0.4, 0.5, 25, 0.6, "EBC", pnp)],
  [/S901[348]/, bipolar(200, 2e-14, 0.4, 0.3, 25, 0.5, "EBC")],
  [/S9015/, bipolar(250, 1e-14, 0.2, 0.1, 45, 0.45, "EBC", pnp)],
  [/C1815|C945/, bipolar(200, 1e-14, 0.2, 0.15, 50, 0.4, "ECB")],
  [/A1015|A733/, bipolar(200, 1e-14, 0.2, 0.15, 50, 0.4, "ECB", pnp)],
  [/2N5550/, bipolar(120, 2.5e-15, 0.3, 0.6, 140, 0.6, "EBC")],
  [/2N4401/, bipolar(180, 2.6e-14, 0.6, 0.6, 40, 0.6, "EBC")],
  [/2N4403/, bipolar(180, 2e-14, 0.6, 0.6, 40, 0.6, "EBC", pnp)],
  [/2N508[89]/, bipolar(500, 5.9e-15, 0.1, 0.05, 30, 0.6, "EBC")],
  [/BC10[789]/, bipolar(300, 1.8e-14, 0.14, 0.1, 45, 0.3, "EBC")],
  [/BC63[579]/, bipolar(120, 5e-14, 1.2, 1, 60, 0.8, "ECB")],
  [/BC6(36|38|40)/, bipolar(120, 5e-14, 1.2, 1, 60, 0.8, "ECB", pnp)],
  [/TIP12[012]/, darlington(100)],
  [/TIP12[567]/, darlington(100, pnp)],
  [/BD6(75|77|79|81)/, darlington(80, {amps: 4, watts: 1.25, legs: "ECB"})],
  [/BD6(76|78|80|82)/, darlington(80, {amps: 4, watts: 1.25, legs: "ECB", ...pnp})],
  [/TIP(29|31)/, NPN_POWER],
  [/TIP(30|32)/, PNP_POWER],
  [/TIP41|BD243|MJE3055|2N3055/, bipolar(50, 1e-12, 6, 6, 60, 2, "BCE")],
  [/TIP42|BD244|MJE2955/, bipolar(50, 1e-12, 6, 6, 60, 2, "BCE", pnp)],
  [/BD13[579]/, NPN_TO126],
  [/BD1(36|38|40)/, PNP_TO126],
  [/D882/, bipolar(160, 2e-13, 3, 3, 30, 1.25, "ECB")],
  [/B772/, bipolar(160, 2e-13, 3, 3, 30, 1.25, "ECB", pnp)],
];

const spelt = (text = "") => text.toUpperCase().replace(/[\s_-]/g, "");

// Its type among these: as its value says, or the name of a package someone renamed.
const typeIn = <T>(types: [RegExp, T][], {value, name}: SimPart): T | undefined =>
  types.find(([type]) => type.test(spelt(value)))?.[1] ?? types.find(([type]) => type.test(spelt(name)))?.[1];

// The kind it's drawn as, or says it is.
const PNP = /PNP/, P_CHANNEL = /PCH|PMOS|PFET/;
const isPnp = (part: SimPart) => part.variant === "pnp" || PNP.test(spelt(part.value) + spelt(part.name));
const isPChannel = (part: SimPart) => part.variant === "pmos" || P_CHANNEL.test(spelt(part.value) + spelt(part.name));

// Why it's taken as a usual one: its value may say no more than its kind.
const untyped = ({value}: SimPart) => /NPN|PNP|[NP](CH|MOS|FET)|^(TRANSISTOR|MOSFET|DARLINGTON)$/.test(spelt(value)) ? "as it has no type" : value ? unread(value) : "as it has no type";

// Which pin is which: by their names when all three are named so, else the order this program's
// symbols give the package (schematic-symbols.ts).
const LEG_NAMES: Record<string, string[]> = {
  C: ["C", "COLLECTOR"], B: ["B", "BASE"], E: ["E", "EMITTER"], D: ["D", "DRAIN"], G: ["G", "GATE"], S: ["S", "SOURCE"],
};

function legsOf(part: SimPart, names: [string, string, string], usual: string): [number, number, number] {
  const named = names.map(name => pinNamed(part, ...LEG_NAMES[name]));
  if (named.every(pin => pin !== undefined) && new Set(named).size === 3) return named as [number, number, number];
  return names.map(name => usual.indexOf(name) + 1) as [number, number, number];
}

// Legs other than a real one's: built as it's drawn, it would be the wrong way round.
function checkLegs(b: PartBuilder, type: {legs?: string}, legs: [number, number, number], names: string) {
  if (!type.legs || b.part.pins.some(pin => pin.label)) return;
  const taken = [1, 2, 3].map(pin => names[legs.indexOf(pin)]).join("");
  if (taken === type.legs) return;
  const spell = (order: string) => order.split("").join(", ");
  const turned = taken === type.legs.split("").reverse().join("");
  b.assume(`has its legs taken as ${spell(taken)}, as its symbol has them. A real ${b.part.value ?? b.part.name} has them as ${spell(type.legs)}: `
    + (turned ? "put it in turned round" : "bend them to match, or name its pins"));
}

function bipolarTransistor(b: PartBuilder, usual: {npn: BipolarType; pnp: BipolarType; names: [string, string]}, order: string) {
  const {part} = b;
  const known = typeIn(BIPOLAR_TYPES, part);
  const type = known ?? (isPnp(part) ? usual.pnp : usual.npn);
  if (!known) b.assume(`is taken as a ${usual.names[type.pnp ? 1 : 0]} (${type.pnp ? "PNP" : "NPN"}), ${untyped(part)}`);
  const legs = legsOf(part, ["C", "B", "E"], order);
  checkLegs(b, type, legs, "CBE");
  const [collector, base, emitter] = legs.map(pin => b.pin(pin));
  // No two are quite alike.
  const spec: BjtSpec = {
    ...type.spec, gain: type.spec.gain * (1 + 0.08 * b.spread()), saturation: type.spec.saturation * (1 + 0.15 * b.spread()),
  };
  const p = type.pnp ? -1 : 1;
  const size = type.amps >= 1 ? 8 : 1;
  const stray = (at: Terminal) => {
    charge(b, at, emitter, 25e-12 * size);
    charge(b, at, collector, 8e-12 * size);
  };
  let collectorAmps: (volts: Float64Array) => number;
  let baseAmps: (volts: Float64Array) => number;
  if (type.darlington) {
    const between = b.inside();
    const first = b.device(new Bjt(collector, base, between, {...spec, knee: spec.knee && spec.knee / 10}, type.pnp));
    const second = b.device(new Bjt(collector, between, emitter, spec, type.pnp));
    // What lets it turn off: its two bases drained, and a diode across it.
    b.resistor(base, between, 8000);
    b.resistor(between, emitter, 150);
    stray(base);
    charge(b, between, emitter, 25e-12 * size);
    b.device(type.pnp ? new Diode(collector, emitter, RECTIFIER.junction) : new Diode(emitter, collector, RECTIFIER.junction));
    collectorAmps = volts => p * (first.current(0, volts) + second.current(0, volts));
    baseAmps = volts => p * first.current(1, volts);
  } else {
    const item = b.device(new Bjt(collector, base, emitter, spec, type.pnp));
    stray(base);
    collectorAmps = volts => p * item.current(0, volts);
    baseAmps = volts => p * item.current(1, volts);
  }
  breakdown(b, collector, emitter, type.volts);
  const across = (volts: Float64Array) => p * (volts[collector.node] - volts[emitter.node]);
  const drive = (volts: Float64Array) => p * (volts[base.node] - volts[emitter.node]);
  b.limit("current", type.amps, collectorAmps, {over: 0.1, where: "its collector"});
  b.limit("current", type.amps / 4, baseAmps, {over: 0.1, where: "its base"});
  b.limit("voltage", type.volts, across, {where: "its collector and emitter"});
  b.limit("power", type.watts, volts => across(volts) * collectorAmps(volts) + drive(volts) * baseAmps(volts), {over: 1});
  const full = type.darlington ? 1.1 : 0.35;
  b.status(volts => collectorAmps(volts) < 2e-6 && baseAmps(volts) < 1e-6 ? "off" : across(volts) < full ? "fully on" : "partly on");
}

// The little charge a base or a gate holds. It's kept when the circuit is changed, so that of two
// transistors that each hold the other off, the same one is on after it.
const charge = (b: PartBuilder, at: Terminal, to: Terminal, farads: number) => b.capacitor(at, to, farads, 0, "minor");

// Past what it holds back, it gives way: what a coil with no diode across it does to a transistor.
function breakdown(b: PartBuilder, a: Terminal, c: Terminal, volts: number) {
  const spec = {volts: volts * 1.3, amps: 1e-3, n: 8, ohms: 5};
  b.device(new Diode(a, c, spec, spec));
}

// --- MOSFETs ---

interface MosfetType {
  spec: MosfetSpec;
  pChannel?: boolean;
  amps: number;
  volts: number;
  gateVolts: number;
  watts: number;
  // The gate's capacitance to the source and to the drain.
  gate: number;
  gateToDrain: number;
  legs: string;
}

// From its data sheet: fully on, it has `ohms` with `drive` volts on its gate.
const mosfet = (
  threshold: number, ohms: number, drive: number, amps: number, volts: number, gate: number, more: Partial<MosfetType> = {},
): MosfetType => ({
  spec: {threshold, factor: 1 / (ohms * (drive - threshold))}, amps, volts, gateVolts: 20, watts: 2, gate, gateToDrain: gate / 12, legs: "GDS", ...more,
});

const p = {pChannel: true};
const LOGIC_N = mosfet(1.6, 0.025, 5, 47, 55, 1.7e-9, {gateVolts: 16});
const POWER_P = mosfet(3, 0.117, 10, 23, 100, 1.3e-9, p);
const SMALL_N = mosfet(2.1, 1.8, 10, 0.2, 60, 40e-12, {watts: 0.4, legs: "SGD"});
const SMALL_P = mosfet(2, 6, 10, 0.2, 45, 60e-12, {watts: 0.5, legs: "DGS", ...p});

const MOSFET_TYPES: [RegExp, MosfetType][] = [
  [/2N700[02]/, SMALL_N],
  [/BS170/, mosfet(2.1, 1.8, 10, 0.5, 60, 40e-12, {watts: 0.5, legs: "DGS"})],
  [/BS250/, SMALL_P],
  [/IRLZ44/, LOGIC_N],
  [/IRLZ34/, mosfet(1.6, 0.046, 5, 30, 55, 0.9e-9, {gateVolts: 16})],
  [/IRL540/, mosfet(1.5, 0.053, 5, 36, 100, 1.8e-9, {gateVolts: 16})],
  [/IRL520/, mosfet(1.5, 0.22, 5, 10, 100, 0.44e-9, {gateVolts: 16})],
  [/IRLB87\d\d/, mosfet(1.8, 0.016, 4.5, 60, 30, 1.1e-9)],
  [/FQP30N06L|30N06L/, mosfet(1.7, 0.045, 5, 32, 60, 1e-9)],
  [/IRF510/, mosfet(3, 0.54, 10, 5.6, 100, 0.18e-9)],
  [/IRF520/, mosfet(3, 0.2, 10, 9.7, 100, 0.33e-9)],
  [/IRF530/, mosfet(3, 0.11, 10, 17, 100, 0.8e-9)],
  [/IRF540/, mosfet(3, 0.044, 10, 33, 100, 1.9e-9)],
  [/IRF640/, mosfet(3, 0.15, 10, 18, 200, 1.2e-9)],
  [/IRF740/, mosfet(3, 0.55, 10, 10, 400, 1.4e-9)],
  [/IRF8[34]0/, mosfet(3, 0.85, 10, 8, 500, 1.3e-9)],
  [/IRFZ44/, mosfet(3, 0.0175, 10, 49, 55, 1.5e-9)],
  [/IRFZ34/, mosfet(3, 0.04, 10, 29, 55, 0.7e-9)],
  [/IRF3205/, mosfet(3, 0.008, 10, 110, 55, 3.2e-9)],
  [/IRF1404/, mosfet(3, 0.004, 10, 160, 40, 5.7e-9)],
  [/IRF9540/, POWER_P],
  [/IRF95[23]0/, mosfet(3, 0.3, 10, 12, 100, 0.8e-9, p)],
  [/IRF9Z[234]4/, mosfet(3, 0.1, 10, 19, 55, 0.6e-9, p)],
  [/IRF4905/, mosfet(3, 0.02, 10, 74, 55, 3.4e-9, p)],
  [/AO3400/, mosfet(1.05, 0.032, 4.5, 5.8, 30, 0.63e-9, {gateVolts: 12, watts: 1})],
  [/AO3401|SI2301/, mosfet(0.9, 0.06, 4.5, 4, 30, 0.65e-9, {gateVolts: 12, watts: 1, ...p})],
];

interface UsualMosfets {
  n: MosfetType;
  p: MosfetType;
  names: [string, string];
}

const TO220: UsualMosfets = {n: LOGIC_N, p: POWER_P, names: ["an IRLZ44N (N-channel, fully on from 5 V)", "an IRF9540 (P-channel)"]};
const TO92: UsualMosfets = {n: SMALL_N, p: SMALL_P, names: ["a 2N7000 (N-channel)", "a BS250 (P-channel)"]};

function mosfetTransistor(b: PartBuilder, usual: UsualMosfets, order: string) {
  const {part} = b;
  const known = typeIn(MOSFET_TYPES, part);
  const type = known ?? (isPChannel(part) ? usual.p : usual.n);
  if (!known) b.assume(`is taken as ${usual.names[type.pChannel ? 1 : 0]}, ${untyped(part)}`);
  const legs = legsOf(part, ["D", "G", "S"], order);
  checkLegs(b, type, legs, "DGS");
  const [drain, gate, source] = legs.map(pin => b.pin(pin));
  const sign = type.pChannel ? -1 : 1;
  const channel = b.device(new Mosfet(drain, gate, source, {...type.spec, threshold: type.spec.threshold * (1 + 0.04 * b.spread())}, type.pChannel));
  // The diode every one has inside, which holds back until the transistor itself gives way.
  const spec = {volts: type.volts * 1.15, amps: 1e-3, n: 8, ohms: 0.5};
  const body = b.device(type.pChannel ? new Diode(drain, source, junction(1e-12, 1.1, 0.02), spec) : new Diode(source, drain, junction(1e-12, 1.1, 0.02), spec));
  charge(b, gate, source, type.gate - type.gateToDrain);
  charge(b, gate, drain, type.gateToDrain);
  const across = (volts: Float64Array) => sign * (volts[drain.node] - volts[source.node]);
  const drive = (volts: Float64Array) => sign * (volts[gate.node] - volts[source.node]);
  const amps = (volts: Float64Array) => sign * channel.current(0, volts) - body.current(0, volts);
  b.limit("current", type.amps, volts => Math.abs(amps(volts)), {over: 0.1, where: "its drain"});
  b.limit("voltage", type.volts, across, {where: "its drain and source"});
  b.limit("voltage", type.gateVolts, volts => Math.abs(drive(volts)), {where: "its gate and source"});
  b.limit("power", type.watts, volts => across(volts) * amps(volts), {over: 1});
  b.status(volts => {
    const over = drive(volts) - type.spec.threshold;
    // Under half its best: it's warm, and has more volts across it than it need have.
    return over < 0 ? "off" : over < 1.5 && across(volts) > 0.2 ? "partly on" : "fully on";
  });
}

// --- JFETs ---

interface JfetType {
  // The gate voltage it stops conducting at, and what it carries with its gate at its source's.
  cutoff: number;
  amps: number;
  pChannel?: boolean;
  legs?: string;
}

// The middle of what its data sheet allows: one and the next can be twice as far apart.
const jfet = (cutoff: number, amps: number, legs?: string, more: Partial<JfetType> = {}): JfetType => ({cutoff, amps, legs, ...more});

const JFET_TYPES: [RegExp, JfetType][] = [
  [/J201/, jfet(-0.8, 0.6e-3, "DSG")],
  [/2N5457/, jfet(-1.5, 3e-3, "DSG")],
  [/2N5458/, jfet(-2.3, 6e-3, "DSG")],
  [/2N5459/, jfet(-3.5, 9e-3, "DSG")],
  [/MPF102/, jfet(-3, 9e-3, "DSG")],
  [/2N3819/, jfet(-3, 11e-3, "DGS")],
  [/J11[123]/, jfet(-1.8, 20e-3, "DSG")],
  [/BF245A/, jfet(-1.5, 4e-3)],
  [/BF245C/, jfet(-4.5, 18e-3)],
  [/BF245/, jfet(-2.5, 10e-3)],
  [/(2S|^)K(30A?|117|170)/, jfet(-1, 3e-3)],
  [/2N546[0-2]/, jfet(-3, 4e-3, "DSG", p)],
  [/J17[4-7]/, jfet(-3, 20e-3, "DGS", p)],
];

// Its channel conducts with nothing on its gate, and less and less as the gate goes to the other side
// of its source; the gate is a diode to the channel, there to be kept from conducting.
function jfetTransistor(b: PartBuilder, type: JfetType) {
  const {cutoff, amps, pChannel} = type;
  const legs = legsOf(b.part, ["D", "G", "S"], "SGD");
  checkLegs(b, type, legs, "DGS");
  const [drain, gate, source] = legs.map(pin => b.pin(pin));
  const sign = pChannel ? -1 : 1;
  const threshold = cutoff * (1 + 0.1 * b.spread());
  const channel = b.device(new Mosfet(drain, gate, source, {threshold, factor: 2 * amps / cutoff ** 2}, pChannel));
  const diodes = [source, drain].map(end => b.device(pChannel ? new Diode(end, gate, junction(1e-14, 1, 50)) : new Diode(gate, end, junction(1e-14, 1, 50))));
  charge(b, gate, source, 4e-12);
  charge(b, gate, drain, 2e-12);
  const carried = (volts: Float64Array) => sign * channel.current(0, volts);
  const across = (volts: Float64Array) => sign * (volts[drain.node] - volts[source.node]);
  b.limit("current", 0.01, volts => diodes.reduce((sum, item) => sum + item.current(0, volts), 0), {over: 0.1, where: "its gate"});
  b.limit("voltage", 25, volts => Math.abs(across(volts)), {where: "its drain and source"});
  b.limit("power", 0.35, volts => across(volts) * carried(volts), {over: 1});
  b.status(volts => {
    const over = sign * (volts[gate.node] - volts[source.node]) - threshold;
    return over < 0 ? "off" : across(volts) < over ? "fully on" : "partly on";
  });
}

// A supply gets through it by its two main legs: in at the collector or drain, or, for a PNP or P-channel
// one, at the emitter or source. A base takes some of it too, a gate none.
const throughIt = (order: string, mosfetOrder = order) => (part: SimPart): PowerRole => {
  const bipolar = typeIn(BIPOLAR_TYPES, part);
  const field = typeIn(JFET_TYPES, part) ?? typeIn(MOSFET_TYPES, part) ?? (!bipolar && isMosfet(part) ? {pChannel: isPChannel(part)} : undefined);
  const [main, by, other] = field ? legsOf(part, ["D", "G", "S"], mosfetOrder) : legsOf(part, ["C", "B", "E"], order);
  const turned = field ? field.pChannel : bipolar ? bipolar.pnp : isPnp(part);
  const way = (from: number, to: number): [number, number] => turned ? [to, from] : [from, to];
  return {passes: [[main, other]], oneWay: [way(main, other), ...(field ? [] : [way(by, other)])]};
};
const isMosfet = (part: SimPart) => part.variant === "nmos" || part.variant === "pmos" || part.definitionId === "mosfet";

// Either package holds both kinds, so it goes by the type first, then by what it's drawn as.
const bipolarOr = (usual: Parameters<typeof bipolarTransistor>[1], order: string, mosfets: UsualMosfets, mosfetOrder: string) => (b: PartBuilder) => {
  const {part} = b;
  const field = typeIn(JFET_TYPES, part);
  if (field) return jfetTransistor(b, field);
  return typeIn(MOSFET_TYPES, part) || (isMosfet(part) && !typeIn(BIPOLAR_TYPES, part)) ? mosfetTransistor(b, mosfets, mosfetOrder) : bipolarTransistor(b, usual, order);
};

const TO220_BIPOLAR = {npn: NPN_POWER, pnp: PNP_POWER, names: ["TIP31", "TIP32"] as [string, string]};

export const TRANSISTORS: Record<string, PartModel> = {
  "transistor": {build: bipolarOr({npn: NPN_SMALL, pnp: PNP_SMALL, names: ["2N3904", "2N3906"]}, "EBC", TO92, "SGD"), power: throughIt("EBC", "SGD")},
  "power-transistor": {build: bipolarOr(TO220_BIPOLAR, "BCE", TO220, "GDS"), power: throughIt("BCE", "GDS")},
  "transistor-to126": {build: b => bipolarTransistor(b, {npn: NPN_TO126, pnp: PNP_TO126, names: ["BD139", "BD140"]}, "ECB"), power: throughIt("ECB")},
  "mosfet": {build: bipolarOr(TO220_BIPOLAR, "BCE", TO220, "GDS"), power: throughIt("BCE", "GDS")},
};
