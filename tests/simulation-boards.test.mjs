import assert from "node:assert/strict";
import {test} from "node:test";
import {Bench, between, chip, load, near, on} from "./simulation-bench.mjs";

// What a beginner's board is built round: dev boards and bare microcontrollers, whose pins are set by
// hand to what a program would set them to, and what's wired to them (drivers, optocouplers, sensors,
// modules). Against their data sheets, or what the real ones are known to do.

const {modelFor} = await load("simulation/models/index");
const {ADVANCED_COMPONENT_DEFINITIONS} = await load("parts/advanced-component-definitions");
const {COMPONENT_DEFINITIONS} = await load("parts/component-definitions");
const {IC_DEFINITIONS} = await load("parts/ic-definitions");

// A board's pin set to one of its positions by name.
function pin(b, ref, name, position) {
  const part = b.part(ref);
  const {positions} = b.sim.circuit.controls.find(control => control.part === part && control.id === name);
  return b.set(ref, name, positions.indexOf(position));
}

// The current into a part's pin over that long from now, on average.
function mean(b, ref, number, seconds) {
  b.sim.frame();
  return b.run(seconds).amps(ref, number);
}

// The texts of what's wrong with a circuit, without the notes.
const wrong = b => b.notices().filter(({level}) => level !== "note").map(({text}) => text);

// How long a net was high in what's recorded of it, in s.
function highFor({times, values}, half) {
  let sum = 0;
  for (let i = 1; i < times.length; i++) if (values[i - 1] > half && values[i] > half) sum += times[i] - times[i - 1];
  return sum;
}

test("Every part in the catalog with pins has a model", () => {
  const pinsOf = labels => labels.map((label, i) => ({pin: i + 1, net: i, label, mark: label}));
  const missing = [
    ...ADVANCED_COMPONENT_DEFINITIONS.filter(({pinOffsets}) => pinOffsets.length).map(({id, name, pinOffsets, pinLabels}) => ({definitionId: id, name, pins: pinsOf(pinOffsets.map((_, i) => pinLabels?.[i]))})),
    // A surface-mount part is simulated as the one it stands for.
    ...COMPONENT_DEFINITIONS.filter(({smd}) => !smd).map(({id, name}) => ({definitionId: id, name, pins: pinsOf(["1", "2"])})),
    ...IC_DEFINITIONS.map(({name, heightPin, pinDescription}) => ({name, pins: pinsOf(Array.from({length: heightPin * 2}, (_, i) => pinDescription[i + 1]))})),
  ].filter(part => !modelFor({id: "x", ref: "X1", at: [0, 0], ...part})).map(({name}) => name);
  assert.deepEqual(missing, []);
});

// --- Boards ---

test("A Nano's pin lights an LED as strongly as a real one, blinks it and dims it", () => {
  const b = new Bench({U1: "arduino-nano", R1: "resistor 220", D1: "led red"}, {O: "U1.D9 R1.1", A: "R1.2 D1.A", GND: "U1.GND D1.K"}).run(0.05);
  between(Math.abs(mean(b, "D1", 2, 0.05)), 0, 1e-6, "as an input");
  assert.match(b.status("U1"), /D9 floats/);
  between(mean(pin(b, "U1", "d9", "High"), "D1", 2, 0.05), 11e-3, 14e-3);
  // It gives a little less than its 5 V, the more the more it gives.
  between(b.volts("O"), 4.6, 4.75);
  const full = mean(b, "D1", 2, 0.05);
  near(mean(pin(b, "U1", "d9", "Blink"), "D1", 2, 2), full / 2, 0.02, "blinking");
  near(mean(pin(b, "U1", "d9", "PWM").set("U1", "d9-duty", 25), "D1", 2, 0.2), full / 4, 0.03, "at a quarter");
  near(b.hertz("O", 0.2), 490, 0.02);
  assert.deepEqual(wrong(b), []);
});

test("A board says what its pins read: a button, a voltage, a wire to nothing", () => {
  const b = new Bench({U1: "arduino-nano", SW1: "tactile-2pin-6mm", RV1: "potentiometer 10k", R1: "resistor 1k"},
    {S: "U1.D2 SW1.1", M: "U1.A0 RV1.2", V: "U1.5V RV1.3", GND: "U1.GND SW1.2 RV1.1", X: "U1.D3 R1.1"});
  pin(b, "U1", "d2", "Pull-up").run(0.05);
  assert.match(b.status("U1"), /A0 reads 2\.5 V \(51[12] of 1023\)/);
  assert.match(b.status("U1"), /D2 reads high/);
  assert.match(b.status("U1"), /D3 floats/);
  assert.match(b.set("SW1", "press", 1).run(0.05).status("U1"), /D2 reads low/);
});

test("5 V into a 3.3 V board's pin is told; through a divider, or into one made for it, it's right", () => {
  const into = (board, pinName, parts, nets) => wrong(on(5, {U1: board, ...parts}, {GND: `J1.2 U1.GND ${nets.gnd ?? ""}`, P: `J1.1 ${nets.plus}`, S: `U1.${pinName} ${nets.signal}`}).run(0.5));
  const [said, ...others] = into("esp32-devkit-v1-30", "D4", {R1: "resistor 100"}, {plus: "R1.1", signal: "R1.2"});
  assert.match(said, /U1's pin D4 is 1\.\d V above its own supply/);
  assert.equal(others.length, 0);
  assert.deepEqual(into("esp32-devkit-v1-30", "D4", {R1: "resistor 1.8k", R2: "resistor 3.3k"}, {plus: "R1.1", signal: "R1.2 R2.1", gnd: "R2.2"}), []);
  // A Blue Pill's B8 takes 5 V, its A1 doesn't.
  assert.deepEqual(into("stm32-blue-pill", "B8", {R1: "resistor 100"}, {plus: "R1.1", signal: "R1.2"}), []);
  assert.equal(into("stm32-blue-pill", "A1", {R1: "resistor 100"}, {plus: "R1.1", signal: "R1.2"}).length, 1);
});

test("A board makes its own voltages of what feeds it, and gives them to what's on it", () => {
  const nano = new Bench({BT1: "battery-9v", U1: "arduino-nano", R1: "resistor 1k", R2: "resistor 1k"}, {P: "BT1.1 U1.VIN", V: "U1.5V R1.1", W: "U1.3V3 R2.1", GND: "BT1.2 U1.GND R1.2 R2.2"}).run(0.05);
  near(nano.volts("V") - nano.volts("GND"), 5, 0.01);
  near(nano.volts("W") - nano.volts("GND"), 3.3, 0.01);
  const pico = new Bench({U1: "raspberry-pi-pico", R1: "resistor 330"}, {W: "U1.3V3 R1.1", GND: "U1.GND R1.2"}).run(0.05);
  near(pico.volts("W"), 3.3, 0.01);
});

test("A Feather runs from USB or a battery, stops with its EN pin low, and lights an LED", () => {
  const feathers = ADVANCED_COMPONENT_DEFINITIONS.filter(({id}) => id.startsWith("feather-"));
  assert.equal(feathers.length, 8);
  for (const {id} of feathers) {
    const load = {R1: "resistor 330", R2: "resistor 330", D1: "led red"};
    const nets = {W: "U1.3V3 R1.1", O: "U1.D13 R2.1", A: "R2.2 D1.A", GND: "U1.GND R1.2 D1.K"};
    const usb = new Bench({U1: id, ...load}, nets).run(0.05);
    near(usb.volts("W") - usb.volts("GND"), 3.3, 0.01, id);
    // A cell charged to 3.7 V, with nothing in the USB socket.
    const cell = new Bench({BT1: "battery-18650", U1: id, ...load}, {...nets, P: "BT1.1 U1.VBAT", GND: `${nets.GND} BT1.2`}).run(0.05);
    near(cell.volts("W") - cell.volts("GND"), 3.3, 0.02, id);
    between(mean(pin(cell, "U1", "d13", "High"), "D1", 2, 0.05), 2e-3, 6e-3, id);
    assert.deepEqual(wrong(cell), [], id);
    const off = new Bench({BT1: "battery-18650", U1: id, ...load}, {...nets, P: "BT1.1 U1.VBAT", GND: `${nets.GND} BT1.2 U1.EN`}).run(0.05);
    between(mean(pin(off, "U1", "d13", "High"), "D1", 2, 0.05), 0, 1e-5, id);
  }
});

test("A bare ATmega328P runs from its supply, a button resets it, and its crystal's pins say nothing", () => {
  const b = on(5, {U1: "atmega328p", Y1: "crystal-hc49", C1: "ceramic-capacitor 22pF", C2: "ceramic-capacitor 22pF", R1: "resistor 10k", SW1: "tactile-2pin-6mm", R2: "resistor 330", D1: "led green"},
    {P: "J1.1 U1.VCC U1.AVCC R1.1", X: "U1.9 Y1.1 C1.1", Y: "U1.10 Y1.2 C2.1", R: "U1.1 R1.2 SW1.1", O: "U1.19 R2.1", A: "R2.2 D1.A", GND: "J1.2 U1.8 U1.22 C1.2 C2.2 SW1.2 D1.K"}).run(0.05);
  assert.doesNotMatch(b.status("U1"), /PB[67]/);
  between(mean(pin(b, "U1", "pb5", "High"), "D1", 2, 0.05), 6e-3, 10e-3);
  assert.match(b.set("SW1", "press", 1).run(0.05).status("U1"), /held in reset/);
  between(Math.abs(mean(b, "D1", 2, 0.05)), 0, 1e-6, "while it's reset");
  between(mean(b.set("SW1", "press", 0), "D1", 2, 0.05), 6e-3, 10e-3);
});

test("A servo on a board's pin turns to where the pin's slider says", () => {
  const b = new Bench({U1: "arduino-nano", M1: "servo-sg90"}, {V: "U1.5V M1.VCC", GND: "U1.GND M1.GND", S: "U1.D9 M1.PWM"});
  for (const [duty, angle] of [[50, 90], [0, 0], [100, 180]]) {
    pin(b, "U1", "d9", "Servo").set("U1", "d9-duty", duty).run(0.8);
    between(b.sim.frame().actions[0], angle - 3, angle + 3, `at ${duty} %`);
  }
});

// --- Drivers ---

test("A ULN2003 pulls in a 12 V relay from a 5 V pin, keeps about a volt, and COM takes the coil's kick", () => {
  const b = on(12, {U1: "arduino-nano", U2: "uln2003a", K1: "relay-dpdt 12V"}, {P: "J1.1 U2.COM K1.1", I: "U1.D7 U2.3B", O: "U2.3C K1.8", GND: "J1.2 U1.GND U2.GND"});
  pin(b, "U1", "d7", "Low").run(0.05);
  assert.equal(b.sim.frame().actions[0], 0);
  assert.equal(b.status("U2"), "all off");
  pin(b, "U1", "d7", "High").run(0.05);
  assert.equal(b.sim.frame().actions[0], 1);
  assert.equal(b.status("U2"), "on: 3");
  between(b.volts("O"), 0.7, 1);
  const recorder = b.sim.record({net: b.net("O")});
  pin(b, "U1", "d7", "Low").run(0.05);
  assert.equal(b.sim.frame().actions[0], 0);
  between(Math.max(...recorder.take().values), 12.5, 13.6, "its highest as it lets go");
  assert.deepEqual(wrong(b), []);
});

test("An L293D turns a motor both ways, losing its usual volts, and lets it coast with its enable low", () => {
  const b = on(6, {U1: "arduino-nano", U2: "l293d", M1: "dc-motor-130"}, {
    P: "J1.1 U2.8", V: "U1.5V U2.16", E: "U1.D9 U2.1", A: "U1.D8 U2.2", B: "U1.D7 U2.7", X: "U2.3 M1.1", Y: "U2.6 M1.2",
    GND: "J1.2 U1.GND U2.4 U2.5 U2.12 U2.13",
  });
  const drive = (enable, a, c, seconds) => {
    pin(b, "U1", "d9", enable);
    pin(b, "U1", "d8", a);
    pin(b, "U1", "d7", c).run(seconds);
    return b.sim.frame().actions[0];
  };
  between(drive("High", "High", "Low", 1.5), 150, 350, "its turns a second");
  // 6 V less the 1 to 1.4 V each of its transistors keeps.
  between(b.volts("X") - b.volts("Y"), 3.4, 4.4);
  between(drive("High", "Low", "High", 2), -350, -150, "the other way");
  const coasting = drive("Low", "Low", "High", 0.1);
  assert.match(b.status("U2"), /off/);
  between(coasting, -350, -100, "coasting");
  assert.deepEqual(wrong(b), []);
});

test("A stepper driver takes a step for each pulse, at the current its trimmer says", () => {
  const b = on(12, {U1: "arduino-nano", U2: "a4988", R1: "resistor 4 10W", R2: "resistor 4 10W"}, {
    P: "J1.1 U2.VMOT", V: "U1.5V U2.VDD", S: "U1.D3 U2.STEP", D: "U1.D4 U2.DIR", R: "U2.RST U2.SLP",
    A: "U2.1A R1.1", B: "U2.1B R1.2", C: "U2.2A R2.1", E: "U2.2B R2.2", GND: "J1.2 U1.GND U2.GND",
  });
  pin(b, "U1", "d4", "High");
  pin(b, "U1", "d3", "Low").run(0.05);
  const coils = () => ["R1", "R2"].map(ref => mean(b, ref, 1, 0.01));
  const signs = () => coils().map(Math.sign);
  for (const amps of coils()) near(Math.abs(amps), 0.7 * Math.SQRT1_2, 0.03);
  const seen = [signs()];
  for (let i = 0; i < 4; i++) {
    pin(b, "U1", "d3", "High").run(0.001);
    pin(b, "U1", "d3", "Low").run(0.001);
    seen.push(signs());
  }
  // Round once in four steps, one coil turning over at each.
  assert.deepEqual(seen, [[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 1]]);
  assert.match(b.status("U2"), /4 steps on, 7\.2°/);
});

test("A MAX232 sends its 5 V as some 7 V either way, but not without its capacitors", () => {
  const nets = {P: "J1.1 U1.16", GND: "J1.2 U1.15 U1.11 R1.2", T: "U1.14 R1.1"};
  const parts = {U1: "max232", R1: "resistor 3k"};
  const pumps = {C1: "electrolytic-capacitor 1uF 50V", C2: "electrolytic-capacitor 1uF 50V"};
  const b = on(5, {...parts, ...pumps}, {...nets, A: "U1.1 C1.2", B: "U1.3 C1.1", C: "U1.4 C2.2", D: "U1.5 C2.1"}).run(0.05);
  between(b.volts("T"), 6, 8.5);
  const bare = on(5, parts, nets).run(0.05);
  between(Math.abs(bare.volts("T")), 0, 0.1);
  assert.match(bare.status("U1"), /needs a capacitor/);
});

// --- Optocouplers ---

test("A PC817 passes its LED's current on to a circuit it has no wire to", () => {
  const b = new Bench({BT1: "coin-cell-holder", BT2: "battery-9v", U1: "pc817", R1: "resistor 330", R2: "resistor 1.5k", D1: "led green"},
    {P: "BT1.1 R1.1", A: "R1.2 U1.1", M: "BT1.2 U1.2", Q: "BT2.1 R2.1", X: "R2.2 D1.A", C: "D1.K U1.4", N: "BT2.2 U1.3"}).run(0.1);
  between(mean(b, "D1", 2, 0.05), 3e-3, 5e-3);
  between(b.volts("C") - b.volts("N"), 0.02, 0.25, "what its transistor keeps");
  // Fully open it lets through 0.8 to 2.6 times as much as its LED gets.
  const open = on(5, {U1: "pc817", R1: "resistor 750"}, {P: "J1.1 R1.1 U1.4", A: "R1.2 U1.1", GND: "J1.2 U1.2 U1.3"}).run(0.05);
  between(mean(open, "U1", 4, 0.02) / mean(open, "U1", 1, 0.02), 0.8, 2.6);
});

test("A 6N137 pulls its output low once its LED gets enough, and only with a supply of its own", () => {
  const output = (ohms, supplied = true) => {
    const b = on(5, {U1: "6n137", R1: `resistor ${ohms}`, R2: "resistor 1k"},
      {P: `J1.1 R1.1 R2.1${supplied ? " U1.8" : ""}`, A: "R1.2 U1.2", O: "U1.6 R2.2", GND: "J1.2 U1.3 U1.5"}).run(0.01);
    return b.volts("O");
  };
  between(output(330), 0.1, 0.6);
  near(output("4.7k"), 5, 0.01, "with 0.7 mA");
  near(output(330, false), 5, 0.01, "without its supply");
});

// --- Sensors ---

test("An LM35 gives 10 mV for each degree", () => {
  const b = on(5, {U1: "lm35", R1: "resistor 100k"}, {P: "J1.1 U1.VS", O: "U1.OUT R1.1", GND: "J1.2 U1.GND R1.2"}).run(0.05);
  near(b.volts("O"), 0.25, 0.005);
  near(b.set("U1", "temperature", 80).run(0.05).volts("O"), 0.8, 0.005);
});

test("An HC-SR04 answers 10 µs at TRIG with 58 µs for each centimetre, and too short a pulse with nothing", () => {
  const b = on(5, {U1: "hc-sr04", SW1: "tactile-2pin-6mm", R1: "resistor 1k", R2: "resistor 100k"},
    {P: "J1.1 U1.VCC SW1.1", T: "SW1.2 U1.TRIG R1.1", E: "U1.ECHO R2.1", GND: "J1.2 U1.GND R1.2 R2.2"}).run(0.05);
  const echo = (cm, pulse) => {
    b.set("U1", "distance", cm);
    const recorder = b.sim.record({net: b.net("E")});
    b.set("SW1", "press", 1).run(pulse).set("SW1", "press", 0).run(0.06);
    return highFor(recorder.take(), 2.5);
  };
  near(echo(20, 12e-6), 1160e-6, 0.01);
  near(echo(150, 12e-6), 8700e-6, 0.01);
  near(echo(480, 12e-6), 38e-3, 0.01, "with nothing in reach");
  assert.equal(echo(20, 3e-6), 0);
});

test("A PIR sensor is on while someone moves, and three seconds after", () => {
  const b = on(5, {U1: "pir-hc-sr501", R1: "resistor 100k"}, {P: "J1.1 U1.VCC", O: "U1.OUT R1.1", GND: "J1.2 U1.GND R1.2"}).run(0.1);
  between(Math.abs(b.volts("O")), 0, 0.01);
  near(b.set("U1", "move", 1).run(5).volts("O"), 3.3, 0.02);
  near(b.set("U1", "move", 0).run(2.9).volts("O"), 3.3, 0.02);
  between(Math.abs(b.run(0.2).volts("O")), 0, 0.01);
});

test("An IR receiver gives a remote's key as its code: a start, then 32 bits", () => {
  const b = on(5, {U1: "ir-receiver", R1: "resistor 1M"}, {P: "J1.1 U1.VS", O: "U1.OUT R1.1", GND: "J1.2 U1.GND R1.2"}).run(0.01);
  const recorder = b.sim.record({net: b.net("O")});
  b.set("U1", "remote", 1).run(0.001).set("U1", "remote", 0).run(0.09);
  const {times, values} = recorder.take();
  const edges = [];
  for (let i = 1; i < times.length; i++) if (values[i] > 2.5 !== values[i - 1] > 2.5) edges.push(times[i]);
  near(edges[1] - edges[0], 9e-3, 0.01, "its start");
  // A bit is by how long it's high after each short low: three times as long for a 1.
  const bits = Array.from({length: 32}, (_, i) => Number(edges[4 + 2 * i] - edges[3 + 2 * i] > 1e-3));
  const bytes = [0, 8, 16, 24].map(from => bits.slice(from, from + 8).reduce((sum, bit, i) => sum + bit * 2 ** i, 0));
  assert.deepEqual(bytes, [0x00, 0xff, 0x45, 0xba]);
});

test("Sensors and chips on a bus say which lines still need a resistor", () => {
  const status = (part, up) => {
    const names = {"dht22": ["VDD", "GND", "DATA"], "ds18b20": ["VDD", "GND", "DQ"], "24lc256": ["VCC", "GND", "SDA"]}[part];
    const b = on(5, {U1: part, R1: "resistor 4.7k", R2: "resistor 4.7k", R3: "resistor 100"},
      {P: `J1.1 U1.${names[0]} R1.1 R2.1`, D: `U1.${names[2]} R3.1${up ? " R1.2" : ""}`, ...(part === "24lc256" ? {S: `U1.SCL${up ? " R2.2" : ""}`} : {}), GND: `J1.2 U1.${names[1]}`}).run(0.05);
    return b.status("U1");
  };
  for (const part of ["dht22", "ds18b20", "24lc256"]) assert.match(status(part, true), /waits for a program|needs a program/);
  assert.match(status("dht22", false), /DATA pin is low: it needs a 10 kΩ/);
  assert.match(status("24lc256", false), /SDA is low: bus lines need a 4\.7 kΩ resistor/);
});

// --- Modules ---

test("A module that only takes 3.3 V says so on 5 V, and one with a regulator of its own takes either", () => {
  const said = (part, volts, plus = "VCC") => wrong(on(volts, {M1: part, R1: "resistor 10k"}, {P: `J1.1 M1.${plus} R1.1`, GND: "J1.2 M1.GND R1.2"}).run(1));
  assert.match(said("nrf24l01", 5)[0], /M1 gets 5 V across its supply, more than the 3\.6 V it takes/);
  assert.deepEqual(said("nrf24l01", 3.3), []);
  for (const volts of [3.3, 5]) assert.deepEqual(said("oled-ssd1306-i2c", volts), []);
});

test("A WS2812 takes 12 mA for each colour it shows", () => {
  const b = on(5, {D1: "ws2812d-f5", R1: "resistor 10k"}, {P: "J1.1 D1.VDD R1.1", GND: "J1.2 D1.GND R1.2"}).run(0.05);
  const lit = () => b.sim.frame().lights.filter(light => light > 0.5).length;
  between(mean(b, "D1", 2, 0.02), 0.3e-3, 1.5e-3, "dark");
  assert.equal(lit(), 0);
  near(mean(b.set("D1", "color", 1), "D1", 2, 0.05), 12.7e-3, 0.05, "red");
  assert.equal(lit(), 1);
  near(mean(b.set("D1", "color", 4), "D1", 2, 0.05), 36.7e-3, 0.05, "white");
  assert.equal(lit(), 3);
});

test("Hi-Link modules supply their rated DC voltage on pins 4 and 3 with the AC side isolated", () => {
  const modules = ADVANCED_COMPONENT_DEFINITIONS.filter(part => part.hiLink);
  assert.equal(modules.length, 15);
  for (const {id, hiLink: {volts, watts}} of modules) {
    const b = new Bench({M1: id, R1: "resistor 1k", R2: "resistor 1k"}, {
      OUT: "M1.4 R1.1", GND: "M1.3 R1.2", L: "M1.1 R2.1", N: "M1.2 R2.2",
    }).run(0.1);
    near(b.volts("OUT") - b.volts("GND"), volts, 0.01);
    assert.equal(b.sim.circuit.supplies.length, 1, id);
    assert.equal(b.sim.circuit.supplies[0].fair, watts / volts, id);
    assert.equal(b.amps("R2", 1), 0, id);
    assert.ok(b.notices().some(({text}) => text.includes("Only the DC output")), id);
  }
});

test("An overloaded HLK-PM01 limits its current and reports the overload", () => {
  const b = new Bench({M1: "hlk-pm01", R1: "resistor 1"}, {OUT: "M1.4 R1.1", GND: "M1.3 R1.2"}).run(3);
  between(b.amps("R1", 1), 0.6, 0.76);
  assert.ok(b.notices().some(({kind}) => kind === "overload"));
});

test("An RS-485 pair carries what one sends to the other, a chip or a module, and only while DE is high", () => {
  for (const [part, pins] of [["max485", {RO: 1, RE: 2, DE: 3, DI: 4, GND: 5, A: 6, B: 7, VCC: 8}], ["max485-module", {RO: "RO", RE: "RE", DE: "DE", DI: "DI", GND: "GND", A: "A", B: "B", VCC: "VCC"}]]) {
    const pin = (ref, name) => `${ref}.${pins[name]}`;
    const pair = (data, sends) => on(5, {U1: part, U2: part, R1: "resistor 120", R2: "resistor 10k"}, {
      P: `J1.1 ${pin("U1", "VCC")} ${pin("U2", "VCC")}${data ? ` ${pin("U1", "DI")}` : ""}${sends ? ` ${pin("U1", "DE")} ${pin("U1", "RE")}` : ""}`,
      GND: `J1.2 ${pin("U1", "GND")} ${pin("U2", "GND")} ${pin("U2", "RE")} ${pin("U2", "DE")} ${pin("U2", "DI")} R2.2${data ? "" : ` ${pin("U1", "DI")}`}${sends ? "" : ` ${pin("U1", "DE")} ${pin("U1", "RE")}`}`,
      A: `${pin("U1", "A")} ${pin("U2", "A")} R1.1`, B: `${pin("U1", "B")} ${pin("U2", "B")} R1.2`, OUT: `${pin("U2", "RO")} R2.1`,
    }).run(0.01);
    for (const data of [0, 1]) {
      const b = pair(data, true);
      between((b.volts("A") - b.volts("B")) * (data ? 1 : -1), 1.5, 4, `${part} sends ${data}`);
      between(b.volts("OUT"), data ? 4.5 : 0, data ? 5 : 0.3, `${part} hears ${data}`);
    }
    // Nobody sends: a line at rest, whatever is at its input.
    const rests = pair(0, false);
    between(Math.abs(rests.volts("A") - rests.volts("B")), 0, 0.1, `${part} lets go of its line`);
    assert.match(rests.status("U1"), /^listens/);
  }
  const low = on(3.3, {M1: "max485-module", R1: "resistor 10k"}, {P: "J1.1 M1.VCC R1.1", GND: "J1.2 M1.GND R1.2"}).run(0.5);
  assert.match(wrong(low)[0], /gets 3\.3 V and needs 4\.5 V/);
});

test("An RS-485 chip made for 3.3 V works there, and takes what a 5 V microcontroller sends it", () => {
  for (const name of ["SP3481", "SP3485", "MAX3485"]) {
    const b = on(3.3, {U1: chip(name, 8), J2: "screw-terminal-2", R1: "resistor 120"}, {P: "J1.1 U1.8", V5: "J2.1 U1.2 U1.3 U1.4", GND: "J1.2 J2.2 U1.5", A: "U1.6 R1.1", B: "U1.7 R1.2"}, {
      added: [{plus: ["id-J2", 1], minus: ["id-J2", 2], volts: 5}],
    }).run(0.01);
    between(b.volts("A") - b.volts("B"), 1.5, 3.3, `${name} sends a 1`);
    assert.deepEqual(wrong(b), [], name);
  }
});
