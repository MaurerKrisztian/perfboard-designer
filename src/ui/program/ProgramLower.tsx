import {type KeyboardEvent, type PointerEvent, type ReactNode, useRef} from "react";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {useStore} from "../lib/store";
import {DEFAULT_LOWER, keepPanelSizes, programStore, type ProgramTab, setLowerHeight, showProgramTab} from "./program-store";

// What's under the code: the serial monitor, the plotter, the web page a board with WiFi serves, what's wrong with the sketch and its libraries,
// one at a time, as tall as it's dragged to or folded to its tabs. On a phone the tabs are at the top, with
// the code as the first of them (ProgramTabs).

const TABS: {tab: ProgramTab; label: string; short: string}[] = [
  {tab: "serial", label: "Serial monitor", short: "Serial"}, {tab: "plotter", label: "Plotter", short: "Plotter"},
  {tab: "web", label: "Web page", short: "Web page"},
  {tab: "problems", label: "Problems", short: "Problems"}, {tab: "libraries", label: "Libraries", short: "Libraries"},
];

export interface TabCounts {
  // Whether its board has WiFi, to serve a page over.
  wifi: boolean;
  errors: number;
  warnings: number;
}

const tabsFor = ({wifi}: TabCounts) => TABS.filter(({tab}) => tab !== "web" || wifi);

function Count({errors, warnings}: TabCounts) {
  if (!errors && !warnings) return null;
  return <span className={cx("count", errors ? "is-error" : "is-warning")} title={errors ? `${errors} ${errors === 1 ? "mistake" : "mistakes"}` : `${warnings} to look at`}>{errors || warnings}</span>;
}

/** On a phone: the code and what's under it elsewhere, one at a time. */
export function ProgramTabs(counts: TabCounts) {
  const tab = useStore(programStore, ({tab}) => tab);
  const shown = useStore(programStore, ({tabShown}) => tabShown);
  return (
    <div className="lower-tabs is-top" role="tablist" aria-label="Parts of the program editor">
      <button type="button" role="tab" aria-selected={!shown} onClick={() => programStore.set({tabShown: false})}>Code</button>
      {tabsFor(counts).map(({tab: name, short}) => (
        <button key={name} type="button" role="tab" aria-selected={shown && tab === name} onClick={() => showProgramTab(name)}>{short}{name === "problems" && <Count {...counts}/>}</button>
      ))}
    </div>
  );
}

// The least that's left of the code above it.
const CODE_LEFT = 140;
const LEAST = 80, STEP = 30;

export function ProgramLower({children, ...counts}: TabCounts & {children: ReactNode}) {
  const tab = useStore(programStore, ({tab}) => tab);
  const lower = useStore(programStore, ({lower}) => lower);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{y: number; height: number} | undefined>(undefined);
  const most = () => Math.max(LEAST, (box.current?.parentElement?.clientHeight ?? 600) - CODE_LEFT);
  // Dragged to next to nothing, it's folded.
  const fitting = (height: number) => height < LEAST / 2 ? 0 : Math.min(most(), Math.max(LEAST, height));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {y: e.clientY, height: lower};
  };
  const move = (e: PointerEvent) => {
    if (drag.current) setLowerHeight(fitting(drag.current.height + drag.current.y - e.clientY));
  };
  const up = () => {
    if (drag.current) keepPanelSizes();
    drag.current = undefined;
  };
  const key = (e: KeyboardEvent) => {
    const steps = {ArrowUp: 1, ArrowDown: -1}[e.key];
    if (!steps) return;
    e.preventDefault();
    setLowerHeight(fitting(lower + steps * STEP));
    keepPanelSizes();
  };
  const fold = () => {
    setLowerHeight(lower ? 0 : DEFAULT_LOWER);
    keepPanelSizes();
  };

  return (
    <div className={cx("program-lower", !lower && "is-folded")} ref={box}>
      <div className="lower-edge" role="separator" aria-orientation="horizontal" aria-label="Height of what's under the code" aria-valuenow={lower} tabIndex={0}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onDoubleClick={fold}/>
      <div className="lower-tabs" role="tablist" aria-label="Under the code">
        {tabsFor(counts).map(({tab: name, label}) => (
          <button key={name} type="button" role="tab" aria-selected={!!lower && tab === name} onClick={() => showProgramTab(name)}>{label}{name === "problems" && <Count {...counts}/>}</button>
        ))}
        <button type="button" className="lower-fold" title={lower ? "Fold it away" : "Unfold it"} aria-label={lower ? "Fold it away" : "Unfold it"} onClick={fold}><Icon name={lower ? "chevron-down" : "chevron-up"}/></button>
      </div>
      {lower > 0 && <div className="lower-body" role="tabpanel" style={{height: lower}}>{children}</div>}
    </div>
  );
}
