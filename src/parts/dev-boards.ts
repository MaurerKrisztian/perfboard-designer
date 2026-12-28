import {icDefinitionByName, LEGACY_ESP32_V1_NAME} from "./ic-definitions";

// The boards of dual-row modules (Modules › Dev Boards, and the user's own): how far each reaches round
// its two rows of pins, and what a plain one has on it. Shared by the 2D board, the 3D one and the
// catalog's pictures (tools/part-art), so all of them draw the same board. Sizes are in mm, a board
// standing upright: pin 1 top left, its USB socket at the top.

// The board runs this far past the pins at its sides and ends, and further at pin 1's end, where most
// have their USB socket, which stands out past its edge.
export const DEV_BOARD_EDGE = {side: 1.3, end: 1.27, socketEnd: 2.2, proud: 0.8} as const;

// The names printed beside the pins start this far in from them, and take this much room.
export const PIN_NAMES_IN = 1.2, PIN_NAME_ROOM = 2.3;

export const LED_LIGHTS = {red: "#ff5a4d", green: "#5fe08a", blue: "#5aa2ff", amber: "#ffc04a"} as const;

// The catalog's own board of that name, if it's that size too (a file may hold any chip by any name):
// its id in IC_DEFINITIONS.
export function catalogDevBoard(name: string, pinsPerRow: number, rowsApart: number): string | undefined {
  const own = icDefinitionByName(name);
  return own && own.heightPin === pinsPerRow && own.widthPin - 1 === rowsApart ? own.id : undefined;
}

// Only the original unqualified 30-pin footprint needs a decision. A chosen 0.9" board is valid.
export function needsEsp32WidthCheck(ic: {name: string; widthPin: number; heightPin: number; rotation: number}): boolean {
  if (ic.name !== LEGACY_ESP32_V1_NAME) return false;
  const [across, along] = ic.rotation % 180 ? [ic.heightPin, ic.widthPin] : [ic.widthPin, ic.heightPin];
  return across === 10 && along === 15;
}

// What a board nobody has drawn gets, for any size: as much of a socket, a chip, a button and lights as
// there's room for. Places are along the board from its middle, pin 1's end negative.
export interface PlainBoard {
  mask: string;
  usb: boolean;
  chip?: {at: number; size: number; turn: 0 | 45};
  button?: number;
  // Its lights, side by side.
  lights?: number;
  // Where its name is printed, and how high.
  name: readonly [at: number, height: number];
}

export function plainBoard(width: number, length: number): PlainBoard {
  const end = length / 2;
  // Between the names beside the pins, and from the socket to the far end.
  const inner = width - 2 * (DEV_BOARD_EDGE.side + PIN_NAMES_IN + PIN_NAME_ROOM - 0.4);
  const usb = inner >= 7 && length >= 14;
  const from = -end + (usb ? 6.4 : 1), room = end - 1 - from;
  const chip = Math.min(9, inner * (inner > 9 ? 0.62 : 0.7), room * 0.5);
  const at = from + Math.max(chip * 0.78, room * 0.32);
  const below = at + chip * 0.78;
  const roomy = inner >= 7 && end - below > 12;
  return {
    mask: "#1f4fa3", usb,
    ...(chip > 2 ? {chip: {at, size: chip, turn: inner >= 7 ? 45 : 0}} : {}),
    ...(roomy ? {button: below + 2.4, lights: below + 5.4} : {}),
    // Past the chip, or with no room for one between the names, at pin 1's end, clear of the pins.
    name: chip > 2 ? [Math.min(end - 1.6, below + (roomy ? 7.6 : (end - below) * 0.55)), Math.min(2, Math.max(0.8, (end - below) * 0.5))] : [-end + 1.65, 1.5],
  };
}
