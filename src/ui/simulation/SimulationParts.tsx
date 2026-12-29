import {useEffect, useRef} from "react";
import {changePartValue, hasValue, selectedPartId, selectSimulatedPart} from "../../features/simulation/simulation-parts";
import {addChannel, shownSide} from "../../features/simulation/simulation-sides";
import {SCREENS} from "../../parts/screens";
import type {SimulationCircuit, SimulationFrame} from "../../simulation";
import {inwardPin, partReading, partSummary, shortAmps, voltsRead} from "../../simulation-view";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";
import {ControlRow} from "./ControlRow";
import {ProgramLink} from "./ProgramLink";
import {ScreenView} from "./ScreenView";
import {useSimulation, useSimulationTick} from "./use-simulation";

// What each part is doing, a line each: "D1 lit, 10.9 mA". The one picked, here or on the picture, opens
// to all there is to read off it: across it, through it, pin by pin, and the scope to put on them.
export function SimulationParts() {
  const circuit = useSimulation(() => shownSide()?.runner.circuit);
  const selected = useEditor(selectedPartId);
  // On a phone the sheet it's in is away while parts are picked, and opens at its top.
  const follow = !usePhoneLayout();
  if (!circuit) return null;
  const order = circuit.parts.map((_, i) => i).sort((a, b) => circuit.parts[a].ref.localeCompare(circuit.parts[b].ref, "en", {numeric: true}));
  return (
    <section className="sim-section">
      <header className="sim-section-head"><h3>What each part does</h3></header>
      <ul className="sim-parts">
        {order.map(i => <PartRow key={circuit.parts[i].id} circuit={circuit} index={i} open={circuit.parts[i].id === selected} follow={follow}/>)}
      </ul>
    </section>
  );
}

function PartRow({circuit, index, open, follow}: {circuit: SimulationCircuit; index: number; open: boolean; follow: boolean}) {
  const {id, ref, name, value, simulated, definitionId = ""} = circuit.parts[index];
  const summary = useSimulation(() => summaryOf(circuit, index));
  const row = useRef<HTMLLIElement>(null);
  // Picked on the picture, it comes into sight here.
  useEffect(() => { if (open && follow) row.current?.scrollIntoView({block: "nearest", behavior: "smooth"}); }, [open, follow]);
  return (
    <li ref={row} className={cx("sim-part", open && "is-open", !simulated && "is-out")}>
      <button type="button" className="sim-part-head" aria-expanded={open} onClick={() => selectSimulatedPart(id)}>
        <strong>{ref}</strong><span className="sim-part-name">{value ?? name}</span><span className="sim-part-now" title={summary}>{summary}</span>
      </button>
      {circuit.screens.map(({part}, i) => part === index && SCREENS[definitionId] && <ScreenView key={i} circuit={circuit} screen={i} look={SCREENS[definitionId]}/>)}
      {open && <PartDetail circuit={circuit} index={index}/>}
    </li>
  );
}

const nowOf = (index: number): {frame?: SimulationFrame; status?: string} => {
  const runner = shownSide()?.runner;
  return {frame: runner?.frame, status: runner?.told.statuses[index]};
};

function summaryOf(circuit: SimulationCircuit, index: number): string {
  const {frame, status} = nowOf(index);
  return frame ? partSummary(circuit, frame, index, status) : "";
}

function PartDetail({circuit, index}: {circuit: SimulationCircuit; index: number}) {
  useSimulationTick();
  const {frame, status} = nowOf(index);
  if (!frame) return null;
  const {id, pins, simulated} = circuit.parts[index];
  const {main, lines} = partReading(circuit, frame, index, status);
  const two = pins.length === 2 && simulated;
  const inward = inwardPin(circuit, frame, index);
  const [from, to] = two ? [pins[inward].pin, pins[1 - inward].pin] : [];
  return (
    <div className="sim-part-detail">
      {main && <p className="sim-part-main">{main}</p>}
      {lines.map(line => <p key={line}>{line}</p>)}
      {!two && simulated && <PinTable circuit={circuit} index={index} frame={frame}/>}
      {circuit.controls.map((control, i) => control.part === index && control.fine && <ControlRow key={control.id} circuit={circuit} index={i}/>)}
      <div className="sim-part-actions">
        <ProgramLink part={id}/>
        {from !== undefined && to !== undefined && (
          <>
            <button type="button" title="The voltage from one end to the other, on the scope" onClick={() => addChannel({what: "volts", part: id, pin: from, from: {part: id, pin: to}})}><Icon name="probe"/>Voltage</button>
            <button type="button" title="The current through it, on the scope" onClick={() => addChannel({what: "amps", part: id, pin: from})}><Icon name="probe"/>Current</button>
          </>
        )}
        {hasValue(circuit, index) && <button type="button" title="Another value, and see what it does" onClick={() => changePartValue(id)}><Icon name="value"/>Change value</button>}
      </div>
    </div>
  );
}

// A chip's pins, each with its voltage and what goes in or comes out: a click puts the scope on it.
function PinTable({circuit, index, frame}: {circuit: SimulationCircuit; index: number; frame: SimulationFrame}) {
  const {id, pins, amps, blank} = circuit.parts[index];
  return (
    <table className="sim-pins">
      <tbody>
        {pins.map(({pin, label, mark, net}, i) => {
          const into = amps.length ? frame.amps[amps[i]] : 0;
          return (
            <tr key={pin} tabIndex={0} title="Put the scope on this pin" onClick={() => addChannel({what: "volts", part: id, pin})}
              onKeyDown={e => { if (e.key === "Enter") addChannel({what: "volts", part: id, pin}); }}>
              <th scope="row">{pin}</th><td>{label ?? mark ?? ""}</td><td>{blank.includes(pin) ? "" : voltsRead(frame, net).main}</td>
              <td>{Math.abs(into) < 1e-8 ? "" : `${into > 0 ? "in" : "out"} ${shortAmps(into)}`}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
