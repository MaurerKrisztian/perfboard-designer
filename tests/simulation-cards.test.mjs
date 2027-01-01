import assert from "node:assert/strict";
import {test} from "node:test";
import {between, load, on} from "./simulation-bench.mjs";
import {nano} from "./sketch-bench.mjs";

// Exercise the card readers and serial adapters with sketches using the built-in Arduino libraries.

const lines = (bench, ref = "U1") => bench.serial(ref).trim().split(/\r?\n/).map(line => line.trim());
// The same circuit with something beside it that makes no difference to it, as when it's edited while it runs:
// what its program has written so far comes along.
function edited(b) {
  const said = [...new TextEncoder().encode(b.serial("U1"))];
  const next = b.changed({R99: "resistor 100k"}, {X: "R99.1", Y: "R99.2"});
  next.sent.set(next.part("U1"), said);
  return next;
}
// Runs until a net is up, in steps short enough to still meet what begins then.
function until(b, name) {
  for (let i = 0; i < 4000 && b.volts(name) < 2.5; i++) b.run(50e-6);
  assert.ok(b.volts(name) > 2.5, `${name} never goes up`);
  return b;
}

// --- RC522 ---

const RC522 = `
  #include <SPI.h>
  void set(byte at, byte value) { digitalWrite(10, LOW); SPI.transfer(at << 1); SPI.transfer(value); digitalWrite(10, HIGH); }
  byte get(byte at) { digitalWrite(10, LOW); SPI.transfer(0x80 | at << 1); byte value = SPI.transfer(0); digitalWrite(10, HIGH); return value; }
  byte got[24];
  // Sends bytes through the air, with their check if they want one, and gives how many came back: -1 if none.
  int air(const byte *bytes, byte count, byte bits = 0, bool check = false, byte command = 0x0C) {
    byte sum[2];
    set(0x01, 0); set(0x0A, 0x80);
    if (check) {
      for (byte i = 0; i < count; i++) set(0x09, bytes[i]);
      set(0x05, 0x04); set(0x01, 0x03);
      while (!(get(0x05) & 0x04)) ;
      sum[0] = get(0x22); sum[1] = get(0x21);
    }
    set(0x01, 0); set(0x04, 0x7F); set(0x0A, 0x80);
    for (byte i = 0; i < count; i++) set(0x09, bytes[i]);
    if (check) { set(0x09, sum[0]); set(0x09, sum[1]); }
    set(0x0D, bits); set(0x01, command);
    if (command == 0x0C) set(0x0D, 0x80 | bits);
    byte news;
    do news = get(0x04); while (!(news & 0x31));
    if (!(news & 0x30)) return -1;
    byte came = get(0x0A);
    for (byte i = 0; i < came; i++) got[i] = get(0x09);
    return came;
  }
  byte uid[5];
  bool finds() {
    const byte wakes[] = {0x26}, asks[] = {0x93, 0x20};
    byte picks[] = {0x93, 0x70, 0, 0, 0, 0, 0};
    set(0x08, 0);
    if (air(wakes, 1, 7) != 2 || air(asks, 2) != 5) return false;
    memcpy(uid, got, 5); memcpy(picks + 2, got, 5);
    return air(picks, 7, 0, true) == 3 && got[0] == 0x08;
  }
  bool opens(byte block, byte key) {
    byte with[12] = {0x60, block, key, key, key, key, key, key};
    memcpy(with + 8, uid, 4);
    return air(with, 12, 0, false, 0x0E) >= 0;
  }
  void setup() {
    Serial.begin(115200); pinMode(10, OUTPUT); digitalWrite(10, HIGH); pinMode(9, OUTPUT); digitalWrite(9, HIGH); SPI.begin(); delay(1);
    set(0x2A, 0x80); set(0x2B, 0xA9); set(0x2C, 0); set(0x2D, 200); set(0x15, 0x40); set(0x14, 0x83);
    Serial.println(get(0x37), HEX);
  }`;
const WIRED = {V: "U1.3V3 U2.3.3V", CS: "U1.D10 U2.SDA", SCK: "U1.D13 U2.SCK", MO: "U1.D11 U2.MOSI", MI: "U1.D12 U2.MISO", RST: "U1.D9 U2.RST", GND: "U2.GND"};

test("an RC522 finds the card held to it, and writes and reads what it holds with the right key", async () => {
  const b = await nano(`${RC522}
    void loop() {
      if (!finds()) return;
      for (byte i = 0; i < 4; i++) { Serial.print(uid[i], HEX); Serial.print(' '); }
      const byte reads[] = {0x30, 4}, writes[] = {0xA0, 4}, halts[] = {0x50, 0};
      byte text[] = "Hello card 1234";
      bool open = opens(4, 0xFF);
      Serial.print(open); Serial.print(air(writes, 2, 0, true) == 1 && got[0] == 0xA); Serial.print(air(text, 16, 0, true) == 1 && got[0] == 0xA);
      Serial.print(air(reads, 2, 0, true)); Serial.println((char *) got);
      air(halts, 2, 0, true);
    }`, {U2: "rc522-module"}, WIRED);
  b.run(0.05);
  assert.deepEqual(lines(b), ["92"]);
  assert.equal(b.status("U2"), "looks for a card: none is held to it");
  // Halted, it's found once, however long it stays there.
  b.set("U2", "card", 1).run(0.15);
  assert.deepEqual(lines(b), ["3A 7F 12 C4 11118Hello card 1234"]);
  b.set("U2", "card", 2).run(0.15);
  assert.match(lines(b)[0], /^B6 5 9E 2D 1/);
  assert.match(b.status("U2"), /^sees a key fob, B6 05 9E 2D/);
  // A Nano's 5 V goes into pins made for 3.3 V.
  assert.ok(b.notices().some(({kind, text}) => kind === "overload" && /SCK|MOSI|SDA|RST/.test(text)));
});

test("an RC522 reports a write only once it has accepted a full block", async () => {
  const b = await nano(`${RC522}
    void loop() {
      static bool once;
      if (once || !finds()) return;
      once = true;
      const byte writes[] = {0xA0, 4};
      const byte data[16] = {0xA0, 7};
      opens(4, 0xFF);
      air(writes, 2, 0, true); Serial.println("ready");
      delay(50); air(data, 16, 0, true);
    }`, {U2: "rc522-module"}, WIRED);
  b.set("U2", "card", 1).run(0.03);
  assert.deepEqual(lines(b), ["92", "ready"]);
  assert.doesNotMatch(b.status("U2"), /wrote/);
  assert.match(b.run(0.05).status("U2"), /wrote block 4$/);
});

test("an RC522 gets no answer with a wrong key, or while its antenna is off", async () => {
  const b = await nano(`${RC522}
    void loop() {
      static bool once;
      if (once || !finds()) return;
      once = true;
      Serial.println(opens(4, 0x12)); Serial.println(finds()); set(0x14, 0x80); Serial.println(finds());
    }`, {U2: "rc522-module"}, WIRED);
  b.set("U2", "card", 1).run(0.1);
  assert.deepEqual(lines(b), ["92", "0", "1", "0"]);
  assert.equal(b.status("U2"), "its antenna is off: the program hasn't switched it on");
});

test("an RC522 goes on with what it was at, and with its card, when the circuit is changed", async () => {
  // D3 is up while it's at something and nothing goes over its wires: its timer runs, a card answers, a sector is open.
  let b = await nano(`${RC522}
    void holds(byte ms) { digitalWrite(3, HIGH); delay(ms); digitalWrite(3, LOW); }
    void loop() {
      static bool once;
      if (!once) {
        once = true; pinMode(3, OUTPUT);
        set(0x2C, 3); set(0x04, 0x7F); set(0x0C, 0x40); holds(5);
        while (!(get(0x04) & 1)) ;
        Serial.println("timer");
        set(0x2C, 0); set(0x08, 0); set(0x01, 0); set(0x04, 0x7F); set(0x0A, 0x80); set(0x09, 0x26); set(0x0D, 7); set(0x01, 0x0C); set(0x0D, 0x87); holds(1);
        while (!(get(0x04) & 0x30)) ;
        Serial.println(get(0x0A)); set(0x14, 0x80); set(0x14, 0x83);
      }
      if (!finds()) return;
      const byte reads[] = {0x30, 4}, halts[] = {0x50, 0};
      Serial.print(opens(4, 0xFF)); holds(5);
      Serial.println(air(reads, 2, 0, true)); air(halts, 2, 0, true);
    }`, {U2: "rc522-module", R98: "resistor 10k"}, {...WIRED, BUSY: "U1.D3 R98.1", GND: "U2.GND R98.2"});
  b.set("U2", "card", 1);
  for (let i = 0; i < 3; i++) {
    b = edited(until(b, "BUSY").run(100e-6));
    while (b.volts("BUSY") > 2.5) b.run(1e-3);
  }
  assert.deepEqual(lines(b.run(0.05)), ["92", "timer", "2", "118"]);
  // And one that was put to sleep isn't found anew each time.
  for (let i = 0; i < 3; i++) b = edited(b).run(0.03);
  assert.deepEqual(lines(b), [""]);
});

test("an RC522 counts a number in a block up and down, and only in one that holds a number", async () => {
  const b = await nano(`${RC522}
    void tells(const char *what, int came) { Serial.print(what); Serial.print(came < 0 ? 0 : got[0], HEX); Serial.print(' '); }
    void counts(byte how, byte from, byte by, byte to) {
      const byte asks[] = {how, from}, much[] = {by, 0, 0, 0}, puts[] = {0xB0, to}, reads[] = {0x30, to};
      tells("", air(asks, 2, 0, true)); tells("", air(much, 4, 0, true)); tells("", air(puts, 2, 0, true));
      if (air(reads, 2, 0, true) == 18) Serial.println(*(long *) got);
    }
    void loop() {
      static bool once;
      if (once || !finds()) return;
      once = true;
      const byte writes[] = {0xA0, 4}, asks[] = {0xC1, 5};
      byte number[] = {9, 0, 0, 0, 0xF6, 0xFF, 0xFF, 0xFF, 9, 0, 0, 0, 4, 0xFB, 4, 0xFB};
      opens(4, 0xFF); air(writes, 2, 0, true); air(number, 16, 0, true);
      counts(0xC1, 4, 5, 4); counts(0xC0, 4, 20, 6); counts(0xC2, 6, 0, 4);
      tells("none: ", air(asks, 2, 0, true));
    }`, {U2: "rc522-module"}, WIRED);
  b.set("U2", "card", 1).run(0.25);
  assert.deepEqual(lines(b), ["92", "A 0 A 14", "A 0 A -6", "A 0 A -6", "none: 4"]);
});

test("an RC522 tests itself as a good one does", async () => {
  const b = await nano(`${RC522}
    void loop() {
      static bool once;
      if (once) return;
      once = true;
      set(0x01, 0x0F); set(0x0A, 0x80);
      for (byte i = 0; i < 25; i++) set(0x09, 0);
      set(0x01, 0x01); set(0x36, 0x09); set(0x09, 0); set(0x01, 0x03);
      while (get(0x0A) < 64) ;
      unsigned long sum = 0;
      for (byte i = 0; i < 64; i++) { byte one = get(0x09); sum = sum * 31 + one; if (i < 4 || i > 61) { Serial.print(one, HEX); Serial.print(' '); } }
      Serial.println(sum, HEX);
    }`, {U2: "rc522-module"}, WIRED);
  // The first and the last of the 64 bytes its datasheet gives for version 2.0, and all of them in one number.
  const good = Buffer.from("00EB66BA57BF2395D0E30D3D27895CDE9D3BA700215B8982513AEB020CA500497C844DB3CCD21B815D4876D5716121A986968338CF9D5B6DDC15BA3E7D953B2F", "hex");
  assert.deepEqual(lines(b.run(0.03)), ["92", `0 EB 66 BA 3B 2F ${good.reduce((sum, one) => (Math.imul(sum, 31) + one) >>> 0, 0).toString(16).toUpperCase()}`]);
});

test("an RC522's interrupt pin only pulls its line down, until it's told to push it up too", async () => {
  const sketch = more => nano(`${RC522}
    void loop() {
      static bool once;
      if (!once) { once = true; set(0x02, 0xA0); ${more} }
      if (!(get(0x04) & 0x20)) finds(); else delay(1);
    }`, {U2: "rc522-module", R1: "resistor 1M"}, {...WIRED, IRQ: "U2.IRQ R1.1", GND: "U2.GND R1.2"});
  const bare = (await sketch("")).run(0.03);
  between(bare.volts("IRQ"), 0, 0.1, "its line with nothing to pull it up");
  const pushed = (await sketch("set(0x03, 0x80);")).run(0.03);
  between(pushed.volts("IRQ"), 3, 3.3, "its line once it pushes");
  // Down it goes once a card has answered, until the program has seen to that.
  between(pushed.set("U2", "card", 1).run(0.03).volts("IRQ"), 0, 0.1, "its line with news");
});

// --- PN532 ---

const FRAMES = `
  void frame(const byte *bytes, byte count) {
    byte sum = 0xD4;
    put(0); put(0); put(0xFF); put(count + 1); put(-(count + 1)); put(0xD4);
    for (byte i = 0; i < count; i++) { put(bytes[i]); sum += bytes[i]; }
    put(-sum); put(0);
  }`;
const ASKS = `
  const byte version[] = {0x02}, looks[] = {0x4A, 1, 0};
  void show(byte from, byte to) { for (byte i = from; i < to; i++) { Serial.print(got[i], HEX); Serial.print(' '); } Serial.println(); }
  void loop() {}`;

// On I2C: a command is told, and what's said to it heard once its IRQ says it's there.
const TWO_WIRES = `
  #include <Wire.h>
  byte got[24];
  void put(byte one) { Wire.write(one); }
  ${FRAMES}
  // Reads that many bytes after the one that says whether they're there, whatever that says.
  byte ask(byte count) {
    Wire.requestFrom(0x24, count + 1);
    byte ready = Wire.read();
    for (byte i = 0; i < count; i++) got[i] = Wire.read();
    return ready;
  }
  void hear(byte count) { while (digitalRead(2)) ; ask(count); }
  void say(const byte *bytes, byte count) { Wire.beginTransmission(0x24); frame(bytes, count); Wire.endTransmission(); }
  void tell(const byte *bytes, byte count) { say(bytes, count); hear(6); }
  ${ASKS}`;
const ON_TWO_WIRES = {"+5V": "U2.VCC R1.1 R2.1", GND: "U2.GND", SDA: "U1.A4 U2.SDA R1.2", SCL: "U1.A5 U2.SCL R2.2", IRQ: "U1.D2 U2.IRQ"};
const reader = setup => nano(`${TWO_WIRES}
  void setup() { Serial.begin(115200); Wire.begin(); ${setup} }`, {U2: "pn532-v3", R1: "resistor 4.7k", R2: "resistor 4.7k"}, ON_TWO_WIRES);

test("a PN532 on I2C says what it is, and finds a card once one comes", async () => {
  const b = await reader("tell(version, 1); show(0, 6); hear(13); show(5, 11); tell(looks, 3); hear(19); show(5, 17);");
  b.run(0.1);
  assert.deepEqual(lines(b), ["0 0 FF 0 FF 0", "D5 3 32 1 6 7"]);
  assert.equal(b.status("U2"), "looks for a card: none is held to it");
  b.set("U2", "card", 1).run(0.05);
  assert.deepEqual(lines(b), ["D5 4B 1 1 0 4 8 4 3A 7F 12 C4"]);
  assert.equal(b.status("U2"), "sees a card, 3A 7F 12 C4");
  assert.deepEqual(b.kinds(), []);
});

test("a PN532 on I2C can be asked over and over whether it's ready, and gives an answer again that was only begun", async () => {
  // As its maker's own library does it: no IRQ, and the whole answer only once its length is known.
  const b = await reader(`
    const byte again[] = {0, 0, 0xFF, 0xFF, 0, 0};
    say(version, 1);
    while (!ask(6)) ; show(0, 6);
    while (!ask(5)) ; show(0, 5);
    Wire.beginTransmission(0x24); Wire.write(again, 6); Wire.endTransmission();
    while (!ask(13)) ; show(0, 13);`);
  assert.deepEqual(lines(b.run(0.05)), ["0 0 FF 0 FF 0", "0 0 FF 6 FA", "0 0 FF 6 FA D5 3 32 1 6 7 E8 0"]);
});

test("a PN532 that's to look only so often says in the end that there's none, whichever kind it looks for", async () => {
  let b = await reader(`
    const byte tries[] = {0x32, 5, 0xFF, 1, 10}, kinds[] = {0, 1, 3};
    tell(tries, 5); hear(9);
    for (byte i = 0; i < 3; i++) { byte asks[] = {0x4A, 1, kinds[i]}; tell(asks, 3); hear(10); show(5, 8); }`);
  // Each of the three takes it 55 ms, and the circuit is changed about halfway through.
  for (let i = 0; i < 3; i++) b = edited(b.run(0.03)).run(0.03);
  b.run(0.02);
  assert.deepEqual(lines(b), ["D5 4B 0", "D5 4B 0", "D5 4B 0"]);
});

test("a PN532 keeps a sector open when the circuit is changed, and counts a number in it", async () => {
  let b = await reader(`
    tell(looks, 3); hear(19);
    const byte opens[] = {0x40, 1, 0x60, 4, 255, 255, 255, 255, 255, 255, got[13], got[14], got[15], got[16]};
    const byte writes[] = {0x40, 1, 0xA0, 4, 9, 0, 0, 0, 0xF6, 0xFF, 0xFF, 0xFF, 9, 0, 0, 0, 4, 0xFB, 4, 0xFB};
    const byte counts[] = {0x40, 1, 0xC1, 4, 5, 0, 0, 0}, puts[] = {0x40, 1, 0xB0, 5}, reads[] = {0x40, 1, 0x30, 5};
    tell(opens, 14); hear(10); show(7, 8); delay(20);
    tell(writes, 20); hear(10); show(7, 8); tell(counts, 8); hear(10); show(7, 8); tell(puts, 4); hear(10); show(7, 8);
    tell(reads, 4); hear(26); show(7, 12);`);
  // The circuit is changed while the program waits, with the sector open.
  b = edited(b.set("U2", "card", 1).run(0.025)).run(0.06);
  assert.deepEqual(lines(b), ["0", "0", "0", "0", "0 E 0 0 0"]);
  assert.equal(b.status("U2"), "sees a card, 3A 7F 12 C4: read block 5");
});

test("a PN532 on I2C leaves the bytes for others there going whole", async t => {
  const {TwoWireCarrier} = await load("simulation/models/whole-bytes");
  const {begins} = TwoWireCarrier.prototype, gone = {whole: 0, edges: 0};
  t.mock.method(TwoWireCarrier.prototype, "begins", function (...byte) {
    const whole = begins.apply(this, byte);
    gone[whole ? "whole" : "edges"]++;
    return whole;
  });
  const b = await nano(`
    #include <Wire.h>
    void setup() { Wire.begin(); Wire.setClock(400000); }
    void loop() { Wire.beginTransmission(0x3C); Wire.write(0x40); for (byte i = 0; i < 16; i++) Wire.write(i * 37); Wire.endTransmission(); }`,
  {U2: "pn532-v3", U3: "oled-ssd1306-i2c", R1: "resistor 4.7k", R2: "resistor 4.7k"},
  {...ON_TWO_WIRES, "+5V": "U2.VCC U3.VCC R1.1 R2.1", GND: "U2.GND U3.GND", SDA: "U1.A4 U2.SDA U3.SDA R1.2", SCL: "U1.A5 U2.SCL U3.SCL R2.2"});
  b.run(0.02);
  // A display's bytes, once each state of the wires has been met.
  Object.assign(gone, {whole: 0, edges: 0});
  b.run(0.05);
  assert.ok(gone.whole > 1000 && gone.edges < 0.05 * gone.whole, `${gone.whole} went whole, ${gone.edges} edge by edge`);
});

test("a PN532 goes by its switches, and says so", async () => {
  const code = `
    #include <SPI.h>
    byte got[24];
    void put(byte one) { SPI.transfer(one); }
    ${FRAMES}
    void hear(byte count) {
      byte ready = 0;
      while (!ready) { digitalWrite(10, LOW); put(2); ready = SPI.transfer(0); digitalWrite(10, HIGH); }
      digitalWrite(10, LOW); put(3);
      for (byte i = 0; i < count; i++) got[i] = SPI.transfer(0);
      digitalWrite(10, HIGH);
    }
    void tell(const byte *bytes, byte count) { digitalWrite(10, LOW); put(1); frame(bytes, count); digitalWrite(10, HIGH); hear(6); }
    ${ASKS}
    void setup() {
      Serial.begin(115200); pinMode(10, OUTPUT); digitalWrite(10, HIGH); SPI.begin(); SPI.beginTransaction(SPISettings(1000000, LSBFIRST, SPI_MODE0));
      tell(version, 1); hear(13); show(5, 11);
    }`;
  const wired = () => nano(code, {U2: "pn532-v3"}, {"+5V": "U2.VCC", GND: "U2.GND", SS: "U1.D10 U2.SS", SCK: "U1.D13 U2.SCK", MO: "U1.D11 U2.MOSI", MI: "U1.D12 U2.MISO"});
  const right = (await wired()).run(0.05);
  assert.equal(right.serial("U1").trim(), "D5 3 32 1 6 7");
  // A Nano's 5 V goes straight to them, as its maker's manual has it.
  assert.deepEqual(right.kinds(), []);
  const wrong = (await wired()).set("U2", "switches", 1).run(0.05);
  assert.equal(wrong.serial("U1"), "");
  assert.equal(wrong.status("U2"), "set to I2C, as its switches say: needs a program to look for cards");
});

test("a PN532 releases MISO outside SPI mode even with SS held low", () => {
  const b = on(5, {M1: "pn532-v3", R1: "resistor 10k"}, {
    P: "J1.1 M1.9 R1.1", GND: "J1.2 M1.10 M1.SS", MI: "M1.MISO R1.2",
  });
  between(b.run(0.001).volts("MI"), 4.9, 5);
  between(b.set("M1", "switches", 2).run(0.001).volts("MI"), 0, 0.1);
  between(b.set("M1", "switches", 0).run(0.001).volts("MI"), 4.9, 5);
  between(b.set("M1", "switches", 1).run(0.001).volts("MI"), 4.9, 5);
});

test("a PN532 answers over HSU on the shared SDA and SCL header", async () => {
  const b = await nano(`
    void put(byte one) { Serial.write(one); }
    ${FRAMES}
    void setup() {
      Serial.begin(115200);
      const byte version[] = {0x02};
      frame(version, 1);
      byte reply[19];
      if (Serial.readBytes(reply, sizeof reply) == sizeof reply) {
        Serial.println();
        for (byte i = 0; i < sizeof reply; i++) { Serial.print(reply[i], HEX); Serial.print(' '); }
      }
    }
    void loop() {}`, {U2: "pn532-v3"}, {"+5V": "U2.VCC", GND: "U2.GND", TX: "U1.TX1 U2.SCL", RX: "U1.RX0 U2.SDA"});
  b.set("U2", "switches", 0).run(0.04);
  assert.equal(lines(b).at(-1), "0 0 FF 0 FF 0 0 0 FF 6 FA D5 3 32 1 6 7 E8 0");
});

// --- Serial adapters ---

test("a Nano sends bytes through two RS-485 modules and releases the bus after the last bit", async () => {
  const b = await nano(`
    void setup() {
      pinMode(2, OUTPUT); digitalWrite(2, HIGH);
      Serial.begin(115200); delay(2);
      Serial.print("485"); Serial.flush();
      digitalWrite(2, LOW); delay(2);
      Serial.print("=");
      while (Serial.available()) Serial.write(Serial.read());
    }
    void loop() {}`, {M1: "max485-module", M2: "max485-module"}, {
    "+5V": "M1.VCC M2.VCC", GND: "M1.GND M2.GND M2.RE M2.DE", A: "M1.A M2.A", B: "M1.B M2.B",
    EN: "U1.D2 M1.RE M1.DE", TX: "U1.TX1 M1.DI", RX: "U1.RX0 M2.RO",
  });
  assert.equal(b.run(0.01).serial("U1"), "485=485");
  between(Math.abs(b.volts("A") - b.volts("B")), 0, 0.1);
});

test("an RS-232 board carries what's written to the computer on its cable and back", async () => {
  const b = await nano(`
    void setup() { Serial.begin(9600); Serial.println("Ready"); }
    void loop() { if (Serial.available()) Serial.write(Serial.read() + 1); }`, {U2: "max3232-module"}, {"+5V": "U2.VCC", GND: "U2.GND", TX: "U1.TX1 U2.TXD", RX: "U1.RX0 U2.RXD"});
  b.run(0.03);
  assert.equal(b.serial("U2"), "Ready\r\n");
  assert.equal(b.status("U2"), 'sent "Ready" over its cable');
  b.sim.type(b.part("U2"), new TextEncoder().encode("abc"));
  assert.equal(b.run(0.03).serial("U2"), "bcd");
  b.set("U2", "cable", 0).run(0.01);
  assert.equal(b.status("U2"), "nothing is on its cable");
  assert.deepEqual(b.kinds(), []);
});

test("disconnecting an RS-232 cable stops the byte in flight", () => {
  const b = on(5, {M1: "max3232-module", R1: "resistor 10k"}, {
    P: "J1.1 M1.VCC", GND: "J1.2 M1.GND R1.2", RX: "M1.RXD R1.1",
  }).run(0.001);
  b.sim.type(b.part("M1"), [0x01]);
  between(b.run(50e-6).volts("RX"), -0.01, 0.1);
  // The remaining zero bits would pull the idle line low again.
  between(b.set("M1", "cable", 0).run(0.0004).volts("RX"), 4.8, 5);
});

test("an RS-232 board whose cable comes straight back gives what goes out, at any speed", async () => {
  for (const speed of [9600, 115200]) {
    const b = await nano(`
      #include <SoftwareSerial.h>
      SoftwareSerial out(7, 8);
      void setup() { Serial.begin(${speed}); out.begin(9600); Serial.print("Hi"); }
      void loop() { if (Serial.available()) out.write(Serial.read()); }`, {U2: "max3232-module", U3: "max3232-module"},
    {"+5V": "U2.VCC U3.VCC", GND: "U2.GND U3.GND", TX: "U1.TX1 U2.TXD", RX: "U1.RX0 U2.RXD", OUT: "U1.D8 U3.TXD"});
    b.set("U2", "cable", 2).run(0.03);
    assert.equal(b.serial("U3"), "Hi", `at ${speed}`);
    assert.match(b.status("U2"), /pins 2 and 3 are joined/);
  }
});
