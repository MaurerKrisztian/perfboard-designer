import {toggleSimulation} from "../../features/simulation/simulate-mode";
import {SimulationState} from "../../features/simulation/simulation-state";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import "./simulate-button.css";

// The header's Simulate, beside the switch between the project's sides: it runs the circuit on
// whichever shows, and stops it again.
export function SimulateButton() {
  const on = useEditor(() => SimulationState.on);
  return (
    <button type="button" id="simulateBtn" className={cx("simulate-btn", on && "is-on")} aria-pressed={on}
      title={on ? "Stop the circuit (O)" : "Simulate: run the circuit here, as it's drawn or wired (O)"} onClick={toggleSimulation}>
      <Icon name={on ? "stop" : "play"}/><span className="btn-label">{on ? "Stop" : "Simulate"}</span>
    </button>
  );
}
