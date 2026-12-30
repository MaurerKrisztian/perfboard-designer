import {savedEnclosures} from "../../project-file/enclosure";
import {withPanelCuts} from "../../project-file/panels";
import {DotState} from "../../state/DotState";
import {LineState} from "../../state/LineState";
import {PartState} from "../../state/PartState";
import {Canvas} from "../../state/Canvas";
import {Ic} from "../ic";
import type {PlacedStandardComponent} from "../standard-components/placed-standard-component";
import type {PlacedAdvancedComponent} from "../advanced-components/placed-advanced-component";
import {fileVersionFor, ProjectFile, projectIcEntries, SavedBoard, SavedBreadboardLayout, SavedPad, SavedWire} from "../../project-file/project-file";
import {holesAlong, toGridPos} from "../../project-file/grid";
import {BoardState} from "../../state/BoardState";
import {LayoutContents, LayoutState} from "../../state/LayoutState";
import {hasLayoutItems, LayoutEntries} from "../../project-file/layouts";
import {breadboardBoard, DEFAULT_BREADBOARD_SIZE} from "../../project-file/breadboard";
import {partRefs, savedPrograms} from "../../project-file/programs";
import {ProjectState} from "../../state/ProjectState";
import {DescriptionState} from "../../state/DescriptionState";
import {BuildState} from "../../state/BuildState";
import {ProgramState} from "../../state/ProgramState";
import {RequirementsState} from "../../state/RequirementsState";
import {SchematicState} from "../../state/SchematicState";
import type {ILine} from "../../interfaces/line.interface";
import {reportUsage} from "../analytics";

// Downloads are named after the project (the open one by default), minus characters file systems
// don't allow.
export function downloadFileName(extension: string, projectName = ProjectState.current?.name): string {
  const name = (projectName ?? "").replace(/[\\/:*?"<>|]+/g, "-").trim();
  return `${name || "perfboard-project"}.${extension}`;
}

export function downloadProjectFile(json: string, projectName?: string) {
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", "data:text/json;charset=utf-8," + encodeURIComponent(json));
  downloadAnchorNode.setAttribute("download", downloadFileName("json", projectName));
  document.body.appendChild(downloadAnchorNode); // required for firefox
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
  reportUsage({name: "export", export_format: "project"});
}

// File → Save Project to File: the board as a project file, named after the project.
export function saveProjectToFile() {
  downloadProjectFile(JSON.stringify(getSaveJson()));
}

// A stripboard lists its cuts. A perfboard has none to list: cuts made while the board was a
// stripboard stay on the dots, but they mean nothing on a perfboard, so they aren't saved. A
// breadboard's size says its grid.
function savedBoard(layout: LayoutContents): SavedBoard {
  if (layout.setup.type === "breadboard") return breadboardBoard(layout.breadboard, layout.offBoardSpace);
  const cols = holesAlong(layout.gridWidth);
  const rows = holesAlong(layout.gridHeight);
  const space = layout.offBoardSpace ? {offBoardSpace: layout.offBoardSpace} : {};
  if (layout.setup.panels) {
    const cuts = layout.dots.filter(dot => dot.cut).map(toGridPos);
    return {type: "perfboard", cols, rows, ...space, panels: withPanelCuts(layout.setup.panels, cuts)};
  }
  const appearance = layout.setup.appearances[layout.setup.type];
  const details = {
    ...(layout.holeNames ? {holeNames: {...layout.holeNames}} : {}),
    appearance: {...appearance},
  };
  if (layout.setup.type !== "stripboard") return {type: "perfboard", cols, rows, ...space, ...details};
  const cuts = layout.dots.filter(dot => dot.cut).map(toGridPos);
  return {type: "stripboard", cols, rows, ...space, ...details, strips: layout.setup.strips, cuts};
}

// Holes with a note.
function savedPads(layout: LayoutContents): SavedPad[] {
  return layout.dots.flatMap(dot => dot.description?.trim() ? [{at: toGridPos(dot), note: dot.description}] : []);
}

// A wire's entry in the project file.
export function savedWire(line: ILine): SavedWire {
  return {
    from: toGridPos(line.start),
    to: toGridPos(line.end),
    ...(line.via?.length ? {via: line.via.map(toGridPos)} : {}),
    ...(line.kind === "solder" ? {kind: "solder" as const} : {
      ...(line.color ? {color: line.color} : {}),
      ...(line.width ? {width: line.width} : {}),
      ...(line.side === "bottom" ? {side: "bottom" as const} : {}),
    }),
  };
}

// The layout being edited, as the editor's state holds it.
export function activeLayout(): LayoutContents {
  return {
    setup: BoardState.setup, breadboard: BoardState.breadboard, offBoardSpace: BoardState.offBoardSpace,
    ...(BoardState.holeNames ? {holeNames: BoardState.holeNames} : {}),
    gridWidth: Canvas.gridWidth, gridHeight: Canvas.gridHeight,
    dots: DotState.dots, lines: LineState.lines, parts: PartState.parts,
  };
}

// A layout's entries in the project file. The file keeps one array per kind of part. The parts
// are grouped by kind in the same order, so each array comes out in the order it was loaded and drawn.
export function savedLayout(layout: LayoutContents): LayoutEntries {
  const parts = layout.parts;
  return {
    board: savedBoard(layout),
    pads: savedPads(layout),
    wires: layout.lines.map(savedWire),
    placedIcs: parts.filter((p): p is Ic => p.kind === "ic").map(p => p.serialize()),
    placedStandardComponents: parts
      .filter((p): p is PlacedStandardComponent => p.kind === "standard-component").map(p => p.serialize()),
    placedAdvancedComponents: parts
      .filter((p): p is PlacedAdvancedComponent => p.kind === "advanced-component").map(p => p.serialize()),
  };
}

// The project's own, whichever layout is open: its circuit (requirements, schematic) and its
// description.
function circuit() {
  const requirements = RequirementsState.current;
  const description = DescriptionState.current;
  const schematic = SchematicState.current;
  return {
    ...(requirements ? {requirements} : {}),
    ...(description ? {description} : {}),
    ...(schematic ? {schematic} : {}),
  };
}

// Use only the layouts and circuit going into this file when checking the catalog's links.
function asProject(entries: LayoutEntries, withBuild: boolean, breadboard?: SavedBreadboardLayout): ProjectFile {
  const build = withBuild ? BuildState.plan : undefined;
  const project = {
    ...circuit(),
    ...(build ? {build} : {}),
    ...(withBuild ? savedEnclosures(entries.board, ProjectState.enclosures) : {}),
    ...entries,
    ...(breadboard ? {breadboard} : {}),
  };
  return {
    version: fileVersionFor(project),
    ...project,
    customIcs: projectIcEntries(Ic.customIcEntries(), project),
  };
}

// Whether a breadboard is worth keeping in the file: something on it, or a size or space other
// than a new one's.
function keepsBreadboard(entries: LayoutEntries): boolean {
  const board = entries.board;
  return hasLayoutItems(entries) || (board.type === "breadboard" && (!!board.arrangement || board.size !== DEFAULT_BREADBOARD_SIZE || !!board.offBoardSpace));
}

// The open project as its file: the board (the layout open, or the one waiting while the
// breadboard is), and its breadboard, when it has one worth keeping. What's saved, shared and
// downloaded.
export function getSaveJson(): ProjectFile {
  const active = savedLayout(activeLayout());
  const held = LayoutState.held && savedLayout(LayoutState.held);
  const board = LayoutState.active === "board" || !held ? active : held;
  const breadboard = LayoutState.active === "breadboard" ? active : held;
  const second = breadboard && breadboard !== board && breadboard.board.type === "breadboard" && keepsBreadboard(breadboard)
    ? {...breadboard, board: breadboard.board} : undefined;
  const project = asProject(board, true, second);
  // Only a full project carries source code. Drawing, routing and net checks use boardSnapshot()
  // and should not have to process a large sketch on each redraw or keystroke.
  if (ProgramState.programs.size) {
    const programs = savedPrograms(ProgramState.programs, partRefs(project));
    if (programs) {
      project.programs = programs;
      project.version = fileVersionFor(project);
    }
  }
  return project;
}

// The layout open as a project file of its own (layouts.ts's layoutProject()): the board or the
// breadboard, with the project's circuit. What's drawn, and what the nets, the checks, the ratsnest
// and the autorouter read.
export function boardSnapshot(): ProjectFile {
  return asProject(savedLayout(activeLayout()), LayoutState.active === "board");
}
