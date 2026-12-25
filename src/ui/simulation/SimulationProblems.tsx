import {selectSimulatedPart} from "../../features/simulation/simulation-parts";
import {shownSide} from "../../features/simulation/simulation-sides";
import type {SimulationNotice} from "../../simulation";
import {cx} from "../lib/class-names";
import {useSimulation} from "./use-simulation";

// What's wrong with the circuit as it runs, the worst first, and what to do about it: a click picks the
// part it's about on the picture. Notes, which are only worth knowing, are further down (SimulationNotes).
export function SimulationProblems() {
  const key = useSimulation(() => problems().map(({level, text}) => level + text).join("\n"));
  if (!key) return null;
  return (
    <section className="sim-problems" aria-label="Problems" role="status">
      {problems().map(notice => <Problem key={[notice.kind, notice.part, notice.supply, notice.pin].join(":")} notice={notice}/>)}
    </section>
  );
}

export const notices = (): SimulationNotice[] => shownSide()?.runner.told.notices ?? [];
const problems = () => notices().filter(({level}) => level !== "note");

function Problem({notice: {level, text, advice, part, supply}}: {notice: SimulationNotice}) {
  const circuit = shownSide()?.runner.circuit;
  const index = part ?? (supply === undefined ? undefined : circuit?.supplies[supply]?.plus.part);
  const id = index === undefined ? undefined : circuit?.parts[index]?.id;
  return (
    <button type="button" className={cx("sim-problem", `is-${level}`)} disabled={id === undefined} onClick={() => id && selectSimulatedPart(id)}>
      <span className="sim-problem-text">{text}</span>
      {advice && <span className="sim-problem-advice">{advice}.</span>}
    </button>
  );
}
