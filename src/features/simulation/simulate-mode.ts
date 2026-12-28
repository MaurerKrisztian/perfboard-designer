import {confirmSimulation} from "../../simulation-notice";
import {BuildState} from "../../state/BuildState";
import {ProjectState} from "../../state/ProjectState";
import {reportUsage} from "../analytics";
import {tell} from "../ask-dialog";
import {setBuildMode} from "../build-mode";
import {notifyEditorChanged, subscribeEditor} from "../editor-events";
import {onProjectChange} from "../project/current-project";
import {readSimulationRecord, writeSimulationRecord} from "../project/project-store";
import {notifySimulation} from "./simulation-events";
import {type SimulationShow, SimulationState} from "./simulation-state";

// Simulate mode (the header's Simulate, O): the project's circuit runs, on whichever side shows: its
// schematic, its breadboard or its board, as it's really wired there. It stays an editor all the while:
// a part moved or a wire taken off changes the circuit as it runs. The simulator itself is loaded when
// it's first turned on (simulation-run.ts); this part of it is small, and all the editor's other
// modules need.

const SHOW_KEY = "simulation_show";
let loading: Promise<typeof import("./simulation-run")> | undefined;
// The project whose settings SimulationState holds.
let settingsOf: string | undefined;

const load = () => loading ??= import("./simulation-run").catch((err: unknown) => {
  loading = undefined;
  throw err;
});

export function setSimulating(on: boolean) {
  if (SimulationState.on === on) return;
  if (on && BuildState.on) setBuildMode(false);
  SimulationState.on = on;
  SimulationState.paused = false;
  SimulationState.pick = undefined;
  if (on) readSettings();
  notifyEditorChanged();
  notifySimulation();
  // Stopping after a rejected import must not request the failed module again.
  if (on) {
    reportUsage({name: "simulate"});
    void load().then(run => {
      if (SimulationState.on) run.startSimulation();
    }).catch(simulationFailed);
  } else {
    void loading?.then(run => run.stopSimulation()).catch(console.error);
  }
}

// The runtime, panel and overlays may fail together. Stop once and show one notice.
export function simulationFailed(error: unknown) {
  if (!SimulationState.on) return;
  console.error("Simulator stopped", error);
  setSimulating(false);
  void tell("Simulator stopped", "You can keep editing. Save your work and reload the page before trying the simulator again.");
}

export async function toggleSimulation() {
  if (SimulationState.on) setSimulating(false);
  else if (await confirmSimulation()) setSimulating(true);
}

export function setSimulationPaused(paused: boolean) {
  SimulationState.paused = paused;
  notifySimulation();
}

export function toggleSimulationPaused() {
  setSimulationPaused(!SimulationState.paused);
}

export function setSimulationSpeed(speed: number) {
  SimulationState.speed = speed;
  notifySimulation();
}

export function setSimulationShow(change: Partial<SimulationShow>) {
  SimulationState.show = {...SimulationState.show, ...change};
  try {
    localStorage.setItem(SHOW_KEY, JSON.stringify(SimulationState.show));
  } catch (e) {
    console.error("Failed to save how the simulation is shown to localStorage", e);
  }
  notifySimulation();
}

// --- What's set of a project's circuit, kept in this browser beside it ---

function readSettings() {
  const id = ProjectState.current?.id;
  if (settingsOf === id) return;
  settingsOf = id;
  const {settings = {}, channels = []} = id ? readSimulationRecord(id) : {};
  SimulationState.settings = settings;
  SimulationState.channels = channels;
}

export function saveSimulationSettings() {
  const id = ProjectState.current?.id;
  if (!id || id !== settingsOf) return;
  try {
    writeSimulationRecord(id, {settings: SimulationState.settings, channels: SimulationState.channels.filter(({auto}) => !auto)});
  } catch (e) {
    console.error("Can't keep the simulation's settings in local storage.", e);
  }
}

/** Starts it following the editor, once: how it was last shown, and which project it's of. */
export function trackSimulation() {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(SHOW_KEY) ?? "null");
    if (stored && typeof stored === "object") {
      const {show} = SimulationState;
      for (const key of Object.keys(show) as (keyof SimulationShow)[]) {
        const value = (stored as Partial<SimulationShow>)[key];
        if (typeof value === "boolean") show[key] = value;
      }
    }
  } catch (e) {
    console.error("Failed to load how the simulation is shown from localStorage", e);
  }
  // Building it, the board's shown at one step after another: there's no circuit to run on it.
  subscribeEditor(() => {
    if (SimulationState.on && BuildState.on) setSimulating(false);
  });
  onProjectChange(() => {
    if (!SimulationState.on || settingsOf === ProjectState.current?.id) return;
    readSettings();
    void load().then(run => {
      if (SimulationState.on) run.restartSimulation();
    }).catch(simulationFailed);
  });
}
