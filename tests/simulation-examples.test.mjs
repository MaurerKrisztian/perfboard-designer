import assert from "node:assert/strict";
import {test} from "node:test";
import {between, example, explain, isWiredAlike, load, near, Simulation} from "./simulation-bench.mjs";

function demo(name, side = "schematic") {
  const sim = new Simulation(example(name), side);
  const {controls, lights, parts} = sim.circuit;
  const isOf = (item, ref) => parts[item.part].ref === ref;
  return {
    /** Works a control, of the part named, if several have one. */
    set(id, value, ref) {
      const index = controls.findIndex(control => control.id === id && (!ref || isOf(control, ref)));
      assert.ok(index >= 0);
      sim.setControl(index, value);
    },
    run(seconds) {
      sim.advance(seconds);
      const frame = sim.frame();
      assert.deepEqual(explain(sim.circuit, frame), []);
      return frame;
    },
    press(ref, seconds = 0.1) {
      this.set("press", 1, ref);
      this.run(seconds);
      this.set("press", 0, ref);
      return this.run(seconds);
    },
    /** What it does once it has been left alone that long: a frame is an average over all it ran. */
    after(seconds) {
      this.run(seconds);
      return this.run(0.05);
    },
    /** How bright a part's lights are, one after another. */
    brightness: (frame, ref) => [...frame.lights].filter((_, i) => isOf(lights[i], ref)),
    /** The LEDs lit, by name. */
    lit: (frame, least = 0.1) => [...new Set(lights.filter((_, i) => frame.lights[i] > least).map(({part}) => parts[part].ref))].sort(),
  };
}

test("The chase visits all ten LEDs in order and wraps around", () => {
  const chase = demo("led-chase");
  const order = [];
  for (let i = 0; i < 130; i++) {
    const lights = chase.run(0.02).lights;
    const lit = lights.findIndex(light => light > 0.4);
    if (lit >= 0 && lit !== order.at(-1)) order.push(lit);
  }
  assert.deepEqual(order.slice(0, 11), [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1]);
});

test("The light theremin plays a higher note in brighter light", () => {
  const theremin = demo("light-theremin");
  function pitch(lux) {
    theremin.set("light", lux);
    theremin.run(0.2);
    const frame = theremin.run(0.1);
    assert.ok(frame.actions[0] > 0.05);
    return frame.pitches[0];
  }
  const low = pitch(30);
  assert.ok(low > 100 && pitch(500) > 2 * low);
});

test("The starter changes lamps and the motor slows under load", () => {
  const starter = demo("relay-starter");
  const idle = starter.run(0.1);
  assert.ok(idle.lights[0] > 0.3 && idle.lights[1] < 0.01);
  starter.set("position", 1);
  starter.run(0.5);
  const running = starter.run(0.1);
  assert.ok(running.lights[1] > 0.3 && running.lights[0] < 0.01);
  assert.ok(running.actions[1] > 300);
  starter.set("load", 0.2);
  assert.ok(starter.run(0.5).actions[1] < running.actions[1] * 0.95);
});

test("Both ends of the starter slide work and the 3D shaft follows the motor", async () => {
  const {simulationScene, controlAt, SimulationPainter} = await load("simulation-view/index");
  const project = example("relay-starter");
  const sim = new Simulation(project, "board");
  const scene = simulationScene(project, sim.circuit);
  const painter = new SimulationPainter(scene, sim.circuit);
  const [{ref, control}] = painter.solid().slides;
  assert.equal(ref, "SW1");
  const [{action}] = painter.solid().motors;
  const {at} = scene.controls.find(place => place.control === control);
  for (const offset of [-34, 34]) {
    assert.equal(controlAt(scene, {x: at.x + offset, y: at.y}, 5), control);
  }
  sim.setControl(control, 1);
  sim.advance(0.7);
  const frame = sim.frame();
  assert.ok(frame.actions[action] > 300);
  const angle = () => painter.solidFrame(frame, {voltages: true, currents: true}).turned[action];
  painter.step(frame, 1 / 60);
  const first = angle();
  painter.step(frame, 1 / 60);
  assert.ok(angle() > first);
  const paused = angle();
  painter.step(frame, 0);
  assert.equal(angle(), paused);
});

test("An LED the relay cuts off is left with no voltage across it", () => {
  const sim = new Simulation(example("relay-starter"), "board");
  const {circuit} = sim;
  const net = circuit.nets.findIndex(item => item.name === "6 NC");
  sim.advance(0.5);
  assert.ok(sim.voltsAt(net) > 4.5);
  sim.setControl(circuit.controls.findIndex(control => control.id === "position"), 1);
  // The relay takes a moment to let go of it, and what's left on it runs off in about a second.
  sim.advance(1.5);
  assert.ok(Math.abs(sim.voltsAt(net)) < 5e-3, `${sim.voltsAt(net)} V`);
});

// The ones with all three pictures: a schematic, and a board and a breadboard wired as it's drawn.
const BUILT = ["police-lights", "night-light", "rgb-mixer", "punk-console", "led-thermometer", "quiz-buzzer", "traffic-light", "electronic-dice", "music-box", "music-box-full", "code-lock", "wifi-weather-station"];

for (const name of BUILT) {
  test(`The ${name} is wired on the board and the breadboard as it's drawn, with nothing amiss`, async () => {
    const {checkBoard} = await load("project-file/board-checks");
    const {layoutProject, projectParts} = await load("project-file/layouts");
    const {requiredPinKey} = await load("project-file/requirements");
    const {schematicChecks} = await load("project-file/schematic/schematic-checks");
    const project = example(name);
    assert.ok(project.description);
    assert.deepEqual(schematicChecks(project.schematic), []);
    assert.equal(projectParts(project).size, project.schematic.symbols.length);
    // A chip's pins drawn as not connected are meant to be.
    const unused = new Set(project.requirements.unused.map(requiredPinKey));
    const ids = new Map(project.schematic.symbols.map(({ref, id}) => [ref, id]));
    const isMeant = ({kind, ref, pins}) => kind === "loose-pins" && pins.every(({pin}) => unused.has(requiredPinKey({componentId: ids.get(ref), pin})));
    for (const side of ["board", "breadboard"]) {
      assert.deepEqual(checkBoard(layoutProject(project, side)).filter(problem => problem.level !== "note" && !isMeant(problem)), [], side);
      assert.ok(isWiredAlike(project, side, "schematic"), side);
    }
  });
}

test("The police lights flash red and blue in turn, and faster as RV1 is turned up", () => {
  function flashes(at) {
    const lights = demo("police-lights");
    lights.set("turn", at);
    lights.run(2);
    const seen = [];
    for (let i = 0; i < 150; i++) {
      // As one takes over from the other, a frame has a bit of both.
      const lit = lights.lit(lights.run(0.02));
      if (lit.length === 1 && lit[0] !== seen.at(-1)) seen.push(lit[0]);
    }
    return seen;
  }
  const slow = flashes(0.2), fast = flashes(0.9);
  assert.ok(slow.length > 4, slow.join(" "));
  assert.ok(fast.length > 1.5 * slow.length);
});

test("The night light comes on in the dark, and sooner with RV1 turned up", () => {
  const light = demo("night-light");
  const at = (lux, position) => {
    light.set("light", lux);
    light.set("turn", position);
    return light.lit(light.after(0.3));
  };
  assert.deepEqual(at(200, 0.5), []);
  assert.deepEqual(at(3, 0.5), ["D1", "D2", "D3"]);
  assert.deepEqual(at(80, 0.5), []);
  assert.deepEqual(at(80, 1), ["D1", "D2", "D3"]);
});

test("Each knob of the RGB mixer turns up a colour of its own", () => {
  const mixer = demo("rgb-mixer");
  const colours = (...positions) => {
    positions.forEach((position, i) => mixer.set("turn", position, `RV${i + 1}`));
    return mixer.brightness(mixer.after(0.1), "D1");
  };
  assert.ok(colours(0, 0, 0).every(light => light < 0.01));
  const lit = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(knobs => colours(...knobs).map(light => light > 0.3));
  assert.deepEqual(lit.map(lights => lights.filter(Boolean).length), [1, 1, 1]);
  assert.equal(new Set(lit.map(lights => lights.indexOf(true))).size, 3);
});

test("The punk console sounds wherever its knobs are, and RV2 drops its note in steps", () => {
  const pitch = (tone, width) => {
    const punk = demo("punk-console");
    punk.set("turn", tone, "RV1");
    punk.set("turn", width, "RV2");
    // It takes a while to tell a pitch.
    punk.run(0.2);
    const frame = punk.after(0.1);
    assert.ok(frame.actions[0] > 0.05, `${tone} ${width}`);
    return frame.pitches[0];
  };
  const [low, high, ...others] = [pitch(0, 1), pitch(1, 1), pitch(0, 0), pitch(1, 0)];
  assert.ok([low, high, ...others].every(hertz => hertz > 60 && hertz < 5000));
  assert.ok(high > 5 * low);
  // A wider pulse swallows every other one: the note drops by an octave at once.
  between(pitch(0.5, 1) / pitch(0.5, 0.5), 1.98, 2.02);
});

test("The thermometer lights an LED per step and sounds the alarm at the last", () => {
  const thermometer = demo("led-thermometer");
  const at = celsius => {
    thermometer.set("temperature", celsius);
    const frame = thermometer.after(0.3);
    return {leds: thermometer.lit(frame).length, alarm: frame.actions[0] > 0.1};
  };
  assert.deepEqual([15, 25, 35, 45, 55].map(at), [
    {leds: 0, alarm: false}, {leds: 1, alarm: false}, {leds: 2, alarm: false}, {leds: 3, alarm: false}, {leds: 4, alarm: true},
  ]);
});

test("Only the first player to press is lit, until the quiz buzzer is reset", () => {
  const quiz = demo("quiz-buzzer");
  assert.deepEqual(quiz.lit(quiz.after(0.3)), []);
  quiz.press("SW1");
  const first = quiz.press("SW2");
  assert.deepEqual(quiz.lit(first), ["D1"]);
  assert.ok(first.actions[0] > 0.1);
  const cleared = quiz.press("SW3");
  assert.deepEqual(quiz.lit(cleared), []);
  assert.ok(cleared.actions[0] < 0.01);
  quiz.press("SW2");
  assert.deepEqual(quiz.lit(quiz.press("SW1")), ["D2"]);
});

test("The traffic light goes red, red and amber, green, amber", () => {
  const lights = demo("traffic-light");
  const colour = {D7: "red", D8: "amber", D9: "green"};
  // A frame in which they change shows both, so only what's lit for two in a row counts.
  const seen = [];
  let before;
  for (let i = 0; i < 260; i++) {
    const lit = lights.lit(lights.run(0.05)).map(ref => colour[ref]).join("+");
    if (lit === before && lit !== seen.at(-1)) seen.push(lit);
    before = lit;
  }
  assert.match(seen.join(" "), /^(red )?red\+amber green amber red red\+amber green amber red/);
});

test("The die rolls, slows down and stops on a face", () => {
  const FACES = ["D7", "D8 D9", "D7 D8 D9", "D10 D11 D8 D9", "D10 D11 D7 D8 D9", "D10 D11 D12 D13 D8 D9"];
  const ended = [0.2, 0.33, 0.5].map(hold => {
    const dice = demo("electronic-dice");
    dice.run(0.2);
    dice.press("SW1", hold);
    const changes = [];
    let face;
    for (let t = 0; t < 8; t += 0.02) {
      const now = dice.lit(dice.run(0.02)).join(" ");
      if (now !== face) changes.push(t);
      face = now;
    }
    assert.ok(FACES.includes(face), face);
    assert.ok(changes.length > 15 && changes.at(-1) > 2 && changes.at(-1) < 6.5);
    // The last ten changes take far longer than the first ten.
    assert.ok(changes.at(-1) - changes.at(-11) > 2 * (changes[10] - changes[0]));
    return face;
  });
  assert.ok(new Set(ended).size > 1);
});

const [DO, RE, MI, FA, SOL] = [0, 2, 4, 5, 7];
for (const [name, song, tune, held] of [
  ["music-box", "ten notes of Ode to Joy", [MI, MI, FA, SOL, SOL, FA, MI, RE, DO, DO], 1],
  // A beat of rest follows its last note.
  ["music-box-full", "the whole first line of Ode to Joy", [MI, MI, FA, SOL, SOL, FA, MI, RE, DO, DO, RE, MI, MI, RE, RE], 2],
]) {
  test(`The ${name} plays ${song} in tune`, () => {
    const box = demo(name);
    // Each note's pitch frame by frame, as it's played, and when it starts. The first round is getting going.
    const notes = [];
    let sounding = false;
    for (let time = 0; notes.length < 2 * tune.length + 2;) {
      // As uneven as a screen's frames.
      const step = [1 / 60, 1 / 75, 1 / 50][notes.length % 3];
      const {actions: [loud], pitches: [hertz]} = box.run(step);
      const heard = loud > 0.05 && hertz > 0;
      if (heard && !sounding) notes.push({at: time, heard: []});
      if (heard) notes.at(-1).heard.push(hertz);
      sounding = heard;
      time += step;
    }
    const round = notes.slice(tune.length, 2 * tune.length + 1);
    const doHertz = Math.min(...round.map(({heard}) => heard[5]));
    // About middle C, 262 Hz.
    between(doHertz, 254, 270);
    const semitones = hertz => 12 * Math.log2(hertz / doHertz);
    // It starts with its first note, too. Resistors as they're sold put a note within a third of a semitone.
    tune.forEach((note, i) => between(semitones(notes[i].heard[5]), note - 0.45, note + 0.45, `note ${i + 1} at first`));
    // And round again. A note is at its pitch from its start, not sliding there from the one before.
    [...tune, tune[0]].forEach((note, i) => {
      const {heard} = round[i];
      assert.ok(heard.length > 8, `note ${i + 1}`);
      for (const hertz of heard.slice(1, -1)) between(semitones(hertz), note - 0.4, note + 0.4, `note ${i + 1}`);
    });
    const beats = round.slice(1).map(({at}, i) => at - round[i].at);
    const beat = beats.slice(0, -1).reduce((sum, one) => sum + one) / (beats.length - 1);
    between(beats.at(-1) / beat, held - 0.1, held + 0.1);
  });
}

test("The code lock opens for its code alone, and locks itself again", () => {
  const lock = demo("code-lock");
  const RED = ["D4"], GREEN = ["D5"];
  assert.deepEqual(lock.lit(lock.after(0.3)), RED);
  const enter = keys => keys.map(key => lock.press(`SW${key}`)).at(-1);
  assert.deepEqual(lock.lit(enter([1, 2, 4, 3])), RED);
  enter([5]);
  assert.deepEqual(lock.lit(enter([1, 2, 6, 3, 4])), RED);
  enter([5]);
  assert.deepEqual(lock.lit(enter([1, 2, 3, 4])), GREEN);
  assert.deepEqual(lock.lit(lock.after(3)), GREEN);
  assert.deepEqual(lock.lit(lock.after(5)), RED);
});

test("The converter lab drives all 13 indicators and sends a 4–20 mA signal to the receiver", async () => {
  const project = example("converter-lab");
  const {checkBoard} = await load("project-file/board-checks");
  assert.deepEqual(checkBoard(project).filter(issue => issue.level !== "note"), []);
  const sim = new Simulation(project, "board");
  const {parts, controls, supplies} = sim.circuit;
  const part = ref => parts.find(item => item.ref === ref);
  const voltage = (ref, pin) => sim.voltsAt(part(ref).pins[pin - 1].net);
  const set = (ref, id, value) => {
    const index = controls.findIndex(control => parts[control.part].ref === ref && control.id === id);
    assert.ok(index >= 0, `${ref}.${id}`);
    sim.setControl(index, value);
  };
  const settle = () => {
    assert.ok(sim.advance(0.25));
    sim.frame();
    sim.advance(0.05);
    const frame = sim.frame();
    assert.deepEqual(explain(sim.circuit, frame).filter(issue => issue.level !== "note"), []);
    return frame;
  };
  assert.deepEqual(supplies.map(s => s.volts), [18]);
  const {lights} = settle();
  assert.equal(lights.length, 13);
  assert.ok(lights.every(level => level > 0.1));
  for (const [ref, plus, minus, target] of [
    ["M1", 3, 4, 12], ["M2", 3, 4, 5], ["M3", 3, 4, 3.3], ["M6", 3, 4, 24],
    ["M7", 4, 3, 5], ["M8", 5, 4, 5], ["M9", 1, 2, 5], ["M10", 1, 2, 5],
    ["U1", 3, 2, 5], ["U2", 3, 2, 3.3], ["U3", 3, 2, 12], ["U4", 4, 3, 5], ["U5", 4, 3, 12],
  ]) near(voltage(ref, plus) - voltage(ref, minus), target, 0.01, ref);

  set("M1", "volts", 22);
  for (const [turn, mA] of [[0, 4], [0.5, 12], [1, 20]]) {
    set("RV1", "turn", turn);
    const frame = settle();
    near(voltage("M1", 3) - voltage("M1", 4), 22);
    near(-frame.amps[part("M4").amps[4]] * 1000, mA, 0.01);
    near(voltage("M5", 5) - voltage("M5", 3), mA * 0.12, 0.01);
  }

  set("M1", "amps", 0.1);
  set("M4", "high", 0.016);
  settle();
  near(voltage("M1", 3) - voltage("M1", 4), 9.8);
  near(voltage("M5", 5) - voltage("M5", 3), 1.92);
  set("M1", "cutoff", 20);
  set("M4", "low", 0);
  set("RV1", "turn", 0);
  settle();
  between(voltage("M1", 3) - voltage("M1", 4), -0.01, 0.01);
  between(voltage("M5", 5) - voltage("M5", 3), -0.01, 0.01);
});

test("Each converter lab trimmer can be picked separately at its screw", async () => {
  const {simulationScene, controlAt} = await load("simulation-view/index");
  const project = example("converter-lab");
  const {circuit} = new Simulation(project, "board");
  const scene = simulationScene(project, circuit);
  const check = (ref, id, x, y) => {
    const part = circuit.parts.findIndex(item => item.ref === ref);
    const {middle} = scene.parts[part];
    const scale = scene.pitch / 2.54;
    const index = controlAt(scene, {x: middle.x + x * scale, y: middle.y + y * scale}, 5);
    assert.equal(circuit.controls[index]?.part, part, ref);
    assert.equal(circuit.controls[index].id, id, ref);
  };
  check("M1", "cutoff", -14, 19);
  check("M1", "amps", -3, 19);
  check("M1", "volts", 8, 19);
  check("M4", "high", -18, -7.6);
  check("M4", "low", -18, 7.6);
  check("M2", "volts", -5.6, -8.75);
  check("M3", "volts", 2.9, -3.75);
  check("M6", "volts", 6.4, -7.2);
  check("M7", "volts", 3.3, -7.3);
});
