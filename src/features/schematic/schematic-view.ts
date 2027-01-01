import {drawSchematic, schematicBounds, schematicPalette} from "../../board-render";
import type {SchematicTheme, SchematicView} from "../../board-render";
import {SCHEMATIC_GRID_PX, SchematicPoint} from "../../project-file/schematic/schematic-file";
import {pinEndAt} from "./schematic-hit";
import {schematicPinKey} from "../../project-file/schematic/schematic-nets";
import {itemKey} from "../../project-file/schematic/schematic-edit";
import {SchematicState} from "../../state/SchematicState";
import {ViewState} from "../../state/ViewState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {SimulationState} from "../simulation/simulation-state";
import {requestRedraw} from "../redraw-request";
import {CanvasPainter} from "../board-canvas/canvas-painter";
import {notifyEditorChanged} from "../editor-events";
import {connectionsOf, netMarks, takeFitWanted} from "./schematic-document";
import {drawSchematicPreview} from "./schematic-preview";

// The schematic on the page: a canvas filling its pane, drawn from SchematicState with the
// board's renderer (drawSchematic), over a grid, at any zoom and pan (an endless sheet, unlike the
// board's fixed one). Redrawn on every change to the editor (schematic-sync.ts) and as the pointer
// moves over it (schematic-input.ts).

const G = SCHEMATIC_GRID_PX;
export const MIN_SCHEMATIC_ZOOM = 0.15;
export const MAX_SCHEMATIC_ZOOM = 4;
const THEME_KEY = "schematic_theme";
const PIN_NUMBERS_KEY = "schematic_pin_numbers";

let canvas: HTMLCanvasElement | undefined;
let painter: CanvasPainter | undefined;
// The canvas's size on the page, in CSS px.
let cssWidth = 0;
let cssHeight = 0;
// A wire being dragged out of a pin (schematic-input.ts), drawn with the rest.
let dragPreview: SchematicPoint[] | undefined;

export function schematicCanvas(): HTMLCanvasElement | undefined {
  return canvas;
}

// Hands the schematic's canvas to the editor: it's kept the size of the element it fills, and
// drawn. Returns a function that lets it go again.
export function attachSchematicCanvas(element: HTMLCanvasElement): () => void {
  canvas = element;
  painter = new CanvasPainter(element.getContext("2d") as CanvasRenderingContext2D);
  const observer = new ResizeObserver(() => {
    if (sizeCanvas()) drawSchematicView();
  });
  observer.observe(element);
  sizeCanvas();
  drawSchematicView();
  return () => {
    observer.disconnect();
    if (canvas === element) {
      canvas = undefined;
      painter = undefined;
    }
  };
}

// The canvas's pixels matched to its size on the page and the screen's density. Returns whether
// they changed.
function sizeCanvas(): boolean {
  if (!canvas) return false;
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  const first = !cssWidth;
  const [oldWidth, oldHeight] = [cssWidth, cssHeight];
  cssWidth = rect.width;
  cssHeight = rect.height;
  if (!first && rect.width && oldWidth && (cssWidth !== oldWidth || cssHeight !== oldHeight)) {
    // A fitted view is fitted again; otherwise the middle of what was shown stays in the middle.
    if (SchematicState.fitted) fitSchematicView();
    else {
      SchematicState.panX += (cssWidth - oldWidth) / 2;
      SchematicState.panY += (cssHeight - oldHeight) / 2;
    }
  }
  if (canvas.width === width && canvas.height === height) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
}

// Where a pointer at (clientX, clientY) is on the sheet, in grid steps.
export function sheetPoint(clientX: number, clientY: number): {x: number; y: number} {
  const rect = canvas?.getBoundingClientRect();
  const x = clientX - (rect?.left ?? 0);
  const y = clientY - (rect?.top ?? 0);
  return {x: (x - SchematicState.panX) / (SchematicState.zoom * G), y: (y - SchematicState.panY) / (SchematicState.zoom * G)};
}

// Where the sheet's point (x, y), in grid steps, is on the page: sheetPoint() the other way round.
export function sheetToClient(x: number, y: number): {x: number; y: number} {
  const rect = canvas?.getBoundingClientRect();
  return {
    x: (rect?.left ?? 0) + SchematicState.panX + x * SchematicState.zoom * G,
    y: (rect?.top ?? 0) + SchematicState.panY + y * SchematicState.zoom * G,
  };
}

// How far `px` CSS pixels reach on the sheet, in grid steps.
export function sheetReach(px: number): number {
  return px / (SchematicState.zoom * G);
}

export function setDragPreview(points: SchematicPoint[] | undefined) {
  dragPreview = points;
}

function drawGrid(ctx: CanvasRenderingContext2D, color: string) {
  const zoom = SchematicState.zoom;
  // Every step while they're far enough apart to read, else every fifth.
  const every = zoom * G >= 9 ? 1 : 5;
  const step = every * G;
  const x0 = Math.floor(-SchematicState.panX / zoom / step) * step;
  const y0 = Math.floor(-SchematicState.panY / zoom / step) * step;
  const x1 = (cssWidth - SchematicState.panX) / zoom;
  const y1 = (cssHeight - SchematicState.panY) / zoom;
  const size = Math.max(1, 1.6 / zoom);
  ctx.fillStyle = color;
  for (let x = x0; x <= x1; x += step) {
    for (let y = y0; y <= y1; y += step) {
      const major = Math.round(x / G) % 10 === 0 && Math.round(y / G) % 10 === 0;
      const s = major ? size * 1.8 : size;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }
}

// What the renderer marks: the selection, what's under the pointer, the lit net, the pins still
// open.
function view(): SchematicView {
  const hovered = SchematicState.hovered;
  const schematic = SchematicState.current;
  let highlight = SchematicState.highlight?.marks;
  if (!highlight && schematic && SchematicState.tool.kind === "select" && (hovered?.kind === "wire" || hovered?.kind === "label")) {
    const net = connectionsOf(schematic).nets.find(item =>
      (hovered.kind === "wire" ? item.wires : item.labels).includes(hovered.index));
    if (net) highlight = netMarks(net);
  }
  const pointer = SchematicState.pointer;
  if (!highlight && schematic && !hovered && pointer && SchematicState.tool.kind === "select") {
    const hit = pinEndAt(schematic, pointer.x, pointer.y, Math.min(0.8, sheetReach(10)));
    if (hit) {
      const drawing = connectionsOf(schematic);
      const index = drawing.netOfPin.get(schematicPinKey(hit.symbol.id, hit.pin.pin));
      if (index !== undefined) highlight = netMarks(drawing.nets[index]);
    }
  }
  return {
    theme: SchematicState.theme,
    selected: new Set(SchematicState.selected.map(itemKey)),
    ...(hovered ? {hovered: itemKey(hovered)} : {}),
    ...(highlight ? {highlight} : {}),
    openPins: true,
    pinNumbers: SchematicState.pinNumbers,
    usSymbols: ViewState.usSymbols,
    switchPosition: SimulationState.on ? id => SimulationState.settings.controls?.[id]?.position ?? 0 : undefined,
  };
}

export function drawSchematicView() {
  if (!canvas || !painter) return;
  // Once the canvas has its size on the page.
  if (cssWidth && cssHeight && takeFitWanted()) fitSchematicView();
  const ctx = painter.ctx;
  const dpr = canvas.width / Math.max(1, cssWidth);
  const palette = schematicPalette(SchematicState.theme);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const zoom = SchematicState.zoom;
  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * SchematicState.panX, dpr * SchematicState.panY);
  drawGrid(ctx, palette.grid);
  const schematic = SchematicState.current;
  if (schematic) drawSchematic(painter, schematic, view(), connectionsOf(schematic));
  const {tool, pointer} = SchematicState;
  if (tool.kind === "paste" && pointer) {
    ctx.save();
    ctx.globalAlpha = 0.68;
    ctx.translate((Math.round(pointer.x) - tool.at[0]) * G, (Math.round(pointer.y) - tool.at[1]) * G);
    drawSchematic(painter, tool.drawing, {theme: SchematicState.theme, pinNumbers: SchematicState.pinNumbers, usSymbols: ViewState.usSymbols}, connectionsOf(tool.drawing));
    ctx.restore();
  } else drawSchematicPreview(painter, sheetReach(10), dragPreview);
  const box = SchematicState.box;
  if (box) {
    const [x, y] = [Math.min(box.x0, box.x1) * G, Math.min(box.y0, box.y1) * G];
    painter.rect(x, y, Math.abs(box.x1 - box.x0) * G, Math.abs(box.y1 - box.y0) * G, {
      fill: "rgba(56, 189, 248, 0.08)", stroke: {paint: palette.selected, width: 1.5 / zoom, dash: [6 / zoom, 4 / zoom]},
    });
  }
}

// The schematic's selection as the board last showed it, side by side.
let mirroredSelection = "";

// Redraws the schematic alone, and tells the UI (what's under the pointer, the status). A selection
// changed on it, side by side, is shown on the board too (the board's redraw mirrors it,
// schematic-sync.ts).
export function refreshSchematicView() {
  drawSchematicView();
  notifyEditorChanged();
  const selection = SchematicState.selected.map(itemKey).join(" ");
  if (selection === mirroredSelection) return;
  mirroredSelection = selection;
  if (WorkspaceState.layout === "split") requestRedraw();
}

function clampZoom(zoom: number): number {
  return Math.min(MAX_SCHEMATIC_ZOOM, Math.max(MIN_SCHEMATIC_ZOOM, zoom));
}

// Zooms to `zoom`, keeping the sheet's point under (cssX, cssY) on the canvas where it is.
export function zoomSchematicAt(zoom: number, cssX: number, cssY: number) {
  const next = clampZoom(zoom);
  const scale = next / SchematicState.zoom;
  SchematicState.panX = cssX - (cssX - SchematicState.panX) * scale;
  SchematicState.panY = cssY - (cssY - SchematicState.panY) * scale;
  SchematicState.zoom = next;
  SchematicState.fitted = false;
  refreshSchematicView();
}

// The zoom buttons and keys: a step in or out about the middle.
export function zoomSchematicBy(steps: number) {
  zoomSchematicAt(SchematicState.zoom * Math.pow(1.25, steps), cssWidth / 2, cssHeight / 2);
}

export function panSchematicBy(dx: number, dy: number) {
  SchematicState.panX += dx;
  SchematicState.panY += dy;
  SchematicState.fitted = false;
  refreshSchematicView();
}

// The whole schematic in view (at most at 100%), or a fresh sheet's corner.
function fitSchematicView() {
  const schematic = SchematicState.current;
  const bounds = schematic && schematicBounds(schematic);
  if (!bounds || !cssWidth || !cssHeight) {
    SchematicState.zoom = 1;
    SchematicState.panX = G * 2;
    SchematicState.panY = G * 2;
    SchematicState.fitted = false;
    return;
  }
  const margin = 2;
  const zoom = clampZoom(Math.min(1.25, cssWidth / ((bounds.w + margin * 2) * G), cssHeight / ((bounds.h + margin * 2) * G)));
  SchematicState.zoom = zoom;
  SchematicState.panX = cssWidth / 2 - (bounds.x + bounds.w / 2) * G * zoom;
  SchematicState.panY = cssHeight / 2 - (bounds.y + bounds.h / 2) * G * zoom;
  SchematicState.fitted = true;
}

export function fitSchematic() {
  fitSchematicView();
  refreshSchematicView();
}

// Shows the sheet's point `at` in the middle (a problem or a part picked in the panel).
export function centreSchematicOn(at: SchematicPoint) {
  SchematicState.zoom = Math.max(SchematicState.zoom, 0.85);
  SchematicState.panX = cssWidth / 2 - at[0] * G * SchematicState.zoom;
  SchematicState.panY = cssHeight / 2 - at[1] * G * SchematicState.zoom;
  SchematicState.fitted = false;
  refreshSchematicView();
}

export function restoreSchematicSettings() {
  try {
    SchematicState.theme = localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
    SchematicState.pinNumbers = localStorage.getItem(PIN_NUMBERS_KEY) !== "false";
  } catch (e) {
    console.error("Failed to load the schematic's settings from localStorage", e);
  }
}

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.error("Failed to save the schematic's settings to localStorage", e);
  }
}

export function setSchematicTheme(theme: SchematicTheme) {
  SchematicState.theme = theme;
  remember(THEME_KEY, theme);
  refreshSchematicView();
}

export function toggleSchematicPinNumbers() {
  SchematicState.pinNumbers = !SchematicState.pinNumbers;
  remember(PIN_NUMBERS_KEY, String(SchematicState.pinNumbers));
  refreshSchematicView();
}
