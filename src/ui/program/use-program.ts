import {useEffect, useMemo, useRef, useState, useSyncExternalStore} from "react";
import {type Checked, canCompile, type Problem, requestFor, type Size, type UsedLibrary} from "../../arduino";
import {boardNets} from "../../features/board-nets";
import type {ProgrammedPart} from "../../features/programs";
import {circuitAround, type LoadedProgram, loadedProgram} from "../../features/simulation/simulation-programs";
import {SimulationState} from "../../features/simulation/simulation-state";
import type {Program} from "../../project-file/programs";
import {sketchBuilder, type SketchProgress} from "../../sketch-worker";
import {wiredPins, wiredTo} from "../../sketches";
import {LayoutState} from "../../state/LayoutState";
import {SchematicState} from "../../state/SchematicState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {useEditor} from "../hooks/use-editor";
import {useSimulation} from "../simulation/use-simulation";
import type {PinNote} from "./code/host";

// What the program editor's parts read of the circuit, the compiler and the simulation.

/** The circuit the program's part is in, with what's on each of its pins. */
export function useCircuit({part, board}: ProgrammedPart, program: Program | undefined) {
  // What it's worked out from, each another object when it has changed.
  const nets = useEditor(boardNets);
  const schematic = useEditor(() => SchematicState.current);
  const front = useEditor(() => WorkspaceState.focus === "schematic" ? "schematic" : LayoutState.active);
  const clock = program?.clock;
  return useMemo(() => {
    const circuit = circuitAround(part);
    const pins = circuit ? wiredPins(circuit.netlist, part, board).map((pin): PinNote => ({pin: pin.pin, name: pin.name, on: wiredTo(circuit.netlist, pin)})) : [];
    return {netlist: circuit?.netlist, mhz: circuit?.mhz ?? clock ?? board.clocks[0], pins};
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the circuit is read from the project, which these say has changed
  }, [part, board, clock, nets, schematic, front]);
}

/** What the compiler makes of the program as it's written now. */
export interface SketchCheck {
  // "none": there's nothing to look at. "unfit": its chip's programs can't be compiled here. "later": it
  // waits until it's run, as the visitor has asked for little to be downloaded.
  state: "none" | "unfit" | "later" | "checking" | "fine" | "mistakes" | "failed";
  problems: readonly Problem[];
  libraries: readonly UsedLibrary[];
  size?: Size;
  // Why it couldn't be looked at.
  error?: string;
  // The program this is about: another may have been written since.
  program?: Program;
}

const NONE: SketchCheck = {state: "none", problems: [], libraries: []};
// How long after the last change it's looked at.
const MOMENT = 150;

const savesData = () => !!(navigator as {connection?: {saveData?: boolean}}).connection?.saveData;

const outcome = ({ok, problems, libraries}: Checked, program: Program | undefined, size?: Size): SketchCheck =>
  ({state: ok ? "fine" : "mistakes", problems, libraries, program, ...(size ? {size} : {})});

/** Looks at the program each time it has changed, and has it built once there's nothing wrong with it, so
 *  that running it starts at once. `again` looks once more at one it couldn't look at. */
export function useCheck({part, board}: ProgrammedPart, mhz: number, program: Program | undefined): SketchCheck & {again: () => void} {
  const [check, setCheck] = useState<SketchCheck>(NONE);
  const [tries, setTries] = useState(0);
  const asked = program && canCompile(board.id) ? JSON.stringify(requestFor(program, board.id, mhz)) : undefined;
  const unfit = !!program && !canCompile(board.id);
  const latest = useRef(program);
  latest.current = program;
  useEffect(() => {
    const {current: program} = latest;
    if (!asked) {
      setCheck(unfit ? {...NONE, state: "unfit"} : NONE);
      return;
    }
    if (savesData() && !sketchBuilder.begun) {
      setCheck({...NONE, state: "later"});
      return;
    }
    const request = JSON.parse(asked) as ReturnType<typeof requestFor>;
    const known = sketchBuilder.known(request);
    if (known) {
      setCheck(outcome(known, program, known.size));
      return;
    }
    let over = false;
    const look = async () => {
      setCheck(last => ({...last, state: "checking", error: undefined}));
      try {
        const checked = await sketchBuilder.check(part, request);
        if (over || !checked) return;
        setCheck(last => outcome(checked, program, checked.ok ? last.size : undefined));
        if (!checked.ok) return;
        const built = await sketchBuilder.build(request);
        if (!over) setCheck(outcome(built, program, built.size));
      } catch (error) {
        if (!over) setCheck(last => ({...last, state: "failed", error: error instanceof Error ? error.message : String(error)}));
      }
    };
    const timer = setTimeout(() => void look(), MOMENT);
    return () => {
      over = true;
      clearTimeout(timer);
    };
  }, [part, asked, unfit, tries]);
  return {...check, again: () => setTries(count => count + 1)};
}

const subscribeBuilder = (listener: () => void) => sketchBuilder.subscribe(listener);
const progressNow = () => sketchBuilder.progress;

/** What's being downloaded for the compiler, if anything. */
export function useCompilerProgress(): SketchProgress | undefined {
  return useSyncExternalStore(subscribeBuilder, progressNow);
}

/** What's in the part while the circuit runs, and whether it's the program as it's written now. */
export function useLoaded(part: string, program: Program | undefined): {on: boolean; loaded?: LoadedProgram; state?: LoadedProgram["state"]; current: boolean} {
  const on = useEditor(() => SimulationState.on);
  const loaded = useSimulation(() => on ? loadedProgram(part) : undefined);
  const state = useSimulation(() => loaded?.state);
  const current = useMemo(() => JSON.stringify(loaded?.program) === JSON.stringify(program), [loaded, program]);
  return {on, loaded, state, current};
}
