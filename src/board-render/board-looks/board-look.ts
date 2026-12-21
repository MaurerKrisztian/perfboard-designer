import {SavedBoard} from "../../project-file/project-file";
import {Painter, Stamp} from "../painter/painter";

// How the soldered board surface or breadboard is drawn. Electrical connections
// are resolved separately in src/project-file/nets.ts.
export interface BoardLook {
  // The board itself, plus any copper shared by several holes (a stripboard's strips and their
  // cuts). Painted first, under everything else.
  paintBoard(painter: Painter, board: SavedBoard, width: number, height: number, zoom?: number): void;
  // A hole, stamped at every hole that has nothing on top hiding it.
  hole: Stamp;
  // Optional square markers at five-hole intersections.
  locator?: Stamp;
}
