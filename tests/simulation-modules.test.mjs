import assert from "node:assert/strict";
import {test} from "node:test";
import {load, near} from "./simulation-bench.mjs";
import {nano} from "./sketch-bench.mjs";

// Sensors, clocks, memories, port expanders and light chips, each read or driven by a sketch with the
// library people use for it.

/** What a program printed since this was last asked, line by line. */
const lines = (bench, ref = "U1") => bench.serial(ref).trim().split(/\r?\n/);
const numbers = text => text.trim().split(/\s+/).map(Number);
const PULLS = {R1: "resistor 4.7k", R2: "resistor 4.7k"};
/** A bus of two wires with everything on it that's named, and its pull-ups. */
const bus = refs => ({SDA: `U1.A4 R1.1 ${refs.map(ref => `${ref}.SDA`).join(" ")}`, SCL: `U1.A5 R2.1 ${refs.map(ref => `${ref}.SCL`).join(" ")}`});

test("sensors on one bus each answer their own library, and follow their sliders", async () => {
  const b = await nano(`
    #include <Adafruit_BME280.h>
    #include <Adafruit_ADS1X15.h>
    #include <MPU6050_light.h>
    Adafruit_BME280 bme;
    Adafruit_ADS1115 ads;
    MPU6050 mpu(Wire);
    void setup() { Serial.begin(115200); Wire.begin(); Serial.print(bme.begin(0x76)); Serial.print(ads.begin(0x48)); Serial.println(mpu.begin()); }
    void loop() {
      mpu.update();
      Serial.print(bme.readTemperature()); Serial.print(' '); Serial.print(bme.readHumidity()); Serial.print(' '); Serial.print(bme.readPressure() / 100); Serial.print(' ');
      Serial.print(ads.computeVolts(ads.readADC_SingleEnded(2)), 3); Serial.print(' '); Serial.println(mpu.getAccZ()); delay(50);
    }`, {U2: "bme280-i2c", U3: "ads1115-module", U4: "mpu6050-gy521", ...PULLS, R3: "resistor 10k", R4: "resistor 30k"},
  {"+5V": "U2.VIN U3.VDD U4.VCC R1.2 R2.2 R3.1", GND: "U2.GND U3.GND U4.GND R4.2", ...bus(["U2", "U3", "U4"]), M: "R3.2 R4.1 U3.A2"});
  b.run(0.3);
  const [begun, ...read] = lines(b);
  assert.equal(begun, "110");
  const [celsius, humidity, pressure, volts, up] = numbers(read.at(-1));
  near(celsius, 22, 0.01, "the temperature");
  near(humidity, 45, 0.02, "the humidity");
  near(pressure, 1013.25, 1e-3, "the pressure");
  near(volts, 3.75, 0.02, "the ADC's voltage");
  near(up, 1, 0.02, "which way is up");
  assert.match(b.status("U2"), /^tells the program 22 °C/);
  b.set("U2", "temperature", -12.3).set("U2", "pressure", 650).set("U4", "roll", 180).run(1.2);
  const [cold, , thin, , down] = numbers(lines(b).at(-1));
  near(cold, -12.3, 0.01, "colder");
  near(thin, 650, 2e-3, "higher up");
  near(down, -1, 0.02, "upside down");
  assert.deepEqual(b.kinds(), []);
});

test("one-wire sensors: two DS18B20 on a line, and a DHT22", async () => {
  const b = await nano(`
    #include <OneWire.h>
    #include <DallasTemperature.h>
    #include <DHT.h>
    OneWire wire(2);
    DallasTemperature sensors(&wire);
    DHT dht(4, DHT22);
    void setup() { Serial.begin(115200); dht.begin(); sensors.begin(); Serial.println(sensors.getDeviceCount()); sensors.setResolution(9); }
    void loop() { sensors.requestTemperatures(); Serial.print(sensors.getTempCByIndex(0)); Serial.print(' '); Serial.print(sensors.getTempCByIndex(1)); Serial.print(' '); Serial.print(dht.readHumidity()); Serial.print(' '); Serial.println(dht.readTemperature()); }`,
  {U2: "ds18b20", U3: "ds18b20", U4: "dht22", R1: "resistor 4.7k", R2: "resistor 10k"},
  {"+5V": "U2.VDD U3.VDD U4.VDD R1.1 R2.1", GND: "U2.GND U3.GND U4.GND", D: "U1.D2 U2.DQ U3.DQ R1.2", H: "U1.D4 U4.DATA R2.2"});
  b.set("U2", "temperature", -10.5).set("U3", "temperature", 84.5).set("U4", "temperature", -7.3).set("U4", "humidity", 61.2).run(0.5);
  const [count, read] = lines(b);
  assert.equal(count, "2");
  const [one, other, humidity, celsius] = numbers(read);
  assert.deepEqual([one, other].sort((x, y) => x - y), [-10.5, 84.5]);
  assert.deepEqual([humidity, celsius], [61.2, -7.3]);
  assert.match(b.status("U4"), /^tells the program -7\.3 °C/);
});

test("a clock keeps the time it's given, and what's written to a memory is still there without a supply", async () => {
  const b = await nano(`
    #include <RTClib.h>
    RTC_DS3231 rtc;
    void setup() {
      Serial.begin(115200); rtc.begin();
      char text[] = "YYYY-MM-DD hh:mm:ss"; Serial.println(rtc.now().toString(text));
      Wire.beginTransmission(0x50); Wire.write(0); Wire.write(0); Wire.endTransmission(); Wire.requestFrom(0x50, 5);
      while (Wire.available()) { byte c = Wire.read(); if (c != 255) Serial.write(c); } Serial.println('.');
      rtc.adjust(DateTime(2027, 2, 28, 23, 59, 59));
      Wire.beginTransmission(0x50); Wire.write(0); Wire.write(0); Wire.print("Hello"); Wire.endTransmission();
    }
    void loop() {}`, {U2: "ds3231-module", U3: "24lc256", ...PULLS, SW1: "tactile-2pin-6mm"},
  {"+5V": "U2.VCC U3.VCC R1.2 R2.2", GND: "U2.GND U3.GND U3.A0 U3.A1 U3.A2 U3.WP SW1.2", ...bus(["U2", "U3"]), RST: "U1.RST SW1.1"}, {began: Date.UTC(2026, 11, 29, 18, 30) / 1000});
  b.run(1.2);
  assert.deepEqual(lines(b), ["2026-12-29 18:30:00", "."]);
  assert.equal(b.status("U2"), "1 Mar 2027, 00:00:00");
  assert.equal(b.status("U3"), "holds 5 bytes a program wrote");
  // Off and on again.
  const supply = b.sim.circuit.supplies.findIndex(({on}) => on);
  b.sim.setSupply(supply, {on: false});
  b.run(0.3);
  b.sim.setSupply(supply, {on: true});
  b.run(0.3);
  assert.equal(lines(b)[1], "Hello.");
});

test("a memory card holds the files a sketch writes", async () => {
  const b = await nano(`
    #include <SPI.h>
    #include <SD.h>
    void setup() {
      Serial.begin(115200); Serial.println(SD.begin(10) ? "card" : "no card");
      File f = SD.open("log.txt", FILE_WRITE); for (int i = 0; i < 100; i++) { f.print("line "); f.println(i); } f.close();
      SD.mkdir("data"); f = SD.open("data/one.csv", FILE_WRITE); f.println("1,2,3"); f.close();
      f = SD.open("log.txt"); Serial.println(f.size()); f.seek(880); while (f.available()) Serial.write(f.read()); f.close();
    }
    void loop() {}`, {U2: "microsd-module"}, {"+5V": "U2.VCC", GND: "U2.GND", CS: "U2.CS U1.D10", MO: "U2.MOSI U1.D11", MI: "U2.MISO U1.D12", CK: "U2.SCK U1.D13"});
  b.run(0.4);
  assert.deepEqual(lines(b), ["card", "890", "", "line 99"]);
  assert.equal(b.status("U2"), "its card holds LOG.TXT (890 bytes), DATA/ONE.CSV (7 bytes)");
});

test("port expanders and an ADC: pins over a bus, and an interrupt when one changes", async () => {
  const b = await nano(`
    #include <Adafruit_MCP23X17.h>
    #include <Adafruit_MCP3008.h>
    #include <PCF8574.h>
    Adafruit_MCP23X17 io;
    Adafruit_MCP3008 adc;
    PCF8574 eight(0x21);
    volatile bool news;
    void isNews() { news = true; }
    void setup() {
      Serial.begin(115200); eight.pinMode(P0, OUTPUT); Serial.print(eight.begin()); Serial.println(io.begin_I2C(0x24)); adc.begin(10); eight.digitalWrite(P0, LOW);
      io.pinMode(0, OUTPUT); io.pinMode(8, INPUT_PULLUP); io.setupInterrupts(true, false, LOW); io.setupInterruptPin(8, CHANGE); attachInterrupt(digitalPinToInterrupt(2), isNews, FALLING); io.digitalRead(8);
      Serial.print(adc.readADC(0)); Serial.print(' '); Serial.println(adc.readADC(7));
    }
    void loop() { if (!news) return; news = false; Serial.print(io.getLastInterruptPin()); bool pressed = !io.digitalRead(8); Serial.println(pressed ? " pressed" : " let go"); io.digitalWrite(0, pressed); }`,
  {U2: "mcp23017", U3: "pcf8574", U4: "mcp3008", ...PULLS, R3: "resistor 10k", R4: "resistor 10k", R5: "resistor 330", D1: "led red", S1: "tactile-2pin-6mm"}, {
    "+5V": "U2.VDD U2./RST U2.A2 U3.VDD U3.A0 U4.VDD U4.VREF U4.CH7 R1.2 R2.2 R3.1 R5.1", GND: "U2.VSS U2.A0 U2.A1 U3.VSS U3.A1 U3.A2 U4.DGND U4.AGND R4.2 S1.2", ...bus(["U2", "U3"]),
    INT: "U2.INTA U1.D2", B0: "U2.GPB0 S1.1", G0: "U2.GPA0", M: "R3.2 R4.1 U4.CH0", CS: "U4./CS U1.D10", MO: "U4.DIN U1.D11", MI: "U4.DOUT U1.D12", CK: "U4.CLK U1.D13", L: "R5.2 D1.2", K: "D1.1 U3.P0",
  });
  const [begun, read] = lines(b.run(0.1));
  assert.equal(begun, "11");
  const [half, all] = numbers(read);
  near(half, 512, 0.01, "half its reference");
  assert.equal(all, 1023);
  assert.ok(b.volts("K") < 0.5, "the PCF8574 pulls the LED's pin low");
  assert.ok(b.volts("G0") < 0.1);
  b.set("S1", "press", 1).run(0.05);
  assert.ok(b.volts("G0") > 4.5, "the MCP23017's pin follows the button");
  b.set("S1", "press", 0).run(0.05);
  assert.ok(b.volts("G0") < 0.1);
  assert.deepEqual([lines(b)[0], b.status("U4")], ["8 pressed", "CH0 2.5 V (511 of 1023), CH7 5 V (1023 of 1023): a program reads it"]);
});

test("a chain of 16 pixels each shows its own colour", async () => {
  const parts = {R1: "resistor 330"}, nets = {"+5V": "", GND: "", OUT: "U1.D6 R1.1"};
  for (let i = 1; i <= 16; i++) {
    parts[`D${i}`] = "ws2812d-f5";
    nets["+5V"] += ` D${i}.VDD`;
    nets.GND += ` D${i}.GND`;
    nets[`N${i}`] = `${i === 1 ? "R1.2" : `D${i - 1}.DOUT`} D${i}.DIN`;
  }
  const b = await nano(`
    #include <Adafruit_NeoPixel.h>
    Adafruit_NeoPixel strip(16, 6, NEO_GRB + NEO_KHZ800);
    void setup() { strip.begin(); strip.setPixelColor(0, 255, 0, 0); strip.setPixelColor(1, 0, 128, 0); strip.setPixelColor(15, 10, 20, 255); strip.show(); }
    void loop() { delay(10); strip.show(); }`, parts, nets);
  b.run(0.05);
  assert.deepEqual([1, 2, 3, 16].map(i => b.status(`D${i}`)), ["red", "red 0, green 128, blue 0", "dark: the program sent it 0, 0, 0", "red 10, green 20, blue 255"]);
  const {netReading, partReading, shortVolts, voltageLabel} = await load("simulation-view/readings");
  const {circuit} = b.sim;
  const frame = b.sim.frame();
  const data = b.net("N2"), supply = b.net("+5V");
  assert.equal(voltageLabel(circuit, frame, b.net("N1")), "DATA");
  assert.equal(voltageLabel(circuit, frame, data), "DATA");
  assert.equal(voltageLabel(circuit, frame, supply), shortVolts(frame.volts[supply]));
  assert.equal(voltageLabel(circuit, frame, b.net("GND")), "0.00 V");
  const reading = netReading(circuit, frame, data);
  assert.match(reading.main, /0 V to /);
  assert.ok(reading.lines.includes(`${shortVolts(frame.volts[data])} on average`));
  assert.equal(partReading(circuit, frame, b.part("D1")).main, `${shortVolts(frame.volts[supply])} supply (VDD − GND)`);
  // The pixels stay lit through a quiet frame between updates.
  const idle = b.run(0.001).sim.frame();
  assert.ok(idle.high[data] < 0.001);
  assert.equal(voltageLabel(circuit, idle, data), "DATA");
  assert.deepEqual(b.kinds(), []);
});

test("a MAX7219 shows eight digits, all as bright and steady", async () => {
  const nets = {"+5V": "U2.V+ R1.1", GND: "U2.GND", I: "R1.2 U2.ISET", DIN: "U1.D12 U2.DIN", CLK: "U1.D11 U2.CLK", CS: "U1.D10 U2.LOAD"};
  for (const name of ["A", "B", "C", "D", "E", "F", "G", "DP"]) nets[`S${name}`] = `U2.SEG${name} DS1.${name} DS2.${name}`;
  for (let i = 0; i < 8; i++) nets[`G${i}`] = `U2.DIG${i} ${i < 4 ? `DS1.DG${i + 1}` : `DS2.DG${i - 3}`}`;
  const b = await nano(`
    #include <LedControl.h>
    LedControl lc(12, 11, 10, 1);
    void setup() { lc.shutdown(0, false); lc.setIntensity(0, 8); lc.clearDisplay(0); for (byte i = 0; i < 8; i++) lc.setDigit(0, i, i + 1, i == 3); }
    void loop() {}`, {U2: "max7219", DS1: "seven-segment-4-cc", DS2: "seven-segment-4-cc", R1: "resistor 27k"}, nets);
  assert.equal(b.run(0.1).status("U2"), "goes round 8 digits, at 9 of 16 bright, 19 mA a light");
  const {circuit} = b.sim;
  const seen = Array.from({length: 20}, () => {
    b.sim.advance(1 / 60);
    return Array.from(b.sim.frame().lights);
  });
  const lit = circuit.lights.flatMap(({part}, i) => part !== b.part("U1") && seen[0][i] > 0.05 ? [seen.map(frame => frame[i])] : []);
  // As many segments as those digits have: 2, 5, 5, 4 and a point, then 5, 6, 3 and 7.
  assert.equal(lit.length, 38);
  for (const light of lit) assert.ok(Math.max(...light) - Math.min(...light) < 0.12, `it flickers: ${Math.min(...light)} to ${Math.max(...light)}`);
});

test("a byte that goes over a bus whole comes to the same as one that goes edge by edge", async () => {
  const run = async edges => {
    const b = await nano(`
      #include <SPI.h>
      #include <Wire.h>
      #include <SD.h>
      unsigned long at;
      void took() { at = micros() - at; Serial.print("took "); Serial.println(at); at = micros(); }
      void setup() { Serial.begin(115200); Wire.begin(); Wire.setClock(400000); Serial.println(SD.begin(4)); }
      void loop() {
        at = micros();
        Wire.beginTransmission(0x3c); Wire.write(0x40); for (byte i = 0; i < 16; i++) Wire.write(i * 37); Wire.endTransmission(); took();
        byte sum = 0; Wire.beginTransmission(0x76); Wire.write(0x88); Wire.endTransmission(false); Wire.requestFrom(0x76, 24); while (Wire.available()) sum ^= Wire.read(); Serial.println(sum); took();
        Wire.beginTransmission(0x55); Serial.println(Wire.endTransmission()); took();
        File file = SD.open("LOG.TXT", FILE_WRITE); file.print("more"); file.close(); took();
        file = SD.open("LOG.TXT"); int c, all = 0; while ((c = file.read()) >= 0) all += c; file.close(); Serial.println(all); took();
      }`, {U2: "bme280-i2c", U3: "oled-ssd1306-i2c", U4: "microsd-module", ...PULLS},
    {"+5V": "U2.VIN U3.VCC U4.VCC R1.2 R2.2", GND: "U2.GND U3.GND U4.GND", ...bus(["U2", "U3"]), CS: "U1.D4 U4.CS", SCK: "U1.D13 U4.SCK", MOSI: "U1.D11 U4.MOSI", MISO: "U1.D12 U4.MISO"});
    const wires = ["SDA", "SCL", "SCK", "MOSI", "MISO"];
    // Someone who looks at the clocks sees each edge of them.
    const seen = edges ? ["SCL", "SCK"].map(name => b.sim.record({net: b.net(name)})) : [];
    b.run(0.03);
    b.sim.frame();
    b.run(0.1);
    const {volts, lights} = b.sim.frame();
    return {read: lines(b), volts: wires.map(name => volts[b.net(name)]), lights: [...lights], flips: seen.map(recorder => recorder.take().times.length), status: ["U2", "U3", "U4"].map(ref => b.status(ref))};
  };
  const [whole, edges] = [await run(false), await run(true)];
  assert.ok(edges.flips.every(count => count > 2000), "every edge is there to see");
  assert.ok(whole.read.length > 20);
  const took = line => /^took (\d+)$/.exec(line)?.[1];
  whole.read.forEach((line, i) => {
    // What it read is the same, and it took as long: micros() goes in steps of 4.
    if (took(line)) assert.ok(Math.abs(took(line) - took(edges.read[i])) <= Math.max(8, 0.01 * took(line)), `line ${i}: ${line}, and edge by edge ${edges.read[i]}`);
    else assert.equal(line, edges.read[i]);
  });
  whole.volts.forEach((volts, i) => near(volts, edges.volts[i], 0.02, `wire ${i}`));
  whole.lights.forEach((light, i) => near(light, edges.lights[i], 0.02, `light ${i}`));
  assert.deepEqual(whole.status, edges.status);
});
