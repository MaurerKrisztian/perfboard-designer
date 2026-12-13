import {SchematicState} from "../../state/SchematicState";
import {plannedPartValue} from "../../project-file/part-list";
import {planName} from "../../features/schematic/schematic-parts";
import {nextSymbolRef, refPrefixOf} from "../../project-file/schematic/schematic-edit";
import {PartState} from "../../state/PartState";
import {schematicPinKey} from "../../project-file/schematic/schematic-nets";
import {pinEndAt} from "../../features/schematic/schematic-hit";
import {sheetReach} from "../../features/schematic/schematic-view";
import {connectionsOf} from "../../features/schematic/schematic-document";
import {forTouch, type StatusMessage} from "../board/status-text";

// What the status line over the schematic says: what's selected, or what the armed tool does
// next, with its keys and gestures as hints in brackets, as the board's does (status-text.ts).

const hints = (...list: string[]) => list.length ? ` [${list.join(" • ")}]` : "";
const SELECTED = "#eaa96a";

const LABEL_NAMES = {net: "Net label", power: "Power port", ground: "Ground"};

export function schematicStatus(): StatusMessage {
  const schematic = SchematicState.current;
  if (!schematic) return {text: "No schematic yet"};
  const tool = SchematicState.tool;
  switch (tool.kind) {
    case "wire":
      return tool.points.length
        ? {text: `Wire${hints("Click to bend it", "Click a pin or wire to end it", "Enter ends it here", "B bends it the other way", "Esc takes back a leg")}`, armed: true}
        : {text: `Wire${hints("Drag from a pin or click to start", "Click to bend", "Esc when done")}`, armed: true};
    case "paste":
      return {text: `Place copy${hints("Click to place", "Esc to cancel")}`, armed: true};
    case "symbol": {
      const {part, link} = tool.symbol;
      const ref = link?.ref ?? nextSymbolRef(schematic, PartState.parts.map(other => other.ref), refPrefixOf(part));
      const value = plannedPartValue(part);
      return {
        text: `Placing ${ref} (${planName(part)}${value ? ` ${value}` : ""})${hints("Click to place", "R to turn", "X to mirror", ...(link ? [] : ["Shift-click to place more"]), "Esc to stop")}`,
        armed: true,
      };
    }
    case "label":
      return {text: `${LABEL_NAMES[tool.label]} ${tool.name}${hints("Click a pin's or wire's end", "R to turn", "Esc when done")}`, armed: true};
    case "no-connect":
      return {text: `Not connected${hints("Click a pin's end to mark it, again to take the mark off", "Esc when done")}`, armed: true};
    case "text":
      return {text: `Text${hints("Click where the words go", "Esc when done")}`, armed: true};
    case "erase":
      return {text: `Erase${hints("Click a part, wire or label to delete it", "Esc when done")}`, armed: true};
  }
  const selected = SchematicState.selected;
  if (selected.length > 1) {
    return {text: `${selected.length} selected${hints("Drag one to move them all", "R to turn", "Shift-click to add or remove", "Ctrl+D to duplicate", "Del to delete")}`, swatch: SELECTED};
  }
  const [item] = selected;
  if (item?.kind === "symbol") {
    const symbol = schematic.symbols.find(other => other.id === item.id);
    if (symbol) {
      if (symbol.locked) return {text: symbol.ref + " · Position locked" + hints("Unlock to move or turn", "Double-click for properties"), swatch: SELECTED};
      const value = plannedPartValue(symbol.part);
      return {
        text: `${symbol.ref} ${planName(symbol.part)}${value ? ` ${value}` : ""}${hints("Drag to move", "R to turn", "X to mirror", "Double-click for its properties", "Del to delete")}`,
        swatch: SELECTED,
      };
    }
  }
  if (item?.kind === "label") {
    const label = schematic.labels[item.index];
    if (label) return {text: `${LABEL_NAMES[label.kind]} ${label.name}${hints("Drag to move", "R to turn", "Double-click to rename", "Del to delete")}`, swatch: SELECTED};
  }
  if (item?.kind === "wire") return {text: `Wire${hints("Drag to move", "Drag ends to reconnect", "Del to delete")}`, swatch: SELECTED};
  if (item?.kind === "text") return {text: `Text${hints("Drag to move", "Double-click to edit", "Del to delete")}`, swatch: SELECTED};
  if (item?.kind === "no-connect") return {text: `Not connected mark${hints("Del to delete")}`, swatch: SELECTED};
  return {text: `Schematic${hints("A to add a part", "Drag out of a pin's end to wire it", "Drag the sheet to pan", "Shift-drag to select")}`};
}

// What's under the pointer, along the schematic's foot: a pin's end with its net ("R1 pin 2 ·
// net VCC"), else the grid point.
export function schematicReadout(): string {
  const schematic = SchematicState.current;
  const pointer = SchematicState.pointer;
  if (!schematic || !pointer) return "";
  const found = pinEndAt(schematic, pointer.x, pointer.y, sheetReach(10));
  if (!found) return "";
  const {symbol, pin} = found;
  const connections = connectionsOf(schematic);
  const net = connections.nets[connections.netOfPin.get(schematicPinKey(symbol.id, pin.pin)) ?? -1];
  const others = (net?.pins.length ?? 1) - 1;
  const where = net?.name ? `net ${net.name}` : others > 0 ? `joined to ${others} other pin${others === 1 ? "" : "s"}` : "not connected yet";
  return `${symbol.ref} pin ${pin.pin}${pin.name ? ` ${pin.name}` : ""} · ${where}`;
}

// The same for a finger, as the board's (forTouch): no keys, and a finger's drag pans, so a wire is
// drawn by tapping a pin's end, not dragged out of it.
export function schematicForTouch(text: string): string {
  return forTouch(text.replace(/\[([^\]]*)\]/g, (_, list: string) =>
    `[${list.split(" • ").filter(hint => !/^(X|B|A) |drag out of a pin/i.test(hint)).join(" • ")}]`));
}
