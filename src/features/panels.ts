import {enclosuresOf} from "../project-file/enclosure";
import {ProjectState} from "../state/ProjectState";
import {movedBuildTicks} from "../project-file/build-order";
import {editPanels, PanelEdit} from "../project-file/edit-panels";
import {BuildState} from "../state/BuildState";
import {activeLayout, boardSnapshot} from "./project/save-project";
import {layoutFromEntries} from "./layouts";
import {applyAndRecord} from "./project/undo-redo";
import type {IChange} from "../interfaces/change.interface";

// Keep the original live objects in history. Wire ends and cuts in a custom
// build order, and what's ticked off in the build guide, must move in the same undo step as the board.
export function changePanels(edit: PanelEdit): string | undefined {
  const project = boardSnapshot();
  let next;
  try {
    next = editPanels(project, edit);
  } catch (error) {
    return (error as Error).message;
  }
  const changes: IChange[] = [{type: "set", kind: "layout", from: activeLayout(), to: layoutFromEntries(next)}];
  const from = ProjectState.enclosures, to = enclosuresOf(next);
  if (JSON.stringify(from) !== JSON.stringify(to)) changes.push({type: "set", kind: "enclosure", from, to});
  if (project.build) changes.push({type: "set", kind: "build", from: BuildState.plan, to: next.build});
  const ticks = movedBuildTicks(project, next);
  if (ticks.from.length) changes.push({type: "set", kind: "build-ticks", ...ticks});
  applyAndRecord(changes.length > 1 ? {type: "batch", kind: "batch", changes} : changes[0]);
}
