import {solderJoints} from "../board-render";
import {DotState} from "../state/DotState";
import {LineState} from "../state/LineState";
import {ActiveTool, ToolState} from "../state/ToolState";
import {ViewState} from "../state/ViewState";
import {onRedraw, redrawCanvas} from "./draw-canvas";
import {boardSnapshot} from "./project/save-project";
import {resetInteraction} from "./reset-interaction";
import {onToolPicked} from "./active-tool";
import {reportUsage} from "./analytics";
import {setBoard3d} from "./board-3d/board-3d";
import {BoardState} from "../state/BoardState";
import {onLayoutSwitch} from "./layouts";
import {cancelMouseGesture} from "./select";
import {cancelTouchGesture} from "./board-touch";
import {cancelDrag} from "./component-drag";
import {cancelBox} from "./box-select";
import {cancelWireDrag} from "./wire-drag";
import {cancelReshape} from "./wire-reshape";

// The solder side view: the board from below, mirrored, with every joint to solder marked (drawn
// by the board renderer, view.solderSide). It's edited there as from above, by the same code, since
// Canvas.toDrawingCoordinates gives the board's own point under a pointer whichever way it's shown:
// a wire drawn goes on the solder side (wire-tool.ts's drawsOnSolderSide), solder paths and cuts are
// made where they show, and any wire can be selected, bent, moved and erased. The parts on the
// board's other side can't be picked up through it (placed-parts.ts's isWithinReach), and a tool that
// works from above turns the view off when it's picked, as the 3D board does, which it turns off in
// turn (the 3D board shows the solder side from below). Downloads show it too.

// The tools that work on the solder side.
const TOOLS_FROM_BELOW: ReadonlySet<ActiveTool["kind"]> = new Set<ActiveTool["kind"]>(["select", "eraser", "cut", "wire", "solder"]);

export function setSolderSide(on: boolean) {
  // A breadboard is never turned over: nothing's soldered on it.
  if (on && BoardState.isBreadboard) return;
  if (ViewState.solderSide === on) return;
  if (on) setBoard3d(false);
  // What's held is let go: the board turns over under the pointer, which is then on another hole.
  cancelMouseGesture();
  cancelTouchGesture();
  cancelDrag();
  cancelBox();
  cancelWireDrag();
  cancelReshape();
  DotState.hoverTarget = undefined;
  LineState.hoverLine = undefined;
  ViewState.hoverValue = undefined;
  ViewState.solderSide = on;
  if (on) {
    // The tool in hand and what's selected stay, but for a tool that works from above.
    if (!TOOLS_FROM_BELOW.has(ToolState.active.kind)) {
      resetInteraction();
      ToolState.active = {kind: "select"};
    }
    countJoints();
    reportUsage({name: "view_solder_side"});
  }
  redrawCanvas();
}

export function toggleSolderSide() {
  setSolderSide(!ViewState.solderSide);
}

function countJoints() {
  ViewState.solderJointCount = solderJoints(boardSnapshot()).length;
}

// The count follows the board as it's edited; picking a tool that works from above turns it off.
export function trackSolderSide() {
  onRedraw(() => {
    if (ViewState.solderSide) countJoints();
  });
  onToolPicked(tool => {
    if (!TOOLS_FROM_BELOW.has(tool.kind)) setSolderSide(false);
  });
  onLayoutSwitch(kind => {
    if (kind === "breadboard") setSolderSide(false);
  });
}
