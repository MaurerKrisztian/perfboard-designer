import {ActiveTool, ToolState} from "../../state/ToolState";
import {IDot} from "../../interfaces/dot.interface";
import type {SavedStandardComponent} from "../../project-file/project-file";
import {drawPart} from "../../board-render";
import {PlacedStandardComponent} from "../standard-components/placed-standard-component";
import {finishLeadLength, leadsWithEndAt} from "../lead-length";
import {previewLook, ToolBehavior} from "./tool";

type LeadLengthTool = Extract<ActiveTool, {kind: "lead-length"}>;

// The part as it would be with its moving end at `hoverDot` (none on the hole the other end stays in).
function movedEntry(tool: LeadLengthTool, hoverDot: IDot): SavedStandardComponent | undefined {
  if (hoverDot === tool.start) return undefined;
  const {part} = tool;
  const [start, end] = leadsWithEndAt(part, tool.movesStart, hoverDot);
  const ghost = new PlacedStandardComponent(part.definitionId, start, end);
  ghost.value = part.value;
  ghost.color = part.color;
  return ghost.serialize();
}

// Change Length (src/features/lead-length.ts): the part's moving end follows the pointer as a
// see-through preview; a click on a hole puts it there and goes back to Select with the part
// selected. Escape drops the tool, changing nothing.
export const leadLengthTool: ToolBehavior<LeadLengthTool> = {
  onPointerDown(tool, {hoverDot}) {
    if (!hoverDot) return false;
    if (!finishLeadLength(tool.part, tool.movesStart, hoverDot)) ToolState.active = {kind: "select"};
    return true;
  },

  drawPreview(tool, hoverDot, painter) {
    const entry = movedEntry(tool, hoverDot);
    if (entry) drawPart(painter, {kind: "standard-component", entry}, previewLook());
  },

  preview(tool, hoverDot) {
    const entry = movedEntry(tool, hoverDot);
    return entry ? {parts: [{kind: "standard-component", entry}]} : undefined;
  },

  statusText(tool) {
    const name = tool.part.getDefinition()?.name ?? "part";
    return `Changing ${tool.part.ref} ${name}'s length [Click the hole for the moving end • Esc to cancel]`;
  },
};
