import type {RequiredPart} from "../../project-file/requirements";
import type {CustomPartSpec} from "../../parts/custom-parts";
import {getAdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {getComponentDefinition} from "../../parts/component-definitions";
import {plannedCatalogDefinitionFor} from "../../parts/custom-parts";
import {advancedPinCount} from "../../parts/part-geometry";
import {keptPinNames} from "../../parts/pin-names";
import {SchematicState} from "../../state/SchematicState";
import type {Ic} from "../ic";

// A catalog part as the schematic places it: what to place on the board for it later (a
// RequiredPart, the same "plan" an imported netlist's parts are), with what the schematic needs to
// draw it that the board's placement would ask for. The parts list arms these while the schematic
// is in front (src/ui/catalog/catalog-items.ts).

// A pin block's size until it's changed in the symbol's properties: four pins in a row.
const BLOCK = {rows: 1, cols: 4};

// A small transistor's pins as most TO-92 parts have them, and a MOSFET's as TO-220 ones do,
// named so the symbol and the board say which is which, and either can be renamed.
const DEFAULT_PIN_NAMES: Record<string, Record<number, string>> = {
  "transistor": {1: "E", 2: "B", 3: "C"},
  "mosfet": {1: "G", 2: "D", 3: "S"},
};

export function standardPlan(definitionId: string): RequiredPart {
  return {kind: "standard-component", definitionId};
}

export function advancedPlan(definitionId: string, custom?: CustomPartSpec): RequiredPart {
  const def = custom ? undefined : getAdvancedComponentDefinition(definitionId);
  const names = DEFAULT_PIN_NAMES[definitionId];
  return {
    kind: "advanced-component", definitionId,
    ...(def?.gridSizable ? BLOCK : {}),
    ...(names ? {pinDescription: {...names}} : {}),
    ...(custom ? {custom} : {}),
  };
}

export function icPlan(ic: Ic): RequiredPart {
  return {
    kind: "ic", name: ic.name, widthPin: ic.widthPin, heightPin: ic.heightPin,
    pinDescription: {...ic.pinDescription}, ...(ic.category ? {category: ic.category} : {}),
    ...(ic.datasheet ? {datasheet: ic.datasheet} : {}),
  };
}

// Whether the schematic's symbol tool is armed with a part like `plan` (the catalog's highlight).
export function schematicArmedWith(matches: (plan: RequiredPart) => boolean): boolean {
  const tool = SchematicState.tool;
  return tool.kind === "symbol" && !tool.symbol.link && matches(tool.symbol.part);
}

// What people call the part: its catalog name ("Resistor"), a chip's or custom part's own.
export function planName(part: RequiredPart): string {
  if (part.kind === "ic") return part.name;
  if (part.kind === "standard-component") return getComponentDefinition(part.definitionId)?.name ?? part.definitionId;
  return part.custom?.name ?? getAdvancedComponentDefinition(part.definitionId)?.name ?? part.definitionId;
}

// A fixed-pin part's pins' names as its symbol's properties edit them: one per pin, its own name
// or else its definition's.
export function planPinNames(part: RequiredPart): string[] | undefined {
  if (part.kind !== "advanced-component") return undefined;
  const def = plannedCatalogDefinitionFor(part);
  if (!def) return undefined;
  return Array.from({length: advancedPinCount(def, part.rows ?? 1, part.cols ?? 1)}, (_, i) => part.pinDescription?.[i + 1] ?? def.pinLabels?.[i] ?? "");
}

// The plan with these pin names (only those differing from its definition's kept, as the board's
// Pin names keeps them).
export function withPlanPinNames(part: RequiredPart, names: readonly string[]): RequiredPart {
  if (part.kind !== "advanced-component") return part;
  const def = plannedCatalogDefinitionFor(part);
  if (!def) return part;
  const kept = keptPinNames(Object.fromEntries(names.map((name, i) => [i + 1, name])), def, advancedPinCount(def, part.rows ?? 1, part.cols ?? 1));
  const {pinDescription, ...rest} = part;
  void pinDescription;
  return kept ? {...rest, pinDescription: kept} : rest;
}
