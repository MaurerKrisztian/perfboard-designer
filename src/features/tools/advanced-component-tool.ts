import {spacerMountAt} from "../spacer-mounts";
import {drawPart} from "../../board-render";
import {ActiveTool, ToolState} from "../../state/ToolState";
import {IDot} from "../../interfaces/dot.interface";
import {newFootprint, plannedDefinitionFor} from "../../parts/custom-parts";
import {PlacedAdvancedComponent} from "../advanced-components/placed-advanced-component";
import {findDotAt} from "../dot-lookup";
import {placePart} from "../placed-parts";
import {advancedKey, customPartKey} from "../catalog/catalog-keys";
import {recordRecentKey} from "../catalog/recent-components";
import {drawRefusal, previewLook, REFUSED_COLOR, ToolBehavior} from "./tool";
import {partRefusal, pinsRefusal} from "../off-board";
import {holesInTheWay, landingDot} from "../breadboard-holes";
import {pinsFrom} from "../pins-from";
import {toGridPos} from "../../project-file/grid";
import {applyPlan, commitPlannedTurn, plannedPartPlaced, plannedStatus} from "./planned-part";

type AdvancedComponentTool = Extract<ActiveTool, {kind: "advanced-component"}>;

// The part the tool places at `dot`, a user-made part with its spec, a planned one (from the To
// place list) as its plan says: a pin block of its size, placed on one click. On a breadboard it goes
// in the nearest holes that take its pins.
function partAt(tool: AdvancedComponentTool, dot: IDot, rotation = tool.rotation): PlacedAdvancedComponent {
  const part = new PlacedAdvancedComponent(tool.definitionId, dot, rotation);
  if (tool.custom) part.custom = tool.custom;
  part.footprint = newFootprint(tool).footprint;
  if (tool.planned) applyPlan(part, tool.planned);
  part.setAnchorDots([landingDot(dot, pinsFrom(part, dot), part.kind)]);
  return part;
}

const recentKey = (tool: AdvancedComponentTool) => tool.custom ? customPartKey(tool.custom.id) : advancedKey(tool.definitionId);

// A grid-sizable block (header pins) spanned between two corner pads. The lattice grows
// right/down from its anchor, so the anchor is the top-left corner of the spanned rect - neither
// clicked dot is it when spanning up and/or left. Always unrotated: the spanned rect already fixes
// the block's orientation, and a rotation would swing the lattice off the holes the user picked.
function spannedBlock(definitionId: string, a: IDot, b: IDot): PlacedAdvancedComponent | undefined {
  const anchorDot = findDotAt(Math.min(a.x, b.x), Math.min(a.y, b.y));
  if (!anchorDot) return undefined;
  const block = new PlacedAdvancedComponent(definitionId, anchorDot, 0);
  const {rows, cols} = PlacedAdvancedComponent.gridSpanFromDots(a, b);
  block.rows = rows;
  block.cols = cols;
  return block;
}

// The part as the tool would place it with the pointer on `hoverDot`: the second half of a
// two-click span previews the whole block the commit would place.
function ghostAt(tool: AdvancedComponentTool, hoverDot: IDot): PlacedAdvancedComponent | undefined {
  const def = plannedDefinitionFor(tool);
  if (!def) return undefined;
  return (def.gridSizable && !tool.planned && tool.start && spannedBlock(def.id, tool.start, hoverDot))
    || partAt(tool, hoverDot, def.gridSizable ? 0 : tool.rotation);
}

// The holes something's in that the part's pins would go in too, on a breadboard.
const inTheWay = (ghost: PlacedAdvancedComponent) => holesInTheWay(ghost.getPinPositions().map(toGridPos));

// Pins are rigid, so a single click anchors the component using the armed rotation, matching IC
// placement. The exception is a gridSizable part (header pins), whose block size is chosen by the
// user: that takes two clicks to span opposite corners, like a wire or a standard component.
// Either way placing drops back to Select with the new part selected; Shift keeps the tool armed.
// A part that would sit across the board's edge (off-board.ts) isn't placed, and the tool stays
// armed.
export const advancedComponentTool: ToolBehavior<AdvancedComponentTool> = {
  onPointerDown(tool, {hoverDot, keepArmed, x, y}) {
    const def = plannedDefinitionFor(tool);
    if (!tool.custom && def?.spacerHeightMm) hoverDot = spacerMountAt(x, y) ?? hoverDot;
    if (!hoverDot) return false;
    if (tool.planned) {
      const part = partAt(tool, hoverDot, def?.gridSizable ? 0 : tool.rotation);
      if (partRefusal(part)) return true;
      commitPlannedTurn(tool.planned);
      if (!placePart(part, tool.planned.ref)) return true;
      plannedPartPlaced(tool.planned);
      return true;
    }
    if (!def?.gridSizable) {
      if (!placePart(partAt(tool, hoverDot))) return true;
      recordRecentKey(recentKey(tool));
      if (!keepArmed) ToolState.active = {kind: "select"};
      return true;
    }
    if (!tool.start) {
      if (pinsRefusal([hoverDot])) return true;
      tool.start = hoverDot;
      return true;
    }
    const block = spannedBlock(tool.definitionId, tool.start, hoverDot);
    if (block) {
      // Across the board's edge: the first corner stays for another try.
      if (!placePart(block)) return true;
      recordRecentKey(recentKey(tool));
      if (!keepArmed) ToolState.active = {kind: "select"};
    }
    tool.start = undefined;
    return true;
  },

  drawPreview(tool, hoverDot, painter) {
    const ghost = ghostAt(tool, hoverDot);
    if (!ghost) return;
    drawPart(painter, {kind: "advanced-component", entry: ghost.previewEntry()}, previewLook());
    const refused = partRefusal(ghost);
    if (refused) drawRefusal(painter, hoverDot, refused, inTheWay(ghost));
  },

  preview(tool, hoverDot) {
    const ghost = ghostAt(tool, hoverDot);
    if (!ghost) return undefined;
    return {
      parts: [{kind: "advanced-component", entry: ghost.previewEntry()}],
      ...(partRefusal(ghost) ? {ring: {dot: hoverDot, color: REFUSED_COLOR}, inTheWay: inTheWay(ghost)} : {}),
    };
  },

  statusText(tool) {
    const def = plannedDefinitionFor(tool);
    const name = def?.name ?? "Component";
    if (tool.planned) {
      const size = tool.planned.rows && tool.planned.cols ? ` ${tool.planned.cols}×${tool.planned.rows}` : "";
      return plannedStatus(tool.planned, `${name}${size}`, "Click a pad to place it • R to rotate");
    }
    if (def?.spacerHeightMm) return `${name} [Click a mounting hole or pad • Shift+click to place more]`;
    if (def?.gridSizable) {
      return tool.start ? `Placing ${name} [Click the opposite corner • Shift+click to place more]` : `${name} [Click the first corner]`;
    }
    return `${name} [Click a pad to place it • R to rotate • Shift+click to place more]`;
  },
};
