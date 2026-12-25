import {lazy, Suspense} from "react";
import {SimulationState} from "../../features/simulation/simulation-state";
import type {Workspace} from "../../state/WorkspaceState";
import {useEditor} from "../hooks/use-editor";

// Where the simulation shows on the page, loaded once it's first turned on: what the rest of the UI
// puts on the page is these two alone.

const Overlay = lazy(() => import("./SimulationOverlay").then(({SimulationOverlay}) => ({default: SimulationOverlay})));
const Panel = lazy(() => import("./SimulationPanel").then(({SimulationPanel}) => ({default: SimulationPanel})));

export const useSimulating = () => useEditor(() => SimulationState.on);

/** The running circuit over one side of the project, in its stage. */
export function SimulationLayer({side}: {side: Workspace}) {
  return useSimulating() ? <Suspense fallback={null}><Overlay side={side}/></Suspense> : null;
}

/** The right panel while it runs. */
export function SimulationSidePanel() {
  return <Suspense fallback={<p className="sim-loading">Starting the simulator…</p>}><Panel/></Suspense>;
}
