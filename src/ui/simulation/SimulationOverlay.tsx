import {useEffect, useRef} from "react";
import {attachSimulationPicture} from "../../features/simulation/simulation-run";
import {SimulationState} from "../../features/simulation/simulation-state";
import {type Workspace, WorkspaceState} from "../../state/WorkspaceState";
import {useEditor} from "../hooks/use-editor";
import {useMediaQuery, usePhoneLayout} from "../hooks/use-media-query";
import {layoutStore} from "../layout/layout-store";
import {useStore} from "../lib/store";
import {programStore} from "../program/program-store";
import {SimulationMiniPlayer} from "./SimulationMiniPlayer";
import {SimulationPickBar} from "./SimulationPickBar";
import {SimulationTip} from "./SimulationTip";
import {useSimulation} from "./use-simulation";
import "./simulation.css";

// The running circuit over its picture: two canvases laid over the side's stage, one for what's drawn
// on it, one for the light its lamps give, which adds to what's under it. React only puts them on the
// page: the simulation sizes them and draws on them (src/features/simulation/simulation-run.ts). No
// pointer reaches them, so the picture under them stays the editor's. Over them, what's under the
// pointer, what a click is for while something's being picked, and the player when its panel is away.
export function SimulationOverlay({side}: {side: Workspace}) {
  const layer = useRef<HTMLDivElement>(null);
  const marks = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  const says = useSimulation(() => SimulationState.pick?.says);
  const inFront = useEditor(() => WorkspaceState.layout !== "split" || WorkspaceState.focus === side);
  // The program editor takes the panel's place where there's no room for both (program-dock.css).
  const narrow = useMediaQuery("(max-width: 1500px)");
  const programmed = useStore(programStore, ({open}) => open) && narrow;
  const panelAway = useStore(layoutStore, ({sidebars, focusMode}) => !sidebars.nets || focusMode) || programmed;
  const phone = usePhoneLayout();

  useEffect(() => {
    const stage = layer.current?.parentElement;
    if (!stage || !marks.current || !light.current) return;
    return attachSimulationPicture(side, stage, marks.current, light.current);
  }, [side]);

  return (
    <div className="sim-overlay" ref={layer} data-picking={says !== undefined}>
      <canvas ref={marks} aria-hidden="true"/>
      <canvas ref={light} className="sim-light" aria-hidden="true"/>
      <SimulationTip side={side}/>
      {says !== undefined && inFront && <SimulationPickBar says={says}/>}
      {(panelAway || phone) && inFront && <SimulationMiniPlayer phone={phone}/>}
    </div>
  );
}
