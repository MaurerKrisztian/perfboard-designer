import {type BoardPart, drawPart} from "../../board-render";
import {IDot} from "../../interfaces/dot.interface";
import {toGridPos} from "../../project-file/grid";
import {ActiveTool, Rotation, ToolState} from "../../state/ToolState";
import {placePart} from "../placed-parts";
import {icKey} from "../catalog/catalog-keys";
import {recordRecentKey} from "../catalog/recent-components";
import {drawRefusal, previewLook, REFUSED_COLOR, ToolBehavior} from "./tool";
import {pinsRefusal} from "../off-board";
import {icPins} from "../../parts/part-geometry";
import {gridToPx} from "../../project-file/grid";
import type {SavedIc} from "../../project-file/project-file";
import {applyPlan, plannedPartPlaced, plannedStatus} from "./planned-part";

type IcTool = Extract<ActiveTool, {kind: "ic"}>;

// The chip or board itself, where it would land.
function ghostAt(tool: IcTool, hoverDot: IDot): BoardPart {
  const template = tool.template;
  return {kind: "ic", entry: {
    ref: "",
    name: template.name,
    widthPin: template.widthPin,
    heightPin: template.heightPin,
    rotation: template.rotationAngle as Rotation,
    pinDescription: template.pinDescription,
    at: toGridPos(hoverDot),
    category: template.category,
  }};
}

// Why the chip can't go there (off-board.ts): across the board's edge, or a pin where a breadboard
// has no hole.
function refusal(ghost: BoardPart): string | undefined {
  return pinsRefusal(icPins(ghost.entry as SavedIc).map(({at: [col, row]}) => ({x: gridToPx(col), y: gridToPx(row)})));
}

// One click places a copy of the armed catalog IC with its top-left pin on the pad, then disarms
// (unless Shift is held, to place another). Not across the board's edge: there it stays armed.
export const icTool: ToolBehavior<IcTool> = {
  onPointerDown(tool, {hoverDot, keepArmed}) {
    if (!hoverDot) return false;
    const newInstance = tool.template.clone();
    newInstance.updatePosition(hoverDot.x, hoverDot.y);
    if (tool.planned) applyPlan(newInstance, tool.planned);
    if (!placePart(newInstance, tool.planned?.ref)) return true;
    if (tool.planned) {
      plannedPartPlaced(tool.planned);
      return true;
    }
    // The catalog entry the copy came from, which is what the Components panel lists
    recordRecentKey(icKey(tool.template.armedFrom ?? tool.template));
    if (!keepArmed) ToolState.active = {kind: "select"};
    return true;
  },

  drawPreview(tool, hoverDot, painter) {
    // Translucent, where it will land.
    const ghost = ghostAt(tool, hoverDot);
    drawPart(painter, ghost, previewLook());
    const refused = refusal(ghost);
    if (refused) drawRefusal(painter, hoverDot, refused);
  },

  preview(tool, hoverDot) {
    const ghost = ghostAt(tool, hoverDot);
    return {parts: [ghost], ...(refusal(ghost) ? {ring: {dot: hoverDot, color: REFUSED_COLOR}} : {})};
  },

  statusText(tool) {
    if (tool.planned) return plannedStatus(tool.planned, tool.template.name, "Click a pad for its pin 1 corner • R to rotate");
    return `${tool.template.name} [Click a pad to place it • R to rotate • Shift+click to place more]`;
  },
};
