import {surfaceLook} from "./surface-look";
import {BoardType, SavedBoard} from "../../project-file/project-file";
import {BoardLook} from "./board-look";
import {perfboardLook} from "./perfboard-look";
import {stripboardLook} from "./stripboard-look";
import {breadboardLook} from "./breadboard-look";

// A new board type is a new look here, plus its BoardType in the project file.
const LOOKS: Record<BoardType, BoardLook> = {
  "perfboard": perfboardLook,
  "stripboard": stripboardLook,
  "breadboard": breadboardLook,
};

export function boardLookFor(board: SavedBoard, below = false): BoardLook {
  if (board.type !== "breadboard" && board.appearance) return surfaceLook(board.type, board.appearance, below);
  return LOOKS[board.type];
}
