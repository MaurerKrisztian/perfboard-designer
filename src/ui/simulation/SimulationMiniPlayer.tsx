import {pageServers} from "../../features/programs";
import {setSimulationPaused, setSimulationSpeed} from "../../features/simulation/simulate-mode";
import {adviceNow, timeNow} from "../../features/simulation/simulation-sides";
import {SimulationState} from "../../features/simulation/simulation-state";
import {SPEEDS, speedText} from "../../simulation-player";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {layoutStore, toggleSidebar} from "../layout/layout-store";
import {useStore} from "../lib/store";
import {openWebPage, programStore} from "../program/program-store";
import {useSimulation} from "./use-simulation";

// The player on its own over the picture, while the panel it's in is out of sight: on a phone, where
// the toolbar along the bottom opens that, or with the right panel put away.
export function SimulationMiniPlayer({phone}: {phone: boolean}) {
  const paused = useSimulation(() => SimulationState.paused);
  const time = useSimulation(timeNow);
  const speed = useSimulation(() => SimulationState.speed);
  const advised = useSimulation(() => adviceNow()?.speed);
  const index = SPEEDS.findIndex(item => item === speed);
  const change = (by: number) => setSimulationSpeed(SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, index + by))]);
  const serves = useEditor(() => pageServers().length > 0);
  const pageShows = useStore(programStore, ({open, tab, lower}) => open && tab === "web" && lower > 0);
  const openPanel = () => !layoutStore.get().sidebars.nets && toggleSidebar("nets");
  return (
    <div className="sim-mini" role="toolbar" aria-label="Running">
      {advised !== undefined && advised !== speed && (
        <button type="button" className="sim-mini-advice" onClick={() => setSimulationSpeed(advised)}>
          {advised === 1 ? "Back to real time" : `Too fast to see? Watch it ${speedText(advised)}`}
        </button>
      )}
      <div className="sim-mini-bar">
        <button type="button" className="sim-play" aria-label={paused ? "Go on" : "Pause"} onClick={() => setSimulationPaused(!paused)}><Icon name={paused ? "play" : "pause"}/></button>
        <span className="sim-time">{time}</span>
        <button type="button" className="sim-tool" aria-label="Slower" title="Slower" disabled={index <= 0} onClick={() => change(-1)}><Icon name="chevron-left"/></button>
        <span className="sim-mini-speed">{speedText(speed)}</span>
        <button type="button" className="sim-tool" aria-label="Faster" title="Faster" disabled={index >= SPEEDS.length - 1} onClick={() => change(1)}><Icon name="chevron-right"/></button>
        {serves && !pageShows && <button type="button" className="sim-tool" aria-label="Web page" title="The web page its sketch serves" onClick={() => openWebPage()}><Icon name="web"/></button>}
        {!phone && <button type="button" className="sim-tool" aria-label="Scope and readings" title="Scope and readings" onClick={openPanel}><Icon name="wave"/></button>}
      </div>
    </div>
  );
}
