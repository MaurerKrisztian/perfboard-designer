import {boardOverhang, boardSizePx, drawBoard, iconsUsedBy, renderBoardSvg} from "../../board-render";
import type {BoardView} from "../../board-render";
import {ViewState} from "../../state/ViewState";
import {CanvasPainter} from "../board-canvas/canvas-painter";
import {browserIcons} from "../board-canvas/browser-icons";
import {embeddedIcons} from "./embedded-icons";
import {downloadFileName, boardSnapshot} from "./save-project";
import {reportUsage} from "../analytics";

// The board as a picture, drawn by the board renderer from the project file: a PNG, or an SVG
// that stays sharp at any size. Only the board itself, as part labels show it right now; no
// selection, hover or tool preview.

// Fixed resolution multiplier for PNGs, independent of the current zoom/DPR, so the PNG is always
// the same crisp resolution regardless of what the user is viewing.
const EXPORT_SCALE = 2;

// What's on screen: the board's printed edge, part labels if they're on, the circuit view if it's on, or the
// solder side if that's showing.
const exportView = (): BoardView => ({
  style: ViewState.boardStyle, usSymbols: ViewState.usSymbols, partLabels: ViewState.showPartLabels, holeLabels: true, solderSide: ViewState.solderSide,
});

function download(href: string, extension: string, suffix = "") {
  const link = document.createElement('a');
  link.download = downloadFileName(suffix + extension);
  link.href = href;
  link.click();
}

export async function downloadAsImage() {
  const project = boardSnapshot();
  await browserIcons.ready(iconsUsedBy(project));
  const {width, height} = boardSizePx(project.board);
  const view = exportView();
  // Whole, with what parts reach past the board's edges.
  const {left, top, right, bottom} = boardOverhang(project, view);
  const canvas = document.createElement('canvas');
  canvas.width = (width + left + right) * EXPORT_SCALE;
  canvas.height = (height + top + bottom) * EXPORT_SCALE;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.setTransform(EXPORT_SCALE, 0, 0, EXPORT_SCALE, left * EXPORT_SCALE, top * EXPORT_SCALE);
  drawBoard(new CanvasPainter(ctx), project, view);
  download(canvas.toDataURL(), "png");
  reportUsage({name: "export", export_format: "png"});
}

export async function downloadAsSvg(panelId?: string) {
  const project = boardSnapshot();
  const svg = renderBoardSvg(project, {icons: await embeddedIcons(project), view: exportView(), panelId});
  const url = URL.createObjectURL(new Blob([svg], {type: "image/svg+xml"}));
  download(url, "svg", panelId ? `board-${panelId}.` : "");
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  reportUsage({name: "export", export_format: "svg"});
}
