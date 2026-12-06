import {GridPos} from "../project-file/grid";
import {SavedWire} from "../project-file/project-file";
import type {RequiredPin} from "../project-file/requirements";

export interface NetHighlight {
  requirements?: RequiredPin[];
  // Its pins ("U1.8"), how the Nets panel finds the net again after the board changes (by its
  // wires when it has no pins).
  pins: string[];
  holes: GridPos[];
  wires: SavedWire[];
  // A board problem lit up in the Nets panel instead of a net (board-nets.ts' problemKey()).
  problem?: string;
}

// The net picked in the Nets panel (nets-panel.ts), lit up on the board by redrawCanvas().
export class NetHighlightState {
  static current?: NetHighlight;
}
