import type {Terminal} from "../engine/circuit";
import {Diode, Pull, Regulator} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {junction} from "./diodes";
import {HCT, LogicChip} from "./logic";
import {type PartBuilder, type PartModel, pinsBy} from "./part-builder";
import {quantity} from "./values";

// What tells a circuit of the world round it: how warm it is, how near something is, a sound, a
// remote's press. That world is a slider or a button here, and the sensor does with its pins what the
// real one would: a voltage, a pulse as long as an echo takes, a remote's code. Those that only
// answer a program asking them (a DS18B20, a DHT22) have nobody to ask here: they wait, and say what
// they'd need to be read at all.

type Volts = Float64Array;

/** An output of a board that makes its own lower voltage, as those with a 3.3 V chip on them do: high
 *  is that voltage, not the board's supply. */
function ownOutput(b: PartBuilder, output: Terminal, plus: Terminal, minus: Terminal, {volts, ohms}: {volts: number; ohms: number}) {
  const up = b.device(new Regulator(plus, minus, output, {volts, dropout: 0.2, ohms, limit: 0.03}, false, false));
  const down = b.contact(output, minus, false, ohms);
  return (level: boolean | undefined) => {
    up.on = level === true;
    down.set(level === false);
    b.circuit.jumped = true;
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
    const spec = {volts: 0, dropout: 1.4, ohms: 0.5, limit: 0.01};
    const output = b.device(new Regulator(vs, gnd, out, spec));
    b.resistor(out, gnd, 50e3);
    b.stray(out, gnd, 50e-12);
    const warm = (celsius: number) => {
      spec.volts = Math.max(0, offset + celsius / 100);
      output.changed();
      b.circuit.jumped = true;
    };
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

// One that sends numbers on one wire when it's asked: only what holds that wire up is to be seen.
interface Asked {
  pins: {vdd: [number, ...string[]]; data: [number, ...string[]]; gnd: [number, ...string[]]};
  least: number;
  most: number;
  pullUp: string;
  // It can live off its data wire, with its supply pin on ground.
  parasite?: boolean;
}

const DS18B20: Asked = {pins: {vdd: [3, "VDD"], data: [2, "DQ"], gnd: [1, "GND"]}, least: 3, most: 5.5, pullUp: "4.7 kΩ", parasite: true};
const DHT: Asked = {pins: {vdd: [1, "VDD"], data: [2, "DATA"], gnd: [4, "GND"]}, least: 3.3, most: 5.5, pullUp: "10 kΩ"};

const asked = (type: Asked): PartModel => {
  const starving = (part: SimPart) => {
    const at = pinsBy(part, type.pins);
    const netOf = (number: number) => part.pins.find(({pin}) => pin === number)?.net;
    return !!type.parasite && netOf(at.vdd) === netOf(at.gnd);
  };
  return {
    build(b) {
      if (!b.wired) return b.status(() => "not wired to anything");
      const at = pinsBy(b.part, type.pins);
      const vdd = b.pin(at.vdd), data = b.pin(at.data), gnd = b.pin(at.gnd);
      b.resistor(data, gnd, 5e6);
      b.stray(data, gnd, 30e-12);
      const supply = starving(b.part) ? undefined : b.supply(vdd, gnd, type);
      if (supply) b.resistor(vdd, gnd, 5 / 50e-6);
      b.status(volts => {
        if (supply && !supply.powered) return "no supply";
        const high = volts[data.node] - volts[gnd.node];
        return b.used(at.data) && high < 1.5 ? `its ${type.pins.data[1]} pin is low: it needs a ${type.pullUp} resistor up to the supply` : "ready: waits for a program to ask it";
      });
    },
    power: part => {
      const at = pinsBy(part, type.pins);
      return starving(part) ? {} : {takes: [{plus: at.vdd, minus: at.gnd, volts: 5, least: type.least, most: type.most}]};
    },
  };
};

// --- Distance and movement ---

const SR04_PINS: Asked["pins"] & {trig: [number, string]} = {vdd: [1, "VCC"], trig: [2, "TRIG"], data: [3, "ECHO"], gnd: [4, "GND"]};
// Sound goes a centimetre there and back in 58 µs. Past four metres it hears nothing, and gives up.
const ECHO_PER_CM = 58e-6;
const REACH_CM = 400;
const GIVES_UP = 38e-3;

const hcSr04: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const at = pinsBy(b.part, SR04_PINS);
    const chip = new LogicChip(b, at.vdd, at.gnd, {...HCT, limit: () => 0.03, outputAmps: 0.02}, 4e-3);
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

const PIR_PINS: Asked["pins"] = {vdd: [1, "VCC"], data: [2, "OUT"], gnd: [3, "GND"]};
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

// --- Light and sound ---

const IR_PINS: Asked["pins"] = {vdd: [3, "VS"], data: [1, "OUT"], gnd: [2, "GND"]};

// What most small remotes send (NEC's code), as the receiver gives it: low while it hears the remote's
// 38 kHz, in s, low and high in turn. A long start, then 32 bits by how long it's high after each short
// low: the remote's address and the key's number, each again the other way up. While the key is held,
// a short frame every 108 ms says so.
const BIT = 562.5e-6;
const NEC_EVERY = 0.108;
const nec = (address: number, key: number) => [
  9e-3, 4.5e-3,
  ...[address, ~address & 255, key, ~key & 255].flatMap(byte => Array.from({length: 8}, (_, i) => [BIT, (byte >> i) & 1 ? 3 * BIT : BIT]).flat()),
  BIT,
];
const NEC_AGAIN = [9e-3, 2.25e-3, BIT];

const irReceiver: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const at = pinsBy(b.part, IR_PINS);
    const vs = b.pin(at.vdd), out = b.pin(at.data), gnd = b.pin(at.gnd);
    const supply = b.supply(vs, gnd, {least: 2.7, most: 5.5});
    b.resistor(vs, gnd, 5 / 0.4e-3);
    b.resistor(out, vs, 30e3);
    b.stray(out, gnd, 20e-12);
    const low = b.device(new Pull(out, gnd, 200, 0.01, 0, false));
    // Low and high in turn, for as long as a frame says.
    const play = (frame: number[], i = 0) => {
      low.on = i < frame.length && i % 2 === 0 && supply.powered;
      b.circuit.jumped = true;
      if (i < frame.length) b.circuit.after(frame[i], () => play(frame, i + 1));
    };
    let held = false, pressed = false, sending = false;
    const send = () => {
      sending = pressed || held;
      if (!sending) return;
      play(pressed ? nec(0, 0x45) : NEC_AGAIN);
      pressed = false;
      b.circuit.after(NEC_EVERY, send);
    };
    const press = (value: number) => {
      held = value === 1;
      pressed ||= held;
      if (held && !sending) send();
    };
    press(b.control({id: "remote", kind: "button", label: "A remote's key", value: 0}, press));
    b.status(() => !supply.powered ? "no supply" : sending ? "hears a remote" : "OUT rests high: hears nothing");
  },
  power: part => {
    const at = pinsBy(part, IR_PINS);
    return {takes: [{plus: at.vdd, minus: at.gnd, volts: 5, least: 2.7, most: 5.5}]};
  },
};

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
  let following = false;
  const follow = () => {
    const clapping = circuit.time - clapped < CLAP.seconds;
    following = live && (clapping || loud > 0);
    if (following) circuit.after(1 / Math.max(clapping ? CLAP.hertz : 0, loud ? hertz : 0) / STEPS_A_CYCLE, follow);
  };
  const start = () => {
    if (!following) follow();
  };
  const louder = (decibels: number) => {
    loud = decibels > QUIET ? pascals(decibels) : 0;
    start();
  };
  const tune = (value: number) => {
    from = {time: circuit.time, turns: turns(circuit.time) % 1};
    hertz = value;
  };
  b.control({id: "clap", kind: "button", label: "Clap", value: 0}, value => {
    if (!value) return;
    clapped = circuit.time;
    start();
  });
  louder(b.control({id: "loudness", kind: "slider", label: "Loudness of a tone", value: QUIET, min: QUIET, max: 110, unit: "dB"}, louder));
  tune(b.control({id: "tone", kind: "slider", label: "Its pitch", value: 440, min: 50, max: 10e3, unit: "Hz", log: true}, tune));
  b.watch(volts => volts[out.node] - volts[gnd.node] - 0.5, on => {
    live = on;
    start();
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
      collector.on = amps > 0;
      if (amps) collector.set(0.15 / amps, amps);
      collector.changed();
      b.circuit.jumped = true;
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
  "ds18b20": asked(DS18B20),
  "dht11": asked(DHT),
  "dht22": asked(DHT),
  "hc-sr04": hcSr04,
  "pir-hc-sr501": pir,
  "ir-receiver": irReceiver,
  "electret-mic": {build: microphone},
};
