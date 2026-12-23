import {useEffect, useMemo, useRef, useState} from "react";
import type {ManifoldToplevel} from "manifold-3d";
import type {ProjectFile} from "../../project-file/project-file";
import {DEFAULT_ENCLOSURE, Enclosure, Face, limit, Opening} from "../../project-file/enclosure";
import {BoardModel} from "../../viewer-3d/board-model";
import {BoardMeasurements, measureBoard, planCase} from "../../viewer-3d/enclosure/fit";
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
  name: string;
  onCancel: (dirty: boolean) => void;
  onSave: (design?: Enclosure) => void;
  onDownload: (parts: PrintParts, data: ArrayBuffer) => void;
}

const assembly: {name: AssemblyView; icon: IconName}[] = [
  {name: "Exploded", icon: "build"}, {name: "Open", icon: "enclosure"}, {name: "Closed", icon: "cube"}, {name: "X-ray", icon: "see-through"},
  {name: "Print", icon: "view-front"},
];
const angles: [CameraAngle, string][] = [["angled", "3D"], ["lid", "Top"], ["front", "Front"], ["right", "Right"]];

export function Designer(props: Props) {
  const [data, setData] = useState<{model: BoardModel; board: BoardMeasurements; cad: ManifoldToplevel}>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const model = new BoardModel();
    let closed = false;
    ready.then(cad => {
      if (closed) return;
      model.update(props.project);
      setData({model, cad, board: measureBoard(props.project, model)});
    }).catch(error => {
      console.error(error);
      if (!closed) setFailed(true);
    });
    return () => { closed = true; model.dispose(); };
  }, [props.project]);
  if (data) return <Workspace {...props} {...data}/>;
  return <Modal title="3D Enclosure Designer" onClose={() => props.onCancel(false)}>
    <div className="modal-body" role="status">{failed ? "Couldn’t build this board’s 3D model." : "Measuring the board…"}</div>
  </Modal>;
}

function Workspace({project, name, onCancel, onSave, onDownload, model, board, cad}:
  Props & {model: BoardModel; board: BoardMeasurements; cad: ManifoldToplevel}) {
  const [history, setHistory] = useState([project.enclosure ?? DEFAULT_ENCLOSURE]);
  const [index, setIndex] = useState(0);
  const settings = history[index];
  const change = (patch: Partial<Enclosure>) => {
    const next = {...settings, ...patch};
    if (JSON.stringify(next) === JSON.stringify(settings)) return;
    const steps = [...history.slice(0, index + 1), next].slice(-100);
    setHistory(steps);
    setIndex(steps.length - 1);
  };
  const [display, setDisplay] = useState<Display>({view: "Exploded", parts: "both", dimensions: true, board: true});
  const [cutouts, setCutouts] = useState(false);
  const [selection, setSelection] = useState(0);
  const selected = Math.min(Math.max(0, selection), settings.openings.length - 1);
  const {parts} = display;
  const [webgl, setWebgl] = useState(true);
  const host = useRef<HTMLDivElement>(null);
  const preview = useRef<CasePreview | undefined>(undefined);
  const focus = useRef<Face | undefined>(undefined);
  const plan = useMemo(() => planCase(board, settings), [board, settings]);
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
      preview.current = new CasePreview(host.current, model, (from, to) => drag.current(from, to));
    } catch (error) {
      console.error(error);
      setWebgl(false);
    }
    return () => { preview.current?.dispose(); preview.current = undefined; };
  }, [model]);
  useEffect(() => {
    if (!solids) return;
    preview.current?.update(plan, solids, {...display, editing: cutouts ? selected : undefined});
    if (focus.current) preview.current?.fit(focus.current);
    focus.current = undefined;
  }, [plan, solids, display, selected, cutouts]);
  useEffect(() => () => { solids?.base.dispose(); solids?.lid.dispose(); }, [solids]);

  const select = (i: number, face: Face) => {
    setSelection(i);
    focus.current = face;
    setDisplay({...display, view: "Closed"});
  };
  const bed = printLayout(plan, parts);
  const errorIndex = plan.errors.findIndex(Boolean);
  const dirty = JSON.stringify(settings) !== JSON.stringify(project.enclosure ?? DEFAULT_ENCLOSURE);
  const restore = (step: number) => {
    setIndex(step);
    setSelection(Math.max(0, Math.min(selected, history[step].openings.length - 1)));
  };
  const keyHandler = (e: React.KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey) || e.target instanceof HTMLInputElement) return;
    const key = e.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    e.preventDefault();
    restore(Math.max(0, Math.min(history.length - 1, index + (e.shiftKey || key === "y" ? 1 : -1))));
  };
  const title = <>
    <Icon name="enclosure"/>
    <span className="case-heading">Enclosure designer</span>
    <span className="case-project">{name}</span>
    <span className="case-actions" onKeyDown={keyHandler}>
      <button className="btn-quiet" aria-label="Undo enclosure change" title="Undo" disabled={!index} onClick={() => restore(index - 1)}><Icon name="undo"/></button>
      <button className="btn-quiet" aria-label="Redo enclosure change" title="Redo" disabled={index === history.length - 1} onClick={() => restore(index + 1)}><Icon name="redo"/></button>
      <button className="btn-quiet case-reset" onClick={() => { change(DEFAULT_ENCLOSURE); setCutouts(false); }}>Reset</button>
      <button className="btn-accent" onClick={() => onSave(settings)}><Icon name="check"/>Save<span> to project</span></button>
    </span>
  </>;
  return <Modal title={title} className="case-designer" onClose={() => onCancel(dirty)}>
    <div className="case-workspace" onKeyDown={keyHandler}>
      <div className="case-scene" data-webgl={webgl}>
        <div className="case-host" ref={host} aria-label="Enclosure preview" tabIndex={0}/>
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
        <div className="case-scroll" key={String(cutouts)}>
          {cutouts ? <Cutouts {...{board, plan, change, selected, select}}/> : <Settings {...{board, plan, change}}/>}
          {!cutouts && <section className="case-note">
            <p>{board.offBoard > 0 && `Includes ${board.offBoard} off-board parts as placed. `}
              Dimensions use model estimates. Check your parts, screw lengths and printer tolerances before printing.</p>
            {project.enclosure && <button className="btn-quiet" onClick={() => onSave(undefined)}>Remove saved enclosure</button>}
          </section>}
        </div>
        <div className="case-print">
          {!solids && <p role="alert" className="case-warning">Couldn’t build this shape. Undo the last change or reset.</p>}
          {errorIndex >= 0 && <button className="case-warning" onClick={() => {
            setCutouts(true); select(errorIndex, plan.openings[errorIndex].face);
          }}>Fix cutout {errorIndex + 1} before export <Icon name="chevron-right"/></button>}
          <div>
            <select aria-label="Parts to print" value={parts} onChange={e => setDisplay({...display, parts: e.target.value as PrintParts})}>
              <option value="both">Base + lid</option>
              <option value="base">Base only</option>
              <option value="lid">Lid only</option>
            </select>
            <button disabled={!solids || errorIndex >= 0} onClick={() => solids && onDownload(parts, printSTL(solids, plan, parts))}>
              <Icon name="download"/>Download STL
            </button>
          </div>
          <p>Print bed · {Number(bed.width.toFixed(2))} × {Number(bed.depth.toFixed(2))} mm{parts === "both" && solids && ` · ${(solids.volume / 1000).toFixed(1)} cm³ solid`}</p>
        </div>
      </aside>
    </div>
  </Modal>;
}
