import {type Built, canCompile, type Request, requestFor} from "../arduino";
import {type Program, programIn, programsByPart} from "../project-file/programs";
import type {ProjectFile} from "../project-file/project-file";
import {programmableParts, simulationNetlist, type SimulationPrograms, type SimulationSource} from "../simulation";

// What's loaded in the microcontrollers of a running circuit. A program is loaded as it was at that
// moment, as on a real board: what's typed after that waits until it's loaded again, however often the
// circuit is changed and built anew meanwhile. Compiling it takes a moment, or longer while the compiler is
// still on its way: until then what was in there before goes on, and one with mistakes never gets in.

/** What's loaded in a part, and how that went. */
export interface LoadedProgram {
  /** The program as it was when it was loaded. */
  program: Program;
  state: "compiling" | "runs" | "mistakes" | "failed";
  /** What the compiler made of it, or had to say about it. */
  built?: Built;
  /** Why it couldn't be compiled, in a sentence, when that wasn't its fault. */
  error?: string;
}

interface Slot extends LoadedProgram {
  // What was asked of the compiler.
  asked: string;
  // What was compiled last, which runs until the next is ready.
  runs?: Built;
  board: Request["board"];
  retry?: boolean;
}

/** One snapshot shared by all the project's running layouts. Starting a sketch or changing its
 *  clock while running is an edit. It takes effect only on Run or Restart. Removal is immediate. */
export class ProgramTexts {
  private texts?: Map<string, Program>;

  clear() {
    this.texts = undefined;
  }

  current(project: ProjectFile): ReadonlyMap<string, Program> {
    const texts = this.texts ??= programsByPart(project);
    if (texts.size) {
      const present = new Set(project.programs?.map(({part}) => part));
      for (const id of texts.keys()) if (!present.has(id)) texts.delete(id);
    }
    return texts;
  }

  load(project: ProjectFile, part: string) {
    const program = programIn(project, part);
    const texts = this.texts ??= programsByPart(project);
    if (program) texts.set(part, program);
    else texts.delete(part);
  }
}

interface Builder {
  known(request: Request): Built | undefined;
  build(request: Request): Promise<Built>;
}

export class LoadedPrograms {
  private readonly slots = new Map<string, Slot>();
  private readonly reloading = new Set<string>();

  /** `ready`: told when one has been compiled, or can't be. */
  constructor(private readonly texts: ProgramTexts, private readonly builder: Builder, private readonly ready: (part: string) => void) {}

  /** Discard pending builds too. A late compiler reply must not affect a different project. */
  clear() {
    this.slots.clear();
    this.reloading.clear();
  }

  /** What's loaded in a part; nothing for one without a program. */
  in(part: string): LoadedProgram | undefined {
    return this.slots.get(part);
  }

  /** What each part of a circuit runs now, with those not there yet asked for. */
  of(project: ProjectFile, source: SimulationSource): SimulationPrograms {
    const programs: SimulationPrograms = {};
    const texts = this.texts.current(project);
    // Avoid constructing a second netlist on the main thread for ordinary circuits.
    if (!texts.size) {
      this.clear();
      return programs;
    }
    for (const {part, board, mhz, program} of programmableParts(simulationNetlist(project, source), texts)) {
      // A sketch for an unsupported board stays editable. Its pins still work by hand.
      if (!program || !canCompile(board.id)) continue;
      const slot = this.load(part, program, requestFor(program, board.id, mhz));
      programs[part] = slot.runs?.firmware ?? (slot.state === "runs" ? "failed" : slot.state);
    }
    for (const part of this.slots.keys()) if (!Object.prototype.hasOwnProperty.call(programs, part)) this.slots.delete(part);
    return programs;
  }

  private load(part: string, program: Program, request: Request): Slot {
    const asked = JSON.stringify(request);
    const before = this.slots.get(part);
    if (before?.asked === asked && !before.retry) return before;
    const slot: Slot = {program, asked, board: request.board, state: "compiling", runs: before?.board === request.board ? before.runs : undefined};
    this.slots.set(part, slot);
    const known = this.builder.known(request);
    if (known) this.settle(slot, known);
    else {
      void this.builder.build(request).then(built => this.settle(slot, built), (error: unknown) => {
        slot.state = "failed";
        slot.error = error instanceof Error ? error.message : String(error);
      }).then(() => {
        if (this.slots.get(part) === slot) this.ready(part);
      });
    }
    return slot;
  }

  /** Run was pressed. Keep the current firmware until the new one is ready, even on a retry. */
  reload(project: ProjectFile, part: string) {
    this.texts.load(project, part);
    this.reloading.add(part);
    const slot = this.slots.get(part);
    if (slot?.state === "failed") slot.retry = true;
  }

  /** After of(), restart only successful loads, once, including a rerun of an unchanged sketch. */
  takeRestarts(): string[] {
    const ready: string[] = [];
    for (const part of this.reloading) {
      const state = this.slots.get(part)?.state;
      if (state === "compiling") continue;
      if (state === "runs") ready.push(part);
      this.reloading.delete(part);
    }
    return ready;
  }

  private settle(slot: Slot, built: Built) {
    slot.built = built;
    slot.state = built.firmware ? "runs" : "mistakes";
    if (built.firmware) slot.runs = built;
  }
}
