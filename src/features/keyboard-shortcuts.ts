import {fitBoard, zoomIn, zoomOut} from "./zoom";
import {BoardState} from "../state/BoardState";
import {ShortcutRegistry} from "./shortcut-keys";
import {changeSelectedColor, toggleRouteTool} from "./wire";
import {rotateSelectedPart} from "./rotate-part";
import {deleteSelection} from "./delete-selection";
import {addDescriptionToDot, moveNoteToHoveredHole, removeNoteFromSelectedHole} from "./dot-notes";
import {toggleSolderSide} from "./solder-view";
import {toggleCircuitView} from "./board-style";
import {toggleSeeThroughAll} from "./see-through";
import {toggleBoard3d} from "./board-3d/board-3d";
import {toggleRatsnest} from "./ratsnest-view";
import {finishActiveTool, stepBack} from "./select";
import {redo, undo} from "./project/undo-redo";
import {downloadAsImage} from "./project/save-image";
import {canCopy, copySelection, cutSelection, duplicateSelection, hasCopy, pasteClipboard} from "./clipboard";
import {selectEverything} from "./board-selection";
import {setActiveTool} from "./active-tool";
import {canNudge, nudgeSelection} from "./nudge-selection";
import {ToolState} from "../state/ToolState";
import {ViewState} from "../state/ViewState";
import {BuildState} from "../state/BuildState";
import {nextBuildStep, previousBuildStep, toggleBuildMode} from "./build-mode";
import {toggleSimulation, toggleSimulationPaused} from "./simulation/simulate-mode";
import {SimulationState} from "./simulation/simulation-state";

// Text selected on the page (in a panel) is what Ctrl+C copies, not the board's selection.
const pageTextSelected = () => !(window.getSelection()?.isCollapsed ?? true);

// Ctrl+A: every part and wire, in Select mode.
function selectAll() {
  if (BuildState.on) return;
  selectEverything();
  // setActiveTool redraws.
  setActiveTool(ToolState.active.kind === "select" ? ToolState.active : {kind: "select"});
}

// The editor's keyboard shortcuts, in the order the legend lists them. The UI adds the few that
// belong to a control of its own (/ for the components search, F for focus mode).
export function registerEditorShortcuts() {
  // The board's own, but for Undo and Redo, which take back changes to either side, and Simulate, which
  // runs whichever shows.
  const add = (key: string, description: string, event: () => void, modifiers: {ctrl?: boolean; shift?: boolean; when?: () => boolean; global?: boolean} = {}) => {
    const {global, ...rest} = modifiers;
    return ShortcutRegistry.add({key, description, event, ...rest, ...(global ? {} : {scope: "board" as const})});
  };
  const editing = () => !BuildState.on;
  // The solder side view shows neither notes nor see-through parts.
  const fromAbove = () => !ViewState.solderSide && editing();
  const building = () => BuildState.on && !BuildState.editing;

  add("w", "Toggle the wire tool.", () => toggleRouteTool("wire"));
  // Nothing's soldered on a breadboard.
  const soldered = () => !BoardState.isBreadboard;
  add("s", "Toggle the solder path tool.", () => toggleRouteTool("solder"), {when: soldered});
  add("e", "Pick the eraser tool.", () => setActiveTool({kind: "eraser"}));
  add("n", "Pick the note tool.", () => setActiveTool({kind: "note"}));
  add("k", "Pick the cut tool (stripboard only).", () => setActiveTool({kind: "cut"}), {when: () => BoardState.isStripboard});
  add("+", "Zoom in.", zoomIn);
  add("-", "Zoom out.", zoomOut);
  add("0", "Fit the whole board on screen.", () => fitBoard(true));
  add("r", "Rotate the selected part, or the one being placed.", rotateSelectedPart);
  add("Delete", "Delete the selected part, wire or note.", deleteSelection);
  // One description for the four: the legend lists them on one line.
  const nudge = "Move the selected parts and wires one hole.";
  add("ArrowUp", nudge, () => nudgeSelection(0, -1), {when: canNudge});
  add("ArrowDown", nudge, () => nudgeSelection(0, 1), {when: canNudge});
  add("ArrowLeft", nudge, () => nudgeSelection(-1, 0), {when: canNudge});
  add("ArrowRight", nudge, () => nudgeSelection(1, 0), {when: canNudge});
  add("c", "Change the selected wire's color.", changeSelectedColor);
  add("d", "Add a note to the selected hole.", () => void addDescriptionToDot(), {when: fromAbove});
  add("d", "Remove the selected hole's note.", removeNoteFromSelectedHole, {shift: true, when: fromAbove});
  add("m", "Move the selected hole's note to the hole under the pointer.", moveNoteToHoveredHole, {when: fromAbove});
  add("b", "Show the solder side (the board from below), to wire it there.", toggleSolderSide, {when: soldered});
  add("v", "Show the circuit view: every net in its own colour.", toggleCircuitView);
  add("3", "Show the board in 3D, to edit it there.", toggleBoard3d);
  add("x", "See through chips and modules, to work on what's under them.", toggleSeeThroughAll, {when: fromAbove});
  add("l", "Show or hide the ratsnest: lines for the required connections not wired yet.", toggleRatsnest);
  add("g", "Build mode: the board a step at a time as you build it, ticking off each part.", toggleBuildMode, {when: soldered});
  add("o", "Simulate: run the circuit, or stop it.", toggleSimulation, {global: true});
  add("o", "Pause the running circuit, or go on.", toggleSimulationPaused, {shift: true, global: true, when: () => SimulationState.on});
  add("ArrowLeft", "In build mode, the step before or after.", previousBuildStep, {when: building});
  add("ArrowRight", "In build mode, the step before or after.", nextBuildStep, {when: building});
  add("Enter", "End the wire being drawn at its last bend, or save the required net being picked.", finishActiveTool);
  add("Escape", "Step back: unselect, or cancel what's being placed.", stepBack);
  add("z", "Undo the last change.", undo, {ctrl: true, global: true});
  add("y", "Redo the last undo.", redo, {ctrl: true, global: true});
  add("z", "Redo the last undo.", redo, {ctrl: true, shift: true, global: true});
  add("a", "Select every part and wire.", selectAll, {ctrl: true});
  add("c", "Copy the selected parts and wires.", copySelection, {ctrl: true, when: () => canCopy() && !pageTextSelected()});
  add("x", "Cut the selected parts and wires.", cutSelection, {ctrl: true, when: () => canCopy() && editing() && !pageTextSelected()});
  add("v", "Paste at the pointer.", pasteClipboard, {ctrl: true, when: () => hasCopy() && editing()});
  add("d", "Duplicate the selected parts and wires.", duplicateSelection, {ctrl: true, when: () => canCopy() && editing()});
  add("p", "Download the board as an image.", () => void downloadAsImage());
}
