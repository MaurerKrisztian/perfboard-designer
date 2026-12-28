import {BoardState} from "../state/BoardState";
import {HistoryState} from "../state/HistoryState";
import {redrawCanvas} from "./draw-canvas";
import {boardSize} from "./project/resize-grid";
import {reportUsage} from "./analytics";
import {GridPos} from "../project-file/grid";
import {holeName, keptHoleNames, NamedBoard, sameHoleNames} from "../project-file/hole-names";
import type {SavedHoleNames} from "../project-file/project-file";

// The open board's hole names: the usual ones (rows lettered from A at the top, columns numbered
// from 1 at the left) or, for a board printed another way or cut from a bigger one, its own
// (SavedBoard.holeNames, src/project-file/hole-names.ts), set in the Board section's Hole names.
// Everything that names a hole names it by them: the edge of the board, the build guide, the
// component list, the board's checks, the status.

// The open board as hole names need it.
export function namedBoard(): NamedBoard {
  if (BoardState.isBreadboard) return {...BoardState.breadboard, ...boardSize(), type: "breadboard"};
  if (BoardState.setup.panels) return {...boardSize(), panels: BoardState.setup.panels};
  return {...boardSize(), ...(BoardState.holeNames ? {holeNames: BoardState.holeNames} : {})};
}

// A hole of the open board by its name ("C5").
export function openHoleName(at: GridPos): string {
  return holeName(namedBoard(), at);
}

// Names the holes this way, as one undoable step; the usual names take them out of the file.
export function setHoleNames(names: SavedHoleNames | undefined) {
  const from = BoardState.holeNames;
  const to = keptHoleNames(names);
  if (sameHoleNames(from, to)) return;
  BoardState.holeNames = to;
  HistoryState.record({type: "set", kind: "hole-names", from, to});
  redrawCanvas();
  reportUsage({name: "set_hole_names"});
}
