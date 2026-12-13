import {useEffect, useRef} from "react";
import {layoutStore, setSheet} from "../layout/layout-store";
import {useStore} from "../lib/store";
import {cx} from "../lib/class-names";
import {usePhoneLayout} from "../hooks/use-media-query";
import {ToolModes} from "./ToolModes";
import {BoardSection} from "./BoardSection";
import {BreadboardSection} from "./BreadboardSection";
import {BoardState} from "../../state/BoardState";
import {WireSection} from "./wire/WireSection";
import {ComponentsSection} from "../catalog/ComponentsSection";
import {BuildModeSheetButton} from "../build/BuildModeSheetButton";
import {useEditor} from "../hooks/use-editor";
import {WorkspaceState} from "../../state/WorkspaceState";
import {SchematicToolModes} from "../schematic/SchematicToolRail";

// The schematic uses the whole panel for parts. The board also has wire and board settings.
// On a phone Add and More open the parts and tools separately, selected by data-view.

const SHEET_TITLES = {add: "Add a part", more: "Tools and board"};
const SCHEMATIC_SHEET_TITLES = {add: "Add a part", more: "Schematic tools"};

export function ToolsSidebar() {
  const shown = useStore(layoutStore, layout => layout.sidebars.tools);
  const sheet = useStore(layoutStore, layout => layout.sheet);
  const view = useStore(layoutStore, layout => layout.controlsView);
  const phone = usePhoneLayout();
  const schematic = useEditor(() => WorkspaceState.focus === "schematic");
  const breadboard = useEditor(() => BoardState.isBreadboard);
  const sheetOpen = sheet === "add" || sheet === "more";
  const titles = schematic ? SCHEMATIC_SHEET_TITLES : SHEET_TITLES;
  const aside = useRef<HTMLElement>(null);

  // Each sheet opens at its top.
  useEffect(() => {
    if (sheetOpen && aside.current) aside.current.scrollTop = 0;
  }, [sheet, sheetOpen]);

  return (
    <aside id="controls" ref={aside} data-view={view}
      className={cx("tool-panel", !shown && "sidebar-collapsed", sheetOpen && "sheet-open")}>
      <div className="sheet-header">
        <span id="controlsSheetTitle">{titles[view ?? "more"]}</span>
        <button className="sheet-close" aria-label="Close" onClick={() => setSheet(undefined)}>✕</button>
      </div>
      {phone && (schematic ? <SchematicToolModes/> : <ToolModes/>)}
      {phone && !schematic && !breadboard && <BuildModeSheetButton/>}
      <ComponentsSection/>
      {!schematic && <><WireSection/>{breadboard ? <BreadboardSection/> : <BoardSection/>}</>}
    </aside>
  );
}
