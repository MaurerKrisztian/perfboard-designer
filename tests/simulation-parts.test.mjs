import assert from "node:assert/strict";
import {test} from "node:test";
import {Bench, between, near, on, renamed, signal, split} from "./simulation-bench.mjs";

// Each family of parts in a circuit someone would build with it, against its data sheet or the usual
// sum. Where a real one has a range, so has the test.

// Half of how far a net goes from its lowest to its highest over that long, and where its middle is.
function swing(b, name, seconds) {
  b.sim.frame();
  const frame = b.run(seconds).sim.frame(), net = b.net(name);
  return {volts: (frame.high[net] - frame.low[net]) / 2, middle: (frame.high[net] + frame.low[net]) / 2, low: frame.low[net], high: frame.high[net]};
}

// Runs it and gives the highest a net got to on the way.
function peak(b, name, seconds) {
  const recorder = b.sim.record({net: b.net(name)});
  b.run(seconds);
  return Math.max(...recorder.take().values);
}

// --- Passive parts and sensors ---

test("A potentiometer divides by how far it's turned, by its taper", () => {
  const at = (value, turn) => on(10, {RV1: `potentiometer ${value}`}, {P: "J1.1 RV1.3", W: "RV1.2", GND: "J1.2 RV1.1"}, {controls: {"id-RV1": {turn}}}).run(0.01).volts("W");
  near(at("10k", 0.5), 5, 0.001);
  near(at("10k", 0.25), 2.5, 0.002);
  between(at("10k", 0), 0, 0.01);
  near(at("10k", 1), 10, 0.001);
  // An audio one gives a tenth or so in the middle, as "A" on it says.
  between(at("A10k", 0.5), 0.8, 2);
});

test("A light sensor and a thermistor go by what's set on them", () => {
  const ohms = (part, control, value) => {
    const b = on(5, {R1: "resistor 10k", R2: part}, {P: "J1.1 R1.1", M: "R1.2 R2.1", GND: "J1.2 R2.2"}, {controls: {"id-R2": {[control]: value}}}).run(0.01);
    return 10e3 * b.volts("M") / (5 - b.volts("M"));
  };
  near(ohms("thermistor 10k", "temperature", 25), 10e3, 0.01);
  near(ohms("thermistor 10k", "temperature", 0), 32.6e3, 0.05);
  near(ohms("thermistor 10k", "temperature", 100), 680, 0.05);
  const [dark, room, bright] = [0.1, 200, 10000].map(lux => ohms("ldr", "light", lux));
  assert.ok(dark > 50 * room && room > 5 * bright, `${dark}, ${room}, ${bright}`);
});

test("A fuse blows when it's shorted behind, not before, and a new one mends it", () => {
  const b = on(12, {F1: "fuse-holder 1A", R1: "resistor 15 20W", SW1: "push-button"}, {P: "J1.1 F1.1", F: "F1.2 R1.1 SW1.1", GND: "J1.2 R1.2 SW1.3"}).run(3);
  assert.equal(b.status("F1"), "whole");
  b.press("SW1", 1).run(0.1);
  assert.match(b.status("F1"), /blown/);
  between(Math.abs(b.volts("F")), 0, 0.01);
  b.set("F1", "replace", 1).run(0.1);
  assert.equal(b.status("F1"), "whole");
  near(b.volts("F"), 12, 0.02);
});

// --- Diodes and lights ---

test("LEDs, a Zener and a Schottky have the voltage across them their kind has", () => {
  const across = (part, volts = 9) => on(volts, {R1: "resistor 470", D1: part}, {P: "J1.1 R1.1", A: "R1.2 D1.A", GND: "J1.2 D1.K"}).run(0.01).volts("A");
  between(across("led red"), 1.7, 2.1);
  between(across("led blue"), 2.8, 3.4);
  between(across("diode 1N4148"), 0.65, 0.85);
  between(across("schottky-diode 1N5819"), 0.15, 0.4);
  const zener = on(12, {R1: "resistor 470", D1: "zener-diode 5.1V"}, {P: "J1.1 R1.1", K: "R1.2 D1.K", GND: "J1.2 D1.A"}).run(0.01);
  near(zener.volts("K"), 5.1, 0.03);
});

test("A bridge and a capacitor make a mains transformer's sine into a steady voltage", () => {
  const b = new Bench({J1: "screw-terminal-2", D1: "bridge-rectifier", C1: "electrolytic-capacitor 1000uF", R1: "resistor 1k"},
    {A: "J1.1 D1.3", B: "J1.2 D1.4", P: "D1.1 C1.2 R1.1", N: "D1.2 C1.1 R1.2"}, {added: [signal("J1.1", "J1.2", "sine", 50, 12)]}).run(1);
  const recorder = b.sim.record({net: b.net("P"), from: b.net("N")});
  b.run(0.1);
  const {values} = recorder.take(), [low, high] = [Math.min(...values), Math.max(...values)];
  // 12 V, less two diodes and what the generator's own 50 ohm take.
  between(high, 8.5, 10.6, "its output");
  // It gives a capacitor's worth of the load's current between two tops, a hundred a second.
  between(high - low, 0.03, high / 1000 / 100 / 1e-3, "how much it goes up and down");
});

test("A display lights the segments that get current, whichever way round it's made", () => {
  // The "1" of a digit, each of its segments through a resistor.
  const lit = (display, nets) => {
    const b = on(5, {DS1: display, R1: "resistor 330", R2: "resistor 330"}, {B: "DS1.B R1.1", C: "DS1.C R2.1", ...nets}).run(0.1);
    const {lights} = b.sim.frame();
    return b.sim.circuit.lights.filter((_, i) => lights[i] > 0.3).map(({id}) => id).join("").toUpperCase();
  };
  assert.equal(lit("seven-segment-cc", {P: "J1.1 R1.2 R2.2", GND: "J1.2 DS1.CC"}), "BC");
  assert.equal(lit("seven-segment-ca", {P: "J1.1 DS1.CA", GND: "J1.2 R1.2 R2.2"}), "BC");
});

// --- Switches ---

test("Switches join the pins their position says, and a button only while it's pressed", () => {
  const b = on(5, {SW1: "slide-switch", SW2: "push-button", R1: "resistor 1k", R2: "resistor 1k", R3: "resistor 1k"},
    {P: "J1.1 SW1.2 SW2.1", ONE: "SW1.1 R1.1", THREE: "SW1.3 R2.1", B: "SW2.3 R3.1", GND: "J1.2 R1.2 R2.2 R3.2"}).run(0.01);
  const highs = () => ["ONE", "THREE", "B"].filter(name => b.volts(name) > 4.9).join();
  assert.equal(highs(), "ONE");
  b.set("SW1", "position", 1).run(0.01);
  assert.equal(highs(), "THREE");
  b.set("SW2", "press", 1).run(0.01);
  assert.equal(highs(), "THREE,B");
  b.set("SW2", "press", 0).run(0.01);
  assert.equal(highs(), "THREE");
});

test("A rotary encoder turned a click closes A before B, and B before A the other way", () => {
  const turned = clicks => {
    const b = on(5, {R1: "resistor 10k", R2: "resistor 10k", SW1: "rotary-encoder"}, {P: "J1.1 R1.1 R2.1", A: "R1.2 SW1.A", B: "R2.2 SW1.B", GND: "J1.2 SW1.C"}).run(0.01).set("SW1", "turn", clicks);
    const seen = [];
    for (let i = 0; i < 40; i++) {
      const now = ["A", "B"].map(name => b.run(0.0005).volts(name) > 2.5 ? 1 : 0).join("");
      if (now !== seen[seen.length - 1]) seen.push(now);
    }
    return seen.join(" ");
  };
  assert.equal(turned(1), "01 00 10 11");
  assert.equal(turned(-1), "10 00 01 11");
});

// --- Transistors ---

test("An NPN and a PNP switch a load fully, and an amplifier's gain is its collector's resistor over its emitter's", () => {
  const low = on(9, {Q1: "transistor 2N3904", R1: "resistor 1k", R2: "resistor 10k"}, {P: "J1.1 R1.1 R2.1", B: "R2.2 Q1.B", C: "R1.2 Q1.C", GND: "J1.2 Q1.E"}).run(0.01);
  between(low.volts("B"), 0.65, 0.8, "its base");
  between(low.volts("C"), 0.01, 0.2, "its collector");
  assert.equal(low.status("Q1"), "fully on");
  const high = new Bench({J1: "screw-terminal-2", Q1: "transistor 2N3906", R1: "resistor 1k", R2: "resistor 10k"}, {P: "J1.1 Q1.E", B: "R2.1 Q1.B", C: "R1.1 Q1.C", GND: "J1.2 R1.2 R2.2"},
    {added: [{plus: ["id-J1", 1], minus: ["id-J1", 2], volts: 9}]}).run(0.01);
  between(high.volts("C"), 8.8, 8.99, "its collector");
  const amplifier = on(12, {Q1: "transistor BC547", R1: "resistor 47k", R2: "resistor 10k", R3: "resistor 4.7k", R4: "resistor 1k", C1: "ceramic-capacitor 1uF"},
    {P: "J1.1 R1.1 R3.1", S: "C1.1", B: "C1.2 R1.2 R2.1 Q1.B", C: "R3.2 Q1.C", E: "Q1.E R4.1", GND: "J1.2 R2.2 R4.2"}, {added: [signal("C1.1", "J1.2", "sine", 1000, 0.05)]}).run(0.3);
  // The transistor itself has 26 mV over its current beside the 1 k: some 22 ohm.
  near(swing(amplifier, "C", 0.01).volts / 0.05, 4.7 / 1.022, 0.01, "its gain");
});

test("A logic-level MOSFET is fully on from 5 V where an ordinary one isn't, and a JFET conducts with nothing on its gate", () => {
  const across = (value, gate) => {
    const b = on(12, {Q1: `mosfet ${value}`, R1: "resistor 12 20W", J2: "screw-terminal-2"}, {P: "J1.1 R1.1", D: "R1.2 Q1.D", G: "J2.1 Q1.G", GND: "J1.2 Q1.S J2.2"},
      {added: [{plus: ["id-J2", 1], minus: ["id-J2", 2], volts: gate}]}).run(0.1);
    return b.volts("D");
  };
  near(across("IRLZ44N", 5), 0.025, 0.1, "an IRLZ44N at 1 A from 5 V");
  near(across("IRF540N", 12), 0.035, 0.15, "an IRF540N at 1 A from 12 V");
  between(across("IRF540N", 2.5), 11, 12, "an IRF540N from 2.5 V");
  // A TO-92's legs are called as an NPN's are: for a JFET, its source, gate and drain in the same places.
  const jfet = on(12, {Q1: "transistor 2N5457", R1: "resistor 1k", R2: "resistor 1M"}, {P: "J1.1 R1.1", D: "R1.2 Q1.C", G: "Q1.B R2.1", GND: "J1.2 Q1.E R2.2"}).run(0.1);
  between((12 - jfet.volts("D")) / 1000, 2e-3, 5e-3, "a 2N5457 with its gate at 0 V, in A");
});

// --- Relays, motors, sound ---

test("A relay pulls in and lets go, and a diode across its coil keeps the kick off the transistor", () => {
  const driven = (parts, nets) => {
    const b = on(5, {SW1: "push-button", R1: "resistor 1k", Q1: "transistor 2N3904", K1: "relay-dpdt 5V", R2: "resistor 10k", R3: "resistor 1k", ...parts},
      {P: "J1.1 SW1.1 K1.1 K1.2", S: "SW1.3 R1.1", B: "R1.2 Q1.B R2.1", C: `Q1.C K1.8${nets.C ?? ""}`, NO: "K1.4 R3.1", GND: "J1.2 Q1.E R2.2 R3.2", ...nets.more}).run(0.02);
    between(Math.abs(b.volts("NO")), 0, 0.01);
    b.set("SW1", "press", 1).run(0.05);
    near(b.volts("NO"), 5, 0.02, "its closed contact");
    const kick = peak(b.set("SW1", "press", 0), "C", 0.05);
    between(Math.abs(b.volts("NO")), 0, 0.01);
    return [kick, b.notices()];
  };
  const [kick, said] = driven({}, {});
  between(kick, 40, 70, "the kick without a diode");
  assert.deepEqual(said.map(({kind}) => kind), ["overload"]);
  assert.match(said[0].advice, /put a diode .* across that/);
  // A diode's band goes to the +.
  const b = on(5, {SW1: "push-button", K1: "relay-dpdt 5V", D1: "diode 1N4007", R1: "resistor 1k", Q1: "transistor 2N3904", R2: "resistor 10k"},
    {P: "J1.1 SW1.1 K1.1 D1.K", S: "SW1.3 R1.1", B: "R1.2 Q1.B R2.1", C: "Q1.C K1.8 D1.A", GND: "J1.2 Q1.E R2.2"}).set("SW1", "press", 1).run(0.05);
  between(peak(b.set("SW1", "press", 0), "C", 0.05), 5.4, 6.2, "the kick with one");
  assert.deepEqual(b.notices(), []);
});

test("A motor runs up, takes more current the harder it's held, and a servo goes where its pulses say", () => {
  const b = on(3, {M1: "dc-motor-130"}, {P: "J1.1 M1.1", GND: "J1.2 M1.2"}).run(1.5);
  const spin = () => b.sim.frame().actions[0];
  const amps = () => b.run(0.1).amps("M1", 1);
  between(spin(), 100, 250, "its turns a second");
  between(amps(), 0.05, 0.2);
  b.set("M1", "load", 1).run(1);
  between(amps(), 1, 1.6);
  assert.equal(b.status("M1"), "still");
  for (const [pulse, angle] of [[1e-3, 45], [1.5e-3, 90], [2e-3, 135]]) {
    const servo = on(5, {M1: "servo-sg90", SW1: "tactile-2pin-6mm", R1: "resistor 10k"}, {P: "J1.1 M1.VCC SW1.1", S: "SW1.2 M1.PWM R1.1", GND: "J1.2 M1.GND R1.2"});
    for (let i = 0; i < 25; i++) servo.set("SW1", "press", 1).run(pulse).set("SW1", "press", 0).run(0.02 - pulse);
    near(servo.sim.frame().actions[0], angle, 0.03, `${pulse * 1000} ms pulses`);
  }
});

test("An active buzzer has a pitch of its own; a passive one and a speaker have the signal's", () => {
  const sound = (part, nets, settings) => {
    const b = on(5, part, nets, settings).run(0.05);
    b.sim.frame();
    b.run(0.3).sim.frame();
    const {actions, pitches} = b.run(0.05).sim.frame();
    return [actions[0], pitches[0]];
  };
  const [loud, pitch] = sound({BZ1: "buzzer 5V"}, {P: "J1.1 BZ1.1", GND: "J1.2 BZ1.2"});
  between(loud, 0.8, 1);
  between(pitch, 2000, 3000);
  const square = {added: [signal("R1.1", "J1.2", "square", 440, 2.5, 2.5)]};
  const [passive, note] = sound({R1: "resistor 100", BZ1: "buzzer passive"}, {P: "J1.1", S: "R1.1", N: "R1.2 BZ1.1", GND: "J1.2 BZ1.2"}, square);
  between(passive, 0.05, 1);
  near(note, 440, 0.01);
  // From its first moments: it isn't heard sliding down to it.
  const starting = on(5, {R1: "resistor 100", BZ1: "buzzer passive"}, {P: "J1.1", S: "R1.1", N: "R1.2 BZ1.1", GND: "J1.2 BZ1.2"}, square);
  const heard = Array.from({length: 5}, () => starting.run(1 / 60).sim.frame().pitches[0]).filter(Boolean);
  assert.ok(heard.length > 2 && heard.every(pitch => Math.abs(pitch - 440) < 5), heard.join(", "));
  const [silent] = sound({BZ1: "buzzer passive"}, {P: "J1.1 BZ1.1", GND: "J1.2 BZ1.2"});
  between(silent, 0, 0.02);
});

// --- Regulators ---

const regulated = (regulator, volts, load) => on(volts, {U1: regulator, C1: "ceramic-capacitor 330nF", C2: "ceramic-capacitor 100nF", R1: `resistor ${load} 50W`},
  {IN: "J1.1 U1.IN C1.1", OUT: "U1.OUT C2.1 R1.1", GND: "J1.2 U1.GND C1.2 C2.2 R1.2"}).run(0.5);

test("A linear regulator holds its voltage till it hasn't enough above it, or gives all it can", () => {
  for (const [regulator, volts, out] of [["regulator-7805", 9, 5], ["regulator-7812", 15, 12], ["regulator-ld1117 3.3V", 5, 3.3], [renamed("regulator-7805", "L7809CV"), 12, 9]]) {
    const b = regulated(regulator, volts, "100");
    near(b.volts("OUT"), out, 0.005, JSON.stringify(regulator));
    assert.equal(b.status("U1"), "regulating");
  }
  const low = regulated("regulator-7805", 6, "50");
  between(low.volts("OUT"), 3.8, 4.3, "from 6 V");
  assert.equal(low.status("U1"), "its input is too low");
  const shorted = regulated("regulator-7805", 9, "0.1");
  between(-shorted.amps("U1", 3), 1, 2, "shorted, in A");
  assert.equal(shorted.status("U1"), "giving all it can");
});

test("An LM317's two resistors set its voltage, and a 7905 gives a negative one", () => {
  const b = on(12, {U1: "regulator-lm317", R1: "resistor 240", R2: "resistor 720", R3: "resistor 100 1W"}, {IN: "J1.1 U1.IN", OUT: "U1.OUT R1.1 R3.1", ADJ: "U1.ADJ R1.2 R2.1", GND: "J1.2 R2.2 R3.2"}).run(0.5);
  near(b.volts("OUT"), 1.25 * (1 + 720 / 240) + 50e-6 * 720, 0.01);
  const both = split(9, {U1: "regulator-7805", U2: "regulator-7905", R1: "resistor 100", R2: "resistor 100"},
    {P: "J1.1 U1.IN", GND: "J1.2 U1.GND U2.GND R1.2 R2.1", M: "J1.3 U2.IN", PLUS: "U1.OUT R1.1", MINUS: "U2.OUT R2.2"}).run(0.5);
  near(both.volts("PLUS") - both.volts("GND"), 5, 0.01);
  near(both.volts("MINUS") - both.volts("GND"), -5, 0.01);
});

test("A buck and a boost module give what their trimmer is set to, for the power they take", () => {
  for (const [id, volts, wanted, load] of [
    ["lm2596-module", 12, 5, 10], ["mini360-module", 12, 3.3, 10], ["xl4015-module", 24, 12, 4], ["mt3608-module", 5, 12, 100], ["xl6009-module", 12, 24, 48],
  ]) {
    const b = on(volts, {U1: id, R1: `resistor ${load} 10W`}, {P: "J1.1 U1.IN+", OUT: "U1.OUT+ R1.1", GND: "J1.2 U1.IN- U1.OUT- R1.2"}, {controls: {"id-U1": {volts: wanted}}}).run(1);
    near(b.volts("OUT"), wanted, 0.01, id);
    b.sim.frame();
    const given = wanted ** 2 / load / (b.run(0.1).amps("U1", 1) * volts);
    between(given, 0.8, 0.96, `the share of its power ${id} gives on`);
  }
});

// A regulator with one GND and a voltage of its own, loaded, and what it makes of its input.
function converted(id, volts, load, {plus = "VIN", out = "VOUT", settings = {}, nets = {}, parts = {}} = {}) {
  return on(volts, {U1: id, R1: `resistor ${load} 30W`, ...parts}, {P: `J1.1 U1.${plus}`, OUT: `U1.${out} R1.1`, GND: "J1.2 U1.GND R1.2", ...nets}, {controls: {"id-U1": settings}}).run(1);
}

test("A switching regulator holds its own voltage, whichever way it has to go", () => {
  for (const [id, volts, wanted, load] of [
    ["r-78e3v3", 12, 3.3, 10], ["r-78e5v0", 12, 5, 12], ["r-78e12", 24, 12, 30], ["pololu-d24v22f5", 24, 5, 3],
    ["pololu-u3v16f5", 3.3, 5, 10], ["pololu-s7v8f5", 9, 5, 6], ["pololu-s7v8f5", 5, 5, 8], ["pololu-s7v8f5", 3, 5, 12],
  ]) {
    const b = converted(id, volts, load), what = `${id} from ${volts} V`;
    near(b.volts("OUT"), wanted, 0.015, what);
    assert.deepEqual(b.kinds().filter(kind => kind.startsWith("error") || kind.startsWith("warning")), [], what);
  }
  // A 7805 in its place gets as hot as what's left over: this one takes less from its supply than it gives.
  const cool = converted("r-78e5v0", 24, 10);
  between(Math.abs(cool.amps("U1", 1)), 0.1, 0.13, "taken for 0.5 A out");
  const trimmed = converted("mp2315-module", 12, 5, {plus: "IN+", out: "VO+", settings: {volts: 3.3}});
  near(trimmed.volts("OUT"), 3.3, 0.015);
});

test("A buck converter can't step up, and a boost one lets a higher input through", () => {
  const low = converted("pololu-d24v22f5", 4.5, 10);
  between(low.volts("OUT"), 3.4, 4.4, "a buck one from 4.5 V");
  between(converted("pololu-u3v16f5", 9, 100).volts("OUT"), 8, 9, "a 5 V boost one from 9 V");
  assert.equal(converted("pololu-u3v16f5", 2, 1000).status("U1"), "its input is too low", "it needs 2.7 V to start");
});

test("Pulling a converter's enable pin low turns it off, and its power-good pin says when it's up", () => {
  for (const [id, volts, pin, names] of [["mp2315-module", 12, "EN", {plus: "IN+", out: "VO+"}], ["pololu-d24v22f5", 12, "EN", {}], ["pololu-s7v8f5", 9, "SHDN", {}]]) {
    const b = converted(id, volts, 20, {...names, parts: {SW1: "push-button"}, nets: {EN: `U1.${pin} SW1.1`, GND: "J1.2 U1.GND R1.2 SW1.3"}});
    near(b.volts("OUT"), 5, 0.015, id);
    b.set("SW1", "press", 1).run(1);
    between(b.volts("OUT"), -0.01, 0.1, `${id}, turned off`);
    assert.equal(b.status("U1"), "turned off");
    near(b.set("SW1", "press", 0).run(1).volts("OUT"), 5, 0.015, `${id}, back on`);
  }
  const good = load => converted("pololu-d24v22f5", 12, load, {parts: {R2: "resistor 100k"}, nets: {OUT: "U1.VOUT R1.1 R2.1", PG: "U1.PG R2.2"}});
  near(good(10).volts("PG"), 5, 0.02);
  between(good(0.5).volts("PG"), -0.01, 0.1, "overloaded");
});

test("Fixed converter outputs ignore voltage annotations, and trimmers stay within range", () => {
  near(converted("r-78e5v0 9V", 12, 20).volts("OUT"), 5);
  near(converted("mp2315-module 0.1V", 12, 20, {plus: "IN+", out: "VO+"}).volts("OUT"), 0.8);
});

test("An LTC3780 holds the same setting above and below its input voltage", () => {
  for (const volts of [9, 18]) {
    const b = on(volts, {U1: "ltc3780-module 12V", R1: "resistor 48 5W"}, {
      P: "J1.1 U1.IN+", OUT: "U1.OUT+ R1.1", GND: "J1.2 U1.IN- U1.OUT- R1.2",
    }).run(0.2);
    near(b.volts("OUT"), 12);
    near(b.set("U1", "volts", 6).run(0.2).volts("OUT"), 6);
  }
});

test("The LTC3780 switches between voltage and current regulation as its trimmers move", () => {
  const b = on(18, {U1: "ltc3780-module", R1: "resistor 10 25W"}, {
    P: "J1.1 U1.IN+", OUT: "U1.OUT+ R1.1", GND: "J1.2 U1.IN- U1.OUT- R1.2",
  }, {controls: {"id-U1": {volts: 12, amps: 0.5}}}).run(0.2);
  near(b.volts("OUT"), 5);
  assert.match(b.status("U1"), /limiting/);
  near(b.set("U1", "volts", 15).run(0.2).volts("OUT"), 5);
  near(b.set("U1", "amps", 0.1).run(0.2).volts("OUT"), 1);
  near(b.set("U1", "amps", 2).run(0.2).volts("OUT"), 15);
  assert.match(b.status("U1"), /giving/);
});

test("The LTC3780 input cutoff and restart threshold move together", () => {
  const b = on(12, {U1: "ltc3780-module", R1: "resistor 100"}, {
    P: "J1.1 U1.IN+", OUT: "U1.OUT+ R1.1", GND: "J1.2 U1.IN- U1.OUT- R1.2",
  }, {controls: {"id-U1": {volts: 5, cutoff: 13}}}).run(0.2);
  assert.equal(b.status("U1"), "its input is too low");
  near(b.set("U1", "cutoff", 11).run(0.2).volts("OUT"), 5);
  near(b.set("U1", "cutoff", 11.8).run(0.2).volts("OUT"), 5);
  between(b.set("U1", "cutoff", 13).run(0.2).volts("OUT"), -0.01, 0.01);
  between(b.set("U1", "cutoff", 11.8).run(0.2).volts("OUT"), -0.01, 0.01);
  near(b.set("U1", "cutoff", 11).run(0.2).volts("OUT"), 5);
});

test("XL converters need sufficient input voltage to start regulating", () => {
  for (const [id, input, target] of [["xl4015-module", 6, 3.3], ["xl6009-module", 3.7, 12]]) {
    const b = on(input, {U1: id, R1: "resistor 100"}, {
      P: "J1.1 U1.IN+", OUT: "U1.OUT+ R1.1", GND: "J1.2 U1.IN- U1.OUT- R1.2",
    }, {controls: {"id-U1": {volts: target}}}).run(0.2);
    assert.equal(b.status("U1"), "its input is too low");
    assert.ok(b.volts("OUT") < target - 1);
  }
});

test("An LTC3780 reports excess output power below its current limit", () => {
  const b = on(30, {U1: "ltc3780-module 24V", R1: "resistor 6 150W"}, {
    P: "J1.1 U1.IN+", OUT: "U1.OUT+ R1.1", GND: "J1.2 U1.IN- U1.OUT- R1.2",
  }).run(3);
  assert.ok(b.notices().some(({text}) => /U1 delivers .*80 W/.test(text)));
});

test("Unconnected converter inputs leave their loaded outputs unpowered", () => {
  for (const id of ["mini360-module", "xl4015-module", "xl6009-module", "ltc3780-module", "b0505s-1wr3", "b0512s-1wr3",
    "mp2315-module", "pololu-d24v22f5", "pololu-u3v16f5", "pololu-s7v8f5", "r-78e3v3", "r-78e5v0", "r-78e12"]) {
    const header = id.startsWith("pololu-") || id.startsWith("r-78") || id === "mp2315-module";
    const output = header ? (id === "mp2315-module" ? "VO+" : "VOUT") : "OUT+";
    // Give the bench an explicit supply elsewhere so it does not infer one at the idle input.
    const b = on(5, {U1: id, R1: "resistor 220"}, {
      P: "J1.1", OUT: `U1.${output} R1.1`, GND: header ? "J1.2 U1.GND R1.2" : "J1.2 U1.IN- U1.OUT- R1.2",
    }).run(0.1);
    between(b.volts("OUT"), -0.01, 0.01, id);
    assert.equal(b.status("U1"), "no input", id);
  }
});

test("A sustained overload on an isolated converter is reported at its output", () => {
  const b = on(5, {U1: "b0505s-1wr3", R1: "resistor 10 5W"}, {
    P: "J1.1 U1.IN+", GND: "J1.2 U1.IN- U1.OUT- R1.2", OUT: "U1.OUT+ R1.1",
  }).run(3);
  assert.ok(b.notices().some(({kind, text}) => kind === "overload" && text.includes("U1") && text.includes("output")));
});

test("An isolated SIP converter can float its output return at the input supply", () => {
  for (const [id, volts] of [["b0505s-1wr3", 5], ["b0512s-1wr3", 12]]) {
    const b = on(5, {U1: id, R1: "resistor 220 1W"}, {
      GND: "J1.2 U1.IN-", P: "J1.1 U1.IN+ U1.OUT- R1.2", HIGH: "U1.OUT+ R1.1",
    }).run(0.2);
    near(b.volts("P"), 5);
    near(b.volts("HIGH") - b.volts("P"), volts);
    between(b.amps("U1", 2), 0.02, 0.2);
  }
});

test("A 4–20 mA transmitter drives the receiver shunt and ADC output across the calibrated range", () => {
  for (const [input, amps] of [[0, 0.004], [2.5, 0.012], [5, 0.020]]) {
    const b = on(12, {U1: "ctvib01-module", U2: "sen0262-module", U3: "r-78e5v0", RV1: "potentiometer 10k", R1: "resistor 100k"}, {
      P: "J1.1 U1.VCC U3.VIN", GND: "J1.2 U1.GND U1.VI- U2.I- U2.GND U3.GND RV1.1 R1.2",
      FIVE: "U3.VOUT U2.VCC RV1.3", IN: "RV1.2 U1.VI+", LOOP: "U1.OUT U2.I+", ADC: "U2.SIGNAL R1.1",
    }, {controls: {"id-RV1": {turn: input / 5}}}).run(0.2);
    b.sim.frame();
    b.run(0.05);
    near(-b.amps("U1", 5), amps);
    near(b.volts("LOOP") - b.volts("GND"), amps * 120);
    near(b.volts("ADC"), amps * 120);
  }
});

test("CTVIB01 LOW and HIGH set the current at 0 V and 5 V independently", () => {
  const b = on(12, {U1: "ctvib01-module", U2: "r-78e5v0", RV1: "potentiometer 1k", R1: "resistor 100"}, {
    P: "J1.1 U1.VCC U2.VIN", GND: "J1.2 U1.GND U1.VI- U2.GND RV1.1 R1.2",
    FIVE: "U2.VOUT RV1.3", IN: "RV1.2 U1.VI+", OUT: "U1.OUT R1.1",
  }, {controls: {"id-U1": {low: 0, high: 0.016}, "id-RV1": {turn: 0}}}).run(0.1);
  between(b.volts("OUT"), 0, 0.005);
  near(b.set("RV1", "turn", 1).run(0.1).volts("OUT"), 1.6);
  near(b.set("U1", "low", 0.006).run(0.1).volts("OUT"), 1.6);
  near(b.set("RV1", "turn", 0.5).run(0.1).volts("OUT"), 1.1);
  near(b.set("U1", "high", 0.020).run(0.1).volts("OUT"), 1.3);
  near(b.set("RV1", "turn", 0).run(0.1).volts("OUT"), 0.6);
  between(b.set("U1", "low", 0).run(0.1).volts("OUT"), 0, 0.005);
});

test("The loop transmitter needs power and cannot drive a load beyond its supply", () => {
  const output = volts => on(volts, {U1: "ctvib01-module", R1: "resistor 10k"}, {
    P: "J1.1 U1.VCC", GND: "J1.2 U1.GND U1.VI+ U1.VI- R1.2", OUT: "U1.OUT R1.1",
  }).run(0.05).volts("OUT");
  between(output(3), -0.01, 0.01);
  between(output(12), 11, 12);
});

// --- Amplifiers and comparators ---

test("An op amp's gain is what its resistors make it, and its output stops short of its supplies", () => {
  const amplifier = (parts, nets, volts) => split(12, {U1: "tl072", R1: "resistor 1k", R2: "resistor 10k", R3: "resistor 10k", ...parts}, {P: "J1.1 U1.VCC+", M: "J1.3 U1.VCC-", OUT: "U1.OUT1 R2.2 R3.1", ...nets},
    {added: [signal(nets.S.split(" ")[0], "J1.2", "sine", 1000, volts)]}).run(0.01);
  const plus = {FB: "U1.IN1- R1.1 R2.1", S: "RS.1", IN: "RS.2 U1.IN1+", GND: "J1.2 R1.2 R3.2"};
  const minus = {FB: "U1.IN1- R1.2 R2.1", S: "R1.1", GND: "J1.2 U1.IN1+ R3.2"};
  near(swing(amplifier({RS: "resistor 100"}, plus, 0.1), "OUT", 0.01).volts, 1.1, 0.01, "eleven times");
  near(swing(amplifier({}, minus, 0.1), "OUT", 0.01).volts, 1, 0.01 + 0.05, "ten times, the other way up");
  const {low, high} = swing(amplifier({}, minus, 3), "OUT", 0.01);
  between(high, 9.5, 11.5);
  between(low, -11.5, -9.5);
  // A single supply: an LM358 gets down to 0 V, not up to its supply.
  const follower = on(5, {U1: "lm358", R1: "resistor 10k", R2: "resistor 10k", R3: "resistor 10k"}, {P: "J1.1 U1.V+ R1.1", IN: "R1.2 R2.1 U1.IN1+", OUT: "U1.OUT1 U1.IN1- R3.1", GND: "J1.2 U1.V- R2.2 R3.2"}).run(0.05);
  near(follower.volts("OUT"), 2.5, 0.005);
});

test("A comparator with a pull-up and feedback turns at two voltages apart", () => {
  const b = on(5, {U1: "lm393", R1: "resistor 10k", R2: "resistor 10k", R3: "resistor 100k", R4: "resistor 4.7k", RV1: "potentiometer 10k"},
    {P: "J1.1 U1.VCC R1.1 R4.1 RV1.3", H: "R1.2 R2.1 R3.1 U1.IN1+", IN: "RV1.2 U1.IN1-", OUT: "U1.OUT1 R3.2 R4.2", GND: "J1.2 U1.GND R2.2 RV1.1"}, {controls: {"id-RV1": {turn: 0.3}}}).run(0.01);
  const turns = (from, to) => {
    const was = b.volts("OUT") > 2.5, by = Math.sign(to - from) * 0.005;
    for (let turn = from; Math.abs(turn - to) > 0.002; turn += by) if (b.set("RV1", "turn", turn).run(0.001).volts("OUT") > 2.5 !== was) return b.volts("IN");
    return NaN;
  };
  // What R3 pulls the two resistors' middle to, from 5 V (through R4 too) and from 0 V.
  near(turns(0.3, 0.8), (0.5 + 5 / 104.7) / (0.2 + 1 / 104.7), 0.02, "going up");
  near(turns(0.8, 0.3), 0.5 / 0.21, 0.02, "coming down");
});

test("An LM386 amplifies 20 times, or 200 with a capacitor on its gain pins, from half its supply", () => {
  for (const [gain, volts, parts, nets] of [[20, 0.02, {}, {}], [200, 0.003, {C3: "electrolytic-capacitor 10uF"}, {G1: "U1.1 C3.2", G8: "U1.8 C3.1"}]]) {
    const b = on(9, {U1: "lm386", C1: "electrolytic-capacitor 100uF", LS1: "speaker-40 8", R1: "resistor 10k", ...parts},
      {P: "J1.1 U1.VS", IN: "R1.1 U1.IN+", OUT: "U1.OUT C1.2", SP: "C1.1 LS1.1", GND: "J1.2 U1.GND U1.IN- LS1.2 R1.2", ...nets}, {added: [signal("R1.1", "J1.2", "sine", 2000, volts)]}).run(0.1);
    near(swing(b, "SP", 0.005).volts / volts, gain, 0.06, "its gain");
    near(swing(b, "OUT", 0.005).middle, 4.5, 0.05, "where its output rests");
  }
});

test("A power amplifier drives a speaker at the gain its resistors make, one straight on a supply gets too hot", () => {
  const b = split(14, {U1: "tda2030a", R1: "resistor 22k", R2: "resistor 680", R3: "resistor 22k", RS: "resistor 100", LS1: "speaker-40 8 ohm 20W"},
    {P: "J1.1 U1.V+", M: "J1.3 U1.V-", S: "RS.1", IN: "RS.2 U1.IN+ R3.1", FB: "U1.IN- R1.1 R2.1", OUT: "U1.OUT R1.2 LS1.1", GND: "J1.2 R3.2 R2.2 LS1.2"}, {added: [signal("RS.1", "J1.2", "sine", 1000, 0.2)]}).run(0.02);
  near(swing(b, "OUT", 0.005).volts, 0.2 * (1 + 22 / 0.68), 0.02);
  assert.deepEqual(b.notices(), []);
  const straight = on(5, {LS1: "speaker-40 8"}, {P: "J1.1 LS1.1", GND: "J1.2 LS1.2"}).run(2);
  assert.deepEqual(straight.kinds(), ["error overload"]);
});

// --- Timers ---

const ASTABLE = {P: "J1.1 U1.VCC U1.RESET RA.1", D: "RA.2 U1.DISCH RB.1", T: "RB.2 U1.THRESH U1.TRIG C1.1", OUT: "U1.OUT R3.1", GND: "J1.2 U1.GND C1.2 R3.2"};

test("A 555 blinks at 1.44 / ((RA + 2 RB) C), slower with more on its CTRL pin", () => {
  const parts = {U1: "ne555", RA: "resistor 10k", RB: "resistor 47k", C1: "ceramic-capacitor 1uF", R3: "resistor 1k"};
  const b = on(9, parts, ASTABLE).run(0.2);
  b.sim.frame();
  const frame = b.run(1).sim.frame(), out = b.net("OUT"), threshold = b.net("T");
  near(frame.hertz[out], 1 / (Math.LN2 * 104e3 * 1e-6), 0.02, "its hertz");
  near(frame.duty[out], 57 / 104, 0.02, "the share it's on");
  near(frame.high[threshold], 6, 0.01, "what its capacitor charges to");
  near(frame.low[threshold], 3, 0.01, "and discharges to");
  between(b.sim.effort.steps / b.sim.time / frame.hertz[out], 5, 60, "how many steps it takes for each blink");
  const slower = on(9, {...parts, R4: "resistor 100", R5: "resistor 300"}, {...ASTABLE, P: `${ASTABLE.P} R4.1`, CV: "R4.2 R5.1 U1.CTRL", GND: `${ASTABLE.GND} R5.2`}).run(0.3);
  slower.sim.frame();
  near(slower.run(0.5).sim.frame().high[slower.net("T")], 6.75, 0.01, "with 6.75 V on CTRL");
});

test("A 556 is two 555s with nothing between them but their supply", () => {
  const b = on(9, {U1: "ne556", R1: "resistor 10k", R2: "resistor 47k", C1: "ceramic-capacitor 1uF", R3: "resistor 10k", R4: "resistor 47k", C2: "ceramic-capacitor 220nF", R5: "resistor 1k", R6: "resistor 1k"}, {
    P: "J1.1 U1.VCC U1.RST1 U1.RST2 R1.1 R3.1", D1: "R1.2 U1.DIS1 R2.1", T1: "R2.2 U1.THR1 U1.TRG1 C1.1", D2: "R3.2 U1.DIS2 R4.1", T2: "R4.2 U1.THR2 U1.TRG2 C2.1",
    O1: "U1.OUT1 R5.1", O2: "U1.OUT2 R6.1", GND: "J1.2 U1.GND C1.2 C2.2 R5.2 R6.2",
  }).run(0.3);
  b.sim.frame();
  const frame = b.run(1).sim.frame();
  near(frame.hertz[b.net("O1")], 1 / (Math.LN2 * 104e3 * 1e-6), 0.02);
  near(frame.hertz[b.net("O2")], 1 / (Math.LN2 * 104e3 * 0.22e-6), 0.02);
});

test("A 555 one-shot is on for 1.1 RC after a press, and RESET ends it", () => {
  const b = on(9, {U1: "ne555", R1: "resistor 100k", C1: "ceramic-capacitor 1uF", R2: "resistor 10k", R4: "resistor 10k", SW1: "push-button", SW2: "push-button"},
    {P: "J1.1 U1.VCC R1.1 R2.1 R4.1", T: "R1.2 U1.THRESH U1.DISCH C1.1", TR: "R2.2 U1.TRIG SW1.1", RS: "R4.2 U1.RESET SW2.1", OUT: "U1.OUT", GND: "J1.2 U1.GND C1.2 SW1.3 SW2.3"}).run(0.05);
  assert.equal(b.status("U1"), "output low");
  // Pressed for a hundredth of a second, and let go of for as long.
  b.press("SW1", 0.01).run(Math.log(3) * 0.1 - 0.02 - 0.001);
  assert.equal(b.status("U1"), "output high");
  assert.equal(b.run(0.002).status("U1"), "output low");
  b.press("SW1", 0.01);
  assert.equal(b.status("U1"), "output high");
  b.press("SW2", 0.001);
  assert.equal(b.status("U1"), "output low");
});

test("A bussed network feeds two loads independently and a trimmer divides the supply", () => {
  const b = on(5, {RN: "sip-network 10k", R1: "cement-resistor-5w 10k", R2: "cement-resistor-10w 40k", RV: "horizontal-trimmer 10k"},
    {P: "J1.1 RN.1 RV.3", A: "RN.2 R1.1", B: "RN.8 R2.1", W: "RV.2", GND: "J1.2 R1.2 R2.2 RV.1"}).run(0.1);
  near(b.volts("A"), 2.5, 0.01);
  near(b.volts("B"), 4, 0.01);
  near(b.set("RV", "turn", 0.2).run(0.1).volts("W"), 1, 0.01);
});

test("The TL431 shunts at its reference and at twice that with equal feedback resistors", () => {
  const direct = on(9, {R: "resistor 1k", U: "tl431"}, {P: "J1.1 R.1", K: "R.2 U.K U.REF", GND: "J1.2 U.A"}).run(0.1);
  near(direct.volts("K"), 2.495, 0.01);
  const b = on(9, {R: "resistor 1k", U: "tl431", R1: "resistor 10k", R2: "resistor 10k"},
    {P: "J1.1 R.1", K: "R.2 U.K R1.1", F: "R1.2 R2.1 U.REF", GND: "J1.2 U.A R2.2"}).run(0.1);
  near(b.volts("K"), 5, 0.01);
});

test("A magnet pulls a Hall output low and closes the reed. Light increases sensor current", () => {
  const b = on(5, {U: "a3144", S: "reed-switch", R: "resistor 10k", R2: "resistor 10k"},
    {P: "J1.1 U.VCC R.1 R2.1", H: "U.OUT R.2", M: "S.1 R2.2", GND: "J1.2 U.GND S.2"}).run(0.1);
  for (const net of ["H", "M"]) near(b.volts(net), 5, 0.01);
  b.set("U", "magnet", 1).set("S", "position", 1).run(0.1);
  for (const net of ["H", "M"]) assert.ok(b.volts(net) < 0.05);
  for (const [part, pin, load] of [["photodiode", "K", "100k"], ["phototransistor", "C", "1k"]]) {
    const sensor = on(5, {Q: part, R: "resistor " + load}, {P: "J1.1 R.1", O: "R.2 Q." + pin, GND: "J1.2 Q." + (pin === "K" ? "A" : "E")});
    near(sensor.set("Q", "light", 0).run(0.1).volts("O"), 5, 0.01);
    assert.ok(sensor.set("Q", "light", 2000).run(0.1).volts("O") < 4.5);
  }
});

test("The Songle coil moves COM from NC to NO and the limit switch changes over", () => {
  const b = on(5, {K: "songle-srd-05vdc-sl-c", S: "limit-switch", R: "resistor 10k"},
    {P: "J1.1 K.COM S.COM", Coil: "K.A1 S.NO", O: "K.NO R.1", GND: "J1.2 K.A2 R.2"}).run(0.1);
  assert.match(b.status("K"), /joined to NC/);
  b.set("S", "position", 1).run(0.1);
  assert.match(b.status("K"), /joined to NO/);
  near(b.volts("O"), 5, 0.01);
});

test("A polymer fuse trips and resets when power is removed", () => {
  const b = on(5, {F: "pptc 500mA", R: "resistor 2"}, {P: "J1.1 F.1", O: "F.2 R.1", GND: "J1.2 R.2"}).run(0.2);
  assert.equal(b.status("F"), "tripped");
  assert.ok(b.volts("O") < 0.1);
  b.sim.setSupply(0, {on: false});
  assert.equal(b.run(1.2).status("F"), "conducting");
});

test("Only the forward die lights on both kinds of bicolor package", () => {
  for (const [part, plus, minus, color] of [
    ["bicolor-led-2", 1, 2, "R"], ["bicolor-led-2", 2, 1, "G"],
    ["bicolor-led-ca", 2, 3, "G"], ["bicolor-led-cc", 1, 2, "R"], ["ir-led", 2, 1, "led"],
  ]) {
    const b = on(5, {R: "resistor 220", D: part}, {P: "J1.1 R.1", A: "R.2 D." + plus, GND: "J1.2 D." + minus}).run(0.1);
    const {lights} = b.sim.frame();
    assert.deepEqual(b.sim.circuit.lights.filter((_, i) => lights[i] > 0.3).map(light => light.id), [color]);
  }
});

test("Tantalum and supercapacitor footprints put their positive leads at opposite ends", () => {
  for (const [part, plus, minus] of [["tantalum-capacitor 10uF", 1, 2], ["supercapacitor 1F", 2, 1]]) {
    const b = on(5, {R: "resistor 100", C: part}, {P: "J1.1 R.1", A: "R.2 C." + plus, GND: "J1.2 C." + minus});
    near(b.run(plus === 1 ? 0.001 : 100).volts("A"), 3.16, 0.05);
    assert.ok(!b.kinds().includes("error backwards"));
  }
});
