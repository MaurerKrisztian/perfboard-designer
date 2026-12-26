import chase from "../../../examples/led-chase.json";
import theremin from "../../../examples/light-theremin.json";
import starter from "../../../examples/relay-starter.json";
import {showWorkspace} from "../schematic/workspace";
import {toggleSimulation} from "../simulation/simulate-mode";
import {SimulationState} from "../simulation/simulation-state";
import blinker from "../../../examples/perfboard-555-blinker.json";
import {LayoutState} from "../../state/LayoutState";
import {switchLayout} from "../layouts";
import {fitToScreen} from "../zoom";
import {importSharedProject} from "./current-project";

// Each opening gets its own project. Keep the layout the user was looking at,
// even if the last layout remembered in browser storage was different.
export function open555Example() {
  const layout = LayoutState.active;
  importSharedProject(blinker, "555 blinker");
  switchLayout(layout);
  fitToScreen(true);
}

export const simulationExamples = [
  {name: "LED chase", project: chase},
  {name: "Light theremin", project: theremin},
  {name: "Relay motor starter", project: starter},
];

export function runExample({name, project}: typeof simulationExamples[number]) {
  importSharedProject(project, name);
  showWorkspace("schematic");
  if (!SimulationState.on) void toggleSimulation();
}
