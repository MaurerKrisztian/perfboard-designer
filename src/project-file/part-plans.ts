import type {RequiredPart} from "./requirements";
import type {SavedAdvancedComponent, SavedIc, SavedStandardComponent} from "./project-file";
import {getComponentDefinition, samePartAnyPackage} from "../parts/component-definitions";
import {plannedDefinitionFor, plannedCatalogDefinitionFor} from "../parts/custom-parts";
import {advancedPinCount} from "../parts/part-geometry";
import {refPrefixFor} from "./part-refs";

// A part as something to place (requirements.ts's RequiredPart, a "plan"): its pins, its name and
// its ref's letters, and the plan of a part already on the board. Shared by the requirements an
// imported netlist brings (src/integrations), the schematic (schematic/), whose every symbol is a
// plan, and the MCP server.

export interface PlanPin {
  pin: number;
  label?: string;
}

// A plan's pins, numbered as the placed part's will be, with their names.
export function requiredPartPins(part: RequiredPart): PlanPin[] {
  if (part.kind === "standard-component") {
    const labels = getComponentDefinition(part.definitionId)?.leadLabels;
    return [1, 2].map(pin => ({pin, ...(labels ? {label: labels[pin - 1]} : {})}));
  }
  if (part.kind === "ic") {
    return Array.from({length: part.heightPin * 2}, (_, i) => {
      const label = part.pinDescription[i + 1];
      return {pin: i + 1, ...(label ? {label} : {})};
    });
  }
  const def = plannedDefinitionFor(part);
  if (!def) return [];
  return Array.from({length: advancedPinCount(def, part.rows ?? 1, part.cols ?? 1)}, (_, i) => {
    const label = def.pinLabels?.[i];
    return {pin: i + 1, ...(label ? {label} : {})};
  });
}

// What a part is called in requirements, as requiredComponents() names a placed one.
export function requiredPartName(part: RequiredPart): string {
  if (part.kind === "standard-component") return part.definitionId;
  if (part.kind === "ic") return part.name;
  return part.custom?.name ?? part.definitionId;
}

// The letters of a plan's ref: "R" for a resistor, "U" for a chip.
export function requiredPartRefPrefix(part: RequiredPart): string {
  return part.kind === "ic" ? refPrefixFor({kind: "ic"}) : refPrefixFor({kind: part.kind, definitionId: part.definitionId, ...(part.kind === "advanced-component" && part.custom ? {custom: part.custom} : {})});
}

// A part on the board, as its entry in the project file.
export type PlacedEntry =
  | {kind: "ic"; entry: SavedIc}
  | {kind: "standard-component"; entry: SavedStandardComponent}
  | {kind: "advanced-component"; entry: SavedAdvancedComponent};

// What to place for a part the board has, should it be taken off: the part as it is (its value,
// colour, size, pin names), as read-project-file.ts reads a plan.
export function placedPartPlan(placed: PlacedEntry): RequiredPart {
  if (placed.kind === "standard-component") {
    const {definitionId, value, color} = placed.entry;
    return {kind: "standard-component", definitionId, ...(value ? {value} : {}), ...(color ? {color} : {})};
  }
  if (placed.kind === "ic") {
    const {name, widthPin, heightPin, rotation, pinDescription, category, datasheet} = placed.entry;
    // A turned chip's entry has its size as placed; a plan has it unturned.
    const turned = rotation === 90 || rotation === 270;
    return {
      kind: "ic", name, widthPin: turned ? heightPin : widthPin, heightPin: turned ? widthPin : heightPin,
      pinDescription: {...pinDescription}, ...(category ? {category} : {}), ...(datasheet ? {datasheet} : {}),
    };
  }
  const {definitionId, rotation, rows, cols, value, pinDescription, custom} = placed.entry;
  return {
    kind: "advanced-component", definitionId,
    ...(rotation ? {rotation} : {}),
    ...(placed.entry.upright ? {upright: true} : {}),
    ...(plannedCatalogDefinitionFor({definitionId, custom})?.gridSizable ? {rows, cols} : {}),
    ...(value ? {value} : {}),
    ...(pinDescription ? {pinDescription: {...pinDescription}} : {}),
    ...(custom ? {custom} : {}),
  };
}

// What's placed for a plan on a layout: the plan as it is, but on a breadboard, which has no pads to
// solder to, a surface-mount part's through-hole part in its place.
export function planForLayout(plan: RequiredPart, breadboard: boolean): RequiredPart {
  if (!breadboard || plan.kind !== "standard-component") return plan;
  const throughHole = getComponentDefinition(plan.definitionId)?.throughHole;
  return throughHole ? {...plan, definitionId: throughHole} : plan;
}

// The plan of a part as placed on one layout, in the package it's `planned` in (its symbol's, its
// requirement's): a resistor plugged into the breadboard for a surface-mount one stands in for it, so
// its value is the circuit's and its package isn't. Any other part is as it's placed.
export function planInPackage(placed: RequiredPart, planned: RequiredPart | undefined): RequiredPart {
  if (placed.kind !== "standard-component" || planned?.kind !== "standard-component") return placed;
  return samePartAnyPackage(placed.definitionId, planned.definitionId) ? {...placed, definitionId: planned.definitionId} : placed;
}

// Every part on a board as a PlacedEntry, by identity (its instanceId, else its ref).
export function placedEntries(project: {placedIcs: SavedIc[]; placedStandardComponents: SavedStandardComponent[]; placedAdvancedComponents: SavedAdvancedComponent[]}): Map<string, PlacedEntry> {
  const entries = new Map<string, PlacedEntry>();
  for (const entry of project.placedIcs) entries.set(entry.instanceId ?? entry.ref, {kind: "ic", entry});
  for (const entry of project.placedStandardComponents) entries.set(entry.instanceId ?? entry.ref, {kind: "standard-component", entry});
  for (const entry of project.placedAdvancedComponents) entries.set(entry.instanceId ?? entry.ref, {kind: "advanced-component", entry});
  return entries;
}
