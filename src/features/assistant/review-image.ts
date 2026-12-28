import {iconsUsedBy, renderSchematicSvg} from "../../board-render";
import type {ProjectFile} from "../../project-file/project-file";
import type {SavedSchematic} from "../../project-file/schematic/schematic-file";
import {browserIcons} from "../board-canvas/browser-icons";
import {drawProjectThumbnail} from "../project/project-thumbnail";

// The API accepts one bounded JPEG. On dense drawings shrink the canvas before
// giving up the image, keeping text and thin wires legible at moderate quality.
function reviewImage(canvas: HTMLCanvasElement): string | undefined {
  for (const quality of [0.82, 0.62, 0.45]) {
    const image = canvas.toDataURL("image/jpeg", quality);
    if (image.startsWith("data:image/jpeg;") && image.length <= 131072) return image;
  }
  if (Math.max(canvas.width, canvas.height) <= 480) return;
  const smaller = document.createElement("canvas");
  smaller.width = Math.max(1, Math.round(canvas.width * 0.75));
  smaller.height = Math.max(1, Math.round(canvas.height * 0.75));
  drawingOn(smaller).drawImage(canvas, 0, 0, smaller.width, smaller.height);
  return reviewImage(smaller);
}

function drawingOn(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser couldn't draw the picture to review.");
  return context;
}

export async function boardImage(project: ProjectFile) {
  await browserIcons.ready(iconsUsedBy(project));
  const canvas = document.createElement("canvas");
  drawProjectThumbnail(canvas, project, {
    width: 960, height: 720, view: {style: "circuit", partLabels: true, holeLabels: true},
  });
  return reviewImage(canvas);
}

export async function schematicImage(sheet: SavedSchematic) {
  const source = new Image();
  source.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(renderSchematicSvg(sheet, {view: {pinNumbers: true}}));
  await source.decode();
  const canvas = document.createElement("canvas");
  const scale = Math.min(1152 / source.naturalWidth, 900 / source.naturalHeight, 2);
  canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
  drawingOn(canvas).drawImage(source, 0, 0, canvas.width, canvas.height);
  return reviewImage(canvas);
}
