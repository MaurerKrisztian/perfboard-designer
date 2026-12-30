import type {ProjectFile} from "../../project-file/project-file";
import {SCHEMATIC_GRID_PX} from "../../project-file/schematic/schematic-file";
import type {SimulationCircuit, SimulationSettings, SimulationSource} from "../../simulation";
import {probesOn, SimulationPicture, SimulationSound} from "../../simulation-player";
import type {SimulationFocus, SimulationLook} from "../../simulation-view";
import {Canvas} from "../../state/Canvas";
import {HistoryState} from "../../state/HistoryState";
import {LayoutState} from "../../state/LayoutState";
import {ProgramState} from "../../state/ProgramState";
import {SchematicState} from "../../state/SchematicState";
import {ViewState} from "../../state/ViewState";
import type {Workspace} from "../../state/WorkspaceState";
import {boardNets} from "../board-nets";
import {subscribeEditor} from "../editor-events";
import {getSaveJson} from "../project/save-project";
import {drawSchematicView, sheetToClient} from "../schematic/schematic-view";
import {saveSimulationSettings, simulationFailed} from "./simulate-mode";
import {notifySimulation} from "./simulation-events";
import {attachSimulationInput, hoveredThing} from "./simulation-input";
import {leaveBoard3d, paintBoard3d} from "./simulation-3d";
import {paintScope, scope} from "./simulation-scope";
import {forgetPrograms, pictures, setChannels, shownSide, sides, SimulationSide} from "./simulation-sides";
import {SimulationState} from "./simulation-state";

// Simulate mode at work (simulate-mode.ts turns it on and off, and loads this): runs the circuit of
// each side of the project that shows (simulation-sides.ts), and paints it, a frame of the screen at a
// time. Side by side, a mistake on the board shows beside the schematic that hasn't got it. What's on
// the page is what runs: a side runs from when its canvases are handed over until they're let go. One
// side taking another's place carries on where that one was, and so does a circuit changed as it runs.

// How often the page's words and numbers change, in ms: faster can't be read.
const TELL_EVERY = 120;
// How long after a change to the editor its circuit is built again, in ms, for changes that come in a row.
const SETTLES = 25;

const sound = new SimulationSound();

// --- On and off ---

let loop: number | undefined;
let unsubscribe: (() => void) | undefined;
let lastTick = 0;
let toldAt = 0;
let news = false;

export function startSimulation() {
  drawSchematicView();
  if (loop !== undefined) return;
  lastTick = performance.now();
  loop = requestAnimationFrame(tick);
  unsubscribe = subscribeEditor(editorChanged);
  document.addEventListener("visibilitychange", quietWhenAway);
  followSoon();
}

export function stopSimulation() {
  drawSchematicView();
  if (loop !== undefined) cancelAnimationFrame(loop);
  loop = undefined;
  clearTimeout(timer);
  timer = undefined;
  unsubscribe?.();
  document.removeEventListener("visibilitychange", quietWhenAway);
  for (const side of sides.values()) side.stop();
  sides.clear();
  forgetPrograms();
  leaveBoard3d();
  sound.close();
  notifySimulation();
}

/** From the beginning: nothing charged, nothing counted, as when the power comes on. */
export function restartSimulation() {
  drawSchematicView();
  const project = getSaveJson();
  for (const side of sides.values()) {
    side.traces.clear();
    side.key = keyOf(project, side.source);
    side.build(project, side.source, SimulationState.settings, {fresh: true});
  }
  // What was held still of the last run is gone with it.
  scope.letGo();
  SimulationState.paused = false;
  followSoon();
  notifySimulation();
}

/** Other supplies and signals put in by hand: the circuit's built again with them, and goes on. */
export function changeAddedSupplies(added: NonNullable<SimulationSettings["added"]>) {
  SimulationState.settings.added = added;
  saveSimulationSettings();
  const project = getSaveJson();
  for (const side of sides.values()) side.build(project, side.source, SimulationState.settings);
  notifySimulation();
}

function quietWhenAway() {
  if (document.hidden) sound.hush();
}

/** Hands over the canvases a side of the project is drawn on, in the element its input comes in
 *  through. Returns a function that lets them go again. */
export function attachSimulationPicture(name: Workspace, stage: HTMLElement, marks: HTMLCanvasElement, light: HTMLCanvasElement): () => void {
  const picture = new SimulationPicture(marks, light);
  pictures.set(name, picture);
  const {circuit, project} = sides.get(name)?.runner ?? {};
  if (circuit && project) picture.show(circuit, project);
  const detachInput = attachSimulationInput(name, stage);
  followSoon();
  return () => {
    detachInput();
    picture.close();
    if (pictures.get(name) === picture) pictures.delete(name);
    followSoon();
  };
}

// --- Following the editor ---

let seen: unknown[] = [];
let following = false;
let changedMeanwhile = false;
let timer: number | undefined;

function editorChanged() {
  // An edit and its undo may both occur between net refreshes. The simulator
  // can already be showing the edit even if the net snapshot never changed.
  const change = HistoryState.changes[HistoryState.changeIndex];
  // A program that's begun or taken out changes what works its part; one that's changed is loaded by hand.
  const now = [boardNets()?.project, SchematicState.current, LayoutState.active, change, Array.from(ProgramState.programs.keys()).join()];
  if (now.every((item, i) => item === seen[i])) return;
  seen = now;
  followSoon();
}

function followSoon() {
  if (loop === undefined || timer !== undefined) return;
  timer = window.setTimeout(() => {
    timer = undefined;
    if (following) changedMeanwhile = true;
    else void follow().catch(simulationFailed);
  }, SETTLES);
}

function keyOf(project: ProjectFile, source: SimulationSource): string {
  const {board, pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents, programs} = project;
  return source + (programs ?? []).map(({part}) => part).join() + JSON.stringify(source === "schematic" ? project.schematic : source === "breadboard" ? project.breadboard
    : [board, pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents]);
}

// The sides on the page, each running what it has now.
async function follow() {
  following = true;
  try {
    if (loop === undefined) return;
    const project = getSaveJson();
    for (const name of Array.from(pictures.keys())) {
      const source: SimulationSource = name === "schematic" ? "schematic" : LayoutState.active;
      const key = keyOf(project, source);
      const side = sides.get(name);
      if (side?.key === key) continue;
      if (side) {
        side.key = key;
        side.source = source;
        side.build(project, source, SimulationState.settings);
        continue;
      }
      // One that's going, or stays beside it, says how far it had got.
      const other = Array.from(sides.values()).sort((a, b) => Number(pictures.has(a.name)) - Number(pictures.has(b.name)))[0];
      const before = await other?.runner.memory();
      if (loop === undefined || !pictures.has(name) || sides.has(name)) continue;
      const next = openSide(name, source, key);
      next.build(project, source, SimulationState.settings, before ? {before} : {});
    }
    for (const side of Array.from(sides.values())) {
      if (pictures.has(side.name)) continue;
      side.stop();
      sides.delete(side.name);
    }
  } finally {
    following = false;
    if (changedMeanwhile) {
      changedMeanwhile = false;
      followSoon();
    }
    notifySimulation();
  }
}

function openSide(name: Workspace, source: SimulationSource, key: string): SimulationSide {
  const side: SimulationSide = new SimulationSide(name, source, key, {
    built: (circuit, project) => {
      try {
        side.record(SimulationState.channels);
        pictures.get(name)?.show(circuit, project);
        notifySimulation();
      } catch (error) {
        simulationFailed(error);
      }
    },
    ran: () => {
      news = true;
    },
    failed: notifySimulation,
    loaded: notifySimulation,
  });
  sides.set(name, side);
  return side;
}

// --- The screen's frames ---

function tick(now: number) {
  // Frame callbacks run outside React's error boundaries.
  try {
    drawFrame(now);
    if (loop !== undefined) loop = requestAnimationFrame(tick);
  } catch (error) {
    simulationFailed(error);
  }
}

function drawFrame(now: number) {
  const seconds = Math.max(0, Math.min(0.25, (now - lastTick) / 1000));
  lastTick = now;
  const running = !SimulationState.paused;
  for (const side of sides.values()) {
    if (running) side.run(seconds, SimulationState.speed);
    paint(side, running ? seconds : 0);
  }
  const front = shownSide();
  // Until someone picks, the scope is on whatever is worth seeing.
  const channels = running ? front?.lookout?.look(SimulationState.channels) : undefined;
  if (channels) setChannels(channels);
  paintScope(front, now);
  if (front?.runner.circuit && front.runner.frame) sound.play(front.runner.circuit, front.runner.frame, !running || !SimulationState.show.sound);
  if (news && now - toldAt >= TELL_EVERY) {
    news = false;
    toldAt = now;
    notifySimulation();
  }
}

function paint({name, runner: {circuit, frame}}: SimulationSide, seconds: number) {
  const picture = pictures.get(name);
  if (!picture) return;
  if (name === "board" && ViewState.board3d) {
    paintBoard3d(picture, circuit?.parts.length ? frame : undefined, seconds, lookOf(name), circuit ? focusOf(name, circuit) : {});
    return;
  }
  const place = name === "schematic" ? sheetPlace() : boardPlace();
  if (!place || !frame || !circuit?.parts.length) picture.clear();
  else picture.paint(frame, seconds, place, lookOf(name), focusOf(name, circuit));
}

// Where the flat board's top-left corner is on the page.
function boardPlace() {
  const {left, top, width} = Canvas.c.getBoundingClientRect();
  if (!width) return undefined;
  const scale = width / Canvas.drawingWidth;
  return {
    scale, left: left + Canvas.margin.left * scale, top: top + Canvas.margin.top * scale,
    ...(ViewState.solderSide ? {mirrored: Canvas.gridWidth} : {}),
  };
}

function sheetPlace() {
  const {x, y} = sheetToClient(0, 0);
  return {scale: (sheetToClient(1, 0).x - x) / SCHEMATIC_GRID_PX, left: x, top: y};
}

function lookOf(name: Workspace): SimulationLook {
  const {voltages, currents, values} = SimulationState.show;
  return {
    voltages, currents, values, ...(name === "schematic" && SchematicState.theme === "light" ? {paper: true} : {}),
    ...(name === "board" && (ViewState.board3d ? ViewState.board3dFromBelow : ViewState.solderSide) ? {below: true} : {}),
  };
}

function focusOf(name: Workspace, circuit: SimulationCircuit): SimulationFocus {
  const hovered = hoveredThing(name);
  const probes = probesOn(circuit, SimulationState.channels);
  return {...(hovered?.net !== undefined ? {net: hovered.net} : {}), ...(hovered?.control !== undefined ? {control: hovered.control} : {}), ...(probes.length ? {probes} : {})};
}
