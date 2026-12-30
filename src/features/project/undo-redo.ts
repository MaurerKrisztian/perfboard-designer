import {HistoryState} from "../../state/HistoryState";
import {LineState} from "../../state/LineState";
import {redrawCanvas} from "../draw-canvas";
import {IChange} from "../../interfaces/change.interface";
import {ILine} from "../../interfaces/line.interface";
import {addToBoard, takeOffBoard} from "../placed-parts";
import {setBoardSetup} from "../board-type";
import {BoardState} from "../../state/BoardState";
import {ProjectState} from "../../state/ProjectState";
import {DescriptionState} from "../../state/DescriptionState";
import {BuildState} from "../../state/BuildState";
import {buildChanged} from "../build-guide";
import {moveBuildTicks} from "../build-ticks";
import {RequirementsState} from "../../state/RequirementsState";
import {SelectionState} from "../../state/SelectionState";
import {PartState} from "../../state/PartState";
import {setLinePoints} from "../line-path";
import {applyPinNames} from "../part-pin-names";
import {applyRotation} from "../part-rotation";
import {putSchematic} from "../schematic/schematic-document";
import {applyPartFacts} from "../part-facts";
import {LayoutState} from "../../state/LayoutState";
import {fitToScreen} from "../zoom";
import {replaceLayout, switchLayout, twinOf} from "../layouts";

// Where `line` is on the board: that very wire, else one running the same way between the same
// holes (the objects history holds are the ones it put on the board, so this is a fallback).
function indexOfLine(line: ILine): number {
  const same = LineState.lines.indexOf(line);
  if (same > -1) return same;
  const route = (l: ILine) => [l.start, ...(l.via ?? []), l.end];
  return LineState.lines.findIndex(l => route(l).length === route(line).length && route(l).every((dot, i) => dot === route(line)[i]));
}

export function applyAndRecord(change: IChange) {
  applyChange(change, "apply");
  HistoryState.record(change);
  redrawCanvas();
}

// "apply" replays the change as it originally happened, "revert" puts the board back the way it
// was before it. A move isn't expressible as an add or a remove, hence the direction rather than
// the change's own type driving this.
function applyChange(change: IChange, direction: "apply" | "revert") {
  if (change.kind === "batch") {
    const changes = direction === "apply" ? change.changes : [...change.changes].reverse();
    for (const item of changes) applyChange(item, direction);
    return;
  }
  if (change.kind === "ic-footprint") {
    Object.assign(change.part, direction === "apply" ? change.to : change.from);
    return;
  }
  if (change.kind === "footprint") {
    change.part.footprint = direction === "apply" ? change.to : change.from;
    return;
  }
  if (change.kind === "layout") {
    replaceLayout(direction === "apply" ? change.to : change.from, false);
    fitToScreen(true);
    return;
  }
  if (change.kind === "requirements") {
    RequirementsState.current = direction === "apply" ? change.to : change.from;
    return;
  }
  if (change.kind === "schematic") {
    putSchematic(direction === "apply" ? change.to : change.from);
    return;
  }
  if (change.kind === "part-facts") {
    const facts = direction === "apply" ? change.to : change.from;
    applyPartFacts(change.part, facts);
    // The same part on the other layout, so both stay one part whichever is open.
    const twin = twinOf(change.part);
    if (twin) applyPartFacts(twin, facts);
    return;
  }
  if (change.kind === "enclosure") {
    ProjectState.enclosures = direction === "apply" ? change.to : change.from;
    return;
  }
  if (change.kind === "description") {
    DescriptionState.current = direction === "apply" ? change.to : change.from;
    return;
  }
  if (change.kind === "build") {
    BuildState.plan = direction === "apply" ? change.to : change.from;
    buildChanged();
    return;
  }
  if (change.kind === "build-ticks") {
    if (direction === "apply") moveBuildTicks(change.from, change.to);
    else moveBuildTicks(change.to, change.from);
    return;
  }
  if (change.kind === "mounting") {
    const settings = direction === "apply" ? change.to : change.from;
    change.part.mounting = settings.mounting;
    if (change.part.kind === "advanced-component") change.part.upright = settings.upright;
    buildChanged();
    return;
  }
  if (change.kind === "pin-names") {
    const names = direction === "apply" ? change.to : change.from;
    applyPinNames(change.part, names);
    const twin = twinOf(change.part);
    if (twin?.kind === "advanced-component") applyPinNames(twin, names);
    return;
  }
  if (change.kind === "board") {
    setBoardSetup(direction === "apply" ? change.to : change.from);
    return;
  }
  if (change.kind === "hole-names") {
    BoardState.holeNames = direction === "apply" ? change.to : change.from;
    return;
  }

  if (change.kind === "cut") {
    change.dot.cut = direction === "apply" ? change.cut : !change.cut;
    return;
  }

  if (change.type === "move") {
    const dots = direction === "apply" ? change.to : change.from;
    if (change.kind === "line") setLinePoints(change.line, dots);
    else change.part.setAnchorDots(dots);
    return;
  }

  if (change.type === "rotate") {
    applyRotation(change.part, direction === "apply" ? change.to : change.from);
    return;
  }

  if (change.type === "replace") {
    const [gone, back] = direction === "apply" ? [change.removed, change.added] : [change.added, change.removed];
    // Back where the first of them was, so a reshaped wire keeps its place in the drawing order.
    let at = LineState.lines.length;
    for (const line of gone) {
      const index = indexOfLine(line);
      if (index < 0) continue;
      LineState.lines.splice(index, 1);
      at = Math.min(at, index);
    }
    LineState.lines.splice(at, 0, ...back);
    return;
  }

  const add = (change.type === "add") === (direction === "apply");
  if (change.kind === "line") {
    if (add) {
      LineState.lines.push(change.line);
    } else {
      const index = indexOfLine(change.line);
      if (index > -1) LineState.lines.splice(index, 1);
    }
  } else if (add) {
    addToBoard(change.part);
  } else {
    takeOffBoard(change.part);
  }
}

// Undoing or redoing can take selected parts and wires off the board: they leave the selection,
// and the rest of it stays.
function dropGoneFromSelection() {
  if (!SelectionState.parts.length && !SelectionState.lines.length) return;
  const parts = SelectionState.parts.filter(part => PartState.parts.includes(part));
  const lines = SelectionState.lines.filter(line => LineState.lines.includes(line));
  if (parts.length + lines.length !== SelectionState.parts.length + SelectionState.lines.length) SelectionState.select(parts, lines);
}

// A change made on the other layout (the board's while the breadboard is open, or the other way
// round) is undone or redone there: that layout opens first, so what changes is on screen.
function openLayoutOf(index: number) {
  const layout = HistoryState.layouts[index];
  if (layout && layout !== LayoutState.active) switchLayout(layout);
}

export function undo(){
  if(HistoryState.changeIndex >= 0){
    const change = HistoryState.changes[HistoryState.changeIndex];
    openLayoutOf(HistoryState.changeIndex);
    applyChange(change, "revert");
    HistoryState.changeIndex--;
    dropGoneFromSelection();
    redrawCanvas();
  }
}

export function redo(){
  if(HistoryState.changeIndex < HistoryState.changes.length - 1){
    HistoryState.changeIndex++;
    const change = HistoryState.changes[HistoryState.changeIndex];
    if (change == undefined){
      return;
    }
    openLayoutOf(HistoryState.changeIndex);
    applyChange(change, "apply");
    dropGoneFromSelection();
    redrawCanvas();
  }
}

// Whether there's a change to undo or redo (the buttons are greyed out otherwise).
export function canUndo(): boolean {
  return HistoryState.changeIndex >= 0;
}

export function canRedo(): boolean {
  return HistoryState.changeIndex < HistoryState.changes.length - 1;
}
