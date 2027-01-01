import type {Terminal} from "../engine/circuit";
import {Bjt, Converter, Diode, Driver, Pull, Regulator} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {junction} from "./diodes";
import {joinedPins, mainOf, type PartBuilder, type PartModel, pinNamed, type PowerRole} from "./part-builder";
import {quantity} from "./values";

// What stands between a chip's small outputs and what they can't work themselves: rows of transistors
// for relays and lamps, bridges for motors, drivers that step a stepper or fill a serial cable. What
// they lose on the way is in here too (a volt in a ULN2003, nearly three in an L293D), as that's what
// surprises people.

// "1, 3 and 4", for what a status says of several.
const listed = (names: (string | number)[]) => names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : `${names[0]}`;

// --- Darlington arrays ---

// The diode in each output, from it to COM: 1.7 V at 0.35 A.
const TO_COM = junction(1e-11, 1.6, 2);

// Each channel is two transistors one behind the other. One with the gain of both, and a diode in its
// emitter for the second one's base, needs the same 1.4 V to turn on and keeps the same 0.9 V to itself.
function darlingtons(channels: number): (b: PartBuilder) => void {
  return b => {
    if (!b.wired) return b.status(() => "not wired to anything");
    const {part} = b;
    // By number: inputs down one side, outputs up the other.
    const last = channels * 2 + 2;
    const gnd = b.pin(pinNamed(part, "GND") ?? channels + 1), com = b.pin(pinNamed(part, "COM") ?? channels + 2);
    // Those made for the higher outputs of CMOS chips have more in front of them.
    const inputOhms = /ULN2[08][02]4/i.test(part.name) ? 10.5e3 : 2.7e3;
    const inputs: {name: number; input: Terminal}[] = [];
    const heat: ((volts: Float64Array) => number)[] = [];
    for (let i = 1; i <= channels; i++) {
      const numbers = [pinNamed(part, `${i}B`) ?? i, pinNamed(part, `${i}C`) ?? last + 1 - i];
      if (!b.used(...numbers)) continue;
      const [input, output] = numbers.map(number => b.pin(number));
      const base = b.inside(), emitter = b.inside();
      b.resistor(input, base, inputOhms);
      b.resistor(base, gnd, 10e3);
      const pair = b.device(new Bjt(output, base, emitter, {gain: 1200, saturation: 1e-14, knee: 0.6}));
      b.device(new Diode(emitter, gnd, junction(1e-13, 1, 0.8)));
      b.device(new Diode(output, com, TO_COM));
      // Switched off with nowhere for a coil's current to go, it breaks down.
      const breakdown = {volts: 70, amps: 1e-3, n: 8, ohms: 5};
      b.device(new Diode(gnd, output, breakdown, breakdown));
      b.stray(output, gnd, 25e-12);
      b.stray(base, gnd, 15e-12);
      const amps = (volts: Float64Array) => pair.current(0, volts);
      const across = (volts: Float64Array) => volts[output.node] - volts[gnd.node];
      b.limit("current", 0.5, amps, {where: `its output ${i}C`});
      b.limit("voltage", 50, across, {where: `the collector of its output ${i}C`});
      b.limit("voltage", 30, volts => volts[input.node] - volts[gnd.node], {where: `its input ${i}B`});
      heat.push(volts => Math.max(0, across(volts) * amps(volts)));
      if (b.used(numbers[0])) inputs.push({name: i, input});
    }
    b.limit("power", 1.5, volts => heat.reduce((sum, read) => sum + read(volts), 0), {over: 2});
    b.status(volts => {
      const on = inputs.filter(({input}) => volts[input.node] - volts[gnd.node] > 1.7).map(({name}) => name);
      return on.length ? `on: ${listed(on)}` : "all off";
    });
  };
}

// --- Bridges ---

const L293D_PINS = {vcc1: 16, vcc2: 8, grounds: [4, 5, 12, 13]};
// What each half's enable pin turns on: its inputs, and the outputs that follow them.
const L293D_HALVES = [
  {enable: 1, name: "1,2EN", ways: [{input: 2, output: 3, name: "1Y"}, {input: 7, output: 6, name: "2Y"}]},
  {enable: 9, name: "3,4EN", ways: [{input: 10, output: 11, name: "3Y"}, {input: 15, output: 14, name: "4Y"}]},
];

// The diodes from each output to both its supplies: 1.3 V at 0.6 A.
const CLAMP = junction(1e-11, 1.5, 0.6);

function l293d(b: PartBuilder) {
  if (!b.wired) return b.status(() => "not wired to anything");
  const vcc1 = b.pin(L293D_PINS.vcc1), vcc2 = b.pin(L293D_PINS.vcc2);
  const gnd = b.together(...L293D_PINS.grounds);
  const follows: (() => void)[] = [];
  const follow = () => {
    for (const one of follows) one();
  };
  const logic = b.supply(vcc1, gnd, {least: 4.5, most: 7}, follow);
  const motor = b.supply(vcc2, gnd, {least: 4.5, most: 36}, follow);
  b.resistor(vcc1, gnd, 5 / 0.016);
  b.device(new Pull(vcc2, gnd, 300, 0.005));

  // An input left open reads high, but only just.
  const listen = (number: number) => {
    const terminal = b.input(number);
    const state = {high: false};
    b.resistor(terminal, vcc1, 1.6e6);
    b.stray(terminal, gnd, 5e-12);
    b.watch(volts => volts[terminal.node] - volts[gnd.node] - (state.high ? 1.45 : 1.55), high => {
      state.high = high;
      follow();
    });
    b.limit("voltage", 7, volts => volts[terminal.node] - volts[gnd.node], {where: `its input on pin ${number}`});
    return state;
  };

  const outputs: {name: string; level?: boolean}[] = [];
  const heat: ((volts: Float64Array) => number)[] = [];
  for (const {enable, ways} of L293D_HALVES) {
    const used = ways.filter(({output}) => b.used(output));
    if (!used.length) continue;
    const enabled = listen(enable);
    for (const {input, output, name} of used) {
      const asked = listen(input), pin = b.pin(output);
      const item: typeof outputs[number] = {name};
      outputs.push(item);
      // Its upper transistor stays 0.9 V and more below VCC2, its lower one 0.7 V and more above ground.
      const up = b.device(new Regulator(vcc2, gnd, pin, {volts: 1000, dropout: 0.9, ohms: 0.8, limit: 1.3}, false, false));
      const down = b.device(new Regulator(gnd, vcc2, pin, {volts: 1000, dropout: 0.7, ohms: 0.8, limit: 1.3}, true, false));
      b.device(new Diode(pin, vcc2, CLAMP));
      b.device(new Diode(gnd, pin, CLAMP));
      b.stray(pin, gnd, 50e-12);
      let count = 0;
      follows.push(() => {
        const level = logic.powered && motor.powered && enabled.high ? asked.high : undefined;
        if (level === item.level) return;
        item.level = level;
        const mine = ++count;
        b.circuit.after(0.7e-6, () => {
          if (mine !== count) return;
          up.turn(level === true);
          down.turn(level === false);
        });
      });
      const given = (volts: Float64Array) => up.current(0, volts), taken = (volts: Float64Array) => -down.current(0, volts);
      b.limit("current", 0.6, volts => Math.max(given(volts), taken(volts)), {over: 1, where: `its output ${name}`});
      heat.push(volts => (volts[vcc2.node] - volts[pin.node]) * given(volts) + (volts[pin.node] - volts[gnd.node]) * taken(volts));
    }
  }
  b.limit("power", 2, volts => heat.reduce((sum, read) => sum + read(volts), 0), {over: 3});
  b.status(() => {
    if (!logic.powered) return "no supply at VCC1";
    if (!motor.powered) return "no supply at VCC2";
    const groups = ([[true, "high"], [false, "low"], [undefined, "off"]] as const)
      .map(([level, word]) => ({word, names: outputs.filter(item => item.level === level).map(({name}) => name)})).filter(({names}) => names.length);
    return groups.map(({word, names}) => `${listed(names)} ${word}`).join(", ") || "on";
  });
}

const l293dPower = (part: SimPart): PowerRole => {
  const {vcc1, vcc2, grounds} = L293D_PINS;
  const minus = mainOf(part, grounds);
  return {
    takes: [{plus: vcc1, minus, volts: 5, least: 4.5, most: 7}, {plus: vcc2, minus, volts: 9, least: 4.5, most: 36}],
    passes: joinedPins(grounds),
  };
};

// --- Stepper drivers ---

// Boards that turn each pulse at STEP into a step: they push the current their trimmer is set to
// through a stepper's two coils, in shares that go round as a sine and a cosine do, a full step being
// a quarter of the way round. They make that current out of a higher voltage as a switching regulator
// does, so they take less from their supply than they give.
interface StepperDriver {
  // Its logic's own supply, for the one that has a pin for it.
  logic?: {least: number; most: number};
  least: number;
  most: number;
  // The pins of its two coils, each the way its current goes in the first quarter.
  coils: [string, string][];
  // How many small steps to a full one, by its three pins that say so, the first the smallest bit.
  modes: string[];
  steps: number[];
  // The most it gives without a heat sink.
  amps: number;
  // Which of its inputs its board holds up or down. One not listed is left to itself.
  up: string[];
  down: string[];
}

const A4988: StepperDriver = {
  logic: {least: 3, most: 5.5}, least: 8, most: 35, coils: [["1A", "1B"], ["2A", "2B"]], modes: ["MS1", "MS2", "MS3"],
  steps: [1, 2, 4, 8, 16, 16, 16, 16], amps: 1, up: ["SLP"], down: ["EN", "MS1", "MS2", "MS3"],
};
const DRV8825: StepperDriver = {
  least: 8.2, most: 45, coils: [["A1", "A2"], ["B1", "B2"]], modes: ["M0", "M1", "M2"],
  steps: [1, 2, 4, 8, 16, 32, 32, 32], amps: 1.5, up: [], down: ["EN", "M0", "M1", "M2", "RST", "SLP", "STEP", "DIR"],
};
const A_FULL_STEP = 32;

const number = (part: SimPart, name: string) => pinNamed(part, name) ?? 0;
const groundsOf = (part: SimPart) => part.pins.filter(({mark, label}) => (mark ?? label) === "GND").map(({pin}) => pin);

const stepperDriver = (type: StepperDriver): PartModel => ({
  build(b) {
    const {part} = b;
    if (!b.wired) return b.status(() => "not wired to anything");
    const pin = (name: string) => b.pin(number(part, name));
    const gnd = b.together(...groundsOf(part)), motor = pin("VMOT");
    const {logic, modes} = type;
    let show = () => undefined as void;
    const chip = logic && b.supply(pin("VDD"), gnd, logic, () => show());
    const drive = b.supply(motor, gnd, type, () => show());
    if (logic) b.resistor(pin("VDD"), gnd, 5 / 0.004);
    b.device(new Pull(motor, gnd, 300, 0.005));

    const inputs = new Map(["EN", "RST", "SLP", "STEP", "DIR", ...modes].map(name => {
      const terminal = type.up.includes(name) || type.down.includes(name) ? pin(name) : b.input(number(part, name));
      if (type.up.includes(name)) b.resistor(terminal, logic ? pin("VDD") : gnd, 100e3);
      if (type.down.includes(name)) b.resistor(terminal, gnd, 100e3);
      b.stray(terminal, gnd, 5e-12);
      const state = {high: false};
      const level = (volts: Float64Array) => logic ? 0.5 * (volts[pin("VDD").node] - volts[gnd.node]) : 1.5;
      b.watch(volts => volts[terminal.node] - volts[gnd.node] - level(volts) - 0.1, high => {
        state.high = high;
        if (name === "STEP") {
          if (high) step();
        } else show();
      });
      return [name, state];
    }));
    const high = (name: string) => inputs.get(name)?.high ?? false;
    const powered = () => drive.powered && (chip?.powered ?? true);
    const awake = () => powered() && high("SLP") && high("RST");
    const small = () => type.steps[modes.reduce((sum, name, i) => sum + (high(name) ? 2 ** i : 0), 0)];

    // Where it is, in 32nds of a step, and halfway between its first two poles to start with.
    const memory = b.remember({at: 0});
    const step = () => {
      if (!awake()) return;
      memory.at += (high("DIR") ? 1 : -1) * A_FULL_STEP / small();
      show();
    };
    let most = b.control({id: "amps", kind: "slider", label: "Current (its trimmer)", value: 0.7, min: 0.1, max: 2, unit: "A"}, amps => {
      most = amps;
      show();
    });

    const coils = type.coils.map((names, i) => {
      const [from, to] = names.map(pin);
      if (!b.used(...names.map(name => number(part, name)))) return () => undefined;
      // It aims at all its supply has, and gives what its limit lets it.
      const upper = b.inside(), aim = b.inside();
      b.source(aim, b.reference, 100, 1);
      const push = b.device(new Converter(motor, gnd, upper, gnd, aim, {ohms: 0.5, limit: 1e-5, efficiency: 0.9}));
      const ways = [[upper, from], [to, gnd], [upper, to], [from, gnd]].map(([a, c]) => b.contact(a, c, false, 0.15));
      for (const end of [from, to]) {
        b.device(new Diode(end, motor, CLAMP));
        b.device(new Diode(gnd, end, CLAMP));
      }
      b.stray(upper, gnd, 1e-9);
      b.limit("current", type.amps, volts => -push.current(2, volts), {over: 2, where: `its coil ${i + 1}`});
      return (share: number) => {
        const on = awake() && !high("EN");
        push.set({limit: Math.max(1e-5, on ? Math.abs(share) * most : 0)});
        ways.forEach((way, k) => way.set(on && (share >= 0) === (k < 2)));
      };
    });
    show = () => {
      const angle = (memory.at / A_FULL_STEP + 0.5) * Math.PI / 2;
      // Rounded, so that a coil with no share has none at all.
      coils.forEach((coil, i) => coil(Math.round((i ? Math.sin(angle) : Math.cos(angle)) * 1e6) / 1e6));
    };
    b.status(() => {
      if (!drive.powered) return "no supply at VMOT";
      if (!powered()) return "no supply at VDD";
      if (!high("SLP")) return "asleep: its SLP pin is low";
      if (!high("RST")) return "held in reset: its RST pin has to be high, joined to SLP";
      const steps = memory.at / A_FULL_STEP, size = small();
      return `${high("EN") ? "off, as its EN pin is high" : size > 1 ? `on, 1/${size} steps` : "on, full steps"}: ${Number(steps.toFixed(2))} steps on, ${Number((steps * 1.8).toFixed(1))}° of a 200-step motor`;
    });
  },
  power: part => {
    const grounds = groundsOf(part);
    const minus = grounds.length ? mainOf(part, grounds) : 0;
    const {logic, least, most} = type;
    return {
      takes: [
        ...(logic ? [{plus: number(part, "VDD"), minus, volts: 5, ...logic}] : []),
        {plus: number(part, "VMOT"), minus, volts: 12, least, most},
      ],
      passes: joinedPins(grounds),
    };
  },
});

// --- RS-232 ---

// A MAX232 pumps some 8.5 V either way out of its 5 V with four capacitors, for a serial port, where
// low is what's high here, and the other way round. A MAX3232 does with 3.3 V, and makes less.
const SERIAL_PINS = {vcc: 16, gnd: 15, up: 2, down: 6, pumps: [1, 3, 4, 5]};
const SENDERS = [{input: 11, output: 14, name: "T1OUT"}, {input: 10, output: 7, name: "T2OUT"}];
const RECEIVERS = [{input: 13, output: 12, name: "R1OUT"}, {input: 8, output: 9, name: "R2OUT"}];
const serialVolts = (part: SimPart) => /3232/.test(part.name) ? {least: 3, most: 5.5, makes: 5.4} : {least: 4.5, most: 5.5, makes: 8.5};

function max232(b: PartBuilder) {
  if (!b.wired) return b.status(() => "not wired to anything");
  const {makes, ...range} = serialVolts(b.part);
  const vcc = b.pin(SERIAL_PINS.vcc), gnd = b.pin(SERIAL_PINS.gnd), up = b.pin(SERIAL_PINS.up), down = b.pin(SERIAL_PINS.down);
  const pumps = SERIAL_PINS.pumps.every(number => b.used(number));
  const rails = [b.source(up, gnd, 0, 150), b.source(gnd, down, 0, 150)];
  const shows: (() => void)[] = [];
  const supply = b.supply(vcc, gnd, range, powered => {
    for (const rail of rails) rail.set(1 / 150, powered && pumps ? makes : 0);
    for (const show of shows) show();
  });
  b.resistor(vcc, gnd, 5 / 8e-3);
  for (const {input, output, name, sends} of [...SENDERS.map(way => ({...way, sends: true})), ...RECEIVERS.map(way => ({...way, sends: false}))]) {
    if (!b.used(input, output)) continue;
    const from = b.pin(input), to = b.pin(output);
    // Nothing on its input is high for one that sends, and nothing for one that listens.
    b.resistor(from, sends ? vcc : gnd, sends ? 400e3 : 5e3);
    if (!sends) b.limit("voltage", 30, volts => Math.abs(volts[from.node] - volts[gnd.node]), {where: `its input on pin ${input}`});
    const driver = b.device(new Driver(to, sends ? up : vcc, sends ? down : gnd, () => sends ? {ohms: 300, limit: 0.012} : {ohms: 100, limit: 0.02}));
    b.stray(to, gnd, sends ? 500e-12 : 15e-12);
    b.limit("current", 0.01, volts => Math.abs(driver.current(0, volts)), {over: 0.1, where: `its ${name} pin`});
    let high = false;
    const show = () => driver.drive(supply.powered ? !high : undefined);
    shows.push(show);
    b.watch(volts => volts[from.node] - volts[gnd.node] - (high ? 1.2 : 1.7), now => {
      high = now;
      b.circuit.after(0.5e-6, show);
    });
  }
  b.status(volts => !supply.powered ? "no supply" : !pumps ? "makes no voltage: it needs a capacitor from C1+ to C1− and one from C2+ to C2−"
    : `makes ${quantity(volts[up.node] - volts[gnd.node], "V", 2)} and ${quantity(volts[down.node] - volts[gnd.node], "V", 2)}`);
}

const serialPower = (part: SimPart): PowerRole =>
  ({takes: [{plus: SERIAL_PINS.vcc, minus: SERIAL_PINS.gnd, volts: 5, least: serialVolts(part).least, most: serialVolts(part).most}]});

// --- RS-485 ---

// The module uses the same pin numbers as the chip. DE enables the differential driver, /RE the receiver.
const PAIR_PINS = {ro: 1, re: 2, de: 3, di: 4, gnd: 5, a: 6, b: 7, vcc: 8};
const pairVolts = (part: SimPart) => /348[1357]/.test(part.name) ? {volts: 3.3, least: 3, most: 3.6} : {volts: 5, least: 4.5, most: 5.5};
// The logic inputs on the 3.3 V variants also accept 5 V signals.
const PAIR_INPUT = 6;

function pairDriver(b: PartBuilder, mounted = false) {
  if (!b.wired) return b.status(() => "not wired to anything");
  const at = PAIR_PINS;
  const vcc = b.pin(at.vcc), gnd = b.pin(at.gnd), plus = b.pin(at.a), minus = b.pin(at.b);
  const over = (volts: Float64Array, pin: Terminal) => volts[pin.node] - volts[gnd.node];
  const shows: (() => void)[] = [];
  const show = () => { for (const one of shows) one(); };
  const supply = b.supply(vcc, gnd, pairVolts(b.part), show);
  b.resistor(vcc, gnd, 5 / 0.5e-3);

  const listen = (number: number) => {
    const pin = mounted ? b.pin(number) : b.input(number);
    const state = {high: false};
    if (mounted) b.resistor(pin, vcc, 10e3);
    b.stray(pin, gnd, 5e-12);
    b.watch(volts => over(volts, pin) - (state.high ? 1.3 : 1.6), now => {
      state.high = now;
      b.circuit.after(50e-9, show);
    });
    b.limit("voltage", PAIR_INPUT, volts => over(volts, pin), {where: `its input on pin ${number}`});
    return state;
  };
  const sends = listen(at.de), deaf = listen(at.re), data = listen(at.di);

  const [driverA, driverB] = [{pin: plus, name: "A"}, {pin: minus, name: "B"}].map(({pin, name}) => {
    const driver = b.device(new Driver(pin, vcc, gnd, () => ({ohms: 36, limit: 0.25})));
    b.stray(pin, gnd, 50e-12);
    b.limit("voltage", 12.5, volts => Math.max(over(volts, pin), -over(volts, pin) + 4.5), {where: `its ${name} pin`});
    b.limit("current", 0.1, volts => Math.abs(driver.current(0, volts)), {over: 0.25, where: `its ${name} pin`});
    return driver;
  });
  // With nothing on them, A is held a little above B inside it, so a line nobody uses reads as a 1.
  b.resistor(plus, gnd, 13.5e3);
  b.resistor(vcc, plus, 125e3);
  b.resistor(minus, gnd, 12e3);
  if (mounted) {
    b.resistor(vcc, plus, 20e3);
    b.resistor(minus, gnd, 20e3);
    b.resistor(plus, minus, 120);
  }
  shows.push(() => {
    const enabled = supply.powered && sends.high;
    driverA.drive(enabled ? data.high : undefined);
    driverB.drive(enabled ? !data.high : undefined);
  });

  const out = b.device(new Driver(b.pin(at.ro), vcc, gnd, () => ({ohms: 100, limit: 0.03})));
  b.stray(b.pin(at.ro), gnd, 15e-12);
  b.limit("current", 0.01, volts => Math.abs(out.current(0, volts)), {over: 0.1, where: "its RO pin"});
  // It starts as a line at rest, which a resistor across it leaves all but undecided.
  const line = {high: true};
  const hear = () => out.drive(supply.powered && !deaf.high ? line.high : undefined);
  shows.push(hear);
  b.circuit.watch({
    value: volts => volts[plus.node] - volts[minus.node] - (line.high ? -0.035 : 0.035), positive: true, slack: 1e-3,
    changed: high => {
      line.high = high;
      b.circuit.after(0.2e-6, hear);
    },
  });
  if (mounted) {
    b.light("power", "#ff3b30", () => supply.powered ? 2e-3 : 0, 2e-3);
    b.assume("has a 120 Ω resistor across A and B, which only the two boards at the ends of a long line should keep");
  }
  b.status(volts => {
    if (!supply.powered) return "no supply";
    const apart = quantity(volts[plus.node] - volts[minus.node], "V", 2);
    if (sends.high) return `sends ${data.high ? "a 1" : "a 0"}: A is ${apart} from B`;
    return deaf.high ? "does nothing: DE high sends, RE low listens" : `listens: A is ${apart} from B, a ${line.high ? "1" : "0"}`;
  });
}
const pairPower = (part: SimPart): PowerRole => ({takes: [{plus: PAIR_PINS.vcc, minus: PAIR_PINS.gnd, ...pairVolts(part)}]});

export const DRIVERS: Record<string, PartModel> = {
  "max485-module": {build: b => pairDriver(b, true), power: pairPower},
  "a4988": stepperDriver(A4988),
  "drv8825": stepperDriver(DRV8825),
};

// With how many pins a chip of that name has: a board with one on it, as those sold for motors, has others.
export const DRIVER_CHIPS: [RegExp, PartModel, number][] = [
  [/ULN20[02][1-5]|MC1413|TD6200\d/i, {build: darlingtons(7)}, 16],
  [/ULN28[02][1-5]|TD6208\d/i, {build: darlingtons(8)}, 18],
  [/L293|SN754410/i, {build: l293d, power: l293dPower}, 16],
  [/(MAX|ST|SP|ICL|HIN)3?2(32|02)/i, {build: max232, power: serialPower}, 16],
  [/(?:(?:MAX|SP|ST|ADM)(?:3?48[1357]|1487)|SN[67]5(?:ALS|LBC)?176)(?!\d)/i, {build: pairDriver, power: pairPower}, 8],
];
