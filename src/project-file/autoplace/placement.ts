import {fileVersionFor, type ProjectFile} from "../project-file";
import type {GridPos} from "../grid";
import type {PlacedEntry} from "../part-plans";
import {onBreadboards} from "../breadboard-size";
import type {AutoplaceResult} from "./autoplace";

// The project with the parts and cuts added, saying the version that holds them.
export function withParts(project: ProjectFile, parts: PlacedEntry[], cuts: GridPos[] = []): ProjectFile {
  const next: ProjectFile = {
    ...project,
    board: project.board.type === "stripboard" && cuts.length ? {...project.board, cuts: [...project.board.cuts, ...cuts]} : project.board,
    placedIcs: [...project.placedIcs, ...parts.flatMap(part => part.kind === "ic" ? [part.entry] : [])],
    placedStandardComponents: [...project.placedStandardComponents, ...parts.flatMap(part => part.kind === "standard-component" ? [part.entry] : [])],
    placedAdvancedComponents: [...project.placedAdvancedComponents, ...parts.flatMap(part => part.kind === "advanced-component" ? [part.entry] : [])],
  };
  return {...next, version: fileVersionFor(next)};
}

// The project with an auto-placer's result on it, on the breadboards it asks for.
export function withPlacement(project: ProjectFile, result: Pick<AutoplaceResult, "parts" | "cuts" | "board">): ProjectFile {
  return withParts(result.board ? onBreadboards(project, result.board) : project, result.parts, result.cuts);
}
