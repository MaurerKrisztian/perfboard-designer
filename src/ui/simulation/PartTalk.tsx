import {type FormEvent, useLayoutEffect, useRef, useState} from "react";
import {serialLog} from "../../features/simulation/simulation-programs";
import {sayTo} from "../../features/simulation/simulation-sides";
import type {SimTalk} from "../../simulation";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {useSimulation} from "./use-simulation";

// Whoever is at a part's other end, as a phone shows a chat: what came from the circuit, what was written
// back, and a line to write more.

// The last of it, in lines.
const SHOWN = 60;

export function PartTalk({part, talks: {who, hint}}: {part: string; talks: SimTalk}) {
  const log = useSimulation(() => serialLog(part));
  // Another with every line, so that this shows them.
  const version = useSimulation(() => log?.version);
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [version]);
  const lines = log?.lines ?? [];
  const from = Math.max(0, lines.length - SHOWN);
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text) return;
    sayTo(part, text);
    setText("");
  };
  return (
    <div className="sim-talk">
      <div className="sim-talk-lines" ref={box} role="log" aria-label={`${who}: what was said`} tabIndex={0}>
        {lines.length ? lines.slice(from).map(({text: said, mine}, i) => <p key={(log?.gone ?? 0) + from + i} className={cx(mine && "is-mine")}>{said || "\u00a0"}</p>)
          : <span className="sim-talk-none">{who}: nothing has come yet</span>}
      </div>
      <form onSubmit={send}>
        <input type="text" value={text} placeholder={hint} aria-label={hint} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={e => setText(e.target.value)}/>
        <button type="submit" className="sim-tool" title="Send it" aria-label="Send it" disabled={!text}><Icon name="chevron-right"/></button>
      </form>
    </div>
  );
}
