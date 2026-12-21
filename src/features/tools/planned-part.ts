import type {Part} from "../../interfaces/placed-part.interface";
import {PlannedPlacement} from "../../state/ToolState";
import {PartState} from "../../state/PartState";
import {RequirementsState} from "../../state/RequirementsState";
import {partsToPlace, transposePlannedBlock} from "../../project-file/requirements";
import {plannedPartValue} from "../../project-file/part-list";
import {SchematicState} from "../../state/SchematicState";
import {turnPlannedSymbol} from "../schematic/schematic-document";

// What the placement tools do for a part placed from the Nets panel's To place list (an imported
// netlist's parts, parts-to-place.ts): the new part is the required one, with its identity, ref,
// value, colour, size and pin names, and placing it arms the next one. Kept apart from
// parts-to-place.ts so the tools, which draw-canvas.ts imports, import nothing that leads back to it.

// Gives a new part what its plan says, before it's placed.
export function applyPlan(part: Part, planned: PlannedPlacement) {
  part.instanceId = planned.componentId;
  const plan = planned.part;
  if (part.kind === "standard-component" && plan.kind === "standard-component") {
    part.value = plan.value;
    part.color = plan.color;
  } else if (part.kind === "advanced-component" && plan.kind === "advanced-component") {
    part.upright = plan.upright;
    if (plan.value) part.value = plan.value;
    if (plan.pinDescription) part.pinDescription = {...plan.pinDescription};
    if (planned.rows && planned.cols) {
      part.rows = planned.rows;
      part.cols = planned.cols;
    }
  }
}

// A pin block turned before it's placed: the plan, and its required pins, are turned with it, so
// the pins it's to join are still the same pins of the block. With a schematic, its symbol is
// turned, and the requirements follow it.
export function commitPlannedTurn(planned: PlannedPlacement) {
  const plan = planned.part;
  if (plan.kind !== "advanced-component" || !plan.rows || !plan.cols || !planned.rows || !planned.cols) return;
  if (planned.rows === plan.rows && planned.cols === plan.cols) return;
  if (SchematicState.current) {
    if (turnPlannedSymbol(planned.componentId)) planned.part = {...plan, rows: plan.cols, cols: plan.rows};
    return;
  }
  const current = RequirementsState.current;
  if (!current) return;
  RequirementsState.current = transposePlannedBlock(current, planned.componentId);
  planned.part = {...plan, rows: plan.cols, cols: plan.rows};
}

// How many required parts are still to place besides `planned`.
function othersToPlace(planned: PlannedPlacement): number {
  const placed = new Set(PartState.parts.map(part => part.instanceId));
  return partsToPlace(RequirementsState.current, placed).filter(part => part.id !== planned.componentId).length;
}

// The status line while a planned part is armed: "Placing R1 (Resistor 1kΩ), 9 more to place".
export function plannedStatus(planned: PlannedPlacement, name: string, hint: string): string {
  const value = plannedPartValue(planned.part);
  const more = othersToPlace(planned);
  return `Placing ${planned.ref} (${name}${value ? ` ${value}` : ""})${more ? `, ${more} more to place` : ""} [${hint} • Esc to stop]`;
}

let placedHandler: ((planned: PlannedPlacement) => void) | undefined;

// What happens once a planned part is on the board (parts-to-place.ts arms the next one).
export function whenPlannedPartPlaced(handler: (planned: PlannedPlacement) => void) {
  placedHandler = handler;
}

export function plannedPartPlaced(planned: PlannedPlacement) {
  placedHandler?.(planned);
}
