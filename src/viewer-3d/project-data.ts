// A project file's board and parts laid out in pixels, as the 3D builders take them. Deliberately
// decoupled from the editor's state classes: the file is read by the same pure reader the editor
// uses (src/project-file/), so the 3D board can show any project file on its own. Jumper wires are
// laid out in mm by wire-stack.ts.

import {GRID_PITCH_PX, GridPos, gridToPx} from "../project-file/grid";
import {
  ProjectFile, SavedAdvancedComponent, SavedIc, SavedStandardComponent, SavedWire, StripDirection,
} from "../project-file/project-file";
import {partList, PartListRow} from "../project-file/part-list";
import {solderPathHoles, wirePoints} from "../project-file/wire-path";
import type {CustomPartSpec} from "../parts/custom-parts";
import type {PinNames} from "../parts/pin-names";
import type {BreadboardSize} from "../project-file/breadboard";
import {boardHoles} from "../project-file/board-holes";

export type Rotation = 0 | 90 | 180 | 270;

export interface ViewerDot {
  x: number;
  y: number;
}

export type ViewerBoard =
  | {type: "perfboard"}
  | {type: "stripboard"; strips: StripDirection; cuts: {x: number; y: number}[]}
  // A solderless breadboard (src/project-file/breadboard.ts): its holes are only where it has them.
  | {type: "breadboard"; size: BreadboardSize};

// A solder path on the copper side (SavedWire.kind "solder"): its route, and every hole it covers.
export interface ViewerSolderPath {
  points: ViewerDot[];
  holes: ViewerDot[];
}

export interface ViewerIc {
  mounting?: SavedIc["mounting"];
  // What the part is called in an exported model: its ref, what it is and its value (partLabel).
  label: string;
  name: string;
  widthPin: number;
  heightPin: number;
  rotationAngle: Rotation;
  pinDescription: Record<number, string>;
  // Catalog category it was placed from; undefined in files that predate it.
  category?: string;
  left: number;
  top: number;
}

export interface ViewerStandardPart {
  label: string;
  definitionId: string;
  value?: string;
  color?: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface ViewerAdvancedPart {
  mounting?: SavedAdvancedComponent["mounting"];
  label: string;
  definitionId: string;
  // A user-made part's own definition (SavedAdvancedComponent.custom).
  custom?: CustomPartSpec;
  // This placed part's own pin names (SavedAdvancedComponent.pinDescription).
  pinDescription?: PinNames;
  value?: string;
  rotationAngle: Rotation;
  anchorX: number;
  anchorY: number;
  rows: number;
  cols: number;
}

// The board itself, in pixels: its size, type and holes.
export interface ViewerBoardLayout {
  canvasWidth: number;
  canvasHeight: number;
  board: ViewerBoard;
  dots: ViewerDot[];
}

const px = ([col, row]: GridPos) => ({x: gridToPx(col), y: gridToPx(row)});

// A part as the component list names it: "R1 Resistor 10kΩ", "U1 NE555 Timer".
const partLabel = (row: PartListRow) => [row.ref, row.part, row.value].filter(Boolean).join(" ");

/** Each part's name as the component list gives it ("R1 Resistor 10kΩ"), by ref: what an exported
 *  model calls it. */
export function partLabels(project: ProjectFile): Map<string, string> {
  return new Map(partList(project).map(row => [row.ref, partLabel(row)]));
}

/** The board's size, type and holes, in pixels. */
export function viewerBoard(project: Pick<ProjectFile, "board">): ViewerBoardLayout {
  const {cols, rows} = project.board;
  const board: ViewerBoard = project.board.type === "stripboard"
    ? {type: "stripboard", strips: project.board.strips, cuts: project.board.cuts.map(px)}
    : project.board.type === "breadboard" ? {type: "breadboard", size: project.board.size} : {type: "perfboard"};
  return {canvasWidth: cols * GRID_PITCH_PX, canvasHeight: rows * GRID_PITCH_PX, board, dots: boardHoles(project.board).map(px)};
}

/** A solder path's route and the holes it covers, in pixels. */
export function viewerSolderPath(wire: SavedWire): ViewerSolderPath {
  return {points: wirePoints(wire).map(px), holes: solderPathHoles(wire).map(px)};
}

export function viewerIc(ic: SavedIc, label = ic.ref): ViewerIc {
  const {x: left, y: top} = px(ic.at);
  return {
    label,
    name: ic.name, mounting: ic.mounting,
    // The chip body needs two pin columns to have any width.
    widthPin: Math.max(2, ic.widthPin),
    heightPin: ic.heightPin,
    rotationAngle: ic.rotation,
    pinDescription: ic.pinDescription,
    category: ic.category,
    left, top,
  };
}

export function viewerStandardPart(part: SavedStandardComponent, label = part.ref): ViewerStandardPart {
  const start = px(part.from);
  const end = px(part.to);
  return {
    label,
    definitionId: part.definitionId, value: part.value, color: part.color,
    startX: start.x, startY: start.y, endX: end.x, endY: end.y,
  };
}

export function viewerAdvancedPart(part: SavedAdvancedComponent, label = part.ref): ViewerAdvancedPart {
  const anchor = px(part.at);
  return {
    label,
    definitionId: part.definitionId, mounting: part.mounting, ...(part.custom ? {custom: part.custom} : {}),
    ...(part.pinDescription ? {pinDescription: part.pinDescription} : {}),
    value: part.value, rotationAngle: part.rotation,
    anchorX: anchor.x, anchorY: anchor.y, rows: part.rows, cols: part.cols,
  };
}
