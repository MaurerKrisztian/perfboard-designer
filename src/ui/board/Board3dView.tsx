import {BoardState} from "../../state/BoardState";
import {openDialog} from "../dialogs/dialog-store";
import {useEffect, useRef} from "react";
import type {CameraView} from "../../viewer-3d/board-editor-3d";
import {
  attachBoard3d, board3dStatus, current3dView, exportBoard3dModel, saveBoard3dScreenshot, show3dFrom,
} from "../../features/board-3d/board-3d";
import {viewMovedYet} from "../../features/board-3d/board-3d-input";
import {Icon, IconName} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";

// The board in 3D, in place of the flat board (the board bar's 3D): the editor core puts its view
// in here (attachBoard3d) and works it as it works the flat board, so the tools, the selection bar,
// the menus and the panels round it work the same. Over it, the camera's preset views and the
// picture and model downloads, and until the view's first been turned, how to turn it.

// A phone shows the icons alone; `name` says what each is.
const VIEWS: {view: CameraView; label: string; name: string; icon: IconName; title: string}[] = [
  {view: "angled", label: "3D", name: "Angled view", icon: "view-angled", title: "The whole board, at an angle"},
  {view: "top", label: "Top", name: "Top view", icon: "view-top", title: "From above, like the flat board"},
  {view: "front", label: "Front", name: "Front view", icon: "view-front", title: "From the front edge, low down"},
  {view: "bottom", label: "Bottom", name: "Bottom view", icon: "view-bottom",
    title: "From below: the solder side, mirrored as the flat board's Solder side shows it"},
];

export function Board3dView() {
  const host = useRef<HTMLDivElement>(null);
  const status = useEditor(board3dStatus);
  useEffect(() => {
    if (!host.current) return;
    return attachBoard3d(host.current);
  }, []);
  return (
    <div className="board3d" id="board3d">
      <div className="board3d-host" ref={host}/>
      {status === "loading" && <div className="board3d-loading">Loading 3D…</div>}
      {status === "ready" && <><CameraDock/><TurnHint/></>}
    </div>
  );
}

function CameraDock() {
  const current = useEditor(current3dView);
  // An enclosure is for one soldered board.
  const enclosure = useEditor(() => !BoardState.isBreadboard && !BoardState.setup.panels);
  return (
    <div className="board3d-dock" role="toolbar" aria-label="3D view">
      {VIEWS.map(({view, label, name, icon, title}) => (
        <button key={view} type="button" data-view={view} className={cx("board3d-dock-btn", current === view && "is-on")}
          title={title} aria-label={name} aria-pressed={current === view} onClick={() => show3dFrom(view)}>
          <Icon name={icon}/><span>{label}</span>
        </button>
      ))}
      <div className="board3d-dock-sep" role="separator"/>
      {enclosure && <button type="button" className="board3d-dock-btn" title="Design a printable enclosure for the soldered board"
        aria-label="3D Enclosure Designer" onClick={() => openDialog({kind: "enclosure"})}>
        <Icon name="enclosure"/><span>Enclosure</span>
      </button>}
      <button type="button" className="board3d-dock-btn" title="Save a picture of the board as it's seen now (PNG)"
        aria-label="Save a picture" onClick={saveBoard3dScreenshot}>
        <Icon name="camera"/><span>Picture</span>
      </button>
      <button type="button" className="board3d-dock-btn" title="Download the board as a 3D model (.glb), for Blender, CAD tools and 3D viewers"
        aria-label="Download the 3D model" onClick={() => void exportBoard3dModel()}>
        <Icon name="download"/><span>Model</span>
      </button>
    </div>
  );
}

function TurnHint() {
  const moved = useEditor(viewMovedYet);
  if (moved) return null;
  const touch = matchMedia("(pointer: coarse)").matches;
  return (
    <div className="board3d-hint">
      {touch
        ? "Drag to turn · Pinch to zoom · Two fingers to pan and twist"
        : "Drag bare board or right-drag to turn · Middle-drag to pan · Scroll to zoom"}
    </div>
  );
}
