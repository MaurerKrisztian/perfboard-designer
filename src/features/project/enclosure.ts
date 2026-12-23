import type {Enclosure} from "../../project-file/enclosure";
import {HistoryState} from "../../state/HistoryState";
import {ProjectState} from "../../state/ProjectState";
import {redrawCanvas} from "../draw-canvas";

// The entire design session is a single undo step on the project.
export function saveEnclosure(to?: Enclosure) {
  const from = ProjectState.enclosure;
  if (JSON.stringify(from) === JSON.stringify(to)) return;
  ProjectState.enclosure = to;
  HistoryState.record({type: "set", kind: "enclosure", from, to});
  redrawCanvas();
}
