import {type KeyboardEvent, type ReactNode, useState} from "react";
import {shownSide, workControl} from "../../features/simulation/simulation-sides";
import type {SimControl, SimulationCircuit} from "../../simulation";
import {controlMatters, knobText, shareOf, valueAtShare} from "../../simulation-player";
import {positionNames} from "../../simulation-view";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {useSimulation} from "./use-simulation";

// One thing to work on a part: a button to hold down, a switch's positions, or a knob, which moves in
// step with the one on the picture.

// How many places a slider has from one end to the other.
const PLACES = 400;
// More positions than this don't fit side by side.
const SIDE_BY_SIDE = 3;

interface ControlProps {
  circuit: SimulationCircuit;
  // Its place in the circuit's list.
  index: number;
}

export function ControlRow({circuit, index}: ControlProps) {
  const {kind, label} = circuit.controls[index];
  const matters = useSimulation(() => controlMatters(circuit, index, other => placeOf(circuit, other)));
  if (!matters) return null;
  return (
    <div className={cx("sim-control", `is-${kind}`)}>
      <span className="sim-row-name">{label}</span>
      <Control circuit={circuit} index={index}/>
    </div>
  );
}

const placeOf = (circuit: SimulationCircuit, index: number) => shownSide()?.runner.frame?.controls[index] ?? circuit.controls[index].value;

/** The control alone, without its name. */
export function Control({circuit, index}: ControlProps) {
  const control = circuit.controls[index];
  const value = useSimulation(() => placeOf(circuit, index));
  const set = (next: number) => workControl(circuit.parts[control.part].id, control.id, next);
  // A board's own: nobody would keep that down.
  if (control.id === "reset" || control.id === "boot") return <HoldButton pressed={value > 0.5} set={down => set(down ? 1 : 0)}>{control.label}</HoldButton>;
  if (control.kind === "button") return <PressButton pressed={value > 0.5} set={set}/>;
  if (control.kind === "switch") return <Positions names={positionNames(circuit, control)} label={control.label} value={Math.round(value)} set={set}/>;
  return <Slider control={control} value={value} set={set}/>;
}

/** One of a keypad's keys. */
export function Key({circuit, index}: ControlProps) {
  const {part, id, label} = circuit.controls[index];
  const pressed = useSimulation(() => placeOf(circuit, index) > 0.5);
  return <HoldButton pressed={pressed} set={down => workControl(circuit.parts[part].id, id, down ? 1 : 0)}>{label}</HoldButton>;
}

// Down for as long as it's held, by the pointer or by a key.
function HoldButton({pressed, set, children}: {pressed: boolean; set: (down: boolean) => void; children: ReactNode}) {
  const key = (down: boolean) => (e: KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) set(down);
  };
  return (
    <button type="button" className={cx("sim-press", pressed && "is-down")} aria-pressed={pressed} title="Press and hold"
      onPointerDown={e => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        set(true);
      }}
      onPointerUp={() => set(false)} onPointerCancel={() => set(false)} onKeyDown={key(true)} onKeyUp={key(false)}>
      {children}
    </button>
  );
}

function PressButton({pressed, set}: {pressed: boolean; set: (value: number) => void}) {
  // Kept down by itself, to have a hand free for the rest.
  const [kept, setKept] = useState(false);
  return (
    <span className="sim-press-pair">
      <HoldButton pressed={pressed} set={down => { if (!kept) set(down ? 1 : 0); }}>{pressed ? "Pressed" : "Press"}</HoldButton>
      <button type="button" className={cx("sim-tool", kept && "is-on")} title={kept ? "Let go of it" : "Keep it pressed"} aria-label="Keep it pressed" aria-pressed={kept}
        onClick={() => {
          set(kept ? 0 : 1);
          setKept(!kept);
        }}><Icon name="to-bottom"/></button>
    </span>
  );
}

function Positions({names, label, value, set}: {names: string[]; label: string; value: number; set: (value: number) => void}) {
  if (names.length > SIDE_BY_SIDE) {
    return (
      <select className="sim-select" aria-label={label} value={value} onChange={e => set(Number(e.target.value))}>
        {names.map((name, i) => <option key={name} value={i}>{name}</option>)}
      </select>
    );
  }
  return (
    <span className="sim-shows" role="group" aria-label={label}>
      {names.map((name, i) => <button key={name} type="button" className={cx(i === value && "is-on")} aria-pressed={i === value} onClick={() => set(i)}>{name}</button>)}
    </span>
  );
}

function Slider({control, value, set}: {control: SimControl; value: number; set: (value: number) => void}) {
  const text = knobText(control, value);
  return (
    <>
      <input type="range" aria-label={control.label} min={0} max={PLACES} value={Math.round(shareOf(control, value) * PLACES)} aria-valuetext={text}
        onChange={e => set(Number(valueAtShare(control, Number(e.target.value) / PLACES).toPrecision(3)))}/>
      <output className="sim-value">{text}</output>
    </>
  );
}
