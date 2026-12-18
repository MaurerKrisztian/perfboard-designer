import {PartState} from "../state/PartState";
import {DEFAULT_APPEARANCES, sameAppearance} from "../project-file/board-appearance";
import {BoardSetup, BoardState} from "../state/BoardState";
import {HistoryState} from "../state/HistoryState";
import {ToolState} from "../state/ToolState";
import {redrawCanvas} from "./draw-canvas";
import {reportUsage} from "./analytics";

// Perfboard or stripboard, and a stripboard's strip direction. Switching only changes how the
// board is drawn and saved: wires, parts, marked holes and strip cuts all stay where they are.

// Puts the board into this setup, without recording history: for loading and undo/redo. The
// caller redraws.
export function setBoardSetup(setup: BoardSetup) {
  BoardState.setup = {...setup};
  // The Cut tool exists only on a stripboard.
  if (!BoardState.isStripboard && ToolState.active.kind === "cut") ToolState.active = {kind: "select"};
}

export function mountsInUse() {
  return PartState.parts.some(part => part.kind === "advanced-component" && part.anchorDot.mount);
}

// The Board section's switches: one undoable step.
export function switchBoard(change: Partial<BoardSetup>) {
  const from = BoardState.setup;
  const to = {...from, ...change};
  // Keep the drills under fitted hardware when switching board types.
  if (to.type !== "breadboard" && mountsInUse() && !to.appearances?.[to.type]?.mounting) {
    const appearance = to.appearances?.[to.type] ?? DEFAULT_APPEARANCES[to.type];
    to.appearances = {...to.appearances, [to.type]: {...appearance, mounting: true}};
  }
  if (to.type === from.type && to.strips === from.strips &&
    sameAppearance(to.appearances?.perfboard, from.appearances?.perfboard) &&
    sameAppearance(to.appearances?.stripboard, from.appearances?.stripboard)) return;
  setBoardSetup(to);
  HistoryState.record({type: "set", kind: "board", from, to});
  redrawCanvas();
  if (to.type !== from.type) reportUsage({name: "switch_board", board_type: to.type});
}
