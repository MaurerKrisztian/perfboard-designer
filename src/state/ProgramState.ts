import type {Program} from "../project-file/programs";

// The programs in the open project's microcontrollers (src/project-file/programs.ts), by their part's
// identity, saved with the board (src/features/programs.ts changes them). One whose part is gone stays
// here while the project is open, as an undo may bring the part back: it isn't saved.
export class ProgramState {
  static programs: ReadonlyMap<string, Program> = new Map();
}
