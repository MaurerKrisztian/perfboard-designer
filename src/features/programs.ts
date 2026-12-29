import type {Part} from "../interfaces/placed-part.interface";
import {hasWifi, type Microcontroller} from "../parts/microcontrollers";
import {keptProgram, microcontrollerIn, type Program, servesPages} from "../project-file/programs";
import type {RequiredPart} from "../project-file/requirements";
import {LayoutState} from "../state/LayoutState";
import {PartState} from "../state/PartState";
import {ProgramState} from "../state/ProgramState";
import {SchematicState} from "../state/SchematicState";
import {SelectionState} from "../state/SelectionState";
import {WorkspaceState} from "../state/WorkspaceState";
import {editorVersion} from "./editor-events";
import {requestRedraw} from "./redraw-request";

// The programs in the project's microcontrollers, as its program editor (src/ui/program/) and what
// copies parts change them. Undoing what's typed is the program editor's own, not the board's: a part
// moved back there never takes a sketch with it. What's saved with the project is save-project.ts's.

/** The program in a part, by the part's identity. */
export function programOf(part: string): Program | undefined {
  return ProgramState.programs.get(part);
}

/** Puts a program in a part, or takes it out. Returns false, leaving what was there, for one too long to
 *  keep. A caller handling keystrokes can defer the redraw without deferring the edit. */
export function setProgram(part: string, program: Program | undefined, redraw = requestRedraw): boolean {
  const kept = keptProgram(program);
  if (program && !kept && (program.code.trim() || program.files?.length)) return false;
  if (JSON.stringify(kept) === JSON.stringify(programOf(part))) return true;
  const programs = new Map(ProgramState.programs);
  if (kept) programs.set(part, kept);
  else programs.delete(part);
  ProgramState.programs = programs;
  redraw();
  return true;
}

/** The files a sketch is made of, as a file picker is told them, and whether a file is one by its name. */
export const SKETCH_FILES = ".ino,.pde,.h,.hpp,.hh,.c,.cpp,.cc";
export const isSketchFile = (name: string) => /\.(?:ino|pde|hh?|hpp|c|cpp|cc)$/i.test(name);

// --- The parts that take one ---

/** A microcontroller of the project. */
export interface ProgrammedPart {
  // Its part's identity and ref.
  part: string;
  ref: string;
  board: Microcontroller;
}

// What a placed part is, as far as that says whether it takes a program.
function planOf(part: Part): RequiredPart | undefined {
  if (part.kind === "standard-component") return undefined;
  if (part.kind === "ic") return {kind: "ic", name: part.name, widthPin: part.widthPin, heightPin: part.heightPin, pinDescription: {}};
  const {definitionId, custom, value} = part;
  return {kind: "advanced-component", definitionId, ...(custom ? {custom} : {}), ...(value ? {value} : {})};
}

// The header, panel and simulator links all read this on the same editor change.
let cached: {version: number; parts: ProgrammedPart[]} | undefined;

/** The project's microcontrollers, on the board, the breadboard or the schematic: each once, by their refs. */
export function microcontrollers(): readonly ProgrammedPart[] {
  const version = editorVersion();
  if (cached?.version === version) return cached.parts;
  const found = new Map<string, ProgrammedPart>();
  const add = (part: string, ref: string, plan: RequiredPart | undefined) => {
    const board = plan && !found.has(part) ? microcontrollerIn(plan) : undefined;
    if (board) found.set(part, {part, ref, board});
  };
  for (const part of [...PartState.parts, ...(LayoutState.held?.parts ?? [])]) add(part.instanceId, part.ref, planOf(part));
  for (const {id, ref, part} of SchematicState.current?.symbols ?? []) add(id, ref, part);
  const parts = [...found.values()].sort((a, b) => a.ref.localeCompare(b.ref, "en", {numeric: true}));
  cached = {version, parts};
  return parts;
}

/** The one microcontroller selected on the side in front, by its part's identity. */
export function selectedMicrocontroller(): string | undefined {
  if (WorkspaceState.focus === "schematic") {
    const [item, ...more] = SchematicState.selected;
    const symbol = item?.kind === "symbol" && !more.length ? SchematicState.current?.symbols.find(({id}) => id === item.id) : undefined;
    return symbol && microcontrollerIn(symbol.part) ? symbol.id : undefined;
  }
  const {part} = SelectionState;
  const plan = part && planOf(part);
  return plan && microcontrollerIn(plan) ? part.instanceId : undefined;
}

/** Those of them whose program serves web pages over its WiFi. */
export const pageServers = (): ProgrammedPart[] => microcontrollers().filter(({part, board}) => {
  const program = hasWifi(board) ? programOf(part) : undefined;
  return !!program && servesPages(program);
});
