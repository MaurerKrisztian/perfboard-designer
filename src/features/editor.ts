import {Canvas} from "../state/Canvas";
import {ViewState} from "../state/ViewState";
import {applyCanvasResolution} from "./canvas-sizing";
import {redrawCanvas} from "./draw-canvas";
import {attachMouseInput} from "./select";
import {attachTouchInput} from "./board-touch";
import {attachHover} from "./hover";
import {fitToScreen, keepFitAsMarginChanges, watchDevicePixelRatio} from "./zoom";
import {listenForShortcuts} from "./shortcut-keys";
import {registerEditorShortcuts} from "./keyboard-shortcuts";
import {listenForWireDragKeys} from "./wire-drag";
import {restoreWheelZoomPreference} from "./wheel-zoom";
import {restorePartLabels} from "./part-labels";
import {restoreRatsnest} from "./ratsnest-view";
import {restoreAutorouteSettings} from "./autoroute";
import {restoreAutoplaceSettings} from "./autoplace";
import {restoreBoardStyle} from "./board-style";
import {restoreUsSymbols} from "./us-symbols";
import {trackSolderSide} from "./solder-view";
import {restoreBoard3d, trackBoard3d} from "./board-3d/board-3d";
import {trackBoardNets} from "./board-nets";
import {trackBuildMode} from "./build-mode";
import {trackSimulation} from "./simulation/simulate-mode";
import {trackSeeThrough} from "./see-through";
import {listenForPlannedPlacements} from "./parts-to-place";
import {DEFAULT_PERFBOARD_GRID} from "../project-file/board-size";
import {createDotGrid} from "./project/resize-grid";
import {startProjects} from "./project/current-project";
import {startOpeningSharedLinks} from "./project/open-shared-link";
import {startAccount} from "./account/account";
import {startSchematicEditor} from "./schematic/schematic-editor";
import {trackLayouts} from "./layouts";
import {trackBuildPosts} from "./build-posts/build-posts";

// The editor core's two entry points for the UI (src/ui/). Everything else the UI does goes through
// the functions of the feature modules, and it hears about changes through editor-events.ts.

// Hands the board's canvas, and the scrolling viewport it sits in, to the editor: it draws the
// board there and takes the mouse, pen and finger input on it. Returns a function that
// detaches the input again (the element may be replaced).
export function attachBoard(canvas: HTMLCanvasElement, viewport: HTMLElement): () => void {
  Canvas.attach(canvas, viewport);
  const detachers = [attachMouseInput(canvas), attachTouchInput(canvas), attachHover(canvas)];
  applyCanvasResolution(ViewState.zoom);
  redrawCanvas();
  return () => detachers.forEach(detach => detach());
}

let started = false;

// Starts the editor, once per page: its keyboard shortcuts, the board's first grid, then the
// project open last time (and a shared one the page was opened with), kept saved from then on,
// and in the account of whoever signed in here last.
// Then the page says so (data-editor-ready on <html>), for anything driving it in a browser to
// wait for; on the dev server, window.__perfboard shows what the editor holds (test-handle.ts).
export function startEditor() {
  if (started) return;
  started = true;
  registerEditorShortcuts();
  startSchematicEditor();
  listenForShortcuts();
  listenForWireDragKeys();
  restorePartLabels();
  restoreWheelZoomPreference();
  restoreRatsnest();
  restoreAutorouteSettings();
  restoreAutoplaceSettings();
  restoreBoardStyle();
  restoreUsSymbols();
  restoreBoard3d();
  watchDevicePixelRatio();
  keepFitAsMarginChanges();
  createDotGrid(DEFAULT_PERFBOARD_GRID.cols, DEFAULT_PERFBOARD_GRID.rows);
  trackSolderSide();
  trackBoard3d();
  trackBoardNets();
  trackLayouts();
  trackBuildMode();
  trackSimulation();
  trackSeeThrough();
  listenForPlannedPlacements();
  // Before the projects, so a first project made then is kept in the signed-in account too.
  startAccount();
  trackBuildPosts();
  startProjects();
  requestAnimationFrame(() => fitToScreen(true));
  startOpeningSharedLinks();
  redrawCanvas();
  document.documentElement.dataset.editorReady = "true";
  if (__DEV_SERVER__) void import("./test-handle").then(handle => handle.installTestHandle());
}
