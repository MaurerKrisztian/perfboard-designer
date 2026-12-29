import type {Terminal} from "../engine/circuit";
import {Diode, Pull, Regulator} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {DATA_SENSORS} from "./data-sensors";
import {junction} from "./diodes";
import {irReceiver} from "./infrared";
import {HCT, LogicChip} from "./logic";
import {type PartBuilder, type PartModel, pinsBy} from "./part-builder";
import {quantity} from "./values";

// What tells a circuit of the world round it: how warm it is, how near something is, a sound. That world
// is a slider or a button here, and the sensor does with its pins what the real one would: a voltage, a
// pulse as long as an echo takes. Those that send a program numbers when it asks for them are in
// data-sensors.ts, and what hears a remote in infrared.ts.

type Volts = Float64Array;
type Pins = Record<"vdd" | "data" | "gnd", [number, ...string[]]>;

/** An output of a board that makes its own lower voltage, as those with a 3.3 V chip on them do: high
 *  is that voltage, not the board's supply. */
function ownOutput(b: PartBuilder, output: Terminal, plus: Terminal, minus: Terminal, {volts, ohms}: {volts: number; ohms: number}) {
  const up = b.device(new Regulator(plus, minus, output, {volts, dropout: 0.2, ohms, limit: 0.03}, false, false));
  const down = b.contact(output, minus, false, ohms);
  return (level: boolean | undefined) => {
    up.turn(level === true);
    down.set(level === false);
  };
}

// --- Temperature ---

// An LM35 gives 10 mV for each degree. A TMP36, in the same case, gives half a volt more, so that it
// can tell below nothing.
const TMP36 = /TMP3[56]/i;
const lm35Pins = (part: SimPart) => pinsBy(part, {vs: [1, "VS"], out: [2, "OUT"], gnd: [3, "GND"]});
const lm35Range = (part: SimPart) => TMP36.test(part.value ?? "") ? {least: 2.7, most: 5.5} : {least: 4, most: 30};

const lm35: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const at = lm35Pins(b.part);
    const vs = b.pin(at.vs), out = b.pin(at.out), gnd = b.pin(at.gnd);
    const offset = TMP36.test(b.part.value ?? "") ? 0.5 : 0;
    const supply = b.supply(vs, gnd, lm35Range(b.part));
    b.resistor(vs, gnd, 5 / 60e-6);
    // It gives up to 10 mA, and takes back next to none.
    const output = b.device(new Regulator(vs, gnd, out, {volts: 0, dropout: 1.4, ohms: 0.5, limit: 0.01}));
    b.resistor(out, gnd, 50e3);
    b.stray(out, gnd, 50e-12);
    const warm = (celsius: number) => output.set({volts: Math.max(0, offset + celsius / 100)});
    let celsius = b.control({id: "temperature", kind: "slider", label: "Temperature", value: 25, min: offset ? -40 : 0, max: 100, unit: "°C"}, value => {
      celsius = value;
      warm(value);
    });
    warm(celsius);
    b.status(volts => supply.powered ? `${Number(celsius.toFixed(1))} °C: ${quantity(volts[out.node] - volts[gnd.node], "V")}` : "no supply");
  },
  power: part => {
    const at = lm35Pins(part);
    return {takes: [{plus: at.vs, minus: at.gnd, volts: 5, ...lm35Range(part)}]};
  },
};

// --- Distance and movement ---

const SR04_PINS: Pins & {trig: [number, string]} = {vdd: [1, "VCC"], trig: [2, "TRIG"], data: [3, "ECHO"], gnd: [4, "GND"]};
// Sound goes a centimetre there and back in 58 µs. Past four metres it hears nothing, and gives up.
const ECHO_PER_CM = 58e-6;
const REACH_CM = 400;
const GIVES_UP = 38e-3;

const hcSr04: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const at = pinsBy(b.part, SR04_PINS);
    const chip = new LogicChip(b, at.vdd, at.gnd, {...HCT, limit: () => 0.03, outputAmps: 0.02}, {idleAmps: 4e-3});
    let cm = b.control({id: "distance", kind: "slider", label: "Distance", value: 20, min: 2, max: 500, unit: "cm"}, value => { cm = value; });
    const echo = chip.output(at.data, {ohms: 100, amps: 0.02});
    let rose = Infinity;
    let busy = false;
    let last: number | undefined;
    echo.drive(false);
    chip.starts(() => { busy = false; });
    chip.input(at.trig, high => {
      const {time} = b.circuit;
      if (high) rose = time;
      // Any shorter and it may not notice.
      if (high || busy || time - rose < 9.5e-6) return;
      busy = true;
      const seconds = cm > REACH_CM ? GIVES_UP : cm * ECHO_PER_CM;
      // First it sends its eight cycles of 40 kHz.
      b.circuit.after(0.45e-3, () => echo.drive(chip.powered));
      b.circuit.after(0.45e-3 + seconds, () => {
        echo.drive(false);
        busy = false;
        last = seconds;
      });
    });
    b.status(() => !chip.powered ? "no supply"
      : last === undefined ? "waits: a pulse of 10 µs at its TRIG pin asks it"
      : last === GIVES_UP ? "nothing in reach"
      : `an echo of ${quantity(last, "s")}: ${Math.round(last / ECHO_PER_CM)} cm`);
  },
  power: part => {
    const at = pinsBy(part, SR04_PINS);
    return {takes: [{plus: at.vdd, minus: at.gnd, volts: 5, least: 4.5, most: 5.5}]};
  },
};

const PIR_PINS: Pins = {vdd: [1, "VCC"], data: [2, "OUT"], gnd: [3, "GND"]};
const PIR_VOLTS = {least: 4.5, most: 20};

const pir: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const at = pinsBy(b.part, PIR_PINS);
    const vcc = b.pin(at.vdd), gnd = b.pin(at.gnd);
    const show = ownOutput(b, b.pin(at.data), vcc, gnd, {volts: 3.3, ohms: 1000});
    b.resistor(vcc, gnd, 5 / 65e-6);
    let moving = false, on = false;
    let seconds = 3, count = 0;
    const set = (next: boolean) => {
      on = next;
      show(supply.powered ? on : undefined);
    };
    const supply = b.supply(vcc, gnd, PIR_VOLTS, powered => set(powered && moving));
    // It stays on for as long as someone moves, and that long after.
    const move = (value: number) => {
      const mine = ++count;
      moving = value === 1;
      if (!supply.powered) return;
      if (moving) set(true);
      else {
        b.circuit.after(seconds, () => {
          if (mine === count) set(false);
        });
      }
    };
    move(b.control({id: "move", kind: "button", label: "Someone moves", value: 0}, move));
    seconds = b.control({id: "time", kind: "slider", label: "Stays on for (its trimmer)", value: seconds, min: 3, max: 300, unit: "s", log: true}, value => { seconds = value; });
    b.status(() => !supply.powered ? "no supply" : on ? "OUT high: it sees someone" : "sees nobody");
  },
  power: part => {
    const at = pinsBy(part, PIR_PINS);
    return {takes: [{plus: at.vdd, minus: at.gnd, volts: 5, ...PIR_VOLTS}]};
  },
};

// --- Sound ---

// A small transistor in the microphone's can takes about a quarter of a milliamp whatever its voltage,
// and a little more or less with the sound: 2.9 µA for one pascal (94 dB, a shout into it), which
// through 2.2 kΩ is the 6.3 mV (-44 dB) its data sheet gives. So it needs a resistor from its supply,
// and gives next to nothing on its own.
const MIC = {ohms: 2400, amps: 0.25e-3, out: 100e3, voltsPerPascal: 0.405};
const pascals = (decibels: number) => 10 ** ((decibels - 94) / 20);
const QUIET = 30;
// A clap: some 1.5 kHz that dies away in a few hundredths of a second.
const CLAP = {hertz: 1500, pascals: pascals(112), fades: 8e-3, seconds: 0.05};
const STEPS_A_CYCLE = 40;

function microphone(b: PartBuilder) {
  const at = pinsBy(b.part, {out: [1, "OUT"], gnd: [2, "GND"]});
  const out = b.pin(at.out), gnd = b.pin(at.gnd);
  if (!b.wired) return b.status(() => "not wired to anything");
  const {circuit} = b;
  b.device(new Pull(out, gnd, MIC.ohms, MIC.amps));
  b.stray(out, gnd, 30e-12);
  const sound = b.source(out, gnd, 0, MIC.out);
  let live = false;
  let loud = 0, hertz = 440;
  // Where in its cycle the tone was when it was last changed, so that it goes on from there.
  let from = {time: circuit.time, turns: 0};
  let clapped = -Infinity;
  const turns = (time: number) => from.turns + (time - from.time) * hertz;
  sound.wave = time => {
    if (!live) return 0;
    const clap = time - clapped < CLAP.seconds ? CLAP.pascals * Math.exp((clapped - time) / CLAP.fades) * Math.sin(2 * Math.PI * CLAP.hertz * (time - clapped)) : 0;
    return MIC.voltsPerPascal * (clap + (loud ? loud * Math.sin(2 * Math.PI * turns(time)) : 0));
  };
  // While it sounds, time goes on in steps small enough to follow it.
  const follow = () => {
    const highest = Math.max(circuit.time - clapped < CLAP.seconds ? CLAP.hertz : 0, loud ? hertz : 0);
    sound.follows = live && highest ? 1 / highest / STEPS_A_CYCLE : Infinity;
  };
  const louder = (decibels: number) => {
    loud = decibels > QUIET ? pascals(decibels) : 0;
    follow();
  };
  const tune = (value: number) => {
    from = {time: circuit.time, turns: turns(circuit.time) % 1};
    hertz = value;
    follow();
  };
  b.control({id: "clap", kind: "button", label: "Clap", value: 0}, value => {
    if (!value) return;
    clapped = circuit.time;
    follow();
    circuit.after(CLAP.seconds + 1e-6, follow);
  });
  louder(b.control({id: "loudness", kind: "slider", label: "Loudness of a tone", value: QUIET, min: QUIET, max: 110, unit: "dB"}, louder));
  tune(b.control({id: "tone", kind: "slider", label: "Its pitch", value: 440, min: 50, max: 10e3, unit: "Hz", log: true}, tune));
  b.watch(volts => volts[out.node] - volts[gnd.node] - 0.5, on => {
    live = on;
    follow();
  });
  b.limit("voltage", 10, volts => volts[out.node] - volts[gnd.node]);
  b.status((volts: Volts) => {
    const across = volts[out.node] - volts[gnd.node];
    return across < 0.5 ? "no supply: its OUT needs a resistor up to one" : loud ? `hears ${quantity(hertz, "Hz")}` : "quiet";
  });
}

// Reverse photocurrent in parallel with a silicon junction. The transistor
// has current gain and saturates as its collector approaches the emitter.
function optical(b: PartBuilder, transistor: boolean) {
  const high = b.pin(transistor ? 2 : 1), low = b.pin(transistor ? 1 : 2);
  const sensitivity = transistor ? 2e-6 : 5e-9;
  b.assume(`uses ${quantity(sensitivity, "A")} per lux. Set the incident light by hand`);
  b.device(new Diode(low, high, junction(1e-10, 1.4, 1)));
  const collector = transistor ? b.device(new Pull(high, low, 1, 0.001)) : undefined;
  const light = transistor ? undefined : b.source(high, low, 0, 1e9);
  const illuminate = (lux: number) => {
    const amps = lux * sensitivity;
    if (collector) {
      collector.turn(amps > 0);
      if (amps) collector.set({ohms: 0.15 / amps, limit: amps});
    }
    light?.set(1e-9, -amps * 1e9);
  };
  illuminate(b.control({id: "light", kind: "slider", label: "Light", value: 200, min: 0, max: 10000, unit: "lux"}, illuminate));
}

const hallRange = {least: 4.5, most: 24};
function hallSwitch(b: PartBuilder) {
  const plus = b.pin(1), ground = b.pin(2);
  const output = b.contact(b.pin(3), ground, false, 10);
  let near = false;
  const supply = b.supply(plus, ground, hallRange, powered => output.set(powered && near));
  b.resistor(plus, ground, 1000);
  const move = (value: number) => {
    near = !!value;
    output.set(supply.powered && near);
  };
  move(b.control({id: "magnet", kind: "switch", label: "Magnet", positions: ["Away", "Near"], value: 0}, move));
  b.limit("current", 0.025, v => Math.abs(output.amps(v)), {where: "OUT"});
  b.status(() => output.closed ? "pulling OUT low" : "OUT open");
}

export const SENSORS: Record<string, PartModel> = {
  "photodiode": {build: b => optical(b, false)},
  "phototransistor": {build: b => optical(b, true)},
  "a3144": {build: hallSwitch, power: () => ({takes: [{plus: 1, minus: 2, volts: 5, ...hallRange}]})},
  "lm35": lm35,
  ...DATA_SENSORS,
  "hc-sr04": hcSr04,
  "pir-hc-sr501": pir,
  "ir-receiver": irReceiver,
  "electret-mic": {build: microphone},
};
