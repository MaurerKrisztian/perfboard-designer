import {breadboardBoard, type BreadboardSetup, BreadboardSize, DEFAULT_BREADBOARD_SIZE} from "./breadboard";
import {fileVersionFor, ProjectFile, SavedBreadboardLayout} from "./project-file";
import {placedEntries, type PlacedEntry} from "./part-plans";

// A project's circuit is built two ways: soldered on its board (a perfboard or a stripboard, the
// file's own `board`, `wires` and parts) and plugged into a breadboard (the file's `breadboard`).
// Each is a layout: a board, its wires and its parts, the same parts in both (by `instanceId`). The
// circuit they build is the project's: its schematic, its requirements, its description.
//
// Everything that reads a board reads one project file, so the breadboard is handed to it as one
// (breadboardProject()): its board, wires and parts in the file's places, the project's circuit as
// it is. A change made to that is put back with withLayout(). Pure, like the rest of
// src/project-file/.

export type LayoutKind = "board" | "breadboard";
export const LAYOUT_KINDS: readonly LayoutKind[] = ["board", "breadboard"];

// What a layout holds: its board, the notes on its holes, its wires and its parts.
export type LayoutEntries = Pick<ProjectFile, "board" | "pads" | "wires" | "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">;

// A breadboard with nothing on it, of a size, or several side by side.
export function emptyBreadboard(setup: BreadboardSetup | BreadboardSize = DEFAULT_BREADBOARD_SIZE): SavedBreadboardLayout {
  return {board: breadboardBoard(setup), pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: []};
}

// Whether a layout has anything on it: a part, a wire, a note.
export function hasLayoutItems(layout: Omit<LayoutEntries, "board">): boolean {
  return !!(layout.pads.length || layout.wires.length || layout.placedIcs.length
    || layout.placedStandardComponents.length || layout.placedAdvancedComponents.length);
}

// Prefer the populated layout. For two builds the editor can restore its last view.
export function initialLayout(project: ProjectFile, preferred: LayoutKind = "board"): LayoutKind {
  const board = !!project.board.panels || hasLayoutItems(project) || (project.board.type === "stripboard" && project.board.cuts.length > 0);
  const breadboard = project.breadboard && hasLayoutItems(project.breadboard);
  if (board && breadboard) return preferred;
  if (breadboard || (!board && project.breadboard)) return "breadboard";
  return "board";
}

// A layout's entries in a project: its board's, or its breadboard's (an empty one when it has none).
export function layoutEntries(project: ProjectFile, kind: LayoutKind): LayoutEntries {
  if (kind === "breadboard") return project.breadboard ?? emptyBreadboard();
  const {board, pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents} = project;
  return {board, pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents};
}

// A layout as a project file of its own: its board, notes, wires and parts in the file's places,
// and the project's circuit (requirements, schematic, description) and custom chips as they are. The
// board's build order is the board's alone, so the breadboard's has none; nor does a breadboard
// hold a breadboard.
export function layoutProject(project: ProjectFile, kind: LayoutKind): ProjectFile {
  if (kind === "board") return project;
  const view: ProjectFile = {...project, ...layoutEntries(project, kind)};
  delete view.build;
  delete view.enclosure;
  delete view.enclosures;
  delete view.breadboard;
  return {...view, version: fileVersionFor(view)};
}

export function breadboardProject(project: ProjectFile): ProjectFile {
  return layoutProject(project, "breadboard");
}

// The project with `kind`'s layout replaced by `entries` (a layout's project file, as
// layoutProject() gave it and a change left it): for programs that change a layout as a file.
export function withLayout(project: ProjectFile, kind: LayoutKind, entries: LayoutEntries): ProjectFile {
  const {board, pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents} = entries;
  if (kind === "board") {
    const next = {...project, board, pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents};
    return {...next, version: fileVersionFor(next)};
  }
  if (board.type !== "breadboard") throw new Error("A breadboard's layout must be on a breadboard.");
  const next = {...project, breadboard: {board, pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents}};
  return {...next, version: fileVersionFor(next)};
}

// Every part of the project by identity, on either layout: the board's first, then those only on
// the breadboard. What the schematic and the refs follow.
export function projectParts(project: ProjectFile): Map<string, PlacedEntry> {
  const parts = placedEntries(project);
  if (project.breadboard) {
    for (const [id, entry] of placedEntries(project.breadboard)) if (!parts.has(id)) parts.set(id, entry);
  }
  return parts;
}

// The parts on the other layout take the facts (ref, value, colour, pin names) the same parts have
// on layout `from`: after a change made there, so a part is one part on both. For programs that
// change a layout as a file (the editor keeps its two in step as it goes).
export function withTwinsInStep(project: ProjectFile, from: LayoutKind): ProjectFile {
  if (!project.breadboard) return project;
  const source = placedEntries(layoutEntries(project, from));
  const target = structuredClone(layoutEntries(project, from === "board" ? "breadboard" : "board"));
  let changed = false;
  const follow = (id: string | undefined, apply: (twin: PlacedEntry) => boolean) => {
    const twin = id === undefined ? undefined : source.get(id);
    if (twin && apply(twin)) changed = true;
  };
  for (const entry of target.placedIcs) {
    follow(entry.instanceId, twin => twin.kind === "ic" && twin.entry.ref !== entry.ref && !!(entry.ref = twin.entry.ref));
  }
  for (const entry of target.placedStandardComponents) {
    follow(entry.instanceId, twin => {
      if (twin.kind !== "standard-component") return false;
      const {ref, value, color} = twin.entry;
      if (entry.ref === ref && entry.value === value && entry.color === color) return false;
      entry.ref = ref;
      if (value) entry.value = value; else delete entry.value;
      if (color) entry.color = color; else delete entry.color;
      return true;
    });
  }
  for (const entry of target.placedAdvancedComponents) {
    follow(entry.instanceId, twin => {
      if (twin.kind !== "advanced-component") return false;
      const {ref, value, pinDescription} = twin.entry;
      if (entry.ref === ref && entry.value === value && JSON.stringify(entry.pinDescription) === JSON.stringify(pinDescription)) return false;
      entry.ref = ref;
      if (value) entry.value = value; else delete entry.value;
      if (pinDescription) entry.pinDescription = {...pinDescription}; else delete entry.pinDescription;
      return true;
    });
  }
  return changed ? withLayout(project, from === "board" ? "breadboard" : "board", target) : project;
}
