import {icDefinitionByName} from "../../parts/ic-definitions";
import type {Circuit, Terminal} from "../engine/circuit";
import {Diode, Driver, Regulator} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {junction} from "./diodes";
import {joinedPins, mainOf, type PartBuilder, type PartModel, type PowerRole} from "./part-builder";
import {USB} from "./sources";
import {voltsOf} from "./values";

// Dev boards, and the microcontroller chips one's own board is built round. The program in one isn't
// run. Instead each of its pins that's wired to anything is set by hand to what a program would set
// it to: read it, hold it high or low, blink it, dim with it, turn a servo with it. It then does that
// with the strength and the voltage the real one has, and the status says what its inputs read. So
// what's round a board can be tried before there's a program: whether an LED's resistor is right,
// whether a button reads high, whether a 5 V sensor is too much for a 3.3 V board.
//
// All of them work the same way (addPin()); what tells them apart is in the tables: how strong a
// chip's pins are, where a board's supply comes in and what it makes of it, and what each pin can do.

// What a chip's pins are like, from its data sheet.
interface Chip {
  // What an output has inside, the most it gives when it's shorted, and at which supply.
  ohms: number;
  limit: number;
  volts: number;
  // The most a pin should give for long, and all of them together.
  amps: number;
  together?: number;
  // The resistance of its pull-ups.
  pullUp: number;
  // An input is surely low below the first of these shares of the supply, and surely high above the other.
  low: number;
  high: number;
  // What an analog input reads at the top of its reach.
  counts: number;
}

const AVR: Chip = {ohms: 25, limit: 0.09, volts: 5, amps: 0.02, together: 0.2, pullUp: 35e3, low: 0.3, high: 0.6, counts: 1023};
const SAMD21: Chip = {ohms: 55, limit: 0.035, volts: 3.3, amps: 0.007, pullUp: 40e3, low: 0.3, high: 0.55, counts: 1023};
const STM32: Chip = {ohms: 30, limit: 0.07, volts: 3.3, amps: 0.02, together: 0.15, pullUp: 40e3, low: 0.35, high: 0.65, counts: 4095};
const ESP8266: Chip = {ohms: 35, limit: 0.05, volts: 3.3, amps: 0.012, pullUp: 45e3, low: 0.25, high: 0.75, counts: 1023};
const ESP32: Chip = {ohms: 30, limit: 0.07, volts: 3.3, amps: 0.02, pullUp: 45e3, low: 0.25, high: 0.75, counts: 4095};
const RP2040: Chip = {ohms: 45, limit: 0.05, volts: 3.3, amps: 0.012, together: 0.05, pullUp: 55e3, low: 0.25, high: 0.6, counts: 4095};
// A pin left at its standard drive, which gives some 2 mA before it gives way much.
const NRF52: Chip = {ohms: 200, limit: 0.015, volts: 3.3, amps: 0.005, together: 0.015, pullUp: 13e3, low: 0.3, high: 0.7, counts: 1023};
const IMXRT: Chip = {ohms: 40, limit: 0.05, volts: 3.3, amps: 0.01, pullUp: 22e3, low: 0.3, high: 0.7, counts: 1023};

// A way its supply gets on from one of a board's pins to another: a regulator, or with no `volts` a diode.
interface Way {
  from: string;
  to: string;
  volts?: number;
  // How much more its input needs.
  dropout?: number;
  amps?: number;
  // The heat it takes. None for one that switches, which hardly gets warm.
  watts?: number;
  // What its input is usually given, and takes.
  usual?: number;
  most?: number;
}

interface Board {
  chip: Chip;
  // The pin its chip runs from, which its outputs reach up to, and the voltages it works with.
  rail: string;
  volts: number;
  least: number;
  most: number;
  // What it takes itself, in A.
  idle: number;
  // Another supply pin that has to be joined to it.
  second?: string;
  ways?: Way[];
  // The pin its USB cable's 5 V comes in at, and what plugs in there if it isn't one.
  usb?: string;
  plug?: string;
  // Pins that stop it while they're low. It holds them up itself, but for those in `unheld`.
  resets?: string;
  unheld?: string;
  // Pins by what they do: read a voltage, only listen, take 5 V though it runs from 3.3, go on and off
  // fast at so many Hz ("*": all of them), have a resistor to its supply, to ground or a divider on the
  // board.
  analog?: string;
  only?: string;
  tolerant?: string;
  pwm?: [number, string][];
  up?: string;
  down?: string;
  divided?: string;
  // Pins a crystal may be on, which then floats as far as can be told here.
  crystal?: string;
  // Its own LED: one between its pin and ground, or, a `low` one, its supply. And the one that says it's on.
  led?: {pin: string; color: string; low?: boolean};
  power?: string;
  // What an Arduino program calls a pin.
  also?: (name: string) => string | undefined;
  // Something to know when one of these pins is wired.
  notes?: [string, string][];
}

const RED = "#ff3b30", ORANGE = "#ff8a1f", GREEN = "#3dff6e", BLUE = "#4d8dff";

const GROUNDS = "GND AGND G";
// Pins that aren't a program's to set.
const NOT_WORKED = /^(A?GND|G|A?VCC|VDD|VIN|RAW|VU|VUSB|VBUS|VSYS|VBAT|5V|3V3|3\.3V|A?REF|IOREF|ADC_VREF|RST|RESET|RUN|EN|3V3_EN|NC|RSV|-|)$/;

// "D3 A0-2": D3, A0, A1, A2.
function list(text = ""): Set<string> {
  return new Set(text.split(" ").flatMap(word => {
    const [, letters, from, to] = /^(\D+)(\d+)-(\d+)$/.exec(word) ?? [];
    return letters ? Array.from({length: Number(to) - Number(from) + 1}, (_, i) => `${letters}${Number(from) + i}`) : [word];
  }).filter(Boolean));
}

// What each pin is called on its board: "PB5/SCK" is PB5, and "~9" D9. One that isn't marked (a file
// from before all of a chip's pins had names) is what the catalog calls it.
type Names = Map<number, string>;
function namesOf({name, pins}: SimPart): Names {
  const def = icDefinitionByName(name);
  const known = def && def.heightPin * 2 === pins.length ? def.pinDescription : {};
  return new Map(pins.map(({pin, mark, label}) =>
    [pin, (mark || label || known[pin] || "").trim().toUpperCase().split("/")[0].replace(/^~/, "").replace(/^(\d+)$/, "D$1")]));
}

// The numbers of the pins of one or several names.
function numbersOf(names: Names, wanted: string): number[] {
  const all = list(wanted);
  return [...names].filter(([, name]) => all.has(name)).map(([number]) => number);
}

// --- The boards ---

const all = (hertz: number): [number, string][] => [[hertz, "*"]];

// An AVR runs at 16 MHz from 3.8 V up.
const FIVE = {volts: 5, least: 3.8, most: 5.5};
const THREE = {volts: 3.3, least: 3, most: 3.6};

const from5V = (amps: number): Way => ({from: "5V", to: "3V3", volts: 3.3, dropout: 0.25, amps, watts: 0.5, usual: 5, most: 6});
const UNO_PWM: [number, string][] = [[490, "D3 D9-11"], [980, "D5-6"]];

const nano: Board = {
  ...FIVE, chip: AVR, rail: "5V", idle: 0.02, usb: "5V", resets: "RST RESET",
  ways: [{from: "VIN", to: "5V", volts: 5, dropout: 1.1, amps: 0.8, watts: 1, usual: 9, most: 20}, {from: "5V", to: "3V3", volts: 3.3, dropout: 0.2, amps: 0.05}],
  analog: "A0-7", only: "A6-7", pwm: UNO_PWM, led: {pin: "D13", color: ORANGE}, power: GREEN,
};

const micro: Board = {...nano, idle: 0.03, only: "", pwm: [[490, "D5-6 D9-10 D13"], [980, "D3 D11"]]};

// Its USB comes in before its regulator, which passes it on a little lower.
const proMicro: Board = {
  ...FIVE, chip: AVR, rail: "VCC", idle: 0.03, usb: "RAW", resets: "RST", power: RED,
  ways: [{from: "RAW", to: "VCC", volts: 5, dropout: 0.2, amps: 0.5, watts: 0.8, usual: 9, most: 12}],
  analog: "A0-3", pwm: [[490, "D5-6 D9-10"], [980, "D3"]],
};

// Made in two kinds: 5 V at 16 MHz and 3.3 V at 8 MHz. It has no USB of its own.
const proMini = (part: SimPart): Board => {
  const low = (voltsOf(part.value) ?? 5) < 4;
  const volts = low ? 3.3 : 5;
  return {
    ...FIVE, volts, least: low ? 2.7 : FIVE.least, chip: AVR, rail: "VCC", idle: low ? 0.008 : 0.02, usb: "VCC", plug: "USB serial adapter", resets: "RST",
    ways: [{from: "RAW", to: "VCC", volts, dropout: 0.2, amps: 0.15, watts: 0.4, usual: low ? 5 : 9, most: 12}],
    analog: "A0-7", only: "A6-7", pwm: UNO_PWM, led: {pin: "D13", color: GREEN}, power: RED,
  };
};

const nano33: Board = {
  ...THREE, chip: SAMD21, rail: "3V3", idle: 0.02, usb: "VIN", resets: "RST",
  ways: [{from: "VIN", to: "3V3", volts: 3.3, dropout: 1.2, amps: 1, usual: 9, most: 21}],
  analog: "A0-7", pwm: [[732, "D2-3 D5-6 D9-12 A2-3 A5"]], led: {pin: "D13", color: ORANGE}, power: GREEN,
  notes: [["VUSB", "gives nothing at its VUSB pin until the jumper under it is soldered"]],
};

// The pins marked FT in its data sheet take 5 V.
const bluePill: Board = {
  ...THREE, chip: STM32, rail: "3V3", idle: 0.035, usb: "5V", resets: "RST", ways: [from5V(0.3)],
  analog: "A0-7 B0-1", tolerant: "A8-15 B2-4 B6-15", pwm: [[1000, "A0-3 A6-11 B0-1 B6-9"]], led: {pin: "C13", color: GREEN, low: true}, power: RED,
};
const blackPill: Board = {
  ...bluePill, ways: [from5V(0.5)], tolerant: "A1-15 B0-4 B6-15 C13-15", pwm: [[1000, "A0-3 A5-11 A15 B0-1 B3-10"]], led: {pin: "C13", color: BLUE, low: true},
};

const teensy: Board = {
  ...THREE, chip: IMXRT, rail: "3V3", idle: 0.1, usb: "VIN",
  ways: [{from: "VIN", to: "3V3", volts: 3.3, dropout: 0.3, amps: 0.25, watts: 0.6, usual: 5, most: 5.5}],
  analog: "D14-23", pwm: [[1000, "D0-15 D18-19 D22-23"]], led: {pin: "D13", color: ORANGE},
};

const xiao: Board = {
  ...THREE, chip: SAMD21, rail: "3V3", idle: 0.02, usb: "5V", ways: [from5V(0.2)], analog: "D0-3", pwm: [[732, "D1-10"]], power: GREEN,
};

// GPIO0 and GPIO2 (D3 and D4) are held up on the board and GPIO15 (D8) down, or it wouldn't start. A0
// has a divider, so that 3.3 V is as much as it reads.
const FLASH = "SD0-3 CMD CLK";
const flashNote: [string, string] = [FLASH, "keeps its own memory on its pins SD0 to SD3, CMD and CLK: leave them free"];
const esp8266: Board = {
  ...THREE, chip: ESP8266, rail: "3V3", idle: 0.075, resets: "RST EN", analog: "A0", only: "A0", divided: "A0", pwm: all(1000), up: "D3-4", down: "D8",
  led: {pin: "D4", color: BLUE, low: true}, notes: [flashNote],
};
const AMS1117: Way = {from: "VIN", to: "3V3", volts: 3.3, dropout: 1.1, amps: 0.8, watts: 1, usual: 5, most: 12};
const nodeMcu: Board = {...esp8266, usb: "VIN", ways: [AMS1117]};
const loLin: Board = {...esp8266, usb: "VU", ways: [{from: "VU", to: "VIN", usual: 5, most: 6}, AMS1117]};
const d1Mini: Board = {...esp8266, usb: "5V", ways: [from5V(0.5)]};
// The bare module: no regulator, no USB, and nothing that holds its EN pin up.
const esp01: Board = {
  ...esp8266, unheld: "EN", analog: "", only: "", up: "IO0 IO2", down: "", led: {pin: "IO2", color: BLUE, low: true}, notes: undefined,
};

const esp32: Board = {
  ...THREE, chip: ESP32, rail: "3V3", idle: 0.08, usb: "VIN", resets: "EN RST", ways: [AMS1117], power: RED,
  analog: "VP VN D32-35 IO32-35", only: "VP VN D34-35 IO34-35", pwm: all(1000), notes: [flashNote],
};
const esp32V1: Board = {...esp32, led: {pin: "D2", color: BLUE}};
const esp32C: Board = {...esp32, usb: "5V", ways: [{...AMS1117, from: "5V", most: 6}]};
const esp32S3: Board = {...esp32C, analog: "IO1-10", only: "", notes: undefined};
const esp32C3: Board = {...esp32S3, analog: "IO0-4"};

const pico: Board = {
  ...THREE, least: 2, chip: RP2040, rail: "3V3", idle: 0.025, usb: "VBUS", resets: "RUN 3V3_EN",
  ways: [{from: "VBUS", to: "VSYS", usual: 5, most: 5.5}, {from: "VSYS", to: "3V3", volts: 3.3, dropout: 0.05, amps: 0.3, usual: 5, most: 5.5}],
  // Its LED is on GP25, which isn't one of its pins.
  analog: "GP26-28", pwm: all(1000), led: {pin: "GP25", color: GREEN},
};

// Adafruit's Feathers all run from USB or a LiPo cell, whichever is there, through one 3.3 V regulator, which
// their EN pin turns off. A cell on VBAT gets to it by a transistor that hardly drops anything, USB by a diode.
const feather: Board = {
  ...THREE, chip: SAMD21, rail: "3V3", idle: 0.015, usb: "VBUS", resets: "RST EN",
  ways: [
    {from: "VBUS", to: "3V3", volts: 3.3, dropout: 0.55, amps: 0.5, watts: 0.6, usual: 5, most: 6},
    {from: "VBAT", to: "3V3", volts: 3.3, dropout: 0.1, amps: 0.5, usual: 3.7, most: 4.35},
  ],
  analog: "A0-5", led: {pin: "D13", color: RED},
};
const featherM0: Board = {...feather, pwm: [[732, "D5-6 D9-13 A1-2"]]};
const featherM4: Board = {...feather, idle: 0.025, pwm: [[732, "RX TX D4-6 D9-13 A2-5 SDA SCL"]]};
const featherRp2040: Board = {...feather, chip: RP2040, idle: 0.025, analog: "A0-3", pwm: all(1000)};
// Its LEDs are on D3 and D4, which aren't among its pins.
const featherNrf52840: Board = {...feather, chip: NRF52, idle: 0.008, pwm: all(1000), led: {pin: "D3", color: RED}};
const featherEsp32: Board = {
  ...feather, chip: ESP32, idle: 0.08, analog: "A0-5 D12-15 D27 D32-33", only: "A2-4 D37", pwm: all(1000),
};
const featherEsp32S3: Board = {...feather, chip: ESP32, idle: 0.1, analog: "A0-5 D5-6 D9-13", pwm: all(1000)};
// An AVR at 3.3 V, so at 8 MHz: half the PWM rates of one at 16.
const feather32u4: Board = {...feather, chip: AVR, least: 2.7, most: 5.5, idle: 0.012, pwm: [[245, "D5-6 D9-10 D13"], [490, "D3 D11"]]};

// PB6 and PB7, where an Arduino has its crystal, have no number of their own.
const arduinoName = (name: string) => {
  const [, port, bit] = /^P(?!B[67])([BCD])(\d)$/.exec(name) ?? [];
  return port && {B: `D${Number(bit) + 8}`, C: `A${bit}`, D: `D${bit}`}[port];
};
const chip = {...FIVE, least: 1.8, chip: AVR, rail: "VCC"};
const atmega328: Board = {
  ...chip, idle: 0.012, second: "AVCC", resets: "PC6 RESET", analog: "PC0-5", crystal: "PB6-7", pwm: [[490, "PD3 PB1-3"], [980, "PD5-6"]], also: arduinoName,
};
const attiny85: Board = {...chip, idle: 0.005, resets: "PB5", analog: "PB2-4", crystal: "PB3-4", pwm: [[490, "PB0-1 PB4"]]};
const attiny84: Board = {...chip, idle: 0.005, resets: "PB3", analog: "PA0-7", crystal: "PB0-1", pwm: [[490, "PB2 PA5-7"]]};
const attiny2313: Board = {...chip, idle: 0.005, resets: "PA2", crystal: "PA0-1", pwm: [[490, "PB2-4 PD5"]]};

// --- Its supply ---

function powerOf(part: SimPart, board: Board): PowerRole {
  const {rail, volts, least, most, second, ways = [], usb, plug} = board;
  const names = namesOf(part);
  const grounds = numbersOf(names, GROUNDS), rails = numbersOf(names, rail);
  if (!grounds.length || !rails.length) return {};
  const minus = mainOf(part, grounds);
  // Its pin of a name; none for one it hasn't got.
  const at = (name: string) => {
    const numbers = numbersOf(names, name);
    return numbers.length ? mainOf(part, numbers) : undefined;
  };
  const plus = at(rail) as number;
  const seconds = second ? numbersOf(names, second) : [];
  const from = usb && at(usb);
  return {
    ...(from ? {source: {...USB, plus: from, minus, volts: plug ? volts : 5, what: `powered by its ${plug ?? "USB cable"}, ${plug ? volts : 5} V`, spare: true}} : {}),
    takes: [
      {plus, minus, volts, least, most}, ...seconds.map(pin => ({plus: pin, minus, volts, least, most})),
      ...ways.flatMap(way => {
        const input = at(way.from);
        return input && way.from !== rail ? [{plus: input, minus, volts: way.usual ?? 5, least: (way.volts ?? 0) + (way.dropout ?? 0), most: way.most ?? 6}] : [];
      }),
    ],
    gives: ways.flatMap(({to, volts: given}) => given ? numbersOf(names, to).map(pin => ({pin, volts: given})) : []),
    passes: [
      ...[GROUNDS, ...new Set([rail, ...ways.flatMap(way => [way.from, way.to])])].flatMap(name => joinedPins(numbersOf(names, name))),
      ...ways.flatMap(way => {
        const input = at(way.from), output = at(way.to);
        return input && output ? [[input, output, "one-way"] as [number, number, "one-way"]] : [];
      }),
    ],
  };
}

const SCHOTTKY = junction(3e-6, 1.05, 0.1);

// The regulators and diodes between its supply pins, but for those with nothing to do.
function addWays(b: PartBuilder, board: Board, gnd: Terminal, at: (name: string) => Terminal, used: (name: string) => boolean) {
  const {rail, ways = [], usb} = board;
  const fed = (name: string): boolean => name === usb || used(name) || ways.some(way => way.to === name && fed(way.from));
  const wanted = (name: string): boolean => name === rail || used(name) || ways.some(way => way.from === name && wanted(way.to));
  for (const {from, to, volts, dropout = 0, amps = 1, watts, most} of ways) {
    if (!fed(from) || !wanted(to)) continue;
    const input = at(from), output = at(to);
    if (volts === undefined) {
      b.device(new Diode(input, output, SCHOTTKY));
      continue;
    }
    const pass = b.device(new Regulator(input, gnd, output, {volts, dropout, ohms: 0.05, limit: amps * 1.5}));
    const name = `its ${volts} V regulator`;
    b.limit("current", amps, now => pass.current(0, now), {where: name});
    // Fed at its output, it lets some of that out at its input.
    if (watts) {
      b.device(new Diode(output, input, junction(1e-12, 1.5, 0.3)));
      b.limit("power", watts, now => Math.max(0, now[input.node] - now[output.node]) * pass.current(0, now), {over: 2, where: name});
    }
    if (most && from !== rail) b.limit("voltage", most, now => now[input.node] - now[gnd.node], {where: `its ${from} pin`});
  }
}

// --- Its pins ---

// What a pin can be set to. "Servo" gives the pulses a servo goes by: 50 a second, of 0.5 to 2.5 ms.
const MODES = ["Input", "Pull-up", "Low", "High", "Blink", "PWM", "Servo"] as const;
type Mode = typeof MODES[number];

// Goes on and off, on for a share of each period. Counted from when time began, so that pins at the
// same rate go on together, as those of one timer do.
function pulses(circuit: Circuit, seconds: number, share: number, going: () => boolean, show: (on: boolean) => void) {
  const edge = () => {
    if (!going()) return;
    const now = circuit.time / seconds;
    const count = Math.floor(now + 1e-6);
    const on = now - count < share - 1e-6;
    show(on);
    if (share > 0 && share < 1) circuit.at((on ? count + share : count + 1) * seconds, edge);
  };
  edge();
}

interface Rails {
  board: Board;
  rail: Terminal;
  gnd: Terminal;
  // Whether it works: it has its supply and isn't held in reset.
  running: boolean;
  // Told when that changes.
  shows: (() => void)[];
  // What its pins give, to add up.
  given: ((volts: Float64Array) => number)[];
  readings: {name: string; read(volts: Float64Array): Reading | undefined}[];
}

// What one or several inputs read: "read high", "float: nothing sets them".
interface Reading {
  one: string;
  several: string;
}

// Less than this into an input says nothing drives it: an LED that's dark lets by about half of it.
const STRAY_AMPS = 5e-11;

const inVolts = (volts: number) => `${Number(volts.toFixed(2))} V`;
const NOTHING: Reading = {one: "floats: nothing sets it", several: "float: nothing sets them"};
function addPin(b: PartBuilder, item: Rails, pin: Terminal, name: string, wired: boolean) {
  const {board, rail, gnd} = item;
  const {chip} = board;
  const has = (names?: string) => list(names).has(name);
  const high = (volts: Float64Array) => volts[rail.node] - volts[gnd.node];
  const at = (volts: Float64Array) => volts[pin.node] - volts[gnd.node];

  // As an input: a leak, its clamps, and any resistor the board has there.
  const held = has(board.up) || has(board.down) || has(board.divided);
  if (held) b.resistor(pin, has(board.up) ? rail : gnd, has(board.divided) ? 320e3 : 10e3);
  const leaks = [b.resistor(pin, rail, 2e9), b.resistor(pin, gnd, 100e6)];
  b.stray(pin, gnd, 10e-12);
  const where = `pin ${name}`;
  let clamp: Diode | undefined;
  if (has(board.tolerant)) b.limit("voltage", 5.5, at, {where});
  else {
    // What's above its supply gets in there through a diode.
    clamp = b.device(new Diode(pin, rail, junction(1e-10, 1, 100)));
    const own = board.ways?.length || board.usb ? board.volts : 0;
    b.limit("input", 0.5, volts => item.running ? at(volts) - Math.max(own, high(volts)) : 0, {where});
  }
  // Nothing sets it if no current gets to it from outside but what a part or two that isn't conducting leaks.
  const adrift = (volts: Float64Array) => !held && Math.abs(leaks[0].current(volts) + leaks[1].current(volts) + (clamp?.current(0, volts) ?? 0)) < STRAY_AMPS;
  b.limit("reverse", 0.5, volts => -at(volts), {over: 0.01, where});

  let mode: Mode = "Input";
  const analog = has(board.analog);
  if (wired) item.readings.push({
    name,
    read(volts) {
      if (mode !== "Input" && mode !== "Pull-up") return undefined;
      const now = at(volts), share = now / Math.max(0.1, high(volts));
      if (mode === "Input" && adrift(volts)) return has(board.crystal) ? undefined : NOTHING;
      if (analog) {
        const text = `${inVolts(now)} (${Math.max(0, Math.min(chip.counts, Math.floor(share * (chip.counts + 1))))} of ${chip.counts})`;
        return {one: `reads ${text}`, several: `read ${text}`};
      }
      const text = share < chip.low ? "low" : share > chip.high ? "high" : `${inVolts(now)}, neither high nor low`;
      return {one: `reads ${text}`, several: `read ${text}`};
    },
  });
  if (has(board.only)) return;

  // As an output.
  const strength = (supply: number) => {
    const part = Math.max(0.2, supply / chip.volts);
    return {ohms: chip.ohms / part, limit: chip.limit * part * part};
  };
  const driver = b.device(new Driver(pin, rail, gnd, strength));
  const pull = b.contact(pin, rail, false, chip.pullUp);
  const given = (volts: Float64Array) => Math.abs(driver.current(0, volts));
  item.given.push(given);
  b.limit("current", chip.amps, given, {over: 0.1, where});
  const drive = (level: boolean | undefined) => {
    if (driver.level === level) return;
    driver.level = level;
    b.circuit.jumped = true;
  };

  const hertz = board.pwm?.find(([, names]) => names === "*" || has(names))?.[0];
  const modes = MODES.filter(one => one !== "PWM" || hertz);
  let share = 0.5;
  let turn = 0;
  const show = () => {
    const mine = ++turn;
    const going = () => mine === turn;
    pull.set(mode === "Pull-up");
    if (!item.running || mode === "Input" || mode === "Pull-up") drive(undefined);
    else if (mode === "Low" || mode === "High") drive(mode === "High");
    else if (mode === "Blink") pulses(b.circuit, 1, 0.5, going, drive);
    else if (mode === "Servo") pulses(b.circuit, 0.02, (0.5 + 2 * share) / 20, going, drive);
    else pulses(b.circuit, 1 / (hertz ?? 1000), share, going, drive);
  };
  item.shows.push(show);

  const other = board.also?.(name) ?? (name === board.led?.pin ? "its LED" : undefined);
  const id = name.toLowerCase();
  mode = modes[b.control({id, kind: "switch", label: other ? `${name} (${other})` : name, value: 0, positions: modes, group: name}, value => {
    mode = modes[value];
    show();
  })];
  const varied = ["PWM", "Servo"].map(one => modes.indexOf(one as Mode)).filter(place => place >= 0);
  share = b.control({
    id: `${id}-duty`, kind: "slider", label: `${name}'s ${hertz ? "PWM duty, or how far a servo turns" : "servo, how far it turns"}`, value: 50, min: 0, max: 100, unit: "%",
    group: name, only: {id, at: varied},
  }, value => {
    share = value / 100;
    if (mode === "PWM" || mode === "Servo") show();
  }) / 100;
}

function addLed(b: PartBuilder, item: Rails, pin: Terminal) {
  const {board: {led, volts}, rail, gnd} = item;
  if (!led) return;
  const inside = b.inside();
  // Some 3 mA, as they mostly have.
  b.resistor(led.low ? pin : inside, led.low ? inside : pin, volts > 4 ? 1000 : 470);
  const lamp = b.device(led.low ? new Diode(rail, inside, junction(1e-17, 2, 10)) : new Diode(inside, gnd, junction(1e-17, 2, 10)));
  b.light("led", led.color, now => Math.max(0, lamp.current(0, now)), 3e-3);
}

function build(b: PartBuilder, board: Board) {
  const names = namesOf(b.part);
  if (!numbersOf(names, GROUNDS).length || !numbersOf(names, board.rail).length) {
    b.assume(`does nothing here, as it has no pins called GND and ${board.rail}`);
    return;
  }
  if (!b.wired) {
    b.status(() => "not wired to anything");
    return;
  }
  // Its pin of a name, all of that name being one; a node of its own for one it hasn't got.
  const places = new Map<string, Terminal>();
  const at = (name: string) => {
    let terminal = places.get(name);
    if (!terminal) {
      const numbers = numbersOf(names, name);
      places.set(name, terminal = numbers.length ? b.together(...numbers) : b.inside());
    }
    return terminal;
  };
  const used = (name: string) => b.used(...numbersOf(names, name));
  const gnd = at(GROUNDS), rail = at(board.rail);
  const item: Rails = {board, rail, gnd, running: false, shows: [], given: [], readings: []};
  const holds: {name: string; low: boolean}[] = [];
  const change = () => {
    item.running = supply.powered && !holds.some(hold => hold.low);
    for (const show of item.shows) show();
  };

  const supply = b.supply(rail, gnd, board, change);
  if (board.second) for (const pin of numbersOf(names, board.second)) b.supply(b.pin(pin), gnd, board);
  b.resistor(rail, gnd, board.volts / board.idle);
  addWays(b, board, gnd, at, used);
  if (board.power) b.light("power", board.power, () => supply.powered ? 3e-3 : 0, 3e-3);

  const unheld = list(board.unheld);
  for (const name of list(board.resets)) {
    if (!used(name) && !unheld.has(name)) continue;
    const pin = at(name);
    if (!unheld.has(name)) b.resistor(pin, rail, 10e3);
    const hold = {name, low: true};
    holds.push(hold);
    b.watch(volts => volts[pin.node] - volts[gnd.node] - 0.5 * (volts[rail.node] - volts[gnd.node]) - 0.05, high => {
      hold.low = !high;
      change();
    });
  }

  const {led, notes = []} = board;
  const resets = list(board.resets);
  const memory = new Set(notes.flatMap(([pins]) => [...list(pins)]));
  const done = new Set<string>();
  for (const [number, name] of names) {
    if (NOT_WORKED.test(name) || resets.has(name) || memory.has(name) || done.has(name) || (!b.used(number) && name !== led?.pin)) continue;
    done.add(name);
    addPin(b, item, b.pin(number), name, b.used(number));
    if (name === led?.pin) addLed(b, item, b.pin(number));
  }
  // An LED on a pin that isn't brought out.
  if (led && !done.has(led.pin)) {
    const pin = b.inside();
    addPin(b, item, pin, led.pin, false);
    addLed(b, item, pin);
  }
  for (const [pins, text] of notes) if (used(pins)) b.assume(text);
  if (item.shows.length) b.assumeByHand("runs no program here: set its pins by hand to what one would do");

  const {together} = board.chip;
  if (together) {
    b.limit("current", together, volts => {
      let sum = 0;
      for (const read of item.given) sum += read(volts);
      return sum;
    }, {where: "all its pins together"});
  }
  b.status(volts => {
    if (!supply.powered) return "no supply";
    const low = holds.find(hold => hold.low);
    if (low) return unheld.has(low.name) ? `waits: its ${low.name} pin has to be high` : `held in reset: its ${low.name} pin is low`;
    return told(item, volts) || "on";
  });
}

// What its inputs read, those that read the same together.
function told({readings}: Rails, volts: Float64Array): string {
  const groups = new Map<string, {names: string[]; reading: Reading}>();
  for (const {name, read} of readings) {
    const reading = read(volts);
    if (!reading) continue;
    const group = groups.get(reading.one) ?? {names: [], reading};
    group.names.push(name);
    groups.set(reading.one, group);
  }
  return [...groups.values()].map(({names, reading}) => `${names.join(", ")} ${names.length > 1 ? reading.several : reading.one}`).join("; ");
}

const model = (board: Board | ((part: SimPart) => Board)): PartModel => {
  const of = (part: SimPart) => typeof board === "function" ? board(part) : board;
  return {build: b => build(b, of(b.part)), power: part => powerOf(part, of(part))};
};

export const BOARDS: Record<string, PartModel> = {
  "arduino-pro-mini": model(proMini),
  "esp-01": model(esp01),
  "feather-rp2040": model(featherRp2040),
  "feather-esp32-s3": model(featherEsp32S3),
  "feather-esp32-v2": model(featherEsp32),
  "feather-huzzah32": model(featherEsp32),
  "feather-m0-express": model(featherM0),
  "feather-m4-express": model(featherM4),
  "feather-nrf52840": model(featherNrf52840),
  "feather-32u4-basic": model(feather32u4),
};

// Dev boards are placed as chips are, and known by their names. The first that fits.
export const BOARD_CHIPS: [RegExp, PartModel][] = [
  [/^Arduino Nano 33/i, model(nano33)],
  [/^Arduino (Nano|Uno|Mega|Duemilanove)/i, model(nano)],
  [/^(Arduino|SparkFun) Pro Micro|^Pro Micro/i, model(proMicro)],
  [/^Arduino (Micro|Leonardo)/i, model(micro)],
  [/^STM32.*Blue ?Pill/i, model(bluePill)],
  [/^STM32.*Black ?Pill/i, model(blackPill)],
  [/^Teensy 4/i, model(teensy)],
  [/^Seeed XIAO/i, model(xiao)],
  [/^NodeMCU.*Lo?Lin/i, model(loLin)],
  [/^NodeMCU/i, model(nodeMcu)],
  [/^Wemos D1/i, model(d1Mini)],
  [/^ESP32-S3/i, model(esp32S3)],
  [/^ESP32-C3/i, model(esp32C3)],
  [/^ESP32 DevKit ?V1/i, model(esp32V1)],
  [/^ESP32 DevKitC/i, model(esp32C)],
  [/^Raspberry Pi Pico/i, model(pico)],
  [/^ATmega(328|168|88|48)/i, model(atmega328)],
  [/^ATtiny(85|45|25)/i, model(attiny85)],
  [/^ATtiny(84|44|24)/i, model(attiny84)],
  [/^ATtiny(2313|4313)/i, model(attiny2313)],
];
