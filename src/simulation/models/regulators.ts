import {Converter, Device, Diode, Pull, Regulator} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {junction} from "./diodes";
import {type PartBuilder, type PartModel, type PowerRole, pinNamed} from "./part-builder";
import {quantity, unread, voltsOf} from "./values";

// What makes one supply out of another: linear regulators, which turn what's over into heat, and
// switching modules, which don't.

interface Linear {
  volts: number;
  // How much more its input needs, and the most it takes.
  dropout: number;
  most: number;
  amps: number;
  watts: number;
  // What it runs on itself.
  idle: number;
  negative?: boolean;
  // Two resistors set its output, from its third pin.
  adjustable?: boolean;
}

// A TO-220's watts are without a heat sink: about a hundred degrees above the room.
const to220 = (volts: number, negative = false): Linear => ({volts, dropout: 2, most: 35, amps: 1, watts: 2, idle: 0.005, negative});
const to92 = (volts: number, negative = false): Linear => ({volts, dropout: 1.7, most: 30, amps: 0.1, watts: 0.6, idle: 0.004, negative});
const ld1117 = (volts: number): Linear => ({volts, dropout: 1.1, most: 15, amps: 0.8, watts: 1.5, idle: 0.005, adjustable: volts === 1.25});
const adjustable = (amps: number, watts = 2, negative = false): Linear => ({volts: 1.25, dropout: 1.8, most: 40, amps, watts, idle: 50e-6, adjustable: true, negative});
const smallLdo = (volts: number): Linear => ({volts, dropout: 0.2, most: 16, amps: 0.25, watts: 0.6, idle: 10e-6});

// The voltage said after a type's name, or by itself: "78M33", "LD1117V33", "AMS1117-5.0", "HT7333",
// "MCP1700-3302E", "3V3". An adjustable one holds 1.25 V.
function codedVolts(text = ""): number | undefined {
  const code = /^[A-Z]{0,4}[\s(-]{0,2}(ADJ|\d.*)/.exec(text.trim().toUpperCase())?.[1];
  if (!code) return undefined;
  if (code === "ADJ") return 1.25;
  const [, whole, tenths] = /^(\d{1,2})[.,V](\d)/.exec(code) ?? [];
  if (whole) return Number(`${whole}.${tenths}`);
  const plain = /^(\d{1,2})\s*V/.exec(code)?.[1];
  return plain ? Number(plain) : Number(`${code[0]}.${/\d/.test(code[1] ?? "") ? code[1] : 0}`);
}

// By what follows a type's name, and the name itself. No volts: it's made for several, and this
// doesn't say which.
const TYPES: [RegExp, (rest: string, code: string) => Linear][] = [
  [/7[89][LM]?(0[5689]|1[0258]|24|33)(?!\d)/, (_, code) => {
    const volts = code.endsWith("33") ? 3.3 : Number(code.slice(-2)), negative = code[1] === "9";
    return code[2] === "L" ? to92(volts, negative) : {...to220(volts, negative), ...(code[2] === "M" ? {amps: 0.5} : {})};
  }],
  [/1117/, rest => ld1117(codedVolts(rest) ?? 0)],
  [/3[13]7/, (rest, code) => adjustable(rest.startsWith("L") ? 0.1 : 1.5, rest.startsWith("L") ? 0.6 : 2, code === "337")],
  [/LM350/, () => adjustable(3)],
  [/LM338/, () => adjustable(5)],
  [/LM2940|L4940/, rest => ({...to220(Number(/\d+/.exec(rest)?.[0] ?? 0)), dropout: 0.5, most: 26})],
  [/L[EF](?=\d\d)/, rest => ({...to220(codedVolts(rest) ?? 0), dropout: 0.4, most: 18, amps: 0.5})],
  [/HT7[135](?=\d\d)|MCP170[02]|LP295[01]|LM2936|XC6206P?/, rest => smallLdo(codedVolts(rest) ?? 0)],
];

function saidType(text = ""): Linear | undefined {
  const said = text.toUpperCase();
  for (const [type, made] of TYPES) {
    const found = type.exec(said);
    if (found) return made(said.slice(found.index + found[0].length), found[0]);
  }
  return undefined;
}

// What a part's value or its name says it is, as someone may have named the package after another
// type, else what the catalog has it as. `unsaid`: nothing says for which voltage.
function typeOf(part: SimPart, usual: Linear): Linear & {unsaid?: boolean} {
  const byValue = saidType(part.value);
  const type = byValue ?? saidType(part.name) ?? usual;
  if (type.volts) return type;
  const said = byValue ? undefined : codedVolts(part.value);
  const volts = said ?? (usual.volts || 3.3);
  return {...type, volts, adjustable: volts === 1.25, unsaid: said === undefined};
}

const pins = (part: SimPart) => ({
  input: pinNamed(part, "IN", "VIN", "VI") ?? 1, common: pinNamed(part, "GND", "ADJ") ?? 2, output: pinNamed(part, "OUT", "VOUT", "VO") ?? 3,
});

function linear(b: PartBuilder, type: Linear) {
  const at = pins(b.part);
  const input = b.pin(at.input), common = b.pin(at.common), output = b.pin(at.output);
  const sign = type.negative ? -1 : 1;
  const {volts, dropout, amps} = type;
  const pass = b.device(new Regulator(input, common, output, {volts, dropout, ohms: 0.02, limit: amps * 1.4}, type.negative));
  // What's left on its output can only get back through the diode inside it.
  const [from, to] = type.negative ? [input, output] : [output, input];
  const back = b.device(new Diode(from, to, junction(1e-12, 1.5, 0.1)));
  const [high, low] = type.negative ? [common, input] : [input, common];
  b.device(new Pull(high, low, 1.5 / type.idle, type.idle));
  const given = (now: Float64Array) => sign * (now[input.node] - now[common.node]);
  const over = (now: Float64Array) => sign * (now[input.node] - now[output.node]);
  const through = (now: Float64Array) => sign * pass.current(0, now);
  // One held up by two resistors has nothing to measure its input from but its output.
  b.limit("voltage", type.most, type.adjustable ? over : given, {where: type.adjustable ? "its input and output" : "its input"});
  if (!type.adjustable) b.limit("reverse", 0.5, now => -given(now), {over: 0.01, where: "its input"});
  // One whose output something else feeds takes the few mA it runs on from there, which does no harm.
  b.limit("reverse", 0.4, now => back.current(0, now) > 0.01 ? -over(now) : 0, {over: 0.5, where: "fed at its output"});
  b.limit("current", amps, through, {where: "its output"});
  b.limit("power", type.watts, now => Math.max(0, over(now)) * through(now), {over: 2});
  b.status(now => {
    if (given(now) < 1) return "no input";
    if (over(now) < -0.2) return "fed at its output";
    if (through(now) > 1.3 * amps) return "giving all it can";
    return given(now) < volts + dropout - 0.05 ? "its input is too low" : "regulating";
  });
}

const linearRole = (part: SimPart, type: Linear): PowerRole => {
  const {input, common, output} = pins(part);
  const sign = type.negative ? -1 : 1;
  // An adjustable one's output is wherever its resistors put it: 5 V is as likely as any.
  const volts = type.adjustable ? 5 : type.volts;
  return {
    passes: [[input, output, "one-way"]],
    gives: [{pin: output, volts: sign * volts}],
    ...(type.negative || type.adjustable ? {} : {takes: [{plus: input, minus: common, volts: usualInput(volts), least: volts + type.dropout, most: type.most}]}),
  };
};

// The supply one usually has for its output: 9 V for 5, 12 for 9, 15 for 12.
const usualInput = (volts: number) => volts < 5 ? 5 : volts < 7 ? 9 : volts + 3;

const regulator = (usual: Linear): PartModel => ({
  build(b) {
    const type = typeOf(b.part, usual);
    if (type.unsaid) b.assume(`is taken as the ${type.volts} V one, ${unread(b.part.value)}`);
    linear(b, type);
  },
  power: part => linearRole(part, typeOf(part, usual)),
});

// --- Switching modules ---

const four = (part: SimPart) => (["IN+", "IN-", "OUT+", "OUT-"] as const).map((name, i) => pinNamed(part, name) ?? i + 1);

const converter = (most: number, amps: number, boost: boolean): PartModel => ({
  build(b) {
    const [inPlus, inMinus, outPlus, outMinus] = four(b.part).map(pin => b.pin(pin));
    // Their two − pins are one piece of copper.
    b.contact(inMinus, outMinus, true, 0.01);
    const start = voltsOf(b.part.value) ?? (boost ? 12 : 5);
    if (!voltsOf(b.part.value)) b.assume(`is taken as set to ${start} V to begin with: its trimmer sets it`);
    const least = boost ? 2 : 4;
    // It aims at nothing until it has enough at its input, then at its voltage, a little at a time:
    // starting all at once it would ask its supply for more than it has.
    const aim = b.inside();
    b.capacitor(aim, b.reference, 1e-6);
    const rise = b.source(aim, b.reference, 0, 200);
    let running = false;
    let wanted = start;
    const show = () => rise.set(1 / (running ? 2000 : 200), running ? wanted : 0);
    const set = (volts: number) => {
      wanted = volts;
      show();
    };
    wanted = b.control({id: "volts", kind: "slider", label: "Output (its trimmer)", value: start, min: boost ? 5 : 1.2, max: boost ? 28 : 24, unit: "V"}, set);
    const item = b.device(new Converter(inPlus, inMinus, outPlus, outMinus, aim, {ohms: 0.05, limit: amps * 1.3, efficiency: 0.88}, boost));
    b.capacitor(inPlus, inMinus, 100e-6, 0.1);
    b.capacitor(outPlus, outMinus, 100e-6, 0.1);
    const input = (now: Float64Array) => now[inPlus.node] - now[inMinus.node];
    b.watch(now => input(now) - (running ? 0.8 * least : least), on => {
      running = on;
      show();
    }, 0.02);
    b.limit("voltage", most, input, {where: "its input"});
    b.limit("reverse", 0.5, now => -input(now), {over: 0.01, where: "its input"});
    b.limit("current", amps, now => -item.current(2, now), {over: 1, where: "its output"});
    b.status(now => running ? `giving ${quantity(now[outPlus.node] - now[outMinus.node], "V")}` : input(now) < 0.5 ? "no input" : "its input is too low");
  },
  power: part => {
    const [inPlus, inMinus, outPlus, outMinus] = four(part);
    return {
      passes: [[inPlus, outPlus, "one-way"], [inMinus, outMinus]],
      gives: [{pin: outPlus, volts: voltsOf(part.value) ?? (boost ? 12 : 5)}],
      takes: [{plus: inPlus, minus: inMinus, volts: boost ? 5 : 12, most}],
    };
  },
});

// Charges the cell on B+ and B−, and feeds OUT from it.
const charger: PartModel = {
  build(b) {
    const pin = (name: string, usual: number) => b.pin(pinNamed(b.part, name) ?? usual);
    const inPlus = pin("IN+", 1), inMinus = pin("IN-", 2), outPlus = pin("OUT+", 3), cellPlus = pin("B+", 4), cellMinus = pin("B-", 5), outMinus = pin("OUT-", 6);
    b.contact(cellPlus, outPlus, true, 0.05);
    b.contact(cellMinus, outMinus, true, 0.05);
    b.contact(inMinus, outMinus, true, 0.05);
    b.device(new Regulator(inPlus, inMinus, cellPlus, {volts: 4.2, dropout: 0.3, ohms: 0.05, limit: 1}));
    b.limit("voltage", 8, now => now[inPlus.node] - now[inMinus.node], {where: "its input"});
  },
  power: part => ({
    passes: [
      [pinNamed(part, "IN+") ?? 1, pinNamed(part, "OUT+") ?? 3, "one-way"], [pinNamed(part, "B+") ?? 4, pinNamed(part, "OUT+") ?? 3],
      [pinNamed(part, "IN-") ?? 2, pinNamed(part, "OUT-") ?? 6], [pinNamed(part, "B-") ?? 5, pinNamed(part, "OUT-") ?? 6],
    ],
    takes: [{plus: pinNamed(part, "IN+") ?? 1, minus: pinNamed(part, "IN-") ?? 2, volts: 5, most: 8}],
  }),
};

// TL431 terminals in catalog order K, A, REF. The feedback loop sinks
// current at K as REF rises above 2.495 V relative to A.
class ShuntReference extends Device {
  protected evaluate(v: Float64Array): boolean {
    const excess = v[2] - v[1] - 2.495;
    const available = Math.max(0, v[0] - v[1]) / 10;
    // When feedback moves from cutoff to saturation, linearize in the
    // regulating region first so the solver can find the balance point.
    const limited = excess > available && this.last[0] < 0 && available > 0;
    const drive = limited ? available / 2 : excess;
    if (limited) v[2] = v[1] + 2.495 + drive;
    this.last[0] = drive;
    this.amps[0] = Math.min(available, Math.max(0, drive));
    this.amps[1] = -this.amps[0];
    const byK = drive >= available && available > 0 ? 0.1 : 0;
    const byRef = drive > 0 && drive < available ? 1 : 0;
    this.slopes[0] = byK;
    this.slopes[1] = -byK - byRef;
    this.slopes[2] = byRef;
    for (let i = 0; i < 3; i++) this.slopes[i + 3] = -this.slopes[i];
    return limited;
  }
}

function shunt(b: PartBuilder) {
  const k = b.pin(1), a = b.pin(2), ref = b.input(3);
  const sink = b.device(new ShuntReference([k, a, ref]));
  b.device(new Diode(a, k, junction(1e-9, 1.6, 0.1)));
  b.resistor(ref, a, 1.25e6);
  b.limit("current", 0.1, v => sink.current(0, v));
  b.limit("voltage", 36, v => v[k.node] - v[a.node]);
  b.limit("power", 0.6, v => sink.current(0, v) * (v[k.node] - v[a.node]));
}

export const REGULATORS: Record<string, PartModel> = {
  "tl431": {build: shunt},
  "regulator-7805": regulator(to220(5)),
  "regulator-7809": regulator(to220(9)),
  "regulator-7812": regulator(to220(12)),
  "regulator-7815": regulator(to220(15)),
  "regulator-7905": regulator(to220(5, true)),
  "regulator-7912": regulator(to220(12, true)),
  "regulator-7915": regulator(to220(15, true)),
  "regulator-78l05": regulator(to92(5)),
  // Made for several voltages.
  "regulator-ld1117": regulator(ld1117(0)),
  "regulator-lm317": regulator(adjustable(1.5)),
  "lm2596-module": converter(40, 2, false),
  "mp1584-module": converter(28, 1.8, false),
  "mt3608-module": converter(24, 0.8, true),
  "tp4056-module": charger,
};
