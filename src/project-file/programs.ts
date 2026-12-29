import {modelIdFor, plannedCatalogDefinitionFor} from "../parts/custom-parts";
import {type Microcontroller, microcontrollerOf} from "../parts/microcontrollers";
import {projectParts} from "./layouts";
import {fileNameProblem, type ProgramFile} from "./sketch-file";
import {fileVersionFor, type ProjectFile} from "./project-file";
import type {RequiredPart} from "./requirements";

export {fileNameProblem, MAIN_FILE, type ProgramFile} from "./sketch-file";

// The programs in a project's microcontrollers: an Arduino sketch for each part that has one, kept with
// the project as its circuit is, so whoever opens it can read them, change them and run them (Simulate).
// Beside the parts rather than in them, as the same part may be on the board, on the breadboard and in
// the schematic: its program is one, whichever of them runs. This is the one place that says what a file
// keeps of a program, as files come from anyone. What a program can go in, and how it's compiled and
// run, is for others to say (src/parts/microcontrollers.ts, src/arduino/, src/simulation/).

/** What's loaded into a microcontroller. */
export interface Program {
  // The sketch itself: its main .ino file.
  code: string;
  // Its other files, in the order of their tabs.
  files?: ProgramFile[];
  // How fast the chip runs, in MHz, for one that may run at several speeds. Absent: as fast as it does
  // by itself, or by the crystal beside it.
  clock?: number;
  // The libraries from Arduino's registry it was given, each with its version: "Name@1.2.3". Those that
  // come with the editor needn't be named.
  libraries?: string[];
}

/** A program in a project file, with the part it's in. */
export interface SavedProgram extends Program {
  // The part's `instanceId`, or else its ref, as a file written by hand may name it; the editor writes the
  // ref beside the id for people to read.
  part: string;
  ref?: string;
}

// As much as one program holds, all its files together, and how many files that may be. A long sketch
// is some 50,000 characters.
export const MAX_PROGRAM_LENGTH = 200_000;
export const MAX_PROGRAM_FILES = 24;
export const MAX_PROGRAM_LIBRARIES = 32;
const MAX_CLOCK_MHZ = 1000;
// As the registry has them.
const LIBRARY = /^[A-Za-z0-9][A-Za-z0-9 _.+'()&-]{0,99}@\d[A-Za-z0-9.+-]{0,30}$/;

// The text of a file as it's kept: lines ended one way, and nothing in it that isn't text.
// eslint-disable-next-line no-control-regex
const plainText = (value: unknown) => typeof value === "string" ? value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufeff]/g, "") : undefined;

/** How many characters a program is, all its files together. */
export const programLength = ({code, files = []}: Program) => files.reduce((sum, file) => sum + file.code.length, code.length);

/** What's kept of a program: undefined for one that says nothing, or that isn't one. Files that can't be
 *  part of it are left out. */
export function keptProgram(value: unknown): Program | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const entry = value as Record<string, unknown>;
  const code = plainText(entry.code) ?? "";
  const files: ProgramFile[] = [];
  for (const item of Array.isArray(entry.files) ? entry.files : []) {
    const file = item && typeof item === "object" ? item as Record<string, unknown> : {};
    const text = plainText(file.code);
    if (typeof file.name !== "string" || text === undefined || files.length >= MAX_PROGRAM_FILES) continue;
    if (!fileNameProblem(file.name, files.map(({name}) => name))) files.push({name: file.name, code: text});
  }
  const clock = entry.clock;
  const libraries = new Map<string, string>();
  for (const id of Array.isArray(entry.libraries) ? entry.libraries : []) {
    if (typeof id === "string" && LIBRARY.test(id) && libraries.size < MAX_PROGRAM_LIBRARIES) libraries.set(id.replace(/@.*$/, ""), id);
  }
  const program: Program = {
    code, ...(files.length ? {files} : {}), ...(typeof clock === "number" && clock > 0 && clock <= MAX_CLOCK_MHZ ? {clock} : {}),
    ...(libraries.size ? {libraries: [...libraries.values()]} : {}),
  };
  if (!code.trim() && !files.length) return undefined;
  return programLength(program) <= MAX_PROGRAM_LENGTH ? program : undefined;
}

/** The microcontroller a part is, or has on it, by what it is (a "plan", part-plans.ts): none for one that
 *  takes no program. */
export function microcontrollerIn(part: RequiredPart): Microcontroller | undefined {
  if (part.kind === "standard-component") return undefined;
  if (part.kind === "ic") return microcontrollerOf({name: part.name});
  return microcontrollerOf({definitionId: modelIdFor(part), name: part.custom?.name ?? plannedCatalogDefinitionFor(part)?.name ?? part.definitionId, value: part.value});
}

/** Every part a program could be in, by its identity, with its ref: on the board or the breadboard, drawn
 *  in the schematic, or still to place. */
export function partRefs(project: ProjectFile): Map<string, string> {
  const refs = new Map<string, string>();
  for (const {id, ref} of project.requirements?.components ?? []) refs.set(id, ref);
  for (const {id, ref} of project.schematic?.symbols ?? []) refs.set(id, ref);
  for (const [id, {entry}] of projectParts(project)) refs.set(id, entry.ref);
  return refs;
}

/** A project file's programs as they're read: each with the identity and the ref of a part the project
 *  has, one to a part. `skipped`: how many couldn't be. */
export function readPrograms(value: unknown, refs: ReadonlyMap<string, string>): {programs?: SavedProgram[]; skipped: number} {
  const byRef = new Map([...refs].map(([id, ref]) => [ref.toLowerCase(), id]));
  const programs = new Map<string, SavedProgram>();
  let skipped = 0;
  for (const item of Array.isArray(value) ? value : []) {
    const {part, ref} = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    // A ref alone is fine in a hand-written file. A stale id must never transfer code to a
    // replacement part that happens to have been assigned the same ref.
    const name = typeof part === "string" ? part : ref;
    const id = typeof name !== "string" ? undefined : refs.has(name) ? name : byRef.get(name.trim().toLowerCase());
    const program = keptProgram(item);
    if (id === undefined || !program || programs.has(id)) skipped++;
    else programs.set(id, {part: id, ref: refs.get(id), ...program});
  }
  return {...(programs.size ? {programs: [...programs.values()]} : {}), skipped};
}

/** Programs, by their part's identity, as a project file has them: those whose part it has. Each is one
 *  keptProgram() gave. */
export function savedPrograms(programs: ReadonlyMap<string, Program>, refs: ReadonlyMap<string, string>): SavedProgram[] | undefined {
  const saved = [...refs].flatMap(([id, ref]) => {
    const program = programs.get(id);
    return program ? [{part: id, ref, ...program}] : [];
  });
  return saved.length ? saved : undefined;
}

// Without whose it is.
const alone = ({code, files, clock, libraries}: SavedProgram): Program =>
  ({code, ...(files ? {files} : {}), ...(clock ? {clock} : {}), ...(libraries ? {libraries} : {})});

/** A project's programs by their part's identity. */
export function programsByPart(project: Pick<ProjectFile, "programs">): Map<string, Program> {
  return new Map((project.programs ?? []).map(saved => [saved.part, alone(saved)]));
}

/** Whether a program's code has a web server in it, for a board with WiFi. */
export const servesPages = ({code, files = []}: Program): boolean => [code, ...files.map(file => file.code)].some(text => /\b(?:Async)?WebServer\b|\b(?:WiFi|Network)Server\b/.test(text));

/** The program in a part of a project, by the part's identity. */
export function programIn(project: Pick<ProjectFile, "programs">, part: string): Program | undefined {
  const saved = project.programs?.find(program => program.part === part);
  return saved && alone(saved);
}

/** The project with another program in a part, or none: for programs that change a project as a file. */
export function withProgram(project: ProjectFile, part: string, program: Program | undefined): ProjectFile {
  const programs = programsByPart(project);
  const kept = keptProgram(program);
  if (kept) programs.set(part, kept);
  else programs.delete(part);
  const next = {...project, programs: savedPrograms(programs, partRefs(project))};
  if (!next.programs) delete next.programs;
  next.version = fileVersionFor(next);
  return next;
}
