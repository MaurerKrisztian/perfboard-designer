import {catalogDefinitionFor} from "../../parts/custom-parts";
import type {ProjectFile} from "../project-file";
import type {CircuitRequirements, RequiredPin} from "../requirements";
import {circuitFromBoard} from "../circuit";
import {placedEntries, placedPartPlan, planInPackage} from "../part-plans";
import type {SavedSchematic} from "./schematic-file";
import {layoutSchematic, LayoutNet, LayoutOptions, LayoutPart} from "./schematic-layout";

// Where a schematic can start from, laid out by schematic-layout.ts: the board as it's wired, or
// the requirements (an imported netlist's, an agent's). Shared by the editor's empty schematic and
// the MCP server.

type BoardParts = Pick<ProjectFile, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">;

// Redrawing from a layout takes the mounted values, but keeps the circuit's package by identity.
// In particular, a breadboard's through-hole substitute must not replace an SMD plan.
export function boardLayoutParts(project: BoardParts & Pick<ProjectFile, "schematic" | "requirements">): LayoutPart[] {
  const plans = new Map(project.requirements?.components.map(component => [component.id, component.part]));
  for (const symbol of project.schematic?.symbols ?? []) plans.set(symbol.id, symbol.part);
  return [...placedEntries(project)].flatMap(([id, entry]) => {
    if (entry.kind === "advanced-component" && catalogDefinitionFor(entry.entry)?.pinOffsets.length === 0) return [];
    return [{id, ref: entry.entry.ref, part: planInPackage(placedPartPlan(entry), plans.get(id))}];
  });
}

// The nets the board makes, by its parts' identities: every one joining two pins or more.
export function boardLayoutNets(project: ProjectFile): LayoutNet[] {
  return circuitFromBoard(project).nets;
}

// The board drawn as a schematic: its parts, and the nets it makes as labels on their pins.
export function schematicFromBoard(project: ProjectFile, options: LayoutOptions = {}): SavedSchematic {
  return layoutSchematic(boardLayoutParts(project), boardLayoutNets(project), [], options);
}

// The requirements drawn as a schematic: each part as the board has it (in the package it's planned
// in), else as it's to be placed
// (a part with neither, which only a hand-written file has, is left out), their nets, and the pins
// to leave unused marked not connected.
export function schematicFromRequirements(requirements: CircuitRequirements, project: BoardParts, options: LayoutOptions = {}): SavedSchematic {
  const board = placedEntries(project);
  const parts: LayoutPart[] = requirements.components.flatMap(component => {
    const entry = board.get(component.id);
    const part = entry ? planInPackage(placedPartPlan(entry), component.part) : component.part;
    return part ? [{id: component.id, ref: entry?.entry.ref ?? component.ref, part}] : [];
  });
  const known = new Set(parts.map(part => part.id));
  const ofKnown = (pins: RequiredPin[]) => pins.filter(pin => known.has(pin.componentId));
  const nets = requirements.nets.map(net => ({...(net.name ? {name: net.name} : {}), pins: ofKnown(net.pins)}));
  return layoutSchematic(parts, nets, ofKnown(requirements.unused), options);
}
