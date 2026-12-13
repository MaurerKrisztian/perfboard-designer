import {SavedSchematic, SCHEMATIC_GRID_PX} from "../../project-file/schematic/schematic-file";
import {SvgPainter} from "../painter/svg-painter";
import {drawSchematic, schematicBounds, schematicPalette, SchematicView} from "./draw-schematic";

// A schematic as a standalone SVG document, on its own background, cropped to what's drawn with a
// margin round it. Runs anywhere (no DOM): the editor's download, the project PDF and the MCP
// server's pictures.

export interface SchematicSvgOptions {
  view?: SchematicView;
  // Display size per drawing px.
  scale?: number;
  // Grid steps of margin round the drawing.
  margin?: number;
  idPrefix?: string;
}

export function renderSchematicSvg(schematic: SavedSchematic, options: SchematicSvgOptions = {}): string {
  const view = {theme: "light" as const, ...options.view};
  const painter = new SvgPainter({idPrefix: options.idPrefix});
  const bounds = schematicBounds(schematic) ?? {x: 0, y: 0, w: 20, h: 12};
  const margin = options.margin ?? 2;
  const [x, y] = [(bounds.x - margin) * SCHEMATIC_GRID_PX, (bounds.y - margin) * SCHEMATIC_GRID_PX];
  const [w, h] = [(bounds.w + 2 * margin) * SCHEMATIC_GRID_PX, (bounds.h + 2 * margin) * SCHEMATIC_GRID_PX];
  painter.rect(x, y, w, h, {fill: schematicPalette(view.theme).background});
  drawSchematic(painter, schematic, view);
  return painter.toSvg(w, h, options.scale ?? 1, x, y);
}
