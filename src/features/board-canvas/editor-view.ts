import type {BoardItem, BoardView} from "../../board-render";
import {toGridPos} from "../../project-file/grid";
import {DotState} from "../../state/DotState";
import {LineState} from "../../state/LineState";
import {NetHighlightState} from "../../state/NetHighlightState";
import {SelectionState} from "../../state/SelectionState";
import {SeeThroughState} from "../../state/SeeThroughState";
import {ToolState} from "../../state/ToolState";
import {ViewState} from "../../state/ViewState";
import type {ProjectFile} from "../../project-file/project-file";
import {PartState} from "../../state/PartState";
import {isSeeThrough} from "../part-see-through";
import {ratsnestView} from "../ratsnest-view";
import type {BuildDrawing} from "../build-guide";
import {BoardState} from "../../state/BoardState";

// What the editor marks on the board, for the board renderer: the selection (one item, or several
// parts and wires), what's under the pointer, a placement's first click, the net picked in the
// Nets panel (or the pins picked for a required net), the ratsnest (ratsnest-view.ts), and whether part labels and the circuit view are on. Items are named as the project file knows them (a
// part by ref, a wire by its index, a hole by its position), since that's what the renderer draws
// from.

function selectedItems(): BoardItem[] {
  const selection = SelectionState.current;
  if (selection?.kind === "dot") return [{kind: "hole", at: toGridPos(selection.dot)}];
  const parts = SelectionState.parts.map((part): BoardItem => ({kind: "part", ref: part.ref}));
  const wires = SelectionState.lines.map(line => LineState.lines.indexOf(line)).filter(index => index >= 0)
    .map((index): BoardItem => ({kind: "wire", index}));
  return [...parts, ...wires];
}

function hoveredItems(): BoardItem[] {
  const items: BoardItem[] = [];
  // Only a real hole: not the gap between boards, nor where a breadboard has none.
  if (DotState.hoverHole) items.push({kind: "hole", at: toGridPos(DotState.hoverHole)});
  const line = LineState.hoverLine ? LineState.lines.indexOf(LineState.hoverLine) : -1;
  if (line >= 0) items.push({kind: "wire", index: line});
  const glass = SeeThroughState.hovered;
  if (glass && !ViewState.board3d && isSeeThrough(glass)) items.push({kind: "part", ref: glass.ref});
  return items;
}

// In build mode (`building`, build-guide.ts) only the step's marks: nothing is selected or hovered.
export function editorView(project: ProjectFile, building?: BuildDrawing): BoardView {
  if (building) {
    return ViewState.solderSide
      ? {solderSide: true, holeLabels: true, build: building.build}
      : {style: ViewState.boardStyle, usSymbols: ViewState.usSymbols, partLabels: ViewState.showPartLabels, holeLabels: true, build: building.build};
  }
  const start = ToolState.pendingStart;
  const tool = ToolState.active;
  // While a required net's pins are being picked, they're what's lit.
  const net = tool.kind === "required-net"
    ? {holes: tool.picked.flatMap(pin => pin.at ? [pin.at] : []), wires: []}
    : NetHighlightState.current;
  const ratsnest = ratsnestView(project);
  const seeThrough = PartState.parts.filter(isSeeThrough).map(part => part.ref);
  return {
    ...(ViewState.solderSide ? {solderSide: true} : {}),
    zoom: ViewState.zoom, style: ViewState.boardStyle, usSymbols: ViewState.usSymbols,
    partLabels: ViewState.showPartLabels,
    holeLabels: true,
    ...(BoardState.offBoardSpace ? {offBoardSpace: true} : {}),
    selected: selectedItems(),
    hovered: hoveredItems(),
    ...(seeThrough.length ? {seeThrough} : {}),
    ...(start ? {startHole: toGridPos(start)} : {}),
    ...(net ? {highlight: {holes: net.holes, wires: net.wires}} : {}),
    ...(ratsnest ? {ratsnest} : {}),
  };
}
