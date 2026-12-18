import {solderJoints} from "../board-render";
import {DotState} from "../state/DotState";
import {ViewState} from "../state/ViewState";
import {onRedraw, redrawCanvas} from "./draw-canvas";
import {boardSnapshot} from "./project/save-project";
import {resetInteraction} from "./reset-interaction";
import {onToolPicked} from "./active-tool";
import {reportUsage} from "./analytics";
import {setBoard3d} from "./board-3d/board-3d";
import {BoardState} from "../state/BoardState";
import {onLayoutSwitch} from "./layouts";

// The solder side view: the board from below, mirrored, with every joint to solder marked (drawn
// by the board renderer, view.solderSide). It's for looking at, so while it's on the board only
// pans and zooms (select.ts, board-touch.ts and hover.ts check ViewState.solderSide). Picking a
// tool turns it off, and so does the 3D board, which it turns off in turn (the 3D board shows the
// solder side from below). Downloads show it too.

export function setSolderSide(on: boolean) {
  // A breadboard is never turned over: nothing's soldered on it.
  if (on && BoardState.isBreadboard) return;
  if (ViewState.solderSide === on) return;
  if (on) setBoard3d(false);
  ViewState.solderSide = on;
  if (on) {
    resetInteraction();
    DotState.hoverTarget = undefined;
    ViewState.hoverValue = undefined;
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

// Undo still works while it's on, so the count follows the board; picking a tool turns it off.
export function trackSolderSide() {
  onRedraw(() => {
    if (ViewState.solderSide) countJoints();
  });
  onToolPicked(() => setSolderSide(false));
  onLayoutSwitch(kind => {
    if (kind === "breadboard") setSolderSide(false);
  });
}
