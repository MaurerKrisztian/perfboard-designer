import type {TwoWireBus, TwoWireDevice} from "./buses";
import {HC, type LogicChip, type LogicFamily} from "./logic";

// What the modules' chips have in common (modules.ts), whatever each of them does.

/** What a module does as a program talks to it: given its chip, and the numbers of its pins by their
 *  names. Returns what it says of that, or nothing while nobody has talked to it, and whether its light is
 *  on at a time, when that says how it's getting on. */
export type ModuleWork = (chip: LogicChip, pin: (name: string) => number) => ModuleSays | {says: ModuleSays; shines(time: number): boolean};
export type ModuleSays = (volts: Float64Array) => string | undefined;

/** The chips on them. Their boards see to pins left open, and what's too much for one is said by the
 *  module itself. */
export const MODULE_CHIP: LogicFamily = {
  ...HC, rises: 0.6, falls: 0.35, ohms: () => 50, limit: () => 0.05, delay: 50e-9, tolerant: true, mounted: true,
};

/** An address or a register as a sketch has it: "0x3C". */
export const inHex = (value: number, digits = 2) => `0x${value.toString(16).toUpperCase().padStart(digits, "0")}`;

/** What went wrong first on a two-wire bus, if a program tried and didn't get through to this one. */
export function busTrouble(bus: TwoWireBus, own: number): string | undefined {
  if (bus.crossed) return "its SDA and SCL are swapped";
  if (bus.missed !== undefined) return `the program asks for ${inHex(bus.missed)}, and this one is at ${inHex(own)}`;
  return undefined;
}

/** A number from the 16 bits two bytes make, which may be below 0. */
export const signed16 = (value: number) => value << 16 >> 16;

/** Kept to what so many bits can say. */
export const kept = (value: number, least: number, most: number) => Math.max(least, Math.min(most, Math.round(value)));

/** A number as the two digits a clock chip keeps in a byte, and back. */
export const toBcd = (value: number) => Math.floor(value / 10) << 4 | value % 10;
export const fromBcd = (byte: number) => (byte >> 4) * 10 + (byte & 15);

// --- Chips made of registers ---

/** A chip's registers, which a program writes and reads by their numbers. */
export interface Registers {
  /** What one holds now. */
  read(at: number): number;
  write?(at: number, value: number): void;
  /** Which one comes after it, when that isn't simply the next. */
  after?(at: number): number;
  /** It's told each one's number before what goes there, however many it's told of. */
  readonly pairs?: boolean;
  /** It's about to be read from here on: what belongs together is to be of one moment. */
  begins?(at: number): void;
  /** Whoever read or wrote them has done. */
  ends?(): void;
}

/** One on a two-wire bus: the first byte it's told says which register, those after it go there and on
 *  from there, and it's read from where it was left. `name` keeps its place apart from others' on the chip. */
export function onTwoWires(chip: LogicChip, name: string, answers: (address: number) => boolean, {read, write, after = at => at + 1 & 255, pairs = false, begins, ends}: Registers): TwoWireDevice {
  const memory = chip.remember({[name]: {at: 0, first: false}}) as Record<string, {at: number; first: boolean}>;
  return {
    answers,
    begins(reading) {
      const own = memory[name];
      own.first = !reading;
      if (reading) begins?.(own.at);
    },
    takes(byte) {
      const own = memory[name];
      if (own.first) {
        own.first = false;
        own.at = byte;
        return;
      }
      write?.(own.at, byte);
      if (pairs) own.first = true;
      else own.at = after(own.at);
    },
    gives() {
      const own = memory[name];
      const value = read(own.at) & 255;
      own.at = after(own.at);
      return value;
    },
    ends,
  };
}

/** A device that exchanges frames over I²C. Count response bytes from the start of each transaction. */
export function onTwoWiresFrames(
  chip: LogicChip, name: string, answers: (address: number) => boolean, {takes, gives, ends}: {takes(byte: number): void; gives(at: number): number; ends(given: number): void},
): TwoWireDevice {
  const memory = chip.remember({[name]: {given: 0}});
  return {
    answers,
    begins() { memory[name].given = 0; },
    takes(byte) { takes(byte); },
    gives: () => gives(memory[name].given++) & 255,
    ends() {
      const {given} = memory[name];
      memory[name].given = 0;
      ends(given);
    },
  };
}

/** The high and the low byte of a number, which may be below 0. */
export const highOf = (value: number) => value >> 8 & 255;
export const lowOf = (value: number) => value & 255;
