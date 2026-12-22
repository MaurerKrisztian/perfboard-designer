import type {Part} from "../interfaces/placed-part.interface";
import {ProjectState} from "../state/ProjectState";
import {SeeThroughState} from "../state/SeeThroughState";
import {SelectionState} from "../state/SelectionState";
import {reportUsage} from "./analytics";
import {redrawCanvas} from "./draw-canvas";
import {canSeeThrough, coveredBySeeThroughAll} from "./part-see-through";
import {onProjectChange} from "./project/current-project";
import {readSeeThroughParts, writeSeeThroughParts} from "./project/project-store";

// Seeing under parts: a large part's body turned to glass, its pins as they were, so the wires, holes
// and parts it hides can be seen and worked on; clicks go through it to them, and it's picked up by
// its pins or its edge (part-see-through.ts). One part at a time (the selection's See through and
// Make solid), or every large one with the board bar's switch (X). Only how the board is looked at:
// never in the project's file, undo history, 2D images or model export. The 3D picture captures the view.
// The browser remembers individual settings per project. The switch starts off on each visit.

// Exclude only the parts currently controlled by the board switch. In a mixed selection the
// two-lead parts can still be changed without overwriting a module's individual setting.
export function seeThroughChoices(): {solid: Part[]; seeThrough: Part[]} {
  const parts = SelectionState.parts.filter(part => canSeeThrough(part) && !coveredBySeeThroughAll(part));
  const isOn = (part: Part) => SeeThroughState.parts.has(part.instanceId);
  return {solid: parts.filter(part => !isOn(part)), seeThrough: parts.filter(isOn)};
}

export function setSelectionSeeThrough(on: boolean) {
  const {solid, seeThrough} = seeThroughChoices();
  const changing = on ? solid : seeThrough;
  if (!changing.length) return;
  for (const part of changing) {
    if (on) SeeThroughState.parts.add(part.instanceId);
    else SeeThroughState.parts.delete(part.instanceId);
  }
  const id = ProjectState.current?.id;
  if (id) {
    try {
      writeSeeThroughParts(id, [...SeeThroughState.parts]);
    } catch (e) {
      console.error("Can't keep which parts are see-through in local storage.", e);
    }
  }
  if (on) reportUsage({name: "see_through", see_through_scope: "part"});
  redrawCanvas();
}

export function toggleSeeThroughAll() {
  SeeThroughState.all = !SeeThroughState.all;
  if (SeeThroughState.all) reportUsage({name: "see_through", see_through_scope: "all"});
  redrawCanvas();
}

// loadProject draws before setCurrent announces the new project. Apply its preferences here
// so the first click and the board already agree, even if the pointer hasn't moved.
export function trackSeeThrough() {
  let partsOf: string | undefined;
  onProjectChange(() => {
    const id = ProjectState.current?.id;
    if (id === partsOf) return;
    partsOf = id;
    const had = SeeThroughState.parts.size > 0;
    SeeThroughState.parts = new Set(id ? readSeeThroughParts(id) : []);
    if (had || SeeThroughState.parts.size) redrawCanvas();
  });
}
