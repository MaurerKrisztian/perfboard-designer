import type {IChange} from "../interfaces/change.interface";
import type {AutoplaceStats, UnplacedReason} from "../project-file/autoplace/autoplace";
import {AutoplaceOptions, DEFAULT_AUTOPLACE_OPTIONS} from "../project-file/autoplace/options";

// The auto-placer in the editor (features/autoplace.ts): its settings, the run in progress and what
// the last one did, shown in the Nets panel's Required connections.

export interface AutoplaceRun {
  // The required parts asked for, by identity; absent: every part to place.
  parts?: string[];
  // How far it's got, from 0 to 1.
  progress: number;
}

export interface AutoplaceOutcome {
  // Another layout and settings should repeat the same scope.
  wholeLayout?: boolean;
  parts?: string[];
  stats: AutoplaceStats;
  // The parts it couldn't place, and why.
  unplaced: {id: string; ref: string; reason: UnplacedReason}[];
  // The undoable step that added its parts and cuts; absent when it added nothing.
  change?: IChange;
  // The board changed while it worked, so nothing was added.
  stale?: boolean;
  // The seed it laid the board out with: Try another layout takes the next.
  seed: number;
}

export class AutoplaceState {
  // As the Auto-place settings dialog last left them, remembered between visits.
  static settings: AutoplaceOptions = DEFAULT_AUTOPLACE_OPTIONS;
  // Wire the board with the autorouter once its parts are placed, as its own undoable step.
  static thenRoute = true;
  static running?: AutoplaceRun;
  static last?: AutoplaceOutcome;
}
