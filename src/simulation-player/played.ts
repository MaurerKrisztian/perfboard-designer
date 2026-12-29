import {sketchBuilder} from "../sketch-worker";
import type {ProjectFile} from "../project-file/project-file";
import type {SimulationCircuit, SimulationSettings, SimulationSource} from "../simulation";
import {Lookout, type ScopeChannel, TraceBuffer} from "./channels";
import {ProgramNetwork} from "./network";
import {type LoadedProgram, LoadedPrograms, ProgramTexts} from "./programs";
import {type BuildOptions, SimulationRunner} from "./runner";
import {SerialLog} from "./serial";

// One circuit running, with all that's kept of it as it does: what the scope's channels have recorded,
// what may be worth putting on it, the programs loaded in its parts and what they've sent to their
// serial monitors.

export interface PlayedListener {
  // A circuit's been built, and has yet to run.
  built(circuit: SimulationCircuit, project: ProjectFile): void;
  ran(): void;
  failed(): void;
  // One of its programs has been compiled, or can't be.
  loaded?(): void;
}

interface Asked {
  project: ProjectFile;
  source: SimulationSource;
  settings: SimulationSettings;
}

export class PlayedCircuit {
  readonly runner: SimulationRunner;
  // What each of the scope's channels has recorded, by its id.
  readonly traces = new Map<string, TraceBuffer>();
  lookout?: Lookout;
  // What each part's program has sent to its serial monitor, or what came to whoever is at its other end, by
  // the part's id.
  readonly serial = new Map<string, SerialLog>();
  // The network each part's program is on, by the part's id.
  private readonly networks = new Map<string, ProgramNetwork>();
  private readonly programs: LoadedPrograms;
  private asked?: Asked;

  /** `texts`: what's to be loaded in each part, which circuits of one project on a page share. */
  constructor(on: PlayedListener, private readonly texts = new ProgramTexts()) {
    this.programs = new LoadedPrograms(texts, sketchBuilder, () => {
      const {asked} = this;
      if (asked) this.build(asked.project, asked.source, asked.settings);
      on.loaded?.();
    });
    this.runner = new SimulationRunner({
      built: (circuit, project) => {
        this.lookout = new Lookout(circuit);
        for (const network of this.networks.values()) network.rebuilt();
        on.built(circuit, project);
      },
      ran: (frame, recordings, serial, network) => {
        this.lookout?.ranges.add(frame);
        for (const {id, times, values} of recordings) {
          // What was still on its way of one no longer recorded would bring back its trace, to be carried
          // on from, across the gap, if it's ever recorded again.
          if (!this.runner.records(id)) continue;
          let trace = this.traces.get(id);
          if (!trace) this.traces.set(id, trace = new TraceBuffer());
          trace.append(times, values);
        }
        for (const {part, sent} of serial) this.serialOf(part).append(sent);
        for (const {part, events} of network) this.networkOf(part).hear(events);
        for (const one of this.networks.values()) one.settle();
        on.ran();
      },
      failed: () => on.failed(),
    });
  }

  /** Runs this from here on, its parts with the programs that are loaded in them, or, from the beginning
   *  (`fresh`), with those the project has now. */
  build(project: ProjectFile, source: SimulationSource, settings: SimulationSettings, options: BuildOptions = {}) {
    this.asked = {project, source, settings};
    if (options.fresh) {
      this.texts.clear();
      this.programs.clear();
      this.serial.clear();
    }
    const programs = this.programs.of(project, source);
    const restart = this.programs.takeRestarts();
    for (const part of restart) this.serial.get(part)?.clear();
    this.runner.build(project, source, {...settings, programs}, {...options, restart: [...options.restart ?? [], ...restart]});
  }

  /** Loads the program a part has in the project now, which begins again even if it's the same one. */
  load(part: string, project: ProjectFile, source: SimulationSource, settings: SimulationSettings) {
    this.programs.reload(project, part);
    this.build(project, source, settings);
  }

  /** What's loaded in a part. */
  loadedIn(part: string): LoadedProgram | undefined {
    return this.programs.in(part);
  }

  serialOf(part: string): SerialLog {
    let log = this.serial.get(part);
    if (!log) this.serial.set(part, log = new SerialLog());
    return log;
  }

  /** The network a part's program is on, for whoever opens its web pages. */
  networkOf(part: string): ProgramNetwork {
    let network = this.networks.get(part);
    if (!network) this.networks.set(part, network = new ProgramNetwork(ask => this.runner.net(part, ask)));
    return network;
  }

  /** Writes a line from a part's other end: from the phone a Bluetooth module is connected to. */
  say(part: string, text: string) {
    this.serialOf(part).say(text, this.runner.frame?.time ?? 0);
    this.runner.type(part, Array.from(new TextEncoder().encode(`${text}\n`)));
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
    this.asked = undefined;
    this.programs.clear();
    this.runner.stop();
  }
}
