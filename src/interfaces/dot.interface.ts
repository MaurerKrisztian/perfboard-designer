export interface IDot {
  // The hole's note ("+9V"), shown under it.
  description?: string | null;
  // Stripboard only: the strip is cut (drilled through) at this hole. See SavedStripboard.cuts.
  cut?: boolean;
  // Not a hole: a place in the space round the board for parts off it (the board's offBoardSpace,
  // src/project-file/off-board.ts), where a part's pins and wire ends go but no note, cut or solder
  // path does.
  offBoard?: boolean;
  x: number,
  y: number,
}
