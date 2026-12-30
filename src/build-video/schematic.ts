import {renderSchematicSvg, schematicPalette} from "../board-render";
import type {SavedSchematic} from "../project-file/schematic/schematic-file";
import {share, smooth} from "./picture";

// Rasterize the same drawing as the SVG download once, fitted to the frame without cropping.
export async function schematicFrame(sheet: SavedSchematic, width: number, height: number) {
  const svg = renderSchematicSvg(sheet, {view: {theme: "dark"}});
  const image = new Image();
  const url = URL.createObjectURL(new Blob([svg], {type: "image/svg+xml"}));
  try {
    image.src = url;
    await image.decode();
    const frame = document.createElement("canvas");
    frame.width = width;
    frame.height = height;
    const ctx = frame.getContext("2d");
    if (!ctx) throw new Error("Could not create a canvas for the schematic.");
    ctx.fillStyle = schematicPalette("dark").background;
    ctx.fillRect(0, 0, width, height);
    const scale = 0.94 * Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    return (out: CanvasRenderingContext2D, elapsed: number, duration: number) => {
      out.save();
      out.resetTransform();
      out.fillStyle = "#080d0c";
      out.fillRect(0, 0, width, height);
      out.globalAlpha = smooth(share(Math.min(elapsed, duration - elapsed), 0, 0.25));
      out.drawImage(frame, 0, 0);
      out.restore();
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
