import {useState} from "react";
import type {NetRouteReport} from "../../project-file/autoroute/autoroute";
import type {RequiredNetReport} from "../../project-file/requirements";
import {
  canUndoAutoroute, dismissAutorouteResult, routeAgain, routeRequiredNets, setAutorouteFromScratch, shownAutorouteOutcome,
  stopAutoroute, undoAutoroute,
} from "../../features/autoroute";
import {toggleRequiredPins} from "../../features/board-nets";
import {AutorouteOutcome, AutorouteState} from "../../state/AutorouteState";
import {AutoplaceState} from "../../state/AutoplaceState";
import {BoardState} from "../../state/BoardState";
import {RequirementsState} from "../../state/RequirementsState";
import {Icon} from "../components/Icon";
import {SegmentedControl} from "../components/SegmentedControl";
import {openDialog} from "../dialogs/dialog-store";
import {useEditor} from "../hooks/use-editor";

// The autorouter in Required connections: Autoroute wires the required nets in one click, either
// those the board doesn't wire yet (Missing) or all of them from scratch, every wire taken off
// first (All), with the settings beside it (AutorouteDialog.tsx). While it works, how far it's got
// and Stop; then what it took off and added, the nets it couldn't wire and why, and Undo.

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// A net it can wire: with at least two of its pins on the board.
const wireable = (report: RequiredNetReport) => report.pins.filter(pin => pin.onBoard).length > 1;

// A net it can try: two or more of its pins on the board that the board doesn't join yet. A net
// whose parts aren't all placed has nothing to try once the pins that are placed are joined.
export const routable = (report: RequiredNetReport) => report.islands > 1;

// A net not wired that it can do nothing more for until more of its parts are on the board.
const waitsForParts = (report: RequiredNetReport) => !report.wired && !routable(report);

type Scope = "missing" | "all";

const SCOPES: {value: Scope; label: string}[] = [
  {value: "missing", label: "Missing"},
  {value: "all", label: "All"},
];

export function AutoroutePanel({reports, busy, conflict}: {reports: RequiredNetReport[]; busy: boolean; conflict: boolean}) {
  const running = useEditor(() => AutorouteState.running);
  // The auto-placer at work: the board's parts aren't all there yet.
  const placing = useEditor(() => !!AutoplaceState.running);
  const last = useEditor(shownAutorouteOutcome);
  const fromScratch = useEditor(() => AutorouteState.fromScratch);
  const stripboard = useEditor(() => BoardState.isStripboard);
  const breadboard = useEditor(() => BoardState.isBreadboard);
  const cuts = useEditor(() => AutorouteState.settings.cuts);
  const left = reports.filter(routable).length;
  const all = reports.filter(wireable).length;
  const waiting = reports.filter(waitsForParts).length;

  if (running) {
    const percent = Math.round(running.progress * 100);
    return (
      <div className="reqs-route is-running" role="status">
        <div className="reqs-route-head">
          <span className="reqs-route-text">
            {running.fromScratch ? "Routing every net from scratch…" : running.nets ? "Routing the net…" : "Routing every net…"}
          </span>
          <button className="reqs-link" onClick={stopAutoroute}>Stop</button>
        </div>
        <div className="reqs-route-bar" aria-hidden="true"><span style={{width: `${Math.max(4, percent)}%`}}/></div>
      </div>
    );
  }
  const can = fromScratch ? all > 0 : left > 0;
  const wiring = breadboard ? "jumper" : stripboard ? cuts ? "link and cut" : "link" : "wire";
  return (
    <div className="reqs-route">
      <div className="reqs-route-head">
        <button className="btn-accent" disabled={busy || placing || !can}
          title={fromScratch
            ? `Take every ${wiring} off the board and wire every required net again`
            : left ? "Wire every required net the board doesn't wire yet"
              : waiting ? "The nets left need their parts on the board first" : conflict ? "Check conflicting connections" : "Every net is wired"}
          onClick={() => void routeRequiredNets(undefined, fromScratch)}>
          <Icon name="autoroute"/>Autoroute
        </button>
        <div className="reqs-route-scope" title="Wire only the missing connections, or take every wire off and wire them all again">
          <SegmentedControl id="autorouteScope" options={SCOPES} value={fromScratch ? "all" : "missing"}
            onChange={scope => setAutorouteFromScratch(scope === "all")}/>
        </div>
        <button className="reqs-route-settings" title="Autoroute settings" aria-label="Autoroute settings"
          onClick={() => openDialog({kind: "autoroute"})}>
          <Icon name="settings"/>
        </button>
      </div>
      <span className="reqs-route-text">
        {fromScratch
          ? all ? `Every ${wiring} comes off, then all ${plural(all, "net")} are wired again` : "No net has two pins on the board"
          : left ? `${plural(left, "net")} to wire`
            : waiting ? `${plural(waiting, "net")} to wire once ${waiting === 1 ? "its" : "their"} parts are placed`
              : conflict ? "Check conflicting connections" : "Every net is wired"}
      </span>
      {last && <AutorouteResult last={last}/>}
    </div>
  );
}

// Autoroute before there's a net to wire: greyed out, saying what it needs on hover or click.
export function AutorouteLocked() {
  const [told, setTold] = useState(false);
  const why = "Autoroute wires the nets listed here: add a net or use the current wiring first.";
  return (
    <div className="reqs-route">
      <div className="reqs-route-head">
        <button className="reqs-route-locked" aria-disabled="true" title={why} aria-expanded={told}
          onClick={() => setTold(on => !on)}>
          <Icon name="autoroute"/>Autoroute
        </button>
      </div>
      {told && <span className="reqs-route-text" role="status">{why}</span>}
    </div>
  );
}

const REASONS: Record<string, string> = {
  "shorted": "the board already joins it to another net",
  "strip": "its strips join it to another net where they can't be cut apart",
  "pins": "fewer than two of its pins are on the board",
  "cut": "one of its pins is in a cut hole",
  "no-room": "no way through with these settings",
  "checks": "its wires would fail the board's checks",
};

function AutorouteResult({last}: {last: AutorouteOutcome}) {
  const undoable = useEditor(canUndoAutoroute);
  const stripboard = useEditor(() => BoardState.isStripboard);
  const breadboard = useEditor(() => BoardState.isBreadboard);
  if (last.stale) {
    return (
      <div className="reqs-route-result">
        <p>The board changed while it was routing, so nothing was added.</p>
        <div className="reqs-actions">
          <button onClick={() => void routeAgain()}>Try again</button>
          <button className="reqs-link" onClick={dismissAutorouteResult}>OK</button>
        </div>
      </div>
    );
  }
  const {stats, reports} = last;
  // The nets it was asked to wire, and those it couldn't.
  const tried = reports.filter(report => report.status !== "skipped" || report.reason !== "pins");
  const done = tried.filter(report => report.status === "routed" || report.status === "already").length;
  const failed = tried.filter(report => report.status !== "routed" && report.status !== "already");
  const added = [
    stats.solderPaths && plural(stats.solderPaths, "solder path"),
    stats.jumpers && plural(stats.jumpers, stripboard ? "link" : "jumper"),
    stats.leads && plural(stats.leads, "lead"),
    stats.cuts && plural(stats.cuts, "cut"),
  ].filter((item): item is string => !!item);
  const shown = tried.length === 1 ? `the net is ${done ? "wired" : "not wired"}` : `${done} of ${tried.length} nets wired`;
  const removed = [
    last.removed?.wires && plural(last.removed.wires, stripboard ? "link" : "wire"),
    last.removed?.cuts && plural(last.removed.cuts, "cut"),
  ].filter((item): item is string => !!item);
  return (
    <div className={failed.length ? "reqs-route-result has-failed" : "reqs-route-result"}>
      <p>
        {removed.length > 0 && `Took off ${list(removed)}. `}
        {added.length ? `Added ${list(added)}: ${shown}.` : done === tried.length ? "Nothing to add: every net is wired." : "Nothing added."}
        {stats.crossings > 0 && ` ${plural(stats.crossings, "crossing")}.`}
      </p>
      {last.over.length > 0 && (
        <p className="reqs-muted">
          {`${plural(stats.hidden, "jumper")} ${stats.hidden === 1 ? "goes" : "go"} in under ${list(last.over)}: plug ${stats.hidden === 1 ? "it" : "them"} in first.`}
          {last.couldGoAcross.length > 0 && ` Across two breadboards, ${list(last.couldGoAcross)} would leave free holes by every pin.`}
        </p>
      )}
      {failed.map(report => <FailedNet key={report.id} report={report}/>)}
      {failed.some(report => report.reason === "no-room") && (
        <p className="reqs-muted">{breadboard
          ? "Try diagonal wires or jumpers under parts, or spread the parts over another breadboard."
          : "Try other settings (both wire kinds, diagonal wires, jumpers under parts or on the solder side), or give the parts more room."}</p>
      )}
      <div className="reqs-actions">
        {undoable && <button onClick={undoAutoroute}><Icon name="undo"/>Undo</button>}
        {failed.length > 0 && <button onClick={() => openDialog({kind: "autoroute"})}>Settings</button>}
        <button className="reqs-link" onClick={dismissAutorouteResult}>OK</button>
      </div>
    </div>
  );
}

function FailedNet({report}: {report: NetRouteReport}) {
  const name = report.name ?? netLabel(report.id);
  const why = report.reason ? REASONS[report.reason] : "no way through with these settings";
  const text = report.status === "partial" ? `${plural(report.missing, "connection")} still missing (${why})` : why;
  const pins = RequirementsState.current?.nets.find(net => net.id === report.id)?.pins ?? [];
  return (
    <button className="reqs-route-failed" title="Show its pins on the board" onClick={() => toggleRequiredPins(pins)}>
      <strong>{name}</strong>: {text}.
    </button>
  );
}

// A net without a name, as the list numbers it.
function netLabel(id: string): string {
  const index = RequirementsState.current?.nets.findIndex(net => net.id === id) ?? -1;
  return index >= 0 ? `Net ${index + 1}` : "A net";
}

function list(items: string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
