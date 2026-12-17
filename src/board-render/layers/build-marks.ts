import {GridPos, gridToPx} from "../../project-file/grid";
import {partPins} from "../../project-file/pin-positions";
import {ProjectFile, SavedWire} from "../../project-file/project-file";
import {solderedHoles, wireFittings} from "../../project-file/wire-fittings";
import {BoardItem, BoardView} from "../board-view";
import {artistFor, boardParts} from "../artists";
import {BoardPart} from "../artists/part-artist";
import {Painter} from "../painter/painter";
import {PAD_RADIUS} from "../palette";
import {drawnWidthOf, wireLine} from "./wires";

// A build guide's step on the board (view.build): what the step still has to do, marked where it
// goes so it can be found at a glance. Each part gets a dashed outline round everything it draws,
// each wire a glow along its route, and every hole they're soldered into a ring, all in the build
// guide's colour; drawn over everything, like a lit net. From the solder side only the rings show,
// on the joints still to solder (drawSolderSide leaves those bare), and the outlines of the
// surface-mount parts going on there. The thing pointed at (`focus`)
// stands out: a solid outline, a stronger glow and haloed rings, the rest of the step faded back.

export const BUILD_COLOR = "#38bdf8";
const BUILD_WASH = "rgba(56, 189, 248, 0.12)";
const BUILD_FOCUS_WASH = "rgba(56, 189, 248, 0.24)";
const BUILD_GLOW = "rgba(56, 189, 248, 0.4)";
const BUILD_HALO = "rgba(56, 189, 248, 0.45)";
const OUTLINE_PAD = 9;
// How strongly the rest of a step is drawn while one thing in it is pointed at.
const FADED = 0.35;

const key = ([col, row]: GridPos) => `${col},${row}`;

// Whether two marks are the same thing.
export function sameBoardItem(a: BoardItem | undefined, b: BoardItem | undefined): boolean {
  if (!a || !b) return false;
  if (a.kind === "part" && b.kind === "part") return a.ref === b.ref;
  if (a.kind === "wire" && b.kind === "wire") return a.index === b.index;
  return a.kind === "hole" && b.kind === "hole" && a.at[0] === b.at[0] && a.at[1] === b.at[1];
}

// Draws the rest of a step: faded while one thing in it is pointed at.
export function drawBuildRest(painter: Painter, faded: boolean, draw: () => void) {
  if (faded) painter.group({opacity: FADED}, draw);
  else draw();
}

// The holes an item is soldered into: a part's pins, a jumper's ends (not a lead's fastened to a
// connector), every hole of a solder path.
export function buildMarkHoles(project: ProjectFile, item: BoardItem): GridPos[] {
  if (item.kind === "hole") return [item.at];
  if (item.kind === "wire") {
    const wire = project.wires[item.index];
    if (!wire) return [];
    return solderedHoles(wire, wireFittings(project)[item.index]);
  }
  return partPins(project).find(part => part.ref === item.ref)?.pins.map(pin => pin.at) ?? [];
}

// The joints of a step: those still to solder (holes of what it has to do) and those soldered
// already (holes of everything else on the board, a cut's aside).
export function buildJoints(project: ProjectFile, build: NonNullable<BoardView["build"]>): {pending: GridPos[]; soldered: Set<string>} {
  const pending = new Map<string, GridPos>();
  for (const item of build.todo) {
    if (item.kind === "hole") continue;
    for (const at of buildMarkHoles(project, item)) pending.set(key(at), at);
  }
  const todoParts = new Set(build.todo.flatMap(item => item.kind === "part" ? [item.ref] : []));
  const todoWires = new Set(build.todo.flatMap(item => item.kind === "wire" ? [item.index] : []));
  const soldered = new Set<string>();
  for (const part of partPins(project)) {
    if (!todoParts.has(part.ref)) for (const pin of part.pins) soldered.add(key(pin.at));
  }
  const fittings = wireFittings(project);
  project.wires.forEach((wire, index) => {
    if (todoWires.has(index)) return;
    for (const at of solderedHoles(wire, fittings[index])) soldered.add(key(at));
  });
  return {pending: [...pending.values()], soldered};
}

// Whether a hole is waiting for solder and has none yet: only what the step still has to do is
// soldered there.
export function waitsForSolder(build: NonNullable<BoardView["build"]> | undefined, joints: ReturnType<typeof buildJoints> | undefined, at: GridPos): boolean {
  return !!build && !!joints && !joints.soldered.has(key(at)) && joints.pending.some(hole => hole[0] === at[0] && hole[1] === at[1]);
}

// A ring round a hole still to do: the build colour, with a light line inside it; haloed when it's
// the hole of the thing pointed at.
export function drawBuildRing(painter: Painter, x: number, y: number, focused = false) {
  if (focused) painter.circle(x, y, PAD_RADIUS + 9, {stroke: {paint: BUILD_HALO, width: 6}});
  painter.circle(x, y, PAD_RADIUS + 5, {stroke: {paint: BUILD_COLOR, width: focused ? 3.5 : 3}});
  painter.circle(x, y, PAD_RADIUS + 1.5, {stroke: {paint: "rgba(255,255,255,0.85)", width: 1.5}});
}

// A wire still to do: a glow along its route with a dashed line down the middle; the one pointed at
// glows brighter, the line down it solid.
export function drawBuildWire(painter: Painter, wire: SavedWire, focused = false) {
  painter.line(wireLine(wire), {paint: focused ? BUILD_HALO : BUILD_GLOW, width: drawnWidthOf(wire) + (focused ? 20 : 14), cap: "round", join: "round"});
  painter.line(wireLine(wire), {paint: BUILD_COLOR, width: focused ? 3 : 2, cap: "round", join: "round", ...(focused ? {} : {dash: [8, 6]})});
}

// The wires a step still has to do, by index.
export function buildWires(build: BoardView["build"]): Set<number> {
  return new Set(build?.todo.flatMap(item => item.kind === "wire" ? [item.index] : []) ?? []);
}

// A part still to put in: an outline round everything it draws; solid, haloed, when it's the thing
// pointed at.
export function drawBuildPart(painter: Painter, part: BoardPart, focused = false) {
  const extent = artistFor(part).extent(part.entry);
  if (!extent) return;
  const pad = OUTLINE_PAD + (focused ? 3 : 0);
  const box = [extent.x - pad, extent.y - pad, extent.w + 2 * pad, extent.h + 2 * pad] as const;
  if (focused) painter.rect(box[0] - 4, box[1] - 4, box[2] + 8, box[3] + 8, {stroke: {paint: BUILD_HALO, width: 6}}, 16);
  painter.rect(...box, {
    fill: focused ? BUILD_FOCUS_WASH : BUILD_WASH, stroke: {paint: BUILD_COLOR, width: focused ? 3.5 : 3, ...(focused ? {} : {dash: [10, 7]})},
  }, 12);
}

// On the component side (the realistic board and the circuit view).
export function drawBuildMarks(painter: Painter, project: ProjectFile, build: NonNullable<BoardView["build"]>) {
  const parts = boardParts(project);
  const {focus} = build;
  const focusHoles = new Set(focus ? buildMarkHoles(project, focus).map(key) : []);
  const mark = (item: BoardItem, focused: boolean) => {
    if (item.kind === "wire") {
      const wire = project.wires[item.index];
      if (wire) drawBuildWire(painter, wire, focused);
    } else if (item.kind === "part") {
      const part = parts.find(p => p.entry.ref === item.ref);
      if (part) drawBuildPart(painter, part, focused);
    }
  };
  drawBuildRest(painter, !!focus, () => {
    const rings = new Map<string, GridPos>();
    for (const item of build.todo) {
      if (sameBoardItem(item, focus)) continue;
      for (const at of buildMarkHoles(project, item)) if (!focusHoles.has(key(at))) rings.set(key(at), at);
      mark(item, false);
    }
    for (const [col, row] of rings.values()) drawBuildRing(painter, gridToPx(col), gridToPx(row));
  });
  if (!focus) return;
  mark(focus, true);
  for (const at of buildMarkHoles(project, focus)) drawBuildRing(painter, gridToPx(at[0]), gridToPx(at[1]), true);
}
