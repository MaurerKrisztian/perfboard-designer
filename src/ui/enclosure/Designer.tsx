import {useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import type {ManifoldToplevel} from "manifold-3d";
import type {ProjectFile} from "../../project-file/project-file";
import {panelTitle} from "../../project-file/panels";
import {enclosureBoard} from "../../viewer-3d/enclosure/panel";
import {DEFAULT_ENCLOSURE, Enclosure, Enclosures, enclosuresOf, Face, limit, Opening} from "../../project-file/enclosure";
import {BoardModel} from "../../viewer-3d/board-model";
import {BoardMeasurements, measureBoard, planCase, snapTestPlan} from "../../viewer-3d/enclosure/fit";
import {AssemblyView, CameraAngle, CasePreview, Display} from "../../viewer-3d/enclosure/preview";
import {buildCase, printLayout, printSTL, PrintParts} from "../../viewer-3d/enclosure/solids";
import {kernel} from "../../viewer-3d/enclosure/kernel";
import {Modal} from "../components/Modal";
import {Icon, IconName} from "../components/Icon";
import {Settings} from "./Settings";
import {Cutouts} from "./Cutouts";
import "./designer.css";

export const ready = kernel;
interface Props {
  project: ProjectFile;
  cad: ManifoldToplevel;
  name: string;
  onCancel: (dirty: boolean) => void;
  onSave: (designs: Enclosures) => void;
  onDownload: (parts: PrintParts | "snap-test", data: ArrayBuffer, board?: string) => void;
}

const assembly: {name: AssemblyView; icon: IconName}[] = [
  {name: "Exploded", icon: "build"}, {name: "Open", icon: "enclosure"}, {name: "Closed", icon: "cube"}, {name: "X-ray", icon: "see-through"},
  {name: "Print", icon: "view-front"},
];
const angles: [CameraAngle, string][] = [["angled", "3D"], ["lid", "Top"], ["front", "Front"], ["right", "Right"]];

interface Measured {
  model: BoardModel;
  board: BoardMeasurements;
  project: ProjectFile;
  external: number;
}

type History = {steps: (Enclosure | undefined)[]; index: number};

function useDesigns(project: ProjectFile, id: string) {
  // A missing entry previews the defaults. Visiting a board never creates a
  // design. An explicit removal is undoable until the whole session is saved.
  const [saved] = useState(() => enclosuresOf(project));
  const [histories, setHistories] = useState<Record<string, History>>({});
  const {steps, index} = histories[id] ?? {steps: [saved[id]], index: 0};
  const current = steps[index];
  const settings = current ?? DEFAULT_ENCLOSURE;
  const designs = {...saved};
  const changed = new Set<string>();
  for (const [key, history] of Object.entries(histories)) {
    const design = history.steps[history.index];
    if (JSON.stringify(design) === JSON.stringify(saved[key])) continue;
    changed.add(key);
    if (design) designs[key] = design;
    else delete designs[key];
  }
  const record = (next?: Enclosure) => {
    if (JSON.stringify(current) === JSON.stringify(next)) return;
    const history = [...steps.slice(0, index + 1), next].slice(-100);
    setHistories({...histories, [id]: {steps: history, index: history.length - 1}});
  };
  const change = (patch: Partial<Enclosure>) => {
    const next = {...settings, ...patch};
    if (!current && JSON.stringify(next) === JSON.stringify(DEFAULT_ENCLOSURE)) return;
    record(next);
  };
  const restore = (step: number) => {
    if (step >= 0 && step < steps.length) setHistories({...histories, [id]: {steps, index: step}});
  };
  return {saved, current, settings, designs, changed, record, change, restore, index, steps};
}

export function Designer({project, cad, name, onCancel, onSave, onDownload}: Props) {
  const {panels} = project.board;
  const [requested, setPosition] = useState(0);
  const [{position, data}, setActive] = useState<{position: number; data?: Measured}>({position: 0});
  // Switch the model and its settings together. Reuse the renderer, keeping
  // only the selected board’s meshes in memory.
  useLayoutEffect(() => {
    const target = panels?.[requested];
    const model = new BoardModel();
    try {
      const {board, external} = target ? enclosureBoard(project, target) : {board: project, external: 0};
      model.update(board);
      setActive({position: requested, data: {model, board: measureBoard(board, model), project: board, external}});
    } catch (error) {
      console.error(error);
      setActive({position: requested});
    }
    return () => model.dispose();
  }, [project, panels, requested]);
  const panel = panels?.[position];
  const id = panel?.id ?? "A";
  const [cutouts, setCutouts] = useState(false);

  const {saved, current, settings, designs, changed, record, change, restore, index, steps} = useDesigns(project, id);
  const keyHandler = (e: React.KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey) || e.target instanceof HTMLInputElement) return;
    const key = e.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    e.preventDefault();
    restore(index + (e.shiftKey || key === "y" ? 1 : -1));
  };
  const save = () => onSave(!changed.size && !current ? {...designs, [id]: settings} : designs);
  const saveLabel = changed.size === 1 ? `Save board ${[...changed][0]}` : `Save all (${changed.size})`;
  const status = (key: string) => changed.has(key) ? designs[key] ? "Edited" : "Removing"
    : saved[key] ? "Saved" : "No design";
  const title = <>
    <Icon name="enclosure"/>
    <span className="case-heading">Enclosure designer</span>
    <span className="case-project">{name}</span>
    {panels && <span className="case-boards" onKeyDown={keyHandler}>
      <button className="btn-quiet" aria-label="Previous board" disabled={!position} onClick={() => setPosition(position - 1)}>
        <Icon name="chevron-left"/>
      </button>
      <select aria-label="Enclosure board" value={id} onChange={e => setPosition(e.currentTarget.selectedIndex)}>
        {panels.map(p => <option key={p.id} value={p.id}>{panelTitle(p)} · {status(p.id)}</option>)}
      </select>
      <button className="btn-quiet" aria-label="Next board" disabled={position === panels.length - 1} onClick={() => setPosition(position + 1)}>
        <Icon name="chevron-right"/>
      </button>
    </span>}
    <span className="case-actions" onKeyDown={keyHandler}>
      <button className="btn-quiet" aria-label="Undo enclosure change" title="Undo" disabled={!index} onClick={() => restore(index - 1)}><Icon name="undo"/></button>
      <button className="btn-quiet" aria-label="Redo enclosure change" title="Redo" disabled={index === steps.length - 1} onClick={() => restore(index + 1)}><Icon name="redo"/></button>
      <button className="btn-quiet case-reset" onClick={() => { record(DEFAULT_ENCLOSURE); setCutouts(false); }}>Reset</button>
      <button className="btn-accent" disabled={!data && !changed.size} onClick={save}>
        <Icon name="check"/>{panels && changed.size ? saveLabel : <>Save<span> to project</span></>}
      </button>
    </span>
  </>;
  const remove = () => {
    if (panels) record(undefined);
    else onSave({});
  };
  const notice = panel && <section className="case-status" aria-live="polite">
    {!current && saved[id] ? <p>Pending removal <button className="btn-quiet" onClick={() => restore(index - 1)}>Undo removal</button></p>
      : !current ? <p>Default preview <button className="btn-quiet" onClick={() => record(settings)}>Keep defaults</button></p>
        : changed.has(id) ? <p>Unsaved changes · Board {id} <button className="btn-quiet" onClick={() => record(saved[id])}>Revert</button></p>
          : <p>Saved in project · Board {id}</p>}
  </section>;
  return <Modal title={title} className={panels ? "case-designer case-multi" : "case-designer"} onClose={() => onCancel(changed.size > 0)}>
    {data ? <Workspace {...data} cutouts={cutouts} setCutouts={setCutouts} cad={cad} settings={settings} change={change} keyHandler={keyHandler}
      onDownload={(parts, bytes) => onDownload(parts, bytes, panel && panelTitle(panel))}
      remove={saved[id] && current ? remove : undefined} notice={notice}/>
      : <div className="modal-body" role="status">Couldn’t build this board’s 3D model.</div>}
  </Modal>;
}

function Workspace({project, cutouts, setCutouts, onDownload, model, board, external, cad, settings, change, keyHandler, remove, notice}:
  Measured & Pick<Props, "cad" | "onDownload"> & {
    cutouts: boolean;
    setCutouts: (show: boolean) => void;
    settings: Enclosure;
    change: (patch: Partial<Enclosure>) => void;
    keyHandler: React.KeyboardEventHandler;
    remove?: () => void;
    notice: React.ReactNode;
  }) {
  const [display, setDisplay] = useState<Display>({view: "Exploded", parts: "both", dimensions: true, board: true});
  const [selection, setSelection] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    setSelection(0);
    if (scroll.current) scroll.current.scrollTop = 0;
  }, [model]);
  const selected = Math.min(Math.max(0, selection), settings.openings.length - 1);

  const [webgl, setWebgl] = useState(true);
  const host = useRef<HTMLDivElement>(null);
  const preview = useRef<CasePreview | undefined>(undefined);
  const focus = useRef<Face | undefined>(undefined);
  const plan = useMemo(() => planCase(board, settings), [board, settings]);
  const parts = display.parts === "frame" && !plan.frame ? "both" : display.parts;
  const error = plan.mountError || plan.slideError || plan.snapError;
  const solids = useMemo(() => {
    try { return buildCase(cad, plan); }
    catch (error) { console.error(error); return undefined; }
  }, [cad, plan]);
  const drag = useRef<(from: Opening, to: Opening) => void>(() => undefined);
  // Positions on a linked part are offsets. Apply the movement relative to its projected centre.
  drag.current = (from, to) => change({openings: settings.openings.map((hole, i) => i === selected
    ? {...hole, width: to.width, height: to.height, u: limit("u", hole.u + to.u - from.u), v: limit("v", hole.v + to.v - from.v)} : hole)});
  useEffect(() => {
    if (!host.current) return;
    try {
      host.current.focus({preventScroll: true});
      preview.current = new CasePreview(host.current, (from, to) => drag.current(from, to));
    } catch (error) {
      console.error(error);
      setWebgl(false);
    }
    return () => { preview.current?.dispose(); preview.current = undefined; };
  }, []);
  useEffect(() => {
    if (!solids) return;
    preview.current?.update(model, plan, solids, {...display, parts, editing: cutouts ? selected : undefined});
    if (focus.current) preview.current?.fit(focus.current);
    focus.current = undefined;
  }, [model, plan, solids, display, selected, cutouts, parts]);
  useEffect(() => () => { solids?.base.dispose(); solids?.lid.dispose(); solids?.frame?.dispose(); }, [solids]);

  const select = (i: number, face: Face) => {
    setSelection(i);
    focus.current = face;
    setDisplay({...display, view: "Closed"});
  };
  const bed = printLayout(plan, parts);
  const errorIndex = plan.errors.findIndex(Boolean);
  const downloadTest = () => {
    const sample = snapTestPlan(settings);
    const meshes = buildCase(cad, sample);
    try { onDownload("snap-test", printSTL(meshes, sample, "both")); }
    finally { meshes.base.dispose(); meshes.lid.dispose(); }
  };
  return (
    <div className="case-workspace" onKeyDown={keyHandler}>
      <div className="case-scene" data-webgl={webgl}>
        <div className="case-host" hidden={!solids} ref={host} aria-label="Enclosure preview" tabIndex={0}/>
        {!webgl && <div className="case-unavailable">WebGL is unavailable. You can still edit dimensions and download the STL.</div>}
        <div className="case-view case-dock" role="group" aria-label="Assembly">
          {assembly.map(({name, icon}) =>
            <button key={name} onClick={() => setDisplay({...display, view: name})} aria-pressed={name === display.view}>
              <Icon name={icon}/>{name}
            </button>)}
        </div>
        <div className="case-tools case-dock">
          <button title="Zoom in" aria-label="Zoom in" onClick={() => preview.current?.zoom(0.8)}><Icon name="zoom-in"/></button>
          <button title="Zoom out" aria-label="Zoom out" onClick={() => preview.current?.zoom(1.25)}><Icon name="zoom-out"/></button>
          <button title="Fit to view" aria-label="Fit to view" onClick={() => preview.current?.fit()}><Icon name="fit"/></button>
          <button title="Dimensions" aria-label="Dimensions" aria-pressed={display.dimensions}
            onClick={() => setDisplay({...display, dimensions: !display.dimensions})}><Icon name="ruler"/></button>
          <button title="Show board" aria-label="Show board" aria-pressed={display.board && display.view !== "Print"} disabled={display.view === "Print"}
            onClick={() => setDisplay({...display, board: !display.board})}><Icon name="board"/></button>
        </div>
        <div className="case-angles case-dock" role="group" aria-label="Camera">
          {angles.map(([angle, label]) => <button key={angle} onClick={() => preview.current?.fit(angle)}>{label}</button>)}
        </div>
        <div className="case-hint">Drag to orbit · Scroll to zoom · Right-drag to pan</div>
      </div>
      <aside className="case-panel">
        <div className="case-sizing">
          <h3>Outside dimensions <span>mm</span></h3>
          <div className="case-dimensions">
            {[plan.width, plan.depth, plan.height].map((n, i) => <div key={i}>
              <span>{["W", "D", "H"][i]}</span>{Number(n.toFixed(2))}
            </div>)}
          </div>
          <p><Icon name="board"/>{Number(plan.boardWidth.toFixed(2))} × {Number(plan.boardDepth.toFixed(2))} mm {project.board.type}
            {board.tallest && <> · {board.tallest} {board.above} mm high</>}</p>
        </div>
        <div className="case-tabs">
          <button aria-pressed={!cutouts} onClick={() => setCutouts(false)}><Icon name="settings"/>Design</button>
          <button aria-pressed={cutouts} onClick={() => {
            setCutouts(true);
            if (plan.openings[selected]) select(selected, plan.openings[selected].face);
          }}><Icon name="cut"/>Cutouts <span>{settings.openings.length}</span></button>
        </div>
        <div className="case-scroll" ref={scroll} key={String(cutouts)}>
          {notice}
          {external > 0 && <section className="case-status">
            <p>{external === 1 ? "One external wire is" : `${external} external wires are`} hidden. Allow room for cables and add cutouts where needed.</p>
          </section>}
          {cutouts ? <Cutouts {...{board, plan, change, selected, select}}/> : <Settings {...{board, plan, change, downloadTest}}/>}
          {!cutouts && <section className="case-note">
            <p>{board.offBoard > 0 && `Includes ${board.offBoard} off-board parts as placed. `}
              Dimensions use model estimates. Check your parts, screw lengths and printer tolerances before printing.</p>
            {remove && <button className="btn-quiet" onClick={() => { remove(); if (scroll.current) scroll.current.scrollTop = 0; }}>Remove saved enclosure</button>}
          </section>}
        </div>
        <div className="case-print">
          {!solids && <p role="alert" className="case-warning">Couldn’t build this shape. Undo the last change or reset.</p>}
          {error && <p role="alert" className="case-warning">{error}</p>}
          {errorIndex >= 0 && <button className="case-warning" onClick={() => {
            setCutouts(true); select(errorIndex, plan.openings[errorIndex].face);
          }}>Fix cutout {errorIndex + 1} before export <Icon name="chevron-right"/></button>}
          <div>
            <select aria-label="Parts to print" value={parts} onChange={e => setDisplay({...display, parts: e.target.value as PrintParts})}>
              <option value="both">{plan.frame ? "All 3 parts" : "Base + lid"}</option>
              <option value="base">Base only</option>
              <option value="lid">Lid only</option>
              {plan.frame && <option value="frame">Frame only</option>}
            </select>
            <button disabled={!solids || errorIndex >= 0 || !!error} onClick={() => solids && onDownload(parts, printSTL(solids, plan, parts))}>
              <Icon name="download"/>Download STL
            </button>
          </div>
          <p>Print bed · {Number(bed.width.toFixed(2))} × {Number(bed.depth.toFixed(2))} mm{parts === "both" && solids && ` · ${(solids.volume / 1000).toFixed(1)} cm³ solid`}</p>
        </div>
      </aside>
    </div>
  );
}
