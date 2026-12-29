import {showWorkspace} from "../schematic/workspace";
import {toggleSimulation} from "../simulation/simulate-mode";
import {SimulationState} from "../simulation/simulation-state";
import blinker from "../../../examples/perfboard-555-blinker.json";
import {hasLayoutItems, initialLayout} from "../../project-file/layouts";
import {LayoutState} from "../../state/LayoutState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {switchLayout} from "../layouts";
import {fitToScreen} from "../zoom";
import {importSharedProject} from "./current-project";
import type {ExampleProject} from "./example-projects";

// Each opening gets its own project. Keep the layout the user was looking at,
// even if the last layout remembered in browser storage was different.
export function open555Example() {
  const layout = LayoutState.active;
  importSharedProject(blinker, "555 blinker");
  switchLayout(layout);
  fitToScreen(true);
}

/** The example projects, loaded when they're first asked for. */
export const loadExampleProjects = () => import("./example-projects");

/** Opens a copy of an example as a new project, on the side that was showing if the example has it. */
export function openExample({name, saved, project}: ExampleProject) {
  const layout = initialLayout(project, LayoutState.active);
  importSharedProject(saved, name);
  switchLayout(layout);
  const built = hasLayoutItems(project) || !!project.breadboard;
  if (!built) showWorkspace("schematic");
  else if (!project.schematic && WorkspaceState.layout !== "split") showWorkspace("board");
  fitToScreen(true);
}

/** Opens a copy of an example and runs it: its schematic, or its board if it has none or runs a program, whose
 *  screens and lights show best there. */
export function runExample(example: ExampleProject) {
  openExample(example);
  if (example.project.schematic && !example.project.programs?.length) showWorkspace("schematic");
  if (!SimulationState.on) void toggleSimulation();
}
