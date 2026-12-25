import {useEffect, useState} from "react";
import {changeAdded} from "../../features/simulation/simulation-picking";
import {changeSupply, shownSide} from "../../features/simulation/simulation-sides";
import {SimulationState} from "../../features/simulation/simulation-state";
import type {SignalWave, SimSupply, SimulationCircuit} from "../../simulation";
import {roundUp, shortAmps} from "../../simulation-view";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {useSimulation} from "./use-simulation";

// A supply: how much it gives, its voltage to slide or type, and its switch. One put in by hand can be
// taken out again, and a signal's shape, pitch and size set.
export function SupplyRow({circuit, index}: {circuit: SimulationCircuit; index: number}) {
  const supply = circuit.supplies[index];
  const volts = useSimulation(() => supply.volts);
  const on = useSimulation(() => supply.on);
  const gives = useSimulation(() => givesText(circuit, index));
  const added = addedIndex(circuit, supply);
  return (
    <li className="sim-input sim-supply">
      <div className="sim-input-head">
        <Icon name={supply.wave ? "wave" : "bolt"} className="icon sim-supply-icon"/>
        <strong title={supply.why}>{supply.name}</strong>
        <span className="sim-gives">{on ? gives : "off"}</span>
        {added !== undefined && (
          <button type="button" className="sim-tool" title="Take it out" aria-label={`Take ${supply.name} out`} onClick={() => changeAdded(added, undefined)}><Icon name="x"/></button>
        )}
        <button type="button" role="switch" aria-checked={on} className={cx("sim-switch", on && "is-on")} title={on ? "Switch it off" : "Switch it on"} aria-label={`${supply.name} on`}
          onClick={() => changeSupply(supply.id, {on: !on})}><span/></button>
      </div>
      {supply.wave && added !== undefined ? <WaveFields wave={supply.wave} set={wave => changeAdded(added, {wave})}/> : (
        <VoltsField label={supply.name} volts={volts} set={next => changeSupply(supply.id, {volts: next})}/>
      )}
    </li>
  );
}

// Which of those put in by hand it is, by their order.
function addedIndex({supplies}: SimulationCircuit, supply: SimSupply): number | undefined {
  if (supply.kind !== "added" && supply.kind !== "signal") return undefined;
  const count = SimulationState.settings.added?.length ?? 0;
  const at = supplies.filter(({kind}) => kind === "added" || kind === "signal").indexOf(supply);
  return at >= 0 && at < count ? at : undefined;
}

function givesText(circuit: SimulationCircuit, index: number): string {
  const frame = shownSide()?.runner.frame;
  const [plus] = circuit.supplyAmps[index] ?? [];
  if (!frame || plus === undefined) return "";
  const amps = Math.abs(frame.amps[plus]);
  return `gives ${shortAmps(Number(amps.toPrecision(2)))}`;
}

function VoltsField({label, volts, set}: {label: string; volts: number; set: (volts: number) => void}) {
  // As far as it slides: half as much again as it started at, on a round number.
  const [most] = useState(() => roundUp(Math.max(5, volts) * 1.3));
  return (
    <div className="sim-control is-slider">
      <input type="range" aria-label={`${label}'s voltage`} min={0} max={Math.max(most, volts)} step={0.1} value={volts} onChange={e => set(Number(e.target.value))}/>
      <FigureField label={`${label}'s voltage`} value={volts} unit="V" least={0} most={1000} set={set}/>
    </div>
  );
}

const SHAPES: {shape: SignalWave["shape"]; label: string}[] = [{shape: "sine", label: "Sine"}, {shape: "square", label: "Square"}, {shape: "triangle", label: "Triangle"}];

function WaveFields({wave, set}: {wave: SignalWave; set: (wave: SignalWave) => void}) {
  return (
    <>
      <div className="sim-control">
        <span className="sim-shows" role="group" aria-label="Shape">
          {SHAPES.map(({shape, label}) => <button key={shape} type="button" className={cx(wave.shape === shape && "is-on")} aria-pressed={wave.shape === shape} onClick={() => set({...wave, shape})}>{label}</button>)}
        </span>
      </div>
      <div className="sim-control sim-wave-figures">
        <FigureField label="Times a second" value={wave.hertz} unit="Hz" least={0.01} most={1e6} set={hertz => set({...wave, hertz})}/>
        <span title="How far it goes either way">±</span>
        <FigureField label="How far it goes either way" value={wave.volts} unit="V" least={0.001} most={100} set={volts => set({...wave, volts})}/>
      </div>
    </>
  );
}

// A figure to type, taken once it's done: on Enter or on leaving it.
function FigureField({label, value, unit, least, most, set}: {label: string; value: number; unit: string; least: number; most: number; set: (value: number) => void}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const done = () => {
    const next = Number(text.replace(",", "."));
    if (text.trim() && Number.isFinite(next) && next !== value) set(Math.max(least, Math.min(most, next)));
    else setText(String(value));
  };
  return (
    <label className="sim-figure">
      <input type="text" inputMode="decimal" aria-label={label} value={text} onChange={e => setText(e.target.value)} onBlur={done}
        onKeyDown={e => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setText(String(value));
        }}/>
      <span>{unit}</span>
    </label>
  );
}
