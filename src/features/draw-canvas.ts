import {previewDot} from "./spacer-mounts";
import {boardOverhang, drawBoard, SELECTION_COLOR} from "../board-render";
import type {BoardView} from "../board-render";
import type {ProjectFile} from "../project-file/project-file";
import {Canvas} from "../state/Canvas";
import {DotState} from "../state/DotState";
import {ToolState} from "../state/ToolState";
import {ViewState} from "../state/ViewState";
import {applyCanvasResolution} from "./canvas-sizing";
import {isDragging} from "./component-drag";
import {behaviorOf} from "./tools";
import {drawWirePreview} from "./tools/wire-tool";
import {wireDragFrom, wireDragKind, wireDragRoute} from "./wire-drag";
import {setRedraw} from "./redraw-request";
import {CanvasPainter} from "./board-canvas/canvas-painter";
import {browserIcons} from "./board-canvas/browser-icons";
import {editorView} from "./board-canvas/editor-view";
import {boardSnapshot} from "./project/save-project";
import {notifyEditorChanged} from "./editor-events";
import {selectionBox} from "./box-select";
import {buildModeDrawing, drawBuildExtras, noteDrawnBoard} from "./build-guide";
import {GRID_PITCH_PX} from "../project-file/grid";
import {offBoardSpace} from "../project-file/off-board";
import {WorkspaceState} from "../state/WorkspaceState";

// The board on the page. The board renderer (src/board-render/) draws it from a snapshot of the
// editor's state as a project file, with what the editor marks on it (editorView); the active
// tool's placement preview (or a wire being dragged out) and a selection box go on top. Redrawn
// from scratch on every change, which then tells the UI (notifyEditorChanged). While the 3D board
// shows instead (src/features/board-3d/), the flat one isn't drawn: the 3D board hears of the
// change, with the same snapshot, through onRedraw, and catches up with it there. Nor is it while
// only the schematic shows (src/features/schematic/), which redraws through onRedraw too.

// One painter per canvas context, so its hole sprites are kept between redraws.
let painter: CanvasPainter | undefined;

function painterFor(ctx: CanvasRenderingContext2D): CanvasPainter {
  if (!painter || painter.ctx !== ctx) painter = new CanvasPainter(ctx);
  return painter;
}

// A part icon that finishes loading shows up at the next redraw: ask for one.
browserIcons.onLoad(() => redrawCanvas());

// Run after every redraw, with the snapshot of the board it drew. Every change to the board ends
// in one, so this is how the editor core hears about changes without each edit having to report
// itself (autosave, the nets, the solder joint count, the 3D board).
const redrawListeners: ((project: ProjectFile) => void)[] = [];

export function onRedraw(listener: (project: ProjectFile) => void) {
  redrawListeners.push(listener);
}

// Run after a redraw that changed the canvas's margin.
const marginListeners: (() => void)[] = [];

export function onBoardMarginChange(listener: () => void) {
  marginListeners.push(listener);
}

// Grows or shrinks the canvas round the board to show what parts reach past its edges and the space
// the board keeps round it for parts off it, keeping the board where it is on screen as far as
// scrolling can. Returns whether it changed. Left alone during a drag, since the canvas would jump
// under the pointer: a part dragged past the edge is cut off until it's dropped.
function fitMarginToParts(project: ProjectFile, view: BoardView): boolean {
  const parts = boardOverhang(project, view);
  const space = offBoardSpace(project.board) * GRID_PITCH_PX;
  const overhang = {
    left: Math.max(parts.left, space), top: Math.max(parts.top, space, project.board.panels ? 205 : 0),
    right: Math.max(parts.right, space), bottom: Math.max(parts.bottom, space),
  };
  const {left, top, right, bottom} = Canvas.margin;
  const same = overhang.left === left && overhang.top === top && overhang.right === right && overhang.bottom === bottom;
  if (same || isDragging()) return false;
  const boardOnScreen = () => {
    const rect = Canvas.c.getBoundingClientRect();
    return {x: rect.left + Canvas.margin.left * rect.width / Canvas.drawingWidth, y: rect.top + Canvas.margin.top * rect.height / Canvas.drawingHeight};
  };
  const before = boardOnScreen();
  Canvas.margin = overhang;
  applyCanvasResolution(ViewState.zoom);
  const after = boardOnScreen();
  Canvas.viewport.scrollLeft += after.x - before.x;
  Canvas.viewport.scrollTop += after.y - before.y;
  return true;
}

setRedraw(redrawCanvas);

export function redrawCanvas() {
  if (!Canvas.isAttached) return;
  const project = boardSnapshot();
  noteDrawnBoard(project);
  // The 3D board draws itself, and the flat one isn't drawn while only the schematic shows.
  if (ViewState.board3d || WorkspaceState.layout === "schematic") {
    for (const listener of redrawListeners) listener(project);
    notifyEditorChanged();
    return;
  }
  // Build mode draws the board as it stands at the step being built (build-guide.ts).
  const building = buildModeDrawing(project);
  const shown = building?.project ?? project;
  const view = editorView(shown, building);
  // The whole board's, so the canvas doesn't change size as parts appear step by step.
  const marginChanged = fitMarginToParts(project, view);
  const {left, top} = Canvas.margin;
  Canvas.ctx.clearRect(-left, -top, Canvas.drawingWidth, Canvas.drawingHeight);
  const boardPainter = painterFor(Canvas.ctx);
  drawBoard(boardPainter, shown, view);
  if (building) {
    if (!ViewState.solderSide) drawBuildExtras(boardPainter, building);
  } else if (ViewState.solderSide) {
    // Mirrored, as the board is (a canvas keeps text readable in there).
    boardPainter.group({flipX: Canvas.gridWidth}, () => drawPreviews(boardPainter));
  } else {
    drawPreviews(boardPainter);
  }

  for (const listener of redrawListeners) listener(project);
  notifyEditorChanged();
  if (marginChanged) for (const listener of marginListeners) listener();
}

// What the tool in hand would do, over everything: the wire being dragged out, or else the active
// tool's placement preview, then a selection box.
function drawPreviews(boardPainter: CanvasPainter) {
  const tool = ToolState.active;
  const dragFrom = wireDragFrom();
  if (dragFrom) {
    if (DotState.hoverDot && DotState.hoverDot !== dragFrom) drawWirePreview(boardPainter, wireDragRoute(DotState.hoverDot), false, wireDragKind());
  } else {
    const dot = previewDot();
    if (dot) behaviorOf(tool).drawPreview?.(tool, dot, boardPainter);
  }
  const box = selectionBox();
  if (box) {
    boardPainter.rect(box.left, box.top, box.right - box.left, box.bottom - box.top, {
      fill: "rgba(56, 189, 248, 0.08)", stroke: {paint: SELECTION_COLOR, width: 1.5, dash: [6, 4]},
    });
  }
}
