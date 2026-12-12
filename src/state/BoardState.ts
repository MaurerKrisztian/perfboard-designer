import {BoardType, SavedHoleNames, StripDirection} from "../project-file/project-file";

// What kind of board the layout is on. Change it through setBoardSetup (board-type.ts), which
// also keeps the sidebar switches and the Cut tool in step. Strip cuts live on the dots
// (IDot.cut), so they survive a resize and stay put while the board is shown as a perfboard.
export interface BoardSetup {
  type: BoardType;
  // Stripboard only; kept while on a perfboard so switching back restores it.
  strips: StripDirection;
}

export class BoardState {
  static setup: BoardSetup = {type: "perfboard", strips: "horizontal"};
  // How many holes of space the board keeps round it for parts off it (SavedBoard.offBoardSpace):
  // 0 for none. The grid's dots reach that far (createDotGrid), so it changes as a resize does.
  static offBoardSpace = 0;
  // How the board's own printing names its holes (SavedBoard.holeNames, as keptHoleNames() keeps
  // them): undefined for the usual names. Set through setHoleNames (hole-names.ts).
  static holeNames?: SavedHoleNames;

  static get isStripboard(): boolean {
    return BoardState.setup.type === "stripboard";
  }
}
