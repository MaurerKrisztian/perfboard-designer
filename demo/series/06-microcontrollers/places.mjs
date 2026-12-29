// Writes places.json: where each control of the demo's boards is worked (a knob's middle, a keypad's keys), in holes
// from the top left, by the simulator's own reckoning. Run it again after moving a part:
//   node demo/series/06-microcontrollers/places.mjs
import {createRequire} from "node:module";
import {writeFileSync} from "node:fs";
import {Simulation, vite, load} from "../../../tests/simulation-bench.mjs";

const projects = createRequire(import.meta.url)("./projects.cjs");
const {readProjectFile} = await load("project-file/read-project-file");
const {simulationScene} = await load("simulation-view/index");
const {gridToPx} = await load("project-file/grid");
const step = gridToPx(1) - gridToPx(0);
const round = px => Math.round((px - gridToPx(0)) / step * 100) / 100;
const places = {};
for (const name of Object.keys(projects)) {
  const {project} = readProjectFile(projects[name]());
  const {circuit} = new Simulation(project, "board", {programs: {}});
  places[name] = {};
  for (const {control, at} of simulationScene(project, circuit).controls) {
    const {part, id} = circuit.controls[control];
    places[name][`${circuit.parts[part].ref}.${id}`] = [round(at.x), round(at.y)];
  }
}
writeFileSync(new URL("./places.json", import.meta.url), JSON.stringify(places, null, 1).replace(/\[\s+([\d.-]+),\s+([\d.-]+)\s+\]/g, "[$1, $2]") + "\n");
console.log(JSON.stringify(places));
await vite.close();
process.exit(0);
