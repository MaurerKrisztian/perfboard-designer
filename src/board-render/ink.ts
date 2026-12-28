import {boardAppearance} from "../project-file/board-appearance";
import type {ProjectFile} from "../project-file/project-file";
import {isSolderPath} from "../project-file/wire-path";
import type {BoardView} from "./board-view";
import type {Paint, Painter, ShapeStyle, Stroke} from "./painter/painter";
import {CUT_COLOR, DEFAULT_WIRE_WIDTH, LABEL_PLATE, LEAD_COLOR, LEAD_EDGE, LEAD_SHINE, OVER_EDGE_COLOR, PAD_RADIUS, PIN1_SQUARE_COLOR, SELECTION_COLOR, SOLDER_COLOR, SOLDER_EDGE} from "./palette";

// A board drawn for a black and white printer (view.ink "mono"), by the same code as the realistic
// one: on white paper, with what's soldered standing out and what's empty fading back. The board
// is ink-look.ts's; here are its wires, all black, and a painter that puts the renderer's own
// colours in black and white terms (every line pure black: a poor printer breaks a grey one into dots): solder a mid grey with a black edge, a wire going over another
// cut free of it by white rather than dark edges, and light text with a dark halo the other way round.
// Parts keep their artwork, which shows which way round they go.

export const INK = "#000000";
const PAPER = "#ffffff";
const SOLDER_INK = "#8f969b";
// The thinnest line a poor printer still prints whole (drawing px: 50 are 2.54 mm, so 0.15 mm), and
// the thinnest wire, which has to stand out from the outlines.
const MIN_LINE = 3;
const MIN_WIRE = 7;
// Label sizes (drawing px), readable at true size, where 50 px are 2.54 mm.
export const INK_LABEL_SIZE = 21;
export const INK_REF_SIZE = 20;
export const INK_NOTE_SIZE = 16;

// The circuit view's colours are what it shows, and a breadboard is white already.
export const isInk = (project: ProjectFile, view: BoardView): boolean =>
  view.ink === "mono" && view.style !== "circuit" && project.board.type !== "breadboard";

export function inkProject(project: ProjectFile): ProjectFile {
  const {board} = project;
  if (board.type === "breadboard") return project;
  const appearance = boardAppearance(board);
  return {
    ...project,
    board: {...board, appearance: {...appearance, color: PAPER, silk: appearance.silk === "none" ? "none" : "black"}},
    wires: project.wires.map(wire => isSolderPath(wire) ? wire : {...wire, color: INK, width: Math.max(MIN_WIRE, wire.width || DEFAULT_WIRE_WIDTH)}),
  };
}

const PAINTS = new Map<Paint, Paint>([[SOLDER_COLOR, SOLDER_INK], [SOLDER_EDGE, INK], [OVER_EDGE_COLOR, PAPER], [PIN1_SQUARE_COLOR, INK], [LABEL_PLATE, PAPER]]);
// Lines and outlines only: leads, cuts and what a build step has still to do (in the selection's
// blue). A pin's mark has the same colours, but on a part's dark body, where black wouldn't show.
const LINES = new Map<Paint, Paint>([...PAINTS, [LEAD_COLOR, INK], [LEAD_EDGE, INK], [LEAD_SHINE, INK], [CUT_COLOR, INK], [SELECTION_COLOR, INK]]);
const inkPaint = (paint: Paint): Paint => PAINTS.get(paint) ?? paint;
const inkStroke = (stroke: Stroke, paints = LINES): Stroke => ({
  ...stroke, paint: paints.get(stroke.paint) ?? stroke.paint, width: Math.max(MIN_LINE, stroke.width),
});
const inkStyle = ({fill, stroke}: ShapeStyle, paints = LINES): ShapeStyle => ({
  ...(fill ? {fill: inkPaint(fill)} : {}), ...(stroke ? {stroke: inkStroke(stroke, paints)} : {}),
});

// The jumpers on the board's other face: dashed, since a faded line breaks up on paper.
const FAR_WIRE = {width: 4, cap: "butt" as const, dash: [12, 8]};

export function farWirePainter(painter: Painter): Painter {
  return {...painter, line: (points, stroke) => painter.line(points, stroke.paint === INK ? {...stroke, ...FAR_WIRE} : stroke)};
}

export function inkPainter(painter: Painter): Painter {
  // Inside a part's own artwork, which is drawn as it is.
  let artwork = 0;
  const inked = <Args extends unknown[]>(asIs: (...args: Args) => void, inInk: (...args: Args) => void) =>
    (...args: Args) => artwork ? asIs(...args) : inInk(...args);
  return {
    circle: inked((...args) => painter.circle(...args), (cx, cy, r, style) => painter.circle(cx, cy, r, inkStyle(style, r > PAD_RADIUS ? LINES : PAINTS))),
    arc: inked((...args) => painter.arc(...args), (cx, cy, r, start, end, style) => painter.arc(cx, cy, r, start, end, inkStyle(style))),
    rect: inked((...args) => painter.rect(...args), (x, y, w, h, style, cornerRadius) => painter.rect(x, y, w, h, inkStyle(style), cornerRadius)),
    // A solder path's edge is a wider line under it, showing half of what it's wider by on each side.
    line: inked((...args) => painter.line(...args), (points, stroke) =>
      painter.line(points, inkStroke(stroke.paint === SOLDER_EDGE ? {...stroke, width: stroke.width + MIN_LINE} : stroke))),
    polygon: inked((...args) => painter.polygon(...args), (points, style) => painter.polygon(points, inkStyle(style))),
    path: inked((...args) => painter.path(...args), (d, style) => painter.path(d, inkStyle(style))),
    text: inked((...args) => painter.text(...args), (text, x, y, style) => painter.text(text, x, y, style.halo
      ? {...style, color: INK, halo: {color: PAPER, width: style.halo.width}} : style)),
    measureText: (text, font) => painter.measureText(text, font),
    iconSize: icon => painter.iconSize(icon),
    image: (icon, x, y, w, h) => painter.image(icon, x, y, w, h),
    group: (options, draw) => {
      if (options.artwork) artwork++;
      painter.group(options, draw);
      if (options.artwork) artwork--;
    },
    stamp: (stamp, points) => painter.stamp({...stamp, id: `${stamp.id}-ink`, draw: inner => stamp.draw(inkPainter(inner))}, points),
  };
}
