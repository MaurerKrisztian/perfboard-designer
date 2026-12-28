import * as z from "zod";
import {
  circuitFromBoard, type CircuitRequirements, fileVersionFor, hasLayoutItems, initialLayout, type LayoutKind, layoutEntries, layoutProject, ProjectFile, withLayout,
  withTwinsInStep,
} from "./editor";
import {plural} from "./text";
import type {GivenOp} from "./edit-ops";
import type {OtherLayout} from "./edit-project";

// Which of a project's two builds a tool works on: its board (the perfboard or stripboard it's
// soldered on, the file's own) or its breadboard (format version 16, the file's `breadboard`), each
// handed to the tool as a project file of its own (layoutProject()), the project's circuit with it.
// Left out, it's the build that's been started, so an agent building on breadboards says so once.

export const layoutInput = z.enum(["board", "breadboard"]).optional()
  .describe('Which build: "board", the perfboard or stripboard it\'s soldered on, or "breadboard", the solderless breadboards it\'s tried out on: the same parts, checked against the same circuit. Left out, the one with something on it ("board" with both, or neither).');

export const layoutFor = (project: ProjectFile, given?: LayoutKind): LayoutKind => given ?? initialLayout(project);

// The build a list of ops is for, where some of them only go on one of the two: undefined where none
// says, "both" where they say both.
const BOARD_OPS: readonly GivenOp["op"][] = ["set_board", "set_panel", "add_cuts", "remove_cuts", "set_build_order"];
export function layoutOfOps(ops: readonly GivenOp[]): LayoutKind | "both" | undefined {
  const breadboard = ops.some(op => op.op === "set_breadboard");
  const board = ops.some(op => BOARD_OPS.includes(op.op) || (op.op === "add_wire" && op.solder));
  return breadboard && board ? "both" : breadboard ? "breadboard" : board ? "board" : undefined;
}

// Which build a reply is about, once a project has two, and how to go on with it where the next call
// would be about the other.
export function layoutSaid(project: ProjectFile, layout: LayoutKind): {layout?: LayoutKind; nextCalls?: string} {
  if (layout === "board" && !project.breadboard) return {};
  const usual = layoutFor(project);
  return {
    layout,
    ...(usual === layout ? {} : {nextCalls: `Pass layout "${layout}" to go on with this one: left out, tools work on the project's ${usual}.`}),
  };
}

// What render_board and show_board draw: the schematic, or a build by either name for it.
export const viewInput = z.enum(["board", "schematic", "breadboard"]).optional();
export function drawnView(project: ProjectFile, view: z.infer<typeof viewInput>, layout?: LayoutKind): "schematic" | LayoutKind | {error: string} {
  if (view && layout && view !== layout) return {error: `\`view\` "${view}" and \`layout\` "${layout}" are two pictures: give one of them.`};
  return view ?? layoutFor(project, layout);
}

// The build as a project file of its own.
export function layoutView(project: ProjectFile, layout: LayoutKind = "board"): ProjectFile {
  return layoutProject(project, layout);
}

// Each build in words: "breadboard", "perfboard".
export const buildName = (project: ProjectFile, layout: LayoutKind) => layout === "breadboard" ? "breadboard" : project.board.type;

const otherKind = (layout: LayoutKind): LayoutKind => layout === "board" ? "breadboard" : "board";

// The build to place parts on or wire, `circuit` saying so where the parts and connections it's to have
// come from the other one: a project with no circuit of its own (a schematic, required connections)
// built one way already, to build the other way, as the editor's buildOtherCircuit() takes them.
export function layoutToBuild(project: ProjectFile, layout: LayoutKind): {view: ProjectFile; circuit?: string} {
  const view = layoutView(project, layout);
  const other = layoutView(project, otherKind(layout));
  if (project.schematic || !hasLayoutItems(other)) return {view};
  const built = circuitFromBoard(other);
  const own = view.requirements;
  const plans = new Map(built.components.map(component => [component.id, component]));
  const known = new Set(own?.components.map(component => component.id));
  const components = [
    ...(own?.components ?? []).map(component => component.part ? component : {...component, ...(plans.get(component.id)?.part ? {part: plans.get(component.id)?.part} : {})}),
    ...built.components.filter(component => !known.has(component.id)),
  ];
  const nets = own?.nets.length ? own.nets : built.nets;
  if (own && nets === own.nets && components.length === own.components.length && components.every((component, i) => !component.part === !own.components[i].part)) {
    return {view};
  }
  const requirements: CircuitRequirements = {...built, ...own, components, nets};
  return {
    view: {...view, requirements, version: fileVersionFor({...view, requirements})},
    circuit: `The ${buildName(project, otherKind(layout))}'s: its ${plural(built.components.length, "part")}${
      nets === built.nets ? ` and the ${plural(nets.length, "net")} its wiring makes are` : " are"} now this project's circuit, for both builds to be checked against.`,
  };
}

// The other build, whose parts are the same parts, for applyEdits (undefined when there's none).
export function otherLayout(project: ProjectFile, layout: LayoutKind = "board"): OtherLayout | undefined {
  if (layout === "board" && !project.breadboard) return undefined;
  const other = otherKind(layout);
  return {name: buildName(project, other), parts: layoutEntries(project, other)};
}

// A build's project file, changed, put back into its project: its entries in the build's place, the
// project's circuit as the change left it, and the same parts on the other build taking the facts
// they now have.
export function withLayoutView(project: ProjectFile, layout: LayoutKind, view: ProjectFile): ProjectFile {
  if (layout === "board") return withTwinsInStep(view, "board");
  const circuit: ProjectFile = {...project, customIcs: view.customIcs};
  if (view.requirements) circuit.requirements = view.requirements; else delete circuit.requirements;
  if (view.schematic) circuit.schematic = view.schematic; else delete circuit.schematic;
  if (view.description) circuit.description = view.description; else delete circuit.description;
  const merged = withTwinsInStep(withLayout(circuit, "breadboard", view), "breadboard");
  return {...merged, version: fileVersionFor(merged)};
}
