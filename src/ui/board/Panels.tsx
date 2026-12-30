import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {changePanels} from "../../features/panels";
import {askConfirm, tell} from "../../features/ask-dialog";
import {downloadAsSvg} from "../../features/project/save-image";
import {boardSnapshot} from "../../features/project/save-project";
import {boardSize} from "../../features/project/resize-grid";
import {NewBoard} from "../../features/project/new-board";
import {asPanels} from "../../project-file/edit-panels";
import {boardMarginPx} from "../../project-file/board-size";
import {DEFAULT_APPEARANCES} from "../../project-file/board-appearance";
import {GRID_PITCH_PX as pitch} from "../../project-file/grid";
import {assembly, MAX_PANELS, panelTitle} from "../../project-file/panels";
import type {Panel} from "../../project-file/project-file";
import {BoardState} from "../../state/BoardState";
import {ProjectState} from "../../state/ProjectState";
import {BuildState} from "../../state/BuildState";
import {Canvas} from "../../state/Canvas";
import {ViewState} from "../../state/ViewState";
import {holeName} from "../../project-file/hole-names";
import {HoleNamesDialog} from "../dialogs/HoleNamesDialog";
import {BoardSetupFields} from "../components/BoardSetupFields";
import {SegmentedControl} from "../components/SegmentedControl";
import {Modal} from "../components/Modal";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {createStore, useStore} from "../lib/store";
import "./panels.css";

const dialog = createStore<{panel?: Panel | "add"}>({});
const open = (panel: Panel | "add") => dialog.set({panel});
const close = () => dialog.set({panel: undefined});

export function BoardList() {
  const panels = useEditor(() => BoardState.setup.panels);
  return <>
    {panels?.map(p => (
      <button key={p.id} type="button" className="panel-row" onClick={() => open(p)} title={`Edit ${panelTitle(p)}`}>
        <b style={{background: p.appearance?.color}}>{p.id}</b>
        <span>{p.name || "Board " + p.id}<small>{p.cols} × {p.rows} · {p.type}</small></span>
        <Icon name="pencil"/>
      </button>
    ))}
    {panels?.length !== MAX_PANELS && <button className="panel-add" type="button" onClick={() => open("add")}><Icon name="plus"/>Add board</button>}
    {panels && <p className="breadboard-facts">Drag a board name to move it. Use the Wire tool to connect boards.</p>}
  </>;
}

export function PanelDialog() {
  const panel = useStore(dialog, state => state.panel);
  return panel && createPortal(<PanelForm panel={panel === "add" ? undefined : panel}/>, document.body);
}

function PanelForm({panel}: {panel?: Panel}) {
  const [board, setBoard] = useState<NewBoard>(() => {
    const p = panel ?? asPanels(boardSnapshot())[0];
    return {type: p.type, cols: p.cols, rows: p.rows, strips: p.type === "stripboard" ? p.strips : "horizontal",
      appearances: {...DEFAULT_APPEARANCES, [p.type]: p.appearance ?? DEFAULT_APPEARANCES[p.type]}};
  });
  const [editingLabels, setEditingLabels] = useState(false);
  const [holeNames, setNames] = useState(panel?.holeNames);
  const [name, setName] = useState(panel?.name ?? "");
  const [side, setSide] = useState<"right" | "below">(boardSize().cols > boardSize().rows * 1.7 ? "below" : "right");
  const [x, setX] = useState(String(panel?.x ?? 0));
  const [y, setY] = useState(String(panel?.y ?? 0));
  const [error, setError] = useState("");
  const save = () => {
    const pos = panel ? {x: Number(x), y: Number(y)} : side === "below" ? {x: 0, y: boardSize().rows + 8} : {};
    const message = changePanels({action: panel ? "update" : "add", id: panel?.id, name, holeNames, ...pos, type: board.type,
      cols: board.cols, rows: board.rows, strips: board.strips, appearance: board.appearances[board.type]});
    if (message) setError(message);
    else close();
  };
  const remove = async () => {
    if (!panel) return;
    close();
    const warning = ProjectState.enclosures[panel.id] ? "This also removes its saved enclosure. Undo restores both."
      : "Only an empty board can be removed. Undo brings it back.";
    if (!await askConfirm("Remove " + panelTitle(panel) + "?", warning, "Remove")) return;
    const message = changePanels({action: "remove", id: panel.id});
    if (message) void tell("Board in use", message);
  };
  const printing = {cols: board.cols, rows: board.rows, holeNames};
  if (editingLabels) return <HoleNamesDialog panel={printing} onClose={() => setEditingLabels(false)} onSave={setNames}/>;
  return <Modal title={panel ? "Edit board " + panel.id : "Add board"} className="panel-card" onClose={close} onSubmit={save}>
    <div className="modal-body">
      <label className="grid-field">Board name
        <input type="text" maxLength={32} placeholder="Optional, e.g. Power supply" value={name} onChange={e => setName(e.target.value)}/>
      </label>
      <BoardSetupFields board={board} onChange={setBoard} idPrefix="panel"/>
      {panel ? <div className="grid-inputs">
        <label className="grid-field">X<input type="number" min="0" required value={x} onChange={e => setX(e.target.value)}/></label>
        <label className="grid-field">Y<input type="number" min="0" required value={y} onChange={e => setY(e.target.value)}/></label>
        <span className="breadboard-facts">Top left, in holes</span>
      </div> : <SegmentedControl value={side} onChange={setSide} options={[{value: "right", label: "Place to right"}, {value: "below", label: "Place below"}]}/>}
      <button className="btn btn-quiet" type="button" onClick={() => setEditingLabels(true)}>
        Hole names · {holeName(printing, [0, 0])} at top left
      </button>
      {panel && <button className="btn btn-quiet" type="button" onClick={() => void downloadAsSvg(panel.id)}
        title="Download the current view cropped to this board, before any unsaved changes">Download board {panel.id} as SVG</button>}
      {error && <div role="alert">{error}</div>}
    </div>
    <div className="modal-footer">
      {panel && <button type="button" className="btn btn-quiet" style={{marginRight: "auto"}} onClick={() => void remove()}>Remove</button>}
      <button type="button" className="btn" onClick={close}>Cancel</button>
      <button type="submit" className="btn-primary">{panel ? "Save changes" : "Add board"}</button>
    </div>
  </Modal>;
}

// A fixed-size pointer target, even on a zoomed-out board. Moving only
// previews the footprint until release, so a drag is one undo step.
export function PanelHandles() {
  const panels = useEditor(() => BuildState.on ? undefined : BoardState.setup.panels);
  const below = useEditor(() => ViewState.solderSide);
  useEditor(() => [Canvas.drawingWidth, Canvas.drawingHeight, Canvas.margin.left, Canvas.margin.top, ViewState.zoom].join());
  return <>{panels?.map(p => <Handle key={p.id} p={p} below={below}/>)}</>;
}

function Handle({p, below}: {p: Panel; below: boolean}) {
  const start = useRef<{x: number; y: number} | null>(null);
  const [preview, setPreview] = useState<{x: number; y: number}>();
  const moving = !!preview;
  useEffect(() => {
    if (!moving) return;
    const cancel = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      start.current = null;
      setPreview(undefined);
    };
    document.addEventListener("keydown", cancel);
    return () => document.removeEventListener("keydown", cancel);
  }, [moving]);
  let invalid = false;
  if (preview && BoardState.setup.panels) {
    try {
      assembly(BoardState.setup.panels.map(board => board.id === p.id ? {...p, ...preview} : board));
    } catch {
      invalid = true;
    }
  }
  const position = ({clientX, clientY}: {clientX: number; clientY: number}) => {
    if (!start.current) return {x: p.x, y: p.y};
    const rect = Canvas.c.getBoundingClientRect();
    const dx = (clientX - start.current.x) * Canvas.drawingWidth / rect.width / pitch;
    const dy = (clientY - start.current.y) * Canvas.drawingHeight / rect.height / pitch;
    return {x: Math.max(0, p.x + Math.round(below ? -dx : dx)), y: Math.max(0, p.y + Math.round(dy))};
  };
  const m = boardMarginPx(p);
  const {x, y} = preview ?? p;
  const left = Canvas.mirrorX((below ? x + p.cols : x) * pitch) - m.x;
  const style = {
    left: 100 * (Canvas.margin.left + left) / Canvas.drawingWidth + "%",
    top: 100 * (Canvas.margin.top + y * pitch - m.y) / Canvas.drawingHeight + "%",
    width: 100 * (p.cols * pitch + 2 * m.x) / Canvas.drawingWidth + "%",
    height: 100 * (p.rows * pitch + 2 * m.y) / Canvas.drawingHeight + "%",
  };
  const finish = (error?: string) => {if (error) void tell("Can't move board", error);};
  return <div className={"panel-outline" + (preview ? " is-moving" : "") + (invalid ? " is-invalid" : "")} style={style}>
    <button className="panel-handle" type="button" title="Drag to move · Click to edit" aria-label={"Edit or move " + panelTitle(p)}
      onPointerDown={e => {
        if (e.button || !e.isPrimary) return;
        start.current = {x: e.clientX, y: e.clientY};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        if (!start.current || !e.isPrimary) return;
        if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 4) setPreview(position(e));
      }}
      onPointerUp={e => {
        if (!start.current || !e.isPrimary) return;
        const to = position(e);
        start.current = null;
        setPreview(undefined);
        if (!preview) open(p);
        else if (p.x !== to.x || p.y !== to.y) finish(changePanels({action: "update", id: p.id, ...to}));
      }}
      onLostPointerCapture={() => {start.current = null; setPreview(undefined);}}
      onClick={e => {if (!e.detail) open(p);}}>
      <span aria-hidden="true">⠿</span> {panelTitle(p)}{preview && (invalid ? " · No room" : `  (${x}, ${y})`)}
    </button>
    <button type="button" className="panel-turn" aria-label={"Rotate " + panelTitle(p)} title="Rotate board clockwise"
      onClick={() => finish(changePanels({action: "update", id: p.id, rotate: true}))}>↻</button>
  </div>;
}
