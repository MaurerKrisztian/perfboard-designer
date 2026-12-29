import {useEffect, useRef} from "react";
import {createPortal} from "react-dom";
import {pickProbe} from "../../features/simulation/simulation-picking";
import {scope} from "../../features/simulation/simulation-scope";
import {removeChannel, shownSide} from "../../features/simulation/simulation-sides";
import {notifySimulation} from "../../features/simulation/simulation-events";
import {SimulationState} from "../../features/simulation/simulation-state";
import {downloadFileName} from "../../features/project/save-project";
import {fitToScreen} from "../../features/zoom";
import {type Measurement, quantity} from "../../simulation";
import {channelText, largest, type ScopeRow, type ScopeSettings, spanText} from "../../simulation-player";
import {figure, shortHertz} from "../../simulation-view";
import {ViewState} from "../../state/ViewState";
import {Icon} from "../components/Icon";
import {usePhoneLayout} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";
import {saveText} from "../lib/save-text";
import {useSimulation, useSimulationTick} from "./use-simulation";

// The scope: voltages and currents over time, on whatever was clicked for it, or until then on what's
// worth seeing. The pointer on it reads it off, a drag measures between two times, the wheel shows
// more or less of the time. It spreads out over the foot of the page for a closer look.
export function SimulationScope() {
  const phone = usePhoneLayout();
  const spread = useSimulation(() => SimulationState.scopeSpread) && !phone;
  const some = useSimulation(() => SimulationState.channels.length > 0);
  return (
    <section className="sim-section sim-scope-section">
      <header className="sim-section-head">
        <h3>Scope</h3>
        {some && !spread && <TimeBase/>}
        <button type="button" className="sim-tool" title="Put the scope on another wire" aria-label="Add a probe" onClick={pickProbe}><Icon name="probe"/></button>
        {some && !phone && (
          <button type="button" className={cx("sim-tool", spread && "is-on")} title={spread ? "Back into the panel" : "Spread the scope out"} aria-label="Spread out" aria-pressed={spread}
            onClick={() => spreadOut(!spread)}><Icon name="focus"/></button>
        )}
      </header>
      {!some ? <NoChannels/> : spread ? <p className="sim-hint">It's spread out below.</p> : <><Screen/><Channels/></>}
      {some && spread && createPortal(<SpreadScope/>, document.body)}
    </section>
  );
}

function spreadOut(spread: boolean) {
  SimulationState.scopeSpread = spread;
  notifySimulation();
}

function NoChannels() {
  return (
    <button type="button" className="sim-scope-empty" onClick={pickProbe}>
      <Icon name="probe"/><span>Click here, then a wire, to watch its voltage over time.</span>
    </button>
  );
}

function Screen() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => canvas.current ? scope.attach(canvas.current) : undefined, []);
  return <canvas className="sim-screen" ref={canvas} role="img" aria-label="Voltages over time"/>;
}

function reading() {
  const circuit = shownSide()?.runner.circuit;
  return circuit && scope.reading(circuit, SimulationState.channels);
}

// How much time it shows: by itself, or set here.
function TimeBase() {
  const text = useSimulation(() => spanText(reading()?.seconds ?? 1));
  const byHand = useSimulation(() => !!reading()?.byHand);
  const held = useSimulation(() => !!reading()?.held);
  return (
    <span className="sim-time-base">
      {held ? <button type="button" className="sim-link" title="Go on following what happens" onClick={() => scope.letGo()}>Follow</button>
        : byHand && <button type="button" className="sim-link" title="Let it pick how much time to show" onClick={() => scope.reset()}>Auto</button>}
      <button type="button" className="sim-tool" title="Less time, closer up" aria-label="Less time" onClick={() => scope.zoom(-1)}><Icon name="chevron-left"/></button>
      <span title="How much time it shows">{text}</span>
      <button type="button" className="sim-tool" title="More time" aria-label="More time" onClick={() => scope.zoom(1)}><Icon name="chevron-right"/></button>
    </span>
  );
}

// Each trace, by the number it has on the picture, and what there is to say of it.
function Channels() {
  useSimulationTick();
  const {rows = [], marked} = reading() ?? {};
  return (
    <>
      <ul className="sim-channels">{rows.map((row, i) => <Channel key={row.channel.id} row={row} number={i + 1}/>)}</ul>
      {marked !== undefined && marked > 0 && (
        <p className="sim-marked">
          <strong>{quantity(marked, "s", 4)}</strong> between the marks, {shortHertz(1 / marked)}
          <button type="button" className="sim-link" onClick={() => scope.letGo()}>Clear</button>
        </p>
      )}
    </>
  );
}

function Channel({row, number}: {row: ScopeRow; number: number}) {
  const {channel: {id, color}, name} = row;
  const {main, rest} = channelText(row);
  return (
    <li className="sim-channel" style={{"--channel": color} as React.CSSProperties}>
      <span className="sim-channel-number">{number}</span>
      <span className="sim-channel-name">{name}</span>
      <span className="sim-channel-main">{main}</span>
      <button type="button" className="sim-tool sim-channel-off" title="Take the scope off it" aria-label={`Take the scope off ${name}`} onClick={() => removeChannel(id)}><Icon name="x"/></button>
      {rest && <span className="sim-channel-rest">{rest}</span>}
    </li>
  );
}

// --- Spread out ---

const SCALES: {apart: ScopeSettings["apart"]; label: string; title: string}[] = [
  {apart: undefined, label: "Auto", title: "One scale, or a lane each when they need it"},
  {apart: false, label: "Together", title: "All on one scale"},
  {apart: true, label: "Apart", title: "A lane for each, with a scale of its own"},
];

function SpreadScope() {
  const now = useSimulation(() => scope.settings.apart);
  // The board makes room for it, and has it back after.
  useEffect(() => {
    const refit = () => setTimeout(() => ViewState.fitMode && fitToScreen(true), 30);
    refit();
    return () => void refit();
  }, []);
  const csv = () => {
    const circuit = shownSide()?.runner.circuit;
    if (circuit) saveText(scope.csv(circuit), downloadFileName("csv"), "text/csv");
  };
  return (
    <section className="sim-spread" aria-label="Scope">
      <header className="sim-section-head">
        <h3>Scope</h3>
        <TimeBase/>
        <div className="sim-shows" role="group" aria-label="Scales">
          {SCALES.map(({apart, label, title}) => <button key={label} type="button" className={cx(apart === now && "is-on")} aria-pressed={apart === now} title={title} onClick={() => scope.set({apart})}>{label}</button>)}
        </div>
        <span className="sim-grow"/>
        <button type="button" className="sim-tool has-label" onClick={pickProbe}><Icon name="probe"/>Add a probe</button>
        <button type="button" className="sim-tool has-label" title="What it shows, as a table for a spreadsheet" onClick={csv}><Icon name="download"/>CSV</button>
        <button type="button" className="sim-tool" title="Back into the panel" aria-label="Back into the panel" onClick={() => spreadOut(false)}><Icon name="x"/></button>
      </header>
      <div className="sim-spread-body">
        <Screen/>
        <div className="sim-spread-side"><Channels/><Figures/></div>
      </div>
    </section>
  );
}

const FIGURES: {name: string; title: string; of: (m: Measurement, unit: string) => string | undefined}[] = [
  {name: "Average", title: "The mean, as a meter on DC shows it", of: (m, unit) => figure(m.mean, unit, largest(m))},
  {name: "RMS", title: "What would heat a resistor as much", of: ({rms}, unit) => figure(rms, unit)},
  {name: "Peak to peak", title: "From the least to the most", of: ({swing}, unit) => figure(swing, unit)},
  {name: "Period", title: "How long a turn takes", of: ({period}) => period === undefined ? undefined : quantity(period, "s")},
  {name: "Up", title: "The share of a turn it's up", of: ({duty}) => duty === undefined ? undefined : `${(100 * duty).toFixed(1)} %`},
  {name: "Rise", title: "From a tenth of the way up to nine tenths", of: ({rise}) => !rise ? undefined : quantity(rise, "s", 2)},
  {name: "Fall", title: "From nine tenths down to a tenth", of: ({fall}) => !fall ? undefined : quantity(fall, "s", 2)},
];

// The figures a bench scope gives, a column for each trace: of what's between the marks, once there are any.
function Figures() {
  useSimulationTick();
  const rows = reading()?.rows ?? [];
  return (
    <table className="sim-figures">
      <tbody>
        {FIGURES.map(({name, title, of}) => (
          <tr key={name} title={title}>
            <th scope="row">{name}</th>
            {rows.map(({channel: {id, what, color}, measured, between}) => {
              const m = between ?? measured;
              return <td key={id} style={{color}}>{m && Number.isFinite(m.mean) && of(m, what === "volts" ? "V" : "A") || "–"}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
