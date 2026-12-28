import {GridPos, gridToPx} from "../../project-file/grid";
import {partPins} from "../../project-file/pin-positions";
import {ProjectFile} from "../../project-file/project-file";
import {isOnBoard} from "../../project-file/off-board";
import {solderedHoles, wireFittings} from "../../project-file/wire-fittings";
import {Painter} from "../painter/painter";
import {CUT_COLOR, LABEL_COLOR, LABEL_HALO, PAD_RADIUS, PIN1_SQUARE_COLOR, SOLDER_COLOR, SOLDER_EDGE, SOLDER_JOINT_RADIUS} from "../palette";
import {BoardView} from "../board-view";
import {buildJoints, buildMarkHoles, drawBuildRest, drawBuildRing, sameBoardItem, waitsForSolder} from "./build-marks";

// What the solder side view marks over the mirrored board (drawBoard does the board itself): a
// blob of solder on every hole that needs one, a square round pin 1 of every part with more than
// two pins (so a chip can't go in backwards), each part's ref by its joints, and a stripboard's
// cuts. Drawn outside the mirrored group, at mirrored positions, so the text reads the right way.

const SOLDER_SHINE = "#ffffff";
const REF_FONT = {family: "sans", size: 11, weight: 700} as const;

const key = ([col, row]: GridPos) => `${col},${row}`;

// Every hole to solder: each part's pins and leads, each jumper's ends (but a lead's fastened to a
// connector) and every hole a solder path covers. Once each. Holes of the board only: off it, a wire
// is soldered to a part's pin, not into a hole.
export function solderJoints(project: ProjectFile): GridPos[] {
  const joints = new Map<string, GridPos>();
  const add = (at: GridPos) => {
    if (isOnBoard(project.board, at)) joints.set(key(at), at);
  };
  for (const part of partPins(project)) {
    for (const pin of part.pins) add(pin.at);
  }
  const fittings = wireFittings(project);
  project.wires.forEach((wire, index) => {
    for (const at of solderedHoles(wire, fittings[index])) add(at);
  });
  return [...joints.values()];
}

// The board is `width` px wide; a hole's x as seen from below.
const mirroredX = (col: number, width: number) => width - gridToPx(col);

// Pin 1 of each part with more than two pins, on the board.
export function firstPins(project: ProjectFile): GridPos[] {
  const firsts: GridPos[] = [];
  for (const part of partPins(project)) {
    const first = part.pins.length > 2 ? part.pins.find(pin => pin.pin === 1) : undefined;
    if (first && isOnBoard(project.board, first.at)) firsts.push(first.at);
  }
  return firsts;
}

// The joints under the surface-mount parts' ends, inside the mirrored group: drawn before those parts,
// which lie on them, so the solder shows round their ends and not over what they're marked with (a
// diode's band, an LED's cathode end), which is read from this side.
export function drawPadJoints(painter: Painter, project: ProjectFile, build?: BoardView["build"]) {
  const pads = copperPads(project);
  const joints = build && buildJoints(project, build);
  for (const at of solderJoints(project)) {
    if (pads.has(key(at)) && !waitsForSolder(build, joints, at)) drawJoint(painter, gridToPx(at[0]), gridToPx(at[1]), 1);
  }
}

// Paint joints beneath copper-side components, so they never cover the header openings.
function copperPads(project: ProjectFile): Set<string> {
  return new Set(partPins(project).flatMap(part => part.side === "bottom" || part.bottomHeader ? part.pins.map(pin => key(pin.at)) : []));
}

// A blob of solder, its shine to the upper left (`shineSide` 1 in the mirrored group, which turns it).
function drawJoint(painter: Painter, x: number, y: number, shineSide: 1 | -1 = -1) {
  painter.circle(x, y, SOLDER_JOINT_RADIUS, {fill: SOLDER_COLOR, stroke: {paint: SOLDER_EDGE, width: 2}});
  painter.circle(x + 2.5 * shineSide, y - 2.5, 3.2, {fill: SOLDER_SHINE});
}

// Every other joint. During a build guide's step (`build`), the joints it still has to solder are left
// bare and ringed.
export function drawSolderJoints(painter: Painter, project: ProjectFile, width: number, build?: BoardView["build"]) {
  const half = PAD_RADIUS + 5;
  for (const [col, row] of firstPins(project)) {
    painter.rect(mirroredX(col, width) - half, gridToPx(row) - half, half * 2, half * 2, {stroke: {paint: PIN1_SQUARE_COLOR, width: 2.5}}, 2);
  }
  const joints = build && buildJoints(project, build);
  const pads = copperPads(project);
  for (const at of solderJoints(project)) {
    if (pads.has(key(at)) || waitsForSolder(build, joints, at)) continue;
    drawJoint(painter, mirroredX(at[0], width), gridToPx(at[1]));
  }
  // The joints still to solder and the cuts still to make, ringed; those of the thing pointed at
  // haloed, the rest faded back.
  const focus = build?.focus;
  const focusHoles = focus ? buildMarkHoles(project, focus) : [];
  const isFocus = (at: GridPos) => focusHoles.some(hole => hole[0] === at[0] && hole[1] === at[1]);
  drawBuildRest(painter, !!focus, () => {
    for (const at of joints?.pending ?? []) if (!isFocus(at)) drawBuildRing(painter, mirroredX(at[0], width), gridToPx(at[1]));
    for (const item of build?.todo ?? []) {
      if (item.kind === "hole" && !sameBoardItem(item, focus) && !isFocus(item.at)) drawBuildRing(painter, mirroredX(item.at[0], width), gridToPx(item.at[1]));
    }
  });
  for (const [col, row] of focusHoles) drawBuildRing(painter, mirroredX(col, width), gridToPx(row), true);
}

// Each part's ref at the middle of its pins, so a joint can be told from its neighbours.
export function drawSolderRefs(painter: Painter, project: ProjectFile, width: number, size: number = REF_FONT.size) {
  for (const part of partPins(project)) {
    if (!part.pins.length) continue;
    const col = part.pins.reduce((sum, pin) => sum + pin.at[0], 0) / part.pins.length;
    const row = part.pins.reduce((sum, pin) => sum + pin.at[1], 0) / part.pins.length;
    painter.text(part.ref, mirroredX(col, width), gridToPx(row) + size * 4 / REF_FONT.size, {
      font: {...REF_FONT, size}, color: LABEL_COLOR, align: "center", halo: LABEL_HALO,
    });
  }
}

// A stripboard's cuts, made from this side: a red cross on each.
export function drawCutMarks(painter: Painter, cuts: GridPos[], width: number) {
  const r = PAD_RADIUS;
  for (const [col, row] of cuts) {
    const x = mirroredX(col, width), y = gridToPx(row);
    const stroke = {paint: CUT_COLOR, width: 3.5, cap: "round" as const};
    painter.line([{x: x - r, y: y - r}, {x: x + r, y: y + r}], stroke);
    painter.line([{x: x - r, y: y + r}, {x: x + r, y: y - r}], stroke);
  }
}
