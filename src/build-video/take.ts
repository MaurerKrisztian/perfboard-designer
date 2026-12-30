import type {ProjectFile} from "../project-file/project-file";
import type {LayoutKind} from "../project-file/layouts";
import type {SimulationCircuit, SimulationFrame, SimulationSettings} from "../simulation";
import {PlayedCircuit} from "../simulation-player";
import {FRAMES_PER_SECOND} from "./picture";

// The circuit running, taken down a frame of the video at a time before that part of it is filmed: the
// simulator (src/simulation/) works at its own speed, and the video shows it at the circuit's. A circuit
// that waits for a button or a switch is tried first, as anyone handed one would, and the one that
// makes the most of it is worked in the take.

/** A control worked during the take: a button pressed, a switch flipped. */
export interface Touch {
  // In seconds from the power coming on.
  at: number;
  until: number;
  // "Press S1".
  text: string;
}

export interface Take {
  circuit: SimulationCircuit;
  frames: SimulationFrame[];
  touches: Touch[];
}

interface Move {
  part: string;
  control: string;
  value: number;
  back?: number;
  text: string;
}

// How long each control is tried for, in the circuit's seconds, how many of them, and how long all of
// that may take on the clock, in ms.
const TRIED_FOR = 1.6;
const MOST_TRIED = 10;
const TRYING = 7000;
// When a control is worked in the take, how long a button is held, and when it's pressed again, in s.
const TOUCHED_AT = 1;
const HELD = 0.45;
const AGAIN = 2.6;
// What's kept of a circuit too much for this machine: after so long on the clock, in ms, its last frame.
const TAKING = 90_000;
// How long a sketch may take to compile, the compiler itself on its way too, in ms.
const COMPILING = 90_000;

/** What there is to see and hear of a circuit over some frames, more for what changes: 0 for nothing. */
export function liveliness({lights, actions}: Pick<SimulationCircuit, "lights" | "actions">, frames: Pick<SimulationFrame, "lights" | "actions" | "screens">[]): number {
  let lively = 0;
  // A module's own power light says nothing of what the circuit does: with only that, there's nothing to see.
  lights.forEach(({id}, i) => {
    const levels = frames.map(frame => Math.min(1, frame.lights[i]));
    const most = Math.max(0, ...levels);
    if (most > 0.08 && id !== "power") lively += most + 2 * (most - Math.min(...levels));
  });
  actions.forEach(({kind}, i) => {
    const levels = frames.map(frame => Math.abs(frame.actions[i]));
    const most = Math.max(0, ...levels), least = Math.min(...levels);
    if (kind === "sound" || kind === "spin") lively += most > 0.02 ? 1 : 0;
    else if (kind === "contact") lively += most - least > 0.5 ? 0.3 : 0;
    else lively += most - least > 1 ? 1 : 0;
  });
  frames[0]?.screens.forEach((_, i) => {
    const shown = new Set(frames.map(({screens}) => screens[i].dots.reduce((sum, dot, at) => sum + (dot ? at + 1 : 0), 0)));
    lively += shown.size > 1 ? 2 : [...shown][0] ? 1 : 0;
  });
  return lively;
}

// What of a circuit somebody would work to see what it does: no dev board's pins, trimmers or fuses.
function movesOf({controls, parts}: SimulationCircuit): Move[] {
  return controls.flatMap(({part, id, kind, value, positions = [], group, fine, only}): Move[] => {
    if (group || fine || only || kind === "slider") return [];
    const {id: owner, ref} = parts[part];
    if (kind === "button") return [{part: owner, control: id, value: 1, back: 0, text: `Press ${ref}`}];
    return positions.length === 2 ? [{part: owner, control: id, value: value ? 0 : 1, text: `Flip ${ref}`}] : [];
  }).slice(0, MOST_TRIED);
}

// Whether it runs as it would on the bench: no part left out for want of a model, and every program running.
const isWhole = ({supplies, parts}: SimulationCircuit) =>
  supplies.length > 0 && parts.every(({simulated, program = "runs"}) => simulated && program === "runs");

class Bench {
  readonly played: PlayedCircuit;
  private settled?: () => void;

  constructor() {
    const told = () => this.settled?.();
    this.played = new PlayedCircuit({built: told, ran: told, failed: told, loaded: told});
  }

  get circuit() {
    return this.played.runner.circuit;
  }

  // A worker can stop replying during either a build or a step. Stop must wake both waits.
  private next(signal: AbortSignal, until: number): Promise<boolean> {
    return new Promise(resolve => {
      const finish = (ready: boolean) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
        this.settled = undefined;
        resolve(ready);
      };
      const cancel = () => finish(false);
      const timer = setTimeout(cancel, Math.max(0, until - performance.now()));
      this.settled = () => finish(true);
      signal.addEventListener("abort", cancel, {once: true});
      if (signal.aborted) cancel();
    });
  }

  /** Builds it from the beginning, with its programs in. Returns whether it can run. */
  async build(project: ProjectFile, source: LayoutKind, settings: SimulationSettings, signal: AbortSignal): Promise<boolean> {
    const {played} = this, {runner} = played;
    const giveUp = performance.now() + COMPILING;
    played.build(project, source, settings, {fresh: true});
    const compiling = () => project.programs?.some(({part}) => played.loadedIn(part)?.state === "compiling");
    while (runner.isBuilding || (!runner.error && compiling())) {
      if (!await this.next(signal, giveUp)) return false;
    }
    return !signal.aborted && !!runner.circuit;
  }

  /** Runs it on for so long. */
  private async run(seconds: number, signal: AbortSignal, until: number): Promise<SimulationFrame | undefined> {
    const {runner} = this.played;
    for (let left = seconds; left > 1e-6;) {
      if (signal.aborted || performance.now() >= until) return undefined;
      const ran = this.next(signal, until);
      runner.step(left);
      if (!await ran || !runner.circuit || !runner.frame) return undefined;
      left -= runner.frame.seconds || left;
    }
    return runner.frame;
  }

  /** Its frames over so long, or as many as there's time for; none if it can't be worked out to the end. */
  async record(seconds: number, moves: {at: number; move: Move}[], signal: AbortSignal, most = TAKING): Promise<SimulationFrame[]> {
    const {runner} = this.played, frames: SimulationFrame[] = [];
    const until = performance.now() + most;
    const count = Math.ceil(seconds * FRAMES_PER_SECOND);
    while (frames.length < count && !signal.aborted && performance.now() < until) {
      const from = (frames.length - 0.5) / FRAMES_PER_SECOND, to = from + 1 / FRAMES_PER_SECOND;
      for (const {at, move: {part, control, value, back}} of moves) {
        if (at > from && at <= to) runner.control(part, control, value);
        if (back !== undefined && at + HELD > from && at + HELD <= to) runner.control(part, control, back);
      }
      const frame = await this.run(1 / FRAMES_PER_SECOND, signal, until);
      if (!frame) return performance.now() >= until ? frames : [];
      frames.push(frame);
    }
    return frames;
  }
}

/** Runs the circuit of one of a project's builds for so many seconds from the power coming on, of which it's
 *  seen until the end card comes. Nothing when it can't be simulated, all of it, or there'd be nothing to see
 *  or hear of it: the video then says nothing of any power. */
export async function takeOf(
  project: ProjectFile, layout: LayoutKind, settings: SimulationSettings, {seconds, card}: {seconds: number; card: number}, signal: AbortSignal,
): Promise<Take | undefined> {
  if (signal.aborted) return undefined;
  const bench = new Bench();
  try {
    if (!await bench.build(project, layout, settings, signal)) return undefined;
    const {circuit} = bench;
    if (!circuit || !isWhole(circuit)) return undefined;
    const frames = await bench.record(seconds, [], signal);
    if (signal.aborted || !frames.length) return undefined;
    const alone = liveliness(circuit, frames);
    const best = {move: undefined as Move | undefined, lively: Math.max(0.2, alone * 1.6)};
    // Left alone it's quiet, or as steady as a lamp: worth a try of what there is to work.
    if (alone < 2.5) {
      const until = performance.now() + TRYING;
      for (const move of movesOf(circuit)) {
        if (signal.aborted || performance.now() > until) break;
        if (!await bench.build(project, layout, settings, signal)) break;
        const tried = await bench.record(TRIED_FOR, [{at: 0.3, move}], signal, until - performance.now());
        const lively = liveliness(circuit, tried);
        if (lively > best.lively) Object.assign(best, {move, lively});
      }
    }
    const {move} = best;
    if (!move) return alone > 0 ? {circuit, frames, touches: []} : undefined;
    if (!await bench.build(project, layout, settings, signal)) return undefined;
    // A button is pressed again, in case once was only the half of it.
    const times: number[] = [];
    for (let at = TOUCHED_AT; at < card - 1; at += AGAIN) if (!times.length || move.back !== undefined) times.push(at);
    const worked = await bench.record(seconds, times.map(at => ({at, move})), signal);
    if (signal.aborted || !worked.length) return undefined;
    return {
      circuit: bench.circuit ?? circuit, frames: worked,
      touches: times.map(at => ({at, until: at + Math.max(HELD, 1), text: move.text})),
    };
  } finally {
    bench.played.stop();
  }
}
