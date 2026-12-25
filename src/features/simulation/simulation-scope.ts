import {Scope} from "../../simulation-player";
import {notifySimulation} from "./simulation-events";
import type {SimulationSide} from "./simulation-sides";
import {SimulationState} from "./simulation-state";

// The editor's scope: on what the side that shows has recorded. All it does it does itself
// (src/simulation-player/scope.ts).

export const scope = new Scope(notifySimulation);

/** Paints it, at each frame of the screen. */
export function paintScope(side: SimulationSide | undefined, now: number) {
  const {frame} = side?.runner ?? {};
  const {channels, speed, paused} = SimulationState;
  scope.paint(side && frame ? {channels, traces: side.traces, now: frame.time, speed, paused} : undefined, now);
}
