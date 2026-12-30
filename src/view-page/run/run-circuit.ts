import type {ProjectFile} from "../../project-file/project-file";
import type {BoardPicture} from "../board-picture";
import type {LayOver} from "../board-zoom";
import {RunPanel} from "./run-panel";
import {RunStage} from "./run-stage";
import {RunningCircuit} from "./running-circuit";
import "./run-circuit.css";

// "See it run" on the shared board's page (view-page.ts loads this when it's asked for): the picture comes
// alive where it is, and up close, and beside it in place of the page's other sections is what runs it.
// It's the editor's simulator (src/simulation/, played by src/simulation-player/), on a page that has
// none of the editor and keeps nothing.

export interface RunOnPage {
  // What to put on the page beside the picture.
  element: HTMLElement;
  // Lays it over the picture up close too.
  over: LayOver;
  stop(): void;
}

/** Runs the board called `name` on the page: `image` is its picture in its `box`, `close` what stopping it
 *  does. */
export function runCircuit(options: {project: ProjectFile; name: string; picture: BoardPicture; box: HTMLElement; image: HTMLImageElement; close: () => void; failed: (error: unknown) => void}): RunOnPage {
  const {project, name, picture, box, image, close} = options;
  const stages = new Set<RunStage>();
  // What it tells comes later than this, once they're all made.
  const run: RunningCircuit = new RunningCircuit(project, name, picture, {
    failed: options.failed,
    built: () => panel.built(),
    told: () => {
      panel.told();
      for (const stage of stages) stage.tell();
    },
  });
  const panel = new RunPanel(run, close);
  const lay = (on: HTMLElement, over: HTMLImageElement, fills: boolean) => {
    const stage = new RunStage(run, on, over, fills);
    stages.add(stage);
    return () => {
      stages.delete(stage);
      stage.close();
    };
  };
  lay(box, image, false);
  return {
    element: panel.element,
    over: (on, over) => lay(on, over, true),
    stop: () => {
      run.stop();
      panel.close();
    },
  };
}
