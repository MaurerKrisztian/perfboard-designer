import {physicalBoard} from "../../project-file/edit-panels";
import type {GridPos} from "../../project-file/grid";
import {cornerHole} from "../../project-file/mounting-holes";
import {isOnBoard} from "../../project-file/off-board";
import {localHole} from "../../project-file/panels";
import type {Panel, ProjectFile} from "../../project-file/project-file";

// The model and the fit calculations must see the same standalone board. Cuts are
// already local. Parts, pads and wire paths use the assembly's grid. Off-board parts
// have no panel owner, and leads to another board or the case are external cables.
export function enclosureBoard(project: ProjectFile, panel: Panel) {
  const local = (at: GridPos) => localHole(panel, at);
  const on = (at: GridPos) => isOnBoard(panel, local(at));
  const external = project.wires.filter(w => on(w.from) !== on(w.to)).length;
  const board: ProjectFile = {
    version: project.version, customIcs: project.customIcs, board: physicalBoard(panel),
    pads: project.pads.filter(p => on(p.at)).map(p => ({...p, at: local(p.at)})),
    placedIcs: project.placedIcs.filter(p => on(p.at)).map(p => ({...p, at: local(p.at)})),
    placedAdvancedComponents: project.placedAdvancedComponents
      .filter(p => p.cornerMount ? cornerHole(panel, local(p.at)) : on(p.at))
      .map(p => ({...p, at: local(p.at)})),
    placedStandardComponents: project.placedStandardComponents.filter(p => on(p.from) && on(p.to))
      .map(p => ({...p, from: local(p.from), to: local(p.to)})),
    wires: project.wires.filter(w => on(w.from) && on(w.to)).map(w => ({
      ...w, from: local(w.from), to: local(w.to), ...(w.via ? {via: w.via.map(local)} : {}),
    })),
  };
  return {board, external};
}
