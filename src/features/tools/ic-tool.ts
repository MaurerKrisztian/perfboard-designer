import {type BoardPart, drawPart} from "../../board-render";
import {IDot} from "../../interfaces/dot.interface";
import {toGridPos} from "../../project-file/grid";
import {ActiveTool, Rotation, ToolState} from "../../state/ToolState";
import {placePart} from "../placed-parts";
import {icKey} from "../catalog/catalog-keys";
import {recordRecentKey} from "../catalog/recent-components";
import {previewLook, ToolBehavior} from "./tool";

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

// One click places a copy of the armed catalog IC with its top-left pin on the pad, then disarms
// (unless Shift is held, to place another).
export const icTool: ToolBehavior<IcTool> = {
  onPointerDown(tool, {hoverDot, keepArmed}) {
    if (!hoverDot) return false;
    const newInstance = tool.template.clone();
    newInstance.updatePosition(hoverDot.x, hoverDot.y);
    placePart(newInstance);
    // The catalog entry the copy came from, which is what the Components panel lists
    recordRecentKey(icKey(tool.template.armedFrom ?? tool.template));
    if (!keepArmed) ToolState.active = {kind: "select"};
    return true;
  },

  drawPreview(tool, hoverDot, painter) {
    // Translucent, where it will land.
    drawPart(painter, ghostAt(tool, hoverDot), previewLook());
  },

  preview: (tool, hoverDot) => ({parts: [ghostAt(tool, hoverDot)]}),

  statusText(tool) {
    return `${tool.template.name} [Click a pad to place it • R to rotate • Shift+click to place more]`;
  },
};
