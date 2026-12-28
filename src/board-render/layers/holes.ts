import {boardLookFor} from "../board-looks";
import {inkLook} from "../board-looks/ink-look";
import {SURFACE_PAD_RADIUS} from "../board-looks/surface-look";
import {squarePad} from "../board-surface";
import {GridPos, gridToPx} from "../../project-file/grid";
import {ProjectFile, SavedBoard} from "../../project-file/project-file";
import {isInWorkspace, isOnBoard} from "../../project-file/off-board";
import {BoardView, isHovered, isSelected, soleSelected} from "../board-view";
import {BoardLook} from "../board-looks/board-look";
import {Painter, Point, Stamp} from "../painter/painter";
import {HOLE_RADIUS, PAD_RADIUS, SELECTION_COLOR, SOLDER_COLOR, SOLDER_EDGE, SOLDER_JOINT_RADIUS} from "../palette";
import {INK_NOTE_SIZE, isInk} from "../ink";
import {solderJoints} from "./solder-side";
import {buildJoints, waitsForSolder} from "./build-marks";
import {boardHoles, hasHole} from "../../project-file/board-holes";
import {breadboardStripAt} from "../../project-file/breadboard";

// Every hole of the board: holes stamped, solder in each hole that gets some (a pin, a lead or a wire end, so the board shows where to solder), then the rings
// that mark the selected, hovered or placement-start hole, then the notes written under holes. Holes
// under a chip's body (`hidden`) aren't drawn, since the chip sits on top of them; its pins are.

const START_RING_COLOR = "#22c55e";
const HOVER_RING_COLOR = "#e2e8f0";
const NOTE_FONT = {family: "sans", size: 10} as const;
const NOTE_COLOR = "#a4a0a0";
// Notes show their first few letters, and all of it while the hole is hovered.
const NOTE_PREVIEW_LENGTH = 5;

const key = ([col, row]: GridPos) => `${col},${row}`;

// Fills the hole and a little of its pad, leaving the copper ring around it.
const SOLDER_FILL: Stamp = {
  id: "solder-fill",
  radius: HOLE_RADIUS + 2,
  draw(painter) {
    painter.circle(0, 0, HOLE_RADIUS + 1, {fill: SOLDER_COLOR, stroke: {paint: SOLDER_EDGE, width: 1}});
    painter.circle(-1.8, -1.8, 2, {fill: "#ffffff"});
  },
};

export function stampHoles(painter: Painter, board: SavedBoard, look: BoardLook, hidden?: Set<string>, x = 0, y = 0) {
  const holes: Point[] = [], markers: Point[] = [];
  for (const at of boardHoles(board)) {
    if (hidden?.has(key([at[0] + x, at[1] + y]))) continue;
    const [col, row] = at;
    const points = look.locator && squarePad("locator", col, row) ? markers : holes;
    points.push({x: gridToPx(col + x), y: gridToPx(row + y)});
  }
  painter.stamp(look.hole, holes);
  if (look.locator) painter.stamp(look.locator, markers);
}

export function drawHoles(painter: Painter, project: ProjectFile, look: BoardLook, hidden: Set<string>, view: BoardView) {
  if (project.board.panels) {
    for (const p of project.board.panels) stampHoles(painter, p, isInk(project, view) ? inkLook(p) : boardLookFor(p), hidden, p.x, p.y);
  } else stampHoles(painter, project.board, look, hidden);
  // A breadboard's holes are held, not soldered; its strips light up under the pointer.
  if (project.board.type === "breadboard") {
    drawBreadboardHover(painter, project, view);
    drawHoleMarks(painter, project, view);
    return;
  }
  // During a build guide's step, the holes it's still to solder have none yet.
  const joints = view.build && buildJoints(project, view.build);
  painter.stamp(SOLDER_FILL, solderJoints(project)
    .filter(at => !hidden.has(key(at)) && !waitsForSolder(view.build, joints, at))
    .map(([col, row]) => ({x: gridToPx(col), y: gridToPx(row)})));
  drawHoleMarks(painter, project, view);
}

// What's marked on the holes, whatever the board looks like: the rings round the selected, hovered
// and placement-start hole (or place off the board), and the notes written under holes.
export function drawHoleMarks(painter: Painter, project: ProjectFile, view: BoardView) {
  drawHoleRings(painter, view, project.board);
  const surface = project.board.type !== "breadboard" && view.style !== "circuit";
  const ink = isInk(project, view);
  for (const pad of project.pads) {
    const hovered = isHovered(view, {kind: "hole", at: pad.at});
    const text = hovered ? pad.note : pad.note.substring(0, NOTE_PREVIEW_LENGTH);
    const roomBelow = pad.at[1] < project.board.rows - 1;
    const offset = surface && roomBelow ? SURFACE_PAD_RADIUS + (ink ? 14 : 12) : PAD_RADIUS + 11;
    painter.text(text, gridToPx(pad.at[0]), gridToPx(pad.at[1]) + offset, {
      font: ink ? {...NOTE_FONT, size: INK_NOTE_SIZE, weight: 600} : NOTE_FONT, color: surface ? "#ffffff" : NOTE_COLOR, align: "center",
      ...(surface ? {halo: {color: "#101914", width: 2}} : {}),
    });
  }
}

// One ring per hole at most: selected wins over a placement's start, which wins over hover. A place
// in the space round the board for parts off it is ringed as a hole is. On the solder side they go
// round the joints.
export function drawHoleRings(painter: Painter, view: BoardView, board: SavedBoard) {
  // Not where a breadboard has no hole (its channel, its margins): nothing goes there.
  const onBoard = (at: GridPos) => isInWorkspace(board, at) && (board.type !== "breadboard" || !isOnBoard(board, at) || hasHole(board, at));
  const radius = view.solderSide ? SOLDER_JOINT_RADIUS + 1 : board.type === "perfboard" && view.style !== "circuit" ? SURFACE_PAD_RADIUS : PAD_RADIUS;
  const sole = soleSelected(view);
  const selected = sole?.kind === "hole" && onBoard(sole.at) ? sole.at : undefined;
  if (selected) {
    const x = gridToPx(selected[0]), y = gridToPx(selected[1]);
    painter.circle(x, y, radius + 4, {stroke: {paint: SELECTION_COLOR, width: 3}});
    painter.circle(x, y, radius + 1, {stroke: {paint: "#ffffff", width: 1.5}});
  }
  const start = view.startHole && onBoard(view.startHole) && !isSelected(view, {kind: "hole", at: view.startHole})
    ? view.startHole : undefined;
  if (start) {
    painter.circle(gridToPx(start[0]), gridToPx(start[1]), radius + 4, {stroke: {paint: START_RING_COLOR, width: 3}});
  }
  for (const item of view.hovered ?? []) {
    if (item.kind !== "hole" || !onBoard(item.at) || isSelected(view, item)) continue;
    if (start && start[0] === item.at[0] && start[1] === item.at[1]) continue;
    painter.circle(gridToPx(item.at[0]), gridToPx(item.at[1]), radius + 3, {stroke: {paint: HOVER_RING_COLOR, width: 2}});
  }
}

// On a breadboard, the hole under the pointer and the rest of its strip (or rail): what a lead put
// there would be joined to, as the board's contacts join them.
const STRIP_GLOW = "rgba(34, 197, 94, 0.30)";
const STRIP_GLOW_EDGE = "rgba(22, 163, 74, 0.85)";

function drawBreadboardHover(painter: Painter, project: ProjectFile, view: BoardView) {
  const board = project.board;
  if (board.type !== "breadboard") return;
  const hole = view.hovered?.find(item => item.kind === "hole");
  const strip = hole?.kind === "hole" ? breadboardStripAt(board, hole.at) : undefined;
  if (!strip) return;
  const xs = strip.map(([col]) => gridToPx(col)), ys = strip.map(([, row]) => gridToPx(row));
  const pad = PAD_RADIUS + 3;
  const left = Math.min(...xs) - pad, top = Math.min(...ys) - pad;
  painter.rect(left, top, Math.max(...xs) + pad - left, Math.max(...ys) + pad - top,
    {fill: STRIP_GLOW, stroke: {paint: STRIP_GLOW_EDGE, width: 1.5}}, pad);
}
