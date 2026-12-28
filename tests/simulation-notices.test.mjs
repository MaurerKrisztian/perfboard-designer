import assert from "node:assert/strict";
import {test} from "node:test";
import {Bench, circuit, example, explain, load, near, on, renamed, Simulation} from "./simulation-bench.mjs";

const {SimulationHost} = await load("simulation-player/host");

// What a running circuit says for itself: the mistakes beginners make, each told as what it is, and
// nothing at all of a circuit that's right.

test("A circuit that's right says nothing", () => {
  const b = on(9, {R1: "resistor 470", D1: "led red", C1: "electrolytic-capacitor 100uF 16V"}, {P: "J1.1 R1.1 C1.2", A: "R1.2 D1.A", GND: "J1.2 D1.K C1.1"}).run(1);
  assert.deepEqual(b.notices(), []);
  const blinker = new Simulation(example("perfboard-555-blinker"), "board");
  blinker.advance(2);
  assert.deepEqual(explain(blinker.circuit, blinker.frame()), []);
});

test("A short is told as one, with what the supply gives", () => {
  const b = on(9, {SW1: "push-button", R1: "resistor 1k"}, {P: "J1.1 SW1.1 R1.1", GND: "J1.2 SW1.3 R1.2"}).run(0.5);
  assert.deepEqual(b.kinds(), []);
  const [first] = b.set("SW1", "press", 1).run(1).notices();
  assert.deepEqual([first.level, first.kind, first.supply], ["error", "short", 0]);
  b.set("SW1", "press", 0).run(5);
  assert.deepEqual(b.kinds(), []);
});

test("An LED with no resistor, or too small a one, is told which it needs", () => {
  const bare = on(5, {D1: "led red"}, {P: "J1.1 D1.A", GND: "J1.2 D1.K"}).run(1);
  const [none] = bare.notices().filter(({part}) => part === bare.part("D1"));
  assert.deepEqual([none.level, none.kind], ["error", "overload"]);
  assert.match(none.advice, /resistor of \d+ Ω/);
  const small = on(9, {R1: "resistor 100", D1: "led red"}, {P: "J1.1 R1.1", A: "R1.2 D1.A", GND: "J1.2 D1.K"}).run(1);
  const [less] = small.notices().filter(({part}) => part === small.part("D1"));
  assert.match(less.advice, /^Make R1 \d+ Ω/);
});

test("What's in backwards is told so: a capacitor, a regulator, a buzzer", () => {
  const backwards = b => b.notices().filter(({kind}) => kind === "backwards").map(({part}) => b.sim.circuit.parts[part].ref);
  const nets = {P: "J1.1 R1.1", N: "R1.2 C1.1", GND: "J1.2 C1.2"};
  assert.deepEqual(backwards(on(9, {R1: "resistor 1k", C1: "electrolytic-capacitor 100uF 16V"}, nets).run(1)), ["C1"]);
  assert.deepEqual(backwards(on(9, {R1: "resistor 1k", C1: "ceramic-capacitor 100nF"}, nets).run(1)), []);
  assert.deepEqual(backwards(on(9, {U1: "regulator-7805", R1: "resistor 100"}, {P: "J1.1 U1.OUT", O: "U1.IN R1.1", GND: "J1.2 U1.GND R1.2"}).run(1)), ["U1"]);
  assert.deepEqual(backwards(on(5, {BZ1: "buzzer 5V"}, {P: "J1.1 BZ1.2", GND: "J1.2 BZ1.1"}).run(1)), ["BZ1"]);
});

test("A chip with no supply, no ground or too little is told apart", () => {
  const nets = {T: "U1.TRIG U1.THRESH R1.1", OUT: "U1.OUT R2.1"};
  const parts = {U1: "ne555", R1: "resistor 10k", R2: "resistor 10k"};
  const said = b => b.notices().filter(({part}) => part === b.part("U1")).map(({level, kind}) => `${level} ${kind}`);
  assert.deepEqual(said(on(9, parts, {P: "J1.1 R1.2", GND: "J1.2 U1.GND R2.2", ...nets}).run(0.1)), ["error unpowered"]);
  assert.deepEqual(said(on(9, parts, {P: "J1.1 U1.VCC U1.RESET R1.2", GND: "J1.2 R2.2", ...nets}).run(0.1)), ["error ground-apart"]);
  assert.deepEqual(said(on(3, parts, {P: "J1.1 U1.VCC U1.RESET R1.2", GND: "J1.2 U1.GND R2.2", ...nets}).run(0.1)), ["error low-supply"]);
  assert.deepEqual(said(on(5, parts, {P: "J1.1 U1.VCC U1.RESET R1.2", GND: "J1.2 U1.GND R2.2", ...nets}).run(0.1)), []);
  const none = new Bench({R1: "resistor 1k", D1: "led red"}, {A: "R1.1 D1.A", B: "R1.2 D1.K"}).run(0.1);
  assert.deepEqual(none.kinds(), ["error no-supply"]);
});

test("Inputs joined to nothing are listed once for each chip", () => {
  const b = on(5, {U1: "74hc00", R1: "resistor 1k"}, {P: "J1.1 U1.VCC U1.1", OUT: "U1.3 R1.1", GND: "J1.2 U1.GND U1.2 R1.2"}).run(0.1);
  const [open, ...others] = b.notices();
  assert.deepEqual([open.level, open.kind, others.length], ["note", "floating", 0]);
  for (const pin of [4, 5, 9, 10, 12, 13]) assert.match(open.text, new RegExp(`\\(${pin}\\)`));
  assert.doesNotMatch(open.text, /\((1|2|3|6|7|14)\)/);
});

test("Too much heat, voltage or current is told with how much it is", () => {
  const strain = (b, ref) => {
    const {notices, circuit} = {notices: b.notices(), circuit: b.sim.circuit};
    return notices.find(({part}) => part !== undefined && circuit.parts[part].ref === ref);
  };
  // 12 V across 100 ohm is 1.44 W, and a resistor takes a quarter unless its value says more.
  const nets = {P: "J1.1 R1.1", GND: "J1.2 R1.2"};
  assert.match(strain(on(12, {R1: "resistor 100"}, nets).run(3), "R1").text, /1\.4 W/);
  assert.equal(strain(on(12, {R1: "resistor 100 2W"}, nets).run(3), "R1"), undefined);
  assert.match(strain(on(24, {R1: "resistor 1k", C1: "electrolytic-capacitor 100uF 16V"}, {P: "J1.1 R1.1", N: "R1.2 C1.2", GND: "J1.2 C1.1"}).run(2), "C1").text, /24 V/);
  assert.match(strain(on(24, {U1: "ne555", R1: "resistor 10k"}, {P: "J1.1 U1.VCC U1.RESET R1.1", T: "R1.2 U1.TRIG U1.THRESH", GND: "J1.2 U1.GND"}).run(1), "U1").text, /24 V/);
  // A regulator into 1 ohm gives all it can, and is told to be too hot within two seconds.
  const {level, text} = strain(on(9, {U1: "regulator-7805", R1: "resistor 1 50W"}, {P: "J1.1 U1.IN", O: "U1.OUT R1.1", GND: "J1.2 U1.GND R1.2"}).run(2), "U1");
  assert.match(`${level}: ${text}`, /^error: U1 gets too hot/);
});

test("A blown fuse is told as one, for as long as it is", () => {
  const b = on(9, {F1: "fuse-holder 500mA", SW1: "push-button"}, {P: "J1.1 F1.1", F: "F1.2 SW1.1", GND: "J1.2 SW1.3"}).set("SW1", "press", 1).run(0.5);
  b.set("SW1", "press", 0).run(5);
  assert.match(b.notices().map(({level, text}) => `${level}: ${text}`).join(), /^error: F1 has blown: .* A went through it, and it's made for 500 mA\.$/);
  assert.deepEqual(b.set("F1", "replace", 1).run(1).notices(), []);
});

test("What's over in a moment is told all the same: a coil's kick, by a transistor that has too much to carry besides", () => {
  const parts = {J1: "screw-terminal-2", SW1: "push-button", R1: "resistor 1k", R2: "resistor 10k", M1: "dc-motor-130", Q1: "transistor BC547"};
  const project = circuit(parts, {"+5V": "J1.1 SW1.1 M1.1", S: "SW1.3 R1.1", B: "R1.2 Q1.B R2.1", C: "Q1.C M1.2", GND: "J1.2 Q1.E R2.2"});
  // It says what there is to say a few times a second, and the kick may come at any time between: a clock of the test's own.
  for (const frames of [30, 33, 37, 41]) {
    let ms = 0;
    const host = new SimulationHost(() => ms);
    const {circuit: {parts: built}} = host.handle({type: "build", build: 1, project, source: "schematic", settings: {}, fresh: true});
    const press = value => host.handle({type: "control", part: built.find(({ref}) => ref === "SW1").id, control: "press", value});
    const run = count => Array.from({length: count}, () => {
      ms += 1000 / 60;
      return host.handle({type: "advance", seconds: 1 / 60, within: Infinity}).told?.notices ?? [];
    }).flat();
    press(1);
    const before = run(frames);
    press(0);
    const after = run(30);
    assert.ok(!before.some(({advice}) => /diode/.test(advice)), "told before it was let go");
    assert.ok(after.some(({advice}) => /put a diode/.test(advice)), `not told after ${frames} frames`);
  }
});

test("What's taken for granted is said, and what's known isn't", () => {
  const said = parts => on(5, {R1: "resistor 1k", R2: "resistor 10k", ...parts}, {P: "J1.1 R1.1 R2.1", B: "R2.2 Q1.B", C: "R1.2 Q1.C", GND: "J1.2 Q1.E"}).run(0.1).notices().map(({kind, level}) => `${level} ${kind}`);
  assert.deepEqual(said({Q1: "transistor"}), ["note assumed"]);
  assert.deepEqual(said({Q1: "transistor 2N3904"}), []);
  // On a board a BC547's legs are in the other order than the ones drawn there: it goes in turned round.
  const placed = value => {
    const part = {instanceId: "q1", ref: "Q1", definitionId: "transistor", value, at: [3, 3], rotation: 0};
    const sim = new Simulation({
      version: 15, board: {type: "perfboard", cols: 9, rows: 9}, pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [part], customIcs: [],
    }, "board");
    return explain(sim.circuit, sim.frame()).filter(({part: about}) => about === 0).map(({text}) => text);
  };
  assert.deepEqual(placed("2N3904"), []);
  assert.match(placed("BC547").join(), /turned round/);
  const unnamed = on(9, {U1: renamed("regulator-7805", "L7809CV"), R1: "resistor 1k"}, {P: "J1.1 U1.IN", OUT: "U1.OUT R1.1", GND: "J1.2 U1.GND R1.2"});
  unnamed.sim.setSupply(0, {volts: 12});
  near(unnamed.run(0.1).volts("OUT"), 9, 0.01);
  assert.deepEqual(unnamed.notices(), []);
});
