import type {SimPart} from "../netlist/netlist";
import {driveNumber, familyOf, LogicChip, type LogicFamily, type LogicOutput, numberOf, schmitt} from "./logic";
import type {PartModel} from "./part-builder";

// What each logic chip does between its pins, by the pins' numbers, which every maker keeps to.

// A chip's supply is across its last pin and its last on the left, but for a few.
const supplyOf = (part: SimPart, vcc = part.pins.length, gnd = part.pins.length / 2) => ({vcc, gnd});

interface ChipOptions {
  family?: (name: string) => LogicFamily;
  vcc?: number;
  gnd?: number;
}

const logic = (build: (chip: LogicChip) => void, {family = familyOf, vcc: usualVcc, gnd: usualGnd}: ChipOptions = {}): PartModel => ({
  build(b) {
    const {vcc, gnd} = supplyOf(b.part, usualVcc, usualGnd);
    build(new LogicChip(b, vcc, gnd, family(b.part.name)));
  },
  power: part => {
    const {vcc, gnd} = supplyOf(part, usualVcc, usualGnd);
    const {least, most} = family(part.name);
    return {takes: [{plus: vcc, minus: gnd, volts: least <= 3 && most >= 12 ? 9 : 5, least, most}]};
  },
});

// --- Gates ---

type Gate = [inputs: number[], output: number];

// What a chip calls a pin, for saying which of several.
const nameOf = ({pins}: SimPart, number: number) => {
  const pin = pins.find(item => item.pin === number);
  return pin?.mark ?? pin?.label ?? `pin ${number}`;
};

const gates = (all: Gate[], rule: (highs: boolean[]) => boolean, options?: ChipOptions): PartModel => logic(chip => {
  const {b} = chip;
  const built = all.flatMap(([inputs, output]): {pin: number; output: LogicOutput; high: () => boolean}[] => {
    // One with nothing on any pin has nothing to work out: its inputs are only there to be spoken of.
    if (!b.used(...inputs, output)) {
      inputs.forEach(pin => chip.listens(pin));
      return [];
    }
    const states = chip.inputs(...inputs);
    return [{pin: output, output: chip.output(output), high: () => rule(states.map(state => state.high))}];
  });
  chip.works(() => built.forEach(({output, high}) => output.drive(high())));
  const named = built.filter(({pin}) => b.used(pin));
  if (!named.length) return;
  b.status(() => {
    if (!chip.powered) return "no supply";
    const highs = named.filter(({high}) => high()).map(({pin}) => nameOf(b.part, pin));
    if (named.length === 1) return highs.length ? "output high" : "output low";
    return !highs.length ? "outputs low" : highs.length === named.length ? "outputs high" : `${highs.join(", ")} high`;
  });
}, options);

// Where the four gates of a 74 and of a CD4000 chip have their pins, and a 74HC02's, which is its own.
const QUAD_74: Gate[] = [[[1, 2], 3], [[4, 5], 6], [[9, 10], 8], [[12, 13], 11]];
const QUAD_4000: Gate[] = [[[1, 2], 3], [[5, 6], 4], [[8, 9], 10], [[12, 13], 11]];
const QUAD_02: Gate[] = [[[2, 3], 1], [[5, 6], 4], [[8, 9], 10], [[11, 12], 13]];
const HEX: Gate[] = [[[1], 2], [[3], 4], [[5], 6], [[9], 8], [[11], 10], [[13], 12]];
const TRIPLE_74: Gate[] = [[[1, 2, 13], 12], [[3, 4, 5], 6], [[9, 10, 11], 8]];
// These two have their supply on pin 1, and take more than that at their inputs: they turn a higher
// voltage's signals into a lower one's.
const HEX_4049: Gate[] = [[[3], 2], [[5], 4], [[7], 6], [[9], 10], [[11], 12], [[14], 15]];
const SHIFTER: ChipOptions = {vcc: 1, gnd: 8, family: name => ({...familyOf(name), tolerant: true})};

const and = (highs: boolean[]) => highs.every(Boolean);
const or = (highs: boolean[]) => highs.some(Boolean);
const xor = (highs: boolean[]) => highs.filter(Boolean).length % 2 === 1;
const not = (rule: (highs: boolean[]) => boolean) => (highs: boolean[]) => !rule(highs);
const trigger = {family: (name: string) => schmitt(familyOf(name))};

// --- Flip-flops and counters ---

interface FlipFlopPins {
  d: number;
  clock: number;
  set: number;
  reset: number;
  q: number;
  notQ: number;
}

// Takes D as its clock goes high; `low`: its set and reset work when they're low, as a 74's do.
const flipFlops = (all: FlipFlopPins[], low: boolean) => logic(chip => {
  const states = chip.remember({q: all.map(() => false)});
  const built = all.map((pins, i) => {
    const d = chip.input(pins.d);
    const [set, reset] = chip.inputs(pins.set, pins.reset);
    const held = () => set.high !== low || reset.high !== low;
    chip.input(pins.clock, high => {
      if (high && !held()) states.q[i] = d.high;
    });
    const [q, notQ] = chip.outputsOn(pins.q, pins.notQ);
    return () => {
      const sets = set.high !== low, resets = reset.high !== low;
      if (sets) states.q[i] = true;
      else if (resets) states.q[i] = false;
      q.drive(states.q[i]);
      // Both at once: both its outputs are high.
      notQ.drive(sets && resets ? true : !states.q[i]);
    };
  });
  chip.works(() => built.forEach(work => work()));
  const used = all.flatMap(({q, notQ, clock, set, reset}, i) => chip.b.used(q, notQ, clock, set, reset) ? [i] : []);
  chip.b.status(() => !chip.powered ? "no supply" : used.map(i => `Q${i + 1} ${states.q[i] ? "high" : "low"}`).join(", "));
});

// Its outputs go high one after the other: as its clock goes high while its /EN is low, or, all the
// same to it, as its /EN goes low while its clock is high.
const decadeCounter = (outputs: number[], pins: {clock: number; enable: number; reset: number; carry: number}, half: number) => logic(chip => {
  const memory = chip.remember({count: 0});
  const reset = chip.input(pins.reset);
  const step = () => {
    if (!reset.high) memory.count = (memory.count + 1) % outputs.length;
  };
  const clock = chip.input(pins.clock, high => {
    if (high && !enable.high) step();
  });
  const enable = chip.input(pins.enable, high => {
    if (!high && clock.high) step();
  });
  const outs = chip.outputsOn(...outputs);
  const carry = chip.output(pins.carry);
  chip.works(() => {
    if (reset.high) memory.count = 0;
    outs.forEach((out, i) => out.drive(i === memory.count));
    carry.drive(memory.count < half);
  });
  chip.b.status(() => !chip.powered ? "no supply" : `counting: Q${memory.count} is high`);
});

// A ripple counter: each output half as fast as the one before. `outputs`: which stage is on which pin.
function rippleCounter(chip: LogicChip, outputs: [stage: number, pin: number][], stages: number) {
  const memory = chip.remember({count: 0});
  const outs = outputs.map(([stage, pin]): [number, LogicOutput] => [stage, chip.output(pin)]);
  chip.b.status(() => !chip.powered ? "no supply" : `counting: ${memory.count}`);
  return {
    step: () => { memory.count = (memory.count + 1) % 2 ** stages; },
    clear: () => { memory.count = 0; },
    show: () => outs.forEach(([stage, out]) => out.drive(Math.floor(memory.count / 2 ** (stage - 1)) % 2 === 1)),
  };
}

const CD4060: PartModel = logic(chip => {
  const reset = chip.input(12);
  const counter = rippleCounter(chip, [[4, 7], [5, 5], [6, 4], [7, 6], [8, 14], [9, 13], [10, 15], [12, 1], [13, 2], [14, 3]], 14);
  // Its oscillator is two gates in a row between the clock pin (RS) and the two its R and C go on.
  const clock = chip.input(11, high => {
    if (!high && !reset.high) counter.step();
  });
  const [rtc, ctc] = [chip.output(10, {delay: 200e-9}), chip.output(9, {delay: 300e-9})];
  chip.works(() => {
    if (reset.high) counter.clear();
    counter.show();
    const high = clock.high && !reset.high;
    rtc.drive(!high);
    ctc.drive(high);
  });
});

const ripple = (outputs: [number, number][], stages: number, clockPin: number, resetPin: number) => logic(chip => {
  const counter = rippleCounter(chip, outputs, stages);
  const reset = chip.input(resetPin);
  chip.input(clockPin, high => {
    if (!high && !reset.high) counter.step();
  });
  chip.works(() => {
    if (reset.high) counter.clear();
    counter.show();
  });
});

// --- Shift registers, decoders, multiplexers ---

const HC595 = logic(chip => {
  const memory = chip.remember({shifted: 0, shown: 0});
  const ser = chip.input(14);
  const [enable, clear] = chip.inputs(13, 10);
  chip.input(12, high => {
    if (high) memory.shown = memory.shifted;
  });
  chip.input(11, high => {
    if (high && clear.high) memory.shifted = (memory.shifted * 2 + (ser.high ? 1 : 0)) % 256;
  });
  const outs = chip.outputsOn(15, 1, 2, 3, 4, 5, 6, 7);
  const next = chip.output(9);
  chip.works(() => {
    if (!clear.high) memory.shifted = 0;
    if (enable.high) outs.forEach(out => out.drive(undefined));
    else driveNumber(outs, memory.shown);
    next.drive(memory.shifted >= 128);
  });
  chip.b.status(() => !chip.powered ? "no supply" : enable.high ? "its outputs are off (/OE is high)" : `showing ${memory.shown.toString(2).padStart(8, "0")}`);
});

const HC165 = logic(chip => {
  const memory = chip.remember({bits: 0});
  const load = chip.input(1);
  const data = chip.inputs(11, 12, 13, 14, 3, 4, 5, 6);
  const ds = chip.input(10);
  const inhibit = chip.input(15);
  chip.input(2, high => {
    if (high && !inhibit.high && load.high) memory.bits = (memory.bits * 2 + (ds.high ? 1 : 0)) % 256;
  });
  const [q, notQ] = chip.outputsOn(9, 7);
  chip.works(() => {
    if (!load.high) memory.bits = numberOf(data);
    q.drive(memory.bits >= 128);
    notQ.drive(memory.bits < 128);
  });
  chip.b.status(() => !chip.powered ? "no supply" : `holding ${memory.bits.toString(2).padStart(8, "0")}`);
});

const HC138 = logic(chip => {
  const address = chip.inputs(1, 2, 3);
  const [e1, e2, e3] = chip.inputs(4, 5, 6);
  const outs = chip.outputsOn(15, 14, 13, 12, 11, 10, 9, 7);
  const enabled = () => !e1.high && !e2.high && e3.high;
  chip.works(() => outs.forEach((out, i) => out.drive(!(enabled() && i === numberOf(address)))));
  chip.b.status(() => !chip.powered ? "no supply" : enabled() ? `/Y${numberOf(address)} is low` : "not enabled");
});

const DIGITS = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "cdefg", "abc", "abcdefg", "abcfg"];

const CD4511 = logic(chip => {
  const memory = chip.remember({digit: 0});
  const bits = chip.inputs(7, 1, 2, 6);
  const [lamp, blank, latch] = chip.inputs(3, 4, 5);
  // Its outputs are transistors made to light an LED: up to 25 mA each, about a volt below its supply.
  const outs = [13, 12, 11, 10, 9, 15, 14].map(pin => chip.output(pin, {ohms: 25, amps: 0.025, short: 0.9}));
  chip.works(() => {
    if (!latch.high) memory.digit = numberOf(bits);
    const lit = !lamp.high ? "abcdefg" : !blank.high ? "" : DIGITS[memory.digit] ?? "";
    outs.forEach((out, i) => out.drive(lit.includes("abcdefg"[i])));
  });
  chip.b.status(() => !chip.powered ? "no supply" : memory.digit > 9 ? `${memory.digit} has no digit: blank` : `showing ${memory.digit}`);
});

// --- Switches for signals ---

// What one has when it's on goes by its supply: the more the better.
const switchOhms = (chip: LogicChip, level: number) => chip.family.most < 10 ? 70 : [470, 180, 125][level];

// Ways through, each between two pins, open or closed as `closed` says.
function analogSwitches(chip: LogicChip, pairs: [number, number][], closed: (i: number) => boolean) {
  const {b} = chip;
  const ways = pairs.map(([one, other]) => b.circuit.conductance(b.pin(one), b.pin(other), 0));
  let level = 0;
  const show = () => ways.forEach((way, i) => way.set(chip.powered && closed(i) ? 1 / switchOhms(chip, level) : 0));
  [7.5, 12.5].forEach((volts, i) => b.watch(chip.above(volts), above => {
    level = i + Number(above);
    show();
  }, 0.05));
  b.limit("current", 0.025, volts => Math.max(...ways.map(way => Math.abs(way.current(volts)))), {over: 0.1, where: "its switches"});
  chip.works(show);
}

const CD4051 = logic(chip => {
  const address = chip.inputs(11, 10, 9);
  const inhibit = chip.input(6);
  analogSwitches(chip, [13, 14, 15, 12, 1, 5, 2, 4].map(pin => [3, pin]), i => !inhibit.high && i === numberOf(address));
  chip.b.status(() => !chip.powered ? "no supply" : inhibit.high ? "all off (INH is high)" : `X${numberOf(address)} joined to COM`);
});

// Four switches, each closed while its control pin is high.
const CD4066 = logic(chip => {
  const controls = chip.inputs(13, 5, 6, 12);
  analogSwitches(chip, [[1, 2], [4, 3], [8, 9], [11, 10]], i => controls[i].high);
  chip.b.status(() => {
    const on = controls.flatMap(({high}, i) => high ? [i + 1] : []);
    return !chip.powered ? "no supply" : on.length ? `switch${on.length > 1 ? "es" : ""} ${on.join(", ")} on` : "all switches off";
  });
});

/** Logic chips by their type's name, whatever its maker writes before it: the first that fits. */
export const LOGIC_CHIPS: [RegExp, PartModel][] = [
  [/74[A-Z]*00(?!\d)/i, gates(QUAD_74, not(and))],
  [/74[A-Z]*02(?!\d)/i, gates(QUAD_02, not(or))],
  [/74[A-Z]*0[46](?!\d)/i, gates(HEX, not(and))],
  [/74[A-Z]*14(?!\d)/i, gates(HEX, not(and), trigger)],
  [/74[A-Z]*08(?!\d)/i, gates(QUAD_74, and)],
  [/74[A-Z]*10(?!\d)/i, gates(TRIPLE_74, not(and))],
  [/74[A-Z]*11(?!\d)/i, gates(TRIPLE_74, and)],
  [/74[A-Z]*132(?!\d)/i, gates(QUAD_74, not(and), trigger)],
  [/74[A-Z]*32(?!\d)/i, gates(QUAD_74, or)],
  [/74[A-Z]*86(?!\d)/i, gates(QUAD_74, xor)],
  [/74[A-Z]*74(?!\d)/i, flipFlops([{reset: 1, d: 2, clock: 3, set: 4, q: 5, notQ: 6}, {reset: 13, d: 12, clock: 11, set: 10, q: 9, notQ: 8}], true)],
  [/74[A-Z]*138(?!\d)/i, HC138],
  [/74[A-Z]*165(?!\d)/i, HC165],
  [/74[A-Z]*595(?!\d)/i, HC595],
  [/74[A-Z]*4017(?!\d)|4017(?!\d)/i, decadeCounter([3, 2, 4, 7, 10, 1, 5, 6, 9, 11], {clock: 14, enable: 13, reset: 15, carry: 12}, 5)],
  [/4022(?!\d)/i, decadeCounter([2, 1, 3, 7, 11, 4, 5, 10], {clock: 14, enable: 13, reset: 15, carry: 12}, 4)],
  [/4001(?!\d)/i, gates(QUAD_4000, not(or))],
  [/4011(?!\d)/i, gates(QUAD_4000, not(and))],
  [/4093(?!\d)/i, gates(QUAD_4000, not(and), trigger)],
  [/4071(?!\d)/i, gates(QUAD_4000, or)],
  [/4081(?!\d)/i, gates(QUAD_4000, and)],
  [/40(70|30)(?!\d)/i, gates(QUAD_4000, xor)],
  [/4077(?!\d)/i, gates(QUAD_4000, not(xor))],
  [/40106(?!\d)/i, gates(HEX, not(and), trigger)],
  [/4069(?!\d)/i, gates(HEX, not(and))],
  [/4050(?!\d)/i, gates(HEX_4049, and, SHIFTER)],
  [/4049(?!\d)/i, gates(HEX_4049, not(and), SHIFTER)],
  [/4013(?!\d)/i, flipFlops([{q: 1, notQ: 2, clock: 3, reset: 4, d: 5, set: 6}, {q: 13, notQ: 12, clock: 11, reset: 10, d: 9, set: 8}], false)],
  [/4020(?!\d)/i, ripple([[1, 9], [4, 7], [5, 5], [6, 4], [7, 6], [8, 13], [9, 12], [10, 14], [11, 15], [12, 1], [13, 2], [14, 3]], 14, 10, 11)],
  [/4040(?!\d)/i, ripple([[1, 9], [2, 7], [3, 6], [4, 5], [5, 3], [6, 2], [7, 4], [8, 13], [9, 12], [10, 14], [11, 15], [12, 1]], 12, 10, 11)],
  [/4024(?!\d)/i, ripple([[1, 12], [2, 11], [3, 9], [4, 6], [5, 5], [6, 4], [7, 3]], 7, 1, 2)],
  [/4060(?!\d)/i, CD4060],
  [/4511(?!\d)/i, CD4511],
  [/4051(?!\d)/i, CD4051],
  [/40(66|16)(?!\d)/i, CD4066],
];
