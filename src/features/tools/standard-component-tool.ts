import {ActiveTool, ToolState} from "../../state/ToolState";
import {IDot} from "../../interfaces/dot.interface";
import {getComponentDefinition, smdPackageOf} from "../../parts/component-definitions";
import {drawPart} from "../../board-render";
import {PlacedStandardComponent} from "../standard-components/placed-standard-component";
import {placePart} from "../placed-parts";
import {standardKey} from "../catalog/catalog-keys";
import {recordRecentKey} from "../catalog/recent-components";
import {drawRefusal, drawStartMarker, previewLook, REFUSED_COLOR, START_MARKER_COLOR, ToolBehavior} from "./tool";
import {partRefusal, pinsRefusal} from "../off-board";
import {applyPlan, plannedPartPlaced, plannedStatus} from "./planned-part";
import {findDotAt} from "../dot-lookup";
import {GridConfig} from "../../state/GridConfig";

type StandardComponentTool = Extract<ActiveTool, {kind: "standard-component"}>;

// Two-click span (one pad per lead). Placing drops back to Select with the new part selected, so
// its value is a tap away; Shift keeps the tool armed to place another. An end that would put the
// part across the board's edge (off-board.ts) is refused, and the start stays for another try. A
// part from the To place list (`planned`) is that required part, and the next one is armed. A
// surface-mount part (src/parts/smd-packages.ts) goes across pads its package's span apart in a row
// or a column: its end is that far from the start toward the pointer, so the second click can be
// anywhere that way; and it goes only on the board's own pads, not off the board or on a breadboard.
function partBetween(tool: StandardComponentTool, start: IDot, end: IDot): PlacedStandardComponent {
  const part = new PlacedStandardComponent(tool.definitionId, start, end);
  if (tool.planned) applyPlan(part, tool.planned);
  return part;
}

const isSmd = (tool: StandardComponentTool) => !!smdPackageOf(tool.definitionId);

// Where the part's end goes with the pointer at `pointer`: there, or for a surface-mount part, its
// span from the start along the row or column the pointer is furthest along (undefined on the start
// itself, or past the grid's edge).
function endFor(tool: StandardComponentTool, start: IDot, pointer: IDot): IDot | undefined {
  const smd = smdPackageOf(tool.definitionId);
  if (!smd) return pointer;
  const dx = pointer.x - start.x, dy = pointer.y - start.y;
  if (!dx && !dy) return undefined;
  const step = GridConfig.dotSpace * smd.span;
  return Math.abs(dx) >= Math.abs(dy)
    ? findDotAt(start.x + Math.sign(dx) * step, start.y)
    : findDotAt(start.x, start.y + Math.sign(dy) * step);
}

export const standardComponentTool: ToolBehavior<StandardComponentTool> = {
  onPointerDown(tool, {hoverDot, keepArmed}) {
    if (!hoverDot) return false;
    if (!tool.start) {
      if (pinsRefusal([hoverDot], undefined, isSmd(tool))) return true;
      tool.start = hoverDot;
      return true;
    }
    const end = endFor(tool, tool.start, hoverDot);
    if (tool.start !== hoverDot && end) {
      if (!placePart(partBetween(tool, tool.start, end), tool.planned?.ref)) return true;
      recordRecentKey(standardKey(tool.definitionId));
      if (tool.planned) plannedPartPlaced(tool.planned);
      else if (!keepArmed) ToolState.active = {kind: "select"};
    } else if (tool.start !== hoverDot) {
      // A surface-mount part with no hole that way for its end: the start stays for another try.
      return true;
    }
    tool.start = undefined;
    return true;
  },

  drawPreview(tool, hoverDot, painter) {
    const def = getComponentDefinition(tool.definitionId);
    if (!def) return;
    if (!tool.start) {
      const refusal = pinsRefusal([hoverDot], undefined, isSmd(tool));
      if (refusal) return drawRefusal(painter, hoverDot, refusal);
      drawStartMarker(painter, hoverDot, `Start ${def.name}`);
      return;
    }
    const end = endFor(tool, tool.start, hoverDot);
    if (!end) return;
    const ghost = partBetween(tool, tool.start, end);
    drawPart(painter, {kind: "standard-component", entry: ghost.serialize()}, previewLook());
    const refused = partRefusal(ghost);
    if (refused) drawRefusal(painter, end, refused);
  },

  preview(tool, hoverDot) {
    const def = getComponentDefinition(tool.definitionId);
    if (!def) return undefined;
    if (!tool.start) return {ring: {dot: hoverDot, color: pinsRefusal([hoverDot], undefined, isSmd(tool)) ? REFUSED_COLOR : START_MARKER_COLOR}};
    const end = endFor(tool, tool.start, hoverDot);
    if (!end) return {ring: {dot: tool.start, color: START_MARKER_COLOR}};
    const ghost = partBetween(tool, tool.start, end);
    return {parts: [{kind: "standard-component", entry: ghost.serialize()}], ...(partRefusal(ghost) ? {ring: {dot: end, color: REFUSED_COLOR}} : {})};
  },

  statusText(tool) {
    const def = getComponentDefinition(tool.definitionId);
    const name = def?.name ?? "Component";
    // A surface-mount part's end is the pad beside its start, whichever way the pointer is.
    const endPad = isSmd(tool) ? "Click toward the pad beside it" : "Click the end pad";
    if (tool.planned) {
      // A polarized part's first click is its start lead: say which lead that is.
      const first = def?.leadLabels ? ` (${def.leadLabels[0]})` : "";
      return plannedStatus(tool.planned, name, tool.start ? endPad : `Click the start pad${first}`);
    }
    return tool.start ? `Placing ${name} [${endPad} • Shift+click to place more]` : `${name} [Click the start pad]`;
  },
};
