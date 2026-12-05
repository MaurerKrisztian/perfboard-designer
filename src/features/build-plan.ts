import type {SavedBuildPlan} from "../project-file/project-file";
import {BuildItem, buildPlanFrom} from "../project-file/build-order";
import {BuildState} from "../state/BuildState";
import {HistoryState} from "../state/HistoryState";
import {redrawCanvas} from "./draw-canvas";
import {reportUsage} from "./analytics";
import {buildChanged, currentBuildGuide} from "./build-guide";

// Changing the order a board is built in (the Build panel's Edit order): moving a part or wire to
// another step, adding, moving, naming and removing steps, or going back to the automatic order.
// Each change is one undoable step, saved with the board as its build order (the project file's
// `build`), which is then the whole order: every step as it stands, so the board's own order never
// half follows the automatic one. The steps it works on are the build guide's, empty ones included.

interface EditableStep {
  items: BuildItem[];
  ownTitle?: string;
  ownNote?: string;
}

function editableSteps(): EditableStep[] {
  return currentBuildGuide().steps.map(step => ({
    items: [...step.items],
    ...(step.ownTitle ? {ownTitle: step.ownTitle} : {}),
    ...(step.ownNote ? {ownNote: step.ownNote} : {}),
  }));
}

export function setBuildPlan(plan: SavedBuildPlan | undefined) {
  const before = BuildState.plan;
  if (JSON.stringify(before) === JSON.stringify(plan)) return;
  BuildState.plan = plan;
  HistoryState.record({type: "set", kind: "build", from: before, to: plan});
  buildChanged();
  redrawCanvas();
}

function save(steps: EditableStep[], action: Parameters<typeof reportUsage>[0] & {name: "edit_build_order"}) {
  setBuildPlan(buildPlanFrom(steps, currentBuildGuide().project));
  reportUsage(action);
}

// Moves an item into step `to`, at `index` in it (else last). The step being changed follows it.
export function moveBuildItem(key: string, to: number, index?: number) {
  const steps = editableSteps();
  const from = steps.findIndex(step => step.items.some(item => item.key === key));
  if (from < 0 || !steps[to]) return;
  const at = steps[from].items.findIndex(item => item.key === key);
  const [item] = steps[from].items.splice(at, 1);
  const target = steps[to].items;
  const place = index === undefined ? target.length : Math.max(0, Math.min(index - (from === to && at < index ? 1 : 0), target.length));
  if (from === to && place === at) return;
  target.splice(place, 0, item);
  BuildState.editStep = to;
  save(steps, {name: "edit_build_order", build_action: "move_item"});
}

// An empty step at `at` (else last), to fill by clicking parts on the board: it's the one changed now.
export function addBuildStep(at?: number) {
  const steps = editableSteps();
  const index = at === undefined ? steps.length : Math.max(0, Math.min(at, steps.length));
  steps.splice(index, 0, {items: [], ownTitle: "New step"});
  BuildState.editStep = index;
  save(steps, {name: "edit_build_order", build_action: "add_step"});
}

export function moveBuildStep(from: number, to: number) {
  const steps = editableSteps();
  if (!steps[from] || to < 0 || to >= steps.length || from === to) return;
  const [step] = steps.splice(from, 1);
  steps.splice(to, 0, step);
  BuildState.editStep = to;
  save(steps, {name: "edit_build_order", build_action: "move_step"});
}

// Takes a step out: what was in it joins the step before it (the next one, for the first).
export function removeBuildStep(index: number) {
  const steps = editableSteps();
  if (!steps[index] || steps.length < 2) return;
  const [step] = steps.splice(index, 1);
  const into = Math.max(0, index - 1);
  if (index === 0) steps[0].items.unshift(...step.items);
  else steps[into].items.push(...step.items);
  BuildState.editStep = into;
  save(steps, {name: "edit_build_order", build_action: "remove_step"});
}

// A step's own name and note: blank ones go back to what it's named after its contents.
export function setBuildStepText(index: number, text: {title?: string; note?: string}) {
  const steps = editableSteps();
  const step = steps[index];
  if (!step) return;
  if (text.title !== undefined) {
    const title = text.title.trim().slice(0, 120);
    if (title) step.ownTitle = title;
    else delete step.ownTitle;
  }
  if (text.note !== undefined) {
    const note = text.note.trim().slice(0, 2000);
    if (note) step.ownNote = note;
    else delete step.ownNote;
  }
  save(steps, {name: "edit_build_order", build_action: "rename_step"});
}

// Back to the automatic order: the board's own is dropped.
export function resetBuildOrder() {
  if (!BuildState.plan) return;
  BuildState.editStep = 0;
  setBuildPlan(undefined);
  reportUsage({name: "edit_build_order", build_action: "reset"});
}
