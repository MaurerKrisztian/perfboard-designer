import {previewDot} from "../spacer-mounts";
import type {BoardItem} from "../../board-render";
import type {BoardLabel, BoardMarks, PinLabel} from "../../viewer-3d/board-editor-3d";
import {GridPos, gridToPx, toGridPos, wireGridPos} from "../../project-file/grid";
import {partList, PartListRow} from "../../project-file/part-list";
import {partPins, PartPins} from "../../project-file/pin-positions";
import type {ProjectFile, SavedWire} from "../../project-file/project-file";
import {smdPackageOf} from "../../parts/component-definitions";
import {advancedDefinitionFor} from "../../parts/custom-parts";
import {DotState} from "../../state/DotState";
import {GridConfig} from "../../state/GridConfig";
import {SelectionState} from "../../state/SelectionState";
import {ToolState} from "../../state/ToolState";
import {ViewState} from "../../state/ViewState";
import type {IDot} from "../../interfaces/dot.interface";
import {editorView} from "../board-canvas/editor-view";
import {behaviorOf} from "../tools";
import {REFUSED_COLOR} from "../tools/tool";
import {isDragging} from "../component-drag";
import {wireDragFrom, wireDragKind, wireDragRoute} from "../wire-drag";
import {isReshaping} from "../wire-reshape";
import {isBoxSelecting, selectionBox} from "../box-select";
import {linePoints} from "../line-path";
import {pickToMark} from "./board-3d-input";
import type {BuildDrawing} from "../build-guide";
import {isSolderPath, solderPathHoles} from "../../project-file/wire-path";
import {SELECT_COLOR} from "../../viewer-3d/board-marks";

// What the editor marks on the 3D board: the flat board's marks (editorView: the selection, the
// hole and wire under the pointer, a placement's first click, the lit net, the ratsnest), the part
// under the pointer (which the flat board leaves to the cursor), and the active tool's preview as
// data (ToolBehavior.preview) rather than a drawing: the part about to be placed, the wire being
// drawn, the hole it acts on.

const sameWire = (a: SavedWire, b: SavedWire) => JSON.stringify(a) === JSON.stringify(b);

function route(points: IDot[], kind: "wire" | "solder", ringEnd: boolean): BoardMarks["route"] {
  return {
    points: points.map(wireGridPos), kind, ringEnd,
    ...(kind === "wire" ? {color: ToolState.activeWireColor || "#3b82f6", width: ToolState.selectedWireWidth} : {}),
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
    ...(view.seeThrough ? {seeThrough: view.seeThrough} : {}),
    ...(view.ratsnest ? {ratsnest: view.ratsnest} : {}),
  };

  // What the tool would do at the hole under the pointer, or the wire being dragged out.
  const dot = previewDot();
  const dragFrom = wireDragFrom();
  if (dragFrom) {
    if (dot && dot !== dragFrom) marks.route = route(wireDragRoute(dot), wireDragKind(), false);
  } else if (dot && !bodyUnder) {
    const preview = behaviorOf(tool).preview?.(tool, dot);
    if (preview?.parts) marks.ghosts = preview.parts;
    if (preview?.route) marks.route = route(preview.route.points, preview.route.kind, preview.route.ringEnd);
    if (preview?.ring) marks.rings = [{at: preview.ring.dot.mount?.center ?? toGridPos(preview.ring.dot), color: preview.ring.color}];
    if (preview?.inTheWay?.length) marks.rings = [...(marks.rings ?? []), ...preview.inTheWay.map(at => ({at, color: REFUSED_COLOR}))];
  }

  // A surface-mount part is under the board, so from above it's seen through it, a little off its pads
  // at an angle: the pads of one selected or about to be placed are ringed, as on the flat board.
  if (!ViewState.board3dFromBelow) {
    const selected = new Set((view.selected ?? []).flatMap(item => item.kind === "part" ? [item.ref] : []));
    const shown = [
      ...project.placedStandardComponents.filter(entry => selected.has(entry.ref)),
      ...(marks.ghosts ?? []).flatMap(part => part.kind === "standard-component" ? [part.entry] : []),
    ];
    const pads = shown.filter(entry => smdPackageOf(entry.definitionId)).flatMap(entry => [entry.from, entry.to]);
    // Under the tool's own ring, which says when a part can't go there.
    if (pads.length) marks.rings = [...pads.map(at => ({at, color: SELECT_COLOR})), ...(marks.rings ?? [])];
  }

  const box = selectionBox();
  if (box) marks.box = box;
  // The one selected wire's handles, to bend it by.
  const line = SelectionState.line;
  if (line && tool.kind === "select") marks.handles = linePoints(line).map(wireGridPos);
  return marks;
}

// Build mode's step on the 3D board: what it still has to do lit up as the selection is, with a ring
// on every hole it's soldered into, the thing pointed at lit as a hovered one, and what's coming
// see-through when it's asked for.
export function buildMarks3d(drawing: BuildDrawing): BoardMarks {
  const {project, build} = drawing;
  const pins = new Map(partPins(project).map(part => [part.ref, part.pins.map(pin => pin.at)]));
  const holes = build.todo.flatMap((item): GridPos[] => {
    if (item.kind === "hole") return [item.at];
    if (item.kind === "part") return pins.get(item.ref) ?? [];
    const wire = project.wires[item.index];
    return !wire ? [] : isSolderPath(wire) ? solderPathHoles(wire) : [wire.from, wire.to];
  });
  return {
    selected: build.todo.filter(item => item.kind !== "hole"),
    ...(build.focus ? {hovered: [build.focus]} : {}),
    rings: holes.map(at => ({at, color: SELECT_COLOR})),
    ...(drawing.ghosts?.parts.length ? {ghosts: drawing.ghosts.parts} : {}),
  };
}

/** Whose pins' names the 3D board shows, and which pin is under the pointer. */
export interface PinFocus {
  // The part the pointer rests on: the part seen under it, or the one with a pin in the hole under
  // it (from below the board too, where only its solder joints show).
  hovered?: string;
  // The one part selected, or the part with a pin in the one hole selected.
  selected?: string;
  // The pin under the pointer, of either.
  pin?: {ref: string; pin: number};
}

// The tools that work on pins (to pick parts up, wire them or ask for connections between them):
// with these, the pins of the part the pointer rests on are named.
const PIN_TOOLS = new Set(["select", "wire", "solder", "required-net"]);

const sameHole = (a: GridPos, b: GridPos) => a[0] === b[0] && a[1] === b[1];

// The hole a point of the board (drawing px) is on, if it's near enough one to be hovered.
function holeAt(point: {x: number; y: number} | undefined): GridPos | undefined {
  if (!point) return undefined;
  const at = toGridPos(point);
  const off = Math.hypot(point.x - gridToPx(at[0]), point.y - gridToPx(at[1]));
  return off < GridConfig.dotSelectionRadius ? at : undefined;
}

// The 3D board can't show a pin's name the way the flat board prints it, so it names the pins of
// the part the pointer rests on, and of the selected part, by the pins: board-labels.ts.
export function pinFocus3d(project: ProjectFile): PinFocus {
  let parts: PartPins[] | undefined;
  const partWithPinAt = (at: GridPos | undefined) => {
    if (!at) return undefined;
    for (const part of parts ??= partPins(project)) {
      const pin = part.pins.find(p => sameHole(p.at, at));
      if (pin) return {ref: part.ref, pin: pin.pin};
    }
    return undefined;
  };
  const focus: PinFocus = {};
  const selectedDot = SelectionState.dot;
  focus.selected = SelectionState.part?.ref ?? partWithPinAt(selectedDot && toGridPos(selectedDot))?.ref;
  // Not while something's being moved or a box drawn: only what's selected.
  if (!PIN_TOOLS.has(ToolState.active.kind) || isDragging() || isReshaping() || isBoxSelecting()) return focus;
  const pick = pickToMark();
  const seenPart = pick?.hit?.item.kind === "part" ? pick.hit.item.ref : undefined;
  // The hole under the pointer: the one the editor hovers, else (a wire over it, as a solder path
  // covers joints from below) the hole of the board's face under the pointer, where no part is seen.
  const pin = partWithPinAt(DotState.hoverHole && toGridPos(DotState.hoverHole)) ?? (seenPart ? undefined : partWithPinAt(holeAt(pick?.board)));
  focus.hovered = seenPart ?? pin?.ref;
  if (pin && (pin.ref === focus.hovered || pin.ref === focus.selected)) focus.pin = pin;
  return focus;
}

// Whether a fixed-pin part is a pin block (a header): its pins are named only where it names them.
function isPinBlock(project: ProjectFile, ref: string): boolean {
  const entry = project.placedAdvancedComponents.find(part => part.ref === ref);
  return !!entry && !!advancedDefinitionFor(entry)?.perPinIcon;
}

// A pin's name as the flat board prints it by the pin: a chip's number with its name ("6 THRESH"),
// a part's pin name or else its number, but a pin block's only where it's named, and a two-lead
// part's only for a polarized one ("K", "+").
function pinText(project: ProjectFile, part: PartPins, label: string | undefined, pin: number): Pick<PinLabel, "text" | "number"> | undefined {
  const name = label?.trim();
  if (part.kind === "ic") return name ? {text: name, number: String(pin)} : {text: String(pin)};
  if (part.kind === "standard-component" || isPinBlock(project, part.ref)) return name ? {text: name} : undefined;
  return {text: name || String(pin)};
}

/** The pins to name on the 3D board: the selected part's at once, the part under the pointer's once
 *  the pointer has rested on it a moment (board-labels.ts), the pin under the pointer standing out. */
export function pinLabels3d(project: ProjectFile, focus: PinFocus): PinLabel[] {
  const refs = [focus.selected, focus.hovered].filter((ref, i, all): ref is string => !!ref && all.indexOf(ref) === i);
  if (!refs.length) return [];
  const parts = partPins(project);
  const labels: PinLabel[] = [];
  for (const ref of refs) {
    const part = parts.find(p => p.ref === ref);
    if (!part?.known) continue;
    for (const {pin, label, at} of part.pins) {
      const text = pinText(project, part, label, pin);
      if (!text) continue;
      const strong = focus.pin?.ref === ref && focus.pin.pin === pin;
      labels.push({ref, pin, at, ...text, ...(strong ? {strong} : {}), ...(ref !== focus.selected ? {waits: true} : {})});
    }
  }
  return labels;
}

// Each part's name and value over it while the board bar's Labels is on ("R1 10kΩ"), and the part
// under the pointer's in full ("R1 Resistor 10kΩ"), standing out, whether Labels is on or not: at
// once for a part whose body is lit up there, with its pins' names for one the pointer rests on by a
// pin (from below, by a joint: the only way to tell whose it is).
export function labels3d(project: ProjectFile, marks: BoardMarks, focus: PinFocus = {}): BoardLabel[] {
  const hovered = marks.hovered?.find(item => item.kind === "part");
  const bodyRef = hovered?.kind === "part" ? hovered.ref : undefined;
  const pinRef = focus.hovered !== bodyRef ? focus.hovered : undefined;
  if (!ViewState.showPartLabels && !bodyRef && !pinRef) return [];
  const rows = partList(project);
  const full = (row: PartListRow): BoardLabel => ({
    ref: row.ref, text: [row.ref, row.part, row.value].filter(Boolean).join(" "), strong: true, ...(row.ref === pinRef ? {waits: true} : {}),
  });
  const named = (ref: string) => ref === bodyRef || ref === pinRef;
  if (!ViewState.showPartLabels) return rows.filter(row => named(row.ref)).map(full);
  return rows.map(row => named(row.ref) ? full(row) : {ref: row.ref, text: [row.ref, row.value].filter(Boolean).join(" ")});
}
