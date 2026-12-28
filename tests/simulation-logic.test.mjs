import assert from "node:assert/strict";
import {test} from "node:test";
import {Bench, between, chip, near, on} from "./simulation-bench.mjs";

// Logic chips against their truth tables, pin by pin, and as they're wired on a board.

// A chip by itself: each input on a source of its own, set high or low as asked, each output with 100 k
// to 0 V. What's read is what a chip after it would: high or low, or neither.
class Tester {
  constructor(spec, volts, {inputs, outputs, vcc = 14, gnd = 7, high = []}) {
    this.volts = volts;
    this.inputs = inputs;
    this.outputs = outputs;
    const parts = {J1: "screw-terminal-2", U1: spec};
    const nets = {P: `J1.1 U1.${vcc}`, GND: `J1.2 U1.${gnd}`};
    for (const pin of [...inputs, ...outputs]) {
      parts[`R${pin}`] = "resistor 100k";
      nets[`N${pin}`] = `U1.${pin} R${pin}.1`;
      nets.GND += ` R${pin}.2`;
    }
    const minus = ["id-J1", 2];
    this.bench = new Bench(parts, nets, {added: [{plus: ["id-J1", 1], minus, volts}, ...inputs.map(pin => ({plus: ["id-U1", pin], minus, volts: high.includes(pin) ? volts : 0}))]}).run(1e-3);
  }

  /** Sets some inputs at once: {3: 1, 4: 0}. */
  put(levels) {
    for (const [pin, high] of Object.entries(levels)) this.bench.sim.setSupply(1 + this.inputs.indexOf(Number(pin)), {volts: high ? this.volts : 0});
    this.bench.run(10e-6);
    return this;
  }

  pulse(pin, times = 1) {
    for (let i = 0; i < times; i++) this.put({[pin]: 1}).put({[pin]: 0});
    return this;
  }

  read(pins = this.outputs) {
    return pins.map(pin => {
      const share = this.bench.volts(`N${pin}`) / this.volts;
      return share > 0.7 ? "1" : share < 0.15 ? "0" : "?";
    }).join("");
  }

  get status() {
    return this.bench.status("U1");
  }
}

const bitsOf = (value, count) => Array.from({length: count}, (_, i) => Math.floor(value / 2 ** i) % 2);
const all = (...bits) => bits.every(Boolean), any = (...bits) => bits.some(Boolean), odd = (...bits) => bits.filter(Boolean).length % 2 === 1;
const not = rule => (...bits) => !rule(...bits);

test("Each gate of each chip gives what its truth table says", () => {
  // Inputs and output of each gate, as every maker's data sheet has them.
  const quad74 = [[[1, 2], 3], [[4, 5], 6], [[9, 10], 8], [[12, 13], 11]];
  const quad4000 = [[[1, 2], 3], [[5, 6], 4], [[8, 9], 10], [[12, 13], 11]];
  const quad02 = [[[2, 3], 1], [[5, 6], 4], [[8, 9], 10], [[11, 12], 13]];
  const hex = [[[1], 2], [[3], 4], [[5], 6], [[9], 8], [[11], 10], [[13], 12]];
  const triple = [[[1, 2, 13], 12], [[3, 4, 5], 6], [[9, 10, 11], 8]];
  const hex4049 = [[[3], 2], [[5], 4], [[7], 6], [[9], 10], [[11], 12], [[14], 15]];
  for (const [spec, volts, gates, rule, supply] of [
    ["74hc00", 5, quad74, not(all)], ["74hc02", 5, quad02, not(any)], ["74hc04", 5, hex, not(all)], ["74hc08", 5, quad74, all], ["74hc14", 5, hex, not(all)],
    ["74hc32", 5, quad74, any], ["74hc86", 5, quad74, odd], [chip("SN74HC10N"), 5, triple, not(all)], [chip("74HC11"), 5, triple, all], [chip("SN74LS00N"), 5, quad74, not(all)],
    [chip("CD4001BE"), 9, quad4000, not(any)], [chip("CD4011BE"), 9, quad4000, not(all)], ["cd4093", 9, quad4000, not(all)], [chip("CD4071"), 9, quad4000, any],
    [chip("CD4081"), 9, quad4000, all], [chip("CD4070"), 9, quad4000, odd], [chip("CD4077"), 9, quad4000, not(odd)], [chip("CD40106"), 9, hex, not(all)],
    [chip("CD4049", 16), 5, hex4049, not(all), {vcc: 1, gnd: 8}], [chip("CD4050", 16), 5, hex4049, all, {vcc: 1, gnd: 8}],
  ]) {
    const tester = new Tester(spec, volts, {inputs: gates.flatMap(([inputs]) => inputs), outputs: gates.map(([, output]) => output), ...supply});
    const [[first]] = gates;
    for (let code = 0; code < 2 ** first.length; code++) {
      const bits = bitsOf(code, first.length);
      // Each gate gets the next row of the table, so that one that listens to another's pins is found.
      const rows = gates.map((_, gate) => bitsOf((code + gate) % 2 ** first.length, first.length));
      tester.put(Object.fromEntries(gates.flatMap(([inputs], gate) => inputs.map((pin, i) => [pin, rows[gate][i]]))));
      assert.equal(tester.read(), rows.map(row => rule(...row) ? "1" : "0").join(""), `${spec.chip ?? spec}, ${bits.join("")}`);
    }
  }
});

test("A flip-flop takes its D as its clock goes high, and only then; set and reset beat it", () => {
  // The CD4013's work when they're high, the 74HC74's when they're low.
  for (const [spec, on, [d, clock, set, reset, q, notQ]] of [["cd4013", 1, [5, 3, 6, 4, 1, 2]], ["cd4013", 1, [9, 11, 8, 10, 13, 12]], ["74hc74", 0, [2, 3, 4, 1, 5, 6]]]) {
    const off = 1 - on;
    const tester = new Tester(spec, 5, {inputs: [d, clock, set, reset], outputs: [q, notQ], high: on ? [] : [set, reset]});
    const reads = levels => tester.put(levels).read();
    assert.equal(tester.read(), "01", spec);
    assert.deepEqual([{[d]: 1}, {[clock]: 1}, {[d]: 0}, {[clock]: 0}, {[clock]: 1}].map(reads), ["01", "10", "10", "10", "01"], spec);
    assert.deepEqual([{[set]: on}, {[set]: off}, {[reset]: on}, {[reset]: off}].map(reads), ["10", "10", "01", "01"], spec);
  }
});

test("A CD4017 counts to ten one output at a time, and stops for EN and starts over for RESET", () => {
  const outputs = [3, 2, 4, 7, 10, 1, 5, 6, 9, 11];
  const tester = new Tester("cd4017", 9, {inputs: [14, 13, 15], outputs: [...outputs, 12], vcc: 16, gnd: 8});
  const showing = count => [...outputs.map((_, i) => i === count ? "1" : "0"), count < 5 ? "1" : "0"].join("");
  for (let count = 0; count < 12; count++) {
    assert.equal(tester.read(), showing(count % 10), `after ${count}`);
    tester.pulse(14);
  }
  assert.equal(tester.put({13: 1}).pulse(14, 3).put({13: 0}).read(), showing(2), "held");
  assert.equal(tester.pulse(14).read(), showing(3), "let go");
  assert.equal(tester.put({15: 1}).pulse(14).read(), showing(0), "reset");
  assert.equal(tester.put({15: 0}).pulse(14).read(), showing(1), "and on");
  assert.equal(tester.status, "counting: Q1 is high");
});

test("A CD4040 counts in twos as its clock goes low, and a CD4060 counts its own R and C", () => {
  const outputs = [9, 7, 6, 5, 3, 2, 4, 13, 12, 14, 15, 1];
  const tester = new Tester(chip("CD4040BE", 16), 9, {inputs: [10, 11], outputs, vcc: 16, gnd: 8});
  for (let count = 1; count <= 40; count++) {
    tester.put({10: 1});
    assert.equal(tester.read(), bitsOf(count - 1, 12).join(""), `before it's low, ${count}`);
    assert.equal(tester.put({10: 0}).read(), bitsOf(count, 12).join(""), `after ${count}`);
  }
  assert.equal(tester.pulse(10, 216).read(), bitsOf(256, 12).join(""));
  assert.equal(tester.put({11: 1}).read(), "0".repeat(12));
  // Its data sheet's 1 / (2.3 R C) is for a chip that's quicker than this one is at 23 kHz.
  const b = on(9, {U1: "cd4060", R1: "resistor 100k", C1: "ceramic-capacitor 10nF", R2: "resistor 1M"},
    {P: "J1.1 U1.16", J: "R1.1 C1.1 R2.1", X: "R2.2 U1.11", RT: "R1.2 U1.10", CT: "C1.2 U1.9", Q4: "U1.7", GND: "J1.2 U1.8 U1.12"}).run(0.02);
  near(b.hertz("RT", 0.1), 1 / 2.3 / 1e-3, 0.05, "its oscillator");
  near(b.hertz("Q4", 0.15), 1 / 2.3 / 1e-3 / 16, 0.05, "its first output");
});

test("A 74HC595 shows what was shifted in when it's latched, and a 74HC165 shifts out what it was given", () => {
  const outs = [15, 1, 2, 3, 4, 5, 6, 7];
  const out = new Tester("74hc595", 5, {inputs: [14, 13, 12, 11, 10], outputs: [...outs, 9], vcc: 16, gnd: 8, high: [10]});
  const send = byte => bitsOf(byte, 8).reverse().forEach(bit => out.put({14: bit}).pulse(11));
  let shown = "00000000";
  for (const byte of [0b10110001, 0xff, 0x5a]) {
    send(byte);
    assert.equal(out.read(outs), shown, "not before the latch");
    shown = bitsOf(byte, 8).join("");
    assert.equal(out.pulse(12).read(), `${shown}${byte >> 7}`);
  }
  assert.equal(out.status, "showing 01011010");
  assert.equal(out.put({13: 1}).read(outs), "00000000", "with /OE high its outputs are let go of");
  assert.equal(out.put({13: 0, 10: 0}).read(outs), shown, "clearing it is not seen before the latch");
  assert.equal(out.put({10: 1}).pulse(12).read(outs), "00000000");
  const given = [11, 12, 13, 14, 3, 4, 5, 6];
  const back = new Tester("74hc165", 5, {inputs: [1, 2, 10, 15, ...given], outputs: [9, 7], vcc: 16, gnd: 8, high: [1]});
  for (const byte of [0b11010010, 0x0f]) {
    back.put(Object.fromEntries(bitsOf(byte, 8).map((bit, i) => [given[i], bit]))).put({1: 0}).put({1: 1});
    const got = Array.from({length: 8}, () => {
      const [q, notQ] = back.read();
      assert.notEqual(q, notQ);
      back.pulse(2);
      return q;
    });
    assert.equal(got.join(""), bitsOf(byte, 8).reverse().join(""));
  }
});

test("A 74HC138 pulls down the output its address says, and a CD4511 lights each digit's segments", () => {
  const ys = [15, 14, 13, 12, 11, 10, 9, 7];
  const decoder = new Tester("74hc138", 5, {inputs: [1, 2, 3, 4, 5, 6], outputs: ys, vcc: 16, gnd: 8, high: [6]});
  for (let address = 0; address < 8; address++) {
    const [a, b, c] = bitsOf(address, 3);
    assert.equal(decoder.put({1: a, 2: b, 3: c}).read(), ys.map((_, i) => i === address ? "0" : "1").join(""));
  }
  assert.equal(decoder.put({4: 1}).read(), "11111111");
  const digits = ["1111110", "0110000", "1101101", "1111001", "0110011", "1011011", "0011111", "1110000", "1111111", "1110011", "0000000"];
  const driver = new Tester("cd4511", 9, {inputs: [7, 1, 2, 6, 3, 4, 5], outputs: [13, 12, 11, 10, 9, 15, 14], vcc: 16, gnd: 8, high: [3, 4]});
  const put = digit => {
    const [a, b, c, d] = bitsOf(digit, 4);
    return driver.put({7: a, 1: b, 2: c, 6: d});
  };
  digits.forEach((segments, digit) => assert.equal(put(digit).read(), segments, `${digit}`));
  put(5).put({5: 1});
  assert.equal(put(3).read(), digits[5], "latched");
  assert.equal(driver.put({4: 0}).read(), "0000000", "blanked");
  assert.equal(driver.put({3: 0}).read(), "1111111", "lamp test");
});

test("A CD4051 joins the way its address says and a CD4066 the ones told to, with less resistance the higher the supply", () => {
  const ohms = volts => {
    const b = on(volts, {U1: "cd4051", R1: "resistor 1k"}, {P: "J1.1 U1.16 U1.14 U1.11", COM: "U1.3 R1.1", GND: "J1.2 U1.8 U1.7 U1.6 U1.10 U1.9 R1.2"}).run(1e-3);
    assert.equal(b.status("U1"), "X1 joined to COM");
    return (volts - b.volts("COM")) / (b.volts("COM") / 1000);
  };
  between(ohms(5), 300, 600);
  between(ohms(15), 100, 200);
  const b = on(9, {U1: chip("CD4066BE"), SW1: "push-button", R1: "resistor 1k", R2: "resistor 10k"},
    {P: "J1.1 U1.14 U1.1 SW1.1", OUT: "U1.2 R1.1", C: "SW1.3 U1.13 R2.1", GND: "J1.2 U1.7 U1.5 U1.6 U1.12 R1.2 R2.2"}).run(1e-3);
  between(Math.abs(b.volts("OUT")), 0, 1e-3);
  between(b.set("SW1", "press", 1).run(1e-3).volts("OUT"), 7, 8.5);
});

test("A Schmitt inverter with a resistor and a capacitor swings between its two levels", () => {
  const b = on(5, {U1: "74hc14", R1: "resistor 100k", C1: "ceramic-capacitor 100nF"}, {P: "J1.1 U1.14", IN: "U1.1 R1.1 C1.1", OUT: "U1.2 R1.2", GND: "J1.2 U1.7 C1.2"}).run(0.1);
  between(b.hertz("OUT", 0.2), 90, 145, "about 1 / (0.8 R C)");
  b.sim.frame();
  const frame = b.run(0.05).sim.frame(), input = b.net("IN");
  near(frame.high[input], 2.8, 0.03);
  near(frame.low[input], 1.73, 0.03);
  assert.deepEqual(b.kinds(), ["note floating"]);
});

test("An output only gives what its family can, and a chip without its supply does nothing", () => {
  // From 5 V a CD4017 lights an LED faintly, where a 74HC gives it all its resistor lets through.
  const lit = (spec, pins) => on(5, {U1: spec, R1: "resistor 220", D1: "led red"}, {...pins, Y: `U1.${pins.Y} R1.1`, A: "R1.2 D1.A"}).run(0.01).amps("D1", 1);
  between(Math.abs(lit("cd4017", {P: "J1.1 U1.16", Y: 3, GND: "J1.2 U1.8 U1.13 U1.14 U1.15 D1.K"})), 1e-3, 5e-3);
  between(Math.abs(lit("74hc04", {P: "J1.1 U1.14", Y: 2, GND: "J1.2 U1.7 U1.1 D1.K"})), 8e-3, 15e-3);
  const b = on(5, {U1: "74hc04", R1: "resistor 10k", R2: "resistor 10k"}, {P: "J1.1 R1.1", IN: "R1.2 U1.3", Y: "U1.2 R2.1", GND: "J1.2 U1.7 U1.1 R2.2"}).run(0.01);
  assert.equal(b.status("U1"), "no supply");
  between(Math.abs(b.volts("Y")), 0, 0.01);
  assert.ok(b.kinds().includes("error unpowered"), b.kinds().join());
});
