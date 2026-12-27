import {isPlacementTool, isRouteTool, ToolState} from "../../state/ToolState";
import {SelectionState} from "../../state/SelectionState";
import {ViewState} from "../../state/ViewState";
import {isSeeThrough} from "../../features/part-see-through";
import {isWithinReach} from "../../features/placed-parts";
import {SeeThroughState} from "../../state/SeeThroughState";
import {behaviorOf} from "../../features/tools";
import {toGridPos} from "../../project-file/grid";
import {wireGauge} from "../../project-file/wire-gauge";
import {openHoleName} from "../../features/hole-names";
import {SOLDER_COLOR} from "../../board-render";
import {selectionLabel} from "./selection-actions";
import {BuildState} from "../../state/BuildState";
import {boardWireLength} from "../../features/board-wire-lengths";
import type {ILine} from "../../interfaces/line.interface";

// What the status line over the board says: what's selected, or what the active tool does next,
// with the keys and gestures that apply as hints in brackets: "Wire [Click a start pad, or drag
// pad to pad]". `swatch` is a colour shown before it; `armed` marks a part or wire waiting to be
// placed.

export interface StatusMessage {
  text: string;
  swatch?: string;
  armed?: boolean;
}

// Copper, like everything else that's picked.
const SELECTED_PART_COLOR = "#eaa96a";

// "[a • b]", or nothing for no hints.
const hints = (...list: string[]) => list.length ? ` [${list.join(" • ")}]` : "";

// A wire's length, as the build guide gives it: " · 20 mm, cut 28 mm", or for a lead off the board,
// as drawn. Nothing for a solder bridge, or until the board's nets catch up with a change.
function lengthText(line: ILine): string {
  const length = boardWireLength(line);
  if (!length) return "";
  return length.asDrawn ? ` · ${length.span} mm as drawn` : ` · ${length.span} mm, cut ${length.cut} mm`;
}

export function statusMessage(): StatusMessage {
  if (BuildState.editing) {
    return {text: `Editing the build order${hints("Click a part or wire to move it into the step picked", "Esc when done")}`};
  }
  if (BuildState.on) {
    const side = ViewState.solderSide ? ", from the solder side" : "";
    return {text: `Build mode${side}${hints("Click a part when it's soldered in", "← → for the steps", "Esc to leave")}`};
  }
  const tool = ToolState.active;
  const selection = SelectionState.current;
  if (ViewState.solderSide && tool.kind === "select" && !selection && !SelectionState.adding) {
    const count = ViewState.solderJointCount;
    return {text: `Solder side, seen from below: ${count} joint${count === 1 ? "" : "s"} to solder${hints("Drag from a pad to draw a wire", "A square pad is pin 1")}`};
  }
  if (SelectionState.adding && tool.kind === "select") {
    const what = selection ? selectionLabel() : "nothing yet";
    return {text: `Select more: ${what}${hints("Click a part or wire to add or remove it", "Drag a box around more")}`, swatch: SELECTED_PART_COLOR};
  }
  if (selection?.kind === "many") {
    return {text: `${selectionLabel()}${hints("Drag one to move them all", "Shift-click to add or remove", "Ctrl+D to duplicate", "Del to remove")}`, swatch: SELECTED_PART_COLOR};
  }
  // A selected part outranks a placement tool, which outranks a selected wire or pad.
  if (selection?.kind === "part") {
    const part = selection.part;
    // From the solder side, a part behind the board can't be picked up.
    const moving = !isWithinReach(part) ? "B to turn the board over and move it" : isSeeThrough(part) ? "Drag its edge to move" : "Drag to move";
    if (part.kind === "ic") return {text: `${part.ref} ${part.name}${hints(moving, "R to rotate", "Del to remove")}`, swatch: SELECTED_PART_COLOR};
    if (part.kind === "advanced-component") {
      const def = part.getDefinition();
      const size = def?.gridSizable ? ` ${part.rows}×${part.cols}` : "";
      const side = part.upright ? " · Upright" : part.mounting === "bottom" && !part.anchorDot.offBoard ? " · Solder side" : "";
      return {text: `${part.ref} ${def?.name ?? "Part"}${size}${side}${hints(moving, "R to rotate", "Del to remove")}`, swatch: SELECTED_PART_COLOR};
    }
    return {text: `${part.ref} ${part.getDefinition()?.name ?? "Part"}${hints(moving, "R to rotate", "Del to remove")}`, swatch: SELECTED_PART_COLOR};
  }
  if (isPlacementTool(tool)) return {text: behaviorOf(tool).statusText(tool), armed: true};
  if (selection?.kind === "line") {
    const line = selection.line;
    const reshape = tool.kind === "select" ? ["Drag it to bend it", "Drag a bend or an end to move it"] : [];
    const unbend = tool.kind === "select" && line.via?.length ? ["Double-click a bend to remove it"] : [];
    const tips = hints(...reshape, ...unbend, "Del to remove");
    if (line.kind === "solder") return {text: `Solder path${lengthText(line)}${tips}`, swatch: SOLDER_COLOR};
    const gauge = wireGauge(line.width);
    const size = gauge ? `${gauge.awg} AWG` : `${line.width} px`;
    return {text: `Wire, ${size}${lengthText(line)}${tips}`, swatch: line.color || "#777676"};
  }
  if (selection?.kind === "dot" && selection.dot.offBoard) return {text: `Off the board${hints("Drag from it to draw a wire")}`};
  if (selection?.kind === "dot") return {text: `Pad ${openHoleName(toGridPos(selection.dot))}${ViewState.solderSide ? "" : hints("D to add a note")}`};
  if (SeeThroughState.all && tool.kind === "select") {
    return {text: `Select${hints("Click through chips and modules to what's under them", "Drag one by its edge to move it")}`};
  }
  return {text: behaviorOf(tool).statusText(tool), armed: isRouteTool(tool)};
}

// What's selected, as the status says it without its hints, for a phone's selection bar. With a tool
// armed the status is about the tool, so just the selection's name.
export function selectionStatus(): {main: string; swatch?: string} {
  if (ToolState.active.kind !== "select" || BuildState.on) return {main: selectionLabel()};
  const {text, swatch} = statusMessage();
  return {main: splitHints(text).main, swatch};
}

export function sameMessage(a: StatusMessage, b: StatusMessage): boolean {
  return a.text === b.text && a.swatch === b.swatch && a.armed === b.armed;
}

// The same for a finger: it taps rather than clicks, has no keys for the hints (the selection bar
// shows those actions as buttons), and pans when it drags: it starts a wire by holding a pad.
export function forTouch(text: string): string {
  return text
    .replace("Drag from a pad to draw a wire", "Hold a pad, then drag, to draw a wire")
    .replace(", or drag pad to pad", "")
    .replace("Drag pad to pad for an L", "Hold a pad and drag for an L")
    .replace(/\[([^\]]*)\]/g, (_, list: string) => `[${list.split(" • ").filter(hint => !/^(R|Del|D|B) to |^Shift|^Esc |^Enter |^Ctrl|^Drag a box|^← /i.test(hint)).join(" • ")}]`)
    .replace(/ or press (Esc|Enter)\b/g, "")
    .replace(/\bClick\b/g, "Tap")
    .replace(/\bclick\b/g, "tap");
}

// The text before its hints, and the hints: "Wire [a • b]" is "Wire" and ["a", "b"].
export function splitHints(text: string): {main: string; hints: string[]} {
  const at = text.indexOf(" [");
  if (at < 0 || !text.endsWith("]")) return {main: text, hints: []};
  return {main: text.slice(0, at), hints: text.slice(at + 2, -1).split(" • ").filter(Boolean)};
}
