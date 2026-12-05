import type {SavedBuildPlan} from "../project-file/project-file";

// The open project's build guide (src/features/build-mode.ts): the order its maker set, saved with
// the board (absent: the automatic order), and build mode, the board shown a step at a time while
// it's built, with what's been ticked off so far (kept in this browser, beside the project).
export class BuildState {
  // The project file's `build`: the steps its maker set.
  static plan?: SavedBuildPlan;
  // Build mode is on: the board shows the step being built, read-only but for ticking things off.
  static on = false;
  // The step showing, an index into the build guide's steps.
  static step = 0;
  // What's been ticked off, by buildTickKey(): a part, as it's placed, once it's soldered in.
  static done = new Set<string>();
  // Later steps' parts shown faintly over the board, to see what's coming.
  static showNext = false;
  // Changing the order (the Build panel's Edit order): the board shows everything with each part's
  // step on it, and a click on a part or wire moves it into the step being edited.
  static editing = false;
  static editStep = 0;
  // The item a click on the board would tick, by item key: its line in the panel lights up.
  static hovered?: string;
  // The step just finished by its last tick (or, `all`, the whole build), for a moment's "done".
  static finished?: {step: number; at: number; all?: boolean};
}
