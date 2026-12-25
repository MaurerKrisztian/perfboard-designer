import assert from "node:assert/strict";
import {test} from "node:test";
import {between, load, near} from "./simulation-bench.mjs";

// The solver against what the equations say, with nothing of parts or boards in between.

const {Circuit} = await load("simulation/engine/circuit");
const {Bjt, Diode, THERMAL_VOLTAGE} = await load("simulation/engine/devices");
const {Transient} = await load("simulation/engine/transient");

// A circuit with that many nodes besides the reference, its solver made once it's all there.
function wiring(count) {
  const circuit = new Circuit();
  const nodes = [0, ...Array.from({length: count}, () => circuit.addNode())].map(node => ({node, pin: -1}));
  return {circuit, nodes, solver: options => new Transient(circuit, options)};
}

// A supply: next to no resistance of its own.
const feed = (circuit, plus, minus, volts) => circuit.conductance(plus, minus, 1e6, volts);

test("A capacitor charges through a resistor as 1 - e^(-t/RC), all the way", () => {
  const {circuit, nodes: [ground, plus, top], solver} = wiring(2);
  feed(circuit, plus, ground, 5);
  circuit.conductance(plus, top, 1 / 10e3);
  circuit.capacitor(top, ground, 1e-6);
  const run = solver();
  for (const seconds of [1e-3, 5e-3, 10e-3, 20e-3, 50e-3, 100e-3]) {
    run.advance(seconds);
    near(run.volts[top.node], 5 * (1 - Math.exp(-seconds / 10e-3)), 0.004, `after ${seconds} s`);
  }
  // A hundred time constants later there's nothing left to follow.
  const {steps} = run;
  run.advance(1);
  assert.ok(run.steps - steps < 60, `${run.steps - steps} steps to do nothing`);
});

test("A coil's current grows as 1 - e^(-tR/L), and it has no voltage across it in the end", () => {
  const {circuit, nodes: [ground, plus, top], solver} = wiring(2);
  feed(circuit, plus, ground, 12);
  circuit.conductance(plus, top, 1 / 100);
  const coil = circuit.inductor(top, ground, 0.1, 20);
  const run = solver();
  for (const seconds of [0.2e-3, 1e-3, 3e-3]) {
    run.advance(seconds);
    near(coil.amps, 0.1 * (1 - Math.exp(-seconds * 1200)), 0.004, `after ${seconds} s`);
  }
  run.advance(0.05);
  near(run.volts[top.node], 2, 0.002, "what its winding's own 20 ohm have across them");
});

test("A coil and a capacitor ring at 1 / (2 pi sqrt(LC)) and die away, as closely as it's asked to follow them", () => {
  const [henries, farads, ohms] = [10e-3, 1e-6, 5];
  const [damping, rate] = [ohms / 2 / henries, Math.sqrt(1 / henries / farads - (ohms / 2 / henries) ** 2)];
  // The furthest it gets from what it should be, in V, over four turns that start at 10 V.
  const off = options => {
    const {circuit, nodes: [ground, top], solver} = wiring(1);
    circuit.capacitor(top, ground, farads, 0, 10);
    circuit.inductor(top, ground, henries, ohms);
    const run = solver(options);
    return Math.max(...Array.from({length: 100}, (_, i) => {
      const seconds = (i + 1) * 25e-6;
      run.advance(seconds);
      const wanted = 10 * Math.exp(-damping * seconds) * (Math.cos(rate * seconds) + damping / rate * Math.sin(rate * seconds));
      return Math.abs(run.volts[top.node] - wanted);
    }));
  };
  between(off(), 0, 0.3, "off as it usually runs");
  between(off({relative: 1e-5, absolute: 1e-6}), 0, 0.03, "off with small steps");
});

test("A diode carries ten times the current for every 59.5 mV more", () => {
  const amps = volts => {
    const {circuit, nodes: [ground, plus], solver} = wiring(1);
    feed(circuit, plus, ground, volts);
    const diode = circuit.device(new Diode(plus, ground, {volts: 0.65, amps: 1e-3, n: 1, ohms: 1e-3}));
    const run = solver();
    run.advance(1e-3);
    return diode.current(0, run.volts);
  };
  near(amps(0.65), 1e-3, 0.001, "at 0.65 V");
  near(amps(0.65 - THERMAL_VOLTAGE * Math.log(10)), 1e-4, 0.001, "a decade down");
  near(amps(0.65 - 3 * THERMAL_VOLTAGE * Math.log(10)), 1e-6, 0.001, "three decades down");
  between(amps(-5), -1e-9, 0, "backwards");
});

test("What flows into every node flows out again, and the supply gives what the rest takes", () => {
  const {circuit, nodes: [ground, plus, base, collector, emitter, lamp], solver} = wiring(5);
  const supply = feed(circuit, plus, ground, 9);
  const ohms = [[plus, base, 47e3], [base, ground, 10e3], [plus, collector, 2.2e3], [emitter, ground, 470], [collector, lamp, 1e3]]
    .map(([a, b, value]) => circuit.conductance(a, b, 1 / value));
  const transistor = circuit.device(new Bjt(collector, base, emitter, {gain: 150, reverseGain: 3, saturation: 1e-14, early: 100, knee: 0.1}, false));
  const diode = circuit.device(new Diode(lamp, ground, {volts: 1.9, amps: 0.02, n: 2, ohms: 5}));
  const run = solver();
  run.advance(0.1);
  const {volts} = run;
  const into = new Float64Array(circuit.nodes);
  const add = (at, amps) => { into[at.node] += amps; };
  for (const item of ohms) {
    add(item.a, item.current(volts));
    add(item.b, -item.current(volts));
  }
  [collector, base, emitter].forEach((at, i) => add(at, transistor.current(i, volts)));
  add(lamp, diode.current(0, volts));
  for (const at of [base, collector, emitter, lamp]) between(Math.abs(into[at.node]), 0, 2e-8, `what's left over at node ${at.node}`);
  near(into[plus.node], -supply.current(volts), 1e-3, "what the supply gives");
  // It's biased as worked out by hand: its divider, less its base's 0.66 V, less what its base's current
  // takes from the divider.
  near(volts[emitter.node], (9 * 10 / 57 - 0.66) * 470 / (470 + 10e3 * 47 / 57 / 151), 0.02, "its emitter");
});

test("The energy a supply gives is what's stored and what turned to heat", () => {
  const {circuit, nodes: [ground, plus, top], solver} = wiring(2);
  const supply = feed(circuit, plus, ground, 10);
  const resistor = circuit.conductance(plus, top, 1 / 1000);
  const capacitor = circuit.capacitor(top, ground, 1e-6);
  const run = solver();
  let [given, heat, from] = [0, 0, 0];
  let before = {given: 0.1, heat: 0.1};
  run.onStep = () => {
    const amps = resistor.current(run.volts);
    const now = {given: -supply.current(run.volts) * 10, heat: amps ** 2 * 1000};
    given += (before.given + now.given) / 2 * (run.time - from);
    heat += (before.heat + now.heat) / 2 * (run.time - from);
    [before, from] = [now, run.time];
  };
  run.advance(0.02);
  const stored = capacitor.farads * capacitor.volts ** 2 / 2;
  near(stored, 50e-6, 0.002, "what the capacitor holds");
  // Charging one always turns as much to heat as it stores, whatever the resistor.
  near(heat, 50e-6, 0.02, "what turned to heat");
  near(given, stored + heat, 0.01, "what the supply gave");
});

test("The moment something crosses a level is found to a hair, whatever steps the solver takes", () => {
  const {circuit, nodes: [ground, plus, top], solver} = wiring(2);
  feed(circuit, plus, ground, 1);
  circuit.conductance(plus, top, 1 / 1e5);
  circuit.capacitor(top, ground, 1e-6);
  const crossed = [];
  circuit.watch({value: volts => volts[top.node] - 0.5, positive: false, slack: 1e-5, changed: (positive, time) => crossed.push([positive, time])});
  solver().advance(1);
  assert.equal(crossed.length, 1);
  assert.equal(crossed[0][0], true);
  near(crossed[0][1], 0.1 * Math.LN2, 0.002, "when it got half way");
});

test("Timers run in their order and at their time, and a contact that closes is felt at once", () => {
  const {circuit, nodes: [ground, plus, top], solver} = wiring(2);
  feed(circuit, plus, ground, 5);
  circuit.conductance(top, ground, 1 / 1000);
  const contact = circuit.conductance(plus, top, 0);
  const told = [];
  circuit.at(3e-3, time => told.push(["second", time]));
  circuit.at(1e-3, time => {
    told.push(["first", time]);
    contact.set(1 / 0.03);
    circuit.after(1e-3, later => told.push(["after it", later]));
  });
  const run = solver();
  run.advance(0.9e-3);
  between(Math.abs(run.volts[top.node]), 0, 1e-6, "while it's open");
  run.advance(1.001e-3);
  near(run.volts[top.node], 5, 0.001, "a microsecond after");
  run.advance(10e-3);
  assert.deepEqual(told.map(([name, time]) => [name, Math.round(time * 1e6)]), [["first", 1000], ["after it", 2000], ["second", 3000]]);
});
