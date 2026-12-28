import {setSimulationPaused, setSimulationShow, setSimulationSpeed} from "../../features/simulation/simulate-mode";
import {restartSimulation} from "../../features/simulation/simulation-run";
import {scope} from "../../features/simulation/simulation-scope";
import {adviceNow, shownSide, stepSimulation, timeNow, voltageScale} from "../../features/simulation/simulation-sides";
import {type SimulationShow, SimulationState} from "../../features/simulation/simulation-state";
import {SPEEDS, speedText} from "../../simulation-player";
import {css, shortVolts, voltageColor} from "../../simulation-view";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {useSimulation} from "./use-simulation";

// Running the circuit: pausing it, a step at a time, from the start again, how fast, and what's shown
// on its picture.
export function SimulationPlayer() {
  return (
    <>
      <RunRow/>
      <section className="sim-look" aria-label="What's shown">
        <ShowRow/>
        <Advice/>
      </section>
    </>
  );
}

// It stays in sight as the panel scrolls under it.
function RunRow() {
  const paused = useSimulation(() => SimulationState.paused);
  const time = useSimulation(timeNow);
  return (
    <section className="sim-player" aria-label="Running">
      <div className="sim-player-row">
        <button type="button" className="sim-play" aria-label={paused ? "Go on" : "Pause"} title={paused ? "Go on" : "Pause"}
          onClick={() => setSimulationPaused(!paused)}>
          <Icon name={paused ? "play" : "pause"}/>
        </button>
        <button type="button" className="sim-tool" title="A step on" aria-label="A step on" disabled={!paused} onClick={() => stepSimulation(scope.seconds / 20)}>
          <Icon name="step"/>
        </button>
        <button type="button" className="sim-tool" title="Start again, as when the power comes on" aria-label="Start again" onClick={restartSimulation}>
          <Icon name="restart"/>
        </button>
        <span className="sim-time" title="The circuit's own time">
          <span className={cx("sim-live", paused && "is-paused")}/>{time}
        </span>
      </div>
      <SpeedRow/>
    </section>
  );
}

function SpeedRow() {
  const speed = useSimulation(() => SimulationState.speed);
  const index = SPEEDS.findIndex(item => item === speed);
  const real = SPEEDS.findIndex(item => item === 1);
  return (
    <label className="sim-speed">
      <span className="sim-row-name">Speed</span>
      <span className="sim-speed-track" style={{"--real": real / (SPEEDS.length - 1)} as React.CSSProperties}>
        <input type="range" min={0} max={SPEEDS.length - 1} step={1} value={index} aria-valuetext={speedText(speed)}
          onChange={e => setSimulationSpeed(SPEEDS[Number(e.target.value)])}/>
      </span>
      <button type="button" className={cx("sim-speed-text", speed !== 1 && "is-set")} title={speed === 1 ? "As fast as the real thing" : "Back to real time"}
        onClick={() => setSimulationSpeed(1)}>{speedText(speed)}</button>
    </label>
  );
}

const SHOWS: {key: keyof SimulationShow; label: string; title: string}[] = [
  {key: "voltages", label: "Voltage", title: "Colour the wires by their voltage"},
  {key: "currents", label: "Current", title: "Show the current as dots running along the wires, from + to −"},
  {key: "values", label: "Values", title: "Write each wire's voltage on it"},
  {key: "sound", label: "Sound", title: "Hear what buzzers and speakers make"},
];

function ShowRow() {
  const show = useSimulation(() => SimulationState.show);
  return (
    <>
      <div className="sim-shows" role="group" aria-label="Show">
        {SHOWS.map(({key, label, title}) => (
          <button key={key} type="button" className={cx(show[key] && "is-on")} aria-pressed={show[key]} title={title}
            onClick={() => setSimulationShow({[key]: !show[key]})}>{label}</button>
        ))}
      </div>
      {show.voltages && <VoltageKey/>}
    </>
  );
}

// What the wires' colours mean: from the circuit's lowest voltage to its highest.
function VoltageKey() {
  const range = useSimulation(() => {
    const frame = shownSide()?.runner.frame;
    const scale = frame && voltageScale(frame);
    return scale ? `${Number(scale.low.toPrecision(2))},${Number(scale.high.toPrecision(2))}` : undefined;
  });
  if (!range) return null;
  const [low, high] = range.split(",").map(Number);
  const stops = Array.from({length: 9}, (_, i) => css(voltageColor(low + (high - low) * i / 8, {low, high})));
  return (
    <div className="sim-key" aria-hidden="true">
      <span>{shortVolts(low)}</span>
      <span className="sim-key-bar" style={{background: `linear-gradient(90deg, ${stops.join(", ")})`}}/>
      <span>{shortVolts(high)}</span>
    </div>
  );
}

function Advice() {
  // The words change with every reading of it; what it says to do doesn't.
  const speed = useSimulation(() => adviceNow()?.speed);
  const text = speed === undefined ? undefined : adviceNow()?.text;
  if (speed === undefined || !text) return null;
  return (
    <div className="sim-advice" role="status">
      <span>{text}</span>
      <button type="button" onClick={() => setSimulationSpeed(speed)}>{speed === 1 ? "Back to real time" : `Watch it ${speedText(speed)}`}</button>
    </div>
  );
}
