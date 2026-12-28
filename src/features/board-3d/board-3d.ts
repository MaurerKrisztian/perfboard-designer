import type {BoardEditor3d, CameraView} from "../../viewer-3d/board-editor-3d";
import type {GridPos} from "../../project-file/grid";
import {ViewState} from "../../state/ViewState";
import {DotState} from "../../state/DotState";
import {LineState} from "../../state/LineState";
import {onRedraw, redrawCanvas} from "../draw-canvas";
import {notifyEditorChanged} from "../editor-events";
import {tell} from "../ask-dialog";
import {reportUsage} from "../analytics";
import {attachBoard3dInput} from "./board-3d-input";
import {buildMarks3d, labels3d, marks3d, pinFocus3d, pinLabels3d} from "./board-3d-marks";
import {buildModeDrawing} from "../build-guide";

// The 3D board (the board bar's 3D, or 3): the board shown in 3D instead of flat, and edited there
// the same way. It's another view of the same editor, not a separate one: the tools, the
// selection, the Nets panel, undo and the shortcuts all work as they do on the flat board, because
// its clicks and drags go through the same input code (board-3d-input.ts aims them at the board)
// and every change reaches it through the redraw the flat board would have had (draw-canvas.ts),
// with what the editor marks on it (board-3d-marks.ts). The 3D side (src/viewer-3d/
// board-editor-3d.ts) is loaded the first time it's shown, so three.js stays out of the editor's
// own bundle, and kept while the page is open, so switching back is instant. Remembered between
// visits, like the circuit view. It and the flat board's other views (circuit, solder side) take
// turns: turning one on turns the others off.

const STORAGE_KEY = "board_3d";

export type Board3dStatus = "loading" | "ready" | "failed";

let editor: BoardEditor3d | undefined;
let loading: Promise<BoardEditor3d | undefined> | undefined;
// Where the UI put it on the page, while it shows.
let host: HTMLElement | undefined;
let detachInput: (() => void) | undefined;
let status: Board3dStatus = "loading";

export function board3dStatus(): Board3dStatus {
  return status;
}

export function restoreBoard3d() {
  try {
    ViewState.board3d = localStorage.getItem(STORAGE_KEY) === "true";
  } catch (e) {
    console.error("Failed to load the 3D board setting from localStorage", e);
  }
}

function remember(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, String(on));
  } catch (e) {
    console.error("Failed to save the 3D board setting to localStorage", e);
  }
}

export function setBoard3d(on: boolean) {
  if (ViewState.board3d === on) return;
  ViewState.board3d = on;
  // What was under the pointer was on the other view.
  DotState.hoverTarget = undefined;
  LineState.hoverLine = undefined;
  ViewState.hoverValue = undefined;
  if (on) {
    ViewState.solderSide = false;
    reportUsage({name: "view_3d"});
  }
  remember(on);
  redrawCanvas();
}

export function toggleBoard3d() {
  setBoard3d(!ViewState.board3d);
}

// Loads the 3D board's code and starts it, once: undefined (with the reason told) when it can't.
function loadEditor(): Promise<BoardEditor3d | undefined> {
  if (editor) return Promise.resolve(editor);
  status = "loading";
  loading ??= import("../../viewer-3d/board-editor-3d").then(module => {
    try {
      editor = module.createBoardEditor3d();
    } catch (err) {
      // Almost always WebGL: turned off, blocked, or not supported by this browser or device.
      console.error(err);
      fail("Couldn't start the 3D view", "It needs WebGL, which this browser has turned off or doesn't support: try turning on hardware acceleration in its settings, or another browser.");
      return undefined;
    }
    editor.onViewChange(notifyEditorChanged);
    // Seen from below, a jumper drawn goes on the solder side (wire-tool.ts's drawsOnSolderSide),
    // and the marks lying on the board move to that face: the tool's status says so.
    editor.onFaceChange(fromBelow => {
      ViewState.board3dFromBelow = fromBelow;
      redrawCanvas();
    });
    status = "ready";
    return editor;
  }, (err: unknown) => {
    console.error(err);
    fail("Couldn't load the 3D view", "Check your connection and try again.");
    return undefined;
  });
  return loading;
}

function fail(title: string, message: string) {
  status = "failed";
  loading = undefined;
  setBoard3d(false);
  void tell(title, message);
}

// The UI hands over the element the 3D board shows in, once it's on the page. Returns a function
// that takes it off again (the board stays loaded, for next time).
export function attachBoard3d(element: HTMLElement): () => void {
  host = element;
  void showIn(element);
  return () => {
    if (host !== element) return;
    host = undefined;
    detachInput?.();
    detachInput = undefined;
    editor?.unmount();
  };
}

async function showIn(element: HTMLElement) {
  const ready = await loadEditor();
  if (!ready || host !== element) return;
  ready.mount(element);
  detachInput = attachBoard3dInput(ready);
  // Brings it up to date with the board, and the UI with it being ready.
  redrawCanvas();
}

// Each redraw (every change ends in one) shows the board on the 3D view, if it's showing: with
// what the editor marks on it, the parts' names and the names of the pins it points at.
export function trackBoard3d() {
  onRedraw(project => {
    if (!ViewState.board3d || !editor || !host) return;
    // Build mode: the board as it stands at the step being built, its parts going in one by one.
    const building = buildModeDrawing(project);
    if (building) {
      const marks = buildMarks3d(building);
      editor.show(building.project, marks, labels3d(building.project, marks));
      return;
    }
    const marks = marks3d(project);
    const focus = pinFocus3d(project);
    editor.show(project, marks, labels3d(project, marks, focus), pinLabels3d(project, focus));
  });
}

function shown(): BoardEditor3d | undefined {
  return ViewState.board3d && host ? editor : undefined;
}

/** What a running circuit is shown on while the 3D board shows (src/features/simulation/). */
export function liveBoard3d(): BoardEditor3d["live"] | undefined {
  return shown()?.live;
}

// --- The camera dock and the like ---

// The whole board from one of the preset views (or as it's seen now).
export function show3dFrom(view?: CameraView) {
  shown()?.showWhole(view);
}

export function current3dView(): CameraView | undefined {
  return shown()?.currentView();
}

// The board as it's seen now, as a PNG.
export function saveBoard3dScreenshot() {
  const view = shown();
  if (!view) return;
  const link = document.createElement("a");
  link.download = "perfboard-3d.png";
  link.href = view.screenshot();
  link.click();
  reportUsage({name: "export", export_format: "3d_png"});
}

// The board as a .glb model, for other 3D programs.
export async function exportBoard3dModel() {
  const view = shown();
  if (!view) return;
  try {
    const url = URL.createObjectURL(await view.exportModel());
    const link = document.createElement("a");
    link.download = "perfboard-3d.glb";
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    reportUsage({name: "export", export_format: "3d_model"});
  } catch (e) {
    console.error(e);
    void tell("Couldn't export the 3D model", "Something went wrong making the file.");
  }
}

// Where a hole, or a part's middle, is on the page while the 3D board shows (for test-handle.ts).
export function board3dHoleToScreen(at: GridPos): {x: number; y: number} | undefined {
  return shown()?.holeToScreen(at);
}

export function board3dPartToScreen(ref: string): {x: number; y: number} | undefined {
  return shown()?.partToScreen(ref);
}
