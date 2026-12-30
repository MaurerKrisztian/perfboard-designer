import {analogName, type Microcontroller} from "../parts/microcontrollers";
import type {SimNetlist, SimPart} from "../simulation";
import {isButton, isSwitch, outputOf, type Reached, sideOf, switchedBy, switchesLow, type WiredPin, wiredPins} from "./wiring";

// The things a sketch can work in a circuit: an LED with its pin and which way lights it, a button with
// what pressing it does, a sensor with the pins it's on. What the sketch written for a circuit is made of
// (starter.ts), and what the ready-made ones have their pins from (examples.ts).

export type Role =
  | "led" | "rgb" | "pixels" | "buzzer" | "servo" | "relay" | "motor" | "load" | "stepper" | "step-dir" | "shift" | "digits" | "max7219"
  | "button" | "switch" | "motion" | "knob" | "light" | "warmth" | "lm35"
  | "distance" | "dht" | "ds18b20" | "ir" | "encoder" | "keypad" | "lcd" | "oled" | "mpu6050" | "bme280" | "bmp280" | "clock" | "ads1115";

export interface Device {
  role: Role;
  part: SimPart;
  // The sketch's name for each pin it's on, by the device's own name for it.
  pins: Record<string, string>;
  // Lit, pressed or on while its pin is LOW.
  low?: boolean;
  // Nothing else holds its pin while it's open: the chip's own resistor has to.
  pullup?: boolean;
  // What a transistor or a driver chip switches for it, and the net that's on.
  switches?: SimPart[];
  output?: number;
  // Of one that's measured: more of it makes the reading go down.
  falls?: boolean;
}

// The parts with a role of their own that are worked by certain pins of theirs, by the catalog's id.
const MODULES: Record<string, {role: Role; needs: string[]; also?: string[]; low?: boolean}> = {
  "servo-sg90": {role: "servo", needs: ["PWM"]}, "ws2812d-f5": {role: "pixels", needs: ["DIN"]}, "relay-module": {role: "relay", needs: ["IN"], low: true},
  "hc-sr04": {role: "distance", needs: ["TRIG", "ECHO"]}, dht22: {role: "dht", needs: ["DATA"]}, dht11: {role: "dht", needs: ["DATA"]}, ds18b20: {role: "ds18b20", needs: ["DQ"]},
  "pir-hc-sr501": {role: "motion", needs: ["OUT"]}, "ir-receiver": {role: "ir", needs: ["OUT"]}, "rotary-encoder": {role: "encoder", needs: ["A", "B"], also: ["S1", "S2"]},
  "keypad-4x4": {role: "keypad", needs: ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4"]}, "keypad-3x4": {role: "keypad", needs: ["R1", "R2", "R3", "R4", "C1", "C2", "C3"]},
  "lcd-1602": {role: "lcd", needs: ["RS", "E", "D4", "D5", "D6", "D7"]}, a4988: {role: "step-dir", needs: ["STEP", "DIR"], also: ["EN"]}, drv8825: {role: "step-dir", needs: ["STEP", "DIR"], also: ["EN"]},
  "seven-segment-cc": {role: "digits", needs: ["A", "B", "C", "D", "E", "F", "G"], also: ["DP"]}, "seven-segment-ca": {role: "digits", needs: ["A", "B", "C", "D", "E", "F", "G"], also: ["DP"], low: true},
};
// Those on the I2C bus, which the board has its own two pins for.
const I2C: Record<string, Role> = {
  "oled-ssd1306-i2c": "oled", "mpu6050-gy521": "mpu6050", "bme280-i2c": "bme280", "bmp280-6pin": "bmp280", "ds3231-module": "clock", "ads1115-module": "ads1115",
};
const CHIPS: [RegExp, {role: Role; needs: string[]}][] = [
  [/^(?:SN)?74HCT?595/i, {role: "shift", needs: ["SER", "SRCLK", "RCLK"]}],
  [/^MAX72(?:19|21)/i, {role: "max7219", needs: ["DIN", "CLK", "LOAD"]}],
];

const marked = ({pin}: Reached) => pin.mark ?? pin.label ?? String(pin.pin);

/** What a microcontroller's pins work or read in its circuit, in the order of its pins. */
export function devicesOn(netlist: SimNetlist, id: string, board: Microcontroller): Device[] {
  const devices: Device[] = [];
  // What's found so far of the parts that take several pins.
  const parts = new Map<SimPart, Record<string, string>>();
  for (const wired of wiredPins(netlist, id, board)) {
    for (const reached of wired.to) {
      const {part} = reached;
      const single = singleDevice(netlist, wired, reached, board);
      if (single) devices.push(single);
      else parts.set(part, {...parts.get(part), [marked(reached)]: wired.pin});
    }
  }
  for (const [part, pins] of parts) devices.push(...moduleOf(part, pins, board));
  return withSteppers(devices);
}

function singleDevice(netlist: SimNetlist, wired: WiredPin, reached: Reached, board: Microcontroller): Device | undefined {
  const {part, pin} = reached;
  const definitionId = part.definitionId ?? "";
  const others = part.pins.filter(({net}) => net !== pin.net);
  const sides = others.map(({net}) => sideOf(netlist, net));
  const measured = analogName(board, wired.pin);
  const device = (role: Role, pins: Record<string, string>, more: Partial<Device> = {}): Device => ({role, part, pins, ...more});

  if (/^led(?:-3mm)?$|^bicolor-led/.test(definitionId)) return device("led", {A: wired.pin}, marked(reached) === "K" ? {low: true} : {});
  if (/^rgb-led/.test(definitionId) || definitionId in MODULES || definitionId in I2C) return undefined;
  if (definitionId === "buzzer" || /^speaker/.test(definitionId)) return device("buzzer", {"+": wired.pin});
  if (isButton(part) || isSwitch(part)) {
    const [ground, supply] = [sides.includes("ground"), sides.includes("positive")];
    // Between two of the chip's own pins it's one of a matrix.
    if (!ground && !supply) return undefined;
    return device(isButton(part) ? "button" : "switch", {pin: wired.pin}, ground && !supply ? {low: true, ...(wired.pulled ? {} : {pullup: true})} : {});
  }
  if (measured) {
    if (/^(?:potentiometer|trimmer|horizontal-trimmer)/.test(definitionId) && (pin.mark === "W" || pin.pin === 2)) return device("knob", {W: measured});
    if (definitionId === "lm35" && pin.mark === "OUT") return device("lm35", {OUT: measured});
    const role = /^(?:ldr|photodiode|phototransistor)$/.test(definitionId) ? "light" : definitionId === "thermistor" ? "warmth" : undefined;
    // Its other end at ground: the more light, the lower the voltage across it.
    if (role) return device(role, {pin: measured}, sides.includes("ground") ? {falls: true} : {});
  }
  const switches = switchedBy(netlist, reached);
  if (switches.length) {
    const is = (what: RegExp) => switches.some(item => what.test(item.definitionId ?? ""));
    const role = is(/^(?:buzzer|speaker)/) ? "buzzer" : is(/^dc-motor/) ? "motor" : is(/relay/) ? "relay" : is(/^led(?:-3mm)?$/) ? "led" : "load";
    return device(role, {in: wired.pin}, {switches, output: outputOf(netlist, reached)?.net, ...(switchesLow(netlist, reached) ? {low: true} : {})});
  }
  return undefined;
}

function moduleOf(part: SimPart, pins: Record<string, string>, board: Microcontroller): Device[] {
  const id = part.definitionId ?? "";
  if (/^rgb-led/.test(id)) return ["R", "G", "B"].some(pin => pins[pin]) ? [{role: "rgb", part, pins, ...(id === "rgb-led-anode" ? {low: true} : {})}] : [];
  const bus = I2C[id];
  if (bus) {
    const [sda, scl] = board.buses.i2c ?? [];
    return pins.SDA === sda && pins.SCL === scl ? [{role: bus, part, pins}] : [];
  }
  const known = MODULES[id] ?? CHIPS.find(([name]) => part.kind === "ic" && name.test(part.name))?.[1];
  if (!known?.needs.every(pin => pins[pin])) return [];
  return [{role: known.role, part, pins, ...("low" in known && known.low ? {low: true} : {})}];
}

// A small stepper's four coils on a driver chip's outputs are one motor, not four loads.
function withSteppers(devices: Device[]): Device[] {
  const steppers = new Map<SimPart, Record<string, string>>();
  const others = devices.filter(({switches, output, pins}) => {
    const motor = switches?.find(({definitionId}) => definitionId === "stepper-28byj48");
    const coil = motor?.pins.find(({net, mark}) => net === output && mark !== "+5V")?.mark;
    if (!motor || !coil) return true;
    steppers.set(motor, {...steppers.get(motor), [coil]: pins.in});
    return false;
  });
  const whole = [...steppers].filter(([, pins]) => ["BLU", "PNK", "YEL", "ORG"].every(coil => pins[coil]));
  return [...others, ...whole.map(([part, pins]): Device => ({role: "stepper", part, pins}))];
}
