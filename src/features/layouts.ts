import {panelAt, panelCuts} from "../project-file/panels";
import {cornerHole} from "../project-file/mounting-holes";
import {mountDot} from "./spacer-mounts";
import {DEFAULT_APPEARANCES} from "../project-file/board-appearance";
import {HistoryState} from "../state/HistoryState";
import type {Part} from "../interfaces/placed-part.interface";
import type {IDot} from "../interfaces/dot.interface";
import {BoardState} from "../state/BoardState";
import {Canvas} from "../state/Canvas";
import {DotState} from "../state/DotState";
import {LineState} from "../state/LineState";
import {PartState} from "../state/PartState";
import {ViewState} from "../state/ViewState";
import {SelectionState} from "../state/SelectionState";
import {SeeThroughState} from "../state/SeeThroughState";
import {NetHighlightState} from "../state/NetHighlightState";
import {AutorouteState} from "../state/AutorouteState";
import {AutoplaceState} from "../state/AutoplaceState";
import {GridConfig} from "../state/GridConfig";
import {HeldLayout, LayoutContents, LayoutState} from "../state/LayoutState";
import type {LayoutEntries, LayoutKind} from "../project-file/layouts";
import {GridPos, gridToPx, toGridPos} from "../project-file/grid";
import {offBoardSpace} from "../project-file/off-board";
import {breadboardBoard, BreadboardSize, DEFAULT_BREADBOARD_SIZE} from "../project-file/breadboard";
import {makeDotGrid} from "./project/resize-grid";
import {dotPositionKey} from "./dot-lookup";
import {lineFromWire, partFromEntry} from "./project/board-entries";
import {activeLayout} from "./project/save-project";
import {applyCanvasResolution} from "./canvas-sizing";
import {setBoardSetup} from "./board-type";
import {resetInteraction} from "./reset-interaction";
import {requestRedraw} from "./redraw-request";
import {applyPartFacts, factsFor, partFacts, sameFacts} from "./part-facts";
import {reportUsage} from "./analytics";
import {onRedraw} from "./draw-canvas";

// The project's two layouts in the editor: its board (a perfboard or stripboard) and its breadboard
// (src/project-file/layouts.ts), the same circuit built two ways. One is edited at a time: its
// board, holes, wires and parts are spread over the editor's state (BoardState, Canvas, DotState,
// LineState, PartState) as they've always been, so every tool, the drawing, the nets and the checks
// work on whichever it is without knowing there's another; the other waits in LayoutState.held, as
// the same live objects, so the undo history still holds when it's back. Switching keeps the
// selected parts selected (the same parts, by identity) and each layout's own zoom and scroll.
//
// A part on both is one part: its ref, value, colour and pin names, changed on the layout being
// edited, follow on the other (syncHeldParts()), and a part placed on either gets a ref no part on
// the other has (projectRefsBesides()).

const STORAGE_KEY = "layout";

// Whether the layout open has nothing on it: no part, wire or note.
export const isBoardEmpty = () => !PartState.parts.length && !LineState.lines.length && !DotState.dots.some(dot => dot.description);

// The layout to open projects on: the one shown last.
export function rememberedLayout(): LayoutKind {
  try {
    return localStorage.getItem(STORAGE_KEY) === "breadboard" ? "breadboard" : "board";
  } catch {
    return "board";
  }
}

function rememberLayout(kind: LayoutKind) {
  try {
    localStorage.setItem(STORAGE_KEY, kind);
  } catch (e) {
    console.error("Failed to save the layout shown to localStorage", e);
  }
}

// A layout's live objects from its entries in a project file (all read and checked already): its
// grid of dots, its notes, a stripboard's cuts, its wires and parts pinned to those dots.
export function layoutFromEntries(entries: LayoutEntries): LayoutContents {
  const {board} = entries;
  const space = offBoardSpace(board);
  const breadboard = board.type === "breadboard" ? board : {size: DEFAULT_BREADBOARD_SIZE};
  const dots = makeDotGrid(board.cols, board.rows, undefined, space, board.type === "breadboard" ? board : undefined);
  const index = new Map<string, IDot>();
  for (const dot of dots) index.set(dotPositionKey(dot.x, dot.y), dot);
  const dotAt = ([col, row]: GridPos): IDot => index.get(dotPositionKey(gridToPx(col), gridToPx(row))) as IDot;
  for (const pad of entries.pads) dotAt(pad.at).description = pad.note;
  if (board.panels) for (const dot of dots) if (!dot.offBoard && !panelAt(board.panels, toGridPos(dot))) dot.noHole = true;
  for (const at of panelCuts(board)) dotAt(at).cut = true;
  const parts: Part[] = [
    ...entries.placedIcs.map(entry => partFromEntry({kind: "ic", entry}, dotAt)),
    ...entries.placedStandardComponents.map(entry => partFromEntry({kind: "standard-component", entry}, dotAt)),
    ...entries.placedAdvancedComponents.map(entry => {
      const mount = entry.cornerMount && cornerHole(board, entry.at);
      return partFromEntry({kind: "advanced-component", entry}, mount ? () => mountDot(mount) : dotAt);
    }),
  ];
  return {
    setup: {
      ...(board.panels ? {panels: board.panels} : {}),
      type: board.type, strips: board.type === "stripboard" ? board.strips : "horizontal",
      appearances: board.type !== "breadboard" && board.appearance
        ? {...DEFAULT_APPEARANCES, [board.type]: board.appearance} : DEFAULT_APPEARANCES,
    },
    breadboard,
    offBoardSpace: space,
    ...(board.type !== "breadboard" && board.holeNames ? {holeNames: board.holeNames} : {}),
    gridWidth: board.cols * GridConfig.dotSpace,
    gridHeight: board.rows * GridConfig.dotSpace,
    dots,
    lines: entries.wires.map(wire => lineFromWire(wire, dotAt)),
    parts,
  };
}

// An empty breadboard, for a project that's never had one.
export function emptyBreadboardLayout(size: BreadboardSize = DEFAULT_BREADBOARD_SIZE): LayoutContents {
  return layoutFromEntries({board: breadboardBoard(size), pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: []});
}

// Makes `layout` the one being edited, as it is: no history recorded or cleared, nothing redrawn.
export function putLayout(layout: LayoutContents) {
  setBoardSetup(layout.setup);
  BoardState.breadboard = layout.breadboard;
  BoardState.offBoardSpace = layout.offBoardSpace;
  BoardState.holeNames = layout.holeNames;
  Canvas.gridWidth = layout.gridWidth;
  Canvas.gridHeight = layout.gridHeight;
  DotState.dots = layout.dots;
  DotState.hoverTarget = undefined;
  LineState.lines = layout.lines;
  LineState.hoverLine = undefined;
  PartState.parts = layout.parts;
  SeeThroughState.hovered = undefined;
  ViewState.hoverValue = undefined;
  if (Canvas.isAttached) applyCanvasResolution(ViewState.zoom);
}

// Resize swaps whole grids. Older undo entries still point to the original live objects.
export function replaceLayout(layout: LayoutContents, record = true) {
  resetInteraction();
  const change = {type: "set", kind: "layout", from: activeLayout(), to: layout} as const;
  if (record) HistoryState.record(change);
  putLayout(layout);
  if (layout.setup.type !== "breadboard" && AutoplaceState.destinations.size) {
    const letters = new Set(layout.setup.panels?.map(p => p.id));
    AutoplaceState.destinations = new Map([...AutoplaceState.destinations].filter(([, id]) => letters.has(id)));
  }
  NetHighlightState.current = undefined;
  AutorouteState.last = undefined;
  AutoplaceState.last = undefined;
  return change;
}

// Opening a project also resets any view specific to the previous layout.
export function openLayouts(board: LayoutContents, breadboard: LayoutContents | undefined, kind: LayoutKind) {
  LayoutState.active = kind;
  if (kind === "breadboard") {
    putLayout(breadboard ?? emptyBreadboardLayout());
    LayoutState.held = board;
  } else {
    putLayout(board);
    LayoutState.held = breadboard;
  }
  for (const listener of switchListeners) listener(kind);
}

// The layout waiting while the other one is edited, captured with where it was looked at.
function heldFromActive(): HeldLayout {
  const viewport = Canvas.isAttached ? Canvas.viewport : undefined;
  return {
    ...activeLayout(),
    view: {zoom: ViewState.zoom, fitMode: ViewState.fitMode, wheelPan: viewport?.classList.contains("wheel-pan") ?? false,
      scrollLeft: viewport?.scrollLeft ?? 0, scrollTop: viewport?.scrollTop ?? 0},
  };
}

// Listeners told when the layout being edited changes (the board's views, the 3D board).
const switchListeners: ((kind: LayoutKind) => void)[] = [];

export function onLayoutSwitch(listener: (kind: LayoutKind) => void) {
  switchListeners.push(listener);
}

// Edits the other layout: the board or the breadboard (an empty one, the first time). The selected
// parts stay selected where they're on it too; placing a part or drawing a wire is put down, the
// pointer's marks cleared. Each layout keeps its own zoom and scroll; one never seen before is
// fitted to the screen.
export function switchLayout(kind: LayoutKind) {
  if (LayoutState.active === kind) return;
  const selected = new Set(SelectionState.parts.map(part => part.instanceId));
  resetInteraction();
  const leaving = heldFromActive();
  const coming: HeldLayout = LayoutState.held ?? emptyBreadboardLayout();
  LayoutState.held = leaving;
  LayoutState.active = kind;
  putLayout(coming);
  NetHighlightState.current = undefined;
  AutorouteState.last = undefined;
  AutoplaceState.last = undefined;
  const parts = PartState.parts.filter(part => selected.has(part.instanceId));
  if (parts.length) SelectionState.select(parts, []);
  rememberLayout(kind);
  for (const listener of switchListeners) listener(kind);
  restoreView(coming.view);
  reportUsage({name: "layout", layout_shown: kind});
  requestRedraw();
}

// Where the layout coming back was looked at, else the whole of it.
function restoreView(view: HeldLayout["view"]) {
  if (!Canvas.isAttached) return;
  if (!view || view.fitMode) {
    // Once the page has the new board's size: fitted to it.
    ViewState.fitMode = false;
    void import("./zoom").then(({fitToScreen}) => requestAnimationFrame(() => fitToScreen(true)));
    return;
  }
  Canvas.viewport.classList.toggle("wheel-pan", view.wheelPan);
  ViewState.zoom = view.zoom;
  ViewState.fitMode = false;
  applyCanvasResolution(ViewState.zoom);
  requestAnimationFrame(() => {
    Canvas.viewport.scrollLeft = view.scrollLeft;
    Canvas.viewport.scrollTop = view.scrollTop;
  });
}

// The parts on the layout not being edited.
export function heldParts(): Part[] {
  return LayoutState.held?.parts ?? [];
}

// Prefer the active instance when a part is mounted on both layouts.
export function mountedPart(id: string): Part | undefined {
  return PartState.parts.find(part => part.instanceId === id) ?? heldParts().find(part => part.instanceId === id);
}

// A part's twin: the same part (its identity) on the other layout, if it's there too.
export function twinOf(part: Part): Part | undefined {
  const active = PartState.parts.includes(part);
  const others = active ? heldParts() : PartState.parts;
  return others.find(other => other.instanceId === part.instanceId && other.kind === part.kind);
}

// The refs taken anywhere in the project but by part `id` itself: the parts on both layouts.
export function projectRefsBesides(id?: string): string[] {
  return [...PartState.parts, ...heldParts()].filter(part => part.instanceId !== id).map(part => part.ref);
}

// The parts on the layout waiting take the facts their twins have on the one being edited: a ref,
// value, colour or pin names changed here. Nothing recorded: the change made here was (or isn't
// undone), and undoing it puts both back (undo-redo.ts). Returns whether anything changed.
export function syncHeldParts(): boolean {
  const held = heldParts();
  if (!held.length) return false;
  const here = new Map(PartState.parts.map(part => [part.instanceId, part]));
  let changed = false;
  for (const twin of held) {
    const part = here.get(twin.instanceId);
    if (!part || part.kind !== twin.kind) continue;
    // As the twin takes them: its own package where they're the same part.
    const facts = factsFor(twin, partFacts(part));
    if (sameFacts(partFacts(twin), facts)) continue;
    applyPartFacts(twin, facts);
    changed = true;
  }
  return changed;
}

// What a layout is called: "breadboard", or the board's kind, "perfboard" or "stripboard".
export function layoutName(kind: LayoutKind): string {
  if (kind === "breadboard") return "breadboard";
  return projectBoardLayout().setup.type === "stripboard" ? "stripboard" : "perfboard";
}

// The layout being edited's name ("breadboard", "perfboard"), for words that say where things are.
export const activeLayoutName = () => layoutName(LayoutState.active);

// From the editor's start: after every change (each ends in a redraw), the other layout's parts
// in step with this one's.
export function trackLayouts() {
  onRedraw(() => {
    syncHeldParts();
  });
}

// The project's own board (its perfboard or stripboard), whichever layout is being edited.
export function projectBoardLayout(): LayoutContents {
  return LayoutState.active === "board" || !LayoutState.held ? activeLayout() : LayoutState.held;
}
