import type {Rv32Speed} from "./cpu";

// What the chips of the 32-bit boards are like, as far as a sketch can tell: how much memory they have, how
// fast they are, and how they measure a voltage. From their data sheets, and from what's been measured of
// their Arduino cores.

export interface Rv32Chip {
  // How much memory for variables a sketch has, in bytes.
  ram: number;
  speed: Rv32Speed;
  // How long analogRead() takes, in s, and the voltage it measures up to: its supply's, if there's none.
  sample: number;
  reference?: number;
  // Whether its own resistors pull an I2C bus up, as its core sets them.
  pullsUp?: boolean;
  // Where the registers of its pins are (registers.ts).
  pins?: number;
  // A program that crashed starts again by itself, having said so on its serial port.
  restarts?: "esp32" | "esp8266";
}

// Those without a unit for numbers with a point in them, and without one for divisions.
const PLAIN = {divide: 40, single: 70, double: 130};
const KB = 1024;

export const RV32_CHIPS: Record<string, Rv32Chip> = {
  samd21: {ram: 32 * KB, speed: {...PLAIN, step: 1.5}, sample: 420e-6},
  samd51: {ram: 192 * KB, speed: {step: 2, divide: 6, single: 1, double: 70}, sample: 25e-6},
  nrf52840: {ram: 232 * KB, speed: {step: 1.25, divide: 6, single: 1, double: 70}, sample: 10e-6, reference: 3.6, pullsUp: true},
  imxrt1062: {ram: 512 * KB, speed: {step: 7, divide: 6, single: 0, double: 2}, sample: 17e-6, pullsUp: true},
  stm32f103: {ram: 20 * KB, speed: {step: 1.25, divide: 6, single: 40, double: 80}, sample: 50e-6},
  stm32f411: {ram: 128 * KB, speed: {step: 1.5, divide: 6, single: 1, double: 60}, sample: 40e-6},
  rp2040: {ram: 256 * KB, speed: {step: 2, divide: 10, single: 60, double: 90}, sample: 5e-6, pullsUp: true},
  // Its own is 1 V; the boards have a divider in front of it.
  esp8266: {ram: 80 * KB, speed: {step: 1.5, divide: 40, single: 50, double: 90}, sample: 80e-6, reference: 3.2, pullsUp: true, restarts: "esp8266"},
  esp32: {ram: 320 * KB, pins: 0x3ff44000, speed: {step: 3.5, divide: 6, single: 2, double: 60}, sample: 60e-6, reference: 3.3, pullsUp: true, restarts: "esp32"},
  "esp32-s3": {ram: 320 * KB, pins: 0x60004000, speed: {step: 3.5, divide: 6, single: 2, double: 60}, sample: 60e-6, reference: 3.3, pullsUp: true, restarts: "esp32"},
  "esp32-c3": {ram: 320 * KB, pins: 0x60004000, speed: {step: 2.5, divide: 10, single: 45, double: 80}, sample: 60e-6, reference: 3.3, pullsUp: true, restarts: "esp32"},
};
