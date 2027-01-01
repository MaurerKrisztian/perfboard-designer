import {IDot} from "../../interfaces/dot.interface";
import {ActiveTool, RouteTool} from "../../state/ToolState";
import {Canvas} from "../../state/Canvas";
import {ViewState} from "../../state/ViewState";
import {type GridPos, gridToPx} from "../../project-file/grid";
import type {BoardPart, PartLook, Painter} from "../../board-render";

// How a placement tool previews its part: see-through, and as its symbol in the circuit view.
export function previewLook(): PartLook {
  return {ghost: true, symbol: ViewState.boardStyle === "circuit", usSymbols: ViewState.usSymbols};
}

export interface BoardClick {
  // Drawing-space coordinates of the click.
  x: number;
  y: number;
  // The pad the click snaps to, if it's close enough to one.
  hoverDot?: IDot;
  // Shift held: a placement tool stays armed after placing, to place another.
  keepArmed?: boolean;
  // Shift held: a wire or solder path bends at the hole even where it would connect there (a pin,
  // a wire, a strip), running over what's in it.
  bendOnly?: boolean;
}

// The ring round the hole a two-click placement or a wire would start from.
export const START_MARKER_COLOR = "#38bdf8";

// What a tool would do at the hole under the pointer, as data rather than a drawing: how the 3D
// board (src/features/board-3d/) shows it, where drawPreview's flat drawing can't go.
export interface ToolPreview {
  // Parts it would place, shown see-through where they'd go.
  parts?: BoardPart[];
  // A wire it would draw through these holes; `ringEnd`: ending there connects it.
  route?: {points: IDot[]; ringEnd: boolean; kind: RouteTool["kind"]};
  // The hole it would act on, ringed in this colour.
  ring?: {dot: IDot; color: string};
  // The holes something's in that keep its part from going there, ringed as refused.
  inTheWay?: GridPos[];
}

// What one kind of ActiveTool does. Tools only change state; the caller redraws and refreshes the
// status badge afterwards, so a tool never has to remember to.
export interface ToolBehavior<T extends ActiveTool> {
  // A left click on the board. Returns false when the tool has nothing to do with the click (a
  // placement tool clicked away from any pad), which then falls back to plain selection.
  onPointerDown(tool: T, click: BoardClick): boolean;
  // Drawn last, above everything on the board, while the pointer is over a pad.
  drawPreview?(tool: T, hoverDot: IDot, painter: Painter): void;
  // The same preview as data, for the 3D board.
  preview?(tool: T, hoverDot: IDot): ToolPreview | undefined;
  statusText(tool: T): string;
  // Escape steps back within the tool first (e.g. ends a wire run) and returns true. Returning
  // false, or not implementing this, lets Escape drop the tool and the selection.
  stepBack?(tool: T): boolean;
  // Enter completes what the tool is building (a wire ends at its last bend) and returns true.
  finish?(tool: T): boolean;
}

// What a placement preview says where the part can't go: a red ring on the hole under the pointer,
// and why (a part across the board's edge, off-board.ts).
export const REFUSED_COLOR = "#f87171";

// `inTheWay`: the holes something's in already, ringed too, so it's plain what to move.
export function drawRefusal(painter: Painter, dot: IDot, reason: string, inTheWay: GridPos[] = []) {
  const size = labelSize();
  for (const [col, row] of inTheWay) {
    painter.circle(gridToPx(col), gridToPx(row), 20, {fill: "rgba(248,113,113,0.35)", stroke: {paint: REFUSED_COLOR, width: size / 4}});
  }
  painter.circle(dot.x, dot.y, 13, {stroke: {paint: REFUSED_COLOR, width: 2.5, dash: [4, 3]}});
  painter.text(reason, dot.x, dot.y - 9 - size, {font: {family: "sans", size, weight: 700}, color: REFUSED_COLOR, align: "center", halo: {color: "rgba(2,6,23,0.9)", width: size / 4}});
}

// How big the words beside the pointer are, in drawing px: as they are on the board, and still readable
// on one zoomed out to fit (several breadboards, say).
const labelSize = () => LABEL_PX * Math.max(1, Canvas.drawingPerCssPx());
const LABEL_PX = 11;

// Dashed ring and hint at the pad a two-click placement would start from.
export function drawStartMarker(painter: Painter, dot: IDot, label: string) {
  const size = labelSize();
  painter.circle(dot.x, dot.y, 10, {stroke: {paint: START_MARKER_COLOR, width: 2, dash: [4, 3]}});
  painter.text(`➕ ${label}`, dot.x, dot.y - 5 - size, {font: {family: "sans", size, weight: 700}, color: "#ffffff", align: "center"});
}
