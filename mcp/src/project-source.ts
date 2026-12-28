import * as z from "zod";
import {fileVersionFor, type LayoutKind, ProjectFile, ProjectFileError, readProjectFile} from "./editor";
import {layoutFor, layoutView} from "./layout-source";
import {expectedRequirements} from "./expected-nets";
import {HeldProject, heldProject, holdProject, replaceHeldProject, unknownProjectId} from "./project-handles";
import {validateProject} from "./validate";
import {errorMessage} from "./text";

// How tools are given a project: the id of one kept here (`projectId`) or the whole file
// (`project`), plus the inputs that go with it.

export const projectInput = z.union([z.record(z.string(), z.unknown()), z.string()]).optional()
  .describe("The whole project file (any version), or its JSON text (see perfboard://docs/project-file). Give this or projectId. Preserve instanceId and optional requirements fields.");

export const projectIdInput = z.string().optional()
  .describe("The id of a project kept here (from create_circuit, new_project, validate_project, edit_project or read_share_link), instead of sending the whole project.");

// A hole: a breadboard's may go by the name printed on it (op-holes.ts reads it).
const holeNameInput = z.string().brand<"hole">();
export type HoleName = z.infer<typeof holeNameInput>;
export const holeInput = z.union([z.array(z.number().int()).length(2), holeNameInput])
  .describe('A hole: global [column, row], a board and local hole like "B:A1" on a multi-board layout, or a breadboard\'s by name, "A:e5".');

export const expectNetsInput = z.array(z.array(z.string())).optional().describe('The nets the board should make: each a list of pins written REF.pin, e.g. [["U1.8", "U1.4", "R1.1", "J1.1"], ["U1.2", "U1.6", "C1.+"]]. A pin can also be named by its label ("U1.VCC", "D1.K") or as get_nets writes it ("U1.8 VCC"). List every net of two or more pins: a pin in none of them should connect to nothing. With a projectId it\'s remembered for that project, so later checks use it too, and saved in it as its required connections, which the editor shows the user (replacing any saved before; not in a project with a schematic, whose connections are its required ones); [] forgets it and takes them out.');

// The project a tool was given, not yet read: the raw file, and the copy kept here if it's one.
export type ProjectSource = {raw: unknown; held?: HeldProject} | {error: string};

export async function projectSource({project, projectId}: {project?: unknown; projectId?: string}): Promise<ProjectSource> {
  if (project !== undefined && projectId) return {error: "Give either `project` or `projectId`, not both."};
  if (projectId) {
    const held = await heldProject(projectId);
    return held ? {raw: held.project, held} : {error: unknownProjectId(projectId)};
  }
  if (project === undefined) return {error: "Give the project: its `projectId`, or the whole file as `project`."};
  if (typeof project !== "string") return {raw: project};
  try {
    return {raw: JSON.parse(project)};
  } catch (err) {
    return {error: `\`project\` is text but not valid JSON: ${errorMessage(err)}`};
  }
}

// The project a tool changes, kept here: the one named by projectId, or a whole file given, read as
// the editor reads it and kept under a new projectId. Refused when some of the file's entries can't
// be read, as the change would lose them without a word.
export async function keptProject(from: Exclude<ProjectSource, {error: string}>): Promise<{held: HeldProject} | {error: string; details?: unknown}> {
  if (from.held) return {held: from.held};
  const given = validateProject(from.raw);
  if (!given.project) return {error: "The project couldn't be read.", details: given.problems};
  if (given.unreadable.length) {
    return {
      error: "Some of the project's entries couldn't be read. Fix them first (validate_project lists them), or edit what's left: pass its projectId from validate_project.",
      details: given.problems,
    };
  }
  return {held: await holdProject(given.project)};
}

// A changed project read back as the editor would read it: anything the reader would leave out (a
// part pushed off a shrunk board) would be lost without a word, so the change is refused instead,
// with `refusal` and the entries it couldn't read.
export function readBack(changed: ProjectFile, refusal: string): {project: ProjectFile} | {error: string; details?: unknown} {
  let read;
  try {
    read = readProjectFile(changed);
  } catch (err) {
    return {error: `${err instanceof ProjectFileError ? err.message : String(err)} No change was made.`};
  }
  if (read.skipped) return {error: refusal, details: validateProject(changed).unreadable};
  return {project: read.project};
}

// The project as the editor reads it, or why it can't be read.
export function readSource(raw: unknown): {project: ProjectFile} | {error: string} {
  try {
    return {project: readProjectFile(raw).project};
  } catch (err) {
    return {error: err instanceof ProjectFileError ? err.message : String(err)};
  }
}

// The expectNets a call goes by: the ones given, else those remembered for a kept project. []
// forgets them (`forgets`, when some were remembered).
export function expectNetsFor(given: string[][] | undefined, held?: HeldProject): {expectNets?: string[][]; forgets: boolean} {
  if (!given) return {expectNets: held?.expectNets, forgets: false};
  return {expectNets: given.length ? given : undefined, forgets: !given.length && !!held?.expectNets};
}

// A project with its saved required connections (requirements) following the agent's expectNets:
// made from them (expectedRequirements), so the user's editor lists the nets the agent meant, ticks
// each off once it's wired and can autoroute them; taken out when they're forgotten. Unchanged when
// that changes nothing, or while they name a pin the board hasn't got (the check says so).
export function withExpectedNets(project: ProjectFile, expectNets: string[][] | undefined, layout?: LayoutKind, forgets = false): ProjectFile {
  // A project with a schematic keeps its connections as its required ones (set_schematic changes
  // them): expectNets only check the board.
  if (project.schematic) return project;
  let requirements = project.requirements;
  if (expectNets) {
    // Resolve pins against the build being checked, then save the requirements on the whole project.
    const made = expectedRequirements(layoutView(project, layoutFor(project, layout)), expectNets);
    if ("errors" in made) return project;
    requirements = made.requirements;
  } else if (forgets) {
    requirements = undefined;
  }
  if (JSON.stringify(requirements) === JSON.stringify(project.requirements)) return project;
  const next: ProjectFile = {...project, requirements};
  if (!requirements) delete next.requirements;
  const read = readBack({...next, version: fileVersionFor(next)}, "");
  return "error" in read ? project : read.project;
}

// Remembers the expectNets given for a kept project ([] forgets them) and makes `project` (its own,
// or the one a change made of it) the kept one, with its saved required connections following them
// (withExpectedNets). Returns the expectNets it goes by. The caller saves the entry.
export function keepExpectNets(held: HeldProject, given: string[][] | undefined, layout?: LayoutKind, project: ProjectFile = held.project): string[][] | undefined {
  const {expectNets, forgets} = expectNetsFor(given, held);
  held.expectNets = expectNets;
  const next = withExpectedNets(project, expectNets, layout, forgets);
  if (next !== held.project) replaceHeldProject(held, next);
  return expectNets;
}
