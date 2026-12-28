import {IChange} from "../interfaces/change.interface";
import type {LayoutKind} from "../project-file/layouts";
import {LayoutState} from "./LayoutState";

// The undo history: every change, in order, each with the layout it was made on when it changed
// that layout's own things (its parts, wires, holes, board), so undoing it there edits that layout
// again (undo-redo.ts). A change to the project's circuit, description or a part's facts holds on
// either layout.
export class HistoryState {
  static changes: IChange[] = [];
  static layouts: (LayoutKind | undefined)[] = [];
  static changeIndex = -1;

  // Records a change that has just been applied, dropping any redo tail past the current point.
  static record(change: IChange) {
    HistoryState.changes.splice(HistoryState.changeIndex + 1);
    HistoryState.layouts.splice(HistoryState.changeIndex + 1);
    HistoryState.changes.push(change);
    HistoryState.layouts.push(changesLayout(change) ? LayoutState.active : undefined);
    HistoryState.changeIndex++;
  }

  // For when the board is replaced wholesale: the recorded changes point at parts and dots that
  // are no longer on it, so replaying them would corrupt the new board.
  static clear() {
    HistoryState.changes = [];
    HistoryState.layouts = [];
    HistoryState.changeIndex = -1;
  }
}

// Whether a change is to a layout's own things: its parts and wires coming and going or moving, its
// holes' cuts, its board's setup or hole names. (Facts of a part, the same on both layouts, aren't.)
function changesLayout(change: IChange): boolean {
  if (change.kind === "batch") return change.changes.some(changesLayout);
  if (change.kind === "layout" || change.kind === "line" || change.kind === "cut" || change.kind === "board" || change.kind === "hole-names") return true;
  return change.kind === "ic-footprint" || change.kind === "footprint" || change.kind === "part" || change.kind === "mounting";
}
