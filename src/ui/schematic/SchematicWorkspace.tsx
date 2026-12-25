import {usePhoneLayout} from "../hooks/use-media-query";
import {focusWorkspace} from "../../features/schematic/workspace";
import {SchematicToolbar} from "./SchematicToolbar";
import {SchematicCanvas} from "./SchematicCanvas";
import {SchematicSelectionBar} from "./SchematicSelectionBar";
import {SchematicEmptyState} from "./SchematicEmptyState";
import {SchematicReadout, SchematicStatusHints} from "./SchematicStatus";
import {SymbolDialogHost} from "./SymbolDialog";
import {SchematicEditing} from "./SchematicEditing";
import {SimulationLayer} from "../simulation/SimulationLazy";
import "./schematic.css";

// The schematic's pane, as the board's (BoardWorkspace.tsx): its toolbar, the drawing with the
// selection bar over its bottom edge (and while there's no schematic, the ways to start one), and
// along the foot the status's hints and the pin under the pointer. On a phone the toolbar floats
// over the drawing. `focused`: of the two side by side, the one the keys go to.
export function SchematicWorkspace({focused}: {focused: boolean}) {
  const phone = usePhoneLayout();
  return (
    <section className="canvas-viewport schematic-viewport" id="schematicViewport" aria-label="Schematic" data-focused={focused}
      onPointerDownCapture={() => focusWorkspace("schematic")}>
      {!phone && <SchematicToolbar/>}
      <div className="board-stage schematic-stage">
        {phone && <SchematicToolbar/>}
        <SchematicCanvas/>
        <SimulationLayer side="schematic"/>
        <SchematicSelectionBar/>
        <SchematicEmptyState/>
      </div>
      <footer className="stage-foot">
        {!phone && <SchematicStatusHints/>}
        <SchematicReadout/>
      </footer>
      <SymbolDialogHost/>
      <SchematicEditing/>
    </section>
  );
}
