import {drawSchematic, renderSchematicSvg, schematicBounds, schematicPalette} from "../../board-render";
import type {SchematicView} from "../../board-render";
import {SCHEMATIC_GRID_PX} from "../../project-file/schematic/schematic-file";
import {SchematicState} from "../../state/SchematicState";
import {ViewState} from "../../state/ViewState";
import {ProjectState} from "../../state/ProjectState";
import {CanvasPainter} from "../board-canvas/canvas-painter";
import {downloadFileName} from "../project/save-project";
import {reportUsage} from "../analytics";

// The schematic as a picture to keep: an SVG that stays sharp at any size, or a PNG, drawn by the
// board renderer as the schematic shows (dark, or as on paper; pin numbers or not), without the
// editor's marks (the selection, open pins' rings). Named after the project, "… schematic.svg".

const PNG_SCALE = 2;
// Grid steps of space round the drawing.
const MARGIN = 2;

const exportView = (): SchematicView => ({theme: SchematicState.theme, pinNumbers: SchematicState.pinNumbers, usSymbols: ViewState.usSymbols});

function download(href: string, extension: string) {
  const link = document.createElement("a");
  link.download = downloadFileName(extension, `${ProjectState.current?.name || "perfboard-project"} schematic`);
  link.href = href;
  link.click();
}

export function downloadSchematicSvg() {
  const schematic = SchematicState.current;
  if (!schematic) return;
  const svg = renderSchematicSvg(schematic, {view: exportView(), margin: MARGIN});
  const url = URL.createObjectURL(new Blob([svg], {type: "image/svg+xml"}));
  download(url, "svg");
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  reportUsage({name: "export", export_format: "schematic_svg"});
}

export function downloadSchematicPng() {
  const schematic = SchematicState.current;
  if (!schematic) return;
  const bounds = schematicBounds(schematic) ?? {x: 0, y: 0, w: 20, h: 12};
  const G = SCHEMATIC_GRID_PX;
  const [x, y] = [(bounds.x - MARGIN) * G, (bounds.y - MARGIN) * G];
  const [width, height] = [(bounds.w + MARGIN * 2) * G, (bounds.h + MARGIN * 2) * G];
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * PNG_SCALE);
  canvas.height = Math.ceil(height * PNG_SCALE);
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const view = exportView();
  ctx.fillStyle = schematicPalette(view.theme).background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(PNG_SCALE, 0, 0, PNG_SCALE, -x * PNG_SCALE, -y * PNG_SCALE);
  drawSchematic(new CanvasPainter(ctx), schematic, view);
  download(canvas.toDataURL(), "png");
  reportUsage({name: "export", export_format: "schematic_png"});
}
