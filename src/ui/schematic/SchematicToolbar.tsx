import {SchematicState} from "../../state/SchematicState";
import {canRedo, canUndo, redo, undo} from "../../features/project/undo-redo";
import {primaryModifierLabel} from "../../features/shortcut-keys";
import {mirrorSchematic, rotateSchematic} from "../../features/schematic/schematic-actions";
import {setSchematicTool} from "../../features/schematic/schematic-tools";
import {fitSchematic, setSchematicTheme, toggleSchematicPinNumbers, zoomSchematicBy} from "../../features/schematic/schematic-view";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {useStore} from "../lib/store";
import {cx} from "../lib/class-names";
import {layoutStore, toggleFocusMode} from "../layout/layout-store";
import {BarButton} from "../board/BoardToolbar";
import {SchematicStatusBadge} from "./SchematicStatus";
import {SymbolPalette} from "./SymbolPalette";

// On a phone the status floats below the controls, so keep the palette with the other buttons.
export function SchematicToolbar() {
  const tool = useEditor(() => SchematicState.tool.kind);
  const has = useEditor(() => !!SchematicState.current);
  const zoom = useEditor(() => Math.round(SchematicState.zoom * 100));
  const paper = useEditor(() => SchematicState.theme === "light");
  const pinNumbers = useEditor(() => SchematicState.pinNumbers);
  const undoable = useEditor(canUndo);
  const redoable = useEditor(canRedo);
  const focusMode = useStore(layoutStore, layout => layout.focusMode);
  const phone = usePhoneLayout();
  const modifier = primaryModifierLabel();
  const placing = tool !== "select";

  return (
    <div className="status-bar schematic-bar" id="schematicBar">
      <div className={cx("status-lead", tool === "select" && "is-quiet")}>
        <SchematicStatusBadge withHints={phone}/>
        <BarButton id="schematicTurnBtn" icon="rotate" title="Turn it a quarter turn (R)" ariaLabel="Turn"
          hidden={tool !== "symbol" && tool !== "label"} onClick={() => rotateSchematic(true)}/>
        <BarButton id="schematicMirrorBtn" icon="flip" title="Mirror it (X)" ariaLabel="Mirror"
          hidden={tool !== "symbol"} onClick={mirrorSchematic}/>
        <BarButton id="schematicCancelBtn" icon="x" title="Cancel (Esc)" ariaLabel="Cancel" className="bar-btn-cancel"
          hidden={!placing} onClick={() => setSchematicTool({kind: "select"})}/>
      </div>
      {!phone && <SymbolPalette/>}
      <div className="bar-groups">
        {phone && <SymbolPalette/>}
        <div className="bar-group">
          <BarButton id="schematicUndoBtn" icon="undo" title={`Undo (${modifier}+Z)`} ariaLabel="Undo" disabled={!undoable} onClick={undo}/>
          <BarButton id="schematicRedoBtn" icon="redo" title={`Redo (${modifier}+Y or ${modifier}+Shift+Z)`} ariaLabel="Redo" disabled={!redoable} onClick={redo}/>
        </div>
        <div className="bar-group">
          <BarButton id="schematicZoomOutBtn" icon="zoom-out" title="Zoom out (-)" ariaLabel="Zoom out" onClick={() => zoomSchematicBy(-1)}/>
          <span className="zoom-level">{zoom}%</span>
          <BarButton id="schematicZoomInBtn" icon="zoom-in" title="Zoom in (+)" ariaLabel="Zoom in" onClick={() => zoomSchematicBy(1)}/>
          <BarButton id="schematicFitBtn" icon="fit" title="Show the whole schematic (0)" label="Fit" ariaLabel="Fit" disabled={!has} onClick={fitSchematic}/>
        </div>
        <div className="bar-group view-switches">
          <BarButton id="schematicPaperBtn" icon="note" title="As on paper: black on white, to print or share" label="Paper" ariaLabel="Paper"
            on={paper} onClick={() => setSchematicTheme(paper ? "dark" : "light")}/>
          <BarButton id="schematicPinNumbersBtn" icon="tag" title="Pin numbers on chips' and modules' pins" label="Pin numbers" ariaLabel="Pin numbers"
            on={pinNumbers} onClick={toggleSchematicPinNumbers}/>
          <BarButton id="schematicFocusBtn" icon="focus" title="Focus on the drawing (F)" label={focusMode ? "Exit Focus" : "Focus"} ariaLabel={focusMode ? "Exit Focus" : "Focus"}
            on={focusMode} onClick={toggleFocusMode}/>
        </div>
      </div>
    </div>
  );
}
