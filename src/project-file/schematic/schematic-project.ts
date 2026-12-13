import type {ProjectFile} from "../project-file";
import type {SavedSchematic} from "./schematic-file";
import {sameConnections, schematicRequirements} from "./schematic-requirements";
import {withBoardParts} from "./schematic-edit";

// A project and its schematic kept in step by a program that changes the project file outside the
// editor (the MCP server), as the editor keeps them (src/features/schematic/schematic-document.ts):
// while a project has a schematic, its requirements are the schematic's connections, and a part on
// the board gives its symbol (the one with its instanceId as id) its ref, value and pin names.

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// The project with `schematic` as its schematic and the requirements it makes, checked or not as the
// project's were. Without one (undefined), the schematic is taken out and what it connected stays as
// the requirements, as when the editor deletes one.
export function withSchematic(project: ProjectFile, schematic: SavedSchematic | undefined): ProjectFile {
  if (!schematic) {
    if (!project.schematic) return project;
    const next = {...project};
    delete next.schematic;
    return next;
  }
  return {...project, schematic, requirements: schematicRequirements(schematic, project.requirements?.validate ?? true)};
}

// After the board changed: the schematic's symbols in step with their parts on the board, and the
// requirements its connections while they ask for what it draws (else left as they are, for the
// editor to offer to bring in step: they were changed by something else). The same project when
// nothing changes.
export function schematicInStep(project: ProjectFile): ProjectFile {
  const schematic = project.schematic;
  if (!schematic) return project;
  const synced = withBoardParts(schematic, project);
  const made = schematicRequirements(synced, project.requirements?.validate ?? true);
  const requirements = !project.requirements || sameConnections(made, project.requirements) ? made : project.requirements;
  if (synced === schematic && sameJson(requirements, project.requirements)) return project;
  return {...project, schematic: synced, requirements};
}

// Whether a project's requirements are its schematic's connections (true without a schematic).
export function requirementsFollowSchematic(project: ProjectFile): boolean {
  if (!project.schematic) return true;
  const made = schematicRequirements(project.schematic, project.requirements?.validate ?? true);
  return !!project.requirements && sameConnections(made, project.requirements);
}
