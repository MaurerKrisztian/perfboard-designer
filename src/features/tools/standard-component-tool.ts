import {ActiveTool, ToolState} from "../../state/ToolState";
import {IDot} from "../../interfaces/dot.interface";
import {getComponentDefinition} from "../../parts/component-definitions";
import {drawPart} from "../../board-render";
import {PlacedStandardComponent} from "../standard-components/placed-standard-component";
import {placePart} from "../placed-parts";
import {standardKey} from "../catalog/catalog-keys";
import {recordRecentKey} from "../catalog/recent-components";
import {drawRefusal, drawStartMarker, previewLook, REFUSED_COLOR, START_MARKER_COLOR, ToolBehavior} from "./tool";
import {partRefusal, pinsRefusal} from "../off-board";
import {applyPlan, plannedPartPlaced, plannedStatus} from "./planned-part";

type StandardComponentTool = Extract<ActiveTool, {kind: "standard-component"}>;

// Two-click span (one pad per lead). Placing drops back to Select with the new part selected, so
// its value is a tap away; Shift keeps the tool armed to place another. An end that would put the
// part across the board's edge (off-board.ts) is refused, and the start stays for another try. A
// part from the To place list (`planned`) is that required part, and the next one is armed.
function partBetween(tool: StandardComponentTool, start: IDot, end: IDot): PlacedStandardComponent {
  const part = new PlacedStandardComponent(tool.definitionId, start, end);
  if (tool.planned) applyPlan(part, tool.planned);
  return part;
}

export const standardComponentTool: ToolBehavior<StandardComponentTool> = {
  onPointerDown(tool, {hoverDot, keepArmed}) {
    if (!hoverDot) return false;
    if (!tool.start) {
      if (pinsRefusal([hoverDot])) return true;
      tool.start = hoverDot;
      return true;
    }
    if (tool.start !== hoverDot) {
      if (!placePart(partBetween(tool, tool.start, hoverDot), tool.planned?.ref)) return true;
      recordRecentKey(standardKey(tool.definitionId));
      if (tool.planned) plannedPartPlaced(tool.planned);
      else if (!keepArmed) ToolState.active = {kind: "select"};
    }
    tool.start = undefined;
    return true;
  },

  drawPreview(tool, hoverDot, painter) {
    const def = getComponentDefinition(tool.definitionId);
    if (!def) return;
    if (!tool.start) {
      const refusal = pinsRefusal([hoverDot]);
      if (refusal) return drawRefusal(painter, hoverDot, refusal);
      drawStartMarker(painter, hoverDot, `Start ${def.name}`);
      return;
    }
    const ghost = partBetween(tool, tool.start, hoverDot);
    drawPart(painter, {kind: "standard-component", entry: ghost.serialize()}, previewLook());
    const refused = partRefusal(ghost);
    if (refused) drawRefusal(painter, hoverDot, refused);
  },

  preview(tool, hoverDot) {
    const def = getComponentDefinition(tool.definitionId);
    if (!def) return undefined;
    if (!tool.start) return {ring: {dot: hoverDot, color: pinsRefusal([hoverDot]) ? REFUSED_COLOR : START_MARKER_COLOR}};
    const ghost = partBetween(tool, tool.start, hoverDot);
    return {parts: [{kind: "standard-component", entry: ghost.serialize()}], ...(partRefusal(ghost) ? {ring: {dot: hoverDot, color: REFUSED_COLOR}} : {})};
  },

  statusText(tool) {
    const def = getComponentDefinition(tool.definitionId);
    const name = def?.name ?? "Component";
    if (tool.planned) {
      // A polarized part's first click is its start lead: say which lead that is.
      const first = def?.leadLabels ? ` (${def.leadLabels[0]})` : "";
      return plannedStatus(tool.planned, name, tool.start ? "Click the end pad" : `Click the start pad${first}`);
    }
    return tool.start ? `Placing ${name} [Click the end pad • Shift+click to place more]` : `${name} [Click the start pad]`;
  },
};
