import {useEffect, useMemo, useRef, useState} from "react";
import tone from "../../../../examples/audio/tone-filter.json";
import clipper from "../../../../examples/audio/diode-clipper.json";
import {importSharedProject} from "../../../features/project/current-project";
import {showWorkspace} from "../../../features/schematic/workspace";
import {setSimulationPaused} from "../../../features/simulation/simulate-mode";
import {addSupplyAt} from "../../../features/simulation/simulation-picking";
import {addChannel, shownSide} from "../../../features/simulation/simulation-sides";
import {SimulationState} from "../../../features/simulation/simulation-state";
import {readProjectFile} from "../../../project-file/read-project-file";
import {simulationNetlist} from "../../../simulation";
import {ProjectState} from "../../../state/ProjectState";
import {Icon} from "../../components/Icon";
import {Modal} from "../../components/Modal";
import {type Clip, decode, preview, processed, testClip} from "./clips";
import {startJob} from "./job";
import {Player, saveWav} from "./Player";
import {MAX_SECONDS, RATE, type Result} from "./render";
import {connections, defaultRoute, type Snapshot} from "./routing";
import "./audio.css";

function choices() {
  const runner = shownSide()?.runner;
  const items = [
    {name: "Tone filter", raw: tone, tune: "turn"},
    {name: "Diode clipper", raw: clipper, tune: "position"},
  ].map(({name, raw, tune}) => {
    const snapshot: Snapshot = {project: readProjectFile(raw).project, source: "schematic", settings: {}};
    const nets = simulationNetlist(snapshot.project, snapshot.source);
    return {name, tune, snapshot, pins: connections(nets), ...defaultRoute(nets)};
  });
  const circuit = runner?.circuit;
  if (runner?.project && circuit?.parts.length) {
    const {source} = circuit;
    items.unshift({
      name: `Current ${source} · ${ProjectState.current?.name ?? "Untitled"}`,
      tune: "",
      snapshot: {source, project: runner.project, settings: {...structuredClone(SimulationState.settings), programs: runner.settings?.programs}},
      pins: connections(circuit), ...defaultRoute(circuit),
    });
  }
  return items.map(item => ({...item, expanded: item.review, level: item.tune ? "2" : "1"}));
}

type Choice = ReturnType<typeof choices>[number];

function openExample({snapshot, name, tune}: Choice, setting: number) {
  const previous = ProjectState.current?.id;
  importSharedProject(snapshot.project, name);
  if (previous && ProjectState.current?.id === previous) return;
  showWorkspace("schematic");
  // Only the newly opened example gets a matching test generator for its scope.
  const part = tune === "turn" ? "rv1" : "sw1";
  SimulationState.settings.controls = {[part]: {[tune]: setting}};
  addSupplyAt({part: "j1", pin: 1}, {shape: "sine", hertz: 440, volts: 2}, {part: "j1", pin: 2});
  // Keep the scope on the actual output even when SW1 bypasses the diodes.
  for (const jack of ["j1", "j2"]) addChannel({what: "volts", part: jack, pin: 1, from: {part: jack, pin: 2}});
}

const fields = [["input", "Input +"], ["returnPin", "Input −"], ["output", "Output +"], ["reference", "Output −"]] as const;
const builtIn = [{name: "Pluck", text: "Plucked notes"}, {name: "Sine", text: "440 Hz sine"}, {name: "Sweep", text: "20 Hz – 20 kHz sweep"}];

export default function AudioDialog({close}: {close: () => void}) {
  const [circuits, setCircuits] = useState(choices);
  const [selection, select] = useState(0);
  const item = circuits[selection];
  const {route, expanded, level} = item;
  function update(patch: Partial<Choice>) {
    setCircuits(all => all.map((c, i) => i === selection ? {...c, ...patch} : c));
  }
  const [tuning, setTuning] = useState({position: 0, turn: 0.5});
  const [source, setSource] = useState("Pluck");
  const [recording, setRecording] = useState<Clip>();
  const [loading, setLoading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const reading = useRef<AbortController | null>(null);
  const [start, setStart] = useState("0");
  const [seconds, setSeconds] = useState("5");
  const [normalize, setNormalize] = useState(true);
  const [listen, setListen] = useState(true);
  const preparePlayer = useRef<((listen: boolean) => void) | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number>();
  const cancel = useRef<() => void>(() => undefined);
  const [result, setResult] = useState<Result>();
  const [elapsed, setElapsed] = useState(0);
  const monitor = useRef<HTMLDivElement>(null);
  const busy = progress !== undefined;
  const clip = useMemo(() => source === "File" && recording ? recording : testClip(source), [source, recording]);
  const from = Math.round(Number(start) * RATE);
  const length = Math.min(clip.samples.length - from, Math.round(Number(seconds) * RATE));
  const valid = start !== "" && from >= 0 && length >= RATE / 20 && Number(seconds) <= MAX_SECONDS;
  const samples = useMemo(() => valid ? clip.samples.subarray(from, from + length) : new Float32Array(), [clip, from, length, valid]);
  const original = useMemo(() => preview(samples), [samples]);
  const output = useMemo(() => result && processed(result, normalize), [result, normalize]);

  useEffect(() => {
    const paused = SimulationState.paused;
    const project = ProjectState.current?.id;
    setSimulationPaused(true);
    return () => {
      cancel.current();
      reading.current?.abort();
      if (SimulationState.on) setSimulationPaused(project === ProjectState.current?.id && paused);
    };
  }, []);

  useEffect(() => {
    if (result || error) monitor.current?.scrollIntoView({block: "nearest"});
  }, [result, error]);

  function reset() {
    setError("");
    setResult(undefined);
  }

  function selectClip(name: string, duration = 5) {
    setSource(name);
    setStart("0");
    setSeconds(String(Math.min(5, Math.ceil(duration * 1000) / 1000)));
    reset();
  }

  async function loadFile(input: File) {
    setError("");
    setLoading(true);
    const controller = reading.current = new AbortController();
    try {
      const loaded = await decode(input, controller.signal);
      setRecording(loaded);
      selectClip("File", loaded.samples.length / RATE);
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Could not read the file.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const connection = (net: number) => item.pins.find(choice => choice.net === net);
  const input = connection(route.input), returnPin = connection(route.returnPin);
  const out = connection(route.output), reference = connection(route.reference);
  const problem = !valid ? "Choose a start within the clip and a duration between 0.05 and 30 seconds."
    : !(Number(level) > 0 && Number(level) <= 10) ? "Set a positive input level up to 10 V."
    : item.pins.length < 2 ? "This circuit needs at least two separate connections. Try an example under Circuit."
    : !input || !returnPin || route.input === route.returnPin ? "Choose different connections for Input + and Input −."
    : !out || !reference || route.output === route.reference ? "Choose different connections for Output + and Output −." : "";

  function renderClip() {
    if (busy || loading || problem || !input || !returnPin || !out || !reference) return;
    reset();
    preparePlayer.current?.(listen);
    setProgress(0);
    const started = performance.now();
    const settings = item.tune ? {controls: {rv1: {turn: tuning.turn}, sw1: {position: tuning.position}}} : item.snapshot.settings;
    try {
      cancel.current = startJob({
        ...item.snapshot, settings, samples: samples.slice(), volts: Number(level),
        route: {input: input.pin, returnPin: returnPin.pin, output: out.pin, reference: reference.pin},
      }, setProgress, value => {
        setProgress(undefined);
        setElapsed((performance.now() - started) / 1000);
        if (typeof value === "string") setError(value);
        else setResult(value);
        cancel.current = () => undefined;
      });
    } catch {
      setProgress(undefined);
      setError("Audio processing needs a dedicated worker. This browser could not start one.");
    }
  }

  const trim = <>
    <label>Start (s)<input type="number" step="any" min={0} value={start} onChange={e => setStart(e.target.value)}/></label>
    <label>Duration (s)<input type="number" step="any" min="0.05" max={MAX_SECONDS} value={seconds} onChange={e => setSeconds(e.target.value)}/></label>
  </>;

  return (
    <Modal title={<>Audio processing <span className="audio-tag">Experimental</span></>} onClose={close} className="audio-card">
      <div className="modal-body">
        <fieldset disabled={busy || loading} onChange={reset}>
          <div className="audio-source">
            <label>Source
              <select value={source} autoFocus onChange={e => selectClip(e.target.value, e.target.value === "File" && recording ? recording.samples.length / RATE : 5)}>
                {recording && <option value="File">{recording.name}</option>}
                {builtIn.map(({name, text}) => <option key={name} value={name}>{text}</option>)}
              </select>
            </label>
            <input ref={file} type="file" accept="audio/*,.wav,.mp3" hidden onChange={e => {
              const chosen = e.target.files?.[0];
              e.target.value = "";
              if (chosen) void loadFile(chosen);
            }}/>
            <button type="button" onClick={() => file.current?.click()}>{loading ? "Decoding…" : "Choose audio file"}</button>
          </div>
          <p>{source === "File" ? `${(clip.samples.length / RATE).toFixed(2)} s recording · Select up to 30 s.`
            : "Files up to 16 MB and 2 minutes."} Audio stays on this device.</p>
          {source === "File" && <div className="audio-routing">{trim}</div>}
          <div className="audio-source">
            <label>Circuit
              <select value={selection} onChange={e => select(Number(e.target.value))}>
                {circuits.map(({name, tune}, index) => <option value={index} key={index}>{tune && "Example · "}{name}</option>)}
              </select>
            </label>
            {item.tune && <button type="button" onClick={() => {
              close();
              openExample(item, item.tune === "turn" ? tuning.turn : tuning.position);
            }}>Open as new project</button>}
          </div>
          {item.tune === "turn" ? (
            <label className="audio-tune">RV1 · Tone filter
              <input type="range" min="0" max="100" value={Math.round(100 * tuning.turn)}
                onChange={e => setTuning({...tuning, turn: e.target.valueAsNumber / 100})}/>
              <span>{Math.round(tuning.turn * 100)}%</span>
            </label>
          ) : item.tune === "position" ? (
            <label className="audio-tune">SW1 · Diode clipper
              <select value={tuning.position} onChange={e => setTuning({...tuning, position: Number(e.target.value)})}>
                <option value={0}>Clipped</option><option value={1}>Bypass</option>
              </select>
            </label>
          ) : <p>Live simulation is paused. The preview uses a copy of your circuit and controls.</p>}
          {item.tune === "turn" && <p>Turn RV1 up to soften the high notes.</p>}
          {item.tune === "position" && <p>Try a 440 Hz sine. Switch to Bypass to hear it without the diode distortion.</p>}
          <button type="button" className="audio-advanced" aria-expanded={expanded}
            onClick={() => update({expanded: !expanded})}>
            <span><Icon name={expanded ? "chevron-down" : "chevron-right"}/>Advanced settings</span>
            <span>{input && out ? `${input.short} → ${out.short}` : "Check connections"}{level && ` · ${level} V peak`}</span>
          </button>
          {expanded && <div className="audio-settings">
            {item.review && <p>Check the suggested input and output connections before rendering.</p>}
            <div className="audio-routing">
              {fields.map(([key, text]) => <label key={key}>{text}
                <select value={route[key]} onChange={e => update({route: {...route, [key]: Number(e.target.value)}})}>
                  {item.pins.map(({net, label}) => <option key={net} value={net}>{label}</option>)}
                </select>
              </label>)}
            </div>
            <p>The 50 Ω source replaces the input tone. Output measures the voltage between the two output connections.</p>
            <div className="audio-parameters">
              <label>Input peak (V)<input type="number" step="any" min="0" max={10} value={level} onChange={e => update({level: e.target.value})}/></label>
              {source !== "File" && trim}
            </div>
            <label className="audio-check"><input type="checkbox" checked={listen}
              onChange={e => {e.stopPropagation(); setListen(e.target.checked);}}/>Play after rendering</label>
          </div>}
        </fieldset>
        <div className="audio-monitor-wrap" ref={monitor}>
          {valid && <Player ref={preparePlayer} original={original} output={output}/>}
          {result && <div className="audio-readings" role="status">
            <p>{result.peak.toPrecision(3)} V peak · {(1000 * result.dc).toPrecision(3)} mV DC removed · Rendered in {elapsed.toFixed(2)} s
              {normalize && result.peak >= 1e-6 && " · Normalized to 90%"}</p>
            {result.clipped > 0 && !normalize && <p className="audio-warning">{result.clipped} samples clip at ±1 V. Normalize to fit the WAV range.</p>}
            {result.warnings.length > 0 && <details open><summary>Simulation notes ({result.warnings.length})</summary>
              {result.warnings.map((warning, i) => <p key={i}>{warning}</p>)}
            </details>}
          </div>}
          {(error || problem) && <p role="alert">{error || problem}{!expanded && problem && " Check Advanced settings."}</p>}
        </div>
      </div>
      <div className="modal-footer">
        {busy ? <>
          <progress value={progress} max={1} aria-label="Rendering audio"/>
          <span role="status">{Math.floor(progress * 100)}%</span>
          <button type="button" onClick={() => {cancel.current(); setProgress(undefined);}}>Cancel</button>
        </> : <>
          <a href="../guide/audio-processing/" target="_blank" rel="noopener"><Icon name="datasheet"/>Guide</a>
          {output && <label className="audio-check"><input type="checkbox" checked={normalize}
            onChange={e => setNormalize(e.target.checked)}/>Normalize output</label>}
          {output ? <button type="button" className="btn-accent" onClick={() => saveWav(output)}><Icon name="download"/>Save WAV</button>
            : <button type="button" className="btn-accent" disabled={!!problem || loading} onClick={renderClip}>
              <Icon name={listen ? "play" : "wave"}/>{listen ? "Render & play" : "Render audio"}
            </button>}
        </>}
      </div>
    </Modal>
  );
}
