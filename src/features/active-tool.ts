import {ActiveTool, ToolState} from "../state/ToolState";
import {SelectionState} from "../state/SelectionState";
import {redrawCanvas} from "./draw-canvas";
import {BoardState} from "../state/BoardState";

const toolListeners: ((tool: ActiveTool) => void)[] = [];

// Runs `listener` whenever a tool is picked (the solder side view turns itself off for one that works
// only from above, solder-view.ts).
export function onToolPicked(listener: (tool: ActiveTool) => void) {
  toolListeners.push(listener);
}

// Switches what a click on the board does: a toolbar mode, or a placement tool (replacing any
// other). The UI's highlights follow ToolState, so the redraw is all they need.
export function setActiveTool(tool: ActiveTool) {
  if (BoardState.isBreadboard && tool.kind === "solder") return;
  ToolState.active = facingBreadboard(tool);
  // Select more is for Select mode.
  if (tool.kind !== "select") SelectionState.adding = false;
  for (const listener of toolListeners) listener(tool);
  redrawCanvas();
}

// On a breadboard a chip (or a two-row dev board) goes across the middle channel, its two rows of
// pins along it: one armed upright is turned to lie that way, as it's drawn in datasheets, its
// notch to the left and pin 1 at the bottom left.
export function facingBreadboard(tool: ActiveTool): ActiveTool {
  if (BoardState.isBreadboard && tool.kind === "ic" && tool.template.rotationAngle % 180 === 0 && tool.template.heightPin > 1) {
    const turns = tool.template.rotationAngle === 0 ? 3 : 1;
    for (let i = 0; i < turns; i++) tool.template.rotate();
  }
  return tool;
}
