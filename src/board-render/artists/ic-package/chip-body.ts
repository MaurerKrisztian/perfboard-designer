import {DEV_BOARD_EDGE} from "../../../parts/dev-boards";
import {isModulePart} from "../../../parts/ic-package";
import {GRID_PITCH_PX, gridToPx} from "../../../project-file/grid";
import type {Rotation} from "../../../project-file/project-file";
import {Point} from "../../painter/painter";
import {PX_PER_MM} from "../../palette";
import {Rect} from "../advanced-geometry";

// Where a dual-row part's body is round its pins, for its drawing and for the editor's hit test
// (Ic.containsPoint), so they agree: a DIP's stands inside its pin rows and runs past their ends, and a
// board's runs past them all round, furthest at pin 1's end, where its USB socket is.

// A chip as a project file holds it (SavedIc), its footprint already swapped for 90°/270°.
export interface ChipPlace {
  name: string;
  category?: string;
  at: readonly [number, number];
  widthPin: number;
  heightPin: number;
  rotation: Rotation;
}

// A DIP's body runs this far past its first and last pin.
export const DIP_OVERHANG = 22;

const {side, end, socketEnd, proud} = DEV_BOARD_EDGE;
export const BOARD_SIDE = side * PX_PER_MM;
export const BOARD_FAR_END = end * PX_PER_MM;
export const BOARD_SOCKET_END = (end + socketEnd) * PX_PER_MM;
// How far its USB socket stands out past pin 1's end of the board.
export const SOCKET_PROUD = proud * PX_PER_MM;

export const isBoard = ({category, name}: {category?: string; name: string}) => isModulePart(category, name);

// How many pins each row has and how far apart the rows are (holes), however it's turned.
export function chipRows({widthPin, heightPin, rotation}: Omit<ChipPlace, "at">): {pinsPerRow: number; rowsApart: number} {
  const sideways = rotation === 90 || rotation === 270;
  return {pinsPerRow: sideways ? widthPin : heightPin, rowsApart: (sideways ? heightPin : widthPin) - 1};
}

// The part standing upright (pin 1 top left, its rows running down): where its pin 1 is on the board
// and the turn that puts it as it lies there.
export function chipFrame(chip: ChipPlace): {at: Point; angle: number} {
  const x = gridToPx(chip.at[0]), y = gridToPx(chip.at[1]);
  const w = (chip.widthPin - 1) * GRID_PITCH_PX, h = (chip.heightPin - 1) * GRID_PITCH_PX;
  switch (chip.rotation) {
    case 90: return {at: {x: x + w, y}, angle: Math.PI / 2};
    case 180: return {at: {x: x + w, y: y + h}, angle: Math.PI};
    case 270: return {at: {x, y: y + h}, angle: -Math.PI / 2};
    default: return {at: {x, y}, angle: 0};
  }
}

// Its body's box upright, round pin 1 at the origin. `socket`: with a board's USB socket.
export function uprightBody(chip: ChipPlace, socket = false): Rect {
  const {pinsPerRow, rowsApart} = chipRows(chip);
  const w = rowsApart * GRID_PITCH_PX, h = (pinsPerRow - 1) * GRID_PITCH_PX;
  if (!isBoard(chip)) return {x: 0, y: -DIP_OVERHANG, w, h: h + 2 * DIP_OVERHANG};
  const top = BOARD_SOCKET_END + (socket ? SOCKET_PROUD : 0);
  return {x: -BOARD_SIDE, y: -top, w: w + 2 * BOARD_SIDE, h: h + top + BOARD_FAR_END};
}

// The same as it lies on the board, in drawing px.
export function chipBody(chip: ChipPlace, socket = false): Rect {
  const {at, angle} = chipFrame(chip), {x, y, w, h} = uprightBody(chip, socket);
  const cos = Math.round(Math.cos(angle)), sin = Math.round(Math.sin(angle));
  const corner = (px: number, py: number) => ({x: at.x + px * cos - py * sin, y: at.y + px * sin + py * cos});
  const a = corner(x, y), b = corner(x + w, y + h);
  return {x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y)};
}
