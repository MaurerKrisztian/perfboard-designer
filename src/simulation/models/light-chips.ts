import {HIGH, LOW} from "../../emulator";
import {Pull} from "../engine/devices";
import {LogicChip} from "./logic";
import {MODULE_CHIP, type ModuleWork} from "./module-work";
import type {PartBuilder, PartModel} from "./part-builder";
import type {RunningProgram} from "./programs";

// Lights with a chip of their own that a program sends to: an LED that keeps its colour, and a driver
// that goes round the digits of a display by itself.

// --- WS2812: an LED of three colours with a chip in it, which passes on what isn't for it ---

const PIXEL = {dout: 1, vdd: 2, gnd: 3, din: 4, least: 3.5, most: 5.3, amps: 0.012};
const LAMPS = [["R", "#ff3b30"], ["G", "#3dff6e"], ["B", "#4d8dff"]] as const;
const COLORS: [string, number[]][] = [["Off", [0, 0, 0]], ["Red", [255, 0, 0]], ["Green", [0, 255, 0]], ["Blue", [0, 0, 255]], ["White", [255, 255, 255]]];
// Its wire is high for a long or a short while for each bit, and low for long once all have theirs: then
// they show it. In s.
const LONG = 0.45e-6, SHOWS = 200e-6;
// What it passes on it makes afresh: so much later, and each bit as long as it should be.
const PASSES = {later: 150e-9, zero: 0.3e-6, one: 0.7e-6};
const BITS = 24;

export const pixel: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const {circuit} = b;
    const vdd = b.pin(PIXEL.vdd), gnd = b.pin(PIXEL.gnd);
    const chip = new LogicChip(b, vdd, gnd, {...MODULE_CHIP, ...PIXEL, rises: 0.4, falls: 0.3}, {idleAmps: 0.7e-3});
    // Its chip gives each colour the same current whatever the supply, for a share of the time: as if it
    // gave it that share of it all the time.
    const lamps = LAMPS.map(([id, color]) => {
      const lamp = b.device(new Pull(vdd, gnd, 30, PIXEL.amps, 0, false));
      b.light(id, color, volts => Math.max(0, lamp.current(0, volts)), PIXEL.amps);
      return {lamp, level: 0};
    });
    // `count`: how many bits of its own it has had. `sent`: a program has lit it.
    const memory = chip.remember({pixel: {shown: [0, 0, 0], value: 0, count: 0, sent: false}});
    const show = () => lamps.forEach((item, i) => {
      const {lamp} = item;
      const level = chip.powered ? memory.pixel.shown[i] / 255 : 0;
      // Told the same again, as most are most of the time, there's nothing to work out.
      if (level === item.level) return;
      item.level = level;
      if (level) lamp.set({limit: PIXEL.amps * level});
      lamp.turn(level > 0);
    });
    chip.shows(show);
    show();
    const next = chip.output(PIXEL.dout, {ohms: 60, amps: 0.02, delay: PASSES.later});
    let rose = -1, fell = -1, waits = false;
    // Nothing for a while: what it was told is shown, and the next bits are its own again.
    const settle = () => {
      const {pixel} = memory;
      const since = circuit.time - Math.max(rose, fell);
      if (since < SHOWS * 0.99) return circuit.after(SHOWS - since, settle);
      waits = false;
      if (pixel.count === BITS) {
        Object.assign(pixel, {shown: [pixel.value >> 8 & 255, pixel.value >> 16 & 255, pixel.value & 255], sent: true});
        show();
      }
      pixel.count = pixel.value = 0;
    };
    chip.input(PIXEL.din, high => {
      const {pixel} = memory;
      const {time} = circuit;
      if (high) {
        rose = time;
        if (pixel.count === BITS) next.drive(true);
        return;
      }
      fell = time;
      if (!waits) circuit.after(SHOWS, settle);
      waits = true;
      const one = time - rose > LONG;
      if (pixel.count < BITS) {
        pixel.value = pixel.value << 1 | (one ? 1 : 0);
        pixel.count++;
        return;
      }
      const left = rose + (one ? PASSES.one : PASSES.zero) - time;
      if (left > 0) circuit.after(left, () => next.drive(false));
      else next.drive(false);
    });
    next.drive(false);
    // Without a program a colour can be tried by hand.
    const wired = b.used(PIXEL.din);
    const first = b.control({id: "color", kind: "switch", label: "Shows (a program's to set)", value: 0, positions: COLORS.map(([name]) => name), ...(wired ? {fine: true} : {})}, value => {
      memory.pixel.shown = [...COLORS[value][1]];
      show();
    });
    if (first) chip.starts(() => { memory.pixel.shown = [...COLORS[first][1]]; });
    b.status(() => {
      const {pixel: {shown, sent}} = memory;
      if (!chip.powered) return "no supply";
      if (!shown.some(Boolean)) return sent ? "dark: the program sent it 0, 0, 0" : "dark: needs a program to light it";
      return COLORS.find(([, color]) => color.every((level, i) => level === shown[i]))?.[0].toLowerCase() ?? `red ${shown[0]}, green ${shown[1]}, blue ${shown[2]}`;
    });
  },
  power: () => ({takes: [{plus: PIXEL.vdd, minus: PIXEL.gnd, volts: 5, least: PIXEL.least, most: PIXEL.most}]}),
};

/** One soldered on a board, on a pin of its chip that needn't be brought out: it's told its colour by what the
 *  program does with that pin, whatever else is there. Out for as long as `power`'s pin is low. */
export function boardPixel(b: PartBuilder, program: RunningProgram, {pin, power}: {pin: string; power?: string}, powered: () => boolean) {
  const {circuit} = b;
  const shown = b.remember({pixel: [0, 0, 0]});
  let on = true;
  LAMPS.forEach(([id, color], i) => b.light(`color-${id}`, color, () => on && powered() ? shown.pixel[i] / 255 * PIXEL.amps : 0, PIXEL.amps));
  if (power) program.show(power, drive => {
    on = drive !== LOW;
    if (!on) shown.pixel = [0, 0, 0];
  });
  let rose = -1, fell = -1, value = 0, count = 0, high = false;
  const settle = () => {
    if (high || circuit.time - fell < SHOWS * 0.99) return;
    if (count >= BITS && on && powered()) shown.pixel = [value >> 8 & 255, value >> 16 & 255, value & 255];
    count = value = 0;
  };
  program.show(pin, (drive, time) => {
    if ((drive === HIGH) === high) return;
    high = !high;
    if (high) {
      rose = time;
      return;
    }
    fell = time;
    // The bits after its own are for others.
    if (count++ < BITS) value = value << 1 | (time - rose > LONG ? 1 : 0);
    if (count === BITS || count === 1) circuit.at(time + SHOWS, settle);
  });
}

// --- MAX7219: eight digits of eight lights, each in its turn ---

const SEGMENTS = ["SEGG", "SEGF", "SEGE", "SEGD", "SEGC", "SEGB", "SEGA", "SEGDP"];
const DIGITS = 8;
// Its registers: the digits' own are 1 to 8.
const MAX = {decode: 9, intensity: 10, scan: 11, on: 12, test: 15};
// What each number lights when it's told to make digits of them itself: 0 to 9, -, E, H, L, P and nothing.
const DECODED = [0x7e, 0x30, 0x6d, 0x79, 0x33, 0x5b, 0x5f, 0x70, 0x7f, 0x7b, 0x01, 0x4f, 0x37, 0x0e, 0x67, 0x00];
// A real one goes on to the next digit 6400 times a second. Here it does so more slowly, in s for each: it
// looks the same, and there's far less to work out.
const TURN = 1.25e-3;
// The pin that sets its current: how high that pin sits, and what each light gets for what comes in there.
const ISET = {volts: 0.65, ohms: 100, gain: 100, least: 3e-3, most: 0.1};
const LEAST_AMPS = 1e-4;

export const max7219: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  // What it's told in: 16 bits, of which the last count as LOAD goes high.
  const memory = chip.remember({driver: {shift: 0, registers: {[MAX.scan]: 0} as Record<number, number>, told: false}});
  const register = (at: number) => memory.driver.registers[at] ?? 0;
  const iset = b.pin(pin("ISET"));
  b.source(iset, b.pin(pin("GND")), ISET.volts, ISET.ohms);
  const segmentAmps = () => {
    const comes = Math.max(0, (chip.voltsOn(iset) - ISET.volts) / ISET.ohms);
    return comes < 1e-6 ? 0 : Math.min(ISET.most, ISET.least + ISET.gain * comes);
  };
  // What each light gets now, in A.
  let amps = LEAST_AMPS;
  // All of them go at once: `delay` 0. A digit's own way down is a little worse than a real one's: any
  // better, and it would be taken for a supply (engine/quick.ts).
  const segments = SEGMENTS.map(name => chip.output(pin(name), {delay: 0, amps: 0.05, strength: () => ({ohms: Math.max(40, 0.4 / amps), limit: amps})}));
  const digits = Array.from({length: DIGITS}, (_, i) => chip.output(pin(`DIG${i}`), {delay: 0, amps: 0.35, strength: () => ({ohms: 6, limit: 0.7})}));
  const passes = chip.output(pin("DOUT"), {ohms: 60, amps: 0.02});

  // What a digit lights now.
  const lit = (digit: number) => {
    if (register(MAX.test) & 1) return 0xff;
    const value = register(digit + 1);
    return register(MAX.decode) >> digit & 1 ? DECODED[value & 15] | value & 0x80 : value;
  };
  const shines = () => chip.powered && ((register(MAX.on) | register(MAX.test)) & 1) === 1;
  let turn = 0, count = 0, dark = true;
  const show = (digit: number, on: boolean) => {
    const lights = on ? lit(digit) : 0;
    segments.forEach((output, i) => output.drive((lights >> i & 1) === 1));
    digits.forEach((output, i) => output.drive(!(on && i === digit)));
  };
  const go = (mine: number) => {
    if (mine !== count) return;
    if (!shines()) {
      if (!dark) show(0, false);
      dark = true;
      return;
    }
    dark = false;
    const next = Math.max(LEAST_AMPS, segmentAmps());
    // A little more or less with its supply can't be seen, and each change is a new circuit to work out.
    if (Math.abs(next - amps) > 0.03 * amps) {
      amps = next;
      for (const output of segments) output.altered();
    }
    const most = register(MAX.test) & 1 ? DIGITS - 1 : register(MAX.scan) & 7;
    turn = turn >= most ? 0 : turn + 1;
    // Each is lit for a part of its turn: so bright it is.
    const share = register(MAX.test) & 1 ? 31 / 32 : (2 * (register(MAX.intensity) & 15) + 1) / 32;
    show(turn, true);
    circuit.after(TURN * share, () => { if (mine === count) show(turn, false); });
    circuit.after(TURN, () => go(mine));
  };
  const again = () => go(++count);
  chip.starts(again);
  if (chip.powered) again();
  else show(0, false);

  const into = chip.input(pin("DIN"));
  chip.input(pin("CLK"), high => {
    const {driver} = memory;
    if (high) driver.shift = (driver.shift << 1 | (into.high ? 1 : 0)) & 0xffff;
    else passes.drive((driver.shift & 0x8000) > 0);
  });
  chip.input(pin("LOAD"), high => {
    if (!high) return;
    const {driver} = memory;
    driver.registers[driver.shift >> 8 & 15] = driver.shift & 255;
    driver.told = true;
    if (shines() === dark) again();
  });
  return () => {
    if (!memory.driver.told) return undefined;
    if (!shines()) return "dark: the program hasn't switched it on";
    if (!segmentAmps()) return "dark: it needs a resistor from ISET up to V+ to set its current";
    const shown = register(MAX.test) & 1 ? DIGITS : (register(MAX.scan) & 7) + 1;
    return `goes round ${shown} digit${shown > 1 ? "s" : ""}, at ${(register(MAX.intensity) & 15) + 1} of 16 bright, ${Math.round(segmentAmps() * 1000)} mA a light`;
  };
};
