import {CustomPartSpec} from "../parts/custom-parts";
import {placedPartPlan} from "../project-file/part-plans";
import type {RequiredPart} from "../project-file/requirements";
import {PartState} from "../state/PartState";
import {RequirementsState} from "../state/RequirementsState";
import {SchematicState} from "../state/SchematicState";
import {CustomParts} from "./custom-parts";
import {redrawCanvas} from "./draw-canvas";
import {CustomIcSpec, Ic, saveCustomIc} from "./ic";
import {heldParts} from "./layouts";
import {partEntry} from "./project/board-entries";

// Saving an edit to a part of the user's own. The copies of it already in a project keep the pins, name
// and look they were placed with, but in the open project they follow a change to its datasheet's link:
// it changes nothing that's drawn or joined, and whoever the project is shared with can open it.

export function updateCustomPart(id: string, spec: CustomPartSpec) {
  const before = CustomParts.find(id)?.datasheet;
  const {datasheet} = CustomParts.update(id, spec);
  relinkCopies(before, datasheet, plan => plan.kind === "advanced-component" && plan.custom?.id === id);
}

// A placed chip doesn't say which catalog entry it came from: one with the name and pins the entry had
// is a copy of it.
export function updateCustomIc(editing: Ic, spec: CustomIcSpec) {
  const {name, widthPin, heightPin, datasheet: before} = editing;
  const pins = JSON.stringify(editing.pinDescription);
  saveCustomIc(spec, editing);
  relinkCopies(before, spec.datasheet, plan => plan.kind === "ic" && plan.name === name
    && plan.widthPin === widthPin && plan.heightPin === heightPin && JSON.stringify(plan.pinDescription) === pins);
}

const linkOf = (plan: RequiredPart) => plan.kind === "ic" ? plan.datasheet : plan.kind === "advanced-component" ? plan.custom?.datasheet : undefined;

function withLink<T extends {datasheet?: string}>(part: T, link: string | undefined): T {
  const next = {...part};
  if (link) next.datasheet = link;
  else delete next.datasheet;
  return next;
}

// Gives the open project's copies the link `to` in place of `from`: on either build, in the schematic and
// among the parts still to place. A copy with a link of its own (from whoever made the board) keeps it.
// Not a step to undo, as a change to the catalog isn't one.
function relinkCopies(from: string | undefined, to: string | undefined, isCopy: (plan: RequiredPart) => boolean) {
  if (from === to) return;
  const relinked = (plan: RequiredPart): RequiredPart => {
    if (!isCopy(plan) || linkOf(plan) !== from) return plan;
    if (plan.kind === "ic") return withLink(plan, to);
    return plan.kind === "advanced-component" && plan.custom ? {...plan, custom: withLink(plan.custom, to)} : plan;
  };
  for (const part of [...PartState.parts, ...heldParts()]) {
    const plan = placedPartPlan(partEntry(part));
    const next = relinked(plan);
    if (next === plan) continue;
    if (part.kind === "ic") part.datasheet = to;
    else if (next.kind === "advanced-component" && part.kind === "advanced-component") part.custom = next.custom;
  }
  const withPlans = <T extends {part?: RequiredPart}>(list: T[]): T[] => {
    const next = list.map(item => {
      const part = item.part && relinked(item.part);
      return part === item.part ? item : {...item, part};
    });
    return next.some((item, i) => item !== list[i]) ? next : list;
  };
  const sheet = SchematicState.current;
  if (sheet) {
    const symbols = withPlans(sheet.symbols);
    if (symbols !== sheet.symbols) SchematicState.current = {...sheet, symbols};
  }
  const required = RequirementsState.current;
  if (required) {
    const components = withPlans(required.components);
    if (components !== required.components) RequirementsState.current = {...required, components};
  }
  redrawCanvas();
}
