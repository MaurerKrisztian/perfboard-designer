// Checks the demo's boards before they're filmed: compiles each sketch in projects.cjs, runs it in the
// simulator on the board as it's wired, and prints what every part says of itself.
//   node demo/series/06-microcontrollers/bench.mjs [weather parking …]
import {createRequire} from "node:module";
import {Simulation, vite, explain, load} from "../../../tests/simulation-bench.mjs";
import {program} from "../../../tests/sketch-bench.mjs";

const projects = createRequire(import.meta.url)("./projects.cjs");
const {readProjectFile} = await load("project-file/read-project-file");
const TRY = {text: {U2: {temperature: 41}}, weather: {M1: {temperature: 31.5, humidity: 70}}, parking: {M1: {distance: 20}}, radio: {RV1: {turn: 0.9}}};
const wanted = process.argv.slice(2);
let failed = false;
for (const name of Object.keys(projects).filter(n => !wanted.length || wanted.includes(n))) {
  const file = projects[name]();
  const {project} = readProjectFile(file);
  const programs = {};
  for (const {part, code} of file.programs ?? []) programs[part] = await program(code, {board: "nano"});
  const sim = new Simulation(project, "board", {programs});
  const at = Date.now();
  sim.advance(name === "text" ? 6 : 1.5);
  const slow = (Date.now() - at) / (name === "text" ? 6000 : 1500);
  const show = when => sim.statuses().forEach((says, i) => says && console.log(`  ${when} ${sim.circuit.parts[i].ref}: ${says}`));
  console.log(`${name}: ${slow.toFixed(2)} s of work for each second`);
  show("first");
  const controls = sim.circuit.controls;
  console.log("  controls:", controls.map(c => `${sim.circuit.parts[c.part].ref}.${c.id} ${c.min ?? ""}..${c.max ?? ""}`).join(", "));
  for (const [ref, set] of Object.entries(TRY[name] ?? {})) for (const [id, value] of Object.entries(set)) {
    const i = controls.findIndex(c => sim.circuit.parts[c.part].ref === ref && c.id === id);
    if (i < 0) { console.log(`  no control ${ref}.${id}`); failed = true; } else sim.setControl(i, value);
  }
  sim.advance(name === "text" ? 3 : 1);
  show("then ");
  const notices = explain(sim.circuit, sim.frame());
  if (notices.length) { failed = true; console.log("  PROBLEMS", JSON.stringify(notices)); }
}
await vite.close();
process.exit(failed ? 1 : 0);
