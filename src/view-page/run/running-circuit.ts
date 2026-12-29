import type {ProjectFile} from "../../project-file/project-file";
import {type SimulationSettings, type SimulationSource, simulationSources} from "../../simulation";
import {
  circuitTime, type LoadedProgram, PlayedCircuit, type ProbePlace, type ProgramNetwork, Scope, type ScopeChannel, type SerialLog, SimulationSound, type SpeedAdvice, speedAdvice,
  withChannel, withoutChannel,
} from "../../simulation-player";
import type {VoltageScale} from "../../simulation-view";
import {sketchBuilder} from "../../sketch-worker";
import type {BoardPicture, PictureView} from "../board-picture";
import type {RunStage} from "./run-stage";

// The shared board's circuit, running: of whichever picture of it shows, the board, the breadboard or the
// schematic, as it's wired there. It holds what's set of it (its supplies, switches and knobs, the
// scope, the speed) for as long as it runs, and forgets it all after: the page keeps nothing.

export interface RunShow {
  voltages: boolean;
  currents: boolean;
  values: boolean;
  sound: boolean;
}

export interface RunListener {
  // There's a circuit to show, another than before.
  built(): void;
  // Something to say of it has changed: several times a second while it runs.
  told(): void;
  failed(error: unknown): void;
}

// How often the words and the numbers change, in ms: faster can't be read.
const TELL_EVERY = 120;

const sourceOf = (view: PictureView): SimulationSource => view === "schematic" || view === "breadboard" ? view : "board";

export class RunningCircuit {
  paused = false;
  speed = 1;
  show: RunShow = {voltages: true, currents: true, values: true, sound: true};
  channels: ScopeChannel[] = [];
  readonly scope: Scope;
  readonly played: PlayedCircuit;
  // Which of the project's pictures of the circuit it's running.
  source: SimulationSource;
  private readonly settings: SimulationSettings = {};
  private readonly sound = new SimulationSound();
  private readonly stages = new Set<RunStage>();
  // What else is drawn at each of the screen's frames.
  private readonly drawn = new Set<() => void>();
  private readonly letGo: (() => void)[] = [];
  private frameAsked = 0;
  private lastFrame = performance.now();
  private toldAt = 0;
  private news = false;

  constructor(readonly project: ProjectFile, readonly name: string, readonly picture: BoardPicture, private readonly on: RunListener) {
    this.scope = new Scope(() => on.told());
    this.played = new PlayedCircuit({
      built: (circuit, built) => {
        try {
          this.played.record(this.channels);
          for (const stage of this.stages) stage.show(circuit, built);
          on.built();
        } catch (error) {
          on.failed(error);
        }
      },
      ran: () => {
        this.news = true;
      },
      failed: () => on.built(),
      loaded: () => on.told(),
    });
    // What the compiler still has to get.
    this.letGo.push(sketchBuilder.subscribe(() => on.told()));
    // A picture with nothing on it makes way for one with a circuit.
    const sources = simulationSources(project);
    this.source = sourceOf(picture.view);
    if (!sources.includes(this.source) && sources.length) picture.setView(sources[0] === "board" ? "top" : sources[0]);
    this.build();

    this.letGo.push(picture.onViewChange(() => {
      if (sourceOf(picture.view) !== this.source) this.build();
    }));
    const away = () => {
      if (document.hidden) this.sound.hush();
    };
    const wake = () => this.sound.wake();
    document.addEventListener("visibilitychange", away);
    window.addEventListener("pointerup", wake);
    this.letGo.push(() => document.removeEventListener("visibilitychange", away), () => window.removeEventListener("pointerup", wake));
    this.frameAsked = requestAnimationFrame(this.tick);
  }

  // Runs the picture that shows, from where the one before it had got to.
  private build(fresh = false) {
    this.source = sourceOf(this.picture.view);
    this.played.build(this.project, this.source, this.settings, fresh ? {fresh} : {});
  }

  stop() {
    cancelAnimationFrame(this.frameAsked);
    for (const letGo of this.letGo) letGo();
    for (const stage of [...this.stages]) stage.close();
    this.played.stop();
    this.sound.close();
  }

  /** One more picture to show it on. Returns what takes it off. */
  showOn(stage: RunStage): () => void {
    this.stages.add(stage);
    const {circuit, project} = this.played.runner;
    if (circuit && project) stage.show(circuit, project);
    return () => {
      this.stages.delete(stage);
    };
  }

  /** Has something drawn at each of the screen's frames. Returns what stops that. */
  eachFrame(draw: () => void): () => void {
    this.drawn.add(draw);
    return () => {
      this.drawn.delete(draw);
    };
  }

  private readonly tick = (now: number) => {
    try {
      this.drawFrame(now);
      this.frameAsked = requestAnimationFrame(this.tick);
    } catch (error) {
      this.on.failed(error);
    }
  };

  private drawFrame(now: number) {
    const seconds = Math.max(0, Math.min(0.25, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    const {played, paused, speed, channels} = this;
    if (!paused) {
      played.run(seconds, speed);
      // Until someone picks, the scope is on whatever is worth seeing.
      const next = played.lookout?.look(channels);
      if (next) this.setChannels(next);
    }
    for (const stage of this.stages) stage.paint(paused ? 0 : seconds);
    for (const draw of this.drawn) draw();
    const {circuit, frame} = played.runner;
    this.scope.paint(frame && {channels: this.channels, traces: played.traces, now: frame.time, speed, paused}, now);
    if (circuit && frame) this.sound.play(circuit, frame, paused || !this.show.sound);
    if (this.news && now - this.toldAt >= TELL_EVERY) {
      this.news = false;
      this.toldAt = now;
      this.on.told();
    }
  }

  // --- What can be done to it ---

  setPaused(paused: boolean) {
    this.paused = paused;
    this.on.told();
  }

  /** From the beginning, as when the power comes on. */
  restart() {
    this.played.traces.clear();
    this.scope.letGo();
    this.build(true);
    this.setPaused(false);
  }

  setSpeed(speed: number) {
    this.speed = speed;
    this.on.told();
  }

  setShow(change: Partial<RunShow>) {
    this.show = {...this.show, ...change};
    this.on.told();
  }

  /** Works a part's button, switch or knob, by its place in the circuit's list. */
  work(index: number, value: number) {
    const {circuit, runner} = this.running();
    const control = circuit?.controls[index];
    if (!circuit || !control) return;
    const {id} = circuit.parts[control.part];
    ((this.settings.controls ??= {})[id] ??= {})[control.id] = value;
    runner.control(id, control.id, value);
    this.on.told();
  }

  /** Where a control stands. */
  stands(index: number): number {
    const {circuit, frame} = this.running();
    return frame?.controls[index] ?? circuit?.controls[index]?.value ?? 0;
  }

  changeSupply(index: number, change: {volts?: number; on?: boolean}) {
    const {circuit, runner} = this.running();
    const supply = circuit?.supplies[index];
    if (!supply) return;
    const all = this.settings.supplies ??= {};
    all[supply.id] = {...all[supply.id], ...change};
    runner.supply(supply.id, change);
    this.on.told();
  }

  /** Types a line into the serial monitor of a part's program. */
  type(part: string, text: string) {
    this.played.runner.type(part, Array.from(new TextEncoder().encode(`${text}\n`)));
  }

  /** The network a part's program is on, for the web page it serves. */
  networkOf(part: string): ProgramNetwork {
    return this.played.networkOf(part);
  }

  /** Writes a line as whoever is at a part's other end. */
  say(part: string, text: string) {
    this.played.say(part, text);
    this.on.told();
  }

  /** Has a part's program compiled once more, should that have failed for want of a connection. */
  retry(part: string) {
    this.played.load(part, this.project, this.source, this.settings);
    this.on.told();
  }

  setChannels(channels: ScopeChannel[]) {
    this.channels = channels;
    this.played.record(channels);
    this.on.told();
  }

  /** Puts the scope on a place, or takes it off when it's there by hand. */
  toggleProbe(place: ProbePlace) {
    const own = this.channelOn(place);
    this.setChannels(own ? withoutChannel(this.channels, own.id) : withChannel(this.channels, place));
  }

  removeChannel(id: string) {
    this.setChannels(withoutChannel(this.channels, id));
  }

  /** What's on the scope of the net a place is on, picked by hand. */
  channelOn({part, pin, what}: ProbePlace): ScopeChannel | undefined {
    const net = this.netOf(part, pin);
    return this.channels.find(channel => !channel.auto && channel.what === what && this.netOf(channel.part, channel.pin) === net);
  }

  private netOf(part: string, pin: number): number | undefined {
    return this.played.runner.circuit?.parts.find(({id}) => id === part)?.pins.find(item => item.pin === pin)?.net;
  }

  private running() {
    const {runner} = this.played;
    return {runner, circuit: runner.circuit, frame: runner.frame};
  }

  // --- What there is to say of it ---

  get time(): string {
    return circuitTime(this.played.runner.frame?.time ?? 0, this.speed);
  }

  /** What's loaded in a part, and how that went. */
  loadedIn(part: string): LoadedProgram | undefined {
    return this.played.loadedIn(part);
  }

  /** What a part's program printed, or what was said with whoever is at its other end. */
  serialOf(part: string): SerialLog {
    return this.played.serialOf(part);
  }

  /** The voltages its wires' colours run between. */
  get voltageScale(): VoltageScale | undefined {
    const {frame} = this.played.runner;
    const [stage] = this.stages;
    return frame && stage?.scaleOf(frame);
  }

  get advice(): SpeedAdvice | undefined {
    const {runner: {circuit, frame, pace}, lookout} = this.played;
    return circuit && frame && lookout && !this.paused ? speedAdvice(circuit, frame, lookout, this.channels, this.speed, pace) : undefined;
  }
}
