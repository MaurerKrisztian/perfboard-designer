import type {AvrMemory} from "./cpu";

// What each AVR chip has, and where: the addresses of its registers in the data space, its interrupts'
// numbers and its pins, as its data sheet and avr-libc's headers give them. avr-machine.ts puts a chip
// together from its entry.

export interface TimerPlace {
  // Control A and B, the count, each channel's number, and the capture register of a 16-bit one.
  a: number;
  b: number;
  count: number;
  compare: number[];
  capture?: number;
  // The registers of its flags and of what they let through, and each one's bit.
  flags: number;
  mask: number;
  bits: {overflow: number; compare: number[]; capture?: number};
  vectors: {overflow: number; compare: number[]; capture?: number};
  // The pins of its channels, and those that clock it and make it capture.
  outputs: string[];
  clock?: string;
  input?: string;
  own?: boolean;
}

export interface AvrChip {
  memory: AvrMemory;
  eeprom: number;
  // Each port's letter and the address of its PIN register.
  ports: Record<string, number>;
  timers: TimerPlace[];
  // The timers made another way: ATtiny85's timer 1, ATmega32U4's timer 4.
  tiny1?: {vectors: {a: number; b: number; overflow: number}};
  fast4?: {vectors: {a: number; b: number; d: number; overflow: number}};
  usarts: {a: number; b: number; c: number; rate: number; rateHigh: number; data: number; receive: number; empty: number; transmit: number; rx: string; tx: string}[];
  spi?: {at: number; vector: number; pins: [ss: string, sck: string, mosi: string, miso: string]};
  twi?: {at: number; vector: number; sda: string; scl: string};
  adc?: {
    data: number; a: number; b: number; select: number; vector: number; leftIn?: "a" | "b";
    // The pin of each setting of its switch; -1, -2 and -3: the band gap, ground and the temperature.
    inputs: Record<number, string | -1 | -2 | -3>;
    // What it measures against, by the setting's bits: 0 its supply, -1 its AREF pin, or volts.
    references: number[];
    aref?: string;
  };
  eepromAt: number;
  eepromVector: number;
  watchdog: {at: number; vector: number};
  // INT0 and its like: the registers of their flags, of what's let through, and of which edges.
  edges: {flags: number; mask: number; pins: {pin: string; vector: number; bit: number; sense: number; shift: number}[]};
  changes: {flags: number; mask: number; groups: {pins: string[]; mask: number; bit: number; vector: number}[]};
  clock: number;
  // The register with the sleep modes, the bit that allows it, and which of its settings stop the clocks.
  sleep: {at: number; enable: number; mode: number; shift: number; deep: number[]};
  // The comparator's register, its two pins, and why it was last started.
  comparator: {at: number; plus: string; minus: string};
  cause: number;
}

const pins = (letter: string, bits = 8) => Array.from({length: bits}, (_, i) => `P${letter}${i}`);
const switched = (list: string[]): Record<number, string> => Object.fromEntries(list.map((pin, i) => [i, pin]));

// Timers 0, 1 and 2 are in the same places in every ATmega here; only their interrupts' numbers and
// their pins differ.
const timer0 = (outputs: string[], compare: number, clock: string): TimerPlace => ({
  a: 0x44, b: 0x45, count: 0x46, compare: [0x47, 0x48], flags: 0x35, mask: 0x6e, outputs, clock,
  bits: {overflow: 0, compare: [1, 2]}, vectors: {compare: [compare, compare + 1], overflow: compare + 2},
});
const timer2 = (outputs: string[], compare: number): TimerPlace => ({
  a: 0xb0, b: 0xb1, count: 0xb2, compare: [0xb3, 0xb4], flags: 0x37, mask: 0x70, outputs, own: true,
  bits: {overflow: 0, compare: [1, 2]}, vectors: {compare: [compare, compare + 1], overflow: compare + 2},
});
// The 16-bit timers: `n` is 1, 3, 4 or 5.
const timer16 = (n: number, outputs: string[], capture: number, clock?: string, input?: string): TimerPlace => {
  const at = {1: 0x80, 3: 0x90, 4: 0xa0, 5: 0x120}[n] as number;
  return {
    a: at, b: at + 1, count: at + 4, capture: at + 6, compare: outputs.map((_, i) => at + 8 + 2 * i), flags: 0x35 + n, mask: 0x6e + n, outputs, clock, input,
    bits: {overflow: 0, compare: outputs.map((_, i) => 1 + i), capture: 5},
    vectors: {capture, compare: outputs.map((_, i) => capture + 1 + i), overflow: capture + 1 + outputs.length},
  };
};
const usart = (n: number, receive: number, rx: string, tx: string) => {
  const at = [0xc0, 0xc8, 0xd0, 0x130][n];
  return {a: at, b: at + 1, c: at + 2, rate: at + 4, rateHigh: at + 5, data: at + 6, receive, empty: receive + 1, transmit: receive + 2, rx, tx};
};
const MEGA_SLEEP = {at: 0x53, enable: 1, mode: 7, shift: 1, deep: [2, 3, 6, 7]};

const mega328 = (flash: number, ram: number, eeprom: number): AvrChip => ({
  memory: {flash: flash * 1024, ramStart: 0x100, ram, vectorWords: flash > 8 ? 2 : 1},
  eeprom, ports: {B: 0x23, C: 0x26, D: 0x29},
  timers: [timer0(["PD6", "PD5"], 14, "PD4"), timer16(1, ["PB1", "PB2"], 10, "PD5", "PB0"), timer2(["PB3", "PD3"], 7)],
  usarts: [usart(0, 18, "PD0", "PD1")],
  spi: {at: 0x4c, vector: 17, pins: ["PB2", "PB5", "PB3", "PB4"]},
  twi: {at: 0xb8, vector: 24, sda: "PC4", scl: "PC5"},
  adc: {
    data: 0x78, a: 0x7a, b: 0x7b, select: 0x7c, vector: 21, references: [-1, 0, 0, 1.1], aref: "AREF",
    inputs: {...switched([...pins("C", 6), "ADC6", "ADC7"]), 8: -3, 14: -1, 15: -2},
  },
  eepromAt: 0x3f, eepromVector: 22, watchdog: {at: 0x60, vector: 6},
  edges: {flags: 0x3c, mask: 0x3d, pins: [{pin: "PD2", vector: 1, bit: 0, sense: 0x69, shift: 0}, {pin: "PD3", vector: 2, bit: 1, sense: 0x69, shift: 2}]},
  changes: {flags: 0x3b, mask: 0x68, groups: ["B", "C", "D"].map((letter, i) => ({pins: pins(letter), mask: 0x6b + i, bit: i, vector: 3 + i}))},
  clock: 0x61, sleep: MEGA_SLEEP, comparator: {at: 0x50, plus: "PD6", minus: "PD7"}, cause: 0x54,
});

const mega2560: AvrChip = {
  memory: {flash: 256 * 1024, ramStart: 0x200, ram: 8192, vectorWords: 2},
  eeprom: 4096, ports: {A: 0x20, B: 0x23, C: 0x26, D: 0x29, E: 0x2c, F: 0x2f, G: 0x32, H: 0x100, J: 0x103, K: 0x106, L: 0x109},
  timers: [
    timer0(["PB7", "PG5"], 21, "PD7"), timer16(1, ["PB5", "PB6", "PB7"], 16, "PD6", "PD4"), timer2(["PB4", "PH6"], 13),
    timer16(3, ["PE3", "PE4", "PE5"], 31, "PE6", "PE7"), timer16(4, ["PH3", "PH4", "PH5"], 41, "PH7", "PL0"), timer16(5, ["PL3", "PL4", "PL5"], 46, "PL2", "PL1"),
  ],
  usarts: [usart(0, 25, "PE0", "PE1"), usart(1, 36, "PD2", "PD3"), usart(2, 51, "PH0", "PH1"), usart(3, 54, "PJ0", "PJ1")],
  spi: {at: 0x4c, vector: 24, pins: ["PB0", "PB1", "PB2", "PB3"]},
  twi: {at: 0xb8, vector: 39, sda: "PD1", scl: "PD0"},
  adc: {
    data: 0x78, a: 0x7a, b: 0x7b, select: 0x7c, vector: 29, references: [-1, 0, 1.1, 2.56], aref: "AREF",
    inputs: {...switched(pins("F")), 30: -1, 31: -2, ...Object.fromEntries(pins("K").map((pin, i) => [32 + i, pin]))},
  },
  eepromAt: 0x3f, eepromVector: 30, watchdog: {at: 0x60, vector: 12},
  edges: {
    flags: 0x3c, mask: 0x3d,
    pins: ["PD0", "PD1", "PD2", "PD3", "PE4", "PE5", "PE6", "PE7"].map((pin, i) => ({pin, vector: 1 + i, bit: i, sense: i < 4 ? 0x69 : 0x6a, shift: 2 * (i % 4)})),
  },
  changes: {
    flags: 0x3b, mask: 0x68,
    groups: [pins("B"), ["PE0", ...pins("J", 7)], pins("K")].map((group, i) => ({pins: group, mask: 0x6b + i, bit: i, vector: 9 + i})),
  },
  clock: 0x61, sleep: MEGA_SLEEP, comparator: {at: 0x50, plus: "PE2", minus: "PE3"}, cause: 0x54,
};

const mega32u4: AvrChip = {
  memory: {flash: 32 * 1024, ramStart: 0x100, ram: 2560, vectorWords: 2},
  eeprom: 1024, ports: {B: 0x23, C: 0x26, D: 0x29, E: 0x2c, F: 0x2f},
  timers: [timer0(["PB7", "PD0"], 21, "PD7"), timer16(1, ["PB5", "PB6", "PB7"], 16, "PD6", "PD4"), timer16(3, ["PC6"], 31, undefined, "PC7")],
  fast4: {vectors: {a: 38, b: 39, d: 40, overflow: 41}},
  usarts: [usart(1, 25, "PD2", "PD3")],
  spi: {at: 0x4c, vector: 24, pins: ["PB0", "PB1", "PB2", "PB3"]},
  twi: {at: 0xb8, vector: 36, sda: "PD1", scl: "PD0"},
  adc: {
    data: 0x78, a: 0x7a, b: 0x7b, select: 0x7c, vector: 29, references: [-1, 0, 0, 2.56], aref: "AREF",
    inputs: {0: "PF0", 1: "PF1", 4: "PF4", 5: "PF5", 6: "PF6", 7: "PF7", 30: -1, 31: -2, 32: "PD4", 33: "PD6", 34: "PD7", 35: "PB4", 36: "PB5", 37: "PB6", 39: -3},
  },
  eepromAt: 0x3f, eepromVector: 30, watchdog: {at: 0x60, vector: 12},
  edges: {
    flags: 0x3c, mask: 0x3d,
    pins: [
      ...["PD0", "PD1", "PD2", "PD3"].map((pin, i) => ({pin, vector: 1 + i, bit: i, sense: 0x69, shift: 2 * i})), {pin: "PE6", vector: 7, bit: 6, sense: 0x6a, shift: 4},
    ],
  },
  changes: {flags: 0x3b, mask: 0x68, groups: [{pins: pins("B"), mask: 0x6b, bit: 0, vector: 9}]},
  clock: 0x61, sleep: MEGA_SLEEP, comparator: {at: 0x50, plus: "PE6", minus: "PF0"}, cause: 0x54,
};
// Timer 3's one output leaves its other two channels' interrupts in their places.
mega32u4.timers[2].vectors.overflow = 35;

const TINY_SLEEP = {at: 0x55, enable: 0x20, mode: 3, shift: 3, deep: [2]};

const tiny85 = (flash: number, ram: number, eeprom: number): AvrChip => ({
  memory: {flash: flash * 1024, ramStart: 0x60, ram, vectorWords: 1},
  eeprom, ports: {B: 0x36},
  timers: [{
    a: 0x4a, b: 0x53, count: 0x52, compare: [0x49, 0x48], flags: 0x58, mask: 0x59, outputs: ["PB0", "PB1"], clock: "PB2",
    bits: {overflow: 1, compare: [4, 3]}, vectors: {overflow: 5, compare: [10, 11]},
  }],
  tiny1: {vectors: {a: 3, b: 9, overflow: 4}},
  usarts: [],
  adc: {
    data: 0x24, a: 0x26, b: 0x23, select: 0x27, vector: 8, references: [0, -1, 1.1, 1.1, 0, -1, 2.56, 2.56], aref: "PB0",
    inputs: {0: "PB5", 1: "PB2", 2: "PB4", 3: "PB3", 12: -1, 13: -2, 15: -3},
  },
  eepromAt: 0x3c, eepromVector: 6, watchdog: {at: 0x41, vector: 12},
  edges: {flags: 0x5a, mask: 0x5b, pins: [{pin: "PB2", vector: 1, bit: 6, sense: 0x55, shift: 0}]},
  changes: {flags: 0x5a, mask: 0x5b, groups: [{pins: pins("B", 6), mask: 0x35, bit: 5, vector: 2}]},
  clock: 0x46, sleep: TINY_SLEEP, comparator: {at: 0x28, plus: "PB0", minus: "PB1"}, cause: 0x54,
});

const tiny84 = (flash: number, ram: number, eeprom: number): AvrChip => ({
  memory: {flash: flash * 1024, ramStart: 0x60, ram, vectorWords: 1},
  eeprom, ports: {A: 0x39, B: 0x36},
  timers: [
    {
      a: 0x50, b: 0x53, count: 0x52, compare: [0x56, 0x5c], flags: 0x58, mask: 0x59, outputs: ["PB2", "PA7"], clock: "PA3",
      bits: {overflow: 0, compare: [1, 2]}, vectors: {overflow: 11, compare: [9, 10]},
    },
    {
      a: 0x4f, b: 0x4e, count: 0x4c, compare: [0x4a, 0x48], capture: 0x44, flags: 0x2b, mask: 0x2c, outputs: ["PA6", "PA5"], clock: "PA4", input: "PA7",
      bits: {overflow: 0, compare: [1, 2], capture: 5}, vectors: {overflow: 8, compare: [6, 7], capture: 5},
    },
  ],
  usarts: [],
  adc: {
    data: 0x24, a: 0x26, b: 0x23, select: 0x27, vector: 13, references: [0, -1, 1.1, 1.1], aref: "PA0", leftIn: "b",
    inputs: {...switched(pins("A")), 32: -2, 33: -1, 34: -3},
  },
  eepromAt: 0x3c, eepromVector: 14, watchdog: {at: 0x41, vector: 4},
  edges: {flags: 0x5a, mask: 0x5b, pins: [{pin: "PB2", vector: 1, bit: 6, sense: 0x55, shift: 0}]},
  changes: {flags: 0x5a, mask: 0x5b, groups: [{pins: pins("A"), mask: 0x32, bit: 4, vector: 2}, {pins: pins("B", 4), mask: 0x40, bit: 5, vector: 3}]},
  clock: 0x46, sleep: TINY_SLEEP, comparator: {at: 0x28, plus: "PA1", minus: "PA2"}, cause: 0x54,
});

const tiny2313 = (flash: number, ram: number, eeprom: number): AvrChip => ({
  memory: {flash: flash * 1024, ramStart: 0x60, ram, vectorWords: 1},
  eeprom, ports: {A: 0x39, B: 0x36, D: 0x30},
  timers: [
    {
      a: 0x50, b: 0x53, count: 0x52, compare: [0x56, 0x5c], flags: 0x58, mask: 0x59, outputs: ["PB2", "PD5"], clock: "PD4",
      bits: {overflow: 1, compare: [0, 2]}, vectors: {overflow: 6, compare: [13, 14]},
    },
    {
      a: 0x4f, b: 0x4e, count: 0x4c, compare: [0x4a, 0x48], capture: 0x44, flags: 0x58, mask: 0x59, outputs: ["PB3", "PB4"], clock: "PD5", input: "PD6",
      bits: {overflow: 7, compare: [6, 5], capture: 3}, vectors: {overflow: 5, compare: [4, 12], capture: 3},
    },
  ],
  usarts: [{a: 0x2b, b: 0x2a, c: 0x23, rate: 0x29, rateHigh: 0x22, data: 0x2c, receive: 7, empty: 8, transmit: 9, rx: "PD0", tx: "PD1"}],
  eepromAt: 0x3c, eepromVector: 17, watchdog: {at: 0x41, vector: 18},
  edges: {flags: 0x5a, mask: 0x5b, pins: [{pin: "PD2", vector: 1, bit: 6, sense: 0x55, shift: 0}, {pin: "PD3", vector: 2, bit: 7, sense: 0x55, shift: 2}]},
  changes: {flags: 0x5a, mask: 0x5b, groups: [{pins: pins("B"), mask: 0x40, bit: 5, vector: 11}]},
  clock: 0x46, sleep: {at: 0x55, enable: 0x20, mode: 5, shift: 4, deep: [1, 4, 5]}, comparator: {at: 0x28, plus: "PB0", minus: "PB1"}, cause: 0x54,
});

/** Every AVR chip there is a machine for, by the name its compiler has for it. */
export const AVR_CHIPS: Record<string, AvrChip> = {
  atmega48p: mega328(4, 512, 256), atmega88p: mega328(8, 1024, 512), atmega168p: mega328(16, 1024, 512), atmega328p: mega328(32, 2048, 1024),
  atmega2560: mega2560, atmega32u4: mega32u4,
  attiny25: tiny85(2, 128, 128), attiny45: tiny85(4, 256, 256), attiny85: tiny85(8, 512, 512),
  attiny24: tiny84(2, 128, 128), attiny44: tiny84(4, 256, 256), attiny84: tiny84(8, 512, 512),
  attiny2313: tiny2313(2, 128, 128), attiny4313: tiny2313(4, 256, 256),
};
