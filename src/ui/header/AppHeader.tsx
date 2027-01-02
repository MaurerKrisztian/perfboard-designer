import {Icon} from "../components/Icon";
import {Menu, MenuBar, MenuCheckbox, MenuControl, MenuDivider, MenuItem, MenuLink} from "./Menu";
import {ProjectBuildMenu} from "./ProjectBuildMenu";
import {ProjectNameButton} from "./ProjectNameButton";
import {AccountButton} from "./AccountButton";
import {AssistantButton} from "../assistant/Assistant";
import {openDialog} from "../dialogs/dialog-store";
import {openProjectsDialog} from "../dialogs/ProjectsDialog";
import {openVideoDialog} from "../dialogs/open-video-dialog";
import {DISCORD_INVITE_URL} from "../dialogs/DiscordInviteDialog";
import {layoutStore, toggleFocusMode, toggleSidebar} from "../layout/layout-store";
import {cx} from "../lib/class-names";
import {useStore} from "../lib/store";
import {pickFile} from "../lib/pick-file";
import {open3dView} from "../../features/open-3d-view";
import {saveProjectToFile} from "../../features/project/save-project";
import {downloadAsImage, downloadAsSvg} from "../../features/project/save-image";
import {importProjectFile} from "../../features/project/current-project";
import {BUILDS_SITE} from "../../features/project/hosted-project";
import {PUBLISHING} from "../../features/build-posts/build-posts";
import {openPublishDialog} from "../posts/PublishDialog";
import {exportCustomParts, importCustomParts} from "../../features/project/custom-parts-library";
import {hasConsentSettings, openConsentSettings} from "../lib/consent-settings";
import {reportUsage} from "../../features/analytics";
import {DescriptionState} from "../../state/DescriptionState";
import {toggleWheelZoomModifier} from "../../features/wheel-zoom";
import {isMac} from "../../features/shortcut-keys";
import {toggleUsSymbols} from "../../features/us-symbols";
import {ViewState} from "../../state/ViewState";
import {toggleBoard3d} from "../../features/board-3d/board-3d";
import {showBoardView} from "../../features/board-style";
import {useEditor} from "../hooks/use-editor";
import {toggleBuildMode} from "../../features/build-mode";
import {BuildState} from "../../state/BuildState";
import {importNetlistFromFile, importSources} from "../integrations/import-netlist";
import {WorkspaceSwitch} from "./WorkspaceSwitch";
import {SimulateButton} from "../simulation/SimulateButton";
import {ProgramButton} from "../program/ProgramButton";
import {toggleSimulation} from "../../features/simulation/simulate-mode";
import {SimulationState} from "../../features/simulation/simulation-state";
import {SchematicState} from "../../state/SchematicState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {downloadSchematicPng, downloadSchematicSvg} from "../../features/schematic/schematic-export";
import {showWorkspace} from "../../features/schematic/workspace";
import {switchLayout} from "../../features/layouts";
import {LayoutState} from "../../state/LayoutState";
import type {LayoutKind} from "../../project-file/layouts";

// Picks a project file and opens it as a new project, named after the file.
export async function importProjectFromFile() {
  const file = await pickFile();
  if (!file) return;
  reportUsage({name: "import_project", import_from: "picker"});
  importProjectFile(await file.text(), file.name);
}

async function importPartsFromFile() {
  const file = await pickFile(".json,application/json");
  if (file) await importCustomParts(file);
}

export function AppHeader() {
  return (
    <header className="app-header">
      <a className="brand-logo" href="../" title="Back to the Perfboard Designer home page">
        {/* A copper pad, the ring a lead is soldered to, with the shine of fresh solder. */}
        <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="14" cy="14" r="11" className="brand-mark-copper"/>
          <path d="M6.5 10.5a8.5 8.5 0 0 1 6-5.6" className="brand-mark-shine"/>
          <circle cx="14" cy="14" r="4.5" className="brand-mark-hole"/>
        </svg>
        <span className="brand-title">Perfboard Designer</span>
      </a>

      <MenuBar>
        {menu => (
          <>
            <Menu label="File" control={menu}>
              <MenuItem onClick={() => openProjectsDialog(true)}>New Project...</MenuItem>
              <MenuItem onClick={() => openProjectsDialog(false)}>Open Project...</MenuItem>
              <MenuItem onClick={() => openDialog({kind: "examples"})}>Open Example Project...</MenuItem>
              <MenuItem onClick={() => void importProjectFromFile()}>Import Project from File...</MenuItem>
              <MenuItem onClick={() => void importNetlistFromFile()}>Import {importSources()} Netlist...</MenuItem>
              <MenuDivider/>
              <MenuItem onClick={saveProjectToFile}>Save Project to File...</MenuItem>
              <MenuItem onClick={() => openDialog({kind: "share"})}>Share Link...</MenuItem>
              {PUBLISHING && <MenuItem onClick={() => openPublishDialog("menu")}>Publish Build...</MenuItem>}
              {PUBLISHING && <MenuItem onClick={() => openDialog({kind: "my-builds"})}>My Builds...</MenuItem>}
              <MenuItem onClick={() => openDialog({kind: "description"})}>Description...</MenuItem>
              <MenuDivider/>
              <MenuItem onClick={() => void downloadAsImage()}>Download Image</MenuItem>
              <MenuItem onClick={() => void downloadAsSvg()}>Download SVG</MenuItem>
              <SchematicDownloads/>
              <MenuItem onClick={() => openDialog({kind: "export-pdf"})}>Export PDF...</MenuItem>
              <MenuItem onClick={openVideoDialog}>Make Video...</MenuItem>
              <MenuDivider/>
              <MenuItem onClick={() => openDialog({kind: "part-list"})}>Component List...</MenuItem>
              <MenuDivider/>
              <MenuItem onClick={() => void exportCustomParts()}>Export Custom Parts...</MenuItem>
              <MenuItem onClick={() => void importPartsFromFile()}>Import Custom Parts...</MenuItem>
            </Menu>
            <ViewMenu control={menu}/>
            <Menu label="Help" control={menu}>
              <MenuItem onClick={() => openDialog({kind: "demo-video"})}>Demo Video...</MenuItem>
              <MenuLink href="../guide/">User Guide</MenuLink>
              <MenuLink href="../examples/">Example Circuits</MenuLink>
              <MenuLink href="../learn/">Layout &amp; Soldering Guides</MenuLink>
              <MenuLink href="../mcp-server/">Design with AI (MCP)</MenuLink>
              {BUILDS_SITE && <MenuLink href={BUILDS_SITE}>Community Builds</MenuLink>}
              <MenuDivider/>
              <MenuLink href={DISCORD_INVITE_URL} onClick={() => reportUsage({name: "discord_join", opened_by: "help"})}>
                Join the Discord
              </MenuLink>
              <MenuLink href="https://github.com/MaurerKrisztian/perfboard-designer/issues">Report a Bug</MenuLink>
              <MenuLink href="../terms/">Simulator Terms</MenuLink>
              <MenuLink href="../privacy/">Privacy Policy</MenuLink>
              {hasConsentSettings() && <MenuItem onClick={openConsentSettings}>Cookie Settings...</MenuItem>}
            </Menu>
            <ProjectNameButton/>
            {PUBLISHING && <ProjectBuildMenu control={menu}/>}
          </>
        )}
      </MenuBar>

      <div className="header-actions">
        <WorkspaceSwitch/>
        <SimulateButton/>
        <ProgramButton/>
        {!!__PERFBOARD_AI_URL__ && <AssistantButton/>}
        <DescriptionButton/>
        <button className="btn btn-quiet" title="Share this board" onClick={() => openDialog({kind: "share"})}>
          <Icon name="link"/><span className="btn-label">Share</span>
        </button>
        <Board3dButton/>
        <AccountButton/>
      </div>
    </header>
  );
}

// The board in 3D, edited there too, or back to the layout, the normal view: says where it takes
// you.
function Board3dButton() {
  const board3d = useEditor(() => ViewState.board3d);
  return (
    <button id="open3dViewBtn" className="btn-accent" aria-pressed={board3d}
      title={board3d ? "Back to the layout, the normal view" : "See the board in 3D, and edit it there too (3)"}
      onClick={() => showBoardView(board3d ? "layout" : "3d")}>
      <Icon name={board3d ? "board" : "cube"}/><span className="btn-label">{board3d ? "Layout view" : "3D view"}</span>
    </button>
  );
}

// Always there, as the way to write one. On a board that has one it says so, in copper, so whoever
// opens one sent to them sees there's something to read: on a phone, the icon's colour is all it has.
function DescriptionButton() {
  const hasDescription = useEditor(() => !!DescriptionState.current);
  return (
    <button id="descriptionBtn" className={cx("btn btn-quiet", hasDescription && "has-description")}
      title={hasDescription ? "What this board is and how it works" : "Say what this board is and how it works"}
      onClick={() => openDialog({kind: "description"})}>
      <Icon name="note"/><span className="btn-label">{hasDescription ? "Description" : "Add description"}</span>
    </button>
  );
}

// The schematic as a picture, when the project has one.
function SchematicDownloads() {
  const has = useEditor(() => !!SchematicState.current);
  if (!has) return null;
  return (
    <>
      <MenuItem onClick={downloadSchematicPng}>Download Schematic Image</MenuItem>
      <MenuItem onClick={downloadSchematicSvg}>Download Schematic SVG</MenuItem>
    </>
  );
}

// The project's sides: the schematic, the breadboard, the board, or the schematic beside one of them.
function WorkspaceMenuItems() {
  const layout = useEditor(() => WorkspaceState.layout);
  const built = useEditor(() => LayoutState.active);
  const showBuild = (kind: LayoutKind) => {
    switchLayout(kind);
    showWorkspace("board");
  };
  return (
    <>
      <MenuCheckbox id="showSchematicMenuBtn" checked={layout === "schematic"} onClick={() => showWorkspace("schematic")}>Schematic</MenuCheckbox>
      <MenuCheckbox id="showBreadboardMenuBtn" checked={layout === "board" && built === "breadboard"} onClick={() => showBuild("breadboard")}>Breadboard</MenuCheckbox>
      <MenuCheckbox id="showBoardMenuBtn" checked={layout === "board" && built === "board"} onClick={() => showBuild("board")}>Board</MenuCheckbox>
      <MenuCheckbox id="showSplitMenuBtn" checked={layout === "split"} onClick={() => showWorkspace("split")}>
        Schematic and {built === "breadboard" ? "Breadboard" : "Board"} Side by Side
      </MenuCheckbox>
    </>
  );
}

function Board3dMenuItem() {
  const board3d = useEditor(() => ViewState.board3d);
  return <MenuCheckbox id="toggleBoard3dBtn" checked={board3d} onClick={toggleBoard3d}>3D Board</MenuCheckbox>;
}

function BuildModeMenuItem() {
  const building = useEditor(() => BuildState.on);
  return <MenuCheckbox id="toggleBuildModeBtn" checked={building} onClick={toggleBuildMode}>Build Mode</MenuCheckbox>;
}

function SimulateMenuItem() {
  const on = useEditor(() => SimulationState.on);
  return <MenuCheckbox id="toggleSimulationBtn" checked={on} onClick={toggleSimulation}>Simulate the Circuit</MenuCheckbox>;
}

function UsSymbolsMenuItem() {
  const usSymbols = useEditor(() => ViewState.usSymbols);
  return <MenuCheckbox id="toggleUsSymbolsBtn" checked={usSymbols} onClick={toggleUsSymbols}>US (ANSI) Symbols</MenuCheckbox>;
}

function ViewMenu({control}: {control: MenuControl}) {
  const requireAlt = useEditor(() => ViewState.requireAltForZoom);
  const {sidebars, focusMode} = useStore(layoutStore, layout => layout);
  return (
    <Menu label="View" control={control} className="menu view-menu">
      <WorkspaceMenuItems/>
      <MenuDivider/>
      <MenuItem id="toggleFullscreenBtn" onClick={toggleFocusMode}>{focusMode ? "Exit Fullscreen" : "Fullscreen"}</MenuItem>
      <Board3dMenuItem/>
      <MenuItem onClick={() => void open3dView()}>3D Viewer (Full Window)</MenuItem>
      <SimulateMenuItem/>
      <BuildModeMenuItem/>
      <UsSymbolsMenuItem/>
      <MenuDivider/>
      <MenuCheckbox id="toggleWheelZoomModifier" checked={requireAlt} onClick={toggleWheelZoomModifier}>
        Scroll to Pan ({isMac() ? "Option" : "Alt"} + Scroll to Zoom)
      </MenuCheckbox>
      <MenuCheckbox id="toggleSidebarBtn" checked={sidebars.tools} onClick={() => toggleSidebar("tools")}>Pin Tools Sidebar</MenuCheckbox>
      <MenuCheckbox id="toggleShortcutsBtn" checked={sidebars.nets} onClick={() => toggleSidebar("nets")}>Nets &amp; Shortcuts</MenuCheckbox>
    </Menu>
  );
}
