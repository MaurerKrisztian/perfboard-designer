import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {getComponentDefinition} from "../../parts/component-definitions";
import {plannedCatalogDefinitionFor} from "../../parts/custom-parts";
import type {SimPart} from "../netlist/netlist";

// Parts' values as they're written, for whatever tries other ones or lays two side by side.

/** What a part's value is in, for one that's a resistance, a capacitance or an inductance. */
export const unitOf = ({kind, definitionId = ""}: SimPart) => (kind === "standard-component" ? getComponentDefinition(definitionId) : plannedCatalogDefinitionFor({definitionId}))?.unit;

/** A value as it's written on a part: a number is in Ω, F or H, whichever that part's are. */
export function valueText(part: SimPart, value: number | string): string {
  const unit = typeof value === "number" && unitOf(part);
  return unit ? formatComponentValue(value, unit) : `${value}`;
}

/** A part's own value, written the one way however it's written on it: "4k7" as "4.7kΩ". */
export function plainValue(part: SimPart): string {
  const {value = ""} = part;
  const unit = unitOf(part);
  const amount = unit && parseComponentValue(value, unit);
  return typeof amount === "number" ? valueText(part, amount) : value;
}
