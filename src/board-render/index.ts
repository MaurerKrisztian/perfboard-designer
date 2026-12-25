// The board renderer: draws a board from its project file, onto any Painter. Pure like
// src/project-file/ (no DOM, no editor state), so the editor, exports, thumbnails and the MCP
// server all draw boards the same way. This file is its whole public face: code outside
// src/board-render/ imports from here only. ARCHITECTURE.md ("Rendering") explains the design.

export * from "./board-surface";
export {drawBoard, boardSizePx} from "./draw-board";
export {boardOverhang, NO_OVERHANG, type Overhang} from "./board-overhang";
export {solderJoints} from "./layers/solder-side";
// The circuit view's colour for each net, which the project PDF's nets table shows too.
export {netColoring, type NetColoring} from "./net-colors";
export {renderBoardSvg, type SvgRenderOptions} from "./render-svg";
export {type BoardItem, type BoardStyle, type BoardView, PLAIN_VIEW} from "./board-view";

// Painting surfaces.
export type {
  Font, GroupOptions, IconSize, LinearGradient, Paint, Painter, PathData, Point, ShapeStyle, Stamp, Stroke, TextStyle,
} from "./painter/painter";
export {SvgPainter, type SvgIcons, type SvgPainterOptions} from "./painter/svg-painter";
export {cssFont} from "./painter/fonts";

// Single parts, for the editor's placement previews.
export {boardParts, drawPart, iconsUsedBy, onCopperSide} from "./artists";
export type {BoardPart, PartLook} from "./artists/part-artist";

// Geometry the editor's hit tests share with the drawing, so clicking and drawing agree.
export {standardPartSpan, type StandardPartSpan} from "./artists/standard-geometry";
export {advancedPartGeometry, type AdvancedGeometry, type Rect} from "./artists/advanced-geometry";
// How far a chip's package reaches past its pins.
export {DIP_OVERHANG} from "./artists/ic-package/dip-shape";
export {MODULE_EDGE, MODULE_END} from "./artists/ic-package/module-shape";

// Catalog artwork for chips and dev boards.
export {dipIconSvg} from "./artists/ic-package/dip-shape";
export {moduleIconSvg} from "./artists/ic-package/module-shape";
// Each placed part's catalog artwork, and a custom module's.
export {customPartIconSvg, partIcons, svgDataUri} from "./part-icons";

// The picture beside an author's name on the builds site.
export {makerMark} from "./maker-mark";

// What a breadboard has printed on it, which the 3D board shows too.
export {BREADBOARD_INK, type BreadboardLetter, breadboardLetters, channelBox, railLines} from "./board-looks/breadboard-look";

// Colours and sizes the editor needs too.
export {DEFAULT_WIRE_COLOR, DEFAULT_WIRE_WIDTH, SELECTION_COLOR, SOLDER_COLOR, SOLDER_EDGE, SOLDER_PATH_WIDTH} from "./palette";
// A wire's line through holes, its bends rounded off as the board draws them (placement previews).
export {roundedWireLine} from "./layers/wires";

// The schematic (src/project-file/schematic/), drawn like the board onto any Painter.
export {
  drawSchematic, drawLabel, drawNoConnect, drawSchematicGhost, schematicBounds, schematicPalette, px as schematicPx,
  symbolBox, labelBox, textBox, type SheetBox, type SchematicHighlight, type SchematicView,
} from "./schematic/draw-schematic";
export {renderSchematicSvg, type SchematicSvgOptions} from "./schematic/render-schematic-svg";
export {SCHEMATIC_FONTS, type SchematicPalette, type SchematicTheme} from "./schematic/schematic-palette";
