import * as z from "zod";
import {fileVersionFor, type LayoutKind, layoutEntries, layoutProject, ProjectFile, withLayout, withTwinsInStep} from "./editor";
import type {OtherLayout} from "./edit-project";

// Which of a project's two builds a tool works on: its board (the perfboard or stripboard it's
// soldered on, the file's own) or its breadboard (format version 16, the file's `breadboard`), each
// handed to the tool as a project file of its own (layoutProject()), the project's circuit with it.

export const layoutInput = z.enum(["board", "breadboard"]).optional()
  .describe('Which build: "board" (default), the perfboard or stripboard it\'s soldered on, or "breadboard", the solderless breadboard it\'s tried out on: the same parts (add_part by a ref placed on the other one puts that part here too), checked against the same schematic or required connections. A project without a breadboard gets an empty half-size one (set_breadboard sizes it). render_board shows where its holes are.');

// The build as a project file of its own.
export function layoutView(project: ProjectFile, layout: LayoutKind = "board"): ProjectFile {
  return layoutProject(project, layout);
}

// The other build, whose parts are the same parts, for applyEdits (undefined when there's none).
export function otherLayout(project: ProjectFile, layout: LayoutKind = "board"): OtherLayout | undefined {
  if (layout === "board" && !project.breadboard) return undefined;
  const other: LayoutKind = layout === "board" ? "breadboard" : "board";
  return {name: other === "breadboard" ? "breadboard" : project.board.type, parts: layoutEntries(project, other)};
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
