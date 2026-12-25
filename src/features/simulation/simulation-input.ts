import {SCHEMATIC_GRID_PX} from "../../project-file/schematic/schematic-file";
import {hintFor, placeBeside, type PointerPlace, workByHand} from "../../simulation-player";
import {controlAt, pinMeant, type Reading, readingAt, type SceneHit, thingAt} from "../../simulation-view";
import {Canvas} from "../../state/Canvas";
import {SchematicState} from "../../state/SchematicState";
import {ToolState} from "../../state/ToolState";
import {ViewState} from "../../state/ViewState";
import type {Workspace} from "../../state/WorkspaceState";
import {sheetPoint, sheetReach} from "../schematic/schematic-view";
import {controlSeenAt} from "./simulation-3d";
import {notifySimulation} from "./simulation-events";
import {sceneOf, sides, workControl} from "./simulation-sides";
import {SimulationState} from "./simulation-state";

// The pointer on a running circuit: a button pressed, a switch thrown, a knob turned on its picture, and
// what's under the pointer read off. It takes a press before the editor's own input does (in the
// capture phase), and only one that's on something to work: everything else goes on to the editor, which
// stays as it is with every tool it has.

interface Hovered extends SceneHit {
  control?: number;
}

// How far off something a press or the pointer still counts as on it, in the screen's px.
const REACH = {mouse: 5, touch: 14};

let hovered: {name: Workspace; thing: Hovered} | undefined;
let pointer: PointerPlace & {name: Workspace} | undefined;
// The element that says what's under the pointer, kept beside it (SimulationTip.tsx).
let tip: HTMLElement | undefined;

export function attachSimulationTip(element: HTMLElement): () => void {
  tip = element;
  placeTip();
  return () => {
    if (tip === element) tip = undefined;
  };
}

export function hoveredThing(name: Workspace): Hovered | undefined {
  return hovered?.name === name ? hovered.thing : undefined;
}

/** What's under the pointer, read off now. */
export function hoveredReading(): Reading | undefined {
  if (!hovered) return undefined;
  const runner = sides.get(hovered.name)?.runner;
  const scene = sceneOf(hovered.name);
  if (!runner?.circuit || !runner.frame || !scene) return undefined;
  const {thing} = hovered;
  const reading = readingAt(thing, runner.circuit, runner.frame, scene.conductors, runner.told.statuses);
  const control = thing.control === undefined ? undefined : runner.circuit.controls[thing.control];
  if (!control || !reading) return reading;
  return {...reading, lines: [hintFor(control), ...reading.lines]};
}

// --- Where things are ---

// Where an event is on a side's picture, in its px, and how far so many of the screen's reach there.
function pointOn(name: Workspace, e: PointerEvent): {x: number; y: number} {
  if (name === "schematic") {
    const {x, y} = sheetPoint(e.clientX, e.clientY);
    return {x: x * SCHEMATIC_GRID_PX, y: y * SCHEMATIC_GRID_PX};
  }
  const {x, y} = Canvas.toDrawingCoordinates(e);
  return {x: ViewState.solderSide ? Canvas.gridWidth - x : x, y};
}

const reachOn = (name: Workspace, px: number) => name === "schematic" ? sheetReach(px) * SCHEMATIC_GRID_PX : px * Canvas.drawingPerCssPx();

function thingUnder(name: Workspace, e: PointerEvent): Hovered | undefined {
  const scene = sceneOf(name), circuit = sides.get(name)?.runner.circuit;
  if (!scene || !circuit) return undefined;
  const at = pointOn(name, e);
  const px = REACH[e.pointerType === "touch" ? "touch" : "mouse"], reach = reachOn(name, px);
  const solid = name === "board" && ViewState.board3d;
  const below = name === "board" && (solid ? ViewState.board3dFromBelow : ViewState.solderSide);
  const thing = thingAt(scene, circuit, at, reach, below);
  const control = below || !canWork(name) ? undefined : solid ? controlSeenAt(e, scene, circuit, px) : controlAt(scene, at, reach);
  return control === undefined ? thing : {...(thing?.pin === undefined ? thing : {}), part: circuit.controls[control].part, control};
}

// Whether a press there may work a control: the tool in hand is only for picking things.
const canWork = (name: Workspace) => (name === "schematic" ? SchematicState.tool.kind : ToolState.active.kind) === "select" && !ViewState.spacePanHeld;

const onPicture = (e: Event) => e.target instanceof HTMLCanvasElement;

// --- Listening ---

/** Takes the pointer's presses on a side's stage, before the picture's own input. Returns a function
 *  that stops it. */
export function attachSimulationInput(name: Workspace, stage: HTMLElement): () => void {
  const onDown = (e: PointerEvent) => press(name, e);
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "touch") hover(name, stage, e);
  };
  const onLeave = () => {
    if (pointer?.name === name && !pointer.touch) leave(stage);
  };
  stage.addEventListener("pointerdown", onDown, true);
  stage.addEventListener("pointermove", onMove, {passive: true});
  stage.addEventListener("pointerleave", onLeave);
  return () => {
    stage.removeEventListener("pointerdown", onDown, true);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerleave", onLeave);
    if (pointer?.name === name) leave(stage);
  };
}

function hover(name: Workspace, stage: HTMLElement, e: PointerEvent) {
  // Dragging something, or over what lies on the stage (a bar's button).
  if (e.buttons || !onPicture(e)) {
    if (pointer) leave(stage);
    return;
  }
  pointer = {name, clientX: e.clientX, clientY: e.clientY, touch: false};
  show(name, stage, thingUnder(name, e));
}

function show(name: Workspace, stage: HTMLElement, thing: Hovered | undefined) {
  const before = hovered;
  hovered = thing && {name, thing};
  const control = thing?.control === undefined ? undefined : sides.get(name)?.runner.circuit?.controls[thing.control];
  if (control) stage.dataset.simulationControl = control.kind;
  else delete stage.dataset.simulationControl;
  placeTip();
  if (JSON.stringify(before) !== JSON.stringify(hovered)) notifySimulation();
}

function leave(stage: HTMLElement) {
  pointer = undefined;
  delete stage.dataset.simulationControl;
  if (!hovered) return;
  hovered = undefined;
  notifySimulation();
}

function placeTip() {
  if (tip && pointer) placeBeside(tip, pointer);
}

// --- Pressing ---

function press(name: Workspace, e: PointerEvent) {
  if (!onPicture(e) || (e.button !== 0 && e.pointerType !== "touch")) return;
  const stage = e.currentTarget as HTMLElement;
  const {pick} = SimulationState;
  const thing = thingUnder(name, e);
  if (e.pointerType === "touch") {
    // A finger has nothing to rest on things with: a tap reads them off.
    pointer = {name, clientX: e.clientX, clientY: e.clientY, touch: true};
    show(name, stage, thing);
  }
  if (pick) {
    const scene = sceneOf(name), circuit = sides.get(name)?.runner.circuit;
    const pin = thing && scene && circuit && pinMeant(scene, circuit, thing, pointOn(name, e));
    if (!pin) return;
    take(e);
    SimulationState.pick = undefined;
    pick.done(pin);
    notifySimulation();
    return;
  }
  if (thing?.control === undefined || e.shiftKey || e.ctrlKey || e.metaKey) return;
  const circuit = sides.get(name)?.runner.circuit;
  const control = circuit?.controls[thing.control];
  if (!circuit || !control) return;
  take(e);
  const part = circuit.parts[control.part].id;
  workByHand(control, sides.get(name)?.runner.frame?.controls[thing.control] ?? control.value, e, value => workControl(part, control.id, value));
}

// The editor doesn't hear of this one.
function take(e: PointerEvent) {
  e.preventDefault();
  e.stopPropagation();
}
