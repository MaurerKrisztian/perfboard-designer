// How the panel, the scope and what's beside the pointer hear that there's something new to show of a
// running circuit: several times a second, and at once when something's set. A channel of its own, as
// the editor's (editor-events.ts) has the whole page look again. useSimulation()
// (src/ui/simulation/use-simulation.ts) reads through it.

const listeners = new Set<() => void>();
let version = 0;

export function notifySimulation() {
  version++;
  for (const listener of Array.from(listeners)) listener();
}

export function subscribeSimulation(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function simulationVersion(): number {
  return version;
}
