import assert from "node:assert/strict";
import {test} from "node:test";
import {example, explain, load, Simulation} from "./simulation-bench.mjs";

function demo(name) {
  const sim = new Simulation(example(name), "schematic");
  return {
    set(id, value) {
      const index = sim.circuit.controls.findIndex(control => control.id === id);
      assert.ok(index >= 0);
      sim.setControl(index, value);
    },
    run(seconds) {
      sim.advance(seconds);
      const frame = sim.frame();
      assert.deepEqual(explain(sim.circuit, frame), []);
      return frame;
    },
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
