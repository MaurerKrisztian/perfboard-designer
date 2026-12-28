import {layoutStore, setSheet} from "../layout/layout-store";
import {useStore} from "../lib/store";
import {cx} from "../lib/class-names";
import {NetsPanel} from "./NetsPanel";
import {ShortcutsLegend} from "./ShortcutsLegend";
import {BuildPanel} from "../build/BuildPanel";
import {useEditor} from "../hooks/use-editor";
import {BuildState} from "../../state/BuildState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {SchematicPanel} from "../schematic/SchematicPanel";
import {SimulationSidePanel, useSimulating} from "../simulation/SimulationLazy";

// The right panel: the board's nets (in build mode, its build guide), or while the schematic is in
// front its panel, or while the circuit runs the simulation's, then the keyboard shortcuts, folded
// away until opened. On a phone it's the Nets sheet.
export function NetsSidebar() {
  const building = useEditor(() => BuildState.on);
  const schematic = useEditor(() => WorkspaceState.focus === "schematic");
  const simulating = useSimulating();
  const shown = useStore(layoutStore, layout => layout.sidebars.nets);
  const sheetOpen = useStore(layoutStore, layout => layout.sheet === "nets");
  return (
    <aside id="shortcutsPanel" className={cx("right-sidebar tool-panel", !shown && "sidebar-collapsed", sheetOpen && "sheet-open")}>
      <div className="sheet-header">
        <span/>
        <button className="sheet-close" aria-label="Close" onClick={() => setSheet(undefined)}>✕</button>
      </div>
      {simulating ? <SimulationSidePanel/> : schematic ? <SchematicPanel/> : building ? <BuildPanel/> : <NetsPanel/>}
      <details className="shortcuts-section">
        <summary className="section-title">Keyboard shortcuts</summary>
        <ShortcutsLegend/>
      </details>
    </aside>
  );
}
