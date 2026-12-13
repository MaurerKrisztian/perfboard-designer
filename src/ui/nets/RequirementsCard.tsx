import {useMemo, useState} from "react";
import type {ProjectFile} from "../../project-file/project-file";
import type {Net} from "../../project-file/nets";
import {boardProgress} from "../../project-file/circuit";
import {partsToPlace, placedIds, RequiredPin, RequiredNetReport} from "../../project-file/requirements";
import {litRequiredPins, toggleRequiredPins} from "../../features/board-nets";
import {
  cancelRequiredNet, deleteRequiredNet, forgetRequiredPart, pickRequiredNet, removeRequirements, requireCurrentWiring,
  saveRequiredNet, setRequirementsChecking,
} from "../../features/required-nets";
import {ToolState} from "../../state/ToolState";
import {ViewState} from "../../state/ViewState";
import {toggleRatsnest} from "../../features/ratsnest-view";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {setSheet} from "../layout/layout-store";
import {useStore} from "../lib/store";
import {cx} from "../lib/class-names";
import {boardPinFor, NetsView, netsViewStore} from "./part-info";
import {PinList} from "./PinList";
import {ToPlaceList} from "./ToPlaceList";
import {importExtensions, importNetlistFromFile, importSources} from "../integrations/import-netlist";
import {AutorouteLocked, AutoroutePanel, routable} from "./AutoroutePanel";
import {routeRequiredNets} from "../../features/autoroute";
import {AutorouteState} from "../../state/AutorouteState";
import {SchematicState} from "../../state/SchematicState";
import {bringForward} from "../../features/schematic/workspace";
import "./requirements-card.css";

// Required connections: the nets the circuit should have (the project's requirements), an optional
// list at the top of the Nets panel. Folded away until wanted; a net is added by clicking its pins
// on the board (the required-net tool), the board's wiring is copied in as it is, or a schematic's
// netlist is imported (src/ui/integrations/), whose parts then wait in To place. Each net is ticked once the board joins
// its pins, and what doesn't match (wires joining nets that should be apart, parts gone from the
// board) is listed above them. Clicking a net or a problem lights its pins' board nets up. While the
// project has a schematic, these are its connections (src/features/schematic/): they're changed
// there, so the list here only checks the board against them.

const MAX_PROBLEMS = 50;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// The tool's state while a net's pins are being picked.
const picking = () => ToolState.active.kind === "required-net" ? ToolState.active : undefined;

interface RequirementsCardProps {
  project: ProjectFile;
  nets: Net[];
}

export function RequirementsCard({project, nets}: RequirementsCardProps) {
  const tool = useEditor(picking);
  const phone = usePhoneLayout();
  // Unset: folded while there's no list, open once there is one (or a first net is being picked).
  const [open, setOpen] = useState<boolean>();
  const requirements = project.requirements;
  const shownOpen = open ?? (!!requirements || !!tool);

  // On a phone the Nets sheet covers the board: put it away so the pins can be tapped.
  const startPicking = (netId?: string) => {
    pickRequiredNet(netId);
    if (phone) setSheet(undefined);
  };

  return (
    <details className="reqs" open={shownOpen} onToggle={e => {
      const now = e.currentTarget.open;
      if (now !== shownOpen) setOpen(now);
    }}>
      <summary>
        <span className="reqs-title">Required connections</span>
        {requirements ? <RequirementsStatus project={project} nets={nets}/> : <span className="reqs-tag">Optional</span>}
      </summary>
      <div className="reqs-body">
        {requirements
          ? <RequiredNets project={project} nets={nets} tool={tool} startPicking={startPicking}/>
          : <NoRequirements project={project} nets={nets} tool={tool} startPicking={startPicking}/>}
      </div>
    </details>
  );
}

function NoRequirements({project, nets, tool, startPicking}: {project: ProjectFile; nets: Net[]; tool?: Picking; startPicking: (netId?: string) => void}) {
  const wired = nets.some(net => net.pins.length > 1);
  return (
    <>
      <p className="reqs-intro">
        List the pins your circuit should join. Each net is ticked off once wired, or Autoroute wires it for you.
      </p>
      {!tool && <AutorouteLocked/>}
      {tool ? <PickingNet tool={tool} project={project}/> : (
        <div className="reqs-actions">
          <button className="btn-accent" onClick={() => startPicking()}><Icon name="plus"/>Add a net</button>
          <button disabled={!wired} title={wired ? "Require every net the board has now" : "Nothing on the board is wired yet"}
            onClick={requireCurrentWiring}>Use current wiring</button>
          <button title="Draw the circuit as a schematic: the board is then checked against it" onClick={() => bringForward("schematic")}>
            <Icon name="schematic"/>Draw a schematic
          </button>
          <button title={`Bring a ${importSources()} schematic's parts and connections in from its netlist (${importExtensions()})`}
            onClick={() => void importNetlistFromFile()}>Import from {importSources()}…</button>
        </div>
      )}
    </>
  );
}

type Picking = Exclude<ReturnType<typeof picking>, undefined>;

function useChecks(project: ProjectFile, nets: Net[]) {
  const progress = useMemo(() => boardProgress(project, nets), [project, nets]);
  const {result} = progress;
  // A missing connection is the net row without its tick, and a part not placed yet is in To place;
  // the rest are problems of their own.
  const problems = result.issues.filter(issue => issue.kind !== "missing-connection" && issue.kind !== "unplaced-component");
  const toPlace = useMemo(() => new Set(partsToPlace(project.requirements, placedIds(project)).map(part => part.id)), [project]);
  return {...progress, problems, toPlace};
}

function RequirementsStatus({project, nets}: RequirementsCardProps) {
  const {reports, result, problems, toPlace, wired} = useChecks(project, nets);
  if (result.status === "disabled") return <span className="reqs-status">Checking off</span>;
  if (problems.length) return <span className="reqs-status is-bad">{plural(problems.length, "problem")}</span>;
  if (toPlace.size) return <span className="reqs-status is-open">{toPlace.size} to place</span>;
  if (!reports.length) return <span className="reqs-status">No nets yet</span>;
  if (result.status === "incomplete") return <span className="reqs-status is-open">{result.unspecified.length} unspecified</span>;
  if (wired === reports.length) return <span className="reqs-status is-good"><Icon name="check"/>All {reports.length} wired</span>;
  return <span className="reqs-status is-open">{wired}/{reports.length} wired</span>;
}

interface RequiredNetsProps extends RequirementsCardProps {
  tool?: Picking;
  startPicking: (netId?: string) => void;
}

function RequiredNets({project, nets, tool, startPicking}: RequiredNetsProps) {
  const {reports, result, problems, toPlace, conflictingNets} = useChecks(project, nets);
  const lit = useEditor(litRequiredPins);
  const view = useStore(netsViewStore, state => state.view);
  const checking = project.requirements?.validate ?? false;
  const unlisted = result.unspecified.length;
  const routing = useEditor(() => !!AutorouteState.running);
  const fromSchematic = useEditor(() => !!SchematicState.current);
  return (
    <>
      {fromSchematic && (
        <div className="reqs-note reqs-from-schematic">
          <Icon name="schematic"/>
          <span>These are the schematic&apos;s connections: change them there.</span>
          <button className="reqs-link" onClick={() => bringForward("schematic")}>Open it</button>
        </div>
      )}
      <RatsnestSwitch/>
      <ToPlaceList project={project}/>
      {reports.length > 0 ? <AutoroutePanel reports={reports} busy={!!tool} conflict={!!problems.length}/> : !tool && <AutorouteLocked/>}
      {!checking && (
        <div className="reqs-note">
          Checking is off, so nets aren't ticked off and nothing is compared.
          <button className="reqs-link" onClick={() => setRequirementsChecking(true)}>Turn it on</button>
        </div>
      )}
      {problems.slice(0, MAX_PROBLEMS).map((issue, i) => (
        <div key={`${issue.kind}-${i}`} className="reqs-problem">
          <button className="reqs-problem-text" title="Show it on the board" onClick={() => toggleRequiredPins(issue.pins)}>
            {issue.message}
          </button>
          {issue.kind === "missing-component" && issue.pins[0] && !fromSchematic && (
            <button className="reqs-link" title="Stop requiring this part and its pins" onClick={() => forgetRequiredPart(issue.pins[0].componentId)}>
              Forget it
            </button>
          )}
        </div>
      ))}
      {problems.length > MAX_PROBLEMS && <p className="reqs-muted">{problems.length - MAX_PROBLEMS} more problems.</p>}
      {reports.length > 0 && (
        <ul className="reqs-nets">
          {reports.map((report, i) => tool?.netId === report.id
            ? <li key={report.id}><PickingNet tool={tool} project={project}/></li>
            : <RequiredNetRow key={report.id} report={report} index={i} conflict={conflictingNets.has(report.id)} checking={checking} lit={lit} busy={!!tool || routing}
              project={project} view={view} toPlace={toPlace} onEdit={fromSchematic ? undefined : () => startPicking(report.id)}/>)}
        </ul>
      )}
      {tool && !tool.netId && <PickingNet tool={tool} project={project}/>}
      {!tool && !fromSchematic && (
        <div className="reqs-actions">
          <button onClick={() => startPicking()}><Icon name="plus"/>Add a net</button>
          <button title={`Replace this list with a ${importSources()} schematic's, from its netlist (${importExtensions()})`}
            onClick={() => void importNetlistFromFile()}>Import from {importSources()}…</button>
          <button className="reqs-link reqs-remove" onClick={() => void removeRequirements()}>Remove list</button>
        </div>
      )}
      {checking && unlisted > 0 && reports.length > 0 && (
        <p className="reqs-muted">{plural(unlisted, "pin")} on the board {unlisted === 1 ? "isn't" : "aren't"} in any net here, so {unlisted === 1 ? "it isn't" : "they aren't"} checked.</p>
      )}
    </>
  );
}

// The ratsnest (L): a dashed line on the board for each connection these nets want and the board
// doesn't make yet. Here, beside the nets it draws.
function RatsnestSwitch() {
  const on = useEditor(() => ViewState.showRatsnest);
  return (
    <label className={cx("pdf-section reqs-ratsnest", on && "is-on")} title="Show or hide the ratsnest (L)">
      <input id="ratsnestSwitch" type="checkbox" checked={on} onChange={toggleRatsnest}/>
      <span className="pdf-section-text">
        <strong>Ratsnest</strong>
        <span>Dashed lines on the board for the connections not wired yet <kbd>L</kbd></span>
      </span>
    </label>
  );
}

const pinsKey = (pins: RequiredPin[]) => pins.map(pin => `${pin.componentId}:${pin.pin}`).sort().join(" ");

interface RequiredNetRowProps {
  report: RequiredNetReport;
  index: number;
  checking: boolean;
  conflict: boolean;
  lit?: string;
  // Another net's pins are being picked, or the autorouter is at work: no editing this one meanwhile.
  busy: boolean;
  project: ProjectFile;
  view: NetsView;
  // The parts still to place, by identity: a net waiting on one isn't missing a part.
  toPlace: ReadonlySet<string>;
  // Absent: it isn't edited here (a schematic's, edited in the schematic).
  onEdit?: () => void;
}

function RequiredNetRow({report, index, conflict, checking, lit, busy, project, view, toPlace, onEdit}: RequiredNetRowProps) {
  const pins = report.pins.map(item => item.pin);
  const isLit = lit === pinsKey(pins);
  const missing = report.pins.filter(item => !item.onBoard);
  const wired = report.wired && !conflict;
  const state = conflict ? "Conflict" : wired ? "Wired" : !missing.length ? "To wire"
    : missing.every(item => toPlace.has(item.pin.componentId)) ? "To place" : "Part missing";
  return (
    <li className={cx("reqs-net", checking && wired && "is-wired", isLit && "is-lit")}>
      <button className="reqs-net-main" title={isLit ? "Stop showing it on the board" : "Show it on the board"}
        aria-pressed={isLit} onClick={() => toggleRequiredPins(pins)}>
        <span className="reqs-net-head">
          {checking && (wired
            ? <Icon name="check" className="icon reqs-mark"/>
            : <span className="reqs-mark reqs-mark-open" aria-hidden="true"/>)}
          <span className="reqs-net-name">{report.name ?? `Net ${index + 1}`}</span>
          {checking && <span className="reqs-net-state">{state}</span>}
        </span>
        <PinList project={project} view={view} items={report.pins.map(item => ({
          key: `${item.pin.componentId}:${item.pin.pin}`, pin: boardPinFor(project, item.pin), name: item.name,
        }))}/>
      </button>
      <span className="reqs-net-actions">
        {routable(report) && (
          <button title="Route this net" aria-label="Route this net" disabled={busy} onClick={() => void routeRequiredNets([report.id])}>
            <Icon name="autoroute"/>
          </button>
        )}
        {onEdit && <button title="Change its pins" aria-label="Change its pins" disabled={busy} onClick={onEdit}><Icon name="pencil"/></button>}
        {onEdit && <button title="Delete this net" aria-label="Delete this net" disabled={busy} onClick={() => deleteRequiredNet(report.id)}><Icon name="trash"/></button>}
      </span>
    </li>
  );
}

// The net whose pins are being picked on the board, with Save and Cancel.
function PickingNet({tool, project}: {tool: Picking; project: ProjectFile}) {
  const count = tool.picked.length;
  const deletes = !!tool.netId && count < 2;
  return (
    <div className="reqs-picking">
      <div className="reqs-picking-head">
        <strong>{tool.netId ? "Editing net" : "New net"}</strong>
        <span>Click its pins on the board</span>
      </div>
      {count
        ? <PinList project={project} view="short" items={tool.picked.map(pin => ({
          key: `${pin.componentId}:${pin.pin}`, pin: boardPinFor(project, pin), name: pin.name,
        }))}/>
        : <span className="reqs-muted">No pins picked yet.</span>}
      <div className="reqs-actions">
        <button className="btn-accent" disabled={!tool.netId && count < 2} title={!tool.netId && count < 2 ? "Pick at least two pins" : "Save the net (Enter)"}
          onClick={saveRequiredNet}>{deletes ? "Delete net" : "Save net"}</button>
        <button title="Cancel (Esc)" onClick={cancelRequiredNet}>Cancel</button>
      </div>
    </div>
  );
}
