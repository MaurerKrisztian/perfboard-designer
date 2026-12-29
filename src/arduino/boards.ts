import type {McuBoardId} from "../parts/microcontrollers";

// What each board's programs are made with: the chip they're for, which table of its pins the core goes
// by, the name Arduino's software knows it under, and how much room it has. Which boards there are, their
// pins and how fast they run is src/parts/microcontrollers.ts's to say. The core is compiled beforehand
// for each table and speed (tools/arduino/make-packs.mjs).

/** An AVR chip as the compiler knows it. */
interface AvrTarget {
  // The name src/emulator/ runs it by, and the one its headers go by.
  chip: string;
  macro: string;
  // Its family: the instructions it has, and where its libraries are.
  family: string;
  libraries?: string;
  // How many times 64 KB it holds.
  pages?: number;
  flash: number;
  ram: number;
  // Where its variables start, and how they're told to the linker.
  data: number;
  link: string[];
  compile?: string[];
}

const ATMEGA328P: AvrTarget = {chip: "atmega328p", macro: "ATmega328P", family: "avr5", flash: 32768, ram: 2048, data: 0x100, link: ["-Tdata", "0x800100"]};
const ATMEGA2560: AvrTarget = {chip: "atmega2560", macro: "ATmega2560", family: "avr6", pages: 4, flash: 262144, ram: 8192, data: 0x200, link: ["-Tdata", "0x800200"]};
const ATMEGA32U4: AvrTarget = {chip: "atmega32u4", macro: "ATmega32U4", family: "avr5", flash: 32768, ram: 2560, data: 0x100, link: ["-Tdata", "0x800100"]};
const ATTINY85: AvrTarget = {chip: "attiny85", macro: "ATtiny85", family: "avr25", flash: 8192, ram: 512, data: 0x60, link: ["--pmem-wrap-around=8k"]};
const ATTINY84: AvrTarget = {...ATTINY85, chip: "attiny84", macro: "ATtiny84"};
const ATTINY2313: AvrTarget = {
  chip: "attiny2313", macro: "ATtiny2313", family: "avr25", libraries: "avr25/tiny-stack", flash: 2048, ram: 128, data: 0x60, link: [], compile: ["-msp8"],
};

/** What a board's programs are made with. */
export interface Target {
  avr: AvrTarget;
  // The core's table of its pins.
  variant: string;
  // What Arduino's software calls it: a sketch can ask #ifdef ARDUINO_AVR_UNO.
  defines: string[];
  // How much of its memory a program may take: less than there is where something that loads it is in there.
  flash: number;
}

const board = (avr: AvrTarget, variant: string, name: string, flash = avr.flash, ...defines: string[]): Target => ({avr, variant, defines: [`ARDUINO_AVR_${name}`, ...defines], flash});
const usb = (product: string) => ["USB_VID=0x2341", "USB_PID=0x8037", `USB_PRODUCT="${product}"`, `USB_MANUFACTURER="Arduino"`];

const TARGETS: Partial<Record<McuBoardId, Target>> = {
  "uno": board(ATMEGA328P, "standard", "UNO", 32256),
  "nano": board(ATMEGA328P, "eightanaloginputs", "NANO", 30720),
  "pro-mini": board(ATMEGA328P, "eightanaloginputs", "PRO", 30720),
  "mega": board(ATMEGA2560, "mega", "MEGA2560", 253952),
  "micro": board(ATMEGA32U4, "micro", "MICRO", 28672, ...usb("Arduino Micro")),
  "pro-micro": board(ATMEGA32U4, "leonardo", "LEONARDO", 28672, ...usb("Arduino Leonardo")),
  "feather-32u4": board(ATMEGA32U4, "leonardo", "FEATHER32U4", 28672, ...usb("Feather 32u4")),
  "atmega328p": board(ATMEGA328P, "atmega328p", "ATmega328"),
  "attiny85": board(ATTINY85, "attiny85", "ATTINYX5", undefined, "ARDUINO_attiny"),
  "attiny84": board(ATTINY84, "attiny84", "ATTINYX4", undefined, "ARDUINO_attiny"),
  "attiny2313": board(ATTINY2313, "attiny2313", "ATTINYX313", undefined, "ARDUINO_attiny"),
};

/** What a board's programs are made with: none for one there's no compiler for here. */
export const targetOf = (id: McuBoardId): Target | undefined => TARGETS[id];
/** Whether a board's programs can be compiled here. */
export const canCompile = (id: McuBoardId): boolean => id in TARGETS;
