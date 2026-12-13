import type {Part} from "../interfaces/placed-part.interface";
import type {PartFacts} from "../interfaces/change.interface";
import type {RequiredPart} from "../project-file/requirements";
import {isLed, ledColorLabel} from "../parts/component-definitions";

// A placed part's facts that its symbol in the schematic shows and edits too: its ref, value, an
// LED's colour and a fixed-pin part's own pin names. A change from the schematic is recorded with
// the schematic's own (schematic-document.ts), so Undo takes both back.

export function partFacts(part: Part): PartFacts {
  if (part.kind === "ic") return {ref: part.ref};
  if (part.kind === "standard-component") {
    return {ref: part.ref, definitionId: part.definitionId, ...(part.value ? {value: part.value} : {}), ...(part.color ? {color: part.color} : {})};
  }
  return {ref: part.ref, ...(part.value ? {value: part.value} : {}), ...(part.pinDescription ? {pinDescription: {...part.pinDescription}} : {})};
}

export function applyPartFacts(part: Part, facts: PartFacts) {
  part.ref = facts.ref;
  if (part.kind === "ic") return;
  part.value = facts.value;
  if (part.kind === "standard-component") {
    if (facts.definitionId) part.definitionId = facts.definitionId;
    part.color = facts.color;
    return;
  }
  if (facts.pinDescription) part.pinDescription = {...facts.pinDescription};
  else delete part.pinDescription;
}

// The facts a part on the board takes from its symbol: the symbol's ref, and its plan's value,
// colour and pin names (an LED's value is its colour's name, as the board sets it).
export function factsFromPlan(ref: string, plan: RequiredPart, part: Part): PartFacts {
  if (part.kind === "ic" || plan.kind === "ic") return {ref};
  if (part.kind === "standard-component" && plan.kind === "standard-component") {
    const color = plan.color;
    // Older files can encode an LED using just its colour, or also a display value.
    // Creating a drawing of an existing LED must keep that representation unchanged.
    const value = isLed(plan.definitionId) && color
      ? part.definitionId === plan.definitionId && part.color === color ? part.value : ledColorLabel(color)
      : plan.value;
    return {ref, definitionId: plan.definitionId, ...(value ? {value} : {}), ...(color ? {color} : {})};
  }
  if (part.kind === "advanced-component" && plan.kind === "advanced-component") {
    return {ref, ...(plan.value ? {value: plan.value} : {}), ...(plan.pinDescription ? {pinDescription: {...plan.pinDescription}} : {})};
  }
  return {ref};
}

export const sameFacts = (a: PartFacts, b: PartFacts) => JSON.stringify(a) === JSON.stringify(b);
