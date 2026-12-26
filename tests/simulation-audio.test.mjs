import assert from "node:assert/strict";
import {test} from "node:test";
import {circuit, example, load, near, signal, simulationNetlist} from "./simulation-bench.mjs";

const {connections, defaultRoute, patchInput} = await load("ui/simulation/audio/routing");
const {render, RATE, MAX_SECONDS} = await load("ui/simulation/audio/render");
const {testClip, processed, wav} = await load("ui/simulation/audio/clips");

const sine = hz => Float32Array.from({length: RATE / 10}, (_, i) => Math.sin(i * 2 * Math.PI * hz / RATE));
function input(project, source = "schematic", samples = sine(440)) {
  const netlist = simulationNetlist(project, source);
  const options = connections(netlist);
  const route = Object.fromEntries(Object.entries(defaultRoute(netlist).route).map(([key, net]) => [key, options.find(o => o.net === net).pin]));
  return {project, source, route, samples, settings: {}, volts: 1};
}
const run = job => render(job, () => undefined);
const rms = samples => Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length);

test("Audio settings summarise the examples by jack and expand when routing needs review", () => {
  for (const name of ["tone-filter", "diode-clipper"]) {
    for (const source of ["schematic", "board"]) {
      const list = simulationNetlist(example("audio/" + name), source);
      const {route, review} = defaultRoute(list);
      const label = net => connections(list).find(option => option.net === net).short;
      assert.equal(review, false);
      assert.equal(label(route.input), "J1 tip");
      assert.equal(label(route.output), "J2 tip");
    }
  }
  const divider = circuit({R1: "resistor 1k", R2: "resistor 1k"}, {A: "R1.1", B: "R1.2 R2.1", GND: "R2.2"});
  assert.equal(defaultRoute(simulationNetlist(divider, "schematic")).review, true);
});

test("Tone filter attenuates treble on both layouts and follows RV1", () => {
  const project = example("audio/tone-filter");
  for (const source of ["schematic", "board"]) {
    const gain = (hz, turn) => {
      const job = input(project, source, sine(hz));
      const result = run({...job, settings: {controls: {rv1: {turn}}}});
      assert.deepEqual(result.warnings, []);
      return rms(result.samples.subarray(RATE / 20)) * Math.SQRT2;
    };
    // 50 Ω source, 330 Ω series, 5 kΩ of track and 68 nF to ground.
    const expected = 1 / Math.hypot(1, 2 * Math.PI * 1000 * 5380 * 68e-9);
    near(gain(1000, 0.5), expected, 0.02);
    assert.ok(gain(100, 1) > 0.88);
    assert.ok(gain(4000, 1) < 0.07);
    assert.ok(gain(4000, 0) > 0.8);
  }
});

test("The antiparallel diodes clip both polarities and bypass passes the original", () => {
  const project = example("audio/diode-clipper");
  for (const source of ["schematic", "board"]) {
    const job = {...input(project, source), volts: 2};
    const clipped = run(job);
    assert.ok(clipped.peak > 0.5 && clipped.peak < 0.7);
    near(Math.min(...clipped.samples), -clipped.peak, 0.001);
    assert.equal(clipped.clipped, 0, "diode distortion is different from WAV overflow");
    const direct = run({...job, settings: {controls: {sw1: {position: 1}}}});
    assert.ok(direct.peak > 1.9 && direct.clipped > 0);
    near(Math.max(...processed(direct, true)), 0.9);
    assert.equal(Math.max(...processed(direct, false)), 1);
  }
});

test("A recording replaces the test generator, plugs in the jack and preserves the live settings", () => {
  const project = circuit({J1: "phone-jack-mono", R1: "resistor 1k", R2: "resistor 1k", J2: "audio-jack-3-5mm"},
    {IN: "J1.T R1.1", OUT: "J2.TIP R1.2 R2.1", GND: "J1.S J1.TN J2.SLV R2.2"});
  const job = input(project);
  job.settings = {added: [signal("J1.1", "J1.2", "sine", 100, 2)], controls: {"id-J1": {plug: 0}}};
  const before = structuredClone(job);
  const patched = patchInput(job, job.route);
  assert.equal(patched.settings.controls["id-J1"].plug, 1);
  assert.equal(patched.settings.supplies["added:0"].on, false);
  const result = run(job);
  near(result.peak, 1000 / 2050, 0.002);
  const reversed = run({...job, route: {...job.route, reference: job.route.output, output: job.route.reference}});
  near(reversed.samples[20], -result.samples[20], 0.001);
  assert.deepEqual(job, before);
});

test("The selected speaker terminals can both sit above ground", () => {
  const project = circuit({J1: "rca-jack-white", R1: "resistor 100", LS1: "speaker-40 8", R2: "resistor 100"},
    {IN: "J1.1 R1.1", A: "R1.2 LS1.1", B: "LS1.2 R2.1", GND: "J1.2 R2.2"});
  const job = input(project);
  const result = run(job);
  assert.ok(result.peak > 0.02 && result.peak < 0.04);
});

test("Silent input stays silent, with no division by zero during normalization", () => {
  const job = input(example("audio/tone-filter"), "board", new Float32Array(4000));
  const result = run(job);
  assert.ok(processed(result, true).every(x => x === 0));
  assert.match(result.warnings.join(" "), /No audible variation/);
});

test("Rejects shorted pairs, competing supplies, invalid peaks and excessive durations", () => {
  const job = input(example("audio/diode-clipper"));
  assert.throws(() => run({...job, route: {...job.route, input: job.route.returnPin}}), /different nets/);
  assert.throws(() => run({...job, route: {...job.route, output: job.route.reference}}), /different nets/);
  assert.throws(() => run({...job, settings: {added: [{plus: job.route.input, minus: job.route.returnPin, volts: 5}]}}), /DC supply/);
  assert.throws(() => run({...job, volts: NaN}), /10 V/);
  assert.throws(() => run({...job, samples: new Float32Array(MAX_SECONDS * RATE + 1)}), /30 seconds/);
});

test("WAV export is 44.1 kHz mono PCM with the expected signed samples", () => {
  const samples = Float32Array.of(0, -1, 0.5, 1);
  const view = new DataView(wav(samples));
  assert.equal(view.byteLength, 44 + samples.length * 2);
  assert.equal(view.getUint32(4, true), view.byteLength - 8);
  assert.equal(view.getUint16(20, true), 1);
  assert.equal(view.getUint16(22, true), 1);
  assert.equal(view.getUint32(24, true), 44100);
  assert.equal(view.getUint16(34, true), 16);
  assert.equal(view.getUint32(40, true), 8);
  assert.deepEqual(Array.from({length: 4}, (_, i) => view.getInt16(44 + 2 * i, true)), [0, -32767, 16384, 32767]);
  for (const kind of ["Pluck", "Sine", "Sweep"]) {
    const {samples} = testClip(kind);
    assert.equal(samples.length, 5 * RATE);
    assert.ok(samples.every(x => Math.abs(x) <= 1));
  }
});
