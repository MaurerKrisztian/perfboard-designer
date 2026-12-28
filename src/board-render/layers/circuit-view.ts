import {globalHole} from "../../project-file/panels";
import {boardAppearance} from "../../project-file/board-appearance";
import {mountingHoles, MOUNT_MM} from "../../project-file/mounting-holes";
import {boardMarginPx} from "../../project-file/board-size";
import {GridPos, gridToPx, GRID_PITCH_PX, HOLE_PITCH_MM} from "../../project-file/grid";
import {Net} from "../../project-file/nets";
import {ProjectFile, SavedBreadboard, SavedStripboard} from "../../project-file/project-file";
import {boardHoles} from "../../project-file/board-holes";
import {breadboardBlocks, breadboardShape, breadboardStrips} from "../../project-file/breadboard";
import {paintBreadboardPrint} from "../board-looks/breadboard-look";
import {CUT_GAP_PITCH, STRIP_WIDTH_PITCH} from "../../project-file/stripboard-geometry";
import {NetColoring} from "../net-colors";
import {Painter, Point, Stamp} from "../painter/painter";

// What the circuit view (draw-board.ts) paints round the parts and wires: a flat dark board with
// faint holes, a stripboard's strips each tinted with the net it carries from cut to cut, and a dot
// in its net's colour on every hole a net reaches, so what's joined shows by colour alone.

// Darker than the realistic boards and matt, so the nets' colours are what stands out; a shade
// above the editor's stage (--ink-0), so the board's edge still shows.
export const CIRCUIT_BOARD_COLOR = "#16231e";
const BOARD_EDGE = "#2c4038";
const HOLE_DOT_COLOR = "#3a5047";
// A strip, and a strip carrying a net: its colour, see-through, so the wires over it stand out.
const STRIP_COLOR = "#24352e";
const STRIP_TINT_OPACITY = 0.38;
// A hole with a pin in it: a dot in its net's colour, the hole a dark spot in the middle. A hole
// with only wire ends or solder on it: a smaller dot.
const PIN_DOT_RADIUS = 7.5;
const PIN_HOLE_RADIUS = 2.4;
const JOINT_DOT_RADIUS = 5.5;
const DOT_EDGE = {paint: "#0b1411", width: 1.5};
// A pin joined to nothing: a hollow ring.
const LONE_PIN_RADIUS = 6.5;
const LONE_PIN_COLOR = "#94a3b8";
// What a breadboard prints (its column numbers, its rows' letters), faint on the dark board.
const BREADBOARD_PRINT_COLOR = "#6f8a80";

const STRIP_WIDTH = STRIP_WIDTH_PITCH * GRID_PITCH_PX;
const CUT_GAP = CUT_GAP_PITCH * GRID_PITCH_PX;

const HOLE_DOT: Stamp = {
  id: "simple-hole",
  radius: 3,
  draw(painter) {
    painter.circle(0, 0, 2.6, {fill: HOLE_DOT_COLOR});
  },
};

const px = ([col, row]: GridPos): Point => ({x: gridToPx(col), y: gridToPx(row)});
const key = ([col, row]: GridPos) => `${col},${row}`;

export function paintCircuitBoard(painter: Painter, project: ProjectFile, coloring: NetColoring, width: number, height: number, zoom?: number) {
  if (project.board.panels) {
    for (const p of project.board.panels) {
      const local: NetColoring = {...coloring, netlist: {...coloring.netlist, netAt: at => coloring.netlist.netAt(globalHole(p, at))}};
      painter.group({translate: [p.x * GRID_PITCH_PX, p.y * GRID_PITCH_PX]}, () =>
        paintCircuitBoard(painter, {...project, board: p}, local, p.cols * GRID_PITCH_PX, p.rows * GRID_PITCH_PX, zoom));
    }
    return;
  }
  const margin = boardMarginPx(project.board);
  const background = {fill: CIRCUIT_BOARD_COLOR, stroke: {paint: BOARD_EDGE, width: 1}};
  if (project.board.type === "breadboard") {
    const shape = breadboardShape(project.board.size);
    for (const {left, top} of breadboardBlocks(project.board)) {
      painter.rect(left * GRID_PITCH_PX, top * GRID_PITCH_PX, shape.cols * GRID_PITCH_PX, shape.rows * GRID_PITCH_PX, background);
    }
  } else painter.rect(-margin.x, -margin.y, width + 2 * margin.x, height + 2 * margin.y, background);
  if (project.board.type !== "breadboard" && boardAppearance(project.board).mounting) {
    for (const {center} of mountingHoles(project.board)) {
      const {x, y} = px(center);
      painter.circle(x, y, MOUNT_MM * GRID_PITCH_PX / HOLE_PITCH_MM / 2, {fill: "#0a110f", stroke: {paint: HOLE_DOT_COLOR, width: 2}});
    }
  }
  if (project.board.type === "stripboard") paintStrips(painter, project.board, coloring, width, height);
  if (project.board.type === "breadboard") paintBreadboardStrips(painter, project.board, coloring, zoom);
  painter.stamp(HOLE_DOT, boardHoles(project.board).map(px));
}

// A breadboard's strips and rails, each a bar under its holes tinted with the net it carries, if
// that net joins anything, and what the board prints, to find one's way round it.
function paintBreadboardStrips(painter: Painter, board: SavedBreadboard, coloring: NetColoring, zoom?: number) {
  const pad = STRIP_WIDTH / 2;
  const bars = breadboardStrips(board).map(strip => {
    const xs = strip.map(([col]) => gridToPx(col)), ys = strip.map(([, row]) => gridToPx(row));
    const left = Math.min(...xs) - pad, top = Math.min(...ys) - pad;
    return {left, top, width: Math.max(...xs) + pad - left, height: Math.max(...ys) + pad - top, net: coloring.netlist.netAt(strip[0])};
  });
  for (const bar of bars) painter.rect(bar.left, bar.top, bar.width, bar.height, {fill: STRIP_COLOR}, pad);
  painter.group({opacity: STRIP_TINT_OPACITY}, () => {
    for (const bar of bars) {
      if (bar.net && coloring.joins(bar.net)) painter.rect(bar.left, bar.top, bar.width, bar.height, {fill: coloring.colorOf(bar.net)}, pad);
    }
  });
  for (const {left, top, label} of breadboardBlocks(board)) {
    painter.group({translate: [left * GRID_PITCH_PX, top * GRID_PITCH_PX]}, () =>
      paintBreadboardPrint(painter, breadboardShape(board.size), BREADBOARD_PRINT_COLOR, zoom, label));
  }
}

interface StripPiece {
  // Which strip (its row, or its column), and from where to where along it, in drawing px.
  line: number;
  from: number;
  to: number;
  net?: Net;
}

// Each strip in pieces from cut to cut (a cut is a gap across it, as the realistic board draws it),
// every piece tinted with the net its holes are on, if that net joins anything.
function paintStrips(painter: Painter, board: SavedStripboard, coloring: NetColoring, width: number, height: number) {
  const horizontal = board.strips === "horizontal";
  const cuts = new Set(board.cuts.map(key));
  const along = horizontal ? board.cols : board.rows;
  const across = horizontal ? board.rows : board.cols;
  const length = horizontal ? width : height;
  const pieces: StripPiece[] = [];
  for (let line = 0; line < across; line++) {
    const hole = (i: number): GridPos => horizontal ? [i, line] : [line, i];
    let from = 0, first = 0;
    for (let i = 0; i <= along; i++) {
      if (i < along && !cuts.has(key(hole(i)))) continue;
      const to = i < along ? gridToPx(i) - CUT_GAP / 2 : length;
      // Every hole along a piece is on one net, so its first says which.
      pieces.push({line, from, to, ...(first < i ? {net: coloring.netlist.netAt(hole(first))} : {})});
      from = gridToPx(i) + CUT_GAP / 2;
      first = i + 1;
    }
  }
  const paint = (piece: StripPiece, fill: string) => {
    if (piece.to <= piece.from) return;
    const middle = gridToPx(piece.line);
    if (horizontal) painter.rect(piece.from, middle - STRIP_WIDTH / 2, piece.to - piece.from, STRIP_WIDTH, {fill});
    else painter.rect(middle - STRIP_WIDTH / 2, piece.from, STRIP_WIDTH, piece.to - piece.from, {fill});
  };
  for (const piece of pieces) paint(piece, STRIP_COLOR);
  painter.group({opacity: STRIP_TINT_OPACITY}, () => {
    for (const piece of pieces) if (piece.net && coloring.joins(piece.net)) paint(piece, coloring.colorOf(piece.net));
  });
}

// A dot on every hole a net reaches, in its colour (grey for a net that joins nothing): a pin's with
// its hole in the middle, a hole with only wire ends or solder on it smaller. A pin joined to
// nothing is a hollow ring, drawn last so a wire leading nowhere doesn't hide it.
export function drawNetDots(painter: Painter, coloring: NetColoring) {
  const lonePins: GridPos[] = [];
  for (const net of coloring.netlist.nets) {
    const color = coloring.colorOf(net);
    const pinHoles = new Set(net.pins.map(pin => key(pin.at)));
    for (const at of net.holes) {
      if (pinHoles.has(key(at))) continue;
      const {x, y} = px(at);
      painter.circle(x, y, JOINT_DOT_RADIUS, {fill: color, stroke: DOT_EDGE});
    }
    if (!coloring.joins(net)) {
      lonePins.push(...net.pins.map(pin => pin.at));
      continue;
    }
    for (const pin of net.pins) {
      const {x, y} = px(pin.at);
      painter.circle(x, y, PIN_DOT_RADIUS, {fill: color, stroke: DOT_EDGE});
      painter.circle(x, y, PIN_HOLE_RADIUS, {fill: CIRCUIT_BOARD_COLOR});
    }
  }
  for (const at of lonePins) {
    const {x, y} = px(at);
    painter.circle(x, y, LONE_PIN_RADIUS, {fill: CIRCUIT_BOARD_COLOR, stroke: {paint: LONE_PIN_COLOR, width: 2.5}});
  }
}
