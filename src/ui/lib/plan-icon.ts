import {partIcons} from "../../board-render";
import {newFootprint} from "../../parts/custom-parts";
import type {ProjectFile} from "../../project-file/project-file";
import type {RequiredPart} from "../../project-file/requirements";

// Its catalog artwork, as the parts list would show it placed.
export function planIcon(ref: string, plan: RequiredPart): string | undefined {
  const none = {placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: []};
  const board = plan.kind === "standard-component"
    ? {...none, placedStandardComponents: [{ref, definitionId: plan.definitionId, from: [0, 0], to: [1, 0]}]}
    : plan.kind === "ic"
      ? {...none, placedIcs: [{ref, name: plan.name, widthPin: plan.widthPin, heightPin: plan.heightPin, rotation: 0, pinDescription: plan.pinDescription, at: [0, 0], category: plan.category}]}
      : {...none, placedAdvancedComponents: [{ref, definitionId: plan.definitionId, at: [0, 0], rotation: 0, rows: plan.rows ?? 1, cols: plan.cols ?? 1, ...newFootprint(plan), ...(plan.custom ? {custom: plan.custom} : {})}]};
  return partIcons(board as unknown as ProjectFile).get(ref);
}
