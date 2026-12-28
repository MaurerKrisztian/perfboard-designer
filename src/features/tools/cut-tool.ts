import {BoardState} from "../../state/BoardState";
import {HistoryState} from "../../state/HistoryState";
import {ActiveTool} from "../../state/ToolState";
import {ToolBehavior} from "./tool";

type CutTool = Extract<ActiveTool, {kind: "cut"}>;

const PREVIEW_RADIUS = 20;
const CUT_PREVIEW_COLOR = "#f87171";
const MEND_PREVIEW_COLOR = "#4ade80";

// Stripboard only (its toolbar button is hidden on a perfboard): a click on a hole cuts the strip
// there, and a click on a cut hole mends it. Off the board there's no strip to cut.
export const cutTool: ToolBehavior<CutTool> = {
  onPointerDown(_tool, {hoverDot}) {
    if (!hoverDot || !BoardState.stripAt(hoverDot) || hoverDot.offBoard) return true;
    hoverDot.cut = !hoverDot.cut;
    HistoryState.record({type: "set", kind: "cut", dot: hoverDot, cut: hoverDot.cut});
    return true;
  },

  drawPreview(_tool, hoverDot, painter) {
    if (!BoardState.stripAt(hoverDot) || hoverDot.offBoard) return;
    const color = hoverDot.cut ? MEND_PREVIEW_COLOR : CUT_PREVIEW_COLOR;
    painter.circle(hoverDot.x, hoverDot.y, PREVIEW_RADIUS, {stroke: {paint: color, width: 2, dash: [4, 3]}});
    painter.text(hoverDot.cut ? "Mend strip" : "✂ Cut strip", hoverDot.x, hoverDot.y - PREVIEW_RADIUS - 6, {
      font: {family: "sans", size: 11, weight: 700}, color, align: "center",
    });
  },

  preview: (_tool, hoverDot) => BoardState.stripAt(hoverDot) && !hoverDot.offBoard
    ? {ring: {dot: hoverDot, color: hoverDot.cut ? MEND_PREVIEW_COLOR : CUT_PREVIEW_COLOR}} : undefined,

  statusText: () => "Cut [Click a hole to cut the strip there, again to mend it]",
};
