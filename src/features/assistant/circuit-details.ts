import {hasLayoutItems} from "../../project-file/layouts";
import type {ProjectFile} from "../../project-file/project-file";

const STORAGE_KEY = "assistant_circuit_details";
let included: boolean | undefined;

// Messages to the assistant include the circuit until that's turned off in this browser.
export function detailsIncluded(): boolean {
  if (included === undefined) {
    try {
      included = localStorage.getItem(STORAGE_KEY) !== "false";
    } catch (e) {
      // It may have been turned off, so don't share without asking.
      console.error("Failed to load the circuit details setting from localStorage", e);
      included = false;
    }
  }
  return included;
}

export function setDetailsIncluded(on: boolean) {
  included = on;
  try {
    localStorage.setItem(STORAGE_KEY, String(on));
  } catch (e) {
    console.error("Failed to save the circuit details setting to localStorage", e);
  }
}

// Whether there's a circuit to include, in any of the project's views.
export function hasCircuit(project: ProjectFile): boolean {
  return hasLayoutItems(project) || !!(project.breadboard && hasLayoutItems(project.breadboard))
    || !!project.schematic || !!project.requirements || !!project.description;
}
