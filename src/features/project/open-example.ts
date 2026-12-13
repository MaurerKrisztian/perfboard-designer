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
