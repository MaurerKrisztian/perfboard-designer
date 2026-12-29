import type {LoadedProgram, ProgramNetwork, SerialLog} from "../../simulation-player";
import {programmableParts, type SimNetlist, simulationNetlist, type SimulationSource} from "../../simulation";
import {ProgramState} from "../../state/ProgramState";
import {LayoutState} from "../../state/LayoutState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {getSaveJson} from "../project/save-project";
import {setSimulationPaused, toggleSimulation} from "./simulate-mode";
import {loadProgram, shownSide} from "./simulation-sides";
import {SimulationState} from "./simulation-state";

// The programs in the running circuit's microcontrollers, for the program editor (src/ui/program/): which
// parts take one, loading one, and what it says.

export {type LoadedProgram, plottedIn, type SerialLine, SerialLog, WebBrowser} from "../../simulation-player";
export type {SimNetlist} from "../../simulation";
export {typeSerial} from "./simulation-sides";

/** The circuit a microcontroller is in. */
export interface PartCircuit {
  netlist: SimNetlist;
  // How fast its chip runs there, in MHz: that may hang on the crystal beside it.
  mhz: number;
}

/** The circuit a microcontroller is in, on the side in front or else whichever has it. */
export function circuitAround(part: string): PartCircuit | undefined {
  const project = getSaveJson();
  const front: SimulationSource = WorkspaceState.focus === "schematic" ? "schematic" : LayoutState.active;
  const others = (["board", "breadboard", "schematic"] as const).filter(source => source !== front);
  for (const source of [front, ...others]) {
    const netlist = simulationNetlist(project, source);
    const found = programmableParts(netlist, ProgramState.programs).find(item => item.part === part);
    if (found) return {netlist, mhz: found.mhz};
  }
  return undefined;
}

/** Runs the program a part has now: loads it into the circuit that's running, or has that run, which loads
 *  every part's. Resolves with whether it does: starting the circuit asks first. */
export async function runProgram(part: string): Promise<boolean> {
  if (!SimulationState.on) {
    await toggleSimulation();
    return SimulationState.on;
  }
  loadProgram(part);
  if (SimulationState.paused) setSimulationPaused(false);
  return true;
}

/** What's loaded in a part of the circuit that's running, and how that went. */
export const loadedProgram = (part: string): LoadedProgram | undefined => shownSide()?.loadedIn(part);

/** What a part's program has sent to its serial monitor. */
export const serialLog = (part: string): SerialLog | undefined => shownSide()?.serialOf(part);

/** The network a part's program is on. */
export const networkOf = (part: string): ProgramNetwork | undefined => shownSide()?.networkOf(part);

/** Whether there's a circuit running yet for a program to be in. */
export const isCircuitRunning = (): boolean => !!shownSide()?.runner.circuit;
