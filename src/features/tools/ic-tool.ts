import {type BoardPart, drawPart} from "../../board-render";
import {IDot} from "../../interfaces/dot.interface";
import {toGridPos} from "../../project-file/grid";
import {ActiveTool, Rotation, ToolState} from "../../state/ToolState";
import {placePart} from "../placed-parts";
import {icKey} from "../catalog/catalog-keys";
import {recordRecentKey} from "../catalog/recent-components";
import {drawRefusal, previewLook, REFUSED_COLOR, ToolBehavior} from "./tool";
import {pinsRefusal} from "../off-board";
import {holesInTheWay, landingDot} from "../breadboard-holes";
import {BoardState} from "../../state/BoardState";
import {icPins} from "../../parts/part-geometry";
import {GridPos, gridToPx} from "../../project-file/grid";
import type {SavedIc} from "../../project-file/project-file";
import {applyPlan, plannedPartPlaced, plannedStatus} from "./planned-part";

type IcTool = Extract<ActiveTool, {kind: "ic"}>;

// Where its top-left pin goes with the pointer on `hoverDot`: there, or on a breadboard in the nearest
// holes that take every pin, across its channel or from one board to the next.
function landing(tool: IcTool, hoverDot: IDot): IDot {
  const {widthPin, heightPin, rotationAngle} = tool.template;
  const pins = icPins({at: [0, 0], widthPin, heightPin, rotation: rotationAngle as Rotation}).map(({at}): GridPos => at);
  return landingDot(hoverDot, pins, "ic");
}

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
    at: toGridPos(landing(tool, hoverDot)),
    category: template.category,
  }};
}

// Why the chip can't go there (off-board.ts), if it can't: across the board's edge, or a pin where a
// breadboard has no hole or a taken one, and those in its way.
function refusal(ghost: BoardPart): {reason: string; inTheWay: GridPos[]} | undefined {
  const pins = icPins(ghost.entry as SavedIc).map(({at}) => at);
  const reason = pinsRefusal(pins.map(([col, row]) => ({x: gridToPx(col), y: gridToPx(row)})));
  return reason ? {reason, inTheWay: holesInTheWay(pins)} : undefined;
}

// One click places a copy of the armed catalog IC with its top-left pin on the pad, then disarms
// (unless Shift is held, to place another). Not across the board's edge: there it stays armed.
export const icTool: ToolBehavior<IcTool> = {
  onPointerDown(tool, {hoverDot, keepArmed}) {
    if (!hoverDot) return false;
    const newInstance = tool.template.clone();
    const {x, y} = landing(tool, hoverDot);
    newInstance.updatePosition(x, y);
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
    if (refused) drawRefusal(painter, hoverDot, refused.reason, refused.inTheWay);
  },

  preview(tool, hoverDot) {
    const ghost = ghostAt(tool, hoverDot);
    const refused = refusal(ghost);
    return {parts: [ghost], ...(refused ? {ring: {dot: hoverDot, color: REFUSED_COLOR}, inTheWay: refused.inTheWay} : {})};
  },

  statusText(tool) {
    if (BoardState.isBreadboard) {
      const hint = "Click where it goes: it snaps in • R to turn it round";
      return tool.planned ? plannedStatus(tool.planned, tool.template.name, hint) : `${tool.template.name} [${hint} • Shift+click to place more]`;
    }
    if (tool.planned) return plannedStatus(tool.planned, tool.template.name, "Click a pad for its pin 1 corner • R to rotate");
    return `${tool.template.name} [Click a pad to place it • R to rotate • Shift+click to place more]`;
  },
};
