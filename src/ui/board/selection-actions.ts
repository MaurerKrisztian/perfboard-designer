import {mountingChoices} from "../../project-file/mounting";
import {ViewState} from "../../state/ViewState";
import {zoomToHole} from "../../features/zoom";
import {BoardState} from "../../state/BoardState";
import {wireEndHole} from "../../features/breadboard-holes";
import {SelectionState} from "../../state/SelectionState";
import {isLed} from "../../parts/component-definitions";
import {toGridPos} from "../../project-file/grid";
import {openHoleName} from "../../features/hole-names";
import {IDot} from "../../interfaces/dot.interface";
import {redrawCanvas} from "../../features/draw-canvas";
import {rotateSelectedPart} from "../../features/rotate-part";
import {setActiveTool} from "../../features/active-tool";
import {changeSelectedColor, moveSelectedWireToSide} from "../../features/wire";
import {addDescriptionToDot} from "../../features/dot-notes";
import {deleteSelection} from "../../features/delete-selection";
import {setSelectedComponentValue} from "../../features/standard-components/standard-component-actions";
import {straightenWire} from "../../features/wire-reshape";
import {hideBoardMenus, showBoardMenu} from "../../features/board-menus";
import {seeThroughChoices, setSelectionSeeThrough} from "../../features/see-through";
import {duplicateSelection} from "../../features/clipboard";
import {toggleSelectMore} from "../../features/select";
import {canTurnRound, turnSelectedPartRound} from "../../features/part-polarity";
import {canConnectWiresAt, connectWiresAt, partPinUnderWire} from "../../features/connect-wire";
import {datasheetFor} from "../../parts/datasheets";
import {openDatasheet} from "../lib/open-datasheet";
import {canRenamePins} from "../../features/part-pin-names";
import {startLeadLength} from "../../features/lead-length";
import {selectedMicrocontroller} from "../../features/programs";
import {openDialog} from "../dialogs/dialog-store";
import {openProgram} from "../program/program-store";
import type {IconName} from "../components/Icon";
import {SchematicState} from "../../state/SchematicState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {addBoardPartToSchematic, showPartsInSchematic} from "../../features/schematic/schematic-actions";

// What can be done to the selected part, wire or pad, or to several parts and wires. The selection
// bar over the board and the context menu offer the same actions, each only where it applies.

export type SelectionAction = "program" | "zoom" | "wire" | "solder" | "connect" | "rotate" | "turn-round" | "length" | "color" | "straighten" | "to-bottom" | "to-top" | "value" | "pin-names" | "mounting" | "datasheet" | "note"
  | "in-schematic" | "to-schematic" | "see-through" | "make-solid" | "duplicate" | "select-more" | "delete";

// How each action shows: its icon, and its labels in the selection bar and the context menu.
export const ACTIONS: Record<SelectionAction, {icon: IconName; label: string; title: string; menuLabel: string; key?: string}> = {
  program: {icon: "code", label: "Program", title: "Write what it does, as an Arduino sketch, and run it in the circuit (U)", menuLabel: "Program…", key: "U"},
  zoom: {icon: "zoom-in", label: "Zoom", title: "Zoom in on this hole", menuLabel: "Zoom to Hole"},
  wire: {icon: "wire", label: "Wire", title: "Start a wire from this pad", menuLabel: "Start Wire Here"},
  solder: {icon: "solder-path", label: "Solder", title: "Start a solder path from this pad", menuLabel: "Start Solder Path Here"},
  connect: {icon: "connect", label: "Connect to wire", title: "Join the wire running over this hole to what's in it", menuLabel: "Connect to Wire"},
  rotate: {icon: "rotate", label: "Rotate", title: "Rotate (R)", menuLabel: "Rotate", key: "R"},
  "turn-round": {icon: "turn-round", label: "Turn round", title: "Turn it round end to end: its leads swap holes", menuLabel: "Turn Round"},
  length: {icon: "lead-length", label: "Length", title: "Move one end to another hole: click the new hole", menuLabel: "Change Length"},
  color: {icon: "color", label: "Color", title: "Change color", menuLabel: "Change Color"},
  straighten: {icon: "straighten", label: "Straighten", title: "Take out the wire's bends", menuLabel: "Straighten"},
  "to-bottom": {icon: "to-bottom", label: "To solder side", title: "Move this wire to the solder side", menuLabel: "Move to Solder Side"},
  "to-top": {icon: "to-top", label: "To top", title: "Move this wire to the top", menuLabel: "Move to Top"},
  value: {icon: "value", label: "Value", title: "Set value", menuLabel: "Set Value"},
  mounting: {icon: "chip", label: "Mounting", title: "Choose how this part is mounted", menuLabel: "Mounting…"},
  "pin-names": {icon: "tag", label: "Pin names", title: "Name this part's pins", menuLabel: "Pin Names…"},
  datasheet: {icon: "datasheet", label: "Datasheet", title: "Open its datasheet (PDF)", menuLabel: "Open Datasheet"},
  note: {icon: "note", label: "Note", title: "Add or edit a note", menuLabel: "Add/Edit Note"},
  "in-schematic": {icon: "schematic", label: "In schematic", title: "Show it in the schematic", menuLabel: "Show in Schematic"},
  "to-schematic": {icon: "schematic", label: "To schematic", title: "It isn't in the schematic: place its symbol there", menuLabel: "Add to Schematic"},
  duplicate: {icon: "duplicate", label: "Duplicate", title: "Duplicate (Ctrl+D)", menuLabel: "Duplicate", key: "Ctrl+D"},
  "select-more": {icon: "select-more", label: "Select more", title: "Click or tap more parts and wires to add them (or Shift-click)", menuLabel: "Select More"},
  "see-through": {icon: "see-through", label: "See through", title: "See through it, to work on what's under it: clicks go through its body", menuLabel: "See Through"},
  "make-solid": {icon: "make-solid", label: "Make solid", title: "Show it solid again", menuLabel: "Make Solid"},
  delete: {icon: "trash", label: "Delete", title: "Delete (Del)", menuLabel: "Delete", key: "Del"},
};

// Offered in the context menu only, not on the selection bar.
export const MENU_ONLY: readonly SelectionAction[] = ["length"];

// The actions that apply to the selection, in the selection bar's order.
export function routeActions(dot: IDot): SelectionAction[] {
  if (BoardState.isBreadboard) return wireEndHole(dot) ? ["wire"] : [];
  return dot.offBoard ? ["wire"] : ["wire", "solder"];
}

// Offer both actions for a mix of solid and individually see-through parts.
function seeThroughActions(): SelectionAction[] {
  if (ViewState.solderSide) return [];
  const {solid, seeThrough} = seeThroughChoices();
  return [...(solid.length ? ["see-through" as const] : []), ...(seeThrough.length ? ["make-solid" as const] : [])];
}

export function availableActions(): SelectionAction[] {
  const selection = SelectionState.current;
  if (!selection) return SelectionState.adding ? ["select-more"] : [];
  if (selection.kind === "many") return [...seeThroughActions(), "duplicate", "select-more", "delete"];
  if (selection.kind === "line") {
    // A solder path has no colour.
    const jumper = selection.line.kind !== "solder";
    const color: SelectionAction[] = jumper ? ["color"] : [];
    const side: SelectionAction[] = jumper && !BoardState.isBreadboard ? [selection.line.side === "bottom" ? "to-top" : "to-bottom"] : [];
    const straighten: SelectionAction[] = selection.line.via?.length ? ["straighten"] : [];
    return [...color, ...straighten, ...side, "select-more", "delete"];
  }
  const connect: SelectionAction[] = holeToConnect() ? ["connect"] : [];
  // Off the board, a place takes a wire's end but no solder path or note.
  if (selection.kind === "dot" && selection.dot.offBoard) return [...connect, "wire"];
  if (selection.kind === "dot") {
    const zoom: SelectionAction[] = BoardState.isBreadboard && !ViewState.board3d && ViewState.zoom < 0.8 ? ["zoom"] : [];
    // The solder side view shows no notes.
    const note: SelectionAction[] = ViewState.solderSide ? [] : ["note", ...(selection.dot.description ? ["delete" as const] : [])];
    return [...zoom, ...connect, ...routeActions(selection.dot), ...note];
  }
  const {part} = selection;
  const actions: SelectionAction[] = [...(selectedMicrocontroller() ? ["program" as const] : []), ...connect, "rotate"];
  if (canTurnRound(part)) actions.push("turn-round");
  // A surface-mount part's pads are as far apart as its package says.
  if (part.kind === "standard-component" && !part.getDefinition()?.smd) actions.push("length");
  if (part.kind === "standard-component" && isLed(part.definitionId)) actions.push("color");
  if (part.kind !== "ic") actions.push("value");
  if (canRenamePins(part)) actions.push("pin-names");
  if (!BoardState.isBreadboard && part.kind !== "standard-component" && mountingChoices(part).length
      && !part.getAnchorDots().some(dot => dot.offBoard)) actions.push("mounting");
  if (datasheetFor(part)) actions.push("datasheet");
  const schematic = SchematicState.current;
  if (schematic && WorkspaceState.layout !== "split" && (part.kind !== "advanced-component" || part.getDefinition()?.pinOffsets.length)) {
    actions.push(schematic.symbols.some(symbol => symbol.id === part.instanceId) ? "in-schematic" : "to-schematic");
  }
  actions.push(...seeThroughActions(), "duplicate", "select-more", "delete");
  return actions;
}

// The hole Connect to wire joins at: `hole` (where the context menu was opened) when a jumper passes
// over what's in it, else the selected pad, or the selected part's one pin under a wire.
export function holeToConnect(hole?: IDot): IDot | undefined {
  if (hole && canConnectWiresAt(hole)) return hole;
  const selection = SelectionState.current;
  if (selection?.kind === "dot") return canConnectWiresAt(selection.dot) ? selection.dot : undefined;
  if (selection?.kind === "part") return partPinUnderWire(selection.part);
  return undefined;
}

// A part number can change an example into an exact match while the selection stays put.
export function selectedDatasheet() {
  const part = SelectionState.part;
  return part && datasheetFor(part);
}

const counted = (count: number, one: string) => `${count} ${one}${count === 1 ? "" : "s"}`;

// What's selected, in a few words: "R1 Resistor", "Wire", "Pad C4", "3 parts, 2 wires".
export function selectionLabel(): string {
  const selection = SelectionState.current;
  if (!selection) return SelectionState.adding ? "Nothing selected" : "";
  if (selection.kind === "many") {
    const {parts, lines} = selection;
    return [parts.length ? counted(parts.length, "part") : "", lines.length ? counted(lines.length, "wire") : ""].filter(Boolean).join(", ");
  }
  if (selection.kind === "line") return selection.line.kind === "solder" ? "Solder path" : "Wire";
  if (selection.kind === "dot") return selection.dot.offBoard ? "Off the board" : `Pad ${openHoleName(toGridPos(selection.dot))}`;
  const {part} = selection;
  const name = part.kind === "ic" ? part.name : part.getDefinition()?.name;
  return name ? `${part.ref} ${name}` : part.ref;
}

// Runs an action from a button. `startHole` is the hole the context menu was opened on: where a
// wire starts (else the selected pad), and where Connect to wire joins first. An LED's colours are a small menu of their own, opened
// under the button.
export function runSelectionAction(action: SelectionAction, button: HTMLElement, startHole?: IDot) {
  const part = SelectionState.part;
  if (action === "color" && part?.kind === "standard-component" && isLed(part.definitionId)) {
    const rect = button.getBoundingClientRect();
    showBoardMenu({kind: "led-colors", x: rect.left, y: rect.bottom + 4});
    return;
  }
  hideBoardMenus();
  switch (action) {
    case "program":
      return openProgram(selectedMicrocontroller());
    case "zoom":
      if (SelectionState.dot) zoomToHole(SelectionState.dot);
      return;
    case "wire":
    case "solder": {
      // The tool, with its first hole already picked.
      const hole = startHole ?? SelectionState.dot;
      if (!hole || !routeActions(hole).includes(action)) return;
      SelectionState.clear();
      setActiveTool({kind: action, start: wireEndHole(hole)});
      return;
    }
    case "connect": {
      const hole = holeToConnect(startHole);
      if (hole) connectWiresAt(hole);
      return;
    }
    case "rotate":
      return rotateSelectedPart();
    case "turn-round":
      return turnSelectedPartRound();
    case "length":
      if (part?.kind === "standard-component") startLeadLength(part, startHole);
      return;
    case "color":
      return changeSelectedColor();
    case "straighten":
      if (SelectionState.line) straightenWire(SelectionState.line);
      return redrawCanvas();
    case "to-bottom":
    case "to-top":
      return moveSelectedWireToSide(action === "to-bottom" ? "bottom" : "top");
    case "note":
      if (SelectionState.dot) void addDescriptionToDot();
      return;
    case "value":
      return void setSelectedComponentValue();
    case "mounting":
      if (part && part.kind !== "standard-component") openDialog({kind: "mounting", part});
      return;
    case "datasheet": {
      const sheet = part && datasheetFor(part);
      if (sheet) openDatasheet(sheet);
      return;
    }
    case "pin-names":
      if (part && canRenamePins(part)) openDialog({kind: "pin-names", part});
      return;
    case "in-schematic":
      if (part) showPartsInSchematic([part]);
      return;
    case "to-schematic":
      if (part) addBoardPartToSchematic(part);
      return;
    case "see-through":
    case "make-solid":
      return setSelectionSeeThrough(action === "see-through");
    case "duplicate":
      return duplicateSelection();
    case "select-more":
      return toggleSelectMore();
    case "delete":
      return deleteSelection();
  }
}

export function deselect() {
  hideBoardMenus();
  SelectionState.clear();
  SelectionState.adding = false;
  redrawCanvas();
}
