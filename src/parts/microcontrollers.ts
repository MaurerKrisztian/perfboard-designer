// What takes a program: the dev boards and bare microcontrollers among the parts, which pin of its chip
// each pin of one is, and what a sketch calls it. The one place that says so: the program editor, the
// simulator (src/simulation/models/boards.ts, which has what the pins are like) and the compiler
// (src/arduino/, which has what each board's programs are made with) all go by it.

export type McuBoardId =
  | "uno" | "nano" | "pro-mini" | "mega" | "micro" | "pro-micro" | "feather-32u4"
  | "atmega328p" | "attiny85" | "attiny84" | "attiny2313"
  | "nano-33-iot" | "xiao" | "feather-m0" | "feather-m4" | "feather-nrf52840" | "teensy-40" | "blue-pill" | "black-pill"
  | "pico" | "feather-rp2040" | "nodemcu" | "d1-mini" | "esp-01"
  | "esp32" | "esp32-c" | "esp32-s3" | "esp32-c3" | "feather-esp32-v2" | "feather-huzzah32" | "feather-esp32-s3";

/** A pin a program can use. */
export interface McuPinNames {
  // The chip's own name for it: "PB5"; on the 32-bit boards its number, "25".
  chip: string;
  // What a sketch calls it: "13", "A0", "PB12".
  sketch: string;
}

/** A board or chip that runs programs. */
export interface Microcontroller {
  id: McuBoardId;
  // Its name, to say.
  name: string;
  // Which chip is on it, to say.
  chip: string;
  // How fast its chip may run, in MHz, the usual one first.
  clocks: number[];
  // Its pins a program can use, by the name on the part ("D13").
  pins: ReadonlyMap<string, McuPinNames>;
  // The pins of its serial port, its I2C and its SPI, by what a sketch calls them.
  buses: {serial?: [rx: string, tx: string]; i2c?: [sda: string, scl: string]; spi?: [sck: string, mosi: string, miso: string, ss: string]};
  // What a sketch calls the pin its own LED is on, and which way lights it.
  led?: string;
  ledLow?: boolean;
  // A light of three colours on it, by its chip's numbers for the pin that tells it which and for the one that
  // switches it off while it's low. A sketch calls it RGB_BUILTIN.
  pixel?: {pin: string; power?: string};
  // The pin its BOOT button pulls low, by the chip's number: a sketch's to use, once it runs.
  boot?: string;
  // Its serial monitor is on a USB plug of the chip's own, so its serial pins are free.
  usb?: boolean;
  // A bare chip's pins that may have a crystal between them, which it then runs by. Without one it runs
  // by itself at 8 MHz, as its Arduino core sets it up.
  crystal?: [string, string];
}

/** What of a part tells which one it is. */
export interface McuPart {
  // Of a fixed-pin part: the catalog's entry.
  definitionId?: string;
  name?: string;
  value?: string;
}

type Pins = [name: string, chip: string, sketch: string][];

// "D8" to "D13" are "PB0" to "PB5", and a sketch calls them 8 to 13: `sketch` makes that of a number.
const row = (letter: string, from: number, to: number, chip: string, first = from, sketch = (n: number) => letter === "A" ? `A${n}` : String(n)): Pins =>
  Array.from({length: to - from + 1}, (_, i) => [`${letter}${from + i}`, `${chip}${first + i}`, sketch(from + i)]);
// Each by itself: "SCK=PB1:15", its name, the chip's and a sketch's.
const each = (text: string): Pins => text.split(" ").map(word => {
  const [name, rest] = word.split("=");
  const [chip, sketch = chip] = rest.split(":");
  return [name, chip, sketch];
});
// Numbered as the chip is: "D4 D5 D18" and so on, "IO" or "GP" before the number.
const numbered = (letter: string, numbers: string): Pins => numbers.split(" ").flatMap(word => {
  const [from, to = from] = word.split("-").map(Number);
  return row(letter, from, to, "", from, String);
});

const named = (...pins: Pins[]): ReadonlyMap<string, McuPinNames> => new Map(pins.flat().map(([name, chip, sketch]) => [name, {chip, sketch}]));

// --- The boards with an AVR chip ---

const UNO_PINS = [row("D", 0, 7, "PD"), row("D", 8, 13, "PB", 0), row("A", 0, 5, "PC")];
const UNO_BUSES: Microcontroller["buses"] = {serial: ["0", "1"], i2c: ["A4", "A5"], spi: ["13", "11", "12", "10"]};
const uno: Microcontroller = {id: "uno", name: "Arduino Uno", chip: "ATmega328P", clocks: [16], pins: named(...UNO_PINS), buses: UNO_BUSES, led: "13"};
const nano: Microcontroller = {
  ...uno, id: "nano", name: "Arduino Nano",
  pins: named(...UNO_PINS, row("A", 6, 7, "ADC"), each("RX0=PD0:0 TX1=PD1:1 REF=AREF AREF=AREF")),
};
const proMini: Microcontroller = {
  ...uno, id: "pro-mini", name: "Arduino Pro Mini", clocks: [16, 8],
  pins: named(...UNO_PINS, row("A", 6, 7, "ADC"), each("RXI=PD0:0 TXO=PD1:1 RX=PD0:0 TX=PD1:1 RX0=PD0:0 TX1=PD1:1")),
};
const mega: Microcontroller = {
  id: "mega", name: "Arduino Mega", chip: "ATmega2560", clocks: [16], led: "13",
  pins: named(
    each("D0=PE0:0 D1=PE1:1 D2=PE4:2 D3=PE5:3 D4=PG5:4 D5=PE3:5 D6=PH3:6 D7=PH4:7 D8=PH5:8 D9=PH6:9"), row("D", 10, 13, "PB", 4),
    each("D14=PJ1:14 D15=PJ0:15 D16=PH1:16 D17=PH0:17 D18=PD3:18 D19=PD2:19 D20=PD1:20 D21=PD0:21"), row("D", 22, 29, "PA", 0),
    // Its ports C and L count down as its pins count up.
    ...Array.from({length: 8}, (_, i) => each(`D${30 + i}=PC${7 - i}:${30 + i} D${42 + i}=PL${7 - i}:${42 + i}`)),
    each("D38=PD7:38 D39=PG2:39 D40=PG1:40 D41=PG0:41 D50=PB3:50 D51=PB2:51 D52=PB1:52 D53=PB0:53 SDA=PD1:20 SCL=PD0:21 RX0=PE0:0 TX0=PE1:1 AREF=AREF"),
    row("A", 0, 7, "PF"), row("A", 8, 15, "PK", 0),
  ),
  buses: {serial: ["0", "1"], i2c: ["20", "21"], spi: ["52", "51", "50", "53"]},
};
const PINS_32U4 = [
  each("D0=PD2:0 D1=PD3:1 D2=PD1:2 D3=PD0:3 D4=PD4:4 D5=PC6:5 D6=PD7:6 D7=PE6:7 D8=PB4:8 D9=PB5:9 D10=PB6:10 D11=PB7:11 D12=PD6:12 D13=PC7:13"),
  each("A0=PF7 A1=PF6 A2=PF5 A3=PF4 A4=PF1 A5=PF0").map(([name, chip]) => [name, chip, name]) as Pins,
  each("MISO=PB3:MISO SCK=PB1:SCK MOSI=PB2:MOSI SS=PB0:SS RX=PD2:0 TX=PD3:1 SDA=PD1:2 SCL=PD0:3 AREF=AREF"),
];
const micro: Microcontroller = {
  id: "micro", name: "Arduino Micro", chip: "ATmega32U4", clocks: [16], pins: named(...PINS_32U4), led: "13", usb: true,
  buses: {serial: ["0", "1"], i2c: ["2", "3"], spi: ["SCK", "MOSI", "MISO", "SS"]},
};
const proMicro: Microcontroller = {
  ...micro, id: "pro-micro", name: "Arduino Pro Micro", clocks: [16, 8], pins: named(...PINS_32U4, each("D14=PB3:14 D15=PB1:15 D16=PB2:16")),
  // It has none on 13: its sketches have the one that says something came in over USB.
  led: "LED_BUILTIN_RX", ledLow: true,
  buses: {...micro.buses, spi: ["15", "16", "14", "10"]},
};
const feather32u4: Microcontroller = {...micro, id: "feather-32u4", name: "Feather 32u4", clocks: [8]};

// Bare chips' pins are called by a number, as MiniCore and ATTinyCore have them, or by their port's.
const atmega328p: Microcontroller = {
  id: "atmega328p", name: "ATmega328P", chip: "ATmega328P", clocks: [8, 16, 20, 12, 1], buses: UNO_BUSES, crystal: ["PB6", "PB7"],
  pins: named(row("PD", 0, 7, "PD"), each("PB0=PB0:8 PB1=PB1:9 PB2=PB2:10 PB3=PB3:11 PB4=PB4:12 PB5=PB5:13 PB6=PB6:20 PB7=PB7:21 AREF=AREF"), ...Array.from({length: 6}, (_, i) => each(`PC${i}=PC${i}:A${i}`))),
};
const attiny85: Microcontroller = {
  id: "attiny85", name: "ATtiny85", chip: "ATtiny85", clocks: [8, 16, 1], pins: named(row("PB", 0, 4, "PB")), buses: {i2c: ["0", "2"]}, crystal: ["PB3", "PB4"],
};
const attiny84: Microcontroller = {
  id: "attiny84", name: "ATtiny84", chip: "ATtiny84", clocks: [8, 16, 1], buses: {i2c: ["6", "4"]}, crystal: ["PB0", "PB1"],
  pins: named(row("PA", 0, 7, "PA"), each("PB0=PB0:10 PB1=PB1:9 PB2=PB2:8")),
};
const attiny2313: Microcontroller = {
  id: "attiny2313", name: "ATtiny2313", chip: "ATtiny2313", clocks: [8, 16, 1], buses: {serial: ["0", "1"]}, crystal: ["PA0", "PA1"],
  pins: named(row("PD", 0, 1, "PD"), each("PA1=PA1:2 PA0=PA0:3 PD2=PD2:4 PD3=PD3:5 PD4=PD4:6 PD5=PD5:7 PD6=PD6:8"), row("PB", 0, 7, "PB", 0, n => String(n + 9))),
};

// --- The 32-bit boards ---

const nano33: Microcontroller = {
  id: "nano-33-iot", name: "Arduino Nano 33 IoT", chip: "SAMD21", clocks: [48], led: "13", usb: true,
  pins: named(numbered("D", "0-13"), row("A", 0, 7, "", 14), each("RX0=0 TX1=1")),
  buses: {serial: ["0", "1"], i2c: ["A4", "A5"], spi: ["13", "11", "12", "10"]},
};
const xiao: Microcontroller = {
  id: "xiao", name: "Seeed XIAO", chip: "SAMD21", clocks: [48], usb: true,
  pins: named(row("D", 0, 10, "", 0, n => `D${n}`)), buses: {serial: ["D7", "D6"], i2c: ["D4", "D5"], spi: ["D8", "D10", "D9", "D3"]},
};
const FEATHER_ROW = numbered("D", "4-6 9-13");
const featherM0: Microcontroller = {
  id: "feather-m0", name: "Feather M0 Express", chip: "SAMD21", clocks: [48], led: "13", usb: true,
  pins: named(FEATHER_ROW, row("A", 0, 5, "", 14), each("RX=0 TX=1 SDA=20:SDA SCL=21:SCL MISO=22:MISO MOSI=23:MOSI SCK=24:SCK")),
  buses: {serial: ["0", "1"], i2c: ["SDA", "SCL"], spi: ["SCK", "MOSI", "MISO", "10"]}, pixel: {pin: "33", power: "21"}, boot: "0",
};
const featherM4: Microcontroller = {
  ...featherM0, id: "feather-m4", name: "Feather M4 Express", chip: "SAMD51", clocks: [120],
  pins: named(FEATHER_ROW, row("A", 0, 5, "", 14), each("RX=0 TX=1 SDA=21:SDA SCL=22:SCL MISO=23:MISO MOSI=24:MOSI SCK=25:SCK")),
};
const featherNrf52840: Microcontroller = {
  ...featherM0, id: "feather-nrf52840", name: "Feather nRF52840", chip: "nRF52840", clocks: [64], led: "3",
  pins: named(numbered("D", "2-3"), FEATHER_ROW, row("A", 0, 5, "", 14), each("RX=1 TX=0 SDA=22:SDA SCL=23:SCL MISO=24:MISO MOSI=25:MOSI SCK=26:SCK")),
  buses: {...featherM0.buses, serial: ["1", "0"]},
};
const teensy40: Microcontroller = {
  id: "teensy-40", name: "Teensy 4.0", chip: "i.MX RT1062", clocks: [600], led: "13", usb: true,
  pins: named(numbered("D", "0-13"), row("D", 14, 23, "", 14, n => `A${n - 14}`)),
  buses: {serial: ["0", "1"], i2c: ["A4", "A5"], spi: ["13", "11", "12", "10"]},
};

// Port by port: A0 to A15, then B0 and on, then C13 to C15.
const stm = (letter: string, bits: string): Pins =>
  bits.split(" ").flatMap(word => {
    const [from, to = from] = word.split("-").map(Number);
    return row(letter, from, to, "", from + 16 * "ABC".indexOf(letter), n => `P${letter}${n}`);
  });
const STM_BUSES: Microcontroller["buses"] = {serial: ["PA10", "PA9"], i2c: ["PB7", "PB6"], spi: ["PA5", "PA7", "PA6", "PA4"]};
const bluePill: Microcontroller = {
  id: "blue-pill", name: "STM32 Blue Pill", chip: "STM32F103C8", clocks: [72], pins: named(stm("A", "0-15"), stm("B", "0-15"), stm("C", "13-15")), buses: STM_BUSES,
  led: "PC13", ledLow: true, usb: true,
};
const blackPill: Microcontroller = {...bluePill, id: "black-pill", name: "STM32 Black Pill", chip: "STM32F411CE", clocks: [100]};

const pico: Microcontroller = {
  id: "pico", name: "Raspberry Pi Pico", chip: "RP2040", clocks: [133], pins: named(numbered("GP", "0-22 25-28")), led: "LED_BUILTIN", usb: true,
  buses: {serial: ["1", "0"], i2c: ["4", "5"], spi: ["18", "19", "16", "17"]},
};
const featherRp2040: Microcontroller = {
  id: "feather-rp2040", name: "Feather RP2040", chip: "RP2040", clocks: [133], led: "13", usb: true,
  pins: named(each("A0=26:A0 A1=27:A1 A2=28:A2 A3=29:A3 D24=24 D25=25 SCK=18:SCK MOSI=19:MOSI MISO=20:MISO RX=1 TX=0 D4=6 SDA=2:SDA SCL=3:SCL D5=7 D6=8"), numbered("D", "9-13")),
  buses: {serial: ["1", "0"], i2c: ["SDA", "SCL"], spi: ["SCK", "MOSI", "MISO", "10"]},
};

const NODEMCU_PINS = each("D0=16:D0 D1=5:D1 D2=4:D2 D3=0:D3 D4=2:D4 D5=14:D5 D6=12:D6 D7=13:D7 D8=15:D8 RX=3 TX=1 A0=17:A0");
const nodeMcu: Microcontroller = {
  id: "nodemcu", name: "NodeMCU ESP8266", chip: "ESP8266", clocks: [80, 160], pins: named(NODEMCU_PINS), led: "LED_BUILTIN", ledLow: true,
  buses: {serial: ["3", "1"], i2c: ["D2", "D1"], spi: ["D5", "D7", "D6", "D8"]},
};
const d1Mini: Microcontroller = {...nodeMcu, id: "d1-mini", name: "Wemos D1 Mini"};
const esp01: Microcontroller = {
  ...nodeMcu, id: "esp-01", name: "ESP-01", pins: named(numbered("IO", "0 2"), each("RX=3 TX=1")), buses: {serial: ["3", "1"], i2c: ["0", "2"]}, led: "2",
};

const ESP32_BUSES: Microcontroller["buses"] = {serial: ["3", "1"], i2c: ["21", "22"], spi: ["18", "23", "19", "5"]};
const ESP32_PINS = [each("VP=36 VN=39 RX=3 TX=1 RX0=3 TX0=1 RX2=16 TX2=17")];
const ESP32_NUMBERS = "0-5 12-19 21-23 25-27 32-36 39";
const esp32: Microcontroller = {
  id: "esp32", name: "ESP32 DevKit V1", chip: "ESP32", clocks: [240], pins: named(numbered("D", ESP32_NUMBERS), ...ESP32_PINS), buses: ESP32_BUSES, led: "2", boot: "0",
};
const esp32C: Microcontroller = {...esp32, id: "esp32-c", name: "ESP32 DevKitC", pins: named(numbered("IO", ESP32_NUMBERS), ...ESP32_PINS), led: undefined};
const esp32S3: Microcontroller = {
  id: "esp32-s3", name: "ESP32-S3 DevKitC-1", chip: "ESP32-S3", clocks: [240], pins: named(numbered("IO", "0-21 35-48"), each("RX=44 TX=43")),
  buses: {serial: ["44", "43"], i2c: ["8", "9"], spi: ["12", "11", "13", "10"]}, pixel: {pin: "48"}, boot: "0",
};
const esp32C3: Microcontroller = {
  id: "esp32-c3", name: "ESP32-C3 DevKitM-1", chip: "ESP32-C3", clocks: [160], pins: named(numbered("IO", "0-10 18-19"), each("RX=20 TX=21")),
  buses: {serial: ["20", "21"], i2c: ["8", "9"], spi: ["4", "6", "5", "7"]}, pixel: {pin: "8"}, boot: "9",
};
const FEATHER_ESP32 = each("A0=26:A0 A1=25:A1 A2=34:A2 A3=39:A3 A4=36:A4 A5=4:A5 D14=14 D32=32 D15=15 D33=33 D27=27 D12=12 D13=13");
const featherEsp32V2: Microcontroller = {
  id: "feather-esp32-v2", name: "Feather ESP32 V2", chip: "ESP32", clocks: [240], led: "13", usb: true,
  pins: named(FEATHER_ESP32, each("SCK=5:SCK MOSI=19:MOSI MISO=21:MISO RX=7 TX=8 D37=37 SDA=22:SDA SCL=20:SCL")),
  buses: {serial: ["7", "8"], i2c: ["SDA", "SCL"], spi: ["SCK", "MOSI", "MISO", "33"]}, pixel: {pin: "0", power: "2"}, boot: "38",
};
const featherHuzzah32: Microcontroller = {
  ...featherEsp32V2, id: "feather-huzzah32", name: "Feather HUZZAH32",
  pins: named(FEATHER_ESP32, each("SCK=5:SCK MOSI=18:MOSI MISO=19:MISO RX=16 TX=17 D21=21 SDA=23:SDA SCL=22:SCL")), buses: {...featherEsp32V2.buses, serial: ["16", "17"]},
  pixel: undefined, boot: undefined,
};
const featherEsp32S3: Microcontroller = {
  ...featherEsp32V2, id: "feather-esp32-s3", name: "Feather ESP32-S3", chip: "ESP32-S3",
  pins: named(
    each("A0=18:A0 A1=17:A1 A2=16:A2 A3=15:A3 A4=14:A4 A5=8:A5 SCK=36:SCK MOSI=35:MOSI MISO=37:MISO RX=38 TX=39 DB=43 SDA=3:SDA SCL=4:SCL"), numbered("D", "5-6 9-13"),
  ),
  buses: {serial: ["38", "39"], i2c: ["SDA", "SCL"], spi: ["SCK", "MOSI", "MISO", "10"]}, pixel: {pin: "33", power: "21"}, boot: "0",
};

export const MICROCONTROLLERS: readonly Microcontroller[] = [
  uno, nano, proMini, mega, micro, proMicro, feather32u4, atmega328p, attiny85, attiny84, attiny2313, nano33, xiao, featherM0, featherM4, featherNrf52840, teensy40,
  bluePill, blackPill, pico, featherRp2040, nodeMcu, d1Mini, esp01, esp32, esp32C, esp32S3, esp32C3, featherEsp32V2, featherHuzzah32, featherEsp32S3,
];

const byId = new Map(MICROCONTROLLERS.map(item => [item.id, item]));
export const microcontroller = (id: McuBoardId): Microcontroller => byId.get(id) as Microcontroller;

// The pins analogWrite() can dim, by what a sketch calls them. A board that isn't here can dim nearly any.
const DIMMED: Partial<Record<McuBoardId, string>> = {
  uno: "3 5 6 9 10 11", nano: "3 5 6 9 10 11", "pro-mini": "3 5 6 9 10 11", atmega328p: "3 5 6 9 10 11", mega: "2 3 4 5 6 7 8 9 10 11 12 13 44 45 46",
  micro: "3 5 6 9 10 11 13", "pro-micro": "3 5 6 9 10", "feather-32u4": "3 5 6 9 10 11 13", attiny85: "0 1 4", attiny84: "5 6 7 8", attiny2313: "7 11 12 13",
};
// The pins analogRead() can measure that aren't called A something, with what it calls them.
const MEASURED: Partial<Record<McuBoardId, string>> = {
  attiny85: "2=A1 4=A2 3=A3", attiny84: "0=A0 1=A1 2=A2 3=A3 4=A4 5=A5 6=A6 7=A7", pico: "26=A0 27=A1 28=A2",
  xiao: "D0=A0 D1=A1 D2=A2 D3=A3 D4=A4 D5=A5 D6=A6 D7=A7 D8=A8 D9=A9 D10=A10", "blue-pill": "PA0 PA1 PA2 PA3 PA4 PA5 PA6 PA7 PB0 PB1", "black-pill": "PA0 PA1 PA2 PA3 PA4 PA5 PA6 PA7 PB0 PB1",
  esp32: "32 33 34 35 36 39 4 0 2 15 13 12 14 27 25 26", "esp32-c": "32 33 34 35 36 39 4 0 2 15 13 12 14 27 25 26",
  "esp32-s3": "1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20", "esp32-c3": "0 1 2 3 4 5",
};

/** Whether analogWrite() can dim a pin, by what a sketch calls it. */
export const canDim = ({id}: Microcontroller, pin: string): boolean => DIMMED[id]?.split(" ").includes(pin) ?? true;

// The pins of Espressif's that anything may go on, the best first, and those to measure with: left out, or
// last, are those that say how the chip starts and those I2C is usually on.
const DEVKIT = {free: "25 26 27 32 33 13 14 4 16 17 18 19 23 21 22", measure: "34 35 32 33 36 39"};
const FEATHER = {free: "27 33 15 32 14 12 A0 A1 A5 13", measure: "A2 A3 A4"};
const FREE: Partial<Record<McuBoardId, {free: string; measure: string}>> = {
  esp32: DEVKIT, "esp32-c": DEVKIT, "feather-esp32-v2": FEATHER, "feather-huzzah32": FEATHER,
  "esp32-s3": {free: "4 5 6 7 15 16 17 18 10 11 12 13 14 21 8 9", measure: "1 2 4 5 6 7"}, "esp32-c3": {free: "4 5 6 7 10 1 3 0 18 19", measure: "0 1 3 4"},
  "feather-esp32-s3": {free: "5 6 9 10 11 12 A0 A1 A2 A3 13", measure: "A0 A1 A2 A3"},
};
// Those that feel a finger, the best first.
const TOUCHED: Partial<Record<McuBoardId, string>> = {
  esp32: "4 32 33 27 14 13 12 15", "esp32-c": "4 32 33 27 14 13 12 15", "esp32-s3": "4 5 6 7 10 11 12 13 14 1 2 3", "feather-esp32-v2": "27 33 15 32 14 12 13 A5",
  "feather-huzzah32": "27 33 15 32 14 12 13 A5", "feather-esp32-s3": "5 6 9 10 11 12 13 A5",
};
/** The pins touchRead() can feel a finger on, the best first. */
export const touchPins = ({id}: Microcontroller): string[] => TOUCHED[id]?.split(" ") ?? [];

/** The pins to put something on, or to measure it with, by what a sketch calls them, the best first. Nothing for
 *  a board on which any will do. */
export const freePins = ({id}: Microcontroller, measure = false): string[] | undefined => FREE[id]?.[measure ? "measure" : "free"].split(" ");

/** Whether it's one of Espressif's 32-bit ones, whose sketches are written for their own Arduino core. */
export const isEsp32 = ({chip}: Microcontroller): boolean => /^ESP32/.test(chip);

/** Whether it has WiFi, so that its sketch may serve web pages. */
export const hasWifi = ({chip}: Microcontroller): boolean => /^ESP/.test(chip);

/** What analogRead() calls a pin; nothing for one it can't measure. */
export function analogName({id}: Microcontroller, pin: string): string | undefined {
  if (/^A\d+$/.test(pin)) return pin;
  const found = MEASURED[id]?.split(" ").find(word => word.split("=")[0] === pin);
  return found && (found.split("=")[1] ?? pin);
}

// --- Which one a part is ---

// Of the fixed-pin parts, by the catalog's id.
const PARTS: Record<string, McuBoardId> = {
  "arduino-pro-mini": "pro-mini", "esp-01": "esp-01", "feather-rp2040": "feather-rp2040", "feather-esp32-s3": "feather-esp32-s3", "feather-esp32-v2": "feather-esp32-v2",
  "feather-huzzah32": "feather-huzzah32", "feather-m0-express": "feather-m0", "feather-m4-express": "feather-m4", "feather-nrf52840": "feather-nrf52840",
  "feather-32u4-basic": "feather-32u4",
};

// Dev boards are placed as chips are, and known by their names, as are those people make themselves. The
// first that fits.
const NAMES: [RegExp, McuBoardId][] = [
  [/^Arduino Nano 33/i, "nano-33-iot"],
  [/^Arduino Nano/i, "nano"],
  [/^Arduino Mega/i, "mega"],
  [/^Arduino (Uno|Duemilanove)/i, "uno"],
  [/^(Arduino|SparkFun) Pro Micro|^Pro Micro/i, "pro-micro"],
  [/^Arduino (Micro|Leonardo)/i, "micro"],
  [/^STM32.*Blue ?Pill/i, "blue-pill"],
  [/^STM32.*Black ?Pill/i, "black-pill"],
  [/^Teensy 4/i, "teensy-40"],
  [/^Seeed XIAO/i, "xiao"],
  [/^NodeMCU/i, "nodemcu"],
  [/^Wemos D1/i, "d1-mini"],
  [/^ESP32-S3/i, "esp32-s3"],
  [/^ESP32-C3/i, "esp32-c3"],
  [/^ESP32 DevKit ?V1/i, "esp32"],
  [/^ESP32 DevKitC/i, "esp32-c"],
  [/^Raspberry Pi Pico/i, "pico"],
  [/^ATmega(328|168|88|48)/i, "atmega328p"],
  [/^ATtiny(85|45|25)/i, "attiny85"],
  [/^ATtiny(84|44|24)/i, "attiny84"],
  [/^ATtiny(2313|4313)/i, "attiny2313"],
];

/** The microcontroller a part is or has on it; none for one that runs no program. */
export function microcontrollerOf({definitionId, name = "", value = ""}: McuPart): Microcontroller | undefined {
  const id = definitionId && definitionId in PARTS ? PARTS[definitionId] : NAMES.find(([pattern]) => pattern.test(name))?.[1];
  if (!id) return undefined;
  const item = microcontroller(id);
  // Those made in two kinds run at 8 MHz from 3.3 V.
  return (id === "pro-mini" || id === "pro-micro") && /\b3[.,]3|\b3V3|\b8 ?MHz/i.test(value) ? {...item, clocks: [8, 16]} : item;
}

/** A pin's own name from what's written at it: "PB5/SCK" is PB5, "~9" D9. */
export const mcuPinName = (written: string) => written.trim().toUpperCase().split("/")[0].replace(/^~/, "").replace(/^(\d+)$/, "D$1");
