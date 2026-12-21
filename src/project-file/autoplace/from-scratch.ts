import {withoutWiring} from "../autoroute/from-scratch";
import {BoardRefs} from "../part-refs";
import {placedEntries, placedPartPlan, requiredPartRefPrefix} from "../part-plans";
import type {ProjectFile} from "../project-file";

// A working copy for a whole layout. Only parts with a placement plan come off:
// board-only parts and mounting hardware stay where they are, as obstacles.
// Keep edits to placed parts (refs, values, packages) local to the worker's plan.
export function forWholeLayout(project: ProjectFile): ProjectFile {
  const {requirements} = project;
  if (!requirements) return project;
  const placed = placedEntries(project);
  const refs = new BoardRefs([...placed.values()].map(part => part.entry.ref));
  const moving = new Set<string>();
  const components = requirements.components.map(component => {
    const current = placed.get(component.id);
    if (!component.part) return component;
    // A manually added part may have taken a waiting netlist part's ref.
    if (!current) return refs.claim(component.ref) ? component
      : {...component, ref: refs.claimNext(requiredPartRefPrefix(component.part))};
    moving.add(component.id);
    return {...component, ref: current.entry.ref, part: placedPartPlan(current)};
  });
  const fixed = (entry: {instanceId?: string; ref: string}) => !moving.has(entry.instanceId ?? entry.ref);
  return withoutWiring({
    ...project,
    requirements: {...requirements, components},
    placedIcs: project.placedIcs.filter(fixed),
    placedStandardComponents: project.placedStandardComponents.filter(fixed),
    placedAdvancedComponents: project.placedAdvancedComponents.filter(fixed),
  }, {cuts: true});
}
