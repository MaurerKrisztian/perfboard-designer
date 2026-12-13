import {useMemo, useState} from "react";
import {SchematicState} from "../../state/SchematicState";
import {PartState} from "../../state/PartState";
import type {SavedSchematic, SchematicPoint} from "../../project-file/schematic/schematic-file";
import type {SchematicNet} from "../../project-file/schematic/schematic-nets";
import {schematicChecks, SchematicProblem} from "../../project-file/schematic/schematic-checks";
import {symbolBounds, symbolPins} from "../../project-file/schematic/schematic-symbols";
import {boardProgress} from "../../project-file/circuit";
import {SchematicInspector} from "./SchematicInspector";
import {setSheet} from "../layout/layout-store";
import {centreSchematicOn} from "../../features/schematic/schematic-view";
import {setSchematicTool, toggleNoConnect, wireClick} from "../../features/schematic/schematic-tools";
import {boardNets, highlightRequiredPins} from "../../features/board-nets";
import {
  connectionsOf, drawFromBoard, netKey, netMarks, redrawFromRequirements, removeSchematic, useSchematicConnections,
} from "../../features/schematic/schematic-document";
import {
  addBoardPartsToSchematic, addBoardPartToSchematic, boardOnlyParts, deleteBoardOnlyPart, deleteSchematicItems, editSymbol, renameLabel, toggleSchematicHighlight,
} from "../../features/schematic/schematic-actions";
import {downloadSchematicPng, downloadSchematicSvg} from "../../features/schematic/schematic-export";
import {bringForward} from "../../features/schematic/workspace";
import {activeLayoutName, switchLayout} from "../../features/layouts";
import {otherLayout, otherLayoutName, otherLayoutProgress} from "../../features/breadboard";
import type {Part} from "../../interfaces/placed-part.interface";
import {Icon} from "../components/Icon";
import {shallowEqual, useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {ToPlaceList} from "../nets/ToPlaceList";
import {importExtensions, importNetlistFromFile, importSources} from "../integrations/import-netlist";

// The right panel while the schematic is in front (the board's is NetsPanel.tsx): the schematic's
// likely mistakes, how far the board has got with it (its parts to place, its nets wired), the
// board's parts it doesn't have, its nets, and what's done to it as a whole. A problem or a net
// clicked lights up on the schematic.

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function SchematicPanel() {
  const schematic = useEditor(() => SchematicState.current);
  const outOfStep = useEditor(() => SchematicState.outOfStep);
  const lit = useEditor(() => SchematicState.highlight?.key);
  if (!schematic) return <NoSchematic/>;
  return (
    <div className="nets-panel schematic-panel">
      <div className="section-title nets-title">
        <span>Schematic</span>
        <span className="schematic-counts">{plural(schematic.symbols.length, "part")}</span>
      </div>
      <div id="schematicPanelBody" className="schematic-panel-body">
        {outOfStep && <OutOfStep/>}
        <SchematicInspector/>
        <Checks schematic={schematic} lit={lit}/>
        <BoardProgress/>
        <BoardOnly/>
        <Nets schematic={schematic} lit={lit}/>
        <Actions/>
      </div>
    </div>
  );
}

function NoSchematic() {
  return (
    <div className="nets-panel schematic-panel">
      <div className="section-title nets-title"><span>Schematic</span></div>
      <div className="schematic-panel-body">
        <p className="nets-empty">
          No schematic yet. Draw one to plan the circuit first: the board then follows it, its parts waiting to be placed and its
          connections checked as you wire.
        </p>
      </div>
    </div>
  );
}

// The requirements were changed elsewhere (a file from another editor or program): bring the two
// in step, one way or the other.
function OutOfStep() {
  return (
    <div className="schematic-notice" role="status">
      <strong>The required connections don&apos;t match the schematic</strong>
      <span>The board is still using the saved connections. Choose which version to use.</span>
      <div className="schematic-notice-actions">
        <button className="btn-accent" onClick={useSchematicConnections}>Use the schematic&apos;s</button>
        <button onClick={() => void redrawFromRequirements()}>Draw again from them</button>
      </div>
    </div>
  );
}

// Where a problem is, to show it: its first point, else its first symbol's middle.
function problemCentre(schematic: SavedSchematic, problem: SchematicProblem): SchematicPoint | undefined {
  if (problem.points[0]) return problem.points[0];
  const symbol = schematic.symbols.find(item => item.id === problem.symbols[0]);
  if (!symbol) return undefined;
  const box = symbolBounds(symbol);
  return [box.x + box.w / 2, box.y + box.h / 2];
}

const problemKey = (problem: SchematicProblem, i: number) => `problem:${problem.kind}:${i}:${problem.message}`;

function Checks({schematic, lit}: {schematic: SavedSchematic; lit?: string}) {
  const boardParts = useEditor(() => PartState.parts.map(part => `${part.instanceId}\n${part.ref}`), shallowEqual);
  const problems = useMemo(() => schematicChecks(
    schematic, boardParts.map(line => ({id: line.split("\n")[0], ref: line.split("\n")[1]})), connectionsOf(schematic),
  ), [schematic, boardParts]);
  const unfinished = problems.filter(problem => problem.kind === "unconnected-pins" || problem.kind === "dangling-wires");
  const errors = problems.filter(problem => problem.level === "error");
  const warnings = problems.filter(problem => problem.level === "warning" && !unfinished.includes(problem));
  const notes = problems.filter(problem => problem.level === "note");
  if (!schematic.symbols.length && !problems.length) return null;
  if (!problems.length) {
    return <p className="schematic-all-good"><Icon name="check"/>No problems found in the schematic</p>;
  }
  const rows = (list: SchematicProblem[]) => list.map(problem => {
    const i = problems.indexOf(problem);
    const key = problemKey(problem, i);
    const isLit = lit === key;
    return (
      <li key={key} className={cx("polarity-item", `is-${problem.level}`, isLit && "selected")}>
        <button type="button" className="polarity-show" aria-pressed={isLit}
          title={isLit ? "Click to stop showing it on the schematic" : "Click to show it on the schematic"}
          onClick={() => {
            setSheet(undefined);
            toggleSchematicHighlight(key, {
              wires: problem.wires, labels: problem.labels, points: problem.points, symbols: problem.symbols,
            }, problemCentre(schematic, problem));
          }}>
          <Icon name={problem.kind === "shorted-rails" ? "bolt" : problem.kind === "dangling-wires" ? "wire" : "schematic"} className="icon problem-icon"/>
          <span className="polarity-text"><span className="polarity-detail">{problem.message}</span></span>
        </button>
        <ProblemAction problem={problem} schematic={schematic}/>
      </li>
    );
  });
  return (
    <>
      <ProblemGroup label="error" items={errors} render={rows} critical/>
      <ProblemGroup label="warning" items={warnings} render={rows}/>
      <ProblemGroup label="unfinished" items={unfinished} render={rows} quiet/>
      <ProblemGroup label="note" items={notes} render={rows} quiet/>
    </>
  );
}

function ProblemAction({problem, schematic}: {problem: SchematicProblem; schematic: SavedSchematic}) {
  const fix = (label: string, title: string, run: () => void) =>
    <button className="polarity-fix" title={title} onClick={() => {setSheet(undefined); run();}}>{label}</button>;
  const symbol = schematic.symbols.find(s => s.id === problem.symbols[0]);
  const start = (at: SchematicPoint) => {
    centreSchematicOn(at);
    SchematicState.highlight = undefined;
    setSchematicTool({kind: "wire", points: [], clicks: []});
    wireClick(at, false);
  };
  if (problem.kind === "unconnected-pins" && symbol) {
    const pins = connectionsOf(schematic).unconnected.filter(p => p.symbolId === symbol.id);
    const open = pins[0];
    const pin = symbolPins(symbol).find(p => p.pin === open?.pin);
    if (!pin) return null;
    return <div className="schematic-fixes">
      {pins.length > 1 && <small>Pin {pin.pin}</small>}
      {fix("Wire", "Start a wire at pin " + pin.pin, () => start(pin.at))}
      {fix("Unused", "Mark pin " + pin.pin + " unused", () => toggleNoConnect(...pin.at, 0.1))}
    </div>;
  }
  if (problem.kind === "dangling-wires" && problem.points.length) {
    return fix("Wire", "Continue the first loose end", () => start(problem.points[0]));
  }
  if (problem.kind === "ref-taken" && symbol) return fix("Edit", "Edit reference", () => editSymbol(symbol.id));
  if (problem.kind === "lone-label" || problem.kind === "two-names") {
    return fix("Rename", "Change this label", () => void renameLabel(problem.labels[0]));
  }
  if (problem.kind === "joined-no-connect" || problem.kind === "stray-no-connect") {
    const at = problem.points[0];
    const index = schematic.noConnects.findIndex(([x, y]) => x === at[0] && y === at[1]);
    if (index >= 0) return fix("Remove", "Remove the unused mark", () => deleteSchematicItems([{kind: "no-connect", index}]));
  }
  return null;
}

function ProblemGroup({label, items, render, critical, quiet}: {
  label: string; items: SchematicProblem[]; render: (items: SchematicProblem[]) => React.ReactNode; critical?: boolean; quiet?: boolean;
}) {
  const [open, setOpen] = useState(!quiet);
  if (!items.length) return null;
  return (
    <details className={cx("nets-fold polarity-fold", quiet ? "notes-fold" : "problems-fold", critical && "has-errors")}
      open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{label === "unfinished" ? `Unfinished (${items.length})` : plural(items.length, label)}</summary>
      <ul className="polarity-list">{render(items)}</ul>
    </details>
  );
}

// How far each build has got: the one open (the breadboard or the board) with its parts placed and
// the schematic's connections wired, and the parts still to place (placed from here, on it); and
// the other one, once it has parts on it, in brief.
function BoardProgress() {
  const current = useEditor(boardNets);
  const progress = useMemo(() => current && boardProgress(current.project, current.nets, current.problems), [current]);
  const schematic = useEditor(() => SchematicState.current);
  const conflict = useEditor(() => SchematicState.outOfStep);
  const name = useEditor(activeLayoutName);
  if (!schematic?.symbols.length || !current || !progress || conflict) return null;
  const problem = progress.conflicts[0]?.message ?? (progress.boardError ? `Check the ${name} for wiring or placement problems.` : undefined);
  return (
    <>
    <section className="schematic-progress" aria-label={`On the ${name}`}>
      <div className="schematic-progress-head">
        <span className="schematic-progress-title">{name[0].toUpperCase() + name.slice(1)}</span>
        <button className="reqs-link" aria-label={`Open ${name}`} title={`Go to the ${name}`} onClick={() => bringForward("board")}>Open</button>
      </div>
      <div className="schematic-progress-rows">
        <ProgressRow label="Parts placed" done={progress.placed} of={progress.total}/>
        {progress && progress.nets > 0 && <ProgressRow label="Connections wired" done={progress.wired} of={progress.nets}/>}
      </div>
      {problem && <button className="schematic-conflict" onClick={() => {
        setSheet(undefined);
        bringForward("board");
        if (progress.conflicts.length) highlightRequiredPins(progress.conflicts[0].pins);
      }}>{problem}</button>}
      {progress.status === "disabled" && <span>Connection checks are off</span>}
      {progress.status === "incomplete" && <span>Some pins are still unspecified</span>}
      {progress.complete && <p className="schematic-all-good"><Icon name="check"/>The {name} is built as drawn</p>}
      <ToPlaceList project={current.project}/>
    </section>
    <OtherBuildProgress/>
    </>
  );
}

// The build not open, in brief: how far it's got, and a way to it.
function OtherBuildProgress() {
  const progress = useEditor(otherLayoutProgress);
  const name = useEditor(otherLayoutName);
  if (!progress || !progress.placed) return null;
  const goThere = () => {
    switchLayout(otherLayout());
    bringForward("board");
  };
  return (
    <section className="schematic-progress is-other" aria-label={`On the ${name}`}>
      <div className="schematic-progress-head">
        <span className="schematic-progress-title">{name[0].toUpperCase() + name.slice(1)}</span>
        <button className="reqs-link" aria-label={`Open ${name}`} title={`Go to the ${name}`} onClick={goThere}>Open</button>
      </div>
      <div className="schematic-progress-rows">
        <ProgressRow label="Parts placed" done={progress.placed} of={progress.total}/>
        {progress.nets > 0 && <ProgressRow label="Connections wired" done={progress.wired} of={progress.nets}/>}
      </div>
      {progress.complete && <p className="schematic-all-good"><Icon name="check"/>The {name} is built as drawn</p>}
    </section>
  );
}

function ProgressRow({label, done, of}: {label: string; done: number; of: number}) {
  return (
    <div className="schematic-progress-row">
      <span>{label}</span>
      <span className="schematic-progress-bar" aria-hidden="true"><span style={{width: `${of ? done / of * 100 : 0}%`}}/></span>
      <span className="schematic-progress-count">{done}/{of}</span>
    </div>
  );
}

// The board's parts the schematic doesn't have: to draw in, or to take off the board.
function BoardOnly() {
  const parts = useEditor(boardOnlyParts, shallowEqual);
  const name = useEditor(activeLayoutName);
  if (!parts.length) return null;
  return (
    <details className="nets-fold schematic-board-only" open>
      <summary>{plural(parts.length, "part")} on the {name}, not in the schematic</summary>
      <ul className="schematic-part-list">
        {parts.map(part => <BoardOnlyRow key={part.instanceId} part={part}/>)}
      </ul>
      {parts.length > 1 && (
        <button className="schematic-add-all" onClick={addBoardPartsToSchematic}><Icon name="plus"/>Add them all to the schematic</button>
      )}
    </details>
  );
}

function BoardOnlyRow({part}: {part: Part}) {
  const name = part.kind === "ic" ? part.name : part.getDefinition()?.name ?? "Part";
  const where = useEditor(activeLayoutName);
  return (
    <li className="schematic-part-row">
      <span className="schematic-part-ref">{part.ref}</span>
      <span className="schematic-part-name">{name}</span>
      <button title="Place its symbol on the schematic: click where it goes" onClick={() => addBoardPartToSchematic(part)}>Add</button>
      <button className="is-danger" title={`Delete it from the ${where}`} aria-label={`Delete ${part.ref} from the ${where}`}
        onClick={() => void deleteBoardOnlyPart(part)}><Icon name="trash"/></button>
    </li>
  );
}

function Nets({schematic, lit}: {schematic: SavedSchematic; lit?: string}) {
  const nets = connectionsOf(schematic).nets.filter(net => net.pins.length > 1);
  const pinCount = (net: SchematicNet) => plural(net.pins.length, "pin");
  return (
    <div className="schematic-nets">
      <div className="schematic-subtitle">Nets <span className="nets-count">{nets.length || ""}</span></div>
      {!nets.length && <p className="nets-empty">Nothing is connected yet. Wire two pins together, or give them labels of the same name.</p>}
      {nets.map(net => {
        const key = netKey(net) as string;
        const isLit = lit === key;
        const ground = net.kinds.includes("ground");
        const power = ground || net.kinds.includes("power");
        return (
          <div key={key} className={cx("net", power && "power", isLit && "selected")} role="button" tabIndex={0} aria-pressed={isLit}
            title={isLit ? "Click to stop showing it on the schematic" : "Click to show it on the schematic"}
            onClick={() => {setSheet(undefined); toggleSchematicHighlight(key, netMarks(net));}}
            onKeyDown={e => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              setSheet(undefined);
              toggleSchematicHighlight(key, netMarks(net));
            }}>
            <div className="net-head">
              {power ? <Icon name={ground ? "ground" : "bolt"} className="icon net-icon"/> : <span className="net-icon net-icon-signal" aria-hidden="true"/>}
              {net.name
                ? <span className="net-name">{net.names.length > 1 ? net.names.join(" = ") : net.name}</span>
                : <span className="net-name unnamed">Net ({net.pins[0].ref}.{net.pins[0].pin})</span>}
              <span className="net-size">{pinCount(net)}</span>
            </div>
            <div className="net-pins">
              {net.pins.map(pin => (
                <span key={`${pin.symbolId}:${pin.pin}`} className="net-pin" title={pin.name ? `${pin.ref} pin ${pin.pin}, ${pin.name}` : `${pin.ref} pin ${pin.pin}`}>
                  {pin.ref}.{pin.pin}{pin.name && <span className="net-pin-label">{pin.name}</span>}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Actions() {
  const parts = useEditor(() => PartState.parts.length);
  const name = useEditor(activeLayoutName);
  return (
    <div className="schematic-actions">
      <div className="schematic-subtitle">Schematic</div>
      <div className="reqs-actions">
        <button onClick={downloadSchematicSvg} title="The schematic as an SVG picture, sharp at any size"><Icon name="download"/>SVG</button>
        <button onClick={downloadSchematicPng} title="The schematic as a PNG picture"><Icon name="download"/>PNG</button>
        <button title={`Draw it again from a ${importSources()} schematic's netlist (${importExtensions()})`}
          onClick={() => void importNetlistFromFile()}>Import from {importSources()}…</button>
        {parts > 0 && (
          <button title={`Draw it again from the ${name}'s parts and wiring: what's drawn now goes`} onClick={() => void drawFromBoard()}>
            Draw again from the {name}
          </button>
        )}
        <button className="reqs-link reqs-remove" onClick={() => void removeSchematic()}>Delete schematic</button>
      </div>
    </div>
  );
}
