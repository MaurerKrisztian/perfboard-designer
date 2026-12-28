import type {ProjectFile} from "../project-file/project-file";
import type {SimulationCircuit} from "../simulation";
import {Lookout, type ScopeChannel, TraceBuffer} from "./channels";
import {SimulationRunner} from "./runner";

// One circuit running, with all that's kept of it as it does: what the scope's channels have recorded,
// and what may be worth putting on it.

export interface PlayedListener {
  // A circuit's been built, and has yet to run.
  built(circuit: SimulationCircuit, project: ProjectFile): void;
  ran(): void;
  failed(): void;
}

export class PlayedCircuit {
  readonly runner: SimulationRunner;
  // What each of the scope's channels has recorded, by its id.
  readonly traces = new Map<string, TraceBuffer>();
  lookout?: Lookout;

  constructor(on: PlayedListener) {
    this.runner = new SimulationRunner({
      built: (circuit, project) => {
        this.lookout = new Lookout(circuit);
        on.built(circuit, project);
      },
      ran: (frame, recordings) => {
        this.lookout?.ranges.add(frame);
        for (const {id, times, values} of recordings) {
          // What was still on its way of one no longer recorded would bring back its trace, to be carried
          // on from, across the gap, if it's ever recorded again.
          if (!this.runner.records(id)) continue;
          let trace = this.traces.get(id);
          if (!trace) this.traces.set(id, trace = new TraceBuffer());
          trace.append(times, values);
        }
        on.ran();
      },
      failed: () => on.failed(),
    });
  }

  /** So many seconds of the screen's time have passed. */
  run(seconds: number, speed: number) {
    this.runner.run(seconds, speed);
    if (this.lookout) this.lookout.ranFor += seconds;
  }

  /** Records what the scope's on, and what it may be on next while that's still being found out; what
   *  else it had goes. */
  record(channels: ScopeChannel[]) {
    const {lookout, traces} = this;
    if (lookout && channels.some(({auto}) => !auto)) lookout.likely = [];
    const all = [...channels, ...(lookout?.likely ?? []).filter(({id}) => !channels.some(channel => channel.id === id))];
    const ids = new Set(all.map(({id}) => id));
    for (const id of Array.from(traces.keys())) if (!ids.has(id)) traces.delete(id);
    this.runner.record(all);
  }

  stop() {
    this.runner.stop();
  }
}
