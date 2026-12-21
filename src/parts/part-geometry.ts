import {AdvancedComponentDefinition, PartSide, PIN_TILE_HALF, PinOffset, rectangularOutline} from "./advanced-component-definitions";
import {HOLE_PITCH_MM} from "../project-file/grid";
import {Rotation, rotateOffset} from "./rotate-offset";

// Where a placed part's pins and body are, worked out once from its placement, in grid units:
// x = column, y = row, from the top-left hole, with fractions for outlines that don't sit on holes.
// Everything that needs to know uses this one copy: the nets and the MCP server (through
// src/project-file/pin-positions.ts), the board renderer and the editor's hit tests (through
// src/board-render/artists/advanced-geometry.ts, in drawing px) and the 3D viewer.

export interface GridPoint {
  x: number;
  y: number;
}

// Edges included.
export interface GridBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// How far a part's body reaches past its outermost pins (and covered holes) when it has no
// outline of its own: 16px at the 50px pitch.
export const BODY_PAD = 0.32;

export function boxAround(points: GridPoint[], pad: number): GridBox {
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  return {left: Math.min(...xs) - pad, top: Math.min(...ys) - pad, right: Math.max(...xs) + pad, bottom: Math.max(...ys) + pad};
}

// A fixed-pin (advanced) part, as a project file places it.
export interface AdvancedPlacement {
  upright?: true;
  // A corner drill sits in the bare rim, outside the electrical grid.
  cornerMount?: true;
  // The anchor pin (the definition's first pin), or a grid-sizable block's top-left pin.
  at: readonly [number, number];
  rotation: Rotation;
  // Only used by grid-sizable parts (header pins): the size of the block the user spanned.
  rows: number;
  cols: number;
}

// Shared by the top view and 3D assembly. The vertical pin rises through the
// insulator, then bends towards the PCB. Turning about the pin row leaves
// pin 1 in place even for displays with the header along the opposite edge.
export const MODULE_BOARD_THICKNESS = 1.6;
export const MODULE_STANDOFF_MM = 2.5;
export const UPRIGHT_FACE_MM = HOLE_PITCH_MM / 2 + MODULE_BOARD_THICKNESS;
export const UPRIGHT_PIN_TIP_MM = UPRIGHT_FACE_MM + 1.1;

export interface UprightProfile extends GridBox {
  direction: 1 | -1;
  bendHeightMm: number;
}

export function uprightProfile(def: AdvancedComponentDefinition): UprightProfile | undefined {
  if (!def.uprightBody || !def.bodyOutline) return;
  const {left, top, right, bottom} = boxAround(def.bodyOutline.map(({dx, dy}) => ({x: dx, y: dy})), 0);
  const direction = -top > bottom ? 1 : -1;
  const reach = Math.max(UPRIGHT_PIN_TIP_MM, UPRIGHT_FACE_MM + def.uprightBody.depthMm) / HOLE_PITCH_MM;
  const back = -direction * 0.5;
  const front = direction * reach;
  return {
    left: Math.min(left, -0.5), right: Math.max(right, def.pinOffsets.length - 0.5),
    top: Math.min(back, front), bottom: Math.max(back, front), direction,
    bendHeightMm: MODULE_STANDOFF_MM + Math.min(-top, bottom) * HOLE_PITCH_MM,
  };
}

export interface AdvancedShape {
  upright?: UprightProfile;
  // In the definition's pin order (pin 1 first).
  pins: GridPoint[];
  // Holes the body covers that aren't pins (e.g. a pot's skipped holes).
  covered: GridPoint[];
  // The body's outline polygon; empty when the body is just the padded box around the pins.
  outline: GridPoint[];
  // Where the part's artwork is centred.
  iconAnchor: GridPoint;
  // The body's box: the outline's, else the pins' and covered holes' padded by BODY_PAD.
  body: GridBox;
}

// A fixed-pin part's pins relative to its anchor, before rotation: the definition's, or for a
// grid-sizable part (header pins) the rows × cols block, row by row.
export function advancedPinOffsets(def: AdvancedComponentDefinition, rows: number, cols: number): PinOffset[] {
  if (!def.gridSizable) return def.pinOffsets;
  const offsets: PinOffset[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) offsets.push({dx: col, dy: row});
  }
  return offsets;
}

// How many pins a placed fixed-pin part has, as advancedPinOffsets lists them: a pin block's
// rows × cols, else its package's.
export function advancedPinCount(def: AdvancedComponentDefinition, rows: number, cols: number): number {
  return def.gridSizable ? rows * cols : def.pinOffsets.length;
}

// Pin `pin`'s number once a rows × cols pin block is transposed to cols × rows about its top-left
// pin (how the editor turns one). Pins are numbered row by row (advancedPinOffsets), so every pin
// of a block more than one row and one column wide moves to another number.
export function transposedPinNumber(pin: number, rows: number, cols: number): number {
  const row = Math.floor((pin - 1) / cols);
  const col = (pin - 1) % cols;
  return col * rows + row + 1;
}

export function advancedPartShape(def: AdvancedComponentDefinition, part: AdvancedPlacement): AdvancedShape {
  const place = (offsets: PinOffset[]): GridPoint[] => offsets.map(({dx, dy}) => {
    const r = rotateOffset(dx, dy, part.rotation);
    return {x: part.at[0] + r.x, y: part.at[1] + r.y};
  });

  const pins = place(advancedPinOffsets(def, part.rows, part.cols));
  const covered = part.cornerMount ? [] : place(def.shadedOffsets ?? []);

  const upright = part.upright ? uprightProfile(def) : undefined;
  let outline: GridPoint[] = [];
  if (upright) {
    const {left, top, right, bottom} = upright;
    outline = place(rectangularOutline(left, top, right, bottom));
  } else if (def.gridSizable) {
    // The block's footprint is its pin lattice grown by half a tile on every side, so the
    // outline traces the outer edge of the drawn tiles rather than their pin centers.
    const left = -PIN_TILE_HALF, top = -PIN_TILE_HALF;
    const right = part.cols - 1 + PIN_TILE_HALF, bottom = part.rows - 1 + PIN_TILE_HALF;
    outline = place(rectangularOutline(left, top, right, bottom));
  } else if (def.bodyOutline) {
    outline = place(def.bodyOutline);
  }

  let iconAnchor: GridPoint;
  if (upright) {
    const center = 0.5 + MODULE_BOARD_THICKNESS / (2 * HOLE_PITCH_MM);
    iconAnchor = place([{dx: (upright.left + upright.right) / 2, dy: upright.direction * center}])[0];
  } else if (def.iconOffset) {
    iconAnchor = place([def.iconOffset])[0];
  } else {
    const box = boxAround(pins, 0);
    iconAnchor = {x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2};
  }

  const body = outline.length >= 3 ? boxAround(outline, 0) : boxAround([...pins, ...covered], BODY_PAD);
  return {pins, covered, outline, iconAnchor, body, ...(upright ? {upright} : {})};
}

// One hole's step toward a side of a part as drawn unturned: "down" is toward the last row.
const SIDE_STEPS: Record<PartSide, PinOffset> = {up: {dx: 0, dy: -1}, down: {dx: 0, dy: 1}, left: {dx: -1, dy: 0}, right: {dx: 1, dy: 0}};

export function sideStep(side: PartSide): PinOffset {
  return SIDE_STEPS[side];
}

// Which way a side of a part faces on the board once the part is turned (clockwise, as its pins
// are): a screw terminal's wire openings, down unturned, face left at 90.
export function turnedSide(side: PartSide, rotation: Rotation): PartSide {
  const {dx, dy} = SIDE_STEPS[side];
  const {x, y} = rotateOffset(dx, dy, rotation);
  return (Object.keys(SIDE_STEPS) as PartSide[]).find(s => SIDE_STEPS[s].dx === Math.round(x) && SIDE_STEPS[s].dy === Math.round(y)) ?? side;
}

// A dual-row part (DIP chip or dev board), as a project file places it: its top-left pin and its
// footprint in holes, already swapped for 90°/270°.
export interface IcPlacement {
  at: readonly [number, number];
  widthPin: number;
  heightPin: number;
  rotation: Rotation;
}

// Which row of the chip a pin is in, as seen on the board.
export type IcSide = "left" | "right" | "top" | "bottom";

// A chip's pins, sorted by number, in DIP order: pin 1 top-left at rotation 0, then down that
// row and back up the other (counter-clockwise seen from above). The rotation turns the whole
// chip, so pin 1 follows the notch.
export function icPins(ic: IcPlacement): {pin: number; at: [number, number]; side: IcSide}[] {
  const [left, top] = ic.at;
  const pins: {pin: number; at: [number, number]; side: IcSide}[] = [];
  // Turning the chip moves pin 1 round the corners clockwise: top left (0°), top right (90°),
  // bottom right (180°), bottom left (270°). Pins 1..n run down from it along its row, and
  // n+1..2n back along the other, so numbering stays counter-clockwise: a turn, never a mirror.
  if (ic.rotation === 0 || ic.rotation === 180) {
    const perSide = ic.heightPin;
    const right = left + ic.widthPin - 1;
    for (let i = 0; i < perSide; i++) {
      pins.push({pin: ic.rotation === 0 ? i + 1 : perSide + 1 + i, at: [left, top + i], side: "left"});
      pins.push({pin: ic.rotation === 0 ? perSide * 2 - i : perSide - i, at: [right, top + i], side: "right"});
    }
  } else {
    const perSide = ic.widthPin;
    const bottom = top + ic.heightPin - 1;
    for (let i = 0; i < perSide; i++) {
      pins.push({pin: ic.rotation === 90 ? perSide - i : perSide * 2 - i, at: [left + i, top], side: "top"});
      pins.push({pin: ic.rotation === 90 ? perSide + 1 + i : i + 1, at: [left + i, bottom], side: "bottom"});
    }
  }
  return pins.sort((a, b) => a.pin - b.pin);
}
