import assert from "node:assert/strict";
import {test} from "node:test";
import {Bench, circuit, example, near, on, renamed, signal, simulationNetlist, Simulation, simulationSources} from "./simulation-bench.mjs";

// What's simulated, and what feeds it: the circuit as a board, a breadboard or a schematic has it, and
// the supplies nobody draws, found where a person would look for them.

// A netlist's nets as their pins' names, in an order of their own: the same for the same circuit.
const joinsOf = ({nets, parts}) => nets.filter(net => net.pins.length > 1)
  .map(net => net.pins.map(([part, pin]) => `${parts[part].ref}.${parts[part].pins[pin].pin}`).sort().join(" ")).sort();
// A circuit's supplies: what each is called, its volts and, if it's off, that.
const feedsOf = sim => sim.circuit.supplies.map(({name, volts, on: running}) => `${name} ${volts}${running ? "" : " off"}`);
const feeds = (parts, nets, settings) => feedsOf(new Bench(parts, nets, settings).sim);

test("A project's board, breadboard and schematic give the same circuit, and so does the stripboard version of it", () => {
  const project = example("perfboard-555-blinker");
  assert.deepEqual(simulationSources(project), ["board", "breadboard", "schematic"]);
  const [board, breadboard, schematic] = ["board", "breadboard", "schematic"].map(source => simulationNetlist(project, source));
  assert.equal(joinsOf(board).length, 8);
  assert.deepEqual(joinsOf(breadboard), joinsOf(board));
  assert.deepEqual(joinsOf(schematic), joinsOf(board));
  assert.deepEqual(joinsOf(simulationNetlist(example("stripboard-555-blinker"), "board")), joinsOf(board));
  // The same parts of the same kinds and values too.
  const partsOf = ({parts}) => parts.map(({ref, definitionId, name, value}) => [ref, definitionId, name, value]).sort((a, b) => a[0].localeCompare(b[0]));
  assert.deepEqual(partsOf(breadboard), partsOf(board));
  assert.deepEqual(partsOf(schematic), partsOf(board));
  assert.deepEqual(simulationNetlist(example("stripboard-555-blinker"), "schematic").parts, []);
});

test("A part is known for what it is, whatever it's called or wherever it's soldered", () => {
  const {parts} = simulationNetlist(circuit(
    {R1: "resistor 4.7k", R2: "resistor-1206 100", D1: "led green", U1: renamed("regulator-7805", "L7809CV")},
    {A: "R1.1 R2.1", B: "R1.2 R2.2 D1.A U1.1"},
  ), "schematic");
  const of = ref => parts.find(part => part.ref === ref);
  assert.deepEqual([of("R1").definitionId, of("R1").value], ["resistor", "4.7k"]);
  assert.deepEqual([of("R2").definitionId, of("R2").value], ["resistor", "100"]);
  assert.deepEqual([of("U1").definitionId, of("U1").name], ["regulator-7805", "L7809CV"]);
  assert.deepEqual(of("D1").pins.map(({mark}) => mark), ["K", "A"]);
});

test("Batteries feed a circuit, one or several in a row", () => {
  const load = {R1: "resistor 1k"};
  assert.deepEqual(feeds({BT1: "battery-9v", ...load}, {P: "BT1.1 R1.1", N: "BT1.2 R1.2"}), ["BT1 9"]);
  assert.deepEqual(feeds({BT1: "battery-9v 7.2V", ...load}, {P: "BT1.1 R1.1", N: "BT1.2 R1.2"}), ["BT1 7.2"]);
  const row = new Bench({BT1: "battery-9v", BT2: "coin-cell-holder", ...load}, {P: "BT1.1 R1.1", M: "BT1.2 BT2.1", N: "BT2.2 R1.2"}).run(0.01);
  assert.deepEqual(feedsOf(row.sim), ["BT1 9", "BT2 3"]);
  near(row.volts("P") - row.volts("N"), 12, 0.02, "the two in a row");
});

test("A jack and a connector get the voltage that's written, else what suits the parts", () => {
  const regulator = {U1: "regulator-7805", R1: "resistor 1k"};
  const behind = {OUT: "U1.OUT R1.1", GND: "J1.2 U1.GND R1.2"};
  assert.deepEqual(feeds({J1: "dc-barrel-jack 12V", ...regulator}, {IN: "J1.1 U1.IN", ...behind}), ["J1 12"]);
  assert.deepEqual(feeds({J1: "screw-terminal-2", ...regulator}, {"+15V": "J1.1 U1.IN", ...behind}), ["J1 15"]);
  assert.deepEqual(feeds({J1: "usb-c-power-breakout", R1: "resistor 1k"}, {P: "J1.VBUS R1.1", N: "J1.GND R1.2"}), ["J1 5"]);
  assert.deepEqual(feeds({J1: "screw-terminal-2", U1: "74hc00", R1: "resistor 1k"}, {VCC: "J1.1 U1.VCC R1.1", GND: "J1.2 U1.GND R1.2"}), ["J1 5"]);
});

test("A connector behind the regulator leads out: it's no second supply", () => {
  const sim = new Bench({J1: "dc-barrel-jack 9V", U1: "regulator-7805", J2: "screw-terminal-2", R1: "resistor 1k"},
    {IN: "J1.1 U1.IN", "+5V": "U1.OUT J2.1 R1.1", GND: "J1.2 U1.GND J2.2 R1.2"}).run(0.01);
  assert.deepEqual(feedsOf(sim.sim), ["J1 9"]);
  near(sim.volts("+5V"), 5, 0.02);
});

test("A terminal nothing is said about has its + where the other parts need it, whichever of its pins that is", () => {
  const [diode, button, coil] = ["diode 1N4007", "push-button", "relay-dpdt 5V"];
  const circuits = [
    // A diode across a coil has its band to the +: the other way round it would short the supply.
    [{M1: "dc-motor-130", D1: diode}, {P: "M1.1 D1.K", M: "M1.2 D1.A"}],
    [{SW1: button, K1: coil, D1: diode}, {P: "SW1.1", C: "SW1.3 K1.1 D1.K", M: "K1.8 D1.A"}],
    [{SW1: button, R1: "resistor 1k", Q1: "transistor 2N3904", K1: coil, D1: diode}, {P: "SW1.1 K1.1 D1.K", S: "SW1.3 R1.1", B: "R1.2 Q1.B", C: "Q1.C K1.8 D1.A", M: "Q1.E"}],
    // Transistors of the other kind, LEDs that share a pin, and what it works on a terminal of its own.
    [{SW1: button, R1: "resistor 10k", Q1: "mosfet IRF9540N", M1: "dc-motor-130"}, {P: "Q1.S R1.1", G: "Q1.G R1.2 SW1.1", D: "Q1.D M1.1", M: "M1.2 SW1.3"}],
    [{R1: "resistor 220", R2: "resistor 220", D1: "rgb-led-anode"}, {P: "D1.A", R: "R1.1 D1.R", G: "R2.1 D1.G", M: "R1.2 R2.2"}],
    [{J2: "screw-terminal-2", SW1: button, R1: "resistor 1k", Q1: "transistor 2N2222"}, {P: "SW1.1 J2.1", S: "SW1.3 R1.1", B: "R1.2 Q1.B", C: "Q1.C J2.2", M: "Q1.E"}],
  ];
  for (const [parts, nets] of circuits) {
    for (const [plus, minus] of [[1, 2], [2, 1]]) {
      const {circuit: {supplies: [supply]}} = new Bench({...parts, J1: "screw-terminal-2"}, {...nets, P: `J1.${plus} ${nets.P}`, M: `J1.${minus} ${nets.M}`}).sim;
      assert.deepEqual([supply.name, supply.plus.pin, supply.minus.pin], ["J1", plus, minus], `${Object.values(parts).join(", ")}: ${supply.why}`);
    }
  }
  // With its 0 V named, that says it.
  const named = new Bench({J1: "screw-terminal-2", M1: "dc-motor-130"}, {GND: "J1.1 M1.1", P: "J1.2 M1.2"}).sim.circuit.supplies[0];
  assert.equal(named.plus.pin, 2);
});

test("A connector feeds the rail a chip's reset is tied to, and a regulator that's in backwards", () => {
  const timer = {J1: "screw-terminal-2", U1: "ne555", RA: "resistor 10k", RB: "resistor 47k", C1: "ceramic-capacitor 1uF"};
  assert.deepEqual(feeds(timer, {"+9V": "J1.1 U1.VCC U1.RESET RA.1", D: "RA.2 U1.DISCH RB.1", T: "RB.2 U1.THRESH U1.TRIG C1.1", GND: "J1.2 U1.GND C1.2"}), ["J1 9"]);
  const b = new Bench({J1: "screw-terminal-2", U1: "regulator-7805", R1: "resistor 1k"}, {"+9V": "J1.1 U1.OUT", O: "U1.IN R1.1", GND: "J1.2 U1.GND R1.2"}).run(1);
  assert.deepEqual(feedsOf(b.sim), ["J1 9"]);
  assert.deepEqual(b.kinds(), ["error backwards"]);
});

test("A note by a hole says where a board's supply comes in, and a named rail is one with nothing on it", () => {
  const [supply] = new Simulation(example("perfboard-555-blinker"), "board").circuit.supplies;
  assert.deepEqual([supply.name, supply.volts, supply.assumed], ["J1", 9, false]);
  assert.match(supply.why, /\+9V/);
  assert.deepEqual(feeds({R1: "resistor 1k", R2: "resistor 1k"}, {"+12V": "R1.1", MID: "R1.2 R2.1", GND: "R2.2"}), ["+12V 12"]);
});

test("A dev board runs from its USB cable, unless the circuit feeds it", () => {
  const nano = "arduino-nano";
  assert.deepEqual(feeds({U1: nano, R1: "resistor 1k"}, {A: "U1.5V R1.1", GND: "U1.GND R1.2"}), ["U1's USB 5"]);
  assert.deepEqual(feeds({BT1: "battery-9v", U1: nano}, {VIN: "BT1.1 U1.VIN", GND: "BT1.2 U1.GND"}).sort(), ["BT1 9", "U1's USB 5 off"]);
});

test("A connector with + and − rails on it is a split supply, and voltages are from the 0 V between them", () => {
  const parts = {J1: "screw-terminal-3", R1: "resistor 1k", R2: "resistor 1k"};
  const b = new Bench(parts, {"+12V": "J1.1 R1.1", GND: "J1.2 R1.2 R2.1", "-12V": "J1.3 R2.2"}).run(0.01);
  assert.equal(b.sim.circuit.supplies.length, 2);
  near(b.volts("+12V"), 12);
  near(b.volts("-12V"), -12);
  assert.equal(b.volts("GND"), 0);
});

test("Supplies can be put in, set and turned off by hand, and a signal generator is one more", () => {
  const b = on(6, {R1: "resistor 1k", R2: "resistor 1k"}, {P: "J1.1 R1.1", M: "R1.2 R2.1", GND: "J1.2 R2.2"}).run(0.01);
  near(b.volts("M"), 3, 0.01);
  b.sim.setSupply(0, {volts: 10});
  near(b.run(0.01).volts("M"), 5, 0.01);
  b.sim.setSupply(0, {on: false});
  near(b.run(0.01).volts("M") + 1, 1, 0.01);
  const fed = on(6, {R1: "resistor 10k"}, {P: "J1.1", IN: "R1.1", GND: "J1.2 R1.2"}, {added: [signal("R1.1", "J1.2", "sine", 50, 2, 1)]}).run(0.1);
  fed.sim.frame();
  const frame = fed.run(0.1).sim.frame(), net = fed.net("IN");
  near(frame.hertz[net], 50, 0.01);
  near(frame.high[net], 3, 0.02);
  near(frame.low[net], -1, 0.03);
  near(frame.volts[net], 1, 0.02);
});
