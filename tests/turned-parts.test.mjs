import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/project-file/${name}.ts`);
const {computeNets} = await load("nets");
const {readProjectFile} = await load("read-project-file");
const {createRequirements, turnedParts, validateRequirements} = await load("requirements");

// Two-lead parts, one to a row between columns 5 and 9, `turned` ones with their leads swapped; the
// wires join holes; `nets` are the pins that should be joined ("R1.1").
function board({parts, wires, nets, connector}) {
  const {project} = readProjectFile({
    version: 8, board: {type: "perfboard", cols: 20, rows: 20}, wires: wires.map(([from, to]) => ({from, to})),
    placedStandardComponents: parts.map(({ref, turned, definitionId = "resistor"}, row) => ({
      ref, definitionId, instanceId: ref, from: [turned ? 9 : 5, row], to: [turned ? 5 : 9, row],
    })),
    placedAdvancedComponents: connector ? [{ref: "J1", definitionId: "screw-terminal-2", instanceId: "J1", at: connector, rotation: 0}] : [],
  });
  project.requirements = {
    ...createRequirements(project), validate: true,
    nets: nets.map((pins, i) => ({id: `net-${i}`, pins: pins.map(pin => ({componentId: pin.split(".")[0], pin: Number(pin.split(".")[1])}))})),
  };
  return project;
}
const issues = project => validateRequirements(project).issues.map(issue => issue.kind);
const rows = [0, 1, 2];
const down = (col, to = 2) => rows.slice(0, to).map(row => [[col, row], [col, row + 1]]);

test("Resistors side by side are right whichever of them are turned round", () => {
  for (let flips = 0; flips < 8; flips++) {
    const parts = rows.map(i => ({ref: `R${i}`, turned: !!(flips >> i & 1)}));
    const project = board({parts, wires: [...down(5), ...down(9)], nets: [["R0.1", "R1.1", "R2.1"], ["R0.2", "R1.2", "R2.2"]]});
    assert.deepEqual(issues(project), [], `turned: ${flips.toString(2)}`);
  }
});

test("Resistors end to end from an LED, turned round, are right, and half wired report no wrong join", () => {
  const parts = [{ref: "D0", definitionId: "led"}, {ref: "R1"}, {ref: "R2"}];
  const nets = [["D0.2", "R1.1"], ["R1.2", "R2.1"]];
  // The LED to R1's pin 2, then R1's pin 1 to R2's pin 1, or to its pin 2.
  const led = [[9, 0], [9, 1]], toPin1 = [[5, 1], [5, 2]], toPin2 = [[5, 1], [9, 2]];
  assert.deepEqual(issues(board({parts, wires: [led, toPin1], nets})), []);
  assert.deepEqual(issues(board({parts, wires: [led, toPin2], nets})), []);
  assert.deepEqual(issues(board({parts, wires: [toPin2], nets})), ["missing-connection"]);
});

test("A resistor across the wrong nets, or with both leads on one, is still wrong", () => {
  // An LED, which goes in one way only, tells the resistors' nets apart.
  const parts = [{ref: "D0", definitionId: "led"}, {ref: "R1"}, {ref: "R2"}];
  const nets = [["D0.1", "R1.1"], ["D0.2", "R1.2", "R2.1"]];
  assert.deepEqual(issues(board({parts, wires: [...down(5, 1), ...down(9, 1), [[9, 1], [5, 2]]], nets})), []);
  assert.ok(issues(board({parts, wires: [...down(5), ...down(9, 1)], nets})).includes("unexpected-connection"));
  assert.ok(issues(board({parts, wires: [...down(5, 1), ...down(9, 1), [[5, 0], [9, 0]], [[9, 1], [5, 2]]], nets})).includes("unexpected-connection"));
});

test("A connector is kept as it's saved where its neighbours can turn, or always when asked", () => {
  const project = board({parts: [{ref: "R0", turned: true}], wires: [], nets: [["J1.1", "R0.1"], ["J1.2", "R0.2"]], connector: [12, 10]});
  const [one, two] = computeNets(project).nets.flatMap(net => net.pins).filter(pin => pin.ref === "J1").sort((a, b) => a.pin - b.pin).map(pin => pin.at);
  project.wires = [{from: one, to: [5, 0]}, {from: two, to: [9, 0]}];
  for (const options of [undefined, {fixedConnectors: true}]) {
    assert.deepEqual([...turnedParts(project, computeNets(project).nets, options).keys()], ["R0"]);
  }
});
