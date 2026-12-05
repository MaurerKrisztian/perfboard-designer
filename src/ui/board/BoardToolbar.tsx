import {ToolState, isPlacementTool} from "../../state/ToolState";
import {ViewState} from "../../state/ViewState";
import {rotateSelectedPart} from "../../features/rotate-part";
import {cancelPlacement} from "../../features/select";
import {canRedo, canUndo, redo, undo} from "../../features/project/undo-redo";
import {fitBoard, zoomIn, zoomOut} from "../../features/zoom";
import {toggleBoard3d} from "../../features/board-3d/board-3d";
import {primaryModifierLabel} from "../../features/shortcut-keys";
import {toggleSolderSide} from "../../features/solder-view";
import {circuitViewShowing, toggleCircuitView} from "../../features/board-style";
import {togglePartLabels} from "../../features/part-labels";
import {toggleRatsnest} from "../../features/ratsnest-view";
import {Icon, IconName} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {useStore} from "../lib/store";
import {cx} from "../lib/class-names";
import {layoutStore, toggleFocusMode} from "../layout/layout-store";
import {StatusBadge} from "./StatusBadge";

// The board's toolbar: the status (with cancel, and rotate for parts that turn, while a part or
// wire is being placed), then undo and redo, zoom, and the view switches. A phone shows the
// status's hints here too; wider screens show them along the stage's foot.
export function BoardToolbar() {
  const tool = useEditor(() => ToolState.active.kind);
  const placing = useEditor(() => isPlacementTool(ToolState.active));
  const solderSide = useEditor(() => ViewState.solderSide);
  const board3d = useEditor(() => ViewState.board3d);
  const circuitView = useEditor(circuitViewShowing);
  const zoom = useEditor(() => Math.round(ViewState.zoom * 100));
  const fitMode = useEditor(() => ViewState.fitMode);
  const labels = useEditor(() => ViewState.showPartLabels);
  const ratsnest = useEditor(() => ViewState.showRatsnest);
  const undoable = useEditor(canUndo);
  const redoable = useEditor(canRedo);
  const focusMode = useStore(layoutStore, layout => layout.focusMode);
  const phone = usePhoneLayout();
  const modifier = primaryModifierLabel();

  return (
    <div className="status-bar" id="boardBar">
      {/* Nothing to say beyond what the selection bar shows in Select mode: the phone layout hides it then. */}
      <div className={cx("status-lead", tool === "select" && !solderSide && "is-quiet")} id="statusLead">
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
          <BarButton id="zoomFitBtn" icon="fit" title="Fit the whole board on screen (0)" label={fitMode && !board3d ? "100%" : "Fit"}
            on={fitMode && !board3d} onClick={() => fitBoard()}/>
        </div>
        <div className="bar-group view-switches">
          <BarButton id="board3dBtn" icon="cube" title="3D: see the board as it will look, and edit it there too (3)"
            label="3D" on={board3d} onClick={toggleBoard3d}/>
          <BarButton id="circuitViewBtn" icon="nets" title="Circuit view: every net in its own colour, to check what's connected (V)"
            label="Circuit view" on={circuitView} onClick={toggleCircuitView}/>
          <BarButton id="solderViewBtn" icon="solder" title="Solder side: the board from below, with every joint to solder (B)"
            label="Solder side" on={solderSide} onClick={toggleSolderSide}/>
          <BarButton id="toggleValuesBtn" icon="tag" title="Show part names and values" label="Labels" on={labels} onClick={togglePartLabels}/>
          <BarButton id="ratsnestBtn" icon="ratsnest" title="Ratsnest: lines for the required connections not wired yet (L)"
            label="Ratsnest" on={ratsnest} onClick={toggleRatsnest}/>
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
  // Shown beside the icon (hidden on a phone); else `ariaLabel` names it.
  label?: string;
  ariaLabel?: string;
  // A switch: shown as on, and announced as pressed.
  on?: boolean;
  className?: string;
  hidden?: boolean;
  disabled?: boolean;
}

function BarButton({id, icon, title, onClick, label, ariaLabel, on, className, hidden, disabled}: BarButtonProps) {
  return (
    <button id={id} className={cx("bar-btn", className, on && "is-on")} title={title} aria-label={ariaLabel}
      aria-pressed={on} hidden={hidden} disabled={disabled} onClick={onClick}>
      <Icon name={icon}/>
      {label && <span className="btn-text">{label}</span>}
    </button>
  );
}
