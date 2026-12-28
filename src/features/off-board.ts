import {isInWorkspace} from "../project-file/off-board";
import {panelAt} from "../project-file/panels";
import {mountOccupied} from "./spacer-mounts";
import {takenRefusal} from "./breadboard-holes";
import type {Part} from "../interfaces/placed-part.interface";
import {Point} from "../interfaces/point.interface";
import {BoardState} from "../state/BoardState";
import {Canvas} from "../state/Canvas";
import {breadboardHole} from "../project-file/breadboard";
import {holesAlong, toGridPos} from "../project-file/grid";

// Parts off the board (src/project-file/off-board.ts) as the editor places them: once the board keeps
// space round it (BoardState.offBoardSpace, the Board section's Off-board parts), its grid reaches
// into that space (IDot.offBoard), and a part goes there just as it goes on the board, all of it
// off. A part never sits across the board's edge, some pins on it and some off: placing, moving or
// turning one that way is refused. Without the space, a part hanging over the edge is left as it
// has always been.

// Whether a point, in drawing px, is a hole of the board rather than a place off it.
export function isOnBoardPoint(point: Point): boolean {
  return point.x > 0 && point.y > 0 && point.x < Canvas.gridWidth && point.y < Canvas.gridHeight;
}

// Whether these pins would sit across the board's edge, some on it and some off it.
export function pinsStraddleEdge(pins: Point[]): boolean {
  const panels = BoardState.setup.panels;
  if (panels && pins.length) {
    const first = panelAt(panels, toGridPos(pins[0]));
    const grid = {cols: holesAlong(Canvas.gridWidth), rows: holesAlong(Canvas.gridHeight), offBoardSpace: BoardState.offBoardSpace};
    return pins.some(pin => panelAt(panels, toGridPos(pin)) !== first ||
      (!first && (isOnBoardPoint(pin) || !isInWorkspace(grid, toGridPos(pin)))));
  }
  if (!BoardState.offBoardSpace) return false;
  let on = false, off = false;
  for (const pin of pins) {
    if (isOnBoardPoint(pin)) on = true;
    else off = true;
  }
  return on && off;
}

export function straddlesEdge(part: Part): boolean {
  return pinsStraddleEdge(part.getPinPositions());
}

// Whether a part is off the board: every pin of it off.
export function isOffBoardPart(part: Part): boolean {
  if (part.kind === "advanced-component" && part.anchorDot.mount) return false;
  const pins = part.getPinPositions();
  return (pins.length ? pins : part.getAnchorDots()).every(pin => !isOnBoardPoint(pin));
}

// What the board says where a placement would sit across its edge.
export const ACROSS_EDGE = "All on the board or all off it";

// Whether any of these pins would go where the board has no hole: a breadboard's channel, its
// margins, the rows its numbers are printed in, a rail's gaps (breadboard.ts).
export function pinsOutsideHoles(pins: Point[]): boolean {
  if (!BoardState.isBreadboard) return false;
  return pins.some(pin => isOnBoardPoint(pin) && !breadboardHole(BoardState.breadboard, toGridPos(pin)));
}

// What the board says where a pin would have no hole.
export const NO_HOLE = "Each pin needs a hole";

// A surface-mount part (src/parts/smd-packages.ts): soldered to the board's own pads, on its copper
// side, so never off the board, and never on a breadboard, which has no pads.
export function isSmdPart(part: Part): boolean {
  return part.kind === "standard-component" && !!part.getDefinition()?.smd;
}

// What the board says where a surface-mount part would have no pads.
export const SMD_OFF_BOARD = "SMD parts go on the board's pads";
export const SMD_ON_BREADBOARD = "SMD parts can't go on a breadboard";

// Why pins can't go there, if they can't: across the board's edge, or where there's no hole (or,
// for a surface-mount part's, `smd`, no pad).
export function pinsRefusal(pins: Point[], moving?: Part, smd = !!moving && isSmdPart(moving)): string | undefined {
  if (pinsStraddleEdge(pins)) return BoardState.setup.panels ? "Keep all pins on one board" : ACROSS_EDGE;
  if (smd && BoardState.isBreadboard) return SMD_ON_BREADBOARD;
  if (smd && pins.some(pin => !isOnBoardPoint(pin))) return SMD_OFF_BOARD;
  if (pinsOutsideHoles(pins)) return NO_HOLE;
  return BoardState.isBreadboard ? takenRefusal(pins.map(toGridPos), moving && [moving]) : undefined;
}

export function partRefusal(part: Part): string | undefined {
  if (part.kind === "advanced-component" && mountOccupied(part.anchorDot, part)) return "Mounting hole already in use";
  const pins = part.getPinPositions();
  if (BoardState.setup.panels && !pins.length && part.getAnchorDots().some(dot => dot.noHole)) return NO_HOLE;
  return pinsRefusal(pins, part);
}
