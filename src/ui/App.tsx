import {useEffect} from "react";
import {startEditor} from "../features/editor";
import {ToolState} from "../state/ToolState";
import {IconSprite} from "./components/Icon";
import {AppHeader} from "./header/AppHeader";
import {ToolRail} from "./sidebar/ToolRail";
import {ToolsSidebar} from "./sidebar/ToolsSidebar";
import {BoardWorkspace} from "./board/BoardWorkspace";
import {BoardMenus} from "./board/BoardMenus";
import {NetsSidebar} from "./nets/NetsSidebar";
import {MobileNav} from "./mobile/MobileNav";
import {Dialogs} from "./dialogs/Dialogs";
import {showDemoVideoOnFirstVisit} from "./dialogs/DemoVideoDialog";
import {offerDiscordInvite} from "./dialogs/DiscordInviteDialog";
import {layoutStore, setFocusMode, setSheet, toggleFocusMode} from "./layout/layout-store";
import {ProjectFileDrop} from "./layout/ProjectFileDrop";
import {useStore} from "./lib/store";
import {useEditor} from "./hooks/use-editor";
import {usePhoneLayout} from "./hooks/use-media-query";
import {useShortcut} from "./hooks/use-shortcut";
import {cx} from "./lib/class-names";
import {fitToScreen} from "../features/zoom";
import {WorkspaceState} from "../state/WorkspaceState";
import {SchematicState} from "../state/SchematicState";
import {SchematicWorkspace} from "./schematic/SchematicWorkspace";

// The editor's page: the header, the tool rail, the left panel (parts, wire, board), the board or
// the schematic or both side by side (the header's switch), the nets panel, and on a phone the
// bottom toolbar; the board's menus and the dialogs float over them. The rail and the panels are
// the side's in front. The editor core starts once the board's canvas is on the page (BoardCanvas
// attaches it first: children's effects run first). The board's pane is never taken off the page,
// as the core keeps its canvas: it's hidden while the schematic shows alone.
export function App() {
  useEffect(startEditor, []);
  useEffect(showDemoVideoOnFirstVisit, []);
  useEffect(offerDiscordInvite, []);
  const focusMode = useStore(layoutStore, layout => layout.focusMode);
  useFocusMode(focusMode);
  usePhoneSheets();
  const layout = useShownLayout();
  const focus = useEditor(() => WorkspaceState.focus);

  return (
    <>
      <IconSprite/>
      <AppHeader/>
      <main className={cx("app-layout", focusMode && "fullscreen-mode", layout === "split" && "is-split")} id="mainAppLayout"
        data-workspace={layout}>
        <ToolRail/>
        <ToolsSidebar/>
        {layout !== "board" && <SchematicWorkspace focused={layout === "split" && focus === "schematic"}/>}
        <BoardWorkspace hidden={layout === "schematic"} focused={layout === "split" && focus === "board"}/>
        <NetsSidebar/>
      </main>
      <MobileNav/>
      <BoardMenus/>
      <Dialogs/>
      <ProjectFileDrop/>
    </>
  );
}

// Focus mode shows the board alone: F toggles it, Escape leaves it, and it keeps the board fitted
// to the window as that's resized.
function useFocusMode(on: boolean) {
  useShortcut("f", "Focus on the board.", toggleFocusMode);
  useEffect(() => {
    document.body.classList.toggle("fullscreen-active", on);
    if (!on) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocusMode(false);
    };
    const onResize = () => fitToScreen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [on]);
}

// On a phone, picking a tool or a part closes the sheet it was picked in, so the next tap lands on
// the board (or the schematic); so does a part armed from elsewhere (saving a new custom module arms
// it), and switching sides. Turning the phone layout on or off closes it too. (Only a phone opens
// sheets.)
function usePhoneSheets() {
  const phone = usePhoneLayout();
  const tool = useEditor(() => ToolState.active);
  const schematicTool = useEditor(() => SchematicState.tool.kind === "select" ? "select" : SchematicState.tool);
  const layout = useEditor(() => WorkspaceState.layout);
  useEffect(() => setSheet(undefined), [phone, tool, schematicTool, layout]);
}

// What's shown: the schematic, the board, or both side by side, which a phone hasn't room for: it
// shows the one in front.
function useShownLayout() {
  const layout = useEditor(() => WorkspaceState.layout);
  const focus = useEditor(() => WorkspaceState.focus);
  const phone = usePhoneLayout();
  return phone && layout === "split" ? focus : layout;
}
