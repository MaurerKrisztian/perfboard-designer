import {useEffect, useRef} from "react";
import {layoutStore, setSheet} from "../layout/layout-store";
import {useClickOutside} from "../hooks/use-click-outside";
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
// The rail (on a phone, the bottom toolbar) opens each half separately unless pinned.

const PANEL_TITLES = {add: "Add a part", more: "Wire and board settings"};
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
  const floating = !phone && !shown && sheetOpen;
  const titles = !phone ? PANEL_TITLES : schematic ? SCHEMATIC_SHEET_TITLES : SHEET_TITLES;
  const aside = useRef<HTMLElement>(null);

  useClickOutside([aside], event => {
    // Switching between the two rail buttons already chose the next panel.
    if (!(event.target as Element).closest('[aria-controls="controls"]')) setSheet(undefined);
  }, floating);
  useEffect(() => {
    if (!floating) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector(".modal-overlay")) return;
      event.preventDefault();
      event.stopPropagation();
      setSheet(undefined);
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [floating]);

  // Each sheet opens at its top.
  useEffect(() => {
    if (sheetOpen && aside.current) aside.current.scrollTop = 0;
  }, [sheet, sheetOpen]);

  return (
    <aside id="controls" ref={aside} data-view={view}
      className={cx("tool-panel", !shown && !sheetOpen && "sidebar-collapsed", sheetOpen && "sheet-open", floating && "tools-popover")}>
      <div className="sheet-header">
        <span id="controlsSheetTitle">{titles[view ?? "more"]}</span>
        <button className="sheet-close" aria-label="Close" onClick={() => setSheet(undefined)}>✕</button>
      </div>
      {phone && (schematic ? <SchematicToolModes/> : <ToolModes/>)}
      {phone && !schematic && !breadboard && <BuildModeSheetButton/>}
      <ComponentsSection floating={floating && view === "add"}/>
      {!schematic && <><WireSection/>{breadboard ? <BreadboardSection/> : <BoardSection/>}</>}
    </aside>
  );
}
