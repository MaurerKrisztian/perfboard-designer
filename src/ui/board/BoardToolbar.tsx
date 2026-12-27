import {ToolState, isPlacementTool} from "../../state/ToolState";
import {SelectionState} from "../../state/SelectionState";
import {ViewState} from "../../state/ViewState";
import {rotateSelectedPart} from "../../features/rotate-part";
import {cancelPlacement} from "../../features/select";
import {canRedo, canUndo, redo, undo} from "../../features/project/undo-redo";
import {fitBoard, zoomIn, zoomOut} from "../../features/zoom";
import {primaryModifierLabel} from "../../features/shortcut-keys";
import {BoardViewName, showBoardView, shownBoardView} from "../../features/board-style";
import {togglePartLabels} from "../../features/part-labels";
import {toggleSeeThroughAll} from "../../features/see-through";
import {SeeThroughState} from "../../state/SeeThroughState";
import {toggleBuildMode} from "../../features/build-mode";
import {BuildState} from "../../state/BuildState";
import {BoardState} from "../../state/BoardState";
import {Icon, IconName} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {useStore} from "../lib/store";
import {cx} from "../lib/class-names";
import {layoutStore, toggleFocusMode} from "../layout/layout-store";
import {StatusBadge} from "./StatusBadge";

// The board's views, as the picker lists them: the layout first, the normal view to come back to.
const VIEWS: {view: BoardViewName; id: string; icon: IconName; label: string; title: string; badge?: string}[] = [
  {view: "layout", id: "layoutViewBtn", icon: "board", label: "Layout", title: "Layout: the board as you lay it out, the normal view"},
  {view: "circuit", id: "circuitViewBtn", icon: "nets", label: "Circuit view", title: "Circuit view: every net in its own colour, to check what's connected (V)"},
  {view: "solder", id: "solderViewBtn", icon: "solder", label: "Solder side", title: "Solder side: the board from below, with every joint to solder, to wire it there (B)"},
  {view: "3d", id: "board3dBtn", icon: "cube", label: "3D", title: "3D: see the board as it will look, and edit it there too (3)"},
];

// The board's toolbar: the status (with cancel, and rotate for parts that turn, while a part or
// wire is being placed), then undo and redo, zoom, the view picker (the layout, the circuit view,
// the solder side or 3D), and build mode, the labels and focus switches. A phone shows the status's hints here
// too; wider screens show them along the stage's foot.
export function BoardToolbar() {
  const tool = useEditor(() => ToolState.active.kind);
  const placing = useEditor(() => isPlacementTool(ToolState.active));
  const solderSide = useEditor(() => ViewState.solderSide);
  // With something selected the selection bar says what; else the solder side says how to use it.
  const quiet = useEditor(() => ToolState.active.kind === "select" && (!ViewState.solderSide || SelectionState.current !== undefined || SelectionState.adding));
  const board3d = useEditor(() => ViewState.board3d);
  const shownView = useEditor(shownBoardView);
  const zoom = useEditor(() => Math.round(ViewState.zoom * 100));
  const fitMode = useEditor(() => ViewState.fitMode);
  const labels = useEditor(() => ViewState.showPartLabels);
  const seeThrough = useEditor(() => SeeThroughState.all);
  const building = useEditor(() => BuildState.on);
  // A breadboard has no solder side, and no build guide.
  const breadboard = useEditor(() => BoardState.isBreadboard);
  const undoable = useEditor(canUndo);
  const redoable = useEditor(canRedo);
  const focusMode = useStore(layoutStore, layout => layout.focusMode);
  const phone = usePhoneLayout();
  const modifier = primaryModifierLabel();

  return (
    <div className="status-bar" id="boardBar">
      {/* Nothing to say beyond what the selection bar shows in Select mode: narrow panes hide it then. */}
      <div className={cx("status-lead", quiet && "is-quiet")} id="statusLead">
        <StatusBadge withHints={phone}/>
        <BarButton id="rotateToolBtn" icon="rotate" title="Rotate the part before placing it (R)" ariaLabel="Rotate"
          hidden={tool !== "ic" && tool !== "advanced-component"} onClick={rotateSelectedPart}/>
        <BarButton id="cancelToolBtn" icon="x" title="Cancel (Esc)" ariaLabel="Cancel" className="bar-btn-cancel"
          hidden={!placing} onClick={cancelPlacement}/>
      </div>
      <div className="bar-groups">
        <div className="bar-group">
          <BarButton id="backBtn" icon="undo" title={`Undo (${modifier}+Z)`} ariaLabel="Undo" disabled={!undoable} onClick={undo}/>
          <BarButton id="forwardBtn" icon="redo" title={`Redo (${modifier}+Y or ${modifier}+Shift+Z)`} ariaLabel="Redo" disabled={!redoable} onClick={redo}/>
        </div>
        <div className="bar-group">
          <BarButton id="zoomOutBtn" icon="zoom-out" title="Zoom out (-)" ariaLabel="Zoom out" onClick={zoomOut}/>
          {!board3d && <span id="zoomLevelText" className="zoom-level">{zoom}%</span>}
          <BarButton id="zoomInBtn" icon="zoom-in" title="Zoom in (+)" ariaLabel="Zoom in" onClick={zoomIn}/>
          <BarButton id="zoomFitBtn" icon="fit" title={fitMode && !board3d ? "Back to 100% (0)" : "Fit the whole board on screen (0)"}
            label={fitMode && !board3d ? "100%" : "Fit"}
            on={fitMode && !board3d} onClick={() => fitBoard()}/>
        </div>
        <div className="bar-group view-picker" role="radiogroup" aria-label="View">
          {VIEWS.filter(({view}) => !breadboard || view !== "solder").map(({view, id, icon, label, title, badge}) => (
            <BarButton key={view} id={id} icon={icon} title={title} label={label} badge={badge} radio on={shownView === view}
              // The view showing, clicked again: back to the layout.
              onClick={() => showBoardView(shownView === view ? "layout" : view)}/>
          ))}
        </div>
        <div className="bar-group view-switches">
          <BarButton id="buildModeBtn" icon="iron" title="Build mode: the board a step at a time as you build it, ticking off each part (G)"
            label={building ? "Building" : "Build"} on={building} hidden={breadboard} onClick={toggleBuildMode}/>
          <BarButton id="toggleValuesBtn" icon="tag" title="Show part names and values" label="Labels" on={labels} onClick={togglePartLabels}/>
          <BarButton id="seeThroughBtn" icon="see-through" title="See through chips and modules, to work on what's under them: click one by its pins or edge, drag it by its edge (X)"
            label="See through" on={seeThrough} hidden={solderSide || building} onClick={toggleSeeThroughAll}/>
          <BarButton id="canvasFullscreenTrigger" icon="focus" title="Focus on the board (F)" label={focusMode ? "Exit Focus" : "Focus"}
            on={focusMode} onClick={toggleFocusMode}/>
        </div>
      </div>
    </div>
  );
}

interface BarButtonProps {
  id: string;
  icon: IconName;
  title: string;
  onClick: () => void;
  // Shown beside the icon when space allows; else `ariaLabel` names it.
  label?: string;
  ariaLabel?: string;
  // A switch: shown as on, and announced as pressed.
  on?: boolean;
  className?: string;
  hidden?: boolean;
  disabled?: boolean;
  // A tag on its corner, for a new feature people should spot ("New").
  badge?: string;
  // One of a set picked one at a time (the views): announced as checked, not pressed.
  radio?: boolean;
}

export function BarButton({id, icon, title, onClick, label, ariaLabel, on, className, hidden, disabled, badge, radio}: BarButtonProps) {
  return (
    <button id={id} className={cx("bar-btn", className, on && "is-on", badge && "has-badge")} title={title} aria-label={ariaLabel ?? label}
      role={radio ? "radio" : undefined} aria-checked={radio ? !!on : undefined} aria-pressed={radio ? undefined : on}
      hidden={hidden} disabled={disabled} onClick={onClick}>
      <Icon name={icon}/>
      {label && <span className="btn-text">{label}</span>}
      {badge && <span className="corner-badge">{badge}</span>}
    </button>
  );
}
