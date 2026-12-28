import {datasheetFor, DatasheetPart, PartDatasheet} from "../parts/datasheets";
import type {LayoutEntries} from "./layouts";
import type {PartListGroup} from "./part-list";

// Each placed part's datasheet by its ref, for the parts that have one, from a project file alone.
export function partDatasheets(project: Pick<LayoutEntries, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">): Map<string, PartDatasheet> {
  const parts: [ref: string, part: DatasheetPart][] = [
    ...project.placedIcs.map(({ref, name, datasheet}): [string, DatasheetPart] => [ref, {kind: "ic", name, datasheet}]),
    ...project.placedStandardComponents.map(({ref, definitionId, value}): [string, DatasheetPart] => [ref, {kind: "standard-component", definitionId, value}]),
    ...project.placedAdvancedComponents.map(({ref, definitionId, value, custom}): [string, DatasheetPart] => [ref, {kind: "advanced-component", definitionId, value, custom}]),
  ];
  return new Map(parts.flatMap(([ref, part]) => {
    const sheet = datasheetFor(part);
    return sheet ? [[ref, sheet]] : [];
  }));
}

// A shopping list line's: its parts are the same thing, so the first that has one speaks for them. A
// chip's socket, listed under the chip's ref, has none.
export function groupDatasheet(group: PartListGroup, sheets: Map<string, PartDatasheet>): PartDatasheet | undefined {
  return group.hardwareIcon ? undefined : group.refs.map(ref => sheets.get(ref)).find(sheet => sheet);
}
