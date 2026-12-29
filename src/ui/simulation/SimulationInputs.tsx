import {pickAddedSupply, signalInlets, TEST_TONE, addSupplyAt} from "../../features/simulation/simulation-picking";
import {shownSide} from "../../features/simulation/simulation-sides";
import type {SimulationCircuit} from "../../simulation";
import {sentence} from "../../simulation-view";
import {Icon} from "../components/Icon";
import {shallowEqual} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {Control, ControlRow, Key} from "./ControlRow";
import {PartTalk} from "./PartTalk";
import {ProgramLink} from "./ProgramLink";
import {SupplyRow} from "./SupplyRow";
import {useSimulation} from "./use-simulation";

// What there is to try on the circuit: each supply's voltage and switch, and each part's buttons,
// switches and knobs, which can be worked on the picture too. What isn't in the project, a tone for an
// amplifier or a bench supply, is put in from here.

// A part with more to set than this has it folded away: a dev board's many pins.
const MANY = 6;

const circuitNow = () => shownSide()?.runner.circuit;

export function SimulationInputs() {
  const circuit = useSimulation(circuitNow);
  if (!circuit) return null;
  const worked = new Set(circuit.controls.map(({part}) => part));
  const parts = circuit.parts.flatMap(({talks}, part) => worked.has(part) || talks ? [part] : []);
  return (
    <section className="sim-section">
      <header className="sim-section-head"><h3>Power and controls</h3></header>
      <ul className="sim-inputs">
        {circuit.supplies.map((supply, i) => <SupplyRow key={supply.id} circuit={circuit} index={i}/>)}
        {parts.map(part => <PartControls key={circuit.parts[part].id} circuit={circuit} part={part}/>)}
      </ul>
      <AddInputs circuit={circuit}/>
    </section>
  );
}

function PartControls({circuit, part}: {circuit: SimulationCircuit; part: number}) {
  const {id, ref, name, byHand, talks} = circuit.parts[part];
  const controls = circuit.controls.flatMap((control, index) => control.part === part && !control.fine ? [{control, index}] : []);
  if (!controls.length && !talks) return null;
  const talk = talks && <PartTalk part={id} talks={talks}/>;
  if (controls.length === 1 && controls[0].control.kind !== "slider") {
    return <li className="sim-input"><div className="sim-input-head"><strong>{ref}</strong><span>{name}</span><ProgramLink part={id}/><Control circuit={circuit} index={controls[0].index}/></div>{talk}</li>;
  }
  const keys = controls.length > MANY && controls.every(({control}) => control.kind === "button");
  const rows = keys
    ? <div className={cx("sim-keys", controls.length % 3 === 0 && "is-phone")}>{controls.map(({control, index}) => <Key key={control.id} circuit={circuit} index={index}/>)}</div>
    : controls.map(({control, index}) => <ControlRow key={control.id} circuit={circuit} index={index}/>);
  // One that only matters while another is set to something isn't one more thing to set.
  const count = controls.filter(({control}) => !control.only).length;
  const head = <><strong>{ref}</strong><span>{name}</span></>;
  const says = byHand && <p className="sim-input-says">{sentence(byHand)}. <ProgramLink part={id} label="Program it"/></p>;
  if (keys || count <= MANY) return <li className="sim-input"><div className="sim-input-head">{head}{!byHand && <ProgramLink part={id}/>}</div>{says}{rows}{talk}</li>;
  return (
    <li className="sim-input">
      <details>
        <summary><div className="sim-input-head">{head}<span className="sim-count">{count}</span><Icon name="chevron-right" className="icon sim-fold-arrow"/></div>{says}</summary>
        {rows}
      </details>
      {talk}
    </li>
  );
}

function AddInputs({circuit}: {circuit: SimulationCircuit}) {
  const inlets = useSimulation(() => signalInlets(circuit).map(({ref}) => ref), shallowEqual);
  return (
    <div className="sim-add">
      {inlets.map(ref => (
        <button key={ref} type="button" className="is-offered" title={`A quiet ${TEST_TONE.hertz} Hz tone, as from a phone, to hear what the circuit makes of it`}
          onClick={() => {
            const inlet = signalInlets(circuit).find(item => item.ref === ref);
            if (inlet) addSupplyAt({part: inlet.part, pin: inlet.pin}, TEST_TONE, {part: inlet.part, pin: inlet.minus});
          }}>
          <Icon name="wave"/>Play a tone into {ref}
        </button>
      ))}
      <button type="button" title="A signal generator, as on a bench: click where it goes" onClick={() => pickAddedSupply(TEST_TONE)}><Icon name="plus"/>Signal</button>
      <button type="button" title="A bench supply: click where its + goes" onClick={() => pickAddedSupply()}><Icon name="plus"/>Supply</button>
    </div>
  );
}
