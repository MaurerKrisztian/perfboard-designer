import {computeNets, type LayoutKind, layoutProjectWires} from "./editor";
import {layoutView} from "./layout-source";
import {HeldProject} from "./project-handles";
import {boardSummary, partCount} from "./project-summary";
import {netsReport} from "./nets-report";
import {validateProject} from "./validate";
import {plural} from "./text";

// What new_project, edit_project, autoplace and autoroute tell the agent after a change: whether the board is
// valid now and what's wrong, and when it's valid, its nets, so it needn't call get_nets to check
// them.
export function checkedProject(held: HeldProject, layout: LayoutKind = "board") {
  const {expectNets} = held;
  // The build changed: the board, or the breadboard.
  const project = layoutView(held.project, layout);
  const {ok, problems, notes} = validateProject(project, expectNets);
  const checkedAgainst = [
    expectNets ? `expectNets (${plural(expectNets.length, "net")})` : undefined,
    project.requirements?.validate && !expectNets ? "saved requirements" : undefined,
  ].filter(Boolean).join("; ");
  const nets = ok ? netsReport(project, computeNets(project), layoutProjectWires(project), i => i) : undefined;
  return {
    projectId: held.id,
    revision: held.revision,
    ...(layout === "breadboard" ? {layout} : {}),
    board: boardSummary(project.board),
    parts: partCount(project),
    wires: project.wires.length,
    ok,
    ...(checkedAgainst ? {checkedAgainst} : {}),
    problems,
    ...(notes.length ? {notes: `${plural(notes.length, "note")} (wires crossing and the like): validate_project lists them.`} : {}),
    ...(nets
      ? {nets: nets.nets, unconnected: nets.unconnected, ...(nets.strayWires ? {strayWires: nets.strayWires} : {})}
      : {nets: "Left out while the board has errors: fix them, or call get_nets."}),
  };
}
