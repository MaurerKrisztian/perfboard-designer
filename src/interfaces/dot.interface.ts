import type {MountingHole} from "../project-file/mounting-holes";

export interface IDot {
  // A mechanical anchor used only by a spacer, never part of the electrical grid.
  mount?: MountingHole;
  // The hole's note ("+9V"), shown under it.
  description?: string | null;
  // Stripboard only: the strip is cut (drilled through) at this hole. See SavedStripboard.cuts.
  cut?: boolean;
  // Not a hole: a place in the space round the board for parts off it (the board's offBoardSpace,
  // src/project-file/off-board.ts), where a part's pins and wire ends go but no note, cut or solder
  // path does.
  offBoard?: boolean;
  // A half-grid jumper bend or a breadboard's place with no hole (its margins, its channel, the rows its numbers are printed in,
  // a rail's gaps): nothing goes in it, though a wire may bend over it. See breadboard.ts.
  noHole?: boolean;
  x: number,
  y: number,
}
