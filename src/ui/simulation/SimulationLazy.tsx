import {Component, lazy, type ReactNode, Suspense} from "react";
import {simulationFailed} from "../../features/simulation/simulate-mode";
import {SimulationState} from "../../features/simulation/simulation-state";
import type {Workspace} from "../../state/WorkspaceState";
import {useEditor} from "../hooks/use-editor";

// Where the simulation shows on the page, loaded once it's first turned on: what the rest of the UI
// puts on the page is these two alone.

const Overlay = lazy(() => import("./SimulationOverlay").then(({SimulationOverlay}) => ({default: SimulationOverlay})));
const Panel = lazy(() => import("./SimulationPanel").then(({SimulationPanel}) => ({default: SimulationPanel})));

export const useSimulating = () => useEditor(() => SimulationState.on);

// Suspense covers pending imports. A rejected import or render error must only
// unmount the simulator subtree, leaving the editor and its undo history intact.
class SimulationBoundary extends Component<{children: ReactNode}> {
  state = {failed: false};

  static getDerivedStateFromError() {
    return {failed: true};
  }

  componentDidCatch(error: Error) {
    simulationFailed(error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The running circuit over one side of the project, in its stage. */
export function SimulationLayer({side}: {side: Workspace}) {
  return useSimulating() ? (
    <SimulationBoundary>
      <Suspense fallback={null}><Overlay side={side}/></Suspense>
    </SimulationBoundary>
  ) : null;
}

/** The right panel while it runs. */
export function SimulationSidePanel() {
  return (
    <SimulationBoundary>
      <Suspense fallback={<p className="sim-loading">Starting the simulator…</p>}><Panel/></Suspense>
    </SimulationBoundary>
  );
}
