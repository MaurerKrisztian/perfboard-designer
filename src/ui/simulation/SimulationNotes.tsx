import {selectSimulatedPart} from "../../features/simulation/simulation-parts";
import {shownSide} from "../../features/simulation/simulation-sides";
import {notices} from "./SimulationProblems";
import {useSimulation} from "./use-simulation";

// What the simulation took for granted, folded away until it's asked: a value nobody gave, a supply it
// guessed, a part it leaves out. It's as right as these are.
export function SimulationNotes() {
  const key = useSimulation(() => notes().map(({text}) => text).join("\n"));
  if (!key) return null;
  const circuit = shownSide()?.runner.circuit;
  const list = notes();
  return (
    <details className="sim-fold sim-notes">
      <summary>Taken for granted <span className="sim-count">{list.length}</span></summary>
      <ul>
        {list.map(({part, text}) => {
          const id = part === undefined ? undefined : circuit?.parts[part]?.id;
          return <li key={text}>{id ? <button type="button" onClick={() => selectSimulatedPart(id)}>{text}</button> : text}</li>;
        })}
      </ul>
    </details>
  );
}

const notes = () => notices().filter(({level}) => level === "note");
