import {DEFAULT_APPEARANCES} from "../project-file/board-appearance";
import {panelAt} from "../project-file/panels";
import {toGridPos} from "../project-file/grid";
import {Panel, BoardType, SavedHoleNames, StripDirection} from "../project-file/project-file";
import {BreadboardSetup, DEFAULT_BREADBOARD_SIZE} from "../project-file/breadboard";

// What kind of board the layout is on. Change it through setBoardSetup (board-type.ts), which
// also keeps the sidebar switches and the Cut tool in step. Strip cuts live on the dots
// (IDot.cut), so they survive a resize and stay put while the board is shown as a perfboard.
export interface BoardSetup {
  panels?: Panel[];
  type: BoardType;
  // Stripboard only; kept while on a perfboard so switching back restores it.
  strips: StripDirection;
  // Switching types keeps the other surface available until the project closes.
  appearances: typeof DEFAULT_APPEARANCES;
}

export class BoardState {
  static setup: BoardSetup = {type: "perfboard", strips: "horizontal", appearances: DEFAULT_APPEARANCES};
  // A breadboard's size (breadboard.ts), while the layout open is the breadboard (setup.type
  // "breadboard"); its grid is that size's. Changed like a resize (src/features/breadboard-size.ts).
  static breadboard: BreadboardSetup = {size: DEFAULT_BREADBOARD_SIZE};
  // How many holes of space the board keeps round it for parts off it (SavedBoard.offBoardSpace):
  // 0 for none. The grid's dots reach that far (createDotGrid), so it changes as a resize does.
  static offBoardSpace = 0;
  // How the board's own printing names its holes (SavedBoard.holeNames, as keptHoleNames() keeps
  // them): undefined for the usual names. Set through setHoleNames (hole-names.ts).
  static holeNames?: SavedHoleNames;

  static get isStripboard(): boolean {
    return BoardState.setup.type === "stripboard";
  }

  static get hasStrips(): boolean {
    return BoardState.isStripboard || !!BoardState.setup.panels?.some(p => p.type === "stripboard");
  }

  static stripAt(point: {x: number; y: number}) {
    const {panels, type} = BoardState.setup;
    return (panels ? panelAt(panels, toGridPos(point))?.type : type) === "stripboard";
  }

  // The layout open is the breadboard: nothing soldered, a hole takes one thing, the board's own
  // strips and rails.
  static get isBreadboard(): boolean {
    return BoardState.setup.type === "breadboard";
  }
}
