import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {test} from "node:test";
import {on} from "./simulation-bench.mjs";
import {program} from "./sketch-bench.mjs";

// Run separately with node --test tests/simulation-load.mjs. Assert circuit behaviour,
// report wall time for comparison on the same host. Exclude compilation and warm up first.
function build(boards, dividers, firmware) {
  const parts = {}, programs = {}, nets = {"+5V": "J1.1", GND: "J1.2"};
  for (let i = 1; i <= boards; i++) {
    parts["U" + i] = "arduino-nano";
    programs["U" + i] = firmware;
    parts["R" + i] = "resistor 330";
    parts["D" + i] = "led red";
    nets["+5V"] += ` U${i}.5V`;
    nets.GND += ` U${i}.GND D${i}.K`;
    nets["PIN" + i] = `U${i}.D13 R${i}.1`;
    nets["LED" + i] = `R${i}.2 D${i}.A`;
  }
  for (let i = 1; i <= dividers; i++) {
    const top = "R" + (boards + 2 * i - 1), bottom = "R" + (boards + 2 * i);
    parts[top] = parts[bottom] = "resistor 10k";
    nets["+5V"] += " " + top + ".1";
    nets.GND += " " + bottom + ".2";
    nets["MID" + i] = top + ".2 " + bottom + ".1";
  }
  return on(5, parts, nets, {programs});
}

test("large circuits and simultaneous sketches advance without losing serial events", async t => {
  const firmware = await program(`
    void setup() { Serial.begin(115200); pinMode(13, OUTPUT); }
    void loop() {
      digitalWrite(13, HIGH); Serial.write('H'); delay(10);
      digitalWrite(13, LOW); Serial.write('L'); delay(10);
    }
  `, {board: "nano"});
  build(2, 10, firmware).run(0.05);
  for (const [boards, dividers] of [[1, 0], [2, 0], [4, 0], [8, 0], [0, 200], [8, 200]]) {
    const start = performance.now();
    const bench = build(boards, dividers, firmware);
    const ready = performance.now();
    for (let frame = 0; frame < 30; frame++) {
      bench.run(1 / 60);
      bench.sim.frame();
    }
    const elapsed = performance.now() - ready;
    const count = bench.sim.circuit.parts.length;
    t.diagnostic(`${count} parts, ${boards} MCU(s). Build ${Math.round(ready - start)} ms, 500 ms simulation in ${Math.round(elapsed)} ms (${(500 / elapsed).toFixed(2)}x).`);
    assert.equal(count, 1 + 3 * boards + 2 * dividers);
    assert.ok(bench.sim.time >= 0.49999);
    for (let i = 1; i <= boards; i++) assert.equal(bench.serial("U" + i), "HL".repeat(25));
    if (dividers) assert.ok(Math.abs(bench.volts("MID" + dividers) - 2.5) < 0.01);
  }
});
