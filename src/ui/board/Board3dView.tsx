import {useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent} from "react";
import type {CameraView} from "../../viewer-3d/board-editor-3d";
import {
  attachBoard3d, board3dStatus, current3dView, exportBoard3dModel, saveBoard3dScreenshot, show3dFrom,
} from "../../features/board-3d/board-3d";
import {rightDragAction, setRightDragAction, viewMovedYet} from "../../features/board-3d/board-3d-input";
import {isMac} from "../../features/shortcut-keys";
import {toggleWheelZoomModifier} from "../../features/wheel-zoom";
import {ViewState} from "../../state/ViewState";
import {Icon, IconName} from "../components/Icon";
import {SegmentedControl} from "../components/SegmentedControl";
import {openVideoDialog} from "../dialogs/open-video-dialog";
import {useClickOutside} from "../hooks/use-click-outside";
import {useEditor} from "../hooks/use-editor";
import {useMediaQuery, useTouchScreen} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";

// The board in 3D, in place of the flat board (the board bar's 3D): the editor core puts its view
// in here (attachBoard3d) and works it as it works the flat board, so the tools, the selection bar,
// the menus and the panels round it work the same. The dock holds camera presets, exports and
// the gesture guide. A short hint also shows until the first time the view moves.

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
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useClickOutside([trigger, panel], () => setOpen(false), open);
  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus();
  }, []);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open, close]);
  // The board listens for both Space events. Keep them on the focused control.
  const keepSpace = (e: ReactKeyboardEvent) => {
    if (e.code === "Space" && !ViewState.spacePanHeld) e.stopPropagation();
  };
  return (
    <div className="board3d-nav">
      <div className="board3d-dock" role="toolbar" aria-label="3D view">
        <CameraActions/>
        <div className="board3d-dock-sep" role="separator"/>
        <button ref={trigger} type="button" className={cx("board3d-dock-btn", open && "is-on")}
          title="3D controls" aria-label="3D controls" aria-expanded={open} aria-controls={open ? "board3dControls" : undefined}
          onKeyDown={keepSpace} onKeyUp={keepSpace} onClick={() => setOpen(!open)}>
          <Icon name="settings"/><span>Controls</span>
        </button>
      </div>
      {open && (
        <section ref={panel} className="board3d-controls" id="board3dControls" aria-labelledby="board3dControlsTitle"
          onKeyDown={keepSpace} onKeyUp={keepSpace}>
          <header>
            <h3 id="board3dControlsTitle">3D Controls</h3>
            <button type="button" className="btn-quiet" aria-label="Close 3D controls" onClick={close}>✕</button>
          </header>
          <GestureGuide/>
        </section>
      )}
    </div>
  );
}

function CameraActions() {
  const current = useEditor(current3dView);
  return (
    <>
      {VIEWS.map(({view, label, name, icon, title}) => (
        <button key={view} type="button" data-view={view} className={cx("board3d-dock-btn", current === view && "is-on")}
          title={title} aria-label={name} aria-pressed={current === view} onClick={() => show3dFrom(view)}>
          <Icon name={icon}/><span>{label}</span>
        </button>
      ))}
      <div className="board3d-dock-sep" role="separator"/>
      <button type="button" className="board3d-dock-btn" title="Save a picture of the board as it's seen now (PNG)"
        aria-label="Save a picture" onClick={saveBoard3dScreenshot}>
        <Icon name="camera"/><span>Picture</span>
      </button>
      <button type="button" className="board3d-dock-btn" title="Make a short video of the board being built and powered on"
        aria-label="Make a video" onClick={openVideoDialog}>
        <Icon name="video"/><span>Video</span>
      </button>
      <button type="button" className="board3d-dock-btn" title="Download the board as a 3D model (.glb), for Blender, CAD tools and 3D viewers"
        aria-label="Download the 3D model" onClick={() => void exportBoard3dModel()}>
        <Icon name="download"/><span>Model</span>
      </button>
    </>
  );
}

function GestureGuide() {
  const touch = useTouchScreen();
  const mouse = useMediaQuery("(any-pointer: fine)");
  const rightDrag = useEditor(rightDragAction);
  const scroll = useEditor(() => ViewState.requireAltForZoom ? "pan" : "zoom");
  const mac = isMac();
  return (
    <>
      <dl>
        {touch ? <>
          <dt>Rotate</dt><dd>Drag one finger or twist two</dd>
          <dt>Pan</dt><dd>Drag with two fingers</dd>
          <dt>Zoom</dt><dd>Pinch or spread two fingers</dd>
        </> : <>
          <dt>Rotate</dt><dd>Drag the bare board</dd>
          <dt>Pan</dt><dd><kbd>Space</kbd> + drag or middle-drag</dd>
        </>}
      </dl>
      {(!touch || mouse) && (
        <div className="board3d-preferences">
          <fieldset>
            <legend>Right-click drag</legend>
            <SegmentedControl value={rightDrag} onChange={setRightDragAction}
              options={[{value: "turn", label: "Rotate"}, {value: "pan", label: "Pan"}]}/>
            <p>{mac ? "On a trackpad, click and drag with two fingers." : "Shift + right-drag always pans."}</p>
          </fieldset>
          <fieldset>
            <legend>Scroll behavior</legend>
            <SegmentedControl value={scroll} onChange={value => {
              if (value !== scroll) toggleWheelZoomModifier();
            }} options={[{value: "zoom", label: "Zoom"}, {value: "pan", label: "Pan"}]}/>
            <p>{scroll === "pan"
              ? <>Hold <kbd>{mac ? "Option" : "Alt"}</kbd> while scrolling to zoom.</>
              : "Scroll to zoom toward the pointer."}</p>
          </fieldset>
        </div>
      )}
    </>
  );
}

function TurnHint() {
  const moved = useEditor(viewMovedYet);
  const rightDrag = useEditor(rightDragAction);
  const scrollToPan = useEditor(() => ViewState.requireAltForZoom);
  const touch = useTouchScreen();
  if (moved) return null;
  const mac = isMac();
  const drag = rightDrag === "pan"
    ? `Drag bare board to turn · ${mac ? "Two-finger click and drag" : "Right-drag"} to pan`
    : `Drag bare board or ${mac ? "two-finger click and drag" : "right-drag"} to turn · Space + drag to pan`;
  const scroll = scrollToPan ? `Scroll to pan · ${mac ? "Option" : "Alt"} + scroll to zoom` : "Scroll to zoom";
  return (
    <div className="board3d-hint">
      {touch
        ? "Drag to turn · Pinch to zoom · Two fingers to pan and twist"
        : `${drag} · ${scroll}`}
    </div>
  );
}
