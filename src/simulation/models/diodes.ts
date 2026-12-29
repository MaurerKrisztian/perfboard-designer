import {ledColorLabel} from "../../parts/component-definitions";
import {Diode, type JunctionSpec, THERMAL_VOLTAGE} from "../engine/devices";
import type {Terminal} from "../engine/circuit";
import type {SimPart} from "../netlist/netlist";
import {shinesInfrared} from "./infrared";
import type {PartBuilder, PartModel, PowerRole} from "./part-builder";
import {pinNamed} from "./part-builder";
import {ohmsOf, unread, voltsOf, wattsOf} from "./values";

// What lets current through one way: diodes, Zeners, bridges, and what lights as it does.

/** A junction by its saturation current, as SPICE models give one. */
export const junction = (saturation: number, n: number, ohms: number): JunctionSpec => ({volts: 0, amps: saturation, n, ohms});

interface DiodeType {
  junction: JunctionSpec;
  // The most it carries, and the most it holds back.
  amps: number;
  reverse: number;
}

const SIGNAL: DiodeType = {junction: junction(2.52e-9, 1.752, 0.568), amps: 0.2, reverse: 100};
const rectifier = (reverse: number): DiodeType => ({junction: junction(14.11e-9, 1.984, 0.034), amps: 1, reverse});
const POWER: DiodeType = {junction: junction(63e-9, 1.8, 0.012), amps: 3, reverse: 400};
const GERMANIUM: DiodeType = {junction: junction(2e-7, 1.3, 7), amps: 0.05, reverse: 60};
const schottky = (n: number, reverse: number, amps = 1): DiodeType => ({junction: junction(3.17e-5 * amps, n, 0.051 / amps), amps, reverse});
const SMALL_SCHOTTKY: DiodeType = {junction: junction(2.1e-7, 1.02, 2), amps: 0.2, reverse: 30};
const RECTIFIER_VOLTS = [50, 100, 200, 400, 600, 800, 1000];
// The letters a surface-mount rectifier says the same with: S1M, RS1J.
const RECTIFIER_LETTERS = "ABDGJKM";

// A diode by the type its value names.
function diodeType(value: string | undefined): DiodeType | undefined {
  const name = (value ?? "").toUpperCase().replace(/[\s-]/g, "");
  const plain = /(?:1N|UF|EM|SM|M)400([1-7])|^M([1-7])$/.exec(name);
  if (plain) return rectifier(RECTIFIER_VOLTS[Number(plain[1] ?? plain[2]) - 1]);
  const flat = /^[URE]?S1([ABDGJKM])$/.exec(name);
  if (flat) return rectifier(RECTIFIER_VOLTS[RECTIFIER_LETTERS.indexOf(flat[1])]);
  const small = /(?:1N|B|SM)58(17|18|19)/.exec(name);
  if (small) return {17: schottky(1.2, 20), 18: schottky(1.28, 30), 19: schottky(1.373, 40)}[small[1]];
  if (/1N582[0-2]|SR3\d\d|SB3\d\d|S[SK]3\d/.test(name)) return schottky(1.25, 40, 3);
  if (/SR1\d\d|SB1\d\d|S[SK]1\d/.test(name)) return schottky(1.373, 40);
  if (/BAT\d\d|1N5711|1N6263/.test(name)) return SMALL_SCHOTTKY;
  if (/1N34|1N60|1N270|OA\d\d|AA1\d\d/.test(name)) return GERMANIUM;
  if (/1N540\d|BY\d{3}/.test(name)) return POWER;
  if (/FR10\d|HER10\d|BA159/.test(name)) return rectifier(1000);
  if (/1N4148|1N914|1N4448|1N415\d|BAV\d\d|BAS\d\d|LL4148|1SS?\d{3}/.test(name)) return SIGNAL;
  return undefined;
}

/** A diode of a type, with what it takes. */
export function addDiode(b: PartBuilder, anode: Terminal, cathode: Terminal, type: DiodeType, where?: string): Diode {
  // Held back past what it's made for, it breaks down.
  const item = b.device(new Diode(anode, cathode, type.junction, {volts: type.reverse * 1.2, amps: 1e-3, n: 4, ohms: 1}));
  b.stray(anode, cathode, 10e-12);
  b.limit("current", type.amps, volts => item.current(0, volts), {where});
  b.limit("reverse", type.reverse, volts => volts[cathode.node] - volts[anode.node], {where});
  return item;
}

export const RECTIFIER = rectifier(1000);

function diode(b: PartBuilder, usual: DiodeType, usualName: string) {
  const {value} = b.part;
  const type = diodeType(value);
  // Drawn as any diode, but valued as a Zener: it's that Zener.
  const held = type ? undefined : zenerType(value, false);
  if (held) return addZener(b, held);
  if (!type) b.assume(`is taken as a ${usualName}, ${value ? unread(value) : "as it has no type"}`);
  addDiode(b, b.pin(1), b.pin(2), type ?? usual);
}

// --- Zeners ---

interface ZenerType {
  volts: number;
  watts: number;
  // The current it has that voltage at.
  amps: number;
}

const E24_FROM_3V3 = [3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1, 10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91, 100];
const FROM_1N5221 = [2.4, 2.5, 2.7, 2.8, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6, 6.2, 6.8, 7.5, 8.2, 8.7, 9.1, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 25, 27, 28, 30, 33];

// The current each family's voltage is measured at: a quarter of what a 1 W one takes, 20 mA (less
// over 12 V) for the 1N52xx, 5 mA for the small ones from Europe.
const by1W = (volts: number): ZenerType => ({volts, watts: 1, amps: 0.25 / volts});
const byHalfW = (volts: number): ZenerType => ({volts, watts: 0.5, amps: volts <= 12 ? 0.02 : 0.125 / volts});

// A Zener by its type, or, with `anyVolts`, by the voltage its value says.
function zenerType(value: string | undefined, anyVolts = true): ZenerType | undefined {
  const name = value ?? "";
  const one = E24_FROM_3V3[Number(/1N47(\d\d)/i.exec(name)?.[1]) - 28];
  if (one) return by1W(one);
  const half = FROM_1N5221[Number(/(?:1N|MM[SB]Z)52(\d\d)/i.exec(name)?.[1]) - 21];
  if (half) return byHalfW(half);
  // "BZX79-C12", "BZX55C5V1", "ZPD5.1".
  const marked = /(BZ[A-Z]\d\d|Z[DFMPT][A-Z]?|TZX)-?[ABCF]?\s*(\d+)(?:[V.](\d+))?/i.exec(name);
  if (marked) {
    const volts = Number(`${marked[2]}.${marked[3] ?? 0}`);
    return /BZ[XV]85|ZPY/i.test(marked[1]) ? {...by1W(volts), watts: 1.3} : {volts, watts: 0.5, amps: volts > 27 ? 2e-3 : 5e-3};
  }
  const volts = anyVolts ? voltsOf(name) ?? ohmsOf(name) : /zener/i.test(name) ? voltsOf(name) : undefined;
  return volts ? {...byHalfW(volts), watts: wattsOf(name) ?? 1} : undefined;
}

// Below about 5 V a Zener gives way little by little, and above 6 V all at once: how much more voltage
// its current takes for each e times more. In series with that it has a resistance, which goes up with
// its voltage and down with its size.
const zenerKnee = (volts: number) => 0.03 + 0.22 / (1 + (volts / 5.2) ** 16);
const zenerOhms = ({volts, watts}: ZenerType) => (volts < 6 ? 1 + 1.1 * Math.max(0, 5.1 - volts) : 0.7 + 0.022 * (volts ** 2 - 36)) / watts;

function addZener(b: PartBuilder, type: ZenerType) {
  const [anode, cathode] = [b.pin(1), b.pin(2)];
  const {volts, amps, watts} = type;
  const ohms = zenerOhms(type);
  const item = b.device(new Diode(anode, cathode, junction(1e-9, 1.6, 0.1), {volts: volts - amps * ohms, amps, n: zenerKnee(volts) / THERMAL_VOLTAGE, ohms}));
  b.stray(anode, cathode, 100e-12);
  b.limit("power", watts, now => Math.abs(item.current(0, now) * (now[anode.node] - now[cathode.node])));
}

function zener(b: PartBuilder) {
  const {value} = b.part;
  const known = zenerType(value);
  const plain = known ? undefined : diodeType(value);
  if (plain) return void addDiode(b, b.pin(1), b.pin(2), plain);
  if (!known) b.assume(`is taken as a 5.1 V Zener (1N4733A), ${unread(value)}`);
  addZener(b, known ?? by1W(5.1));
}

// --- LEDs ---

export type LedColor = "infrared" | "red" | "orange" | "yellow" | "green" | "blue" | "white" | "violet";

// By colour: what it takes to light one goes up from infrared to blue, and white ones are blue ones
// under a phosphor.
const LED_TYPES: Record<LedColor, {junction: JunctionSpec; glow: string}> = {
  infrared: {junction: {volts: 1.1, amps: 1e-3, n: 1.6, ohms: 2}, glow: "#7a1f2b"},
  red: {junction: {volts: 1.65, amps: 1e-3, n: 2, ohms: 7}, glow: "#ff3b30"},
  orange: {junction: {volts: 1.7, amps: 1e-3, n: 2, ohms: 7}, glow: "#ff8a1f"},
  yellow: {junction: {volts: 1.75, amps: 1e-3, n: 2, ohms: 8}, glow: "#ffd52e"},
  green: {junction: {volts: 1.85, amps: 1e-3, n: 2.1, ohms: 8}, glow: "#3dff6e"},
  blue: {junction: {volts: 2.65, amps: 1e-3, n: 3, ohms: 12}, glow: "#4d8dff"},
  white: {junction: {volts: 2.65, amps: 1e-3, n: 3, ohms: 12}, glow: "#f2f6ff"},
  violet: {junction: {volts: 2.75, amps: 1e-3, n: 3, ohms: 12}, glow: "#a86bff"},
};

const LED_WORDS: [RegExp, LedColor][] = [
  [/infra|(^|\W)ir(\W|$)/, "infrared"], [/white|rgb/, "white"], [/orange|amber/, "orange"], [/yellow/, "yellow"], [/green|cyan|teal/, "green"],
  [/violet|purple|uv|pink|magenta/, "violet"], [/blue/, "blue"], [/red/, "red"],
];

/** An LED's kind from the colour it's given: a name, or any CSS colour by its hue. */
export function ledColorOf(...said: (string | undefined)[]): LedColor | undefined {
  for (const text of said) {
    if (!text) continue;
    const named = LED_WORDS.find(([word]) => word.test(ledColorLabel(text).toLowerCase()));
    if (named) return named[1];
    const hex = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(text.trim());
    if (!hex) continue;
    const [r, g, b] = hex.slice(1).map(part => parseInt(part, 16) / 255);
    const most = Math.max(r, g, b), least = Math.min(r, g, b);
    if (most - least < 0.2) return "white";
    const hue = 60 * (most === r ? ((g - b) / (most - least) + 6) % 6 : most === g ? (b - r) / (most - least) + 2 : (r - g) / (most - least) + 4);
    if (hue < 18 || hue >= 340) return "red";
    if (hue < 42) return "orange";
    if (hue < 70) return "yellow";
    if (hue < 185) return "green";
    return hue < 255 ? "blue" : "violet";
  }
  return undefined;
}

// Most small LEDs are as bright as they're meant to be at 20 mA, and burn out not far above 30.
const LED_NOMINAL = 0.02;
const LED_MOST = 0.03;
// They're made to hold back 5 V, and give way somewhere past 30: what a coil beside one gets it to.
const LED_BREAKDOWN: JunctionSpec = {volts: 35, amps: 1e-3, n: 4, ohms: 10};

// What gets past one that isn't conducting, by its surface and its case: next to nothing, but enough that
// the charge left on one cut off from everything (by a relay, a switch) is gone in a second. A board's
// input with nothing but an LED on it still floats (boards.ts's `STRAY_AMPS`).
const LED_LEAK_OHMS = 10e9;

/** One LED between two terminals, lighting as `id`. */
export function addLed(b: PartBuilder, anode: Terminal, cathode: Terminal, color: LedColor, id: string, {glow, where}: {glow?: string; where?: string} = {}) {
  const type = LED_TYPES[color];
  const item = b.device(new Diode(anode, cathode, type.junction, LED_BREAKDOWN));
  b.stray(anode, cathode, 20e-12);
  b.resistor(anode, cathode, LED_LEAK_OHMS);
  b.light(id, glow ?? type.glow, volts => Math.max(0, item.current(0, volts)), LED_NOMINAL);
  b.limit("current", LED_MOST, volts => item.current(0, volts), {over: 0.05, where, led: true});
  b.limit("reverse", 5, volts => volts[cathode.node] - volts[anode.node], {over: 0.01, where});
  if (color === "infrared") shinesInfrared(b, anode, cathode, type.junction.volts);
  return item;
}

function led(b: PartBuilder) {
  const {part} = b;
  const color = ledColorOf(part.color, part.value);
  if (!color) b.assume("is taken as a red LED, as it has no colour");
  // Pin 1 is its cathode. One coloured by hand glows in that colour.
  const own = /^#[\da-f]{6}$/i.exec(part.color ?? "")?.[0];
  addLed(b, b.pin(2), b.pin(1), color ?? "red", "led", own ? {glow: own} : {});
}

function rgbLed(b: PartBuilder) {
  const {part} = b;
  const cathode = pinNamed(part, "K");
  const common = b.pin(cathode ?? pinNamed(part, "A") ?? 2);
  for (const [name, color] of [["R", "red"], ["G", "green"], ["B", "blue"]] as const) {
    const pin = b.pin(pinNamed(part, name) ?? 1);
    // A modern RGB LED's green is as hard to light as its blue.
    const [anode, k] = cathode ? [pin, common] : [common, pin];
    addLed(b, anode, k, color === "green" ? "white" : color, name, {glow: LED_TYPES[color].glow, where: `its ${color} LED`});
  }
}

const SEGMENTS = ["A", "B", "C", "D", "E", "F", "G", "DP"];

// A digit's segments, each an LED to the digit's common pins.
function sevenSegment(b: PartBuilder, commons: number[], commonCathode: boolean) {
  const {part} = b;
  const color = ledColorOf(part.color, part.value) ?? "red";
  const several = commons.length > 1 && pinNamed(part, "DG1") !== undefined;
  // One digit's two common pins are joined inside.
  if (!several) for (const other of commons.slice(1)) b.contact(b.pin(commons[0]), b.pin(other), true);
  (several ? commons : commons.slice(0, 1)).forEach((pin, digit) => {
    for (const name of SEGMENTS) {
      const segment = b.pin(pinNamed(part, name) ?? 1);
      const [anode, cathode] = commonCathode ? [segment, b.pin(pin)] : [b.pin(pin), segment];
      const id = several ? `${digit + 1}${name}` : name;
      addLed(b, anode, cathode, color, id, {where: `segment ${id}`});
    }
  });
}

const DIGITS = ["DG1", "DG2", "DG3", "DG4"];
const digitPins = (b: PartBuilder) => DIGITS.map(name => pinNamed(b.part, name) ?? 1);

function barGraph(b: PartBuilder) {
  const color = ledColorOf(b.part.color, b.part.value) ?? "red";
  for (let bar = 1; bar <= 10; bar++) {
    addLed(b, b.pin(pinNamed(b.part, `A${bar}`) ?? bar), b.pin(pinNamed(b.part, `K${bar}`) ?? 21 - bar), color, `${bar}`, {where: `bar ${bar}`});
  }
}

function bridge(b: PartBuilder) {
  const [plus, minus, ac1, ac2] = [1, 2, 3, 4].map(pin => b.pin(pin));
  for (const [anode, cathode] of [[ac1, plus], [ac2, plus], [minus, ac1], [minus, ac2]]) addDiode(b, anode, cathode, RECTIFIER);
}

const oneWay = (): PowerRole => ({passes: [[1, 2, "one-way"]], oneWay: [[1, 2]]});

// Which way current goes through LEDs that share a pin: from each of the others to a common cathode,
// or from a common anode to each of them.
const lit = (names: string[], commons: string[], commonCathode: boolean) => (part: SimPart): PowerRole => {
  const pinsOf = (wanted: string[]) => part.pins.filter(({label, mark}) => wanted.includes(label ?? "") || wanted.includes(mark ?? "")).map(({pin}) => pin);
  const ends = pinsOf(commons);
  return {oneWay: pinsOf(names).flatMap(pin => ends.map((end): [number, number] => commonCathode ? [pin, end] : [end, pin]))};
};

function bicolor(b: PartBuilder) {
  const [red, green] = b.part.definitionId === "bicolor-led-2" ? [[1, 2], [2, 1]]
    : b.part.definitionId === "bicolor-led-ca" ? [[2, 1], [2, 3]] : [[1, 2], [3, 2]];
  addLed(b, b.pin(red[0]), b.pin(red[1]), "red", "R", {where: "its red LED"});
  addLed(b, b.pin(green[0]), b.pin(green[1]), "green", "G", {where: "its green LED"});
}

function suppressor(b: PartBuilder) {
  const volts = voltsOf(b.part.value);
  b.assume(`uses a ${volts || 12} V breakdown knee. Surge energy isn't modelled`);
  addZener(b, by1W(volts || 12));
}

export const DIODES: Record<string, PartModel> = {
  "diode": {build: b => diode(b, RECTIFIER, "1N4007"), power: oneWay},
  "schottky-diode": {build: b => diode(b, schottky(1.373, 40), "1N5819"), power: oneWay},
  "zener-diode": {build: zener, power: () => ({oneWay: [[2, 1]]})},
  "tvs-diode": {build: suppressor, power: () => ({oneWay: [[2, 1]]})},
  "ir-led": {build: b => { addLed(b, b.pin(2), b.pin(1), "infrared", "led"); }, power: () => ({oneWay: [[2, 1]]})},
  "bicolor-led-2": {build: bicolor},
  "bicolor-led-cc": {build: bicolor, power: lit(["R", "G"], ["K"], true)},
  "bicolor-led-ca": {build: bicolor, power: lit(["R", "G"], ["A"], false)},
  "led": {build: led},
  "led-3mm": {build: led},
  "rgb-led-cathode": {build: rgbLed, power: lit(["R", "G", "B"], ["K"], true)},
  "rgb-led-anode": {build: rgbLed, power: lit(["R", "G", "B"], ["A"], false)},
  "seven-segment-cc": {build: b => sevenSegment(b, [3, 8], true), power: lit(SEGMENTS, ["CC"], true)},
  "seven-segment-ca": {build: b => sevenSegment(b, [3, 8], false), power: lit(SEGMENTS, ["CA"], false)},
  "seven-segment-4-cc": {build: b => sevenSegment(b, digitPins(b), true), power: lit(SEGMENTS, DIGITS, true)},
  "seven-segment-4-ca": {build: b => sevenSegment(b, digitPins(b), false), power: lit(SEGMENTS, DIGITS, false)},
  "led-bargraph-10": {build: barGraph, power: () => ({oneWay: Array.from({length: 10}, (_, i): [number, number] => [i + 1, 20 - i])})},
  "bridge-rectifier": {build: bridge, power: () => ({passes: [[3, 1, "one-way"], [4, 1, "one-way"]], oneWay: [[3, 1], [4, 1], [2, 3], [2, 4]]})},
};
