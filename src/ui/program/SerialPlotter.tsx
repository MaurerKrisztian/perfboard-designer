import {type PointerEvent, useEffect, useRef, useState} from "react";
import type {ProgrammedPart} from "../../features/programs";
import {serialLog} from "../../features/simulation/simulation-programs";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {readStored, writeStored} from "../lib/local-storage";
import {saveText} from "../lib/save-text";
import {useSimulation} from "../simulation/use-simulation";
import {drawPlot, PlotData, type PlotLook, type PlotView, timeAt, valueSaid, viewOf, xOf} from "./plot";

// The numbers a program prints, drawn as they come: a curve for each name in "light:512,heat:21.5", or for
// each number in a line without names. Every value is in the serial monitor too, as it was printed.

const SPANS = [2, 5, 10, 30, 60];
const SPAN = "plotter_seconds";

function lookOf(canvas: HTMLElement): PlotLook {
  const style = getComputedStyle(canvas);
  const color = (name: string) => style.getPropertyValue(name).trim();
  return {grid: color("--line"), zero: color("--line-strong"), text: color("--silk-faint"), back: color("--ink-0"), font: `11px ${style.fontFamily}`};
}

export function SerialPlotter({mcu: {part, ref}, runs}: {mcu: ProgrammedPart; runs: boolean}) {
  const log = useSimulation(() => serialLog(part));
  useSimulation(() => log?.version);
  const [data] = useState(() => new PlotData());
  const [seconds, setSeconds] = useState(() => readStored(SPAN, 10, raw => SPANS.find(span => span === Number(raw)) ?? 10));
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [held, setHeld] = useState<number>();
  const [size, setSize] = useState({width: 0, height: 0});
  // Where the pointer is on it, in px.
  const [pointer, setPointer] = useState<number>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const before = useRef<PlotView | undefined>(undefined);

  data.read(log);
  const view = viewOf(data, hidden, seconds, held, before.current);
  const some = view !== undefined && data.curves.length > 0;
  const at = some && pointer !== undefined && size.width ? data.nearest(Math.min(view.to, Math.max(view.from, timeAt(view, size.width, pointer)))) : undefined;

  useEffect(() => {
    before.current = view;
    const {current} = canvas;
    const ctx = current?.getContext("2d");
    if (!current || !ctx || !view || !size.width) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    current.width = Math.round(size.width * ratio);
    current.height = Math.round(size.height * ratio);
    ctx.scale(ratio, ratio);
    drawPlot(ctx, size.width, size.height, data, hidden, view, lookOf(current), at);
  });

  useEffect(() => {
    const {current} = canvas;
    if (!current || !some) return;
    const observer = new ResizeObserver(() => setSize({width: current.clientWidth, height: current.clientHeight}));
    observer.observe(current);
    return () => observer.disconnect();
  }, [some]);

  if (!some) {
    return (
      <p className="program-hint">
        {runs ? "Draws the numbers the program prints. It hasn’t printed any yet: " : "Draws the numbers the program prints while it runs: "}
        <code>Serial.println(value);</code> is one curve. More have names, on one line: <code>light:512,heat:21.5</code>. The Waves example shows how.
      </p>
    );
  }
  const now = at ?? data.nearest(view.to) ?? 0;
  const toggle = (name: string) => setHidden(all => new Set(all.has(name) ? [...all].filter(other => other !== name) : [...all, name]));
  const move = (e: PointerEvent<HTMLCanvasElement>) => setPointer(e.clientX - e.currentTarget.getBoundingClientRect().left);
  return (
    <div className="plotter">
      <div className="serial-tools">
        <ul className="plot-legend" aria-label="Curves">
          {data.curves.map(curve => {
            const value = data.valueAt(curve, now);
            return (
              <li key={curve.name}>
                <button type="button" className={cx("plot-name", hidden.has(curve.name) && "is-hidden")} aria-pressed={!hidden.has(curve.name)} title={hidden.has(curve.name) ? `Show ${curve.name}` : `Hide ${curve.name}`} onClick={() => toggle(curve.name)}>
                  <i style={{background: curve.color}}/>{curve.name}<b>{value === undefined ? "–" : valueSaid(value)}</b>
                </button>
              </li>
            );
          })}
          {data.others.size > 0 && <li className="plot-more" title={[...data.others].join(", ")}>and {data.others.size} more, not drawn</li>}
        </ul>
        <button type="button" className="program-tool" aria-pressed={held !== undefined} title={held === undefined ? "Hold the picture still" : "Go on with what's printed now"}
          onClick={() => setHeld(held === undefined ? view.to : undefined)}><Icon name={held === undefined ? "pause" : "play"}/>{held === undefined ? "Hold" : "Held"}</button>
        <select value={seconds} aria-label="How much of the time it shows" onChange={e => {
          setSeconds(Number(e.target.value));
          writeStored(SPAN, e.target.value);
        }}>
          {SPANS.map(span => <option key={span} value={span}>{span} s</option>)}
        </select>
        <button type="button" className="program-tool" title="Save the numbers as a table (CSV)" aria-label="Save as CSV" onClick={() => saveText(data.asCsv(), `${ref}-serial.csv`, "text/csv")}><Icon name="download"/></button>
      </div>
      <div className="plot-stage">
        <canvas ref={canvas} role="img" aria-label={`${data.curves.map(({name}) => name).join(", ")} over the last ${seconds} seconds`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setPointer(undefined)}/>
        {at !== undefined && (
          <PlotTip data={data} at={at} hidden={hidden} x={xOf(view, size.width, data.times[at])} width={size.width}/>
        )}
      </div>
    </div>
  );
}

function PlotTip({data, at, hidden, x, width}: {data: PlotData; at: number; hidden: ReadonlySet<string>; x: number; width: number}) {
  const shown = data.curves.filter(({name}) => !hidden.has(name));
  return (
    <div className="plot-tip" style={x > width / 2 ? {right: width - x + 12} : {left: x + 12}}>
      <time>{data.times[at].toFixed(3)} s</time>
      {shown.map(curve => {
        const value = data.valueAt(curve, at);
        return value === undefined ? null : <div key={curve.name}><i style={{background: curve.color}}/><b>{valueSaid(value)}</b><span>{curve.name}</span></div>;
      })}
    </div>
  );
}
