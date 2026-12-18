import {MOUNT_INSET, MOUNT_MM, mountingHoles} from "../project-file/mounting-holes";
import {BoardGrid, boardSizeMm} from "../project-file/board-size";
import type {BoardAppearance} from "../project-file/board-appearance";
import {HOLE_PITCH_MM} from "../project-file/grid";
import {columnLabel, rowLabel} from "../project-file/hole-names";
import type {SavedBoard} from "../project-file/project-file";

// The physical features shared by flat artwork and the 3D model. Distances are mm
// from the centre of the board, x to the right, y down, looking at the component side.
export const PAD_MM = 1.8;
export const DRILL_MM = 1;
export const CORNER_MM = 1.2;
export {MOUNT_MM, mountingHoles};

export const FINISHES = {
  tin: {name: "Tin", metal: "#c5cdd1", light: "#f6f8f9", dark: "#859096"},
  copper: {name: "Copper", metal: "#d48b52", light: "#ffc18b", dark: "#884622"},
  gold: {name: "Gold", metal: "#dfad46", light: "#ffea9d", dark: "#9d6919"},
};

export function squarePad(pads: BoardAppearance["pads"], col: number, row: number): boolean {
  return pads === "square" || (pads === "locator" && col % 5 === 4 && row % 5 === 4);
}

// Undrilled pads along the two short edges. Keep a band for printed labels
// between these pads and the grid, even when the printing is turned off.
const EDGE_INSET = 0.35;
const EDGE_LENGTH = 2.8;
const EDGE_BAND = EDGE_INSET + EDGE_LENGTH;

export function hasEdgeSpace(board: BoardGrid) {
  const {width, height, nominal} = boardSizeMm(board);
  const margin = (Math.max(width, height) - Math.max(board.cols, board.rows) * HOLE_PITCH_MM) / 2;
  return board.type === "perfboard" && nominal && margin >= EDGE_BAND + 1.25;
}

export function edgePadLayout(board: BoardGrid, surface: BoardAppearance) {
  if (!surface.edgePads || !hasEdgeSpace(board)) return;
  const {width, height} = boardSizeMm(board);
  const across = width < height;
  const count = across ? board.cols : board.rows;
  const offset = Math.max(width, height) / 2 - EDGE_INSET - EDGE_LENGTH / 2;
  const mounts = surface.mounting && mountingHoles(board).length > 0;
  const centers: {x: number; y: number}[] = [];
  for (let i = 0; i < count; i++) {
    const along = (i - (count - 1) / 2) * HOLE_PITCH_MM;
    // Leave room for the corners of a 5.5 mm across-flats hex spacer.
    if (mounts && Math.min(width, height) / 2 - MOUNT_INSET - Math.abs(along) < PAD_MM / 2 + 5.5 / Math.sqrt(3)) continue;
    for (const sign of [-1, 1]) {
      centers.push(across ? {x: along, y: sign * offset} : {x: sign * offset, y: along});
    }
  }
  return {centers, width: across ? PAD_MM : EDGE_LENGTH, height: across ? EDGE_LENGTH : PAD_MM};
}

export function silkColor({color, silk}: BoardAppearance) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  const light = 0.299 * r + 0.587 * g + 0.114 * b > 152;
  return silk === "black" || (silk === "auto" && light) ? "#161917" : "#f4f4e9";
}

export interface BoardLetter {
  x: number;
  y: number;
  text: string;
  size: number;
  maxWidth: number;
}

// Keep printing out of the pads and screw holes, including on a rotated stock size.
// Back face lettering reads normally, with the column order reversed.
export function boardLetters(board: SavedBoard, mirrored: boolean): BoardLetter[] {
  if (board.type === "breadboard" || !board.appearance || board.appearance.silk === "none") return [];
  const {width, height} = boardSizeMm(board);
  const holes = board.appearance.mounting ? mountingHoles(board) : [];
  const edged = board.appearance.edgePads && (mirrored || board.appearance.sides === "double") && hasEdgeSpace(board);
  const letters: BoardLetter[] = [];
  const line = (across: boolean, count: number, edge: number, grid: number) => {
    const space = edge - grid;
    // On the edges with screw holes, use the narrow band between pad and
    // drill for the whole line, keeping the labels level with one another.
    const drills = holes.length && space > MOUNT_INSET + MOUNT_MM / 2;
    const reserve = edged && across === (width < height) ? EDGE_BAND : 0;
    const gap = space - Math.max(reserve, drills ? MOUNT_INSET + MOUNT_MM / 2 : 0);
    const inset = Math.min(1.05, (gap - (HOLE_PITCH_MM - PAD_MM) / 2) / 2);
    const size = Math.min(1.05, gap + 0.25);
    const maxWidth = across ? 2.15 : Math.min(2.1, gap + 0.25);
    for (let i = 0; i < count; i++) {
      const along = (i - (count - 1) / 2) * HOLE_PITCH_MM;
      const text = across ? columnLabel(board, i) : rowLabel(board, i);
      for (const sign of [-1, 1]) {
        const offset = sign * (grid + inset);
        const x = across ? (mirrored ? -along : along) : offset;
        const y = across ? offset : along;
        letters.push({x, y, text, size, maxWidth});
      }
    }
  };
  line(true, board.cols, height / 2, board.rows * HOLE_PITCH_MM / 2);
  line(false, board.rows, width / 2, board.cols * HOLE_PITCH_MM / 2);
  return letters;
}
