import {IDot} from "../interfaces/dot.interface";
import {HistoryState} from "../state/HistoryState";
import {PartState} from "../state/PartState";
import {SelectionState} from "../state/SelectionState";
import {ToolState} from "../state/ToolState";
import {setActiveTool} from "./active-tool";
import type {PlacedStandardComponent} from "./standard-components/placed-standard-component";
import {pinsRefusal} from "./off-board";

// The context menu's Change Length for a two-lead part (a resistor, a diode…): one of its ends
// moves to another hole while the other stays put, so the part gets longer or shorter (or turns
// about the end that stays). Its value, ref, identity and lead order (polarity) stay as they were.
// The lead-length tool (tools/lead-length-tool.ts) takes the click on the new hole.

// Arms the tool for `part`. The end that moves is the one nearer `hole`, the hole the context
// menu was opened on (its end lead, when there's no hole to go by).
export function startLeadLength(part: PlacedStandardComponent, hole?: IDot) {
  // A surface-mount part's pads are as far apart as its package says.
  if (part.getDefinition()?.smd) return;
  const [start, end] = part.getAnchorDots();
  const distance = (dot: IDot) => hole ? Math.hypot(dot.x - hole.x, dot.y - hole.y) : 0;
  const movesStart = !!hole && distance(start) < distance(end);
  // The status says what the tool does only while nothing's selected (a selected part outranks it).
  SelectionState.clear();
  setActiveTool({kind: "lead-length", part, start: movesStart ? end : start, movesStart});
}

// The part's two holes with its moving end at `to`, in its own lead order.
export function leadsWithEndAt(part: PlacedStandardComponent, movesStart: boolean, to: IDot): [IDot, IDot] {
  const [start, end] = part.getAnchorDots();
  return movesStart ? [to, end] : [start, to];
}

// Whether moving the part's end to `to` would put it across the board's edge, or where a breadboard
// has no hole (off-board.ts).
export function endAcrossEdge(part: PlacedStandardComponent, movesStart: boolean, to: IDot): boolean {
  return !!pinsRefusal(leadsWithEndAt(part, movesStart, to), part);
}

// Moves the part's end to `to` as one undoable move and selects the part. Nothing changes when
// `to` is where that end already is, the hole the other end stays in, or a place that would put
// the part across the board's edge. Returns whether the part is still on the board (an undo may
// have taken it off while the tool was armed).
export function finishLeadLength(part: PlacedStandardComponent, movesStart: boolean, to: IDot): boolean {
  if (!PartState.parts.includes(part)) return false;
  const from = part.getAnchorDots();
  const fixed = movesStart ? from[1] : from[0];
  const moving = movesStart ? from[0] : from[1];
  if (to !== fixed && to !== moving && !endAcrossEdge(part, movesStart, to)) {
    part.setAnchorDots(leadsWithEndAt(part, movesStart, to));
    HistoryState.record({type: "move", kind: "part", part, from, to: part.getAnchorDots()});
  }
  ToolState.active = {kind: "select"};
  SelectionState.select([part], []);
  return true;
}
