import assert from "node:assert/strict";
import {readdirSync} from "node:fs";
import {test} from "node:test";
import {between, example, near, on, Simulation, simulationSources} from "./simulation-bench.mjs";

// A circuit that's edited while it runs goes on from where it was: what its parts remember is handed
// to the new one. And every example project runs.

// The same circuit with something beside it that makes no difference to it.
const edited = b => b.changed({R99: "resistor 100k"}, {GND: `${b.nets.GND} R99.1 R99.2`});

test("A counter keeps its count through a change, whichever way its clock stands", () => {
  for (const held of [false, true]) {
    let b = on(9, {U1: "cd4017", SW1: "push-button", R1: "resistor 10k"}, {P: "J1.1 U1.16 SW1.1", CLK: "SW1.3 U1.14 R1.1", GND: "J1.2 U1.8 U1.13 U1.15 R1.2"}).run(0.01);
    b.press("SW1").press("SW1").press("SW1");
    if (held) b.set("SW1", "press", 1).run(0.01);
    const count = held ? 4 : 3;
    assert.equal(b.status("U1"), `counting: Q${count} is high`);
    b = edited(b);
    assert.equal(b.status("U1"), `counting: Q${count} is high`, "at once");
    assert.equal(b.run(0.01).status("U1"), `counting: Q${count} is high`, "once it runs");
    b.set("SW1", "press", 0).run(0.01).press("SW1");
    assert.equal(b.status("U1"), `counting: Q${count + 1} is high`, "and it counts on");
  }
});

test("A counter whose supply is taken away starts from nothing when it's back", () => {
  let b = on(9, {U1: "cd4017", SW1: "push-button", R1: "resistor 10k"}, {P: "J1.1 U1.16 SW1.1", CLK: "SW1.3 U1.14 R1.1", GND: "J1.2 U1.8 U1.13 U1.15 R1.2"}).run(0.01).press("SW1").press("SW1");
  const {P, GND} = b.nets;
  b = b.changed({R99: "resistor 1k"}, {P: "J1.1 SW1.1", OFF: "U1.16 R99.1", GND: `${GND} R99.2`}).run(0.01);
  assert.equal(b.status("U1"), "no supply");
  b = b.changed({}, {P, OFF: "R99.1"}).run(0.01);
  assert.equal(b.status("U1"), "counting: Q0 is high");
});

test("A capacitor keeps its charge and a coil its current, and time goes on", () => {
  let b = on(9, {R1: "resistor 100k", C1: "electrolytic-capacitor 100uF"}, {P: "J1.1 R1.1", TOP: "R1.2 C1.2", GND: "J1.2 C1.1"}).run(5);
  const before = b.volts("TOP");
  between(before, 3, 4);
  b = edited(b).run(1e-3);
  near(b.volts("TOP"), before, 0.001);
  near(b.sim.time, 5.001, 1e-9);
  near(b.run(5).volts("TOP"), 9 * (1 - Math.exp(-10.001 * Math.log(9 / (9 - before)) / 5)), 0.002, "charged on as if nothing had happened");
  // Without what it had, a coil's current would take milliseconds to be there again.
  const coil = on(5, {R1: "resistor 100", L1: "inductor 1H"}, {P: "J1.1 R1.1", M: "R1.2 L1.1", GND: "J1.2 L1.2"}).run(1);
  const amps = coil.amps("L1", 1);
  between(amps, 0.02, 0.05);
  const after = edited(coil).run(1e-6);
  after.sim.frame();
  near(after.run(1e-6).amps("L1", 1), amps, 0.01);
});

test("A 555 goes on in the middle of its beat, and turns when it would have", () => {
  const parts = {U1: "ne555", R1: "resistor 10k", R2: "resistor 100k", C1: "ceramic-capacitor 1uF"};
  const nets = {P: "J1.1 U1.VCC U1.RESET R1.1", D: "R1.2 U1.DISCH R2.1", T: "R2.2 U1.THRESH U1.TRIG C1.1", GND: "J1.2 U1.GND C1.2"};
  const turns = b => {
    const was = b.status("U1");
    while (b.status("U1") === was) b.run(1e-4);
    return b.sim.time;
  };
  for (const start of [0.5, 0.58]) {
    const b = on(9, parts, nets).run(start);
    const other = edited(b);
    assert.equal(other.status("U1"), b.status("U1"));
    near(turns(other), turns(b), 0.001, "when it turns");
  }
});

test("Latches stay as they were: flip-flops, two gates, two transistors, a relay that holds itself", () => {
  const flipFlop = on(5, {U1: "cd4013", SW1: "push-button", R1: "resistor 10k"}, {P: "J1.1 U1.14 SW1.1", CLK: "SW1.3 U1.3 R1.1", LOOP: "U1.2 U1.5", GND: "J1.2 U1.7 U1.4 U1.6 R1.2"}).run(0.01).press("SW1");
  assert.equal(flipFlop.status("U1"), "Q1 high");
  assert.equal(edited(flipFlop).run(0.01).status("U1"), "Q1 high");
  for (const pressed of ["SW1", "SW2"]) {
    const gates = on(5, {U1: "74hc00", SW1: "push-button", SW2: "push-button", R1: "resistor 10k", R2: "resistor 10k"},
      {P: "J1.1 U1.14 R1.1 R2.1", S: "R1.2 SW1.1 U1.1", R: "R2.2 SW2.1 U1.5", Q: "U1.3 U1.4", NQ: "U1.6 U1.2", GND: "J1.2 U1.7 SW1.3 SW2.3"}).press(pressed);
    near(edited(gates).run(0.01).volts("Q") + 1, pressed === "SW1" ? 6 : 1, 0.01, `the gates' Q after ${pressed}`);
    const pair = on(9, {Q1: "transistor 2N3904", Q2: "transistor 2N3904", R1: "resistor 1k", R2: "resistor 1k", R3: "resistor 47k", R4: "resistor 47k", SW1: "push-button", SW2: "push-button"},
      {P: "J1.1 R1.1 R2.1", C1: "R1.2 Q1.C R4.1", C2: "R2.2 Q2.C R3.1", B1: "R3.2 Q1.B SW1.1", B2: "R4.2 Q2.B SW2.1", GND: "J1.2 Q1.E Q2.E SW1.3 SW2.3"}).press(pressed);
    near(edited(pair).run(0.01).volts("C1") + 1, pair.volts("C1") + 1, 0.01, `the transistors after ${pressed}`);
    assert.equal(pair.volts("C1") > 4, pressed === "SW1");
  }
  const relay = on(5, {SW1: "push-button", K1: "relay-dpdt 5V", D1: "diode 1N4007"}, {P: "J1.1 SW1.1 K1.4", X: "SW1.3 K1.1 K1.2 D1.K", GND: "J1.2 K1.8 D1.A"}).run(0.02).press("SW1", 0.05);
  assert.match(relay.status("K1"), /pulled in/);
  assert.match(edited(relay).run(0.1).status("K1"), /pulled in/);
});

test("A fuse that blew stays blown, and a comparator stays on its side of its two levels", () => {
  const fuse = on(12, {F1: "fuse-holder 1A", R1: "resistor 2 100W"}, {P: "J1.1 F1.1", F: "F1.2 R1.1", GND: "J1.2 R1.2"}).run(3);
  assert.match(fuse.status("F1"), /blown/);
  assert.match(edited(fuse).run(0.1).status("F1"), /blown/);
  for (const turn of [0.1, 0.9]) {
    const b = on(5, {U1: "lm393", R1: "resistor 10k", R2: "resistor 10k", R3: "resistor 47k", R4: "resistor 4.7k", RV1: "potentiometer 10k"},
      {P: "J1.1 U1.VCC R1.1 R4.1 RV1.3", H: "R1.2 R2.1 R3.1 U1.IN1+", IN: "RV1.2 U1.IN1-", OUT: "U1.OUT1 R3.2 R4.2", GND: "J1.2 U1.GND R2.2 RV1.1"}).set("RV1", "turn", turn).run(0.01).set("RV1", "turn", 0.5).run(0.01);
    assert.equal(b.status("U1"), turn > 0.5 ? "low" : "open");
    assert.equal(edited(b).run(0.01).status("U1"), b.status("U1"));
  }
});

// Keep exercising the former gallery projects even when the public examples change.
for (const [folder, required] of [
  ["../examples/", ["perfboard-555-blinker", "stripboard-555-blinker"]],
  ["./fixtures/simulation/", ["555-metronome-off-board", "greenhouse-controller", "stereo-tda2030a-amplifier", "component-gallery"]],
]) {
  const directory = new URL(folder, import.meta.url);
  const names = readdirSync(directory).filter(name => name.endsWith(".json") && name !== "index.json").map(name => name.slice(0, -5));
  test(`${folder} contains the regression circuits`, () => {
    for (const name of required) assert.ok(names.includes(name), name);
  });
  for (const name of names) {
    test(`${name} runs on every available side`, () => {
      const project = example(name, directory);
      const sources = simulationSources(project);
      assert.ok(sources.length);
      for (const source of sources) {
        const sim = new Simulation(project, source);
        assert.equal(sim.advance(1), true, source);
        assert.equal(sim.effort.troubles, 0, source);
        assert.ok(sim.effort.steps < 20000, `${source}: ${sim.effort.steps} steps`);
        assert.ok(sim.frame().volts.every(Number.isFinite), source);
      }
    });
  }
}
