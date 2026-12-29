import assert from "node:assert/strict";
import {test} from "node:test";
import {Bench, between, load, near, on} from "./simulation-bench.mjs";
import {nano, program} from "./sketch-bench.mjs";

// Arduino sketches running in circuits: compiled as the page does it, in the emulated chip, with the
// circuit around it worked out as it goes.

const {devBoardLeds} = await load("parts/dev-boards");
const {IC_DEFINITIONS} = await load("parts/ic-definitions");
const {LED_LIGHTS} = await load("parts/dev-boards");

const NANO = "arduino-nano", TINY = "attiny85";
const reset = bench => bench.set("U1", "reset", 1).run(0.02).set("U1", "reset", 0);
/** How bright a board's own light is, 0 to 1. */
const light = (bench, ref, id) => {
  const {circuit} = bench.sim;
  const index = circuit.lights.findIndex(item => item.part === bench.part(ref) && item.id === id);
  assert.ok(index >= 0, `${ref} has no light ${id}`);
  return bench.sim.frame().lights[index];
};

test("A standalone Nano runs from USB with a sketch, leaving unused boards alone", async () => {
  const parts = {U1: NANO, U2: NANO};
  assert.deepEqual(new Bench(parts, {}).sim.circuit.supplies, []);
  const sketch = await program(`
    void setup() { Serial.begin(9600); Serial.println("ready"); pinMode(LED_BUILTIN, OUTPUT); }
    void loop() { digitalWrite(LED_BUILTIN, HIGH); delay(100); digitalWrite(LED_BUILTIN, LOW); delay(100); }
  `, {board: "nano"});
  const bench = new Bench(parts, {}, {programs: {U1: sketch}}).run(0.05);
  assert.deepEqual(bench.sim.circuit.supplies.map(({id, kind}) => [id, kind]), [["part:id-U1", "usb"]]);
  assert.equal(bench.serial("U1"), "ready\r\n");
  assert.equal(bench.status("U2"), "not wired to anything");
  assert.ok(light(bench, "U1", "led") > 0.3);
  bench.run(0.08).sim.frame();
  assert.ok(light(bench.run(0.04), "U1", "led") < 0.001);
});

test("Blink blinks the board's own LED and the one on its pin", async () => {
  const bench = await nano(`
    void setup() { pinMode(LED_BUILTIN, OUTPUT); }
    void loop() { digitalWrite(LED_BUILTIN, HIGH); delay(100); digitalWrite(LED_BUILTIN, LOW); delay(100); }
  `, {R1: "resistor 220", D1: "led red"}, {D13: "U1.D13 R1.1", A: "R1.2 D1.A", GND: "D1.K"});
  const seen = [];
  bench.run(0.05);
  for (let i = 0; i < 6; i++) {
    bench.sim.frame();
    seen.push([bench.run(0.05).volts("D13") > 2.5, light(bench, "U1", "led") > 0.3]);
    bench.run(0.05);
  }
  assert.deepEqual(seen, [[true, true], [false, false], [true, true], [false, false], [true, true], [false, false]]);
  assert.ok(light(bench, "U1", "power") > 0.5);
  assert.equal(bench.status("U1"), "running its program");
});

test("a dimmed LED takes the current its pin's pulses let through", async () => {
  const bench = await nano("void setup() { analogWrite(9, 64); analogWrite(5, 192); }\nvoid loop() {}\n", {R1: "resistor 220", D1: "led red"}, {D9: "U1.D9 R1.1", A: "R1.2 D1.A", GND: "D1.K", D5: "U1.D5"});
  bench.run(0.1).sim.frame();
  const frame = bench.run(0.2).sim.frame();
  near(frame.hertz[bench.net("D9")], 490.2, 0.01);
  near(frame.duty[bench.net("D9")], 64.5 / 255, 0.03);
  // Nothing is wired to D5: what the program does there is known all the same.
  near(frame.hertz[bench.net("D5")], 976.6, 0.01);
  near(frame.duty[bench.net("D5")], 0.754, 0.02);
});

test("a sketch reads a knob and a button, and answers what's typed", async () => {
  const bench = await nano(`
    void setup() { Serial.begin(115200); pinMode(2, INPUT_PULLUP); }
    void loop() {
      while (Serial.available()) Serial.write(toupper(Serial.read()));
      static int last = -1;
      int now = digitalRead(2) * 10000 + analogRead(A0);
      if (abs(now - last) > 2) { Serial.println(now); last = now; }
      delay(5);
    }
  `, {RV1: "potentiometer 10k", SW1: "tactile-2pin-6mm"}, {"+5V": "RV1.1", GND: "RV1.3 SW1.2", A0: "U1.A0 RV1.2", D2: "U1.D2 SW1.1"}, {controls: {"id-RV1": {turn: 0.5}}});
  bench.run(0.05);
  near(Number(bench.serial("U1").trim().split("\n").pop()), 10512, 0.001);
  bench.set("SW1", "press", 1).run(0.05);
  near(Number(bench.serial("U1").trim().split("\n").pop()), 512, 0.01);
  assert.ok(light(bench, "U1", "tx") > 0.1, "it has just sent something");
  bench.run(0.2).sim.frame();
  bench.run(0.05);
  assert.equal(light(bench, "U1", "tx"), 0);
  bench.sim.type(bench.part("U1"), new TextEncoder().encode("hi there"));
  assert.equal(bench.run(0.05).serial("U1"), "HI THERE");
  assert.ok(light(bench, "U1", "rx") > 0.1, "something has just come in");
});

test("a pin interrupts by its edges or for as long as it's low, and never for what was before", async () => {
  const bench = await nano(`
    volatile int falls, lows;
    void fell() { falls++; }
    void isLow() { if (++lows == 3) detachInterrupt(digitalPinToInterrupt(3)); }
    void setup() {
      Serial.begin(115200); pinMode(2, INPUT_PULLUP); pinMode(3, INPUT_PULLUP);
      delay(50);
      attachInterrupt(digitalPinToInterrupt(2), fell, FALLING); attachInterrupt(digitalPinToInterrupt(3), isLow, LOW);
    }
    void loop() { delay(20); Serial.print(falls); Serial.println(lows); }
  `, {S1: "tactile-2pin-6mm", S2: "tactile-2pin-6mm"}, {A: "U1.D2 S1.1", B: "U1.D3 S2.1", GND: "S1.2 S2.2"});
  const now = () => bench.run(0.05).serial("U1").trim().split(/\r?\n/).pop();
  // It's low already when the program asks to be told of it going low.
  bench.run(0.01).set("S1", "press", 1).run(0.06);
  assert.equal(now(), "00");
  bench.set("S1", "press", 0).run(0.02).set("S1", "press", 1);
  assert.equal(now(), "10");
  bench.set("S2", "press", 1);
  assert.equal(now(), "13");
});

test("the reset button starts it again, and what it stored stays, a changed circuit too", async () => {
  const bench = await nano(`
    #include <EEPROM.h>
    void setup() { byte n = EEPROM.read(0) + 1; EEPROM.write(0, n); Serial.begin(9600); Serial.print("start "); Serial.println(n); }
    void loop() { static byte seconds = 0; Serial.println(seconds++); delay(100); }
  `, {R1: "resistor 1k"}, {D4: "U1.D4 R1.1", GND: "R1.2"});
  assert.equal(bench.run(0.25).serial("U1"), "start 0\r\n0\r\n1\r\n2\r\n");
  reset(bench);
  assert.match(bench.run(0.1).serial("U1"), /^start 1\r\n0\r\n/);
  // A resistor put in while it runs: the program goes on where it was.
  const after = bench.changed({R2: "resistor 1k"}, {D5: "U1.D5 R2.1", GND: "J1.2 U1.GND R1.2 R2.2"});
  assert.equal(after.run(0.2).serial("U1").replace(/^\D+/, "").split("\r\n").filter(Boolean).every((line, i, all) => !i || Number(line) === Number(all[i - 1]) + 1), true);
  reset(after);
  assert.match(after.run(0.1).serial("U1"), /^(\d+\r\n)?start 2\r\n0\r\n/);
});

test("a servo follows the actual pulse widths from the sketch, including custom calibration", async () => {
  // Servo.h defaults to 544–2400 µs. The simulated SG90 travels from 0 to 180° over 500–2500 µs.
  for (const [attach, low, high] of [["9", 32, 143], ["9, 500, 2500", 30, 150]]) {
    const bench = await nano(`
      #include <Servo.h>
      Servo servo;
      void setup() { servo.attach(${attach}); servo.write(30); delay(600); servo.write(150); }
      void loop() {}
    `, {M1: "servo-sg90"}, {D9: "U1.D9 M1.PWM", "+5V": "M1.VCC", GND: "M1.GND"});
    const angle = () => Number(/(\d+)°/.exec(bench.status("M1"))?.[1]);
    bench.run(0.55);
    between(angle(), low - 2, low + 2);
    bench.run(0.8);
    between(angle(), high - 2, high + 2);
  }
});

test("two chips with programs of their own talk over a wire", async () => {
  const sends = await program(`
    void setup() { pinMode(2, OUTPUT); }
    void loop() { for (int i = 1; i <= 3; i++) { for (int k = 0; k < i; k++) { digitalWrite(2, HIGH); delayMicroseconds(200); digitalWrite(2, LOW); delayMicroseconds(200); } delay(5); } delay(20); }
  `, {board: "nano"});
  const counts = await program(`
    void setup() { pinMode(0, INPUT); pinMode(1, OUTPUT); }
    void loop() {
      byte pulses = 0; unsigned long quiet = micros();
      while (micros() - quiet < 2000) if (digitalRead(0)) { pulses++; while (digitalRead(0)); quiet = micros(); }
      if (pulses) digitalWrite(1, pulses == 3);
    }
  `, {board: "attiny85", mhz: 8});
  const bench = on(5, {U1: NANO, U2: TINY, R1: "resistor 1k", R2: "resistor 10k"}, {
    "+5V": "J1.1 U1.5V U2.VCC", GND: "J1.2 U1.GND U2.GND R2.2", WIRE: "U1.D2 R1.1", IN: "R1.2 U2.PB0", OUT: "U2.PB1 R2.1",
  }, {programs: {U1: sends, U2: counts}});
  // High while it was three that came last: through the pause of 20 ms.
  let high = 0;
  bench.run(0.1);
  for (let i = 0; i < 200; i++) if (bench.run(0.001).volts("OUT") > 2.5) high++;
  between(high / 200, 0.6, 0.85, "the share of the time its pin is high");
});

test("two boards on one bus: one asks, and the other's sketch answers", async () => {
  const pair = async (one, two, nets) => on(5, {A1: "arduino-nano", A2: "arduino-nano"}, {"+5V": "J1.1 A1.5V A2.5V", GND: "J1.2 A1.GND A2.GND", ...nets},
    {programs: {A1: await program(one, {board: "nano"}), A2: await program(two, {board: "nano"})}});
  const wire = await pair(`
    #include <Wire.h>
    void setup() { Wire.begin(); Serial.begin(115200); }
    void loop() { static byte x; Wire.beginTransmission(8); Wire.write(x++); Serial.print(Wire.endTransmission()); Wire.requestFrom(8, 6); while (Wire.available()) Serial.print((char) Wire.read()); Serial.println(); delay(5); }`, `
    #include <Wire.h>
    volatile byte got;
    void setup() { Wire.begin(8); Wire.onReceive([](int) { got = Wire.read(); }); Wire.onRequest([] { char text[7]; sprintf(text, "got %2d", got); Wire.write(text, 6); }); }
    void loop() {}`, {SDA: "A1.A4 A2.A4", SCL: "A1.A5 A2.A5"});
  assert.deepEqual(wire.run(0.03).serial("A1").trim().split("\r\n").slice(0, 4), ["0got  0", "0got  1", "0got  2", "0got  3"]);
  // Quick enough that a sketch that heard of the select line some µs late would take it for the one before.
  const spi = await pair(`
    #include <SPI.h>
    byte ask(byte what) { byte answer = SPI.transfer(what); delayMicroseconds(20); return answer; }
    void setup() { Serial.begin(115200); digitalWrite(SS, HIGH); SPI.begin(); SPI.setClockDivider(SPI_CLOCK_DIV8); }
    void loop() { digitalWrite(SS, LOW); ask('a'); ask(10); byte a = ask(17), b = ask(33), c = ask(42), d = ask(0); digitalWrite(SS, HIGH); Serial.print(a); Serial.print(' '); Serial.print(b); Serial.print(' '); Serial.print(c); Serial.print(' '); Serial.println(d); delay(3); }`, `
    volatile byte command = 0;
    void setup() { pinMode(MISO, OUTPUT); SPCR |= _BV(SPE) | _BV(SPIE); }
    ISR(SPI_STC_vect) { byte c = SPDR; if (!command) { command = c; SPDR = 0; } else SPDR = c + 15; }
    void loop() { if (digitalRead(SS) == HIGH) command = 0; }`, {SS: "A1.D10 A2.D10", MOSI: "A1.D11 A2.D11", MISO: "A1.D12 A2.D12", SCK: "A1.D13 A2.D13"});
  assert.deepEqual([...new Set(spi.run(0.05).serial("A1").trim().split("\r\n"))], ["25 32 48 57"]);
});

test("its clock keeps the circuit's time", async () => {
  const bench = await nano("void setup() { Serial.begin(9600); }\nvoid loop() { Serial.println(micros()); delay(500); }\n", {}, {D2: "U1.D2"});
  bench.run(1.2);
  const [first, second, third] = bench.serial("U1").trim().split("\r\n").map(Number);
  near(second - first, 500_000, 1e-3);
  near(third - second, 500_000, 1e-3);
});

test("a chip that isn't running its program says why", () => {
  for (const [state, says] of [["compiling", /compil/i], ["mistakes", /mistake/i], ["failed", /compil/i]]) {
    const bench = on(5, {U1: NANO, R1: "resistor 1k"}, {"+5V": "J1.1 U1.5V", GND: "J1.2 U1.GND R1.2", D4: "U1.D4 R1.1"}, {programs: {U1: state}});
    bench.run(0.02);
    assert.equal(bench.sim.circuit.parts[bench.part("U1")].program, state);
    assert.match(`${bench.status("U1")} ${bench.notices().map(({text}) => text).join(" ")}`, says, state);
  }
});

test("each light a board has in the simulator is drawn on it, in its color", async () => {
  // The simulator's colors are as bright as light is; the parts' are the LEDs'.
  const HUES = {"#ff3b30": "red", "#ff8a1f": "amber", "#3dff6e": "green", "#4d8dff": "blue"};
  const boards = IC_DEFINITIONS.filter(({category}) => category === "modules.dev-boards");
  assert.ok(boards.length > 15);
  const made = {programs: {U1: "compiling"}};
  let lights = 0;
  for (const {id, name, widthPin, heightPin, pinDescription} of boards) {
    const ground = Object.keys(pinDescription).find(pin => /^G(ND)?$/i.test(pinDescription[pin]));
    const bench = on(5, {U1: id, R1: "resistor 1k"}, {"+5V": "J1.1 R1.1", GND: `J1.2 R1.2 U1.${ground}`}, made);
    const drawn = devBoardLeds(name, heightPin, widthPin - 1);
    for (const {id: is, color} of bench.sim.circuit.lights.filter(({part}) => part === bench.part("U1"))) {
      lights++;
      const led = drawn.find(item => item.is === is);
      assert.ok(led, `the ${name}'s ${is} light isn't drawn on it`);
      assert.equal(led.color, HUES[color], `the ${name}'s ${is} light`);
      assert.ok(LED_LIGHTS[led.color]);
    }
  }
  assert.ok(lights > 20, `${lights} lights`);
});

test("restoring Nano UART and Micro USB input replays only the bytes queued when saved", async () => {
  const {startMachine} = await load("emulator/index");
  for (const board of ["nano", "micro"]) {
    const firmware = await program(`
      void setup() { Serial.begin(9600); }
      void loop() { if (Serial.available()) Serial.write(Serial.read()); }
    `, {board});
    let output = "";
    const make = () => startMachine(firmware, {serial: bytes => output += String.fromCharCode(...bytes)});
    const first = make();
    first.run(0.01);
    first.type([65]);
    const saved = first.save();
    first.type([66]);
    first.run(0.05);
    assert.equal(output, "AB", board);
    for (let i = 0; i < 2; i++) {
      const restored = make();
      output = "";
      restored.restore(saved);
      restored.run(0.05);
      assert.equal(output, "A", board);
    }
  }
});

test("rebuilding a circuit midway through an EEPROM write lets it finish", async () => {
  const {startMachine} = await load("emulator/index");
  const firmware = await program(`
    #include <EEPROM.h>
    void setup() { Serial.begin(9600); EEPROM.write(5, 42); Serial.println(EEPROM.read(5)); }
    void loop() {}
  `);
  const first = startMachine(firmware);
  first.run(0.0015);
  const state = JSON.parse(JSON.stringify(first.save()));
  let output = "";
  const resumed = startMachine(firmware, {serial: bytes => output += String.fromCharCode(...bytes)});
  resumed.restore(state);
  resumed.run(0.02);
  assert.equal(output, "42\r\n");
});
