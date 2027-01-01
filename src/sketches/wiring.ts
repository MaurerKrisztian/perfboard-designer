import {ledColorLabel} from "../parts/component-definitions";
import {mcuPinName, type Microcontroller} from "../parts/microcontrollers";
import {ledColorOf, type SimNetlist, type SimPart, type SimPin} from "../simulation";

// What's wired to each pin of a microcontroller, as a person would say it: "LED D1 (red), through R1". For
// the pins the program editor offers while typing, and for the sketch it writes for a circuit
// (starter.ts).

/** Something a pin goes to. */
export interface Reached {
  part: SimPart;
  // Its pin there.
  pin: SimPin;
  // The resistors between, the nearest first.
  through: SimPart[];
}

export interface WiredPin {
  // What a sketch calls it ("9", "A0"), and its name on the part ("D9").
  pin: string;
  name: string;
  net: number;
  to: Reached[];
  // The side of the supply a resistor of its own holds it at.
  pulled?: "positive" | "ground";
  // The side it's joined to straight, so there's nothing for a program to do with it.
  tied?: "positive" | "ground";
}

const isSeries = ({definitionId}: SimPart) => definitionId === "resistor";
/** The side of the supply a net is, if it's one. */
export const sideOf = ({nets}: SimNetlist, net: number) => {
  const level = nets[net].rail?.level;
  return level === "positive" ? "positive" : level ? "ground" : undefined;
};

/** Each pin of a part that a program can use, in the order it has them, with what's on it. */
export function wiredPins(netlist: SimNetlist, id: string, board: Microcontroller): WiredPin[] {
  const own = netlist.parts.findIndex(part => part.id === id);
  if (own < 0) return [];
  const pins = new Map<string, WiredPin>();
  for (const {mark, label, net} of netlist.parts[own].pins) {
    const name = mcuPinName(mark ?? label ?? "");
    const names = board.pins.get(name);
    if (!names || names.sketch === "AREF") continue;
    const wired: WiredPin = {pin: names.sketch, name, net, to: [], ...(sideOf(netlist, net) ? {tied: sideOf(netlist, net)} : {})};
    if (!wired.tied) follow(netlist, own, net, [], wired);
    // Some have two pins for one of the chip's: the one something's on counts.
    if (!pins.get(names.chip)?.to.length) pins.set(names.chip, wired);
  }
  return [...pins.values()];
}

function follow(netlist: SimNetlist, own: number, net: number, through: SimPart[], found: WiredPin) {
  for (const [index, at] of netlist.nets[net].pins) {
    const part = netlist.parts[index];
    if (index === own || through.includes(part)) continue;
    if (!isSeries(part)) {
      found.to.push({part, pin: part.pins[at], through});
      continue;
    }
    const beyond = part.pins.find(pin => pin.net !== net)?.net;
    if (beyond === undefined) continue;
    const side = sideOf(netlist, beyond);
    if (side) {
      if (!through.length) found.pulled = side;
    } else if (through.length < 2) {
      follow(netlist, own, beyond, [...through, part], found);
    }
  }
}

const isTransistor = ({definitionId = ""}: SimPart) => /^(?:power-)?transistor|^mosfet/.test(definitionId);

// Where what an input switches comes out: a transistor's third pin, the two others being its input and the
// supply's; a driver chip's output of the same number.
export function outputOf(netlist: SimNetlist, {part, pin}: Reached): SimPin | undefined {
  if (isTransistor(part)) return part.pins.find(other => other.net !== pin.net && !sideOf(netlist, other.net));
  const channel = part.kind === "ic" && /^(?:ULN|L293|SN754|DRV|TC4427)/i.test(part.name) ? /^(?:IN)?([1-8])[AB]?$/.exec(pin.mark ?? "")?.[1] : undefined;
  return channel === undefined ? undefined : part.pins.find(({mark = ""}) => new RegExp(`^(?:OUT${channel}|${channel}[CY])$`).test(mark));
}

/** Whether what a transistor switches is on while its input is low: it's between the supply and that. */
export function switchesLow(netlist: SimNetlist, reached: Reached): boolean {
  const {part, pin} = reached;
  const output = outputOf(netlist, reached);
  if (!isTransistor(part) || !/^[CD]$/.test(output?.mark ?? "")) return false;
  return part.pins.some(other => other.net !== pin.net && other !== output && sideOf(netlist, other.net) === "positive");
}

/** What a transistor or a driver chip switches when what's at its input goes on: the parts on its output. */
export function switchedBy(netlist: SimNetlist, reached: Reached): SimPart[] {
  const {part} = reached;
  const output = outputOf(netlist, reached);
  if (!output) return [];
  const reach = new Set<SimPart>();
  const visit = (net: number, depth: number) => {
    if (sideOf(netlist, net)) return;
    for (const [index] of netlist.nets[net].pins) {
      const found = netlist.parts[index];
      if (found === part || reach.has(found) || /diode|capacitor/.test(found.definitionId ?? "")) continue;
      if (isSeries(found) && depth < 2) found.pins.forEach(other => other.net !== net && visit(other.net, depth + 1));
      else if (!isSeries(found)) reach.add(found);
    }
  };
  visit(output.net, 0);
  return [...reach];
}

// --- In words ---

const PLAIN: Record<string, string> = {
  led: "LED", "led-3mm": "LED", "rgb-led-cathode": "RGB LED", "rgb-led-anode": "RGB LED", "ws2812d-f5": "WS2812 LED", buzzer: "buzzer", "speaker-28": "speaker", "speaker-40": "speaker",
  potentiometer: "potentiometer", trimmer: "trimmer", "horizontal-trimmer": "trimmer", "potentiometer-dual": "potentiometer", ldr: "light sensor", thermistor: "thermistor", lm35: "LM35",
  "servo-sg90": "servo", "rotary-encoder": "encoder", "hc-sr04": "HC-SR04", dht22: "DHT22", dht11: "DHT11", ds18b20: "DS18B20", "pir-hc-sr501": "motion sensor", "ir-receiver": "IR receiver",
  "oled-ssd1306-i2c": "OLED", "oled-ssd1306-spi": "OLED", "lcd-1602": "LCD", "mpu6050-gy521": "MPU6050", "bme280-i2c": "BME280", "bmp280-6pin": "BMP280", "ds3231-module": "DS3231",
  "ads1115-module": "ADS1115", "relay-module": "relay", "dc-motor-130": "motor", "stepper-28byj48": "stepper motor", "keypad-4x4": "keypad", "keypad-3x4": "keypad", photodiode: "photodiode",
  phototransistor: "phototransistor", "electret-mic": "microphone", transistor: "transistor", mosfet: "MOSFET", "reed-switch": "reed switch", "limit-switch": "limit switch", nrf24l01: "nRF24L01",
  "rc522-module": "RC522", "pn532-v3": "PN532", "max485-module": "RS-485 module", "max3232-module": "RS-232 module",
};
const BUTTONS = /^(?:push-button|tactile|panel-button|footswitch)/;
const SWITCHES = /^(?:slide-switch|toggle|latching|rocker|dip-switch)/;
export const isButton = ({definitionId = ""}: SimPart) => BUTTONS.test(definitionId) || definitionId === "reed-switch" || definitionId === "limit-switch";
export const isSwitch = ({definitionId = ""}: SimPart) => SWITCHES.test(definitionId);

/** What a part is, in a word or two: "LED", "button". */
export function plainName(part: SimPart): string {
  const id = part.definitionId ?? "";
  if (PLAIN[id]) return PLAIN[id];
  if (BUTTONS.test(id)) return "button";
  if (SWITCHES.test(id)) return "switch";
  if (/^seven-segment/.test(id)) return "7-segment display";
  if (/^bicolor/.test(id)) return "two-color LED";
  // A chip by its number alone: "74HC595 Shift Register" is a 74HC595.
  return (part.kind === "ic" ? /^\S*\d\S*/.exec(part.name)?.[0] : undefined) ?? part.name.replace(/\s*\(.*$/, "");
}

/** An LED's color by its name; nothing for another part, or a color nobody has a name for. */
export function colorSaid({definitionId = "", color = ""}: SimPart): string | undefined {
  if (!color || !/^led(?:-|$)/.test(definitionId)) return undefined;
  const label = ledColorLabel(color).toLowerCase();
  return /^[a-z]+$/.test(label) ? label : ledColorOf(color);
}

/** A part, by its ref and what it is: "LED D1 (red)". */
export function partSaid(part: SimPart): string {
  const color = colorSaid(part);
  return `${plainName(part)} ${part.ref}${color ? ` (${color})` : ""}`;
}

/** What a pin goes to, in a line; nothing for a pin with nothing on it. */
export function wiredTo(netlist: SimNetlist, {to, tied, pulled}: WiredPin): string | undefined {
  if (tied) return tied === "ground" ? "ground" : "the supply";
  const said = to.map(reached => {
    const {part, pin, through} = reached;
    const switched = switchedBy(netlist, reached);
    // Which pin of it, where that says something.
    const at = part.pins.length > 2 && !isButton(part) && !isSwitch(part) ? pin.mark ?? pin.label : undefined;
    const pinSaid = at && !/^(?:W|\d+)$/.test(at) ? ` ${at}` : "";
    if (switched.length) return `${partSaid(part)}${isTransistor(part) ? "" : pinSaid}, which switches ${switched.map(partSaid).join(" and ")}`;
    return `${partSaid(part)}${pinSaid}${through.length ? `, through ${through.map(({ref}) => ref).join(" and ")}` : ""}`;
  });
  // The same part by two of its pins is one thing.
  const all = [...new Set(said)].slice(0, 3);
  if (!all.length) return pulled ? `a resistor to ${pulled === "ground" ? "ground" : "the supply"}` : undefined;
  return all.join(", ");
}
