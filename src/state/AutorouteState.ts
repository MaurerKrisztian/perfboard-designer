import type {IChange} from "../interfaces/change.interface";
import type {AutorouteStats, NetRouteReport} from "../project-file/autoroute/autoroute";
import {AutorouteOptions, DEFAULT_AUTOROUTE_OPTIONS} from "../project-file/autoroute/options";

// The autorouter in the editor (features/autoroute.ts): its settings, the run in progress and what
// the last one did, shown in the Nets panel's Required connections.

export interface AutorouteRun {
  // The required nets asked for, by id; absent: all of them.
  nets?: string[];
  // Every wire taken off first (and a stripboard's cuts, where it may cut), to route from scratch.
  fromScratch?: boolean;
  // How far it's got, from 0 to 1.
  progress: number;
}

export interface AutorouteOutcome {
  nets?: string[];
  fromScratch?: boolean;
  // What starting from scratch took off the board.
  removed?: {wires: number; cuts: number};
  stats: AutorouteStats;
  reports: NetRouteReport[];
  // Breadboard: the parts some of its wires go in under (by ref), and those of them, dev boards,
  // that would leave free holes by their pins across two breadboards.
  over: string[];
  couldGoAcross: string[];
  // The undoable step that added its wires and cuts; absent when it added nothing.
  change?: IChange;
  // The board changed while it worked, so nothing was added.
  stale?: boolean;
}

export class AutorouteState {
  // As the Autoroute settings dialog last left them, remembered between visits.
  static settings: AutorouteOptions = DEFAULT_AUTOROUTE_OPTIONS;
  // The From scratch switch beside Autoroute: take every wire off and route every net again. Not
  // remembered between visits, so Autoroute never clears a board unasked.
  static fromScratch = false;
  static running?: AutorouteRun;
  static last?: AutorouteOutcome;
}
