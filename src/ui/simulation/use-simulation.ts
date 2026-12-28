import {simulationVersion, subscribeSimulation} from "../../features/simulation/simulation-events";
import {useVersioned} from "../hooks/use-editor";

// Reads something of the running circuit and re-renders the component when it changes: as useEditor(),
// but told by the simulation, several times a second (src/features/simulation/simulation-events.ts).
export function useSimulation<T>(select: () => T, isEqual: (a: T, b: T) => boolean = Object.is): T {
  return useVersioned(subscribeSimulation, simulationVersion, select, isEqual);
}

/** Renders with every one of its changes: for what shows numbers that never stay the same. */
export function useSimulationTick(): number {
  return useSimulation(simulationVersion);
}
