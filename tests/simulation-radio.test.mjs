import assert from "node:assert/strict";
import {test} from "node:test";
import {near, on} from "./simulation-bench.mjs";
import {nano, program} from "./sketch-bench.mjs";

// What reaches a program without a wire: radios, Bluetooth, satellites, the mobile network, infrared. And
// an MP3 player, which is told what to play over a serial line like most of them.

const bytes = text => new TextEncoder().encode(text);
const lines = (bench, ref = "U1") => bench.serial(ref).trim().split(/\r?\n/);
const write = (bench, ref, text) => bench.sim.type(bench.part(ref), bytes(text));
/** Two Nanos, A1 and A2, each with its sketch. */
const pair = async (one, two, parts, nets) => {
  const {GND = "", ...others} = nets;
  return on(5, {A1: "arduino-nano", A2: "arduino-nano", ...parts}, {"+5V": "J1.1 A1.5V A2.5V", GND: `J1.2 A1.GND A2.GND ${GND}`, ...others},
    {programs: {A1: await program(one, {board: "nano"}), A2: await program(two, {board: "nano"})}});
};

// --- nRF24L01 ---

const radio = i => ({
  [`3V${i}`]: `A${i}.3V3 U${i}.VCC`, [`CE${i}`]: `A${i}.D9 U${i}.CE`, [`CSN${i}`]: `A${i}.D10 U${i}.CSN`,
  [`SCK${i}`]: `A${i}.D13 U${i}.SCK`, [`MO${i}`]: `A${i}.D11 U${i}.MOSI`, [`MI${i}`]: `A${i}.D12 U${i}.MISO`,
});
const RADIO = "#include <SPI.h>\n#include <RF24.h>\nRF24 radio(9, 10);\nconst byte address[6] = \"00001\";\n";
const SENDS = `${RADIO}
  void setup() { Serial.begin(115200); Serial.println(radio.begin()); radio.openWritingPipe(address); radio.stopListening(); }
  void loop() { static int n; char text[12]; sprintf(text, "Hello %d", ++n); Serial.println(radio.write(text, sizeof text)); delay(20); }`;
const HEARS = `${RADIO}
  void setup() { Serial.begin(115200); Serial.println(radio.begin()); radio.openReadingPipe(0, address); radio.startListening(); }
  void loop() { if (radio.available()) { char text[32] = ""; radio.read(text, sizeof text); Serial.println(text); } }`;

test("two boards talk by radio, and one alone is told that nobody answers", async () => {
  const both = await pair(SENDS, HEARS, {U1: "nrf24l01", U2: "nrf24l01"}, {GND: "U1.GND U2.GND", ...radio(1), ...radio(2)});
  both.run(0.07);
  assert.deepEqual(lines(both, "A1"), ["1", "1", "1", "1"]);
  assert.deepEqual(lines(both, "A2"), ["1", "Hello 1", "Hello 2", "Hello 3"]);
  assert.equal(both.status("U1"), 'sent "Hello 3": it got there');
  assert.equal(both.status("U2"), 'listens on channel 76: heard "Hello 3"');
  const {GND, ...nets} = {GND: "U1.GND", ...radio(1)};
  const alone = await on(5, {A1: "arduino-nano", U1: "nrf24l01"}, {"+5V": "J1.1 A1.5V", GND: `J1.2 A1.GND ${GND}`, ...nets}, {programs: {A1: await program(SENDS, {board: "nano"})}});
  assert.deepEqual(lines(alone.run(0.05), "A1").slice(0, 2), ["1", "0"]);
  assert.match(alone.status("U1"), /nobody answer/);
});

// --- Bluetooth ---

const DIVIDER = {R1: "resistor 1k", R2: "resistor 2k"};
const BRIDGE = (baud, first = "") => `
  #include <SoftwareSerial.h>
  SoftwareSerial line(10, 11);
  void setup() { Serial.begin(9600); line.begin(${baud}); ${first} }
  void loop() { if (line.available()) Serial.write(line.read()); if (Serial.available()) line.write(Serial.read()); }`;
const JOINED = {RX: "U1.D10 U2.TXD", TX: "U1.D11 R1.1", IN: "R1.2 R2.1 U2.RXD"};

test("an HC-05 carries what's written to a phone and back, and takes commands", async () => {
  const b = await nano(BRIDGE(9600, 'line.println("Hi");'), {U2: "hc-05", ...DIVIDER, SW1: "slide-switch"}, {"+5V": "U2.VCC", GND: "U2.GND R2.2", ...JOINED});
  b.run(0.1);
  assert.equal(b.serial("U2"), "Hi\r\n");
  write(b, "U2", "led on\n");
  b.run(0.1);
  assert.equal(b.serial("U1"), "led on\n");
  b.set("U2", "phone", 0).run(0.01);
  assert.equal(b.status("U2"), "waits for a phone to connect");
  assert.deepEqual(b.kinds(), []);

  const commands = await nano(BRIDGE(38400), {U2: "hc-05", ...DIVIDER}, {"+5V": "U2.VCC U2.EN", GND: "U2.GND R2.2", ...JOINED});
  commands.run(0.05);
  for (const [asked, answer] of [["AT", "OK"], ["AT+NAME=Robot", "OK"], ["AT+NAME?", "+NAME:Robot\r\nOK"], ["AT+UART?", "+UART:9600,0,0\r\nOK"], ["AT+WHAT?", "ERROR:(0)"]]) {
    write(commands, "U1", `${asked}\r\n`);
    commands.run(0.08);
    assert.equal(commands.serial("U1").trim(), answer, asked);
  }
});

// --- GPS ---

test("a GPS receiver tells where it is, once a second", async () => {
  const b = await nano(`
    #include <TinyGPSPlus.h>
    #include <SoftwareSerial.h>
    TinyGPSPlus gps;
    SoftwareSerial line(4, 3);
    void setup() { Serial.begin(115200); line.begin(9600); }
    void loop() {
      while (line.available()) gps.encode(line.read());
      if (gps.altitude.isUpdated()) { Serial.print(gps.location.lat(), 5); Serial.print(' '); Serial.print(gps.location.lng(), 5); Serial.print(' '); Serial.print(gps.altitude.meters()); Serial.print(' '); Serial.print(gps.speed.kmph()); Serial.print(' '); Serial.print(gps.satellites.value()); Serial.print(' '); Serial.print(gps.date.value()); Serial.print(' '); Serial.print(gps.time.value()); Serial.print(' '); Serial.println(gps.failedChecksum()); }
    }`, {U2: "gps-neo6m"}, {"+5V": "U2.VCC", GND: "U2.GND", RX: "U1.D4 U2.TX", TX: "U1.D3 U2.RX"});
  b.run(1.5);
  assert.equal(b.status("U2"), "looks for its satellites");
  assert.equal(b.serial("U1"), "");
  b.set("U2", "latitude", -33.8568).set("U2", "longitude", 151.2153).set("U2", "speed", 90).set("U2", "course", 0).run(3);
  const [first, second] = lines(b).map(line => line.split(" ").map(Number));
  near(first[0], -33.8568, 1e-4, "its latitude");
  near(first[1], 151.2153, 1e-5, "its longitude");
  assert.deepEqual([first[2], first[4], first[7]], [45, 8, 0]);
  near(first[3], 90, 1e-2, "its speed");
  // 25 m further north a second later.
  near(second[0] - first[0], 0.025 / 111.32, 0.05, "how far it's come");
  assert.deepEqual([first[5], second[6] - first[6]], [10126, 100]);
});

// --- The mobile network ---

test("a SIM800L finds the network, sends a text and gets one", async () => {
  const b = await nano(BRIDGE(9600), {U2: "sim800l-evb"}, {"+5V": "U2.5VIN U2.VDD", GND: "U2.GND", RX: "U1.D10 U2.TXD", TX: "U1.D11 U2.RXD"});
  const ask = (text, wait = 0.1) => {
    write(b, "U1", text);
    return b.run(wait).serial("U1").trim().split(/\s*\r\n\s*/);
  };
  b.run(0.05);
  assert.deepEqual(ask("AT\r"), ["AT", "OK"]);
  assert.deepEqual(ask("ATE0\r"), ["ATE0", "OK"]);
  assert.deepEqual(ask("AT+CREG?\r"), ["+CREG: 0,2", "OK"]);
  b.run(3);
  assert.deepEqual(ask("AT+CREG?\r"), ["+CREG: 0,1", "OK"]);
  assert.deepEqual(ask("AT+CMGF=1\r"), ["OK"]);
  assert.deepEqual(ask("AT+CNMI=1,2,0,0,0\r"), ["OK"]);
  assert.deepEqual(ask('AT+CMGS="+15550123"\r'), [">"]);
  assert.deepEqual(ask("It's warm\x1a", 1.7), ["+CMGS: 1", "OK"]);
  assert.equal(b.serial("U2"), "Text to +15550123: It's warm\n");
  assert.equal(b.status("U2"), 'sent "It\'s warm" to +15550123');
  write(b, "U2", "Turn it off\n");
  assert.match(b.run(1.7).serial("U1"), /^\r\n\+CMT: "\+15550100",.*\r\nTurn it off\r\n$/);
});

// --- An MP3 player ---

test("a DFPlayer plays what it's told, and says so", async () => {
  const b = await nano(`
    #include <SoftwareSerial.h>
    #include <DFRobotDFPlayerMini.h>
    SoftwareSerial line(10, 11);
    DFRobotDFPlayerMini player;
    void setup() { Serial.begin(115200); line.begin(9600); Serial.println(player.begin(line)); player.volume(15); player.play(3); }
    void loop() { if (player.available() && player.readType() == DFPlayerPlayFinished) Serial.println(player.read()); }`,
  {U2: "dfplayer-mini", R1: "resistor 1k", LS1: "speaker-28 8Ω"}, {"+5V": "U2.VCC", GND: "U2.GND", RX: "U1.D10 U2.TX", TX: "U1.D11 R1.1", IN: "R1.2 U2.RX", P: "U2.SPK1 LS1.1", M: "U2.SPK2 LS1.2", BUSY: "U2.BUSY"});
  b.run(0.7);
  assert.ok(b.volts("BUSY") > 3, "it isn't busy yet");
  b.run(0.9);
  assert.equal(b.serial("U1").trim(), "1");
  assert.equal(b.status("U2"), "plays track 3 at volume 15 of 30 (here: Twinkle, Twinkle, Little Star)");
  assert.ok(b.volts("BUSY") < 0.2);
  const recorder = b.sim.record({net: b.net("P")});
  b.run(0.05);
  const {values} = recorder.take();
  near(Math.max(...values) + Math.min(...values), 4, 0.05, "it swings about 2 V");
  assert.ok(Math.max(...values) - Math.min(...values) > 0.2);
});

// --- Infrared ---

const READS = `
  #include <IRremote.hpp>
  void setup() { Serial.begin(115200); IrReceiver.begin(2); }
  void loop() {
    if (!IrReceiver.decode()) return;
    if (!(IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT)) { Serial.print(IrReceiver.decodedIRData.address, HEX); Serial.print(' '); Serial.println(IrReceiver.decodedIRData.command, HEX); }
    IrReceiver.resume();
  }`;

test("an infrared receiver hears a remote, and the infrared LED of another board", async () => {
  const b = await nano(READS, {U2: "ir-receiver"}, {"+5V": "U2.VS", GND: "U2.GND", O: "U2.OUT U1.D2"});
  b.run(0.15);
  for (const key of [0x0c, 0x43]) b.set("U2", `key-${key}`, 1).run(0.05).set("U2", `key-${key}`, 0).run(0.15);
  assert.deepEqual(lines(b), ["0 C", "0 43"]);
  assert.equal(b.status("U2"), "OUT rests high. Heard last: the remote's key ⏯: address 0x00, command 0x43");

  const two = await pair(`
    #include <IRremote.hpp>
    void setup() { IrSender.begin(3); delay(130); IrSender.sendNEC(0x12, 0x34, 0); }
    void loop() {}`, READS, {D1: "ir-led", R1: "resistor 100", U2: "ir-receiver"}, {GND: "D1.1 U2.GND", V: "A2.3V3 U2.VS", LED: "A1.D3 R1.1", A: "R1.2 D1.2", O: "U2.OUT A2.D2"});
  two.run(0.23);
  assert.deepEqual(lines(two, "A2"), ["12 34"]);
  assert.match(two.status("U2"), /an infrared LED of this circuit$/);
});
