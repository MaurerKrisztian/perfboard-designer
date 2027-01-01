import {getAdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {getIcDefinition} from "../../parts/ic-definitions";
import type {Terminal} from "../engine/circuit";
import {Diode, Regulator} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {junction} from "./diodes";
import {pn532, rc522} from "./cards";
import {ads1115, bme280, bmp280, mpu6050} from "./data-sensors";
import {characterLcd, oledOnSpi, oledOnTwoWires} from "./displays";
import {mcp23017, mcp3008, pcf8574} from "./expanders";
import {max7219, pixel} from "./light-chips";
import {LogicChip} from "./logic";
import {neo6m} from "./gps";
import {ds1307, ds3231, eepromChip, sdCard} from "./memories";
import {MODULE_CHIP, type ModuleWork} from "./module-work";
import {joinedPins, mainOf, type PartBuilder, type PartModel, pinsBy, type PowerRole} from "./part-builder";
import {hc05, sim800l} from "./phones";
import {dfPlayer} from "./players";
import {nrf24} from "./radios";
import {serialCable} from "./serial-cable";

// Boards and chips that only do something once a program talks to them: displays, sensors that send
// numbers, radios, clocks, memories. Here is what each is to the circuit, whether a program does or not,
// and what goes wrong first on a real board: whether each gets the supply it needs, what it takes from it,
// whether 5 V comes in where only 3.3 V may, and what holds their bus lines up. What they do as they're
// talked to is in files of their own, by what they are: displays.ts, data-sensors.ts, memories.ts (clocks
// and cards too), expanders.ts, light-chips.ts, radios.ts, cards.ts, phones.ts, serial-cable.ts, gps.ts, players.ts. One without that
// only says what it waits for.

type Volts = Float64Array;

// "CH0-3": CH0, CH1, CH2, CH3.
const list = (text = "") => text.split(" ").flatMap(word => {
  const [, letters, from, to] = /^(\D+)(\d+)-(\d+)$/.exec(word) ?? [];
  return letters ? Array.from({length: Number(to) - Number(from) + 1}, (_, i) => `${letters}${Number(from) + i}`) : word ? [word] : [];
});

interface Module {
  // Its supply's pins, the volts it takes and is mostly given, and what it takes at work, in A.
  plus: string;
  minus?: string;
  least: number;
  most: number;
  usual: number;
  amps: number;
  // Its chip runs from 3.3 V that a regulator on the board makes.
  own?: boolean;
  // The pin that says how high its outputs go, when that isn't what its chip runs from.
  levels?: string;
  // Pins with a resistor on the board up to what its chip runs from, or down to ground, in ohms.
  up?: [string, number];
  down?: [string, number];
  // Outputs that rest high, or low, until a program asks for something.
  high?: string;
  low?: string;
  // Inputs made for 3.3 V.
  low3?: string;
  // Inputs of a bare chip that have to be joined to something, and its bus lines, which want resistors
  // up to the supply.
  set?: string;
  bus?: string;
  // What it measures the voltage of, against its supply or another of its pins, and what it reads for
  // as much as that.
  reads?: {pins: string; top?: string; counts?: number};
  // The light that says it's on.
  light?: string;
  // What it does as it's talked to, what it says until then, and what there is to know about it.
  does?: ModuleWork;
  waits: string;
  note?: string;
}

const RED = "#ff3b30", GREEN = "#3dff6e";

// --- Boards, by their id in the catalog ---

const BOARDS: Record<string, Module> = {
  "oled-ssd1306-i2c": {plus: "VCC", least: 3, most: 5.5, usual: 5, amps: 0.02, own: true, up: ["SCL SDA", 4.7e3], does: oledOnTwoWires, waits: "blank: needs a program to show anything"},
  "oled-ssd1306-spi": {plus: "VCC", least: 3, most: 5.5, usual: 5, amps: 0.02, own: true, does: oledOnSpi, waits: "blank: needs a program to show anything"},
  "mpu6050-gy521": {
    plus: "VCC", least: 3, most: 5.5, usual: 5, amps: 4e-3, own: true, up: ["SCL SDA", 4.7e3], down: ["AD0", 4.7e3], light: GREEN,
    does: mpu6050, waits: "asleep: needs a program to wake it and read how it moves",
  },
  "bme280-i2c": {plus: "VIN", least: 3, most: 5.5, usual: 5, amps: 1e-3, up: ["SCL SDA", 10e3], does: bme280, waits: "needs a program to read it"},
  "bmp280-6pin": {
    plus: "VCC", least: 1.8, most: 3.6, usual: 3.3, amps: 0.5e-3, up: ["SCL SDA CSB", 10e3], down: ["SDO", 10e3], low3: "SCL SDA CSB SDO", does: bmp280, waits: "needs a program to read it",
  },
  "ads1115-module": {
    plus: "VDD", least: 2, most: 5.5, usual: 5, amps: 0.2e-3, up: ["SCL SDA ALRT", 10e3], down: ["ADDR", 10e3], reads: {pins: "A0-3"}, does: ads1115, waits: "needs a program to read it",
  },
  "ds3231-module": {plus: "VCC", least: 2.3, most: 5.5, usual: 5, amps: 3e-3, up: ["SCL SDA SQW 32K", 4.7e3], light: RED, does: ds3231, waits: "keeps time: needs a program to read it"},
  "nrf24l01": {plus: "VCC", least: 1.9, most: 3.6, usual: 3.3, amps: 0.013, does: nrf24, waits: "needs a program to send or hear anything"},
  "hc-05": {
    plus: "VCC", least: 3.6, most: 6, usual: 5, amps: 0.04, own: true, low3: "RXD", light: RED, does: hc05, waits: "waits for a phone to connect",
  },
  "gps-neo6m": {plus: "VCC", least: 3, most: 5.5, usual: 5, amps: 0.045, own: true, low3: "RX", does: neo6m, waits: "looks for its satellites"},
  "sim800l-evb": {
    plus: "5VIN", least: 4.5, most: 5.5, usual: 5, amps: 0.02, levels: "VDD", light: RED, does: sim800l, waits: "has found the network: needs a program to text or call",
    note: "takes up to 2 A for moments as it sends, which its supply has to give",
  },
  "w5500-lite": {plus: "3V3", least: 3, most: 3.6, usual: 3.3, amps: 0.13, up: ["INT RST", 10e3], waits: "answers no program: there's no network in the simulation"},
  "rc522-module": {
    plus: "3.3V", least: 2.5, most: 3.6, usual: 3.3, amps: 0.03, up: ["RST", 10e3], low3: "SDA SCK MOSI RST", light: RED, does: rc522, waits: "needs a program to look for cards",
  },
  // Its chip runs on 3.3 V, but 5 V may come in at all its pins, as its maker says: SDA and SCL have a level shifter
  // before them, and the ones for SPI 100 Ω each.
  "pn532-v3": {plus: "VCC", least: 3, most: 5.5, usual: 5, amps: 0.06, own: true, light: RED, does: pn532, waits: "needs a program to look for cards"},
  "max3232-module": {plus: "VCC", least: 3, most: 5.5, usual: 5, amps: 3e-3, light: RED, does: serialCable, waits: "nothing has come over its cable yet"},
  // It has a regulator and a level shifter for its card, so it wants 5 V. The small one has neither.
  "microsd-module": {plus: "VCC", least: 4.5, most: 5.5, usual: 5, amps: 5e-3, own: true, does: sdCard("SCK"), waits: "needs a program to read its card"},
  "microsd-mini": {plus: "3V3", least: 2.7, most: 3.6, usual: 3.3, amps: 5e-3, up: ["CS MOSI CLK MISO", 10e3], low3: "CS MOSI CLK", does: sdCard("CLK"), waits: "needs a program to read its card"},
  "dfplayer-mini": {
    plus: "VCC", least: 3.2, most: 5.5, usual: 5, amps: 0.02, own: true, up: ["IO1 IO2 ADKEY1 ADKEY2", 22e3], does: dfPlayer, waits: "ready: plays when a program tells it to, or IO2 is joined to ground for a moment",
  },
};

// --- Chips, by their id in the catalog and their type's name ---

const CHIPS: [string, RegExp, Module][] = [
  ["max7219", /MAX72(19|21)/i, {plus: "V+", least: 4, most: 5.5, usual: 5, amps: 8e-3, set: "ISET", does: max7219, waits: "dark: needs a program to light anything"}],
  ["mcp23017", /MCP23017/i, {
    plus: "VDD", minus: "VSS", least: 1.8, most: 5.5, usual: 5, amps: 1e-3, set: "A0-2 /RST", bus: "SDA SCL", does: mcp23017, waits: "its ports are all inputs: needs a program to set them",
  }],
  // Its pins start high, held up so weakly that whatever's on them can pull them down.
  ["pcf8574", /PCF8574/i, {
    plus: "VDD", minus: "VSS", least: 2.5, most: 6, usual: 5, amps: 0.1e-3, up: ["P0-7", 45e3], set: "A0-2", bus: "SDA SCL", does: pcf8574, waits: "P0 to P7 rest high, weakly: needs a program to set them",
  }],
  ["mcp3008", /MCP300[48]/i, {
    plus: "VDD", minus: "DGND AGND", least: 2.7, most: 5.5, usual: 5, amps: 0.4e-3, set: "VREF", reads: {pins: "CH0-7", top: "VREF", counts: 1023}, does: mcp3008, waits: "needs a program to read it",
  }],
  ["24lc256", /24(LC|AA|FC|C)\d+/i, {plus: "VCC", least: 2.5, most: 5.5, usual: 5, amps: 0.4e-3, set: "A0-2 WP", bus: "SDA SCL", does: eepromChip, waits: "needs a program to write and read it"}],
  ["ds1307", /DS1307/i, {plus: "VCC", least: 4.5, most: 5.5, usual: 5, amps: 1.5e-3, set: "VBAT", bus: "SDA SCL", does: ds1307, waits: "needs a program to set its time and read it"}],
];

// --- How they're built ---

// The numbers of a part's pins, by the names they have in the catalog: a person may call them anything.
type Pins = (names?: string) => number[];
const pinsOf = (labels: (string | undefined)[]): Pins => names => list(names).flatMap(name => labels.flatMap((label, i) => label === name ? [i + 1] : []));

const said = (names: string[]) => names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
const inVolts = (volts: number) => `${Number(volts.toFixed(2))} V`;

function build(b: PartBuilder, type: Module, pins: Pins) {
  if (!b.wired) return b.status(() => "not wired to anything");
  const plus = b.together(...pins(type.plus)), gnd = b.together(...pins(type.minus ?? "GND"));
  const over = (volts: Volts, pin: Terminal) => volts[pin.node] - volts[gnd.node];
  // Those of these that anything is on, by name.
  const used = (names?: string) => list(names).flatMap(name => pins(name).filter(number => b.used(number)).map(number => ({name, number, pin: b.pin(number)})));

  // What its chip runs from takes what the whole of it does.
  const logic = type.own ? b.inside() : plus;
  if (type.own) b.device(new Regulator(plus, gnd, logic, {volts: 3.3, dropout: 0.15, ohms: 0.5, limit: 0.3}));
  b.resistor(logic, gnd, (type.own ? 3.3 : type.usual) / type.amps);
  const levels = type.levels ? b.pin(pins(type.levels)[0]) : logic;
  const chip = new LogicChip(b, plus, gnd, {...MODULE_CHIP, least: type.least, most: type.most}, {idleAmps: 0, runs: levels});

  for (const [held, to] of [[type.up, logic], [type.down, gnd]] as const) {
    if (held) for (const number of pins(held[0])) if (type.does || b.used(number)) b.resistor(b.pin(number), to, held[1]);
  }
  for (const [names, to] of [[type.high, levels], [type.low, gnd]] as const) {
    for (const {name, pin} of used(names)) {
      const rests = b.resistor(pin, to, 100);
      // Two outputs on one wire, as when a TX goes to a TX, push against each other.
      b.limit("current", 0.01, volts => Math.abs(rests.current(volts)), {over: 0.1, where: `its ${name} pin`});
    }
  }
  for (const {name, pin} of used(type.low3)) {
    b.device(new Diode(pin, logic, junction(1e-10, 1, 100)));
    b.limit("voltage", 3.6, volts => over(volts, pin), {where: `its ${name} pin`});
  }
  for (const number of pins(type.set)) b.input(number);

  const {light, reads, note} = type;
  const does = type.does?.(chip, name => pins(name)[0]);
  const {says, shines} = typeof does === "function" ? {says: does, shines: undefined} : does ?? {says: undefined, shines: undefined};
  if (light) b.light("power", light, () => chip.supply.powered && (shines?.(b.circuit.time) ?? true) ? 3e-3 : 0, 3e-3);
  if (note) b.assume(note);
  const bus = used(type.bus), measured = used(reads?.pins);
  const [top = plus] = used(reads?.top).map(({pin}) => pin);
  b.status(volts => {
    if (!chip.supply.powered) return "no supply";
    const now = says?.(volts);
    const low = now ? [] : bus.filter(({pin}) => over(volts, pin) < 0.3 * over(volts, plus)).map(({name}) => name);
    if (low.length) return `${said(low)} ${low.length > 1 ? "are" : "is"} low: bus lines need a 4.7 kΩ resistor each up to the supply`;
    const counts = reads?.counts;
    const readings = measured.map(({name, pin}) => {
      const now = over(volts, pin);
      return `${name} ${inVolts(now)}${counts ? ` (${Math.max(0, Math.min(counts, Math.floor(now / Math.max(0.1, over(volts, top)) * (counts + 1))))} of ${counts})` : ""}`;
    });
    return [...(readings.length ? [readings.join(", ")] : []), now ?? type.waits].join(": ");
  });
}

const module = (type: Module, pins: Pins): PartModel => ({
  build: b => build(b, type, pins),
  power: part => {
    const pluses = pins(type.plus), minuses = pins(type.minus ?? "GND");
    return {
      takes: [{plus: mainOf(part, pluses), minus: mainOf(part, minuses), volts: type.usual, least: type.least, most: type.most}],
      passes: [...joinedPins(pluses), ...joinedPins(minuses)],
    };
  },
});

// --- What has nothing to do here ---

// A plain chip with no type: only what its supply pins are is known.
const plainPins = (part: SimPart) => pinsBy(part, {vcc: [part.pins.length, "VCC"], gnd: [part.pins.length / 2, "GND"]});
const PLAIN = {least: 2, most: 15};
const plainChip: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const at = plainPins(b.part);
    const supply = b.supply(b.pin(at.vcc), b.pin(at.gnd), PLAIN);
    b.assume("has no type, so its other pins do nothing here: put the chip it stands for in its place");
    b.status(() => supply.powered ? "on" : "no supply");
  },
  power: (part): PowerRole => {
    const at = plainPins(part);
    return {takes: [{plus: at.vcc, minus: at.gnd, volts: 5, ...PLAIN}]};
  },
};

// A crystal swings millions of times a second, far too fast to follow with the rest: only the little
// capacitance it has is here, and the chips that run by one do so by themselves.
const crystal = (from: number, to: number, ground?: number): PartModel => ({
  build(b) {
    b.stray(b.pin(from), b.pin(to), 5e-12);
    if (ground) for (const pin of [from, to]) b.stray(b.pin(pin), b.pin(ground), 22e-12);
    b.status(() => "its swing isn't worked out here: the chip on it runs all the same");
  },
});

export const MODULES: Record<string, PartModel> = {
  ...Object.fromEntries(Object.entries(BOARDS).map(([id, type]) => [id, module(type, pinsOf(getAdvancedComponentDefinition(id)?.pinLabels ?? []))])),
  "lcd-1602": characterLcd,
  "ws2812d-f5": pixel,
  "crystal-hc49": crystal(1, 2),
  "ceramic-resonator": crystal(1, 3, 2),
};

// With how many pins a chip of that name has: a board with one on it has others.
export const MODULE_CHIPS: [RegExp, PartModel, number][] = [
  ...CHIPS.map(([id, name, type]): [RegExp, PartModel, number] => {
    const {heightPin = 0, pinDescription = {}} = getIcDefinition(id) ?? {};
    return [name, module(type, pinsOf(Array.from({length: heightPin * 2}, (_, i) => pinDescription[i + 1]))), heightPin * 2];
  }),
  [/^DIP-14 Logic/i, plainChip, 14],
  [/^DIP-16 Logic/i, plainChip, 16],
];
