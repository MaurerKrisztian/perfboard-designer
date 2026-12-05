import type {BoardItem} from "../../board-render";
import type {BoardLabel, BoardMarks} from "../../viewer-3d/board-editor-3d";
import {toGridPos} from "../../project-file/grid";
import {partList, PartListRow} from "../../project-file/part-list";
import type {ProjectFile, SavedWire} from "../../project-file/project-file";
import {DotState} from "../../state/DotState";
import {SelectionState} from "../../state/SelectionState";
import {ToolState} from "../../state/ToolState";
import {ViewState} from "../../state/ViewState";
import type {IDot} from "../../interfaces/dot.interface";
import {editorView} from "../board-canvas/editor-view";
import {behaviorOf} from "../tools";
import {isDragging} from "../component-drag";
import {wireDragFrom, wireDragKind, wireDragRoute} from "../wire-drag";
import {isReshaping} from "../wire-reshape";
import {selectionBox} from "../box-select";
import {linePoints} from "../line-path";
import {pickToMark} from "./board-3d-input";

// What the editor marks on the 3D board: the flat board's marks (editorView: the selection, the
// hole and wire under the pointer, a placement's first click, the lit net, the ratsnest), the part
// under the pointer (which the flat board leaves to the cursor), and the active tool's preview as
// data (ToolBehavior.preview) rather than a drawing: the part about to be placed, the wire being
// drawn, the hole it acts on.

const sameWire = (a: SavedWire, b: SavedWire) => JSON.stringify(a) === JSON.stringify(b);

function route(points: IDot[], kind: "wire" | "solder", ringEnd: boolean): BoardMarks["route"] {
  return {
    points: points.map(toGridPos), kind, ringEnd,
    ...(kind === "wire" ? {color: ToolState.activeWireColor || "#3b82f6", width: ToolState.selectedWireWidth || 4} : {}),
  };
}

export function marks3d(project: ProjectFile): BoardMarks {
  const view = editorView(project);
  const tool = ToolState.active;
  const picking = tool.kind === "select" || tool.kind === "eraser";
  const hit = pickToMark()?.hit;
  // A part's body under the pointer lights up, as a click there would select or erase it; the
  // hole under it isn't what a click hits, so it isn't ringed.
  const bodyUnder = picking && hit?.item.kind === "part" && !hit.pin && !isDragging() && !wireDragFrom() && !isReshaping()
    ? hit.item.ref : undefined;
  const hovered: BoardItem[] = (view.hovered ?? []).filter(item => !(bodyUnder && item.kind === "hole"));
  if (bodyUnder) hovered.push({kind: "part", ref: bodyUnder});

  const marks: BoardMarks = {
    selected: view.selected,
    hovered,
    hoverTone: tool.kind === "eraser" ? "erase" : "select",
    ...(view.startHole ? {startHole: view.startHole} : {}),
    ...(view.highlight ? {
      highlight: {
        holes: view.highlight.holes,
        wires: project.wires.flatMap((wire, index) => view.highlight?.wires.some(lit => sameWire(lit, wire)) ? [index] : []),
      },
    } : {}),
    ...(view.ratsnest ? {ratsnest: view.ratsnest} : {}),
  };

  // What the tool would do at the hole under the pointer, or the wire being dragged out.
  const dot = DotState.hoverDot;
  const dragFrom = wireDragFrom();
  if (dragFrom) {
    if (dot && dot !== dragFrom) marks.route = route(wireDragRoute(dot), wireDragKind(), false);
  } else if (dot && !bodyUnder) {
    const preview = behaviorOf(tool).preview?.(tool, dot);
    if (preview?.parts) marks.ghosts = preview.parts;
    if (preview?.route) marks.route = route(preview.route.points, preview.route.kind, preview.route.ringEnd);
    if (preview?.ring) marks.rings = [{at: toGridPos(preview.ring.dot), color: preview.ring.color}];
  }

  const box = selectionBox();
  if (box) marks.box = box;
  // The one selected wire's handles, to bend it by.
  const line = SelectionState.line;
  if (line && tool.kind === "select") marks.handles = linePoints(line).map(toGridPos);
  return marks;
}

// Each part's name and value over it while the board bar's Labels is on ("R1 10kΩ"), and the part
// under the pointer's in full ("R1 Resistor 10kΩ"), standing out, whether Labels is on or not.
export function labels3d(project: ProjectFile, marks: BoardMarks): BoardLabel[] {
  const hovered = marks.hovered?.find(item => item.kind === "part");
  const hoveredRef = hovered?.kind === "part" ? hovered.ref : undefined;
  if (!ViewState.showPartLabels && !hoveredRef) return [];
  const rows = partList(project);
  const full = (row: PartListRow) => [row.ref, row.part, row.value].filter(Boolean).join(" ");
  if (!ViewState.showPartLabels) {
    const row = rows.find(r => r.ref === hoveredRef);
    return row ? [{ref: row.ref, text: full(row), strong: true}] : [];
  }
  return rows.map(row => row.ref === hoveredRef
    ? {ref: row.ref, text: full(row), strong: true}
    : {ref: row.ref, text: [row.ref, row.value].filter(Boolean).join(" ")});
}
