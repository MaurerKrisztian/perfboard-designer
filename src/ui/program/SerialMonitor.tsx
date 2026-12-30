import {type FormEvent, type KeyboardEvent, useLayoutEffect, useRef, useState} from "react";
import type {ProgrammedPart} from "../../features/programs";
import {isEsp32} from "../../parts/microcontrollers";
import {serialLog, typeSerial} from "../../features/simulation/simulation-programs";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {copyText} from "../lib/copy-text";
import {readStored, writeStored} from "../lib/local-storage";
import {useSimulation} from "../simulation/use-simulation";

// What the program prints, and what's typed to it. Only the lines in sight are on the page: there may be
// thousands. It follows the last of them until it's scrolled up.

// How tall a line is, in px (program.css, ".serial-line").
const LINE = 20;
// Lines on the page above and below the ones in sight.
const SPARE = 8;

// What goes after a line typed, as Arduino's own monitor offers.
const ENDS = {newline: "\n", none: "", return: "\r", both: "\r\n"} as const;
type LineEnd = keyof typeof ENDS;
const LINE_END = "serial_line_end", TIMES = "serial_times";

const clock = (time: number) => {
  const minutes = Math.floor(time / 60);
  return `${minutes}:${(time - minutes * 60).toFixed(3).padStart(6, "0")}`;
};

interface SerialMonitorProps {
  mcu: ProgrammedPart;
  // Whether the program's in the running circuit.
  runs: boolean;
  // Whether the sketch prints anything at all.
  prints: boolean;
}

export function SerialMonitor({mcu: {part, ref, board}, runs, prints}: SerialMonitorProps) {
  const log = useSimulation(() => serialLog(part));
  // Another with every line, so that this shows them.
  useSimulation(() => log?.version);
  const [times, setTimes] = useState(() => readStored(TIMES, false));
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const follows = useRef(true);
  const gone = useRef(0);
  const [seen, setSeen] = useState({top: 0, height: 400});

  const lines = log?.lines ?? [];
  useLayoutEffect(() => {
    const {current} = box;
    if (!current) return;
    if (follows.current) current.scrollTop = current.scrollHeight;
    // The first of them went: what's being read stays where it is.
    else if (log && log.gone > gone.current) current.scrollTop -= (log.gone - gone.current) * LINE;
    gone.current = log?.gone ?? 0;
  });

  const scrolled = () => {
    const {current} = box;
    if (!current) return;
    const {scrollTop, clientHeight, scrollHeight} = current;
    follows.current = scrollTop + clientHeight >= scrollHeight - LINE;
    if (Math.abs(scrollTop - seen.top) >= LINE || clientHeight !== seen.height) setSeen({top: scrollTop, height: clientHeight});
  };

  const last = Math.max(0, lines.length - Math.ceil(seen.height / LINE) - SPARE);
  const from = follows.current ? last : Math.min(last, Math.max(0, Math.floor(seen.top / LINE) - SPARE));
  const shown = lines.slice(from, from + Math.ceil(seen.height / LINE) + 2 * SPARE);

  const copy = async () => {
    if (!await copyText(lines.map(({time, text}) => times ? `${clock(time)}  ${text}` : text).join("\n"))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="serial">
      {lines.length > 0 && <div className="serial-tools">
        <button type="button" className="program-tool" aria-pressed={times} title="Say when each line was printed" onClick={() => {
          setTimes(!times);
          writeStored(TIMES, !times);
        }}>Times</button>
        <button type="button" className="program-tool" title="Copy everything printed" onClick={() => void copy()}><Icon name={copied ? "check" : "duplicate"}/>{copied ? "Copied" : "Copy"}</button>
        <button type="button" className="program-tool" title="Clear what's been printed" onClick={() => {
          log?.clear();
          follows.current = true;
          setSeen({...seen});
        }}><Icon name="trash"/>Clear</button>
      </div>}
      <div className="serial-lines" ref={box} onScroll={scrolled} tabIndex={0} role="log" aria-label={`What ${ref} prints`}>
        {lines.length ? (
          <div style={{height: lines.length * LINE}}>
            <div style={{transform: `translateY(${from * LINE}px)`}}>
              {shown.map(({time, text}, i) => (
                <div key={(log?.gone ?? 0) + from + i} className="serial-line">{times && <time>{clock(time)}</time>}{text || " "}</div>
              ))}
            </div>
          </div>
        ) : (
          <p className="program-hint">
            {!runs ? <>What the program prints shows here while it runs.</>
              : prints ? <>Nothing printed yet.</>
                : <>To see what’s going on inside, have the sketch print it: <code>Serial.begin({isEsp32(board) ? 115200 : 9600});</code> in <code>setup()</code>, then <code>Serial.println(value);</code> where you want to know.</>}
          </p>
        )}
      </div>
      <SerialInput part={part} runs={runs} onSent={() => { follows.current = true; }}/>
    </div>
  );
}

function SerialInput({part, runs, onSent}: {part: string; runs: boolean; onSent: () => void}) {
  const [text, setText] = useState("");
  const [end, setEnd] = useState<LineEnd>(() => readStored(LINE_END, "newline", raw => raw in ENDS ? raw as LineEnd : "newline"));
  // What was sent before, for the arrow keys.
  const sent = useRef<{all: string[]; at: number}>({all: [], at: 0});
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!runs) return;
    typeSerial(part, text + ENDS[end]);
    if (text) sent.current.all = [...sent.current.all.filter(item => item !== text), text].slice(-50);
    sent.current.at = sent.current.all.length;
    setText("");
    onSent();
  };
  const recall = (e: KeyboardEvent) => {
    const step = {ArrowUp: -1, ArrowDown: 1}[e.key];
    const {all, at} = sent.current;
    if (!step || !all.length) return;
    e.preventDefault();
    sent.current.at = Math.min(all.length, Math.max(0, at + step));
    setText(all[sent.current.at] ?? "");
  };
  return (
    <form className="serial-input" onSubmit={send}>
      <input type="text" value={text} disabled={!runs} placeholder={runs ? "Type to it, then press Enter" : "Once it runs, type to it here"} aria-label="Text to send to the program"
        autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={e => setText(e.target.value)} onKeyDown={recall}/>
      <select value={end} title="What goes after each line sent" aria-label="What goes after each line sent" onChange={e => {
        setEnd(e.target.value as LineEnd);
        writeStored(LINE_END, e.target.value);
      }}>
        <option value="newline">New line</option>
        <option value="none">No line end</option>
        <option value="return">Carriage return</option>
        <option value="both">Both</option>
      </select>
      <button type="submit" className={cx(runs && text && "btn-primary")} disabled={!runs}>Send</button>
    </form>
  );
}
