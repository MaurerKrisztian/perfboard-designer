import {BuildState} from "../state/BuildState";
import {ProjectState} from "../state/ProjectState";
import {buildChanged} from "./build-guide";
import {writeBuildProgress} from "./project/project-store";

// Build mode's progress on the open project, kept in this browser beside it (project-store.ts).
// Apart from build-mode.ts, as undoing a moved board changes the ticks too (undo-redo.ts).

export function saveBuildProgress() {
  const id = ProjectState.current?.id;
  if (!id) return;
  try {
    writeBuildProgress(id, {on: BuildState.on, step: BuildState.step, done: [...BuildState.done], showNext: BuildState.showNext});
  } catch (e) {
    console.error("Can't keep the build's progress in local storage.", e);
  }
}

// Gives each thing ticked off its key where it is now (movedBuildTicks() in build-order.ts), and leaves
// what isn't ticked unticked, whatever was ticked at that place before.
export function moveBuildTicks(from: string[], to: string[]) {
  if (!BuildState.done.size) return;
  const ticked = to.filter((_, i) => BuildState.done.has(from[i]));
  for (const key of [...from, ...to]) BuildState.done.delete(key);
  for (const key of ticked) BuildState.done.add(key);
  buildChanged();
  saveBuildProgress();
}
