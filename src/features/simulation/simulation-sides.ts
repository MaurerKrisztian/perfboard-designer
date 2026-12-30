import type {SimulationFrame, SimulationSource} from "../../simulation";
import {
  circuitTime, PlayedCircuit, type PlayedListener, type ProbePlace, ProgramTexts, type ScopeChannel, type SimulationPicture, type SpeedAdvice, speedAdvice, withChannel, withoutChannel,
} from "../../simulation-player";
import type {SimulationScene} from "../../simulation-view";
import {type Workspace, WorkspaceState} from "../../state/WorkspaceState";
import {getSaveJson} from "../project/save-project";
import {drawSchematicView} from "../schematic/schematic-view";
import {saveSimulationSettings} from "./simulate-mode";
import {notifySimulation} from "./simulation-events";
import {SimulationState} from "./simulation-state";

// What's running in Simulate mode: a circuit for each side of the project that shows, as it's drawn or
// wired there, and what can be done to them. A switch or a supply set on one is set on all of them.
// simulation-run.ts runs them; the pointer (simulation-input.ts), the scope (simulation-scope.ts) and
// the panel work them through here.

/** One side of the project, running. */
export class SimulationSide extends PlayedCircuit {
  /** `key`: what its circuit was built from, to tell when that has changed. */
  constructor(readonly name: Workspace, public source: SimulationSource, public key: string, on: PlayedListener) {
    super(on, programTexts);
  }
}

// What's loaded in the project's microcontrollers, on every side the same.
const programTexts = new ProgramTexts();

export const sides = new Map<Workspace, SimulationSide>();
/** What each side is drawn on, while it's on the page. */
export const pictures = new Map<Workspace, SimulationPicture>();

/** The side the panel, the scope and the sound are of: the one in front, unless there's nothing on it. */
export function shownSide(): SimulationSide | undefined {
  const front = sides.get(WorkspaceState.focus);
  if (front?.runner.circuit?.parts.length) return front;
  return Array.from(sides.values()).find(({runner}) => runner.circuit?.parts.length) ?? front ?? sides.values().next().value;
}

/** Where everything is on a side's picture. */
export function sceneOf(name: Workspace): SimulationScene | undefined {
  return pictures.get(name)?.painter?.scene;
}

/** The voltages its colours run between, on the side shown. */
export function voltageScale(frame: SimulationFrame) {
  const side = shownSide();
  return side && pictures.get(side.name)?.painter?.scaleOf(frame);
}

// --- Working them ---

/** Works a part's switch, button or knob. */
export function workControl(part: string, control: string, value: number) {
  const all = SimulationState.settings.controls ??= {};
  (all[part] ??= {})[control] = value;
  if (control === "position") drawSchematicView();
  for (const {runner} of sides.values()) runner.control(part, control, value);
  saveSimulationSettings();
  notifySimulation();
}

export function changeSupply(supply: string, change: {volts?: number; on?: boolean}) {
  const all = SimulationState.settings.supplies ??= {};
  all[supply] = {...all[supply], ...change};
  for (const {runner} of sides.values()) runner.supply(supply, change);
  saveSimulationSettings();
  notifySimulation();
}

/** Loads a part's program as it is now, which starts from its beginning. */
export function loadProgram(part: string) {
  const project = getSaveJson();
  for (const side of sides.values()) side.load(part, project, side.source, SimulationState.settings);
  notifySimulation();
}

/** Forgets what's loaded: the project's programs are loaded as they are the next time it runs. */
export const forgetPrograms = () => programTexts.clear();

/** Sends a text to a part's program, as if typed into its serial monitor. */
export function typeSerial(part: string, text: string) {
  const bytes = Array.from(new TextEncoder().encode(text));
  for (const {runner} of sides.values()) runner.type(part, bytes);
}

/** Writes a line from a part's other end: from the phone a Bluetooth module is connected to. */
export function sayTo(part: string, text: string) {
  for (const side of sides.values()) side.say(part, text);
  notifySimulation();
}

/** On by so much of the circuit's time, while it's paused. */
export function stepSimulation(seconds: number) {
  for (const {runner} of sides.values()) runner.step(seconds);
}

// --- What the scope is on ---

export function setChannels(channels: ScopeChannel[]) {
  SimulationState.channels = channels;
  for (const side of sides.values()) side.record(channels);
  saveSimulationSettings();
  notifySimulation();
}

/** Puts the scope on one more thing. */
export function addChannel(probe: ProbePlace) {
  const channels = withChannel(SimulationState.channels, probe);
  if (channels !== SimulationState.channels) setChannels(channels);
}

export function removeChannel(id: string) {
  setChannels(withoutChannel(SimulationState.channels, id));
}

// --- How fast it goes ---

/** Another speed, when what the side shown does can't be seen at this one. */
export function adviceNow(): SpeedAdvice | undefined {
  const {runner: {circuit, frame, pace} = {}, lookout} = shownSide() ?? {};
  if (!circuit || !frame || !lookout || pace === undefined || SimulationState.paused) return undefined;
  return speedAdvice(circuit, frame, lookout, SimulationState.channels, SimulationState.speed, pace);
}

/** The circuit's own time, in words. */
export const timeNow = () => circuitTime(shownSide()?.runner.frame?.time ?? 0, SimulationState.speed);
