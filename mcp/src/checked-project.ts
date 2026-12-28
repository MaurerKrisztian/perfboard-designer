import {computeNets, type LayoutKind, layoutProjectWires} from "./editor";
import {layoutSaid, layoutView} from "./layout-source";
import {HeldProject} from "./project-handles";
import {boardSummary, partCount} from "./project-summary";
import {netsReport} from "./nets-report";
import {type Problem, validateProject, type Validation} from "./validate";
import {plural} from "./text";

// What new_project, edit_project, autoplace and autoroute tell the agent after a change: whether the board is
// valid now and what's wrong, and when it's valid, its nets, so it needn't call get_nets to check
// them.
// `wiringNext`: parts have just been placed, to be wired next.
export function checkedProject(held: HeldProject, layout: LayoutKind, wiringNext = false) {
  const {expectNets} = held;
  // The build changed: the board, or the breadboard.
  const project = layoutView(held.project, layout);
  const check = validateProject(project, expectNets);
  const {ok, notes} = check;
  const checkedAgainst = [
    expectNets ? `expectNets (${plural(expectNets.length, "net")})` : undefined,
    project.requirements?.validate && !expectNets ? "saved requirements" : undefined,
  ].filter(Boolean).join("; ");
  const nets = ok ? netsReport(project, computeNets(project), layoutProjectWires(project), i => i) : undefined;
  return {
    projectId: held.id,
    revision: held.revision,
    ...layoutSaid(held.project, layout),
    board: boardSummary(project.board),
    parts: partCount(project),
    wires: project.wires.length,
    ok,
    ...(checkedAgainst ? {checkedAgainst} : {}),
    problems: wiringNext || !project.wires.length ? unwiredTogether(check, project.wires.length > 0) : check.problems,
    ...(notes.length ? {notes: `${plural(notes.length, "note")} (wires crossing and the like): validate_project lists them.`} : {}),
    ...(nets
      ? {nets: nets.nets, unconnected: nets.unconnected, ...(nets.strayWires ? {strayWires: nets.strayWires} : {})}
      : {nets: "Left out while the board has errors: fix them, or call get_nets."}),
  };
}

// Before a board is wired, everything still to be wired is a problem of its own: said in one line, so the
// others stand out.
const FEW = 3;
function unwiredTogether({problems, unwired}: Validation, begun: boolean): Problem[] {
  if (unwired.length <= FEW) return problems;
  const missing = unwired.filter(problem => problem.severity === "error").length;
  const loose = unwired.length - missing;
  const what = [missing && `${plural(missing, "net")} still to connect`, loose && `${plural(loose, "part")} with pins connected to nothing`];
  return [
    {
      severity: missing ? "error" : "warning",
      message: `${begun ? "Not all wired" : "Nothing is wired"} yet: ${what.filter(Boolean).join(", ")}. autoroute wires them (or add_wire); validate_project lists each.`,
    },
    ...problems.filter(problem => !unwired.includes(problem)),
  ];
}
