import assert from "node:assert/strict";
import {test} from "node:test";
import {load, near} from "./simulation-bench.mjs";
import {nano} from "./sketch-bench.mjs";

// Displays, driven as people drive them: by sketches with the libraries they'd use, over the wires.

const {blockAt, dotAt, SCREENS} = await load("parts/screens");
const {measure} = await load("simulation/index");
const {lastRise} = await load("simulation-view/index");

// "Hi" in the letters of Adafruit's library.
const HI = `
  #...#...#..
  #...#......
  #...#..##..
  #####...#..
  #...#...#..
  #...#...#..
  #...#..###.`.trim().split(/\s+/);
const oled = (how, begin = "SSD1306_SWITCHCAPVCC, 0x3C") => `
  #include <SPI.h>
  #include <Wire.h>
  #include <Adafruit_GFX.h>
  #include <Adafruit_SSD1306.h>
  Adafruit_SSD1306 display(128, 64, ${how});
  void setup() {
    display.begin(${begin});
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.print("Hi");
    display.drawPixel(127, 63, SSD1306_WHITE);
    display.display();
  }
  void loop() {}`;
const TWO_WIRES = {"+5V": "U2.VCC", GND: "U2.GND", SDA: "U1.A4 U2.SDA", SCL: "U1.A5 U2.SCL"};

test("an OLED shows what a sketch draws, over two wires and over SPI", async () => {
  for (const [part, how, nets] of [
    ["oled-ssd1306-i2c", "&Wire, -1", TWO_WIRES],
    ["oled-ssd1306-spi", "&SPI, 9, 8, 10", {"+5V": "U2.VCC", GND: "U2.GND", CLK: "U1.D13 U2.D0", DIN: "U1.D11 U2.D1", RES: "U1.D8 U2.RES", DC: "U1.D9 U2.DC", CS: "U1.D10 U2.CS"}],
  ]) {
    const bench = await nano(oled(how), {U2: part}, nets);
    const rows = bench.run(0.2).screen("U2");
    assert.deepEqual([rows.length, rows[0].length], [64, 128]);
    assert.deepEqual(rows.slice(0, 7).map(row => row.slice(0, 11)), HI, part);
    assert.equal(rows[63], `${".".repeat(127)}#`, part);
    assert.equal(rows.join("").replaceAll(".", "").length, HI.join("").replaceAll(".", "").length + 1, part);
    assert.match(bench.status("U2"), /^on: \d+ of its dots are lit$/);
    assert.deepEqual(bench.kinds(), []);
  }
});

test("an OLED nobody gets through to says why", async () => {
  const other = await nano(oled("&Wire, -1", "SSD1306_SWITCHCAPVCC, 0x3D"), {U2: "oled-ssd1306-i2c"}, TWO_WIRES);
  assert.equal(other.run(0.1).status("U2"), "the program asks for 0x3D, and this one is at 0x3C");
  const crossed = await nano(oled("&Wire, -1"), {U2: "oled-ssd1306-i2c"}, {...TWO_WIRES, SDA: "U1.A4 U2.SCL", SCL: "U1.A5 U2.SDA"});
  assert.equal(crossed.run(0.1).status("U2"), "its SDA and SCL are swapped");
});

const lcd = `
  #include <LiquidCrystal.h>
  LiquidCrystal lcd(12, 11, 5, 4, 3, 2);
  byte box[8] = {31, 17, 17, 17, 17, 17, 31, 0};
  void setup() {
    lcd.createChar(1, box);
    lcd.begin(16, 2);
    lcd.write(byte(1));
    lcd.print("Hi there");
    lcd.setCursor(4, 1);
    lcd.print(21.5, 1);
    lcd.print("\\xdf""C");
  }
  void loop() {}`;
const LCD_NETS = {
  "+5V": "U2.VDD RV1.1 R1.1", GND: "U2.VSS U2.RW U2.K RV1.3", VO: "U2.VO RV1.2", BL: "R1.2 U2.A",
  RS: "U1.D12 U2.RS", E: "U1.D11 U2.E", D4: "U1.D5 U2.D4", D5: "U1.D4 U2.D5", D6: "U1.D3 U2.D6", D7: "U1.D2 U2.D7",
};
const LCD_PARTS = {U2: "lcd-1602", RV1: "potentiometer 10k", R1: "resistor 220"};

test("a character LCD shows a sketch's words once its contrast is right", async () => {
  const bench = await nano(lcd, LCD_PARTS, LCD_NETS);
  assert.match(bench.run(0.1).status("U2"), /^too pale to read: its VO pin is at 2\.96 V, and about 0\.5 V is right$/);
  assert.ok(!bench.screen("U2").join("").includes("#"));
  const knob = bench.sim.circuit.controls.find(({part}) => part === bench.part("RV1"));
  bench.set("RV1", knob.id, 0.9).run(0.1);
  assert.equal(bench.status("U2"), 'shows "▪Hi there" and "    21.5°C"');
  const rows = bench.screen("U2");
  assert.deepEqual([rows.length, rows[0].length], [16, 80]);
  // Its own letter, then an H.
  assert.deepEqual(rows.slice(0, 8).map(row => row.slice(0, 10)), [
    "######...#", "#...##...#", "#...##...#", "#...######", "#...##...#", "#...##...#", "######...#", "..........",
  ]);
  near(bench.volts("BL"), 3.51, 0.03);
  assert.deepEqual(bench.kinds(), []);
});

test("every display's dots are on its glass", () => {
  for (const [id, look] of Object.entries(SCREENS)) {
    const [columns, rows] = look.block ? [80, 16] : [128, 64];
    const [x, y] = dotAt(look, columns - 1, rows - 1);
    assert.ok(look.first.every(at => at >= 0) && x + look.size <= look.width && y + look.size <= look.height, id);
    if (!look.block) continue;
    const {block: {columns: across, rows: down}} = look;
    const [left, top, width, height] = blockAt(look, columns / across - 1, rows / down - 1);
    assert.ok(left <= x && top <= y && left + width <= look.width && top + height <= look.height, id);
    // The blocks don't touch.
    assert.ok(blockAt(look, 0, 0)[2] < look.block.across && blockAt(look, 0, 0)[3] < look.block.down, id);
  }
});

test("the bits on a data line are bursts, not a wave of so many hertz", async () => {
  const bench = await nano(`
    #include <Wire.h>
    void setup() { Wire.begin(); analogWrite(9, 100); }
    void loop() {
      Wire.beginTransmission(0x3C);
      for (byte i = 0; i < 8; i++) Wire.write(i);
      Wire.endTransmission();
      delay(4);
    }`, {R1: "resistor 4.7k", R2: "resistor 4.7k"}, {"+5V": "R1.1 R2.1", SDA: "U1.A4 R1.2", SCL: "U1.A5 R2.2", D9: "U1.D9"});
  bench.run(0.1).sim.frame();
  const recorder = bench.sim.record({net: bench.net("SCL")});
  const frame = bench.run(0.05).sim.frame();
  assert.equal(frame.hertz[bench.net("SCL")], 0);
  assert.equal(frame.duty[bench.net("SCL")], 0);
  near(frame.hertz[bench.net("D9")], 490.2, 0.01);
  const trace = recorder.take();
  const {bursts, low, high} = measure(trace);
  // An address nobody answers to: 9 clocks at 100 kHz, every 4 ms.
  near(bursts.seconds, 90e-6, 0.15);
  const start = lastRise(trace, (low + high) / 2, 0.15 * (high - low), trace.times.at(-1), bursts.calm);
  const before = lastRise(trace, (low + high) / 2, 0.15 * (high - low), start - 1e-4, bursts.calm);
  near(start - before, 4.1e-3, 0.03);
});
