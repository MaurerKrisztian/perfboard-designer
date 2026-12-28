import {Amplifier, type AmplifierSpec, AMPLIFIER_FARADS, Follower, Pull} from "../engine/devices";
import type {Terminal} from "../engine/circuit";
import type {SimPart} from "../netlist/netlist";
import {SETTLING} from "./logic";
import {type PartBuilder, type PartModel, pinNamed} from "./part-builder";
import {quantity} from "./values";

// What makes a small voltage a big one: op amps, audio amplifiers, and comparators, which only say
// which of two voltages is the higher.

interface OpAmpType extends AmplifierSpec {
  least: number;
  most: number;
  // What each amplifier runs on.
  idle: number;
  // How far apart its inputs need to be to read the same, as made.
  offset: number;
}

const LM358: OpAmpType = {
  bandwidth: 1e6, slewRate: 0.4e6, gain: 1e5, fromPositive: 1.4, fromNegative: 0.02, ohms: 60, sourceLimit: 0.035, sinkLimit: 0.018, least: 3, most: 32, idle: 0.35e-3, offset: 2e-3,
};
const TL072: OpAmpType = {
  bandwidth: 3e6, slewRate: 13e6, gain: 2e5, fromPositive: 1.5, fromNegative: 1.5, ohms: 100, sourceLimit: 0.03, sinkLimit: 0.03, least: 7, most: 36, idle: 1.4e-3, offset: 3e-3,
};
const NE5532: OpAmpType = {
  bandwidth: 10e6, slewRate: 9e6, gain: 1e5, fromPositive: 1.5, fromNegative: 1.5, ohms: 20, sourceLimit: 0.038, sinkLimit: 0.038, least: 6, most: 40, idle: 4e-3, offset: 0.5e-3,
};
const MCP6002: OpAmpType = {
  bandwidth: 1e6, slewRate: 0.6e6, gain: 4e5, fromPositive: 0.02, fromNegative: 0.02, ohms: 100, sourceLimit: 0.023, sinkLimit: 0.023, least: 1.8, most: 6, idle: 0.1e-3, offset: 2e-3,
};
const LM741: OpAmpType = {
  bandwidth: 1e6, slewRate: 0.5e6, gain: 2e5, fromPositive: 1.2, fromNegative: 1.6, ohms: 75, sourceLimit: 0.025, sinkLimit: 0.025, least: 9, most: 36, idle: 1.7e-3, offset: 2e-3,
};

// Others behave much as one of these.
const OP_AMPS: [RegExp, OpAmpType][] = [
  [/LM[123]?(358|324)|LM290[24]|CA31[34]0|TLC27\dC?/i, LM358],
  [/TL0[678][1248]|LF(35[1-7]|347|41[12])/i, TL072],
  [/(NE|SA|LM)?553[24]|4558|4559|LM833|LM4562|(NJM|JRC)20\d\d|OPA?\d?(134|604)/i, NE5532],
  [/MCP6\d+|LMV\d+|TLV\d+|LMC\d+|TS91\d|AD86\d\d|OPA\d?34\d/i, MCP6002],
  [/741|1458|OP[023]7/i, LM741],
];

const opAmpType = (part: SimPart) => OP_AMPS.find(([name]) => name.test(part.name))?.[1] ?? LM358;

// Those with one amplifier, when their pins' names don't say so.
const SINGLES = /741|TL0[678]1|LF35[15-7]|LF411|5534|MCP6001|OP[023]7|CA31[34]0|TLC271|OPA(134|604)/i;

function amplifier(b: PartBuilder, plus: Terminal, minus: Terminal, output: Terminal, positive: Terminal, negative: Terminal, spec: AmplifierSpec, offset: number) {
  const inside = b.inside();
  b.capacitor(inside, b.reference, AMPLIFIER_FARADS, 0, "fair");
  // No two inputs are quite alike.
  const shifted = b.inside();
  b.source(plus, shifted, offset, 1000);
  b.stray(shifted, minus, 2e-12);
  return b.device(new Amplifier(shifted, minus, inside, output, positive, negative, b.reference, spec));
}

// Where a chip has the pins of each of its amplifiers.
interface OpAmpPins {
  units: {plus: number; minus: number; out: number}[];
  positive: number;
  negative: number;
}

const DUAL: OpAmpPins = {units: [{out: 1, minus: 2, plus: 3}, {out: 7, minus: 6, plus: 5}], negative: 4, positive: 8};
const QUAD: OpAmpPins = {
  units: [{out: 1, minus: 2, plus: 3}, {out: 7, minus: 6, plus: 5}, {out: 8, minus: 9, plus: 10}, {out: 14, minus: 13, plus: 12}], positive: 4, negative: 11,
};
const SINGLE: OpAmpPins = {units: [{minus: 2, plus: 3, out: 6}], negative: 4, positive: 7};

const POSITIVE_NAMES = ["VCC+", "V+", "VCC", "VDD", "VS+", "VS"];
const NEGATIVE_NAMES = ["VCC-", "V-", "VEE", "VSS", "GND", "VS-"];

const opAmpPins = (part: SimPart): OpAmpPins => {
  const usual = part.pins.length >= 14 ? QUAD : SINGLES.test(part.name) || pinNamed(part, "OUT", "OUTPUT") !== undefined ? SINGLE : DUAL;
  return {...usual, positive: pinNamed(part, ...POSITIVE_NAMES) ?? usual.positive, negative: pinNamed(part, ...NEGATIVE_NAMES) ?? usual.negative};
};

export const OP_AMP: PartModel = {
  build(b) {
    const type = opAmpType(b.part);
    const {units, positive, negative} = opAmpPins(b.part);
    const vPlus = b.pin(positive), vMinus = b.pin(negative);
    b.supply(vPlus, vMinus, type);
    b.resistor(vPlus, vMinus, 12 / (type.idle * units.length));
    // Those with nothing on them needn't be worked out, or spoken of.
    const outputs = units.flatMap(({plus, minus, out}, i) => {
      if (!b.used(plus, minus, out)) return [];
      const output = b.pin(out);
      const item = amplifier(b, b.pin(plus), b.pin(minus), output, vPlus, vMinus, type, type.offset * b.spread());
      b.limit("current", Math.min(type.sourceLimit, type.sinkLimit) * 0.9, volts => Math.abs(item.current(3, volts)), {
        over: 0.1, where: units.length > 1 ? `output ${i + 1}` : "its output",
      });
      return [output];
    });
    if (outputs.length) b.status(volts => `output${outputs.length > 1 ? "s" : ""} at ${outputs.map(output => quantity(volts[output.node], "V")).join(", ")}`);
  },
  power: part => {
    const {positive, negative} = opAmpPins(part);
    const {least, most} = opAmpType(part);
    return {takes: [{plus: positive, minus: negative, volts: most < 7 ? 5 : 9, least, most}]};
  },
};

// --- Comparators ---

const COMPARATOR_DELAY = 0.6e-6;

// Its output only pulls down: something else has to pull it up.
const comparator = (units: {plus: number; minus: number; out: number}[], usual: {vcc: number; gnd: number}): PartModel => ({
  build(b) {
    const vcc = b.pin(pinNamed(b.part, "VCC", "V+") ?? usual.vcc), gnd = b.pin(pinNamed(b.part, "GND", "V-") ?? usual.gnd);
    b.resistor(vcc, gnd, 12e3);
    // Which outputs are low. One that was running when the circuit was changed holds them until that
    // has settled.
    const memory = b.remember({on: false, low: units.map(() => true)});
    let powered = memory.on, holding = memory.on;
    const pulls = units.flatMap(({plus, minus, out}, i) => {
      if (!b.used(plus, minus, out)) return [];
      const [a, c, output] = [b.pin(plus), b.pin(minus), b.pin(out)];
      const pull = b.device(new Pull(output, gnd, 45, 0.018, 0, powered && memory.low[i]));
      const show = () => {
        pull.on = powered && memory.low[i];
        b.circuit.jumped = true;
      };
      let higher = !memory.low[i], count = 0;
      const follow = () => {
        const change = ++count;
        b.circuit.after(COMPARATOR_DELAY, () => {
          if (change !== count) return;
          memory.low[i] = !higher;
          show();
        });
      };
      const offset = 1e-3 * b.spread();
      b.circuit.watch({
        value: volts => volts[a.node] - volts[c.node] + offset, positive: higher, slack: 2e-4,
        changed: value => {
          higher = value;
          if (!holding) follow();
        },
      });
      b.limit("current", 0.016, volts => pull.current(0, volts), {over: 0.1, where: `output ${i + 1}`});
      return [{show, follow, low: () => pull.on}];
    });
    const power = (on: boolean) => {
      if (holding) return;
      powered = memory.on = on;
      pulls.forEach(pull => pull.show());
    };
    const supplied = b.supply(vcc, gnd, {least: 2, most: 36}, power);
    if (holding) {
      b.circuit.after(SETTLING, () => {
        holding = false;
        power(supplied.powered);
        pulls.forEach(pull => pull.follow());
      });
    }
    if (pulls.length) b.status(() => !powered ? "no supply" : pulls.map(pull => pull.low() ? "low" : "open").join(", "));
  },
  power: part => ({takes: [{plus: pinNamed(part, "VCC", "V+") ?? usual.vcc, minus: pinNamed(part, "GND", "V-") ?? usual.gnd, volts: 9, least: 2, most: 36}]}),
});

export const LM393 = comparator(DUAL.units, {gnd: 4, vcc: 8});
export const LM339 = comparator([{out: 2, minus: 4, plus: 5}, {out: 1, minus: 6, plus: 7}, {out: 14, minus: 8, plus: 9}, {out: 13, minus: 10, plus: 11}], {vcc: 3, gnd: 12});

// --- Audio amplifiers ---

interface PowerAmpType extends AmplifierSpec {
  least: number;
  most: number;
  idle: number;
  // The most heat it gets rid of, with a small heat sink.
  watts: number;
}

function outputLimits(b: PartBuilder, item: Amplifier, output: Terminal, positive: Terminal, negative: Terminal, type: PowerAmpType, where = "its output") {
  const given = (volts: Float64Array) => -item.current(3, volts);
  b.limit("current", type.sourceLimit * 0.9, volts => Math.abs(given(volts)), {over: 0.1, where});
  b.limit("power", type.watts, volts => {
    const amps = given(volts);
    return amps > 0 ? amps * (volts[positive.node] - volts[output.node]) : -amps * (volts[output.node] - volts[negative.node]);
  }, {over: 2, where});
}

// An LM386, by the resistors its data sheet draws in it. Its two inputs, each a step above ground,
// come out at the two ends of 1.35 kΩ (between pins 1 and 8) and 150 Ω in a row, and what goes
// through those is worth 200 times the voltage across the 150 Ω at the output: so 20 times the inputs'
// as it is, and up to 200 with a capacitor from pin 1 to pin 8. It rests at half its supply.
const LM386_TYPE: PowerAmpType = {
  bandwidth: 3e5, slewRate: 2e6, gain: 1e4, fromPositive: 0.6, fromNegative: 0.4, ohms: 1.2, sourceLimit: 0.7, sinkLimit: 0.7, least: 4, most: 15, idle: 4e-3, watts: 1.2,
};

export const LM386: PartModel = {
  build(b) {
    const pin = (name: string, usual: number) => b.pin(pinNamed(b.part, name) ?? usual);
    const minus = pin("IN-", 2), plus = pin("IN+", 3), gnd = pin("GND", 4), out = pin("OUT", 5), vs = pin("VS", 6), bypass = pin("BYPASS", 7);
    const [gain1, gain8] = [b.pin(1), b.pin(8)];
    b.supply(vs, gnd, LM386_TYPE);
    b.resistor(vs, gnd, 9 / LM386_TYPE.idle);
    b.resistor(plus, gnd, 50e3);
    b.resistor(minus, gnd, 50e3);
    b.resistor(vs, bypass, 15e3);
    b.resistor(bypass, gnd, 15e3);
    const low = b.inside(), wanted = b.inside(), inside = b.inside();
    b.device(new Follower(gain1, gnd, 0.5, [[plus, 1], [gnd, -1]], 1.3));
    b.device(new Follower(low, gnd, 0.5, [[minus, 1], [gnd, -1]], 1.3 + 1e-3 * b.spread()));
    b.resistor(gain1, gain8, 1350);
    b.resistor(gain8, low, 150);
    b.device(new Follower(wanted, gnd, 1000, [[bypass, 1], [gnd, -1], [gain8, 200], [low, -200]]));
    b.capacitor(inside, b.reference, AMPLIFIER_FARADS, 0, "fair");
    const item = b.device(new Amplifier(wanted, out, inside, out, vs, gnd, b.reference, LM386_TYPE));
    outputLimits(b, item, out, vs, gnd, LM386_TYPE);
    b.status(volts => `output at ${quantity(volts[out.node], "V")}`);
  },
  power: part => ({takes: [{plus: pinNamed(part, "VS") ?? 6, minus: pinNamed(part, "GND") ?? 4, volts: 9, least: 4, most: 15}]}),
};

// One big op amp in a package with a tab. `biased`: one made for a single supply, whose inputs are held
// just above ground inside, IN- by as much as keeps the output resting halfway up its supply. So both
// are joined to the rest by capacitors.
const powerOpAmp = (type: PowerAmpType, volts: number, biased = false): PartModel => ({
  build(b) {
    const pin = (names: string[], usual: number) => b.pin(pinNamed(b.part, ...names) ?? usual);
    const plus = pin(["IN+"], 1), minus = pin(["IN-"], 2), negative = pin(["V-", "GND"], 3), out = pin(["OUT"], 4), positive = pin(["V+"], 5);
    b.supply(positive, negative, type);
    b.resistor(positive, negative, volts / type.idle);
    if (biased) {
      b.source(plus, negative, 0.7, 100e3);
      b.device(new Follower(minus, negative, 10e3, [[out, 1], [positive, -0.5], [negative, -0.5]], 0.7));
    }
    const item = amplifier(b, plus, minus, out, positive, negative, type, 2e-3 * b.spread());
    outputLimits(b, item, out, positive, negative, type);
    b.status(now => `output at ${quantity(now[out.node], "V")}`);
  },
  power: part => ({takes: [{plus: pinNamed(part, "V+") ?? 5, minus: pinNamed(part, "V-", "GND") ?? 3, volts, least: type.least, most: type.most}]}),
});

const TDA2030: PowerAmpType = {
  bandwidth: 1.5e6, slewRate: 8e6, gain: 3e4, fromPositive: 1.4, fromNegative: 1.4, ohms: 0.35, sourceLimit: 3.5, sinkLimit: 3.5, least: 12, most: 44, idle: 0.05, watts: 15,
};

// Stereo amplifiers that drive each speaker from both ends, at a gain set inside.
const bridged = (
  type: PowerAmpType, gain: number, volts: number, pins: {positive: string; ground: string; sides: {input: string; plus: string; minus: string}[]}, inputGround?: string,
): PartModel => ({
  build(b) {
    const pin = (name: string) => b.pin(pinNamed(b.part, name) ?? 1);
    const positive = pin(pins.positive), ground = pin(pins.ground);
    b.supply(positive, ground, type);
    b.resistor(positive, ground, volts / type.idle);
    const middle = b.inside();
    b.resistor(positive, middle, 20e3);
    b.resistor(middle, ground, 20e3);
    b.capacitor(middle, ground, 1e-6);
    if (inputGround) b.contact(pin(inputGround), ground, true);
    for (const {input, plus, minus} of pins.sides) {
      const from = pin(input);
      // Its input has a capacitor's worth of its own bias, which leaves only what varies.
      const biased = b.inside();
      b.capacitor(from, biased, 0.47e-6);
      b.resistor(biased, ground, 30e3);
      for (const [name, sign] of [[plus, 1], [minus, -1]] as const) {
        const output = pin(name), wanted = b.inside(), inside = b.inside();
        b.device(new Follower(wanted, ground, 1000, [[middle, 1], [ground, -1], [biased, sign * gain / 2], [ground, -sign * gain / 2]]));
        b.capacitor(inside, b.reference, AMPLIFIER_FARADS, 0, "fair");
        const item = b.device(new Amplifier(wanted, output, inside, output, positive, ground, b.reference, type));
        outputLimits(b, item, output, positive, ground, type, name);
      }
    }
  },
  power: part => ({takes: [{plus: pinNamed(part, pins.positive) ?? 1, minus: pinNamed(part, pins.ground) ?? 2, volts, least: type.least, most: type.most}]}),
});

export const POWER_AMPLIFIERS: Record<string, PartModel> = {
  "tda2030a": powerOpAmp(TDA2030, 24),
  "tda2050": powerOpAmp({...TDA2030, sourceLimit: 5, sinkLimit: 5, most: 50, watts: 20}, 30),
  "lm1875": powerOpAmp({...TDA2030, bandwidth: 5.5e6, sourceLimit: 4, sinkLimit: 4, least: 16, most: 60, watts: 20}, 30),
  "tda2003": powerOpAmp({...TDA2030, bandwidth: 5e5, fromPositive: 1, fromNegative: 1, least: 8, most: 18, watts: 10}, 12, true),
  "tda7297": bridged({...TDA2030, bandwidth: 5e5, fromPositive: 1, fromNegative: 1, ohms: 0.5, sourceLimit: 2, sinkLimit: 2, least: 6.5, most: 18, watts: 10}, 40, 12, {
    positive: "V+", ground: "PGND", sides: [{input: "IN1", plus: "OUT1A", minus: "OUT1B"}, {input: "IN2", plus: "OUT2A", minus: "OUT2B"}],
  }, "SGND"),
  "pam8403-module": bridged({
    bandwidth: 2e5, slewRate: 5e6, gain: 1e4, fromPositive: 0.1, fromNegative: 0.1, ohms: 0.4, sourceLimit: 1.5, sinkLimit: 1.5, least: 2.5, most: 5.5, idle: 0.01, watts: 1.2,
  }, 16, 5, {
    positive: "VCC", ground: "GND", sides: [{input: "IN L", plus: "L+", minus: "L-"}, {input: "IN R", plus: "R+", minus: "R-"}],
  }, "IN G"),
};
