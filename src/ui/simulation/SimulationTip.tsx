import {useCallback} from "react";
import {attachSimulationTip, hoveredReading, hoveredThing} from "../../features/simulation/simulation-input";
import {simulationVersion} from "../../features/simulation/simulation-events";
import type {Workspace} from "../../state/WorkspaceState";
import {useSimulation} from "./use-simulation";

// What's under the pointer, read off beside it: a wire's voltage and current, what a part is doing.
export function SimulationTip({side}: {side: Workspace}) {
  const version = useSimulation(() => hoveredThing(side) ? simulationVersion() : undefined);
  // Put beside the pointer by the simulation, which knows where it is.
  const attach = useCallback((element: HTMLDivElement | null) => element ? attachSimulationTip(element) : undefined, []);
  const reading = version === undefined ? undefined : hoveredReading();
  if (!reading) return null;
  const {title, about, main, lines} = reading;
  return (
    <div className="sim-tip" ref={attach} role="status">
      <span className="sim-tip-title">{title}{about && <span className="sim-tip-about">{about}</span>}</span>
      {main && <strong className="sim-tip-main">{main}</strong>}
      {lines.map(line => <span key={line} className="sim-tip-line">{line}</span>)}
    </div>
  );
}
