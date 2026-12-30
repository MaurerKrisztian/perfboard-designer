import {icDefinitionByName, LEGACY_ESP32_V1_NAME} from "./ic-definitions";
import {HOLE_PITCH_MM} from "./pitch";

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

/** One of the little lights on a board. The board is drawn with them, and they light where they are
 *  while it runs. */
export interface DevBoardLed {
  // Across the board from its middle, and along it, away from pin 1's end.
  at: readonly [x: number, z: number];
  color: keyof typeof LED_LIGHTS;
  // What it says: that the board has its supply, what its program does with the board's own LED, that
  // something goes out over USB or comes in. None for one that says something else.
  is?: "power" | "led" | "tx" | "rx";
  // It lies along the board instead of across it.
  along?: boolean;
  // It's on the radio module, which stands a little higher.
  radio?: boolean;
}

type Light = [color: DevBoardLed["color"], is?: DevBoardLed["is"]];
const light = (x: number, z: number, [color, is]: Light, more: Partial<DevBoardLed> = {}): DevBoardLed => ({at: [x, z], color, ...(is ? {is} : {}), ...more});
// Side by side across the board.
const lightRow = (z: number, step: number, ...lights: Light[]) => lights.map((one, i) => light((i - (lights.length - 1) / 2) * step, z, one, {along: true}));
// An ESP-12's own, in the corner between its antenna and its can.
const radioLight = (x: number, z: number) => light(x, z, ["blue", "led"], {along: true, radio: true});
const ESP32_V1 = [light(0.2, 10.2, ["red", "power"], {along: true}), light(0.2, 12.7, ["blue", "led"], {along: true})];

const DEV_BOARD_LEDS: Record<string, readonly DevBoardLed[]> = {
  "arduino-nano": lightRow(8.4, 2.1, ["amber", "tx"], ["amber", "rx"], ["green", "power"], ["amber", "led"]),
  "arduino-nano-33": [light(-3.4, -13.6, ["green", "power"], {along: true}), light(3.4, -13.6, ["amber", "led"], {along: true})],
  "arduino-micro": lightRow(-15.4, 2.1, ["amber", "tx"], ["amber", "rx"], ["green", "power"], ["amber", "led"]),
  "arduino-pro-micro": [
    light(0.6, 12.2, ["green", "tx"], {along: true}), light(0.6, 14.6, ["amber", "rx"], {along: true}), light(3, 12.2, ["red", "power"], {along: true}),
  ],
  "stm32-blue-pill": [light(-2.2, 15.6, ["red", "power"]), light(2.2, 15.6, ["green", "led"])],
  "stm32-black-pill": [light(2.4, 11, ["blue", "led"]), light(2.4, 13, ["red", "power"])],
  // Its red one is its programmer's.
  "teensy-40": [light(-3.3, -12, ["amber", "led"], {along: true}), light(3.3, -12, ["red"], {along: true})],
  "seeed-xiao": [light(-2.6, -2.6, ["green", "power"]), light(0, -2.6, ["amber", "led"]), light(2.6, -2.6, ["blue", "tx"])],
  "raspberry-pi-pico": [light(-4.4, -18.4, ["green", "led"], {along: true})],
  "nodemcu-amica": [radioLight(6.3, -12.7)],
  "nodemcu-lolin-v3": [radioLight(6.3, -12.7)],
  "wemos-d1-mini": [radioLight(6.3, -4.5)],
  "esp32-s3-devkitc": [light(6.6, 12.6, ["red", "power"])],
  "esp32-c3-devkitm": [light(3.4, 9.6, ["red", "power"])],
  "esp32-devkit-v1-30": ESP32_V1,
  "esp32-devkit-v1-30-narrow": ESP32_V1,
  "esp32-devkitc-38": [light(0, 14.8, ["red", "power"], {along: true})],
};

/** Where a board has its light of three colours, by its id in IC_DEFINITIONS: across it from its middle and along it. */
export const COLOR_LEDS: Record<string, readonly [x: number, z: number]> = {"esp32-s3-devkitc": [0, 15.6], "esp32-c3-devkitm": [0, 12]};

/** The lights of one of the catalog's boards, by its id in IC_DEFINITIONS. */
export const catalogBoardLeds = (id: string): readonly DevBoardLed[] => DEV_BOARD_LEDS[id] ?? [];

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
  lights: readonly DevBoardLed[];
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
    ...(roomy ? {button: below + 2.4} : {}),
    lights: roomy ? lightRow(below + 5.4, 2.3, ["amber", "led"], ["red", "tx"], ["green", "power"]) : [],
    // Past the chip, or with no room for one between the names, at pin 1's end, clear of the pins.
    name: chip > 2 ? [Math.min(end - 1.6, below + (roomy ? 7.6 : (end - below) * 0.55)), Math.min(2, Math.max(0.8, (end - below) * 0.5))] : [-end + 1.65, 1.5],
  };
}

/** The lights of a dual-row board of that name and size: the catalog's own, or any other's. */
export function devBoardLeds(name: string, pinsPerRow: number, rowsApart: number): readonly DevBoardLed[] {
  const id = catalogDevBoard(name, pinsPerRow, rowsApart);
  const {side, end, socketEnd} = DEV_BOARD_EDGE;
  return id ? catalogBoardLeds(id) : plainBoard(rowsApart * HOLE_PITCH_MM + 2 * side, (pinsPerRow - 1) * HOLE_PITCH_MM + 2 * end + socketEnd).lights;
}
