import {ShortcutRegistry} from "../shortcut-keys";
import {SchematicState} from "../../state/SchematicState";
import {
  canCopySchematic, canNudgeSchematic, copySchematic, cutSchematic, deleteSchematicSelection, duplicateSchematic,
  finishSchematicTool, hasSchematicCopy, mirrorSchematic, nudgeSchematic, pasteSchematic, rotateSchematic,
  selectAllSchematic, stepBackSchematic,
} from "./schematic-actions";
import {armLabel, armNetLabel, armPowerPort, pickSchematicTool, setSchematicTool} from "./schematic-tools";
import {fitSchematic, zoomSchematicBy} from "./schematic-view";

// The schematic's keyboard shortcuts, live while it's in front (the board's are then asleep):
// its tools, turning and mirroring, the clipboard, and moving about.

const pageTextSelected = () => !(window.getSelection()?.isCollapsed ?? true);

// B while a wire is drawn: its next leg bends the other way.
function flipWireBend() {
  const tool = SchematicState.tool;
  if (tool.kind !== "wire") return;
  setSchematicTool({...tool, flip: !tool.flip});
}

export function registerSchematicShortcuts() {
  const add = (key: string, description: string, event: () => void, modifiers: {ctrl?: boolean; shift?: boolean; when?: () => boolean} = {}) =>
    ShortcutRegistry.add({key, description, event, ...modifiers, scope: "schematic"});
  add("w", "Draw wires: click to start, click to bend, end on a pin or wire.", () => pickSchematicTool("wire"));
  add("l", "Place a net label: the same name joins wherever it is.", () => void armNetLabel());
  add("p", "Place a power port (+5V, VCC…).", () => void armPowerPort());
  add("g", "Place a ground.", () => void armLabel("ground", "GND"));
  add("q", "Mark a pin not connected.", () => pickSchematicTool("no-connect"));
  add("t", "Add words to the schematic.", () => pickSchematicTool("text"));
  add("e", "Pick the eraser.", () => pickSchematicTool("erase"));
  add("r", "Turn the selection, or what's being placed.", () => rotateSchematic(true));
  add("r", "Turn it back.", () => rotateSchematic(false), {shift: true});
  add("x", "Mirror the selection, or what's being placed.", mirrorSchematic);
  add("b", "Bend the wire being drawn the other way.", flipWireBend, {when: () => SchematicState.tool.kind === "wire"});
  add("Delete", "Delete the selection.", deleteSchematicSelection);
  add("Backspace", "Delete the selection.", deleteSchematicSelection, {when: () => SchematicState.selected.length > 0});
  const nudge = "Move the selection a grid step.";
  add("ArrowUp", nudge, () => nudgeSchematic(0, -1), {when: canNudgeSchematic});
  add("ArrowDown", nudge, () => nudgeSchematic(0, 1), {when: canNudgeSchematic});
  add("ArrowLeft", nudge, () => nudgeSchematic(-1, 0), {when: canNudgeSchematic});
  add("ArrowRight", nudge, () => nudgeSchematic(1, 0), {when: canNudgeSchematic});
  add("+", "Zoom in.", () => zoomSchematicBy(1));
  add("-", "Zoom out.", () => zoomSchematicBy(-1));
  add("0", "Show the whole schematic.", fitSchematic);
  add("Enter", "End the wire being drawn where it was last clicked.", finishSchematicTool);
  add("Escape", "Step back: unselect, or cancel what's being drawn or placed.", () => void stepBackSchematic());
  add("a", "Select everything.", selectAllSchematic, {ctrl: true});
  add("c", "Copy the selection.", copySchematic, {ctrl: true, when: () => canCopySchematic() && !pageTextSelected()});
  add("x", "Cut the selection.", cutSchematic, {ctrl: true, when: () => canCopySchematic() && !pageTextSelected()});
  add("v", "Paste at the pointer.", pasteSchematic, {ctrl: true, when: hasSchematicCopy});
  add("d", "Duplicate the selection.", duplicateSchematic, {ctrl: true, when: canCopySchematic});
}
