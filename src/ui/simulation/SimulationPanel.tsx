import {shownSide} from "../../features/simulation/simulation-sides";
import {open555Example, runExample, simulationExamples} from "../../features/project/open-example";
import {Icon} from "../components/Icon";
import {AudioButton} from "./audio/AudioButton";
import {SimulationInputs} from "./SimulationInputs";
import {SimulationNotes} from "./SimulationNotes";
import {SimulationParts} from "./SimulationParts";
import {SimulationPlayer} from "./SimulationPlayer";
import {SimulationProblems} from "./SimulationProblems";
import {SimulationScope} from "./SimulationScope";
import {useSimulation} from "./use-simulation";
import "./simulation.css";

// The right panel while the circuit runs: running it (pause, speed), what's wrong with it, the scope,
// what there is to try (its supplies, switches and knobs), what each part is doing, and what was taken
// for granted. It's of the side in front: the schematic, or the board as it's wired.
export function SimulationPanel() {
  const state = useSimulation(stateNow);
  return (
    <div className="sim-panel">
      <SimulationPlayer/>
      {(state === "running" || state === "empty") && <AudioButton/>}
      {state === "running" ? (
        <>
          <SimulationProblems/>
          <SimulationScope/>
          <SimulationInputs/>
          <SimulationParts/>
          <SimulationNotes/>
        </>
      ) : state === "empty" ? <NothingToRun/>
        : <p className="sim-loading">{state === "starting" ? "Starting the simulator…" : "This circuit couldn't be worked out. Change something on it and it tries again."}</p>}
    </div>
  );
}

function stateNow(): "starting" | "failed" | "empty" | "running" {
  const runner = shownSide()?.runner;
  if (runner?.error) return "failed";
  if (!runner?.circuit) return "starting";
  return runner.circuit.parts.length ? "running" : "empty";
}

function NothingToRun() {
  return (
    <div className="sim-empty">
      <span className="sim-empty-icon"><Icon name="wave"/></span>
      <strong>Nothing to run yet</strong>
      <p>Put some parts here and wire them, on the schematic, the breadboard or the board, and they come alive as you go.</p>
      <button type="button" className="btn-accent" onClick={open555Example}>Open the LED blinker example</button>
      {simulationExamples.map(example => (
        <button key={example.name} type="button" className="btn-accent" onClick={() => runExample(example)}>{example.name}</button>
      ))}
    </div>
  );
}
