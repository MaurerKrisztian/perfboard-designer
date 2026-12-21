import {getComponentBodySize, getComponentDefinition} from "../parts/component-definitions";
import {GRID_PITCH_PX, GridPos} from "./grid";
import {catalogDefinitionFor} from "../parts/custom-parts";
import {isModulePart} from "../parts/ic-package";
import type {Mounting, ProjectFile, SavedAdvancedComponent, SavedIc} from "./project-file";
import {partPins, PartPins} from "./pin-positions";
import {isOnBoard} from "./off-board";
import {pluggedParts} from "./plugged-parts";

type Package = Pick<SavedIc, "category" | "name"> | Pick<SavedAdvancedComponent, "definitionId" | "custom">;
export const DIP_MOUNTINGS = ["socket", "direct"] as const;
const HEADER: readonly Mounting[] = ["top", "bottom"];
const MODULE: readonly Mounting[] = ["headers", "removable", "wire-legs"];

// First choice is the default for files without a mounting preference.
export function mountingChoices(entry: Package): readonly Mounting[] {
  if ("name" in entry) return isModulePart(entry.category, entry.name) ? MODULE : DIP_MOUNTINGS;
  if (entry.definitionId === "header-pins" || entry.definitionId === "female-header") return HEADER;
  return catalogDefinitionFor(entry)?.breakout ? MODULE : [];
}

export function readMounting(entry: Package, value: unknown): Mounting | undefined {
  return mountingChoices(entry).find(choice => choice === value);
}

// Separately placed female headers provide the sockets themselves. Keep the saved choice
// for when the part is moved out of them. Breadboards and case parts need no mounting kit.
export function boardMountings(project: ProjectFile, plugged = pluggedParts(project)): Map<string, Mounting> {
  const result = new Map<string, Mounting>();
  if (project.board.type === "breadboard") return result;
  for (const entry of [...project.placedIcs, ...project.placedAdvancedComponents]) {
    if (!isOnBoard(project.board, entry.at)) continue;
    const choices = mountingChoices(entry);
    if (!choices.length) continue;
    // A component-side header needs no special assembly step or extra hardware.
    if (choices === HEADER) {
      if (entry.mounting === "bottom") result.set(entry.ref, "bottom");
      continue;
    }
    const mount = plugged.has(entry.ref) ? (choices.includes("direct") ? "direct" : "headers")
      : choices.find(choice => choice === entry.mounting) ?? choices[0];
    result.set(entry.ref, mount);
  }
  return result;
}

// Only count two-lead parts whose leads extend beyond the body. For example, an
// upright capacitor on adjacent holes can cover both holes even with very thin leads.
function exposedLeads(part: PartPins): boolean {
  if (part.kind !== "standard-component") return false;
  const def = getComponentDefinition(part.part);
  if (!def || def.smd) return false;
  const [{at: [x, y]}, {at: [x2, y2]}] = part.pins;
  return Math.hypot(x2 - x, y2 - y) * GRID_PITCH_PX > getComponentBodySize(def);
}

// A solder-side pad leaves the drill free. Where several parts meet (a module in a
// female header), the most restrictive pin determines access from the top.
export interface PinAccess {
  at: GridPos;
  ref: string;
  pin: number;
  thin: boolean;
  bottomHeader?: boolean;
}

export function topPinAccess(project: ProjectFile, parts = partPins(project), plugged = pluggedParts(project, parts)) {
  const mounting = boardMountings(project, plugged);
  const access = new Map<string, PinAccess>();
  for (const part of parts) {
    if (part.side === "bottom" || plugged.has(part.ref)) continue;
    const mount = mounting.get(part.ref);
    const thin = exposedLeads(part) || mount === "direct" || mount === "wire-legs";
    for (const {at, pin} of part.pins) {
      if (!isOnBoard(project.board, at)) continue;
      const key = at.join(",");
      const previous = access.get(key);
      if (!previous || previous.thin || part.bottomHeader) {
        access.set(key, {at, ref: part.ref, pin, thin: thin && !previous, bottomHeader: part.bottomHeader});
      }
    }
  }
  return access;
}
