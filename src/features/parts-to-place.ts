import {heldParts} from "./layouts";
import {partEntry} from "./project/board-entries";
import {placedPartPlan, planForLayout, planInPackage} from "../project-file/part-plans";
import {ActiveTool, PlannedPlacement, ToolState} from "../state/ToolState";
import {PartState} from "../state/PartState";
import {RequirementsState} from "../state/RequirementsState";
import {SelectionState} from "../state/SelectionState";
import {partsToPlace, RequiredComponent} from "../project-file/requirements";
import {isCategoryId} from "../parts/catalog-categories";
import {Ic} from "./ic";
import {facingBreadboard, setActiveTool} from "./active-tool";
import {whenPlannedPartPlaced} from "./tools/planned-part";
import {BoardState} from "../state/BoardState";

// Placing the required parts that aren't on the board yet: any required part with what to place
// (requirements.ts's RequiredPart), as an imported schematic's parts are (src/integrations). The Nets panel lists them as To place; one
// picked arms its placement tool with the part as planned (its ref, value, pin names), and placing
// it arms the next, so the list is placed click by click, until it's done or Esc. Each part placed
// is one undoable step, as placing from the catalog is. The tools' side is tools/planned-part.ts.

const placedIds = () => new Set(PartState.parts.map(part => part.instanceId));

export function requiredPartsToPlace(): RequiredComponent[] {
  return partsToPlace(RequirementsState.current, placedIds());
}

// The placement tool that places `component` as planned: with what its twin on the other layout says
// now (its value), in the package it's planned in, or what goes in its place on this board.
function toolFor(component: RequiredComponent): ActiveTool | undefined {
  const twin = heldParts().find(part => part.instanceId === component.id);
  const wanted = twin ? planInPackage(placedPartPlan(partEntry(twin)), component.part) : component.part;
  if (!wanted) return undefined;
  const plan = planForLayout(wanted, BoardState.isBreadboard);
  const planned: PlannedPlacement = {componentId: component.id, ref: twin?.ref ?? component.ref, part: plan};
  if (plan.kind === "standard-component") return {kind: "standard-component", definitionId: plan.definitionId, planned};
  if (plan.kind === "ic") {
    const template = new Ic(plan.widthPin, plan.heightPin, {...plan.pinDescription}, plan.name);
    if (plan.category && isCategoryId(plan.category)) template.category = plan.category;
    template.datasheet = plan.datasheet;
    return {kind: "ic", template, planned};
  }
  return {
    kind: "advanced-component", definitionId: plan.definitionId, rotation: plan.rotation ?? 0,
    ...(plan.custom ? {custom: plan.custom} : {}),
    planned: {...planned, ...(plan.rows && plan.cols ? {rows: plan.rows, cols: plan.cols} : {})},
  };
}

// Arms placing the required part `componentId`, or the first one to place: placing it arms the next.
export function placeRequiredParts(componentId?: string) {
  const list = requiredPartsToPlace();
  const component = list.find(part => part.id === componentId) ?? list[0];
  const tool = component && toolFor(component);
  if (!tool) return;
  SelectionState.clear();
  setActiveTool(tool);
}

// The required part being placed, by its identity; undefined while none is.
export function placingRequiredPart(): string | undefined {
  const tool = ToolState.active;
  return "planned" in tool ? tool.planned?.componentId : undefined;
}

// Once a planned part is placed, the next one to place is armed; after the last, Select, with it
// selected as any part just placed is.
export function listenForPlannedPlacements() {
  whenPlannedPartPlaced(() => {
    const next = requiredPartsToPlace()[0];
    const tool = next && toolFor(next);
    if (!tool) {
      ToolState.active = {kind: "select"};
      return;
    }
    SelectionState.clear();
    ToolState.active = facingBreadboard(tool);
  });
}
