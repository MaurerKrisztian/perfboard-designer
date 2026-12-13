import {Workspace, WorkspaceLayout, WorkspaceState} from "../../state/WorkspaceState";
import {SchematicState} from "../../state/SchematicState";
import {SelectionState} from "../../state/SelectionState";
import {PartState} from "../../state/PartState";
import {ToolState, isPlacementTool} from "../../state/ToolState";
import {requestRedraw} from "../redraw-request";
import {notifyEditorChanged} from "../editor-events";
import {reportUsage} from "../analytics";
import {itemKey} from "../../project-file/schematic/schematic-edit";
import {fitToScreen} from "../zoom";

// Which of the project's sides the editor shows (the header's switch): its schematic, its board,
// or both side by side. The side in front (WorkspaceState.focus) takes the keys, the tool rail,
// the parts list and the right panel; the selection comes along from one side to the other, the
// parts selected on one being the symbols selected on the other.

const STORAGE_KEY = "workspace";
const LAYOUTS: WorkspaceLayout[] = ["board", "schematic", "split"];

export function restoreWorkspace() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as WorkspaceLayout | null;
    if (stored && LAYOUTS.includes(stored)) {
      WorkspaceState.layout = stored;
      WorkspaceState.focus = stored === "split" ? "schematic" : stored;
    }
  } catch (e) {
    console.error("Failed to load the workspace from localStorage", e);
  }
}

export function showWorkspace(layout: WorkspaceLayout) {
  if (WorkspaceState.layout === layout) {
    if (layout !== "split") focusWorkspace(layout);
    return;
  }
  const from = WorkspaceState.focus;
  const before = WorkspaceState.layout;
  WorkspaceState.layout = layout;
  WorkspaceState.focus = layout === "split" ? from : layout;
  carrySelection(from, WorkspaceState.focus);
  // A board tool armed for a click on a board that's gone from view is put down.
  if (layout === "schematic" && isPlacementTool(ToolState.active) && ToolState.active.kind !== "required-net") ToolState.active = {kind: "select"};
  try {
    localStorage.setItem(STORAGE_KEY, layout);
  } catch (e) {
    console.error("Failed to save the workspace to localStorage", e);
  }
  reportUsage({name: "workspace", workspace_shown: layout});
  requestRedraw();
  // The board given half the room, or all of it again, is fitted to it once the page has settled,
  // as when a sidebar is shown or hidden.
  if (layout !== "schematic" && (layout === "split" || before === "split")) setTimeout(() => fitToScreen(true), 80);
}

// The side used last, of the two side by side.
export function focusWorkspace(side: Workspace) {
  if (WorkspaceState.focus === side || (WorkspaceState.layout !== "split" && WorkspaceState.layout !== side)) return;
  WorkspaceState.focus = side;
  notifyEditorChanged();
}

// Puts a side in front: shown alone, or of the two side by side, the one in front (the other stays,
// with the selection mirrored on it).
export function bringForward(side: Workspace) {
  if (WorkspaceState.layout === "split") focusWorkspace(side);
  else showWorkspace(side);
}

export const schematicShown = () => WorkspaceState.layout !== "board";
export const boardShown = () => WorkspaceState.layout !== "schematic";

// The parts selected on one side, as the other side's selection: a part's symbol has its
// instanceId. Returns whether the other side's selection changed.
function carrySelection(from: Workspace, to: Workspace): boolean {
  if (from === to) return false;
  if (to === "schematic") {
    const ids = new Set(SelectionState.parts.map(part => part.instanceId));
    const symbols = (SchematicState.current?.symbols ?? []).filter(symbol => ids.has(symbol.id));
    const next = symbols.map(symbol => ({kind: "symbol" as const, id: symbol.id}));
    const same = next.length === SchematicState.selected.length && next.every((item, i) => itemKey(item) === itemKey(SchematicState.selected[i]));
    if (same || (!next.length && !SchematicState.selected.some(item => item.kind === "symbol"))) return false;
    SchematicState.selected = next;
    return true;
  }
  const ids = new Set(SchematicState.selected.flatMap(item => item.kind === "symbol" ? [item.id] : []));
  const parts = PartState.parts.filter(part => ids.has(part.instanceId));
  const now = SelectionState.parts;
  if (parts.length === now.length && parts.every(part => now.includes(part)) && !SelectionState.lines.length) return false;
  if (!parts.length && !now.length) return false;
  if (parts.length) SelectionState.select(parts, []);
  else SelectionState.clear();
  return true;
}

// With both sides showing, the side in front's selection shown on the other one too. Returns
// whether that changed anything (the caller redraws).
export function mirrorSelection(): boolean {
  if (WorkspaceState.layout !== "split") return false;
  return carrySelection(WorkspaceState.focus, WorkspaceState.focus === "board" ? "schematic" : "board");
}
