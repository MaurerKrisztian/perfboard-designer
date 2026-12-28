import type {SimulationSettings} from "../../simulation";
import type {ScopeChannel} from "../../simulation-player";

// Simulate mode as the editor holds it: whether the circuit runs and how it's shown. What it does as
// it runs is with what runs it (simulation-run.ts), loaded once it's first turned on, so nothing the
// rest of the editor imports from here brings the simulator along.

export interface SimulationShow {
  // The wires in their voltage's colours, the current as dots along them, each net's voltage in figures.
  voltages: boolean;
  currents: boolean;
  values: boolean;
  // What buzzers and speakers make of it.
  sound: boolean;
}

/** What the next click on the picture is for, while something's being pointed at. */
export interface SimulationPick {
  // What to tell the person to do: "Click a wire or a pin".
  says: string;
  // A pin of a part, on the net clicked.
  done: (pin: {part: string; pin: number}) => void;
}

/** What's kept of a project's simulation in this browser, beside the project (project-store.ts). */
export interface SimulationRecord {
  settings?: SimulationSettings;
  channels?: ScopeChannel[];
}

export class SimulationState {
  static on = false;
  static paused = false;
  // How much faster than real time it's meant to run; below 1, slower.
  static speed = 1;
  static show: SimulationShow = {voltages: true, currents: true, values: true, sound: true};
  // What was set apart from the project, on every side the same: the supplies, the switches and knobs.
  static settings: SimulationSettings = {};
  // What the scope is on, and whether it's spread out over the foot of the page.
  static channels: ScopeChannel[] = [];
  static scopeSpread = false;
  static pick?: SimulationPick;
}
