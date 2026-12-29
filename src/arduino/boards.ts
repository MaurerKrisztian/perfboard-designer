import type {McuBoardId} from "../parts/microcontrollers";
import {AvrMaker} from "./avr";
import {Esp32Maker} from "./esp32";
import type {Maker} from "./maker";
import type {BoardKind} from "./packs";

// What each board's programs are made with: the chip they're for, which table of its pins the core goes
// by, the name Arduino's software knows it under, and how much room it has. Which boards there are, their
// pins and how fast they run is src/parts/microcontrollers.ts's to say. The core is compiled beforehand
// for each table and speed (tools/arduino/make-packs.mjs).

/** An AVR chip as the compiler knows it. */
interface AvrChip {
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

const ATMEGA328P: AvrChip = {chip: "atmega328p", macro: "ATmega328P", family: "avr5", flash: 32768, ram: 2048, data: 0x100, link: ["-Tdata", "0x800100"]};
const ATMEGA2560: AvrChip = {chip: "atmega2560", macro: "ATmega2560", family: "avr6", pages: 4, flash: 262144, ram: 8192, data: 0x200, link: ["-Tdata", "0x800200"]};
const ATMEGA32U4: AvrChip = {chip: "atmega32u4", macro: "ATmega32U4", family: "avr5", flash: 32768, ram: 2560, data: 0x100, link: ["-Tdata", "0x800100"]};
const ATTINY85: AvrChip = {chip: "attiny85", macro: "ATtiny85", family: "avr25", flash: 8192, ram: 512, data: 0x60, link: ["--pmem-wrap-around=8k"]};
const ATTINY84: AvrChip = {...ATTINY85, chip: "attiny84", macro: "ATtiny84"};
const ATTINY2313: AvrChip = {
  chip: "attiny2313", macro: "ATtiny2313", family: "avr25", libraries: "avr25/tiny-stack", flash: 2048, ram: 128, data: 0x60, link: [], compile: ["-msp8"],
};

interface BoardTarget {
  // The core's table of its pins.
  variant: string;
  // What Arduino's software calls it: a sketch can ask #ifdef ARDUINO_AVR_UNO.
  defines: string[];
  // How much of its memory a program may take: less than there is where something that loads it is in there.
  flash: number;
}
export interface AvrTarget extends BoardTarget {
  avr: AvrChip;
}

/** One of Espressif's, as its core knows it. */
interface Esp32Chip {
  // The name src/emulator/ runs it by, and the core's for it: "esp32s3".
  chip: string;
  core: string;
  ram: number;
}
export interface Esp32Target extends BoardTarget {
  esp32: Esp32Chip;
}
type Target = AvrTarget | Esp32Target;

const board = (avr: AvrChip, variant: string, name: string, flash = avr.flash, ...defines: string[]): Target => ({avr, variant, defines: [`ARDUINO_AVR_${name}`, ...defines], flash});
const usb = (product: string) => ["USB_VID=0x2341", "USB_PID=0x8037", `USB_PRODUCT="${product}"`, `USB_MANUFACTURER="Arduino"`];

// What a sketch has room for as Espressif's core divides its memory up: 1.25 MB of program, and 320 KB of
// variables, though not all of that may be asked for at once.
const ESP32: Esp32Chip = {chip: "esp32", core: "esp32", ram: 327680};
const ESP32_S3: Esp32Chip = {...ESP32, chip: "esp32-s3", core: "esp32s3"};
const ESP32_C3: Esp32Chip = {...ESP32, chip: "esp32-c3", core: "esp32c3"};
const espressif = (esp32: Esp32Chip, variant: string, name: string, ...defines: string[]): Target => ({
  esp32, variant, defines: [`ARDUINO_${name}`, `ARDUINO_BOARD="${name}"`, `ARDUINO_VARIANT="${variant}"`, ...defines], flash: 1310720,
});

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
  "esp32": espressif(ESP32, "esp32devkitv1", "ESP32_DEV"),
  "esp32-c": espressif(ESP32, "esp32", "ESP32_DEV"),
  "esp32-s3": espressif(ESP32_S3, "esp32s3", "ESP32S3_DEV"),
  "esp32-c3": espressif(ESP32_C3, "esp32c3", "ESP32C3_DEV"),
  "feather-esp32-v2": espressif(ESP32, "feather_esp32_v2", "ADAFRUIT_FEATHER_ESP32_V2"),
  "feather-huzzah32": espressif(ESP32, "feather_esp32", "FEATHER_ESP32"),
  // Its serial monitor is on the chip's own USB, not on its RX and TX.
  "feather-esp32-s3": espressif(ESP32_S3, "feather_esp32s3", "ADAFRUIT_FEATHER_ESP32S3", "ARDUINO_USB_CDC_ON_BOOT=1"),
};

/** Whether a board's programs can be compiled here. */
export const canCompile = (id: McuBoardId): boolean => id in TARGETS;

/** The kind of board it is to a library, as its maker says which it's for: none for one there's no compiler for here. */
export function kindOf(id: McuBoardId): BoardKind | undefined {
  const target = TARGETS[id];
  return target && ("avr" in target ? "avr" : "esp32");
}

/** How a board's programs are made. */
export interface Making {
  maker: Maker;
  kind: BoardKind;
  // The name src/emulator/ runs its chip by.
  chip: string;
  // How much room a program and its variables have.
  flash: number;
  ram: number;
  // Where the linker has a program begin.
  start: number;
}

/** How a board's programs are made, for a chip that runs that fast. */
export function makingOf(id: McuBoardId, mhz: number): Making | undefined {
  const target = TARGETS[id];
  if (!target) return undefined;
  const {flash} = target;
  if ("avr" in target) return {maker: new AvrMaker(target, mhz), kind: "avr", chip: target.avr.chip, flash, ram: target.avr.ram, start: 0};
  return {maker: new Esp32Maker(target, mhz), kind: "esp32", chip: target.esp32.chip, flash, ram: target.esp32.ram, start: 0x1000};
}
