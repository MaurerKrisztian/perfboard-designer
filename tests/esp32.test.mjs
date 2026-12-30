import assert from "node:assert/strict";
import {test} from "node:test";
import {program} from "./sketch-bench.mjs";
import {between, circuit, example, explain, load, near, on, Simulation, simulationNetlist} from "./simulation-bench.mjs";

const {askPage, openSocket, ProgramNetwork} = await load("simulation-player/network");
const {microcontroller} = await load("parts/microcontrollers");
const {examplesFor, fittedSketch, starterSketch} = await load("sketches/index");

// Sketches on ESP32 boards, in circuits: compiled for the 32-bit chip that stands for each, and run there,
// with the libraries people use on them.

/** A DevKit V1, U1, fed by USB's 5 V and running a sketch, with what else there is. */
const esp32 = async (code, parts = {}, {GND: ground = "", "+5V": plus = "", "+3V3": rail = "", ...nets} = {}, settings = {}) =>
  on(5, {U1: "esp32-devkit-v1-30", ...parts}, {"+5V": `J1.1 U1.VIN ${plus}`, GND: `J1.2 U1.GND ${ground}`, ...(rail ? {"+3V3": `U1.3V3 ${rail}`} : {}), ...nets},
    {...settings, programs: {U1: await program(code, {board: "esp32", mhz: 240})}});
/** What a program printed since this was last asked, line by line. */
const lines = (bench, ref = "U1") => bench.serial(ref).trim().split(/\r?\n/);
const numbers = text => text.trim().split(/\s+/).map(Number);
const PULLS = {R1: "resistor 4.7k", R2: "resistor 4.7k"};
/** The bus of two wires at its usual pins. */
const bus = refs => ({SDA: `U1.D21 R1.1 ${refs.map(ref => `${ref}.SDA`).join(" ")}`, SCL: `U1.D22 R2.1 ${refs.map(ref => `${ref}.SCL`).join(" ")}`});

test("Blink blinks its own LED and one on a pin, at 3.3 V", async () => {
  const b = await esp32(`
    void setup() { Serial.begin(115200); pinMode(2, OUTPUT); pinMode(5, OUTPUT); Serial.printf("Hello from %s\\n", ESP.getChipModel()); }
    void loop() { digitalWrite(2, HIGH); digitalWrite(5, HIGH); delay(100); digitalWrite(2, LOW); digitalWrite(5, LOW); delay(100); }`,
  {R1: "resistor 220", D1: "led red"}, {A: "U1.D5 R1.1", B: "R1.2 D1.A", GND: "D1.K"});
  b.run(0.45);
  assert.match(b.serial("U1"), /^Hello from ESP32-D0WD/);
  between(b.volts("A"), 2.9, 3.3, "a pin that's high");
  between(b.amps("D1", 1) || b.amps("D1", 2), -0.01, 0.01);
  b.run(0.1);
  near(b.hertz("A", 1), 5, 0.05);
  assert.deepEqual(b.kinds(), []);
});

test("it reads a knob and a button, dims by PWM and puts out a voltage", async () => {
  const b = await esp32(`
    void setup() { Serial.begin(115200); pinMode(4, INPUT_PULLUP); ledcAttach(18, 5000, 8); ledcWrite(18, 64); analogWrite(19, 128); dacWrite(25, 128); }
    void loop() { Serial.printf("%d %d %d\\n", analogRead(34), analogReadMilliVolts(34), digitalRead(4)); delay(20); }`,
  {R1: "resistor 10k", R2: "resistor 10k", R3: "resistor 10k", R4: "resistor 10k", R5: "resistor 10k", S1: "tactile-2pin-6mm"},
  {"+3V3": "R1.1", M: "R1.2 R2.1 U1.D34", GND: "R2.2 S1.2 R3.2 R4.2 R5.2", B: "U1.D4 S1.1", P: "U1.D18 R3.1", Q: "U1.D19 R4.1", V: "U1.D25 R5.1"});
  b.run(0.5);
  const [count, millivolts, up] = numbers(lines(b).at(-1));
  near(count, 2048, 0.03, "half of 4095");
  near(millivolts, 1650, 0.03);
  assert.equal(up, 1);
  near(b.volts("V"), 128 / 255 * 3.3, 0.05, "its DAC");
  near(b.hertz("P", 0.1), 5000, 0.01);
  b.sim.frame();
  near(b.run(0.1).sim.frame().volts[b.net("P")], 0.25 * 3.3, 0.05, "the average of a PWM");
  b.set("S1", "press", 1).run(0.05);
  assert.equal(numbers(lines(b).at(-1))[2], 0);
  assert.deepEqual(b.kinds(), []);
});

test("sensors on one bus each answer their own library", async () => {
  const b = await esp32(`
    #include <Adafruit_BME280.h>
    #include <Adafruit_ADS1X15.h>
    #include <MPU6050_light.h>
    Adafruit_BME280 bme;
    Adafruit_ADS1115 ads;
    MPU6050 mpu(Wire);
    void setup() { Serial.begin(115200); Wire.begin(); Serial.print(bme.begin(0x76)); Serial.print(ads.begin(0x48)); Serial.println(mpu.begin()); }
    void loop() { mpu.update(); Serial.printf("%.2f %.2f %.2f %.3f %.2f\\n", bme.readTemperature(), bme.readHumidity(), bme.readPressure() / 100, ads.computeVolts(ads.readADC_SingleEnded(2)), mpu.getAccZ()); delay(50); }`,
  {U2: "bme280-i2c", U3: "ads1115-module", U4: "mpu6050-gy521", ...PULLS, R3: "resistor 10k", R4: "resistor 10k"},
  {"+3V3": "U2.VIN U3.VDD U4.VCC R1.2 R2.2 R3.1", GND: "U2.GND U3.GND U4.GND R4.2", ...bus(["U2", "U3", "U4"]), M: "R3.2 R4.1 U3.A2"});
  b.run(0.5);
  const [begun, ...read] = lines(b);
  assert.equal(begun, "110");
  const [celsius, humidity, pressure, volts, up] = numbers(read.at(-1));
  near(celsius, 22, 0.01, "the temperature");
  near(humidity, 45, 0.02, "the humidity");
  near(pressure, 1013.25, 1e-3, "the pressure");
  near(volts, 1.65, 0.02, "the ADC's voltage");
  near(up, 1, 0.02, "which way is up");
  assert.deepEqual(b.kinds(), []);
});

test("one-wire sensors: two DS18B20 on a line, and a DHT22", async () => {
  const b = await esp32(`
    #include <OneWire.h>
    #include <DallasTemperature.h>
    #include <DHT.h>
    OneWire wire(4);
    DallasTemperature sensors(&wire);
    DHT dht(15, DHT22);
    void setup() { Serial.begin(115200); dht.begin(); sensors.begin(); Serial.println(sensors.getDeviceCount()); sensors.setResolution(9); }
    void loop() { sensors.requestTemperatures(); Serial.printf("%.1f %.1f %.1f %.1f\\n", sensors.getTempCByIndex(0), sensors.getTempCByIndex(1), dht.readHumidity(), dht.readTemperature()); }`,
  {U2: "ds18b20", U3: "ds18b20", U4: "dht22", R1: "resistor 4.7k", R2: "resistor 10k"},
  {"+3V3": "U2.VDD U3.VDD U4.VDD R1.1 R2.1", GND: "U2.GND U3.GND U4.GND", D: "U1.D4 U2.DQ U3.DQ R1.2", H: "U1.D15 U4.DATA R2.2"});
  b.set("U2", "temperature", -10.5).set("U3", "temperature", 84.5).set("U4", "temperature", -7.3).set("U4", "humidity", 61.2).run(0.6);
  const [count, read] = lines(b);
  assert.equal(count, "2");
  const [one, other, humidity, celsius] = numbers(read);
  assert.deepEqual([one, other].sort((x, y) => x - y), [-10.5, 84.5]);
  assert.deepEqual([humidity, celsius], [61.2, -7.3]);
});

test("a memory card holds the files a sketch writes", async () => {
  const b = await esp32(`
    #include <SPI.h>
    #include <SD.h>
    void setup() {
      Serial.begin(115200); Serial.println(SD.begin(5) ? "card" : "no card");
      File f = SD.open("/log.txt", FILE_WRITE); for (int i = 0; i < 100; i++) f.printf("line %d\\n", i); f.close();
      f = SD.open("/log.txt", FILE_APPEND); f.print("end"); f.close();
      SD.mkdir("/data"); f = SD.open("/data/one.csv", FILE_WRITE); f.println("1,2,3"); f.close();
      f = SD.open("/A longer name.txt", FILE_WRITE); f.print("hi"); f.close();
      f = SD.open("/log.txt"); Serial.println(f.size()); f.seek(782); while (f.available()) Serial.write(f.read()); Serial.println(); f.close();
      File root = SD.open("/"); while (File entry = root.openNextFile()) Serial.printf("%s %d %d\\n", entry.name(), entry.isDirectory(), entry.size());
    }
    void loop() {}`, {U2: "microsd-module"}, {"+5V": "U2.VCC", GND: "U2.GND", CS: "U2.CS U1.D5", MO: "U2.MOSI U1.D23", MI: "U2.MISO U1.D19", CK: "U2.SCK U1.D18"});
  b.run(0.6);
  assert.deepEqual(lines(b), ["card", "793", "line 99", "end", "log.txt 0 793", "data 1 0", "A longer name.txt 0 2"]);
  assert.equal(b.status("U2"), "its card holds log.txt (793 bytes), data/one.csv (7 bytes), A longer name.txt (2 bytes)");
});

for (const [name, code] of [["Adafruit_NeoPixel", `
    #include <Adafruit_NeoPixel.h>
    Adafruit_NeoPixel strip(8, 13, NEO_GRB + NEO_KHZ800);
    void setup() { strip.begin(); strip.setPixelColor(0, 255, 0, 0); strip.setPixelColor(1, 0, 128, 0); strip.setPixelColor(7, 10, 20, 255); strip.show(); }
    void loop() { delay(10); strip.show(); }`], ["FastLED", `
    #include <FastLED.h>
    CRGB leds[8];
    void setup() { FastLED.addLeds<WS2812B, 13, GRB>(leds, 8); leds[0] = CRGB::Red; leds[1] = CRGB(0, 128, 0); leds[7] = CRGB(10, 20, 255); FastLED.show(); }
    void loop() { delay(10); }`]]) {
  test(`a chain of pixels shows what ${name} sends it`, async () => {
    const parts = {R1: "resistor 330"}, nets = {"+5V": "", GND: "", OUT: "U1.D13 R1.1"};
    for (let i = 1; i <= 8; i++) {
      parts[`D${i}`] = "ws2812d-f5";
      nets["+5V"] += ` D${i}.VDD`;
      nets.GND += ` D${i}.GND`;
      nets[`N${i}`] = `${i === 1 ? "R1.2" : `D${i - 1}.DOUT`} D${i}.DIN`;
    }
    const b = await esp32(code, parts, nets);
    b.run(0.05);
    assert.deepEqual([1, 2, 3, 8].map(i => b.status(`D${i}`)), ["red", "red 0, green 128, blue 0", "dark: the program sent it 0, 0, 0", "red 10, green 20, blue 255"]);
    assert.deepEqual(b.kinds(), []);
  });
}

test("an OLED shows what a sketch draws, over two wires and over SPI", async () => {
  for (const [part, how, nets] of [
    ["oled-ssd1306-i2c", "&Wire, -1", {"+3V3": "U2.VCC", GND: "U2.GND", SDA: "U1.D21 U2.SDA", SCL: "U1.D22 U2.SCL"}],
    ["oled-ssd1306-spi", "&SPI, 16, 17, 5", {"+3V3": "U2.VCC", GND: "U2.GND", CLK: "U1.D18 U2.D0", DIN: "U1.D23 U2.D1", RES: "U1.TX2 U2.RES", DC: "U1.RX2 U2.DC", CS: "U1.D5 U2.CS"}],
  ]) {
    const b = await esp32(`
      #include <SPI.h>
      #include <Wire.h>
      #include <Adafruit_SSD1306.h>
      Adafruit_SSD1306 display(128, 64, ${how});
      void setup() { display.begin(SSD1306_SWITCHCAPVCC, 0x3C); display.clearDisplay(); display.fillRect(10, 20, 30, 5, SSD1306_WHITE); display.display(); }
      void loop() {}`, {U2: part}, nets);
    const rows = b.run(0.2).screen("U2");
    assert.equal(rows.join("").replaceAll(".", "").length, 150, part);
    assert.equal(rows[20].slice(9, 41), `.${"#".repeat(30)}.`, part);
    assert.deepEqual(b.kinds(), []);
  }
});

test("a servo turns to where ESP32Servo tells it", async () => {
  const b = await esp32(`
    #include <ESP32Servo.h>
    Servo servo;
    void setup() { servo.attach(13, 500, 2500); servo.write(30); delay(600); servo.write(150); }
    void loop() {}`, {M1: "servo-sg90"}, {D: "U1.D13 M1.PWM", "+5V": "M1.VCC", GND: "M1.GND"});
  const angle = () => Number(/(\d+)°/.exec(b.status("M1"))?.[1]);
  b.run(0.55);
  between(angle(), 28, 32);
  b.run(0.8);
  between(angle(), 148, 152);
});

// --- The boards ---

test("an ESP32-S3's and a C3's own RGB LED shows what a sketch tells it, and BOOT can be read", async () => {
  for (const [id, board, mhz, boot] of [["esp32-s3-devkitc", "esp32-s3", 240, 0], ["esp32-c3-devkitm", "esp32-c3", 160, 9]]) {
    const b = on(5, {U1: id}, {"+5V": "J1.1 U1.5V", GND: "J1.2 U1.GND"}, {programs: {U1: await program(`
      void setup() { Serial.begin(115200); pinMode(${boot}, INPUT_PULLUP); rgbLedWrite(RGB_BUILTIN, 0, 0, 200); }
      void loop() { static bool was; bool now = !digitalRead(${boot}); if (now && !was) { Serial.println("pressed"); digitalWrite(LED_BUILTIN, HIGH); } was = now; delay(10); }`,
    {board, mhz})}});
    const lights = () => b.sim.circuit.lights.flatMap(({id: light, part}, i) => part === b.part("U1") && light.startsWith("color-") ? [b.sim.frame().lights[i]] : []);
    b.run(0.2);
    lights();
    b.run(0.1);
    const [red, green, blue] = lights();
    assert.ok(blue > 0.5 && red < 0.01 && green < 0.01, `${id}: ${[red, green, blue]}`);
    b.set("U1", "boot", 1).run(0.1);
    assert.equal(b.serial("U1").trim(), "pressed", id);
    b.set("U1", "boot", 0).run(0.1);
    lights();
    b.run(0.1);
    const white = lights();
    assert.ok(white.every(light => light > 0.2), `${id}: ${white}`);
    assert.deepEqual(b.kinds(), [], id);
  }
});

test("Feathers with an ESP32 run sketches, their NeoPixel lit once its power is on", async () => {
  for (const [id, power] of [["feather-esp32-v2", "NEOPIXEL_I2C_POWER"], ["feather-esp32-s3", "NEOPIXEL_POWER"], ["feather-huzzah32", ""]]) {
    const b = on(5, {U1: id, R1: "resistor 330", D1: "led red"}, {"+5V": "J1.1 U1.VBUS", GND: "J1.2 U1.GND D1.K", A: "U1.A1 R1.1", K: "R1.2 D1.A"}, {programs: {U1: await program(`
      ${power && "#include <Adafruit_NeoPixel.h>\nAdafruit_NeoPixel pixel(1, PIN_NEOPIXEL, NEO_GRB + NEO_KHZ800);"}
      void setup() { pinMode(A1, OUTPUT); digitalWrite(A1, HIGH); pinMode(LED_BUILTIN, OUTPUT); digitalWrite(LED_BUILTIN, HIGH); ${power && `
        pinMode(${power}, OUTPUT); digitalWrite(${power}, HIGH); delay(5); pixel.begin(); pixel.setPixelColor(0, 0, 255, 0); pixel.show();`} }
      void loop() { delay(100); }`, {board: id, mhz: 240})}});
    b.run(0.2).sim.frame();
    const frame = b.run(0.1).sim.frame();
    const lit = b.sim.circuit.lights.flatMap(({id: light, part}, i) => part === b.part("U1") && frame.lights[i] > 0.1 ? [light] : []);
    assert.deepEqual(lit.sort(), power ? ["color-G", "led"] : ["led"], id);
    between(b.volts("A"), 2.8, 3.3, id);
    assert.deepEqual(b.kinds(), [], id);
  }
});

// --- What the chip does besides ---

test("tasks on both cores, queues, a timer and an interrupt work together", async () => {
  const b = await esp32(`
    QueueHandle_t queue; hw_timer_t *timer; volatile int ticks, presses;
    void IRAM_ATTR onTick() { ticks++; }
    void IRAM_ATTR onPress() { presses++; }
    void blink(void *) { pinMode(5, OUTPUT); for (;;) { digitalWrite(5, !digitalRead(5)); vTaskDelay(pdMS_TO_TICKS(50)); } }
    void count(void *) { for (int i = 0;; i++) { xQueueSend(queue, &i, portMAX_DELAY); delay(20); } }
    void setup() {
      Serial.begin(115200); queue = xQueueCreate(4, sizeof(int)); pinMode(4, INPUT_PULLUP); attachInterrupt(4, onPress, FALLING);
      xTaskCreatePinnedToCore(blink, "blink", 2048, nullptr, 1, nullptr, 0); xTaskCreatePinnedToCore(count, "count", 2048, nullptr, 1, nullptr, 1);
      timer = timerBegin(1000000); timerAttachInterrupt(timer, onTick); timerAlarm(timer, 1000, true, 0);
    }
    void loop() { int got; if (xQueueReceive(queue, &got, portMAX_DELAY)) Serial.printf("%d %d %d\\n", got, ticks, presses); }`,
  {S1: "tactile-2pin-6mm", R1: "resistor 10k"}, {B: "U1.D4 S1.1", GND: "S1.2 R1.2", O: "U1.D5 R1.1"});
  b.run(0.3).set("S1", "press", 1).run(0.1).set("S1", "press", 0).run(0.1);
  const [got, ticks, presses] = numbers(lines(b).at(-1));
  between(got, 20, 26);
  between(ticks, got * 20 - 5, got * 20 + 30);
  between(presses, 1, 3);
  near(b.hertz("O", 0.6), 10, 0.05);
  assert.deepEqual(b.kinds(), []);
});

test("what it stores is there after a reset; deep sleep starts it again, by time or by a pin", async () => {
  const b = await esp32(`
    #include <Preferences.h>
    Preferences store; RTC_DATA_ATTR int naps;
    void setup() {
      Serial.begin(115200); store.begin("app"); int runs = store.getInt("runs") + 1; store.putInt("runs", runs);
      Serial.printf("run %d, nap %d, why %d\\n", runs, naps++, (int)esp_sleep_get_wakeup_cause());
      esp_sleep_enable_ext0_wakeup(GPIO_NUM_4, 0); if (naps < 3) esp_sleep_enable_timer_wakeup(100000);
      Serial.flush(); esp_deep_sleep_start();
    }
    void loop() {}`, {S1: "tactile-2pin-6mm", R1: "resistor 10k"}, {"+3V3": "R1.1", B: "U1.D4 S1.1 R1.2", GND: "S1.2"});
  const said = () => lines(b).filter(line => line.startsWith("run"));
  b.run(0.05);
  assert.deepEqual(said(), ["run 1, nap 0, why 0"]);
  assert.match(b.status("U1"), /asleep/);
  b.run(1.5);
  assert.deepEqual(said(), ["run 2, nap 1, why 4", "run 3, nap 2, why 4"], "by its timer");
  b.set("S1", "press", 1).run(0.05).set("S1", "press", 0).run(0.3);
  assert.equal(said()[0], "run 4, nap 3, why 2", "by the button");
  b.set("U1", "reset", 1).run(0.05).set("U1", "reset", 0).run(0.3);
  // It had woken again and again for as long as the button was down, each time counted.
  const again = said();
  assert.match(again[0], /^run \d+, nap 0, why 0$/, "after a reset");
  assert.ok(numbers(again[0].replace(/\D+/g, " "))[0] > 4);
});

test("a program that goes wrong says so as the chip does, and starts again", async () => {
  const b = await esp32(`
    void setup() { Serial.begin(115200); Serial.println("begun"); delay(20); int *nowhere = (int *)4; *nowhere = 1; }
    void loop() {}`);
  b.run(1);
  const text = b.serial("U1");
  assert.match(text, /begun[\s\S]*Guru Meditation Error[\s\S]*begun/);
  assert.deepEqual(b.kinds(), ["error program"]);
  assert.match(b.notices()[0].text, /started again/);
});

// --- Its web pages ---

/** Whoever is at the page, on a program's network, and a way to run on until something has come. */
function browser(bench, ref = "U1") {
  const part = bench.part(ref);
  const network = new ProgramNetwork(ask => bench.sim.net(part, ask));
  const until = (done, most = 3) => {
    for (let ran = 0; !done() && ran < most; ran += 0.01) {
      bench.run(0.01);
      for (const {events} of bench.sim.takeNetwork()) network.hear(events);
    }
    assert.ok(done(), "nothing came");
  };
  const ask = (method, path, more = {}) => {
    let answer, over = false;
    const body = [];
    askPage(network, 80, network.address, {method, path, ...more}, {head: head => { answer = head; }, body: bytes => body.push(...bytes), end: why => { over = why ?? true; }});
    until(() => over);
    return {...answer, over, text: new TextDecoder().decode(Uint8Array.from(body))};
  };
  return {network, until, ask, get: (path, more) => ask("GET", path, more)};
}

test("a sketch's web server answers what a browser asks, and its page switches an LED", async () => {
  const b = await esp32(`
    #include <WiFi.h>
    #include <WebServer.h>
    #include <ESPmDNS.h>
    WebServer server(80);
    void page() { server.send(200, "text/html", "<h1>Lamp " + String(digitalRead(5) ? "on" : "off") + "</h1>"); }
    void setup() {
      Serial.begin(115200); pinMode(5, OUTPUT); WiFi.begin("home", "password1");
      while (WiFi.status() != WL_CONNECTED) { delay(100); Serial.print("."); }
      Serial.println(WiFi.localIP()); MDNS.begin("lamp");
      server.on("/", page);
      server.on("/set", HTTP_POST, [] { digitalWrite(5, server.arg("lamp") == "on"); server.sendHeader("Location", "/"); server.send(303); });
      server.on("/long", [] { server.setContentLength(CONTENT_LENGTH_UNKNOWN); server.send(200, "text/plain", ""); for (int i = 0; i < 300; i++) server.sendContent(String(i) + "\\n"); });
      server.begin();
    }
    void loop() { server.handleClient(); }`, {R1: "resistor 330", D1: "led green"}, {A: "U1.D5 R1.1", K: "R1.2 D1.A", GND: "D1.K"});
  const {network, until, ask, get} = browser(b);
  until(() => network.ports.includes(80));
  assert.deepEqual([network.address, network.name], ["192.168.1.42", "lamp"]);
  assert.match(b.serial("U1"), /^\.+192\.168\.1\.42/);
  assert.equal(get("/").text, "<h1>Lamp off</h1>");
  const {status, headers} = ask("POST", "/set", {headers: [["Content-Type", "application/x-www-form-urlencoded"]], body: new TextEncoder().encode("lamp=on")});
  assert.deepEqual([status, headers.find(([name]) => name === "Location")[1]], [303, "/"]);
  between(b.run(0.01).volts("A"), 2.8, 3.3, "the LED's pin");
  assert.equal(get("/").text, "<h1>Lamp on</h1>");
  assert.equal(get("/long").text, Array.from({length: 300}, (_, i) => `${i}\n`).join(""));
  assert.equal(get("/nowhere").status, 404);
  assert.deepEqual(b.kinds(), []);
});

test("web sockets and server events reach a page as they happen", async () => {
  const b = await esp32(`
    #include <WiFi.h>
    #include <ESPAsyncWebServer.h>
    AsyncWebServer server(80);
    AsyncWebSocket ws("/ws");
    AsyncEventSource events("/events");
    bool led;
    String fill(const String &name) { return name == "STATE" ? led ? "ON" : "OFF" : ""; }
    void onEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len) {
      if (type == WS_EVT_CONNECT) Serial.printf("#%u came\\n", client->id());
      if (type == WS_EVT_DISCONNECT) Serial.printf("#%u went\\n", client->id());
      if (type != WS_EVT_DATA) return;
      AwsFrameInfo *info = (AwsFrameInfo *)arg;
      if (!info->final || info->index || info->len != len || info->opcode != WS_TEXT) return;
      data[len] = 0;
      if (!strcmp((char *)data, "toggle")) { led = !led; ws.textAll(String(led)); } else client->text(String(strlen((char *)data)));
    }
    void setup() {
      Serial.begin(115200); WiFi.softAP("lamp", "password1");
      ws.onEvent(onEvent); server.addHandler(&ws);
      events.onConnect([](AsyncEventSourceClient *client) { client->send("hello", NULL, 7, 10000); }); server.addHandler(&events);
      server.on("/", HTTP_GET, [](AsyncWebServerRequest *request) { request->send_P(200, "text/html", "<b>%STATE%</b> 100%", fill); });
      server.begin();
    }
    void loop() { ws.cleanupClients(); events.send(String(millis() / 100).c_str(), "tenths"); delay(100); }`);
  const {network, until, get} = browser(b);
  until(() => network.ports.includes(80));
  assert.equal(network.address, "192.168.4.1");
  assert.equal(get("/").text, "<b>OFF</b> 100%");

  const heard = [], open = [];
  const socket = openSocket(network, 80, "lamp", "/ws", [], {open: () => open.push(true), message: text => heard.push(text), closed: code => heard.push(code)});
  until(() => open.length);
  socket.send("toggle");
  // Longer than what fits a short frame's length.
  socket.send("x".repeat(300));
  until(() => heard.length === 2);
  assert.deepEqual(heard, ["1", "300"]);
  assert.equal(get("/").text, "<b>ON</b> 100%");
  socket.close();
  let said = "";
  until(() => /#1 went/.test(said += b.serial("U1")));

  let text = "";
  const stop = askPage(network, 80, "lamp", {method: "GET", path: "/events", headers: [["Accept", "text/event-stream"]]}, {head() {}, body: bytes => { text += new TextDecoder().decode(bytes); }, end: () => assert.fail("it hung up")});
  until(() => (text.match(/event: tenths/g) ?? []).length > 3);
  assert.match(text, /^retry: 10000\r\nid: 7\r\ndata: hello\r\n\r\nevent: tenths\r\ndata: \d+\r\n\r\n/);
  stop();
  b.run(0.3);
  assert.equal(get("/").status, 200, "it goes on after the page went");
  assert.deepEqual(b.kinds(), []);
});

// --- The sketches to start from ---

/** An example as the editor would put it into a circuit of its own, and that circuit running it. */
async function sketchExample(id, parts, nets, name = "esp32") {
  const board = microcontroller(name);
  const found = examplesFor(board).find(item => item.id === id);
  const code = fittedSketch(found, [], board);
  return {code, bench: await esp32(code, parts, nets)};
}

test("the web switch example switches the LED from its page", async () => {
  const {bench} = await sketchExample("web-switch", {R1: "resistor 1M"}, {LED: "U1.D2 R1.1", GND: "R1.2"});
  const {network, until, get} = browser(bench);
  until(() => network.ports.includes(80));
  assert.match(get("/").text, /<h1>The LED is off<\/h1>\s*<a href="\/switch">Turn it on<\/a>/);
  assert.equal(get("/switch").status, 303);
  between(bench.volts("LED"), 3, 3.4, "the LED's pin");
  assert.match(get("/").text, /<h1>The LED is on<\/h1>/);
});

test("the live page example follows the knob", async () => {
  const {bench} = await sketchExample("live-page", {RV1: "potentiometer 10k"}, {"+3V3": "RV1.1", GND: "RV1.3", KNOB: "U1.D34 RV1.2"});
  const {network, until, get} = browser(bench);
  until(() => network.ports.includes(80));
  assert.match(get("/").text, /setInterval\(update, 200\);\s*<\/script>/);
  near(Number(get("/knob").text), 50, 0.1, "halfway");
});

test("the touch, tasks, sleep and memory examples do as they say", async () => {
  const touch = await sketchExample("touch", {S1: "push-button", R1: "resistor 1M"}, {TOUCH: "U1.D4 S1.1", LED: "U1.D2 R1.1", GND: "S1.3 R1.2"});
  between(touch.bench.run(0.2).volts("LED"), 0, 0.2, "untouched");
  between(touch.bench.set("S1", "press", 1).run(0.2).volts("LED"), 3, 3.4, "touched");

  const tasks = await sketchExample("tasks", {R1: "resistor 1M"}, {LED: "U1.D2 R1.1", GND: "R1.2"});
  near(tasks.bench.hertz("LED", 1.5), 1 / 0.3, 0.3, "it blinks");
  assert.match(tasks.bench.run(0.8).serial("U1"), /^0 s\r?\n1 s\r?\n2 s/);

  const sleep = await sketchExample("sleep", {}, {});
  assert.match(sleep.bench.run(4).serial("U1"), /Awake for the 1\. time\r?\nGood night[^]*Awake for the 2\. time/);

  const starts = await sketchExample("starts", {}, {});
  assert.match(starts.bench.run(0.3).set("U1", "reset", 1).run(0.05).set("U1", "reset", 0).run(0.3).serial("U1"), /Started 1 time\r?\n[^]*Started 2 times/);
});

test("the sketch written for a circuit has all of it work", async () => {
  const written = async (parts, nets) => {
    const all = {U1: "esp32-devkit-v1-30", J1: "screw-terminal-2", ...parts};
    const wired = {"+5V": `J1.1 U1.VIN ${nets["+5V"] ?? ""}`, GND: `J1.2 U1.GND ${nets.GND}`, ...(nets["+3V3"] ? {"+3V3": `U1.3V3 ${nets["+3V3"]}`} : {}), ...Object.fromEntries(Object.entries(nets).filter(([name]) => !/^(?:\+|GND)/.test(name)))};
    const code = starterSketch(simulationNetlist(circuit(all, wired), "schematic"), "id-U1", microcontroller("esp32"));
    return {code, bench: await esp32(code, parts, nets)};
  };
  const {code, bench} = await written(
    {RV1: "potentiometer 10k", M1: "servo-sg90", R1: "resistor 330", D1: "led red"},
    {"+3V3": "RV1.1", GND: "RV1.3 M1.GND D1.K", "+5V": "M1.VCC", KNOB: "U1.D34 RV1.2", TURN: "U1.D18 M1.PWM", LED: "U1.D5 R1.1", A: "R1.2 D1.A"});
  assert.match(code, /<ESP32Servo\.h>[^]*Serial\.begin\(115200\)[^]*0, 4095/);
  bench.run(1);
  near(bench.hertz("TURN", 0.5), 50, 0.05, "the servo's pulses");
  between(bench.volts("LED") + bench.run(0.0003).volts("LED") + bench.run(0.0003).volts("LED"), 0, 10);
  assert.match(bench.serial("U1"), /knob:(?:19|20|21)\d\d/);
  assert.deepEqual(bench.kinds(), []);

  // A MAX7219 without the library an AVR has for it.
  const digits = await written({U2: "max7219", DS1: "seven-segment-4-cc", R2: "resistor 27k"}, {
    "+5V": "U2.V+ R2.1", ISET: "R2.2 U2.ISET", GND: "U2.GND", DATA: "U1.D23 U2.DIN", CLK: "U1.D18 U2.CLK", LOAD: "U1.D5 U2.LOAD",
    ...Object.fromEntries(["A", "B", "C", "D", "E", "F", "G", "DP"].map(name => [`S${name}`, `U2.SEG${name} DS1.${name}`])),
    ...Object.fromEntries([0, 1, 2, 3].map(i => [`G${i}`, `U2.DIG${i} DS1.DG${i + 1}`])),
  });
  assert.match(digits.code, /tell\(i, number % 10\);/);
  assert.match(digits.bench.run(0.5).status("U2"), /^goes round 4 digits, at 9 of 16 bright/);
});

test("the WiFi weather station shows its readings on its screen and its page, on the board and the breadboard", async () => {
  const project = example("wifi-weather-station");
  const [{code}] = project.programs;
  const firmware = await program(code, {board: "esp32", mhz: 240});
  for (const side of ["schematic", "board", "breadboard"]) {
    const sim = new Simulation(project, side, {programs: {"id-U1": firmware}});
    const {controls, lights, parts} = sim.circuit;
    const at = ref => parts.findIndex(item => item.ref === ref);
    const set = (ref, id, value) => sim.setControl(controls.findIndex(item => item.part === at(ref) && item.id === id), value);
    const web = browser({part: at, run: seconds => sim.advance(seconds), sim});
    const now = () => JSON.parse(web.get("/now").text);
    const lit = () => {
      sim.frame();
      sim.advance(0.05);
      return sim.frame().lights[lights.findIndex(({part}) => part === at("D1"))] > 0.1;
    };
    set("M1", "temperature", 31);
    set("M1", "humidity", 60);
    sim.advance(3.5);
    assert.match(web.get("/").text, /<h2>Weather station/);
    assert.deepEqual(now(), {temperature: 31, humidity: 60, lamp: false}, side);
    const {rows, columns} = sim.circuit.screens[0];
    const {dots} = sim.frame().screens[0];
    const inked = (from, to) => dots.subarray(from * columns, to * columns).filter(dot => dot > 127).length;
    assert.ok(inked(0, 8) > 50 && inked(16, 40) > 200 && inked(48, rows) > 100, `${side}: its address, the temperature and the humidity`);
    assert.equal(lit(), false, side);
    assert.equal(JSON.parse(web.get("/lamp").text).lamp, true, side);
    assert.equal(lit(), true, side);
    set("S1", "press", 1);
    sim.advance(0.1);
    set("S1", "press", 0);
    sim.advance(0.1);
    assert.equal(now().lamp, false, side);
    assert.equal(lit(), false, side);
    assert.deepEqual(explain(sim.circuit, sim.frame()).filter(({level}) => level !== "note"), [], side);
  }
});

test("the simulated browser rejects invalid lengths and oversized headers", () => {
  for (const [response, expected] of [
    ["Content-Length: -1\r\n\r\n", /Content-Length/],
    ["Transfer-Encoding: chunked\r\n\r\n-1\r\na", /chunk size/],
    ["Transfer-Encoding: chunked\r\n\r\nxyz\r\n", /chunk size/],
    ["X-Test: " + "a".repeat(65536), /headers/],
  ]) {
    const sent = [], ended = [];
    const network = new ProgramNetwork(event => sent.push(event));
    askPage(network, 80, "board", {method: "GET", path: "/"}, {
      head() {}, body() { assert.fail("unexpected body"); }, end: why => ended.push(why),
    });
    const {id} = sent[0];
    network.hear([{kind: "data", id, bytes: new TextEncoder().encode("HTTP/1.1 200 OK\r\n" + response)}, {kind: "closed", id}]);
    assert.equal(ended.length, 1);
    assert.match(ended[0], expected);
    assert.deepEqual(sent.at(-1), {kind: "close", id});
  }
});

test("HEAD ends at the headers even when GET would use chunks", () => {
  const sent = [], ended = [];
  const network = new ProgramNetwork(event => sent.push(event));
  askPage(network, 80, "board", {method: "HEAD", path: "/"}, {
    head() {}, body() { assert.fail("unexpected body"); }, end: why => ended.push(why),
  });
  network.hear([{kind: "data", id: sent[0].id, bytes: new TextEncoder().encode("HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n")}]);
  assert.deepEqual(ended, [undefined]);
});

test("a simulated web socket closes on oversized messages without waiting for their payload", () => {
  const sent = [], closed = [];
  const network = new ProgramNetwork(event => sent.push(event));
  openSocket(network, 80, "board", "/", [], {
    open() {}, message() { assert.fail("unexpected message"); }, closed: code => closed.push(code),
  });
  const {id} = sent[0];
  network.hear([
    {kind: "data", id, bytes: new TextEncoder().encode("HTTP/1.1 101 Switching Protocols\r\n\r\n")},
    {kind: "data", id, bytes: Uint8Array.of(0x82, 127, 0, 0, 0, 0, 0, 64, 0, 1)},
  ]);
  assert.deepEqual(closed, [1009]);
});
