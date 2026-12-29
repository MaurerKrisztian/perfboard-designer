import type {Terminal} from "../engine/circuit";
import {Diode} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {crc8, oneWire, spi, twoWire} from "./buses";
import {junction} from "./diodes";
import {LogicChip} from "./logic";
import {busTrouble, highOf, kept, lowOf, MODULE_CHIP, type ModuleWork, onTwoWires, type Registers} from "./module-work";
import {type PartBuilder, type PartModel, pinsBy} from "./part-builder";
import {quantity} from "./values";

// Sensors that send a program numbers when it asks: how warm it is, how damp, how high the pressure, how
// it's tilted, how many volts are on a pin. The world they measure is a few sliders here; what they
// measure of it goes to the program the way the real ones send it, each in its own format, so that the
// libraries written for them work it out as they do on a board.

type Volts = Float64Array;
type Pins = Record<"vdd" | "data" | "gnd", [number, ...string[]]>;

const degrees = (celsius: number) => `${Number(celsius.toFixed(2))} °C`;

/** A slider for something it measures. Gives what that's at, whenever it's asked. */
function world(b: PartBuilder, id: string, label: string, value: number, [min, max]: [number, number], unit: string): () => number {
  let now = b.control({id, kind: "slider", label, value, min, max, unit}, next => { now = next; });
  return () => now;
}

/** What one on a line of its own says before a program asks it. */
const waits = (volts: Volts, line: Terminal, gnd: Terminal, name: string, ohms: string) =>
  volts[line.node] - volts[gnd.node] < 1.5 ? `its ${name} pin is low: it needs a ${ohms} resistor up to the supply` : "ready: waits for a program to ask it";

// --- DS18B20: a temperature on a wire that many may share ---

const DS18B20_PINS: Pins = {vdd: [3, "VDD"], data: [2, "DQ"], gnd: [1, "GND"]};
const DS18B20 = {least: 3, most: 5.5};
// How long it takes to measure with all its 12 bits, in s: half as long with each it's told to leave out.
const CONVERTS = 0.6;

// It can live off its data wire, with its supply pin on ground.
function lives(part: SimPart): "supply" | "wire" {
  const at = pinsBy(part, DS18B20_PINS);
  const netOf = (number: number) => part.pins.find(({pin}) => pin === number)?.net;
  return netOf(at.vdd) === netOf(at.gnd) ? "wire" : "supply";
}

// A number no other of its kind has: its family's, six bytes made of the part's own id, and their check.
function romOf(id: string): number[] {
  let hash = 0x811c9dc5;
  const bytes = Array.from({length: 6}, (_, i) => {
    for (const letter of `${id}${i}`) hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193);
    return hash >>> 11 & 255;
  });
  const rom = [0x28, ...bytes.slice(0, 5), 0];
  return [...rom, crc8(rom)];
}

const ds18b20: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const {circuit, part} = b;
    const at = pinsBy(part, DS18B20_PINS);
    const line = b.pin(at.data), gnd = b.pin(at.gnd);
    const onWire = lives(part) === "wire";
    const supply = onWire ? b.inside() : b.pin(at.vdd);
    if (onWire) {
      b.device(new Diode(line, supply, junction(1e-7, 1, 20)));
      b.capacitor(supply, gnd, 20e-9);
    }
    b.resistor(line, gnd, 5e6);
    b.stray(line, gnd, 30e-12);
    const celsius = world(b, "temperature", "Temperature", 21.5, [-55, 125], "°C");
    const chip = new LogicChip(b, supply, gnd, {...MODULE_CHIP, ...DS18B20, ...(onWire ? {least: 2.6} : {})}, {idleAmps: onWire ? 1e-6 : 50e-6});
    // What it stores for good: the two temperatures it warns at, and how fine it measures.
    const stored = chip.keep({stored: [75, 70, 0x7f]});
    // `raw`: what it measured last, in sixteenths of a degree: 85° until it has. `sends`: what's left to tell.
    const memory = chip.remember({probe: {raw: 85 * 16, own: [75, 70, 0x7f], told: [] as number[], sends: [] as number[], busyTo: -1, heard: false}});
    chip.starts(() => { memory.probe.own = [...stored.stored]; });
    const wire = oneWire(chip, at.data, {
      rom: romOf(part.id),
      resets() {
        Object.assign(memory.probe, {told: [], sends: [], heard: true});
      },
      takes(byte) {
        const {probe} = memory;
        const {told} = probe;
        told.push(byte);
        // Three bytes come after this one: the two it warns at, and how fine.
        if (told[0] === 0x4e) {
          if (told.length === 4) {
            probe.own = [told[1], told[2], told[3] & 0x60 | 0x1f];
            told.length = 0;
          }
          return;
        }
        told.length = 0;
        if (byte === 0x44) {
          const bits = 9 + (probe.own[2] >> 5 & 3);
          const step = 2 ** (12 - bits);
          probe.raw = Math.floor(kept(celsius() * 16, -55 * 16, 125 * 16) / step) * step;
          probe.busyTo = circuit.time + CONVERTS / step;
          wire.sends();
        } else if (byte === 0xbe) {
          const page = [lowOf(probe.raw), highOf(probe.raw), ...probe.own, 0xff, 0x0c, 0x10];
          probe.sends = [...page, crc8(page)].flatMap(value => Array.from({length: 8}, (_, i) => value >> i & 1));
          wire.sends();
        } else if (byte === 0xb4) {
          probe.sends = [onWire ? 0 : 1];
          wire.sends();
        } else if (byte === 0x48) stored.stored = [...probe.own];
        else if (byte === 0xb8) probe.own = [...stored.stored];
      },
      // While it still measures it says so.
      gives() {
        const {probe} = memory;
        if (circuit.time < probe.busyTo) return 0;
        return probe.sends.shift() === 0 ? 0 : 1;
      },
    });
    b.status(volts => !chip.powered ? (onWire && b.used(at.data) ? "no supply: its DQ pin needs a 4.7 kΩ resistor up to one" : "no supply")
      : memory.probe.heard ? `tells the program ${degrees(celsius())}` : waits(volts, line, gnd, "DQ", "4.7 kΩ"));
  },
  power: part => {
    const at = pinsBy(part, DS18B20_PINS);
    return lives(part) === "wire" ? {} : {takes: [{plus: at.vdd, minus: at.gnd, volts: 5, ...DS18B20}]};
  },
};

// --- DHT11 and DHT22: how warm and how damp it is, on a wire of their own ---

const DHT_PINS: Pins = {vdd: [1, "VDD"], data: [2, "DATA"], gnd: [4, "GND"]};
const DHT = {least: 3.3, most: 5.5};

interface Dht {
  warm: [number, number];
  damp: [number, number];
  // How long a program has to hold its wire down to ask it, in s.
  asks: number;
  bytes(celsius: number, percent: number): number[];
}

const DHT11: Dht = {
  warm: [0, 50], damp: [20, 90], asks: 10e-3,
  bytes(celsius, percent) {
    const tenths = Math.round(celsius * 10);
    return [Math.round(percent), 0, Math.floor(tenths / 10), tenths % 10];
  },
};
const DHT22: Dht = {
  warm: [-40, 80], damp: [0, 100], asks: 0.7e-3,
  bytes(celsius, percent) {
    const [warm, damp] = [Math.round(Math.abs(celsius) * 10), Math.round(percent * 10)];
    return [highOf(damp), lowOf(damp), highOf(warm) | (celsius < 0 ? 0x80 : 0), lowOf(warm)];
  },
};

// Low and high in turn, in s: it's there, then its 40 bits, each by how long it's high after a short low.
const DHT_FRAME = {there: 80e-6, low: 50e-6, zero: 26e-6, one: 70e-6};

const dht = ({warm, damp, asks, bytes}: Dht): PartModel => ({
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const {circuit} = b;
    const at = pinsBy(b.part, DHT_PINS);
    const line = b.pin(at.data), gnd = b.pin(at.gnd);
    b.resistor(line, gnd, 5e6);
    b.stray(line, gnd, 30e-12);
    const celsius = world(b, "temperature", "Temperature", 23, warm, "°C");
    const percent = world(b, "humidity", "Humidity", 45, damp, "%");
    const chip = new LogicChip(b, at.vdd, at.gnd, {...MODULE_CHIP, ...DHT}, {idleAmps: 60e-6});
    const memory = chip.remember({asked: false});
    const out = chip.output(at.data, {opens: true, ohms: 60, amps: 0.02, delay: 0.2e-6});
    let fell = Infinity, busy = false;
    const play = (frame: number[], i = 0) => {
      out.drive(i >= frame.length || i % 2 === 1);
      if (i < frame.length) circuit.after(frame[i], () => play(frame, i + 1));
      // The line takes a moment to rise, and that's not a program asking.
      else circuit.after(20e-6, () => { busy = false; });
    };
    chip.input(at.data, high => {
      if (busy) return;
      const {time} = circuit;
      if (!high) fell = time;
      if (!high || !(time - fell >= asks)) return;
      busy = memory.asked = true;
      const {there, low, zero, one} = DHT_FRAME;
      const values = bytes(celsius(), percent());
      const bits = [...values, values.reduce((sum, value) => sum + value, 0) & 255].flatMap(byte => Array.from({length: 8}, (_, i) => byte >> 7 - i & 1));
      circuit.after(30e-6, () => play([there, there, ...bits.flatMap(bit => [low, bit ? one : zero]), low]));
    });
    b.status(volts => !chip.powered ? "no supply"
      : memory.asked ? `tells the program ${degrees(celsius())} and ${Math.round(percent())} %` : waits(volts, line, gnd, "DATA", "10 kΩ"));
  },
  power: part => {
    const at = pinsBy(part, DHT_PINS);
    return {takes: [{plus: at.vdd, minus: at.gnd, volts: 5, ...DHT}]};
  },
});

export const DATA_SENSORS: Record<string, PartModel> = {"ds18b20": ds18b20, "dht11": dht(DHT11), "dht22": dht(DHT22)};

// --- BME280 and BMP280: temperature, pressure and, the first, humidity ---

// Bosch's chips give what their converters read, and the numbers each was measured with in the factory; a
// library works out the rest. Those here are the ones in the data sheet's example, and how damp it is
// goes by a real one's.
const T = [27504, 26435, -1000];
const P = [36477, -10685, 3024, 2855, 140, -7, 15500, -14600, 6000];
const H = [75, 370, 0, 313, 50, 30];

// How warm it is by what's read, and the finer number the other two go by, as the data sheet has it.
function warmBy(raw: number): {celsius: number; fine: number} {
  const a = (raw / 16384 - T[0] / 1024) * T[1];
  const c = (raw / 131072 - T[0] / 8192) ** 2 * T[2];
  return {celsius: (a + c) / 5120, fine: a + c};
}
function pascalsBy(raw: number, fine: number): number {
  const a = fine / 2 - 64000;
  const b = (a * a * P[5] / 32768 + a * P[4] * 2) / 4 + P[3] * 65536;
  const c = (1 + (P[2] * a * a / 524288 + P[1] * a) / 524288 / 32768) * P[0];
  const p = (1048576 - raw - b / 4096) * 6250 / c;
  return p + (P[8] * p * p / 2147483648 + p * P[7] / 32768 + P[6]) / 16;
}
function percentBy(raw: number, fine: number): number {
  const a = fine - 76800;
  const h = (raw - (H[3] * 64 + H[4] / 16384 * a)) * (H[1] / 65536 * (1 + H[5] / 67108864 * a * (1 + H[2] / 67108864 * a)));
  return h * (1 - H[0] * h / 524288);
}

/** What has to be read for as much as `wanted`, of something that only goes up with it, or down. */
function readFor(wanted: number, top: number, by: (raw: number) => number): number {
  const up = by(top) > by(0);
  let low = 0, high = top;
  while (low < high) {
    const middle = low + high >> 1;
    if (by(middle) < wanted === up) low = middle + 1;
    else high = middle;
  }
  return low;
}

const words = (values: number[]) => values.flatMap(value => [lowOf(value), highOf(value)]);
const CALIBRATION: Record<number, number[]> = {
  0x88: [...words([...T, ...P]), 0, H[0]],
  0xe1: [...words([H[1]]), H[2], H[3] >> 4, H[3] & 15 | (H[4] & 15) << 4, H[4] >> 4, H[5]],
};
// Nothing measured.
const SKIPPED = {warm: 0x80000, pressed: 0x80000, damp: 0x8000};

function weather(chip: LogicChip, damp: boolean): {registers: Registers; says(): string} {
  const {b} = chip;
  const celsius = world(b, "temperature", "Temperature", 22, [-40, 85], "°C");
  const percent = damp ? world(b, "humidity", "Humidity", 45, [0, 100], "%") : undefined;
  const hectopascals = world(b, "pressure", "Air pressure", 1013.25, [300, 1100], "hPa");
  // Its settings: how it measures dampness, then the rest, then how often.
  const memory = chip.remember({air: {settings: [0, 0, 0], busyTo: -1, ...SKIPPED}});
  const times = (code: number) => code ? 2 ** (Math.min(5, code) - 1) : 0;
  const measure = () => {
    const {air} = memory;
    const [forDamp, rest] = air.settings;
    const warm = readFor(celsius(), 0xfffff, raw => warmBy(raw).celsius);
    const {fine} = warmBy(warm);
    air.warm = rest >> 5 ? warm : SKIPPED.warm;
    air.pressed = rest >> 2 & 7 ? readFor(hectopascals() * 100, 0xfffff, raw => pascalsBy(raw, fine)) : SKIPPED.pressed;
    air.damp = percent && forDamp & 7 ? readFor(percent(), 0xffff, raw => percentBy(raw, fine)) : SKIPPED.damp;
    air.busyTo = b.circuit.time + (1.25 + 2.3 * (times(rest >> 5) + times(rest >> 2 & 7) + times(forDamp & 7))) * 1e-3;
  };
  return {
    says: () => [degrees(celsius()), ...(percent ? [`${Math.round(percent())} %`] : [])].join(", ") + ` and ${Math.round(hectopascals())} hPa`,
    registers: {
      // All the time, or only when it's told to: then it holds what it was.
      begins(at) {
        if (at >= 0xf7 && (memory.air.settings[1] & 3) === 3) measure();
      },
      read(at) {
        const {air} = memory;
        for (const [from, bytes] of Object.entries(CALIBRATION)) {
          const byte = bytes[at - Number(from)];
          if (byte !== undefined) return byte;
        }
        const data = [air.pressed >> 12, air.pressed >> 4, air.pressed << 4, air.warm >> 12, air.warm >> 4, air.warm << 4, ...(damp ? [air.damp >> 8, air.damp] : [])];
        if (at >= 0xf7) return data[at - 0xf7] ?? 0;
        switch (at) {
          case 0xd0: return damp ? 0x60 : 0x58;
          case 0xf2: return air.settings[0];
          case 0xf3: return b.circuit.time < air.busyTo ? 8 : 0;
          case 0xf4: return air.settings[1];
          case 0xf5: return air.settings[2];
          default: return 0;
        }
      },
      pairs: true,
      write(at, value) {
        const {air} = memory;
        if (at === 0xe0 && value === 0xb6) Object.assign(air, {settings: [0, 0, 0], busyTo: -1, ...SKIPPED});
        if (at === 0xf2 && damp) air.settings[0] = value;
        if (at === 0xf5) air.settings[2] = value;
        if (at !== 0xf4) return;
        air.settings[1] = value;
        if (value & 3) measure();
        // Told to measure once, it goes back to sleep after.
        if ((value & 3) !== 3) air.settings[1] &= ~3;
      },
    },
  };
}

export const bme280: ModuleWork = (chip, pin) => {
  const own = 0x76;
  const {registers, says} = weather(chip, true);
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [onTwoWires(chip, "air at", address => address === own, registers)]);
  return () => busTrouble(bus, own) ?? (bus.heard ? `tells the program ${says()}` : undefined);
};

// It's on two wires, or on SPI from the first time its CSB pin goes low. On two wires its SDO pin says which
// of two addresses is its own.
export const bmp280: ModuleWork = (chip, pin) => {
  const {registers, says} = weather(chip, false);
  const memory = chip.remember({way: {spi: false, at: -1, reads: false}});
  const other = chip.input(pin("SDO"));
  const own = () => other.high ? 0x77 : 0x76;
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [onTwoWires(chip, "air at", address => !memory.way.spi && address === own(), registers)]);
  // Here a register's number has only seven bits: the eighth says whether it's read.
  spi(chip, {clock: pin("SCL"), into: pin("SDA"), select: pin("CSB"), out: pin("SDO")}, {
    begins() {
      Object.assign(memory.way, {spi: true, at: -1});
    },
    takes(byte) {
      const {way} = memory;
      if (way.at < 0) {
        way.at = byte | 0x80;
        way.reads = byte > 0x7f;
        if (way.reads) registers.begins?.(way.at);
      } else if (!way.reads) {
        registers.write?.(way.at, byte);
        way.at = -1;
      }
      return way.reads ? registers.read(way.at++) : 0;
    },
  });
  return () => (memory.way.spi ? undefined : busTrouble(bus, own())) ?? (bus.heard || memory.way.spi ? `tells the program ${says()}` : undefined);
};

// --- MPU6050: how it's tilted and how fast it turns ---

// How fast a tilt set by its slider is gone to, in degrees a second: what its gyroscope then reads.
const TURNS = 180;
// The registers it has something of its own in.
const MPU = {power: 0x6b, who: 0x75, from: 0x3b, to: 0x48, gyroscope: 0x1b, accelerometer: 0x1c, divider: 0x19, filter: 0x1a, pin: 0x37, wants: 0x38, ready: 0x3a};
const ASLEEP = 0x40, READY = 1;

export const mpu6050: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  const other = chip.input(pin("AD0"));
  const own = () => other.high ? 0x69 : 0x68;
  // Each way it can be turned: where from, where to and since when it goes there.
  const turning = ([["roll", "Tilted sideways"], ["pitch", "Tilted forward"], ["yaw", "Turned round"]] as const).map(([id, label]) => {
    const start = {from: 0, to: 0, since: circuit.time};
    const way = {
      ...start,
      angle: (time: number) => way.from + Math.sign(way.to - way.from) * Math.min(Math.abs(way.to - way.from), Math.max(0, time - way.since) * TURNS),
      // How fast it turns now, in degrees a second.
      rate: (time: number) => Math.abs(way.to - way.from) > Math.max(0, time - way.since) * TURNS ? Math.sign(way.to - way.from) * TURNS : 0,
    };
    way.from = way.to = b.control({id, kind: "slider", label, value: 0, min: -180, max: 180, unit: "°"}, value => {
      const {time} = circuit;
      Object.assign(way, {from: way.angle(time), since: time, to: value});
    });
    return way;
  });
  const memory = chip.remember({motion: {registers: {[MPU.power]: ASLEEP} as Record<number, number>, held: [] as number[], ready: 0}});
  const register = (at: number) => memory.motion.registers[at] ?? 0;
  const asleep = () => (register(MPU.power) & ASLEEP) > 0;
  const int = chip.output(pin("INT"));

  // What it measures now: gravity along each of its three sides, how warm it is, and how fast it turns about each.
  const measure = () => {
    const {time} = circuit;
    const [roll, pitch] = turning.map(way => way.angle(time) * Math.PI / 180);
    const [rolls, pitches, yaws] = turning.map(way => way.rate(time));
    const g = [-Math.sin(pitch), Math.cos(pitch) * Math.sin(roll), Math.cos(pitch) * Math.cos(roll)];
    const about = [
      rolls - yaws * Math.sin(pitch), pitches * Math.cos(roll) + yaws * Math.cos(pitch) * Math.sin(roll), yaws * Math.cos(pitch) * Math.cos(roll) - pitches * Math.sin(roll),
    ];
    const perG = 16384 >> (register(MPU.accelerometer) >> 3 & 3), perDegree = 131 / 2 ** (register(MPU.gyroscope) >> 3 & 3);
    const warm = (24 - 36.53) * 340;
    memory.motion.held = [...g.map(value => value * perG), warm, ...about.map(value => value * perDegree)]
      .flatMap(value => {
        const whole = kept(value, -32768, 32767);
        return [highOf(whole), lowOf(whole)];
      });
  };
  // It measures so many times a second, and says so on its INT pin if it's told to.
  let count = 0;
  const every = () => (1 + register(MPU.divider)) * ((register(MPU.filter) & 7) % 7 ? 1e-3 : 0.125e-3);
  const runs = () => {
    const mine = ++count;
    const again = () => {
      if (mine !== count || !chip.powered || asleep()) return;
      memory.motion.ready |= READY;
      if (!(register(MPU.wants) & READY)) return;
      // High for it, or low if it's set that way round: for a moment, or until it's read.
      const active = !(register(MPU.pin) & 0x80);
      int.drive(active);
      if (!(register(MPU.pin) & 0x20)) circuit.after(50e-6, () => int.drive(!active));
      circuit.after(every(), again);
    };
    int.drive((register(MPU.pin) & 0x80) > 0);
    if (register(MPU.wants) & READY) circuit.after(every(), again);
  };
  chip.starts(runs);
  if (chip.powered) runs();

  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [onTwoWires(chip, "motion at", address => address === own(), {
    begins(at) {
      if (at >= MPU.from && at <= MPU.to && !asleep()) measure();
    },
    read(at) {
      const {motion} = memory;
      if (at === MPU.who) return 0x68;
      if (at >= MPU.from && at <= MPU.to) return motion.held[at - MPU.from] ?? 0;
      if (at !== MPU.ready) return register(at);
      // Reading that it has measured again takes that back.
      const ready = asleep() ? 0 : READY;
      motion.ready = 0;
      if (register(MPU.pin) & 0x20) int.drive((register(MPU.pin) & 0x80) > 0);
      return ready;
    },
    write(at, value) {
      const {motion} = memory;
      // Started over, all of it is as it was as its supply came on.
      if (at === MPU.power && value & 0x80) Object.assign(motion, {registers: {[MPU.power]: ASLEEP}, held: [], ready: 0});
      else if (at !== MPU.who) motion.registers[at] = value;
      runs();
    },
  })]);
  return () => {
    const trouble = busTrouble(bus, own());
    if (trouble) return trouble;
    if (!bus.heard) return undefined;
    if (asleep()) return "asleep: the program hasn't woken it";
    const [roll, pitch] = turning.map(way => Math.round(way.angle(circuit.time)) + 0);
    return roll || pitch ? `tilted ${[...(roll ? [`${roll}° sideways`] : []), ...(pitch ? [`${pitch}° forward`] : [])].join(" and ")}` : "level";
  };
};

// --- ADS1115: volts, as 16 bits ---

// The most it reads by its setting, in V, and how many times a second it measures.
const FULL = [6.144, 4.096, 2.048, 1.024, 0.512, 0.256, 0.256, 0.256];
const RATES = [8, 16, 32, 64, 128, 250, 475, 860];
// Which two of its pins it measures between by its setting: one of them, or its ground.
const BETWEEN: [number, number?][] = [[0, 1], [0, 3], [1, 3], [2, 3], [0], [1], [2], [3]];

export const ads1115: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  const inputs = ["A0", "A1", "A2", "A3"].map(name => b.pin(pin(name)));
  // Its address goes by what its ADDR pin is on: ground, the supply, or one of the bus's own lines.
  const addr = chip.input(pin("ADDR"));
  const on = (name: string) => b.pin(pin("ADDR")).node === b.pin(pin(name)).node;
  const own = () => on("SDA") ? 0x4a : on("SCL") ? 0x4b : addr.high ? 0x49 : 0x48;
  // What it measured last, its settings, and the least and most it warns at.
  const memory = chip.remember({volts: {registers: [0, 0x8583, 0x8000, 0x7fff], at: 0, first: false, high: -1, low: false, busy: false}});
  const settings = () => memory.volts.registers[1];
  const signed = (value: number) => value << 16 >> 16;
  const alert = chip.output(pin("ALRT"), {opens: true, ohms: 60, amps: 0.01});

  const says = (active: boolean) => {
    // Turned off, it lets go of the pin. It's low to warn, unless it's set the other way round.
    alert.drive((settings() & 3) === 3 || !active !== (settings() & 8) > 0);
  };
  const compare = () => {
    const {registers: [value, , least, most]} = memory.volts;
    // Set so, the two say nothing of the volts: the pin tells each time it has measured.
    if (!(least & 0x8000) && most & 0x8000) {
      says(true);
      circuit.after(8e-6, () => says(false));
    } else if (signed(value) > signed(most)) says(true);
    else if (signed(value) < signed(least)) says(false);
  };
  let count = 0;
  const measures = () => {
    const mine = ++count;
    memory.volts.busy = true;
    circuit.after(1 / RATES[settings() >> 5 & 7], () => {
      if (mine !== count || !chip.powered) return;
      const [plus, minus] = BETWEEN[settings() >> 12 & 7];
      const volts = chip.voltsOn(inputs[plus]) - (minus === undefined ? 0 : chip.voltsOn(inputs[minus]));
      memory.volts.registers[0] = kept(volts * 32768 / FULL[settings() >> 9 & 7], -32768, 32767) & 0xffff;
      memory.volts.busy = false;
      if ((settings() & 3) !== 3) compare();
      // Once, or again and again.
      if (!(settings() & 0x100)) measures();
    });
  };
  if (chip.powered && !(settings() & 0x100)) measures();

  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [{
    answers: address => address === own(),
    begins(read) {
      Object.assign(memory.volts, {first: !read, high: -1, low: false});
    },
    takes(byte) {
      const {volts} = memory;
      if (volts.first) {
        volts.at = byte & 3;
        volts.first = false;
      } else if (volts.high < 0) volts.high = byte;
      else {
        const value = volts.high << 8 | byte;
        volts.high = -1;
        if (volts.at) volts.registers[volts.at] = volts.at === 1 ? value & 0x7fff : value;
        if (volts.at === 1 && (value & 0x8000 || !(value & 0x100))) measures();
      }
    },
    gives() {
      const {volts} = memory;
      volts.low = !volts.low;
      const value = volts.registers[volts.at] | (volts.at === 1 && !volts.busy ? 0x8000 : 0);
      return volts.low ? highOf(value) : lowOf(value);
    },
  }]);
  return () => {
    const trouble = busTrouble(bus, own());
    if (trouble || !bus.heard) return trouble;
    const [plus, minus] = BETWEEN[settings() >> 12 & 7];
    return `the program read ${signed(memory.volts.registers[0])} on A${plus}${minus === undefined ? "" : ` against A${minus}`}, of 32767 for ${quantity(FULL[settings() >> 9 & 7], "V")}`;
  };
};
