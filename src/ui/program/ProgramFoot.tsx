import type {ReactNode} from "react";
import type {Size} from "../../arduino";
import {programOf, type ProgrammedPart} from "../../features/programs";
import {Icon, type IconName} from "../components/Icon";
import {cx} from "../lib/class-names";
import {putProgram} from "./program-text";

// The line along the program editor's foot: how things stand, how full the chip is and how fast it runs.

export interface ProgramStatus {
  kind: "quiet" | "busy" | "good" | "changed" | "bad";
  says: ReactNode;
  // How much of what's awaited has come, 0 to 1.
  part?: number;
  // What a click on it does, in words and deed.
  act?: {label: string; run: () => void};
}

const SIGNS: Partial<Record<ProgramStatus["kind"], IconName>> = {bad: "error"};

export function ProgramFoot({mcu, mhz, status, size}: {mcu: ProgrammedPart; mhz: number; status: ProgramStatus; size?: Size}) {
  const {part, board} = mcu;
  const {kind, says, act} = status;
  const sign = SIGNS[kind];
  return (
    <footer className="program-foot">
      <p className={cx("program-status", `is-${kind}`)} role="status">
        {sign ? <Icon name={sign}/> : <i/>}
        <span>{says}</span>
        {act && <button type="button" className="link-btn" onClick={act.run}>{act.label}</button>}
      </p>
      {status.part !== undefined && <div className="program-coming" aria-hidden="true"><i style={{width: `${Math.round(status.part * 100)}%`}}/></div>}
      {size && <Meter name="Program" about="Its program memory (flash)" used={size.flash} room={size.flashRoom}/>}
      {size && <Meter name="Memory" about="Its working memory (RAM), by what’s there from the start" used={size.ram} room={size.ramRoom}/>}
      <span className="program-chip" title={`Its chip: ${board.chip}`}>
        {board.clocks.length > 1 ? (
          <select value={mhz} aria-label="How fast it runs" onChange={e => putProgram(part, {...programOf(part) ?? {code: ""}, clock: Number(e.target.value)})}>
            {[...new Set([...board.clocks, mhz])].sort((a, b) => a - b).map(clock => <option key={clock} value={clock}>{clock} MHz</option>)}
          </select>
        ) : `${mhz} MHz`}
      </span>
    </footer>
  );
}

const kilobytes = (bytes: number) => bytes < 1000 ? `${bytes} bytes` : `${(bytes / 1000).toFixed(1)} KB`;

/** How much of the chip's memory it takes. Little room left in the working one is a likely cause of trouble,
 *  as what's called as it runs takes more. */
function Meter({name, about, used, room}: {name: string; about: string; used: number; room: number}) {
  const share = used / room;
  const tight = name === "Memory" && share > 0.8;
  return (
    <span className={cx("program-meter", tight && "is-tight")} title={`${about}: ${kilobytes(used)} of ${kilobytes(room)}${tight ? ". Little is left for it to work with: it may misbehave." : ""}`}>
      {tight && <Icon name="warning"/>}
      <span>{name} <b>{Math.max(1, Math.round(share * 100))}%</b></span>
      <span className="program-meter-bar" aria-hidden="true"><i style={{width: `${Math.min(100, Math.max(3, share * 100))}%`}}/></span>
    </span>
  );
}
