import {THROUGH_HOLE_PARTS} from "./through-hole";
import {DISCRETES} from "./discretes";
import {COMPONENT_ICON_DIR, ComponentUnit, getIconFile} from "./component-definitions";
import {CategoryId} from "./catalog-categories";
import {PartSymbol} from "./part-symbols";
import type {BuildStage} from "./build-stages";

export interface PinOffset {
  dx: number;
  dy: number;
}

// What a wire running off the board (a lead to a part on the case) is fastened to a connector's pin
// with, when it ends on one (src/project-file/wire-fittings.ts): "screw", a screw terminal's clamp,
// its openings along its front (its definition's `front`, else its bottom edge, unturned);
// "socket", a plug pushed into a female header's socket; "pin", a plug's housing pushed down onto a
// header pin; "jst", a JST housing pushed into the header.
export type ConnectorKind = "screw" | "socket" | "pin" | "jst";

// A side of a part as it's drawn unturned (rotation 0): "up" toward the board's first row, "down"
// toward its last, "left" toward its first column, "right" toward its last.
export type PartSide = "up" | "down" | "left" | "right";

// The side of a part that has to face out of the board (to its edge, or a case wall): where a plug,
// a lead or a card goes in, or where a shaft or a sensor points along the board.
export interface PartFront {
  side: PartSide;
  // What's there, in a few words: "wire openings", "plug opening", "shaft".
  what: string;
}

// Pin offsets are in grid units (multiples of GridConfig.dotSpace), relative to the anchor
// (pin 1 or a mounting hole). Unlike the flexible-lead
// components, these pins are rigid: their spacing is fixed by the physical part, not
// chosen by the user, so placement only needs an anchor point + rotation.
export interface AdvancedComponentDefinition {
  // Pins off the 2.54 mm grid or without a maker's drawing: these are the nearest holes. Check the physical
  // part before building.
  approximateFootprint?: true;
  id: string;
  // Where the part is listed in the Components panel tree (see catalog-categories.ts).
  category: CategoryId;
  hiLink?: {volts: number; watts: number; height: number; rating: string; inline: boolean};
  name: string;
  // Extra search terms (abbreviations, part families) that don't appear in `name`.
  keywords?: string[];
  // Letters of a placed part's reference designator: "Q" makes Q1, Q2...
  refPrefix: string;
  // The artwork's file in COMPONENT_ICON_DIR, when it isn't named after the id ("<id>.svg").
  iconFile?: string;
  fallbackLabel: string;
  // Mechanical hardware has no pins. Its anchor is the mounting hole, included in shadedOffsets.
  pinOffsets: PinOffset[];
  // Length of the brass hex body alone, excluding the threaded stud.
  spacerHeightMm?: number;
  pinLabels?: string[];
  // Grid holes the body physically covers but that aren't real electrical pins (e.g. the
  // skipped holes of a full-size potentiometer's wider leg spacing). Drawn dimmed, never
  // returned by getPinPositions.
  shadedOffsets?: PinOffset[];
  // Closed polygon (grid units, unrotated) tracing the body's outline for parts whose
  // physical package isn't just a box around its pins. Rotates along with the pins.
  // Falls back to a padded rectangle around the pins when omitted.
  bodyOutline?: PinOffset[];
  // Where to center the icon/fallback label when bodyOutline makes the pin/shaded-hole
  // bounding box a poor stand-in for "the middle of the part" (e.g. a pot's wide flange).
  iconOffset?: PinOffset;
  iconSize?: number;
  // Overrides where the pin number labels sit relative to each pin (grid units, unrotated,
  // negative dy = above the pin row). Needed for parts whose body covers the default spot
  // just above the pin - the numbers get pushed clear of the body instead of onto it.
  pinLabelOffset?: PinOffset;
  // One spot per pin instead, for pins whose names have to read away from each other: a module's
  // two rows, each naming its pins inward.
  pinLabelOffsets?: PinOffset[];
  unit?: ComponentUnit;
  // The value prompt still normalizes anything that parses as a `unit` quantity (so "10k"
  // becomes "10kΩ"), but keeps any other text as typed instead of rejecting it. For parts whose
  // real-world marking isn't a bare number, e.g. a pot's taper code ("B10K", "A100K").
  freeFormValue?: boolean;
  // When true, the icon is scaled to fill the full body box (rather than padded within it)
  // and, once it has loaded, the body's solid color fill is skipped entirely so only the
  // icon's own artwork is visible. Only sensible when bodyOutline's aspect ratio matches the
  // icon's own aspect ratio, otherwise the icon will over/undershoot the box on one axis.
  iconFillsBody?: boolean;
  // A power source, a battery holder: its "+" pin is the board's positive supply and its "−" pin
  // ground, which the polarity checks go by (src/project-file/rails.ts).
  powerSource?: boolean;
  // The part's pin count isn't fixed by the package: the user drags out a rows x cols block of
  // pins at placement time (header pins). pinOffsets then only holds the 1x1 default - the real
  // lattice lives on the placed instance's rows/cols.
  gridSizable?: boolean;
  // The icon is the artwork for a *single* pin, tiled once per pin at exactly one grid pitch,
  // rather than one image stretched across the whole body. Implies no body box, no pin markers
  // and no pin numbers - the tiles themselves are the part.
  perPinIcon?: boolean;
  // Drawn without artwork: the body in `bodyColor` (else the default dark box) with the part's
  // name on it. For user-made parts (custom-parts.ts), which have no icon file.
  noIcon?: boolean;
  bodyColor?: string;
  // Its schematic symbol in the circuit view (part-symbols.ts): a two-terminal one between pins 1
  // and 2, a push button across two pairs of pins, or one across three pins in a row.
  symbol?: PartSymbol;
  // When it goes in as the board is built, where that isn't its category's (build-stages.ts): a
  // header goes in with the sockets, a TO-220 transistor with the regulators.
  buildStage?: BuildStage;
  // A connector, which a lead from a part off the board is fastened to rather than soldered: how.
  connector?: ConnectorKind;
  // A daughterboard usually fitted with male headers, including displays and USB breakouts.
  breakout?: boolean;
  // Single header row on the top or bottom edge. The main feature seen
  // edge-on, with its maximum projection from the PCB face in mm.
  uprightBody?: {depthMm: number; widthMm: number; color?: string};
  // The side that has to face out of the board, on a part that has one: a socket's or jack's
  // opening, a screw terminal's wire openings (where its leads are drawn going in:
  // src/project-file/wire-fittings.ts), a card slot, a shaft or a sensor lying along the board. The
  // MCP server's get_part tells agents which way it faces at each rotation.
  front?: PartFront;
}

// Half-extent (grid units) of one perPinIcon tile. At 0.5 a tile is exactly one grid pitch
// wide, so neighbouring pins butt together into a continuous strip with no seam.
export const PIN_TILE_HALF = 0.5;

export function getAdvancedIconPath(def: AdvancedComponentDefinition): string {
  return `${COMPONENT_ICON_DIR}${getIconFile(def)}`;
}

const INLINE_3_PINS: PinOffset[] = [{dx: 0, dy: 0}, {dx: 1, dy: 0}, {dx: 2, dy: 0}];
// A TO-92's 4.6 mm body sits over the middle pin, with its outer legs splayed out to pins 1 and 3,
// so the box spans the whole pin row. Its flat face is 1.75 mm in front of the pins and its round
// back 2.48 mm behind them (KiCad's TO-92_Inline_Wide).
const TO92 = {
  ...moduleBoard(-0.1, -0.976, 2.1, 0.69),
  pinLabelOffset: {dx: 0, dy: -1.22},
};
// Some parts (full-size potentiometers, MOSFETs) space their 3 legs one hole apart, so on
// the perfboard grid they land on holes 1/3/5 - holes 2/4 sit under the body but aren't
// connected to anything.
const WIDE_INLINE_3_PINS: PinOffset[] = [{dx: 0, dy: 0}, {dx: 2, dy: 0}, {dx: 4, dy: 0}];
const WIDE_INLINE_3_SHADED: PinOffset[] = [{dx: 1, dy: 0}, {dx: 3, dy: 0}];
// Screw terminals take their wires in at the front of the block, along its pin row; the jacks drawn
// side-on open to the right.
const SCREW_OPENINGS: PartFront = {side: "down", what: "wire openings"};
const JACK_OPENING: PartFront = {side: "right", what: "plug opening"};
// Neutrik's guitar jacks open at their sleeve pins' end, the tip pins at the back.
const PHONE_JACK_OPENING: PartFront = {side: "left", what: "plug opening"};
// A TO-220 stands with its leads at the front of its 10 × 4.4 mm body: the face is 1.25 mm in front of
// them and the tab's back 3.15 mm behind (KiCad's TO-220-3_Vertical).
const TO220 = {
  ...moduleBoard(-0.969, -1.24, 2.969, 0.492),
  pinLabelOffset: {dx: 0, dy: -1.48},
};
// An upright panel pot with 5 mm between its pins, lying with its shaft along the board: Alps's RK163,
// 17.9 mm wide, 6.7 mm behind its pins and 3.8 mm in front, then the M7 bushing to 8.8 mm. The shaft
// goes on past that, cut to suit.
const POT_BODY_OUTLINE: PinOffset[] = [
  {dx: -1.524, dy: -2.638}, {dx: 5.524, dy: -2.638}, {dx: 5.524, dy: 1.496}, {dx: 3.378, dy: 1.496},
  {dx: 3.378, dy: 3.465}, {dx: 0.622, dy: 3.465}, {dx: 0.622, dy: 1.496}, {dx: -1.524, dy: 1.496},
];
const POT_ICON_CENTER: PinOffset = {dx: 2, dy: 0.4135};

export function rectangularOutline(left: number, top: number, right: number, bottom: number): PinOffset[] {
  return [{dx: left, dy: top}, {dx: right, dy: top}, {dx: right, dy: bottom}, {dx: left, dy: bottom}];
}

const RGB_LED_PINS: PinOffset[] = [...INLINE_3_PINS, {dx: 3, dy: 0}];
const RGB_LED_OUTLINE = rectangularOutline(-0.2, -1.16, 3.2, 1.16);

// DIP switch: two rows 7.62 mm (3 holes) apart, numbered like a DIP IC - pins 1..n left to
// right along the bottom row, then n+1..2n right to left along the top - so switch k joins
// pin k and the pin straight above it. The ~9.9 mm housing covers both rows.
function dipSwitchPins(positions: number): PinOffset[] {
  const bottom = Array.from({length: positions}, (_, i) => ({dx: i, dy: 0}));
  const top = Array.from({length: positions}, (_, i) => ({dx: positions - 1 - i, dy: -3}));
  return [...bottom, ...top];
}
function dipSwitchOutline(positions: number): PinOffset[] {
  return rectangularOutline(-0.6, -3.47, positions - 0.4, 0.47);
}

// 0.56" single-digit display (Kingbright SA56-11 / SC56-11): rows 15.24 mm (6 holes) apart,
// each 1.905 mm in from the 12.5 × 19.05 mm body's edge. Pins 1-5 run left to right along the
// bottom, 6-10 right to left along the top; pins 3 and 8 are the common.
const SEVEN_SEGMENT_PINS: PinOffset[] = [
  {dx: 0, dy: 0}, {dx: 1, dy: 0}, {dx: 2, dy: 0}, {dx: 3, dy: 0}, {dx: 4, dy: 0},
  {dx: 4, dy: -6}, {dx: 3, dy: -6}, {dx: 2, dy: -6}, {dx: 1, dy: -6}, {dx: 0, dy: -6},
];
const SEVEN_SEGMENT_OUTLINE = rectangularOutline(-0.46, -6.75, 4.46, 0.75);
function sevenSegmentLabels(common: string): string[] {
  return ["E", "D", common, "C", "DP", "B", "A", common, "F", "G"];
}

// 0.56" four-digit display (5641AS / 5641BS pinout): the same 15.24 mm row spacing as the
// single digit with six pins per row, centered under a 50.4 × 19 mm body. DG1-DG4 are the
// digits' common pins.
const FOUR_DIGIT_PINS: PinOffset[] = [
  ...Array.from({length: 6}, (_, i) => ({dx: i, dy: 0})),
  ...Array.from({length: 6}, (_, i) => ({dx: 5 - i, dy: -6})),
];
const FOUR_DIGIT_LABELS = ["E", "D", "DP", "C", "G", "DG4", "B", "DG3", "DG2", "F", "A", "DG1"];

// A single row of pins one hole apart.
function inlinePins(count: number): PinOffset[] {
  return Array.from({length: count}, (_, i) => ({dx: i, dy: 0}));
}

// Two rows of pins `across` holes apart, numbered like a DIP chip: down the left row, then back up
// the right.
function dualRowOffsets(across: number, perRow: number): PinOffset[] {
  return [
    ...Array.from({length: perRow}, (_, i) => ({dx: 0, dy: i})),
    ...Array.from({length: perRow}, (_, i) => ({dx: across, dy: perRow - 1 - i})),
  ];
}
function dualRowLabels(leftTopToBottom: string[], rightTopToBottom: string[]): string[] {
  return [...leftTopToBottom, ...[...rightTopToBottom].reverse()];
}

// A breakout module's board, as a box (grid units) round its first pin, which its artwork fills.
// Its holes aren't covered: a module stands on its header pins, so wires can run below it.
export function moduleBoard(left: number, top: number, right: number, bottom: number): Pick<AdvancedComponentDefinition, "bodyOutline" | "iconOffset" | "iconFillsBody"> {
  return {
    bodyOutline: rectangularOutline(left, top, right, bottom),
    iconOffset: {dx: (left + right) / 2, dy: (top + bottom) / 2},
    iconFillsBody: true,
  };
}

// Overall envelope including any socket overhang, with the first pin measured from its top left.
function moduleBoardMm(width: number, depth: number, pinX: number, pinY: number) {
  return moduleBoard(-pinX / 2.54, -pinY / 2.54, (width - pinX) / 2.54, (depth - pinY) / 2.54);
}

// Where a module's pin names sit: on the board beside a header along its edge.
const LABEL_ABOVE_PINS: PinOffset = {dx: 0, dy: -0.62};
const LABEL_BELOW_PINS: PinOffset = {dx: 0, dy: 0.62};
// Each of two rows of pins naming its pins inward, over the board.
function dualRowLabelSpots(perRow: number, inset = 0.72): PinOffset[] {
  return [
    ...Array.from({length: perRow}, () => ({dx: inset, dy: 0})),
    ...Array.from({length: perRow}, () => ({dx: -inset, dy: 0})),
  ];
}
// A power module's pads, by which end of the board each is at: `left` of them name themselves inward.
function padLabelSpots(left: number, right: number): PinOffset[] {
  return [
    ...Array.from({length: left}, () => ({dx: 0.8, dy: 0})),
    ...Array.from({length: right}, () => ({dx: -0.8, dy: 0})),
  ];
}

// Adafruit's Feather boards (learn.adafruit.com/adafruit-feather/feather-specification): 22.86 × 50.8 mm,
// two rows 0.8" apart, 16 pins beside pin 1 and 12 opposite, level with the far end as the battery's socket
// takes the room beside USB. Numbered like a DIP chip. The picture's box reaches past the board by as much as
// the USB socket does.
export const FEATHER_USB_PROUD_MM = 0.8;
const FEATHER_ROWS = {across: 8, left: 16, right: 12};
function featherBoard(id: string, name: string, keywords: string[], leftTopToBottom: string[], rightTopToBottom: string[]): AdvancedComponentDefinition {
  const {across, left, right} = FEATHER_ROWS;
  return {
    id, breakout: true, refPrefix: "U", category: "modules.dev-boards", name, fallbackLabel: "FEATHER",
    keywords: ["adafruit", "feather", "lipo", "module", ...keywords],
    pinOffsets: [
      ...Array.from({length: left}, (_, i) => ({dx: 0, dy: i})),
      ...Array.from({length: right}, (_, i) => ({dx: across, dy: left - 1 - i})),
    ],
    pinLabels: dualRowLabels(leftTopToBottom, rightTopToBottom), bodyColor: "#17191c",
    ...moduleBoard(-0.5, -2.5 - FEATHER_USB_PROUD_MM / 2.54, across + 0.5, 17.5),
    pinLabelOffsets: Array.from({length: left + right}, (_, i) => ({dx: i < left ? 0.72 : -0.72, dy: 0})),
    front: {side: "up", what: "USB socket"},
  };
}
// What most of them have in common: their right row, and on the left all but AREF's place and the last pin.
const FEATHER_RIGHT = ["VBAT", "EN", "VBUS", "D13", "D12", "D11", "D10", "D9", "D6", "D5", "SCL", "SDA"];
const featherLeft = (third: string, last: string) =>
  ["RST", "3V3", third, "GND", "A0", "A1", "A2", "A3", "A4", "A5", "SCK", "MOSI", "MISO", "RX", "TX", last];
const FEATHER_ESP32_RIGHT = ["VBAT", "EN", "VBUS", "D13", "D12", "D27", "D33", "D15", "D32", "D14", "SCL", "SDA"];

// A staggered TO-220 power amp names its front row's pins below them and its back row's above.
function staggeredLabelSpots(pins: PinOffset[]): PinOffset[] {
  return pins.map(({dy}) => dy === 0 ? LABEL_BELOW_PINS : LABEL_ABOVE_PINS);
}

// 5-lead TO-220 (Pentawatt): leads 1.7 mm apart with the even ones bent back, spread to one hole
// apart with the even ones a row behind. The body stands behind both rows, 10 × 4.4 mm, its face 0.1 mm
// behind the even one, and the box takes in the leads in front of it. Its tab is usually tied to the
// negative supply.
const PENTAWATT_PINS: PinOffset[] = [{dx: 0, dy: 0}, {dx: 1, dy: -1}, {dx: 2, dy: 0}, {dx: 3, dy: -1}, {dx: 4, dy: 0}];
function pentawattAmp(id: string, name: string, keywords: string[], pinLabels: string[]): AdvancedComponentDefinition {
  return {
    id, refPrefix: "U", category: "ics.analog", name: `${name} (TO-220-5, formed)`, fallbackLabel: name.split(" ")[0],
    keywords: ["power amplifier", "audio", "pentawatt", "to-220-5", "speaker", ...keywords],
    pinOffsets: PENTAWATT_PINS, pinLabels, pinLabelOffsets: staggeredLabelSpots(PENTAWATT_PINS),
    ...moduleBoard(-0.1, -2.772, 4.1, 0.2),
  };
}

// 15-lead Multiwatt: odd leads 2.54 mm apart as they come, even ones 1.27 mm along from them and two
// rows behind, so bent half a hole sideways onto the grid. The 20.2 × 5 mm body stands over the even row and
// behind it, and the box takes in the leads in front.
const MULTIWATT_PINS: PinOffset[] = Array.from({length: 15}, (_, i) => i % 2 === 0 ? {dx: i / 2, dy: 0} : {dx: (i - 1) / 2, dy: -2});

// A Lorlin-style rotary switch, one wafer of twelve positions 30° apart, seen from above: its 27.5 mm
// body round the shaft (which is 4 holes below tag 1). The twelve position tags go round its edge on
// the holes nearest a circle 4 holes out, tag 1 at the top and on clockwise; each pole takes the next
// run of them (2P6T: A tags 1-6, B 7-12) and has its common inside, by its tags. Lorlin calls the
// commons A to D.
const ROTARY_TAGS: PinOffset[] = [
  [0, 0], [2, 1], [3, 2], [4, 4], [3, 6], [2, 7], [0, 8], [-2, 7], [-3, 6], [-4, 4], [-3, 2], [-2, 1],
].map(([dx, dy]) => ({dx, dy}));
const ROTARY_COMMONS: Record<number, PinOffset[]> = {
  1: [{dx: 2, dy: 4}],
  2: [{dx: 2, dy: 4}, {dx: -2, dy: 4}],
  3: [{dx: 2, dy: 3}, {dx: 0, dy: 6}, {dx: -2, dy: 3}],
  4: [{dx: 1, dy: 2}, {dx: 2, dy: 5}, {dx: -1, dy: 6}, {dx: -2, dy: 3}],
};
const ROTARY_BODY_RADIUS = 27.5 / 2 / 2.54;
function rotarySwitch(poles: number): AdvancedComponentDefinition {
  const throws = 12 / poles, letters = "ABCD".slice(0, poles).split("");
  const kind = `${poles}P${throws}T`;
  return {
    id: `rotary-switch-${kind.toLowerCase()}`, refPrefix: "SW", category: "switches", iconFile: "rotary-switch.svg",
    name: `Rotary Switch (${kind}, Lorlin-style, solder tags)`, fallbackLabel: kind,
    keywords: ["rotary switch", "selector switch", "wafer switch", "band switch", "lorlin", kind.toLowerCase(), "12 position", "30 degree", "guitar pedal", "case", "panel",
      ...(poles === 1 ? ["ck1029"] : [])],
    pinOffsets: [...ROTARY_TAGS, ...ROTARY_COMMONS[poles]],
    // A single pole's tags are its positions, numbered as its pins are; several poles' are named by pole.
    pinLabels: [...ROTARY_TAGS.map((_, i) => poles === 1 ? "" : `${letters[Math.floor(i / throws)]}${i % throws + 1}`), ...letters],
    bodyOutline: rectangularOutline(-ROTARY_BODY_RADIUS, 4 - ROTARY_BODY_RADIUS, ROTARY_BODY_RADIUS, 4 + ROTARY_BODY_RADIUS),
    iconOffset: {dx: 0, dy: 4}, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  };
}

// A membrane matrix keypad, about 70 × 77 mm and 1 mm thick, lying face up: its keys in four rows of
// `columns`, and the flat ribbon tail out of its bottom edge (85 mm long, drawn short) ending in the
// 2.54 mm socket that pushes onto a pin header, its pins. Rows first, then columns, left to right.
const KEYPAD_HALF_WIDTH = 70 / 2.54 / 2;
const KEYPAD_HEIGHT = 77 / 2.54;
const KEYPAD_BOTTOM = -8;
function membraneKeypad(columns: number): AdvancedComponentDefinition {
  const pins = 4 + columns, middle = (pins - 1) / 2, top = KEYPAD_BOTTOM - KEYPAD_HEIGHT;
  const left = middle - KEYPAD_HALF_WIDTH, right = middle + KEYPAD_HALF_WIDTH;
  return {
    id: `keypad-${columns}x4`, refPrefix: "SW", category: "switches",
    name: `Membrane Keypad (${columns} × 4, ${pins}-pin)`, fallbackLabel: "KEYPAD",
    keywords: ["keypad", "membrane keypad", "matrix keypad", "keyboard", "keys", `${columns}x4`, `4x${columns}`, "numeric", "pin code", "arduino", "input"],
    pinOffsets: inlinePins(pins),
    pinLabels: [...[1, 2, 3, 4].map(row => `R${row}`), ...Array.from({length: columns}, (_, i) => `C${i + 1}`)],
    bodyOutline: [
      {dx: left, dy: top}, {dx: right, dy: top}, {dx: right, dy: KEYPAD_BOTTOM},
      {dx: pins - 0.5, dy: KEYPAD_BOTTOM}, {dx: pins - 0.5, dy: 0.5}, {dx: -0.5, dy: 0.5}, {dx: -0.5, dy: KEYPAD_BOTTOM},
      {dx: left, dy: KEYPAD_BOTTOM},
    ],
    iconOffset: {dx: middle, dy: (top + 0.5) / 2}, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.4}
  };
}

// Upright male-female M3 spacer. The 5.5 mm flats cover the four neighbouring holes
// as well as the centre, where the stud passes through the board.
function brassSpacer(height: number): AdvancedComponentDefinition {
  const half = 5.5 / 2 / 2.54;
  const radius = 2 * half / Math.sqrt(3);
  return {
    id: `spacer-brass-m3-${height}mm`, category: "hardware", refPrefix: "H",
    name: `Spacer Brass M3 (${height} mm)`, fallbackLabel: `M3 × ${height}`, spacerHeightMm: height,
    keywords: ["brass spacer", "standoff", "stand-off", "hex", "male-female", "M3 spacer", `${height}mm`],
    pinOffsets: [],
    shadedOffsets: [{dx: 0, dy: 0}, {dx: -1, dy: 0}, {dx: 1, dy: 0}, {dx: 0, dy: -1}, {dx: 0, dy: 1}],
    bodyOutline: [
      {dx: -radius, dy: 0}, {dx: -radius / 2, dy: -half}, {dx: radius / 2, dy: -half},
      {dx: radius, dy: 0}, {dx: radius / 2, dy: half}, {dx: -radius / 2, dy: half},
    ],
    iconFile: "spacer-brass-m3.svg", iconOffset: {dx: 0, dy: 0}, iconFillsBody: true,
  };
}

// RECOM's R-78E-0.5 (recom-power.com/pdf/Innoline/R-78E-0.5.pdf, page 3): a switching regulator with a
// 7805's pins in its order, 11.6 × 8.5 mm and 10.4 mm high, its pins 2 mm behind the front.
function recomR78e(model: string, id: string, volts: number): AdvancedComponentDefinition {
  return {
    id, refPrefix: "U", category: "modules.power", name: `Buck Regulator (R-78${model}-0.5, ${volts} V)`, fallbackLabel: `R-78${model}`,
    keywords: ["recom", id, "r78e", `r-78${model}`.toLowerCase(), "buck", "step down", "dc-dc", "converter", "switching", "regulator", ...(volts === 3.3 ? ["3v3"] : [`78${String(volts).padStart(2, "0")}`]), `${volts}v`],
    pinOffsets: INLINE_3_PINS, pinLabels: ["VIN", "GND", "VOUT"], bodyColor: "#26282c", buildStage: "medium",
    ...moduleBoardMm(11.6, 8.5, 3.21, 6.5), pinLabelOffset: LABEL_ABOVE_PINS,
  };
}

// B05_S-1WR3, top view. The isolated return is pin 3, separate from pin 1.
function mornsun(volts: 5 | 12): AdvancedComponentDefinition {
  const model = `B05${String(volts).padStart(2, "0")}S-1WR3`;
  return {
    id: model.toLowerCase(), refPrefix: "U", category: "modules.power", name: `Isolated DC-DC Converter (${model}, 5 V to ${volts} V, 1 W)`,
    fallbackLabel: model, keywords: ["mornsun", "isolated", "unregulated", "dc-dc", "converter", "sip4", "1w", "5v", `${volts}v`],
    pinOffsets: inlinePins(4), pinLabels: ["IN-", "IN+", "OUT-", "OUT+"], bodyColor: "#232732", buildStage: "medium",
    ...moduleBoardMm(11.6, 6, 1.99, 5.1), pinLabelOffset: LABEL_ABOVE_PINS,
  };
}

// Hi-Link 2M, PM and 5M, top views in docs/component-footprints.md. Centre each
// case on the outermost snapped holes to share the pitch error between leads.
function hiLinkModules(watts: 2 | 3 | 5): AdvancedComponentDefinition[] {
  const inline = watts === 2;
  const outputs: [string, number][] = watts === 3
    ? [["PM01", 5], ["PM03", 3.3], ["PM12", 12]]
    : [5, 3.3, 9, 12, 15, 24].map(volts => [`${watts}M${String(Math.floor(volts)).padStart(2, "0")}`, volts]);
  const height = {2: 19, 3: 15, 5: 18}[watts];
  return outputs.map(([suffix, volts]) => {
    const model = `HLK-${suffix}`;
    return {
      id: model.toLowerCase(), refPrefix: "M", category: "modules.power",
      name: `Hi-Link ${model} AC-DC Power Supply (${volts} V, ${watts} W, approximate)`, fallbackLabel: model, approximateFootprint: true,
      keywords: ["hilink", "hi link", model.replace("-", ""), "acdc", "ac to dc", "mains", "converter", "module", `${volts}v`, `${watts}w`],
      hiLink: {volts, watts, height, rating: `${volts} VDC / ${watts} W`, inline},
      bodyColor: "#292a2d", pinLabels: ["AC", "AC", "-Vo", "+Vo"],
      ...(inline ? {
        pinOffsets: [0, 2, 8, 9].map(dx => ({dx, dy: 0})),
        ...moduleBoardMm(30, 16, 15 - 4.5 * 2.54, 8),
        pinLabelOffset: LABEL_BELOW_PINS,
      } : watts === 3 ? {
        pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 2}, {dx: 11, dy: -2}, {dx: 11, dy: 4}],
        ...moduleBoardMm(34.8, 20.5, 17.4 - 5.5 * 2.54, 10.25 - 2.54),
        pinLabelOffsets: padLabelSpots(2, 2),
      } : {
        pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 2}, {dx: 13, dy: -2}, {dx: 13, dy: 5}],
        ...moduleBoardMm(38, 23, 19 - 6.5 * 2.54, 11.5 - 1.5 * 2.54),
        pinLabelOffsets: padLabelSpots(2, 2),
      }),
    };
  });
}

export const ADVANCED_COMPONENT_DEFINITIONS: AdvancedComponentDefinition[] = [
  {
    id: "transistor", refPrefix: "Q", category: "semiconductors.transistors", name: "Transistor (TO-92)", fallbackLabel: "Q",
    keywords: ["bjt", "npn", "pnp", "to-92", "2n2222", "bc547"],
    pinOffsets: INLINE_3_PINS,
    ...TO92
  },
  {
    id: "mosfet", refPrefix: "Q", category: "semiconductors.transistors", buildStage: "medium", name: "MOSFET (TO-220)", fallbackLabel: "MOS",
    keywords: ["fet", "to-220", "irf"],
    pinOffsets: INLINE_3_PINS,
    ...TO220
  },
  {
    id: "potentiometer", refPrefix: "RV", category: "passives.resistors", buildStage: "tall", name: "Potentiometer", fallbackLabel: "POT", symbol: "potentiometer",
    keywords: ["pot", "variable resistor", "trimmer", "knob"],
    pinOffsets: WIDE_INLINE_3_PINS, shadedOffsets: WIDE_INLINE_3_SHADED, bodyOutline: POT_BODY_OUTLINE,
    iconOffset: POT_ICON_CENTER, iconFillsBody: true, unit: "Ω", freeFormValue: true,
    front: {side: "down", what: "shaft"}
  },
  {
    id: "header-pins", refPrefix: "J", category: "connectors", buildStage: "sockets", name: "Header Pins", fallbackLabel: "HDR",
    keywords: ["header", "pin header", "jumper", "dupont"],
    // Only the 1x1 default lives here - the real lattice is the placed instance's rows/cols.
    pinOffsets: [{dx: 0, dy: 0}],
    gridSizable: true, perPinIcon: true, connector: "pin"
  },
  {
    id: "screw-terminal-2", refPrefix: "J", category: "connectors", name: "Screw Terminal (2-pin, 5.08 mm)", fallbackLabel: "TB2",
    keywords: ["terminal block", "power input", "connector", "wire"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}],
    bodyOutline: rectangularOutline(-1, -1.6, 3, 1.6), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.9}, connector: "screw", front: SCREW_OPENINGS
  },
  {
    id: "screw-terminal-3", refPrefix: "J", category: "connectors", name: "Screw Terminal (3-pin, 5.08 mm)", fallbackLabel: "TB3",
    keywords: ["terminal block", "power input", "connector", "wire"],
    pinOffsets: WIDE_INLINE_3_PINS,
    bodyOutline: rectangularOutline(-1, -1.6, 5, 1.6), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.9}, connector: "screw", front: SCREW_OPENINGS
  },
  {
    id: "push-button", refPrefix: "SW", category: "switches", name: "Push Button (KSA, 7.62 × 5.08 mm)", fallbackLabel: "BTN",
    keywords: ["tactile", "momentary", "normally open", "spst", "ksa0m"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 3, dy: 0}, {dx: 3, dy: 2}, {dx: 0, dy: 2}],
    bodyOutline: rectangularOutline(-0.27, -0.5, 3.27, 2.5), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.8}
  },
  {
    id: "slide-switch", refPrefix: "SW", category: "switches", name: "Slide Switch (SPDT, formed 2.54 mm)", fallbackLabel: "SPDT", symbol: "switch-spdt",
    keywords: ["on on", "selector", "js102011cqn", "switch"],
    pinOffsets: INLINE_3_PINS, pinLabels: ["1", "COM", "3"],
    bodyOutline: rectangularOutline(-0.67, -0.69, 2.67, 0.69), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1}
  },
  {
    id: "regulator-7805", refPrefix: "U", category: "ics.power", name: "7805 Voltage Regulator (TO-220)", fallbackLabel: "7805",
    keywords: ["lm7805", "lm340", "5v", "linear", "power supply"],
    iconFile: "mosfet.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["IN", "GND", "OUT"],
    ...TO220
  },
  {
    id: "regulator-lm317", refPrefix: "U", category: "ics.power", name: "LM317 Adjustable Regulator (TO-220)", fallbackLabel: "LM317",
    keywords: ["voltage regulator", "linear", "power supply", "adjustable"],
    iconFile: "mosfet.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["ADJ", "OUT", "IN"],
    ...TO220
  },
  {
    id: "trimmer", refPrefix: "RV", category: "passives.resistors", buildStage: "medium", name: "Trimmer Potentiometer (3296W)", fallbackLabel: "TRIM", symbol: "potentiometer",
    keywords: ["trimpot", "preset", "multiturn", "variable resistor", "adjustment"],
    pinOffsets: INLINE_3_PINS, pinLabels: ["CCW", "W", "CW"],
    bodyOutline: rectangularOutline(-0.88, -0.95, 2.88, 0.95), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.25}, unit: "Ω", freeFormValue: true
  },
  {
    id: "female-header", refPrefix: "J", category: "connectors", buildStage: "sockets", name: "Female Header (2.54 mm)", fallbackLabel: "SOCK",
    keywords: ["socket", "female pins", "receptacle", "dupont", "module"],
    pinOffsets: [{dx: 0, dy: 0}], gridSizable: true, perPinIcon: true, connector: "socket"
  },
  {
    id: "jumper-cap", refPrefix: "JP", category: "connectors", buildStage: "finish", name: "Jumper Cap (2.54 mm)", fallbackLabel: "JP",
    keywords: ["shunt", "bridge", "jumper", "header"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 1, dy: 0}],
    bodyOutline: rectangularOutline(-0.5, -0.5, 1.5, 0.5), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.8}
  },
  {
    id: "buzzer", refPrefix: "BZ", category: "outputs", name: "Buzzer (12 mm, formed 5.08 mm)", fallbackLabel: "BZ", symbol: "buzzer",
    keywords: ["audio", "sound", "alarm", "magnetic", "transducer", "cem-1206s"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}], pinLabels: ["+", "−"],
    bodyOutline: rectangularOutline(-1.36, -2.36, 3.36, 2.36), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -2.65}
  },
  {
    id: "relay-dpdt", refPrefix: "K", category: "outputs", name: "Relay (G5V-2, DPDT)", fallbackLabel: "RELAY",
    keywords: ["coil", "signal", "normally open", "normally closed", "omron"],
    pinOffsets: [
      {dx: 0, dy: 0}, {dx: 3, dy: 0}, {dx: 5, dy: 0}, {dx: 7, dy: 0},
      {dx: 7, dy: -3}, {dx: 5, dy: -3}, {dx: 3, dy: -3}, {dx: 0, dy: -3}
    ],
    pinLabels: ["1 COIL", "4 COM", "6 NC", "8 NO", "9 NO", "11 NC", "13 COM", "16 COIL"],
    bodyOutline: rectangularOutline(-0.535, -3.488, 7.535, 0.488),
    iconOffset: {dx: 3.5, dy: -1.5}, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.8}
  },
  {
    id: "rgb-led-cathode", refPrefix: "D", category: "semiconductors.diodes", buildStage: "medium", name: "RGB LED (Common Cathode, formed 2.54 mm)", fallbackLabel: "RGB−",
    keywords: ["light", "red green blue", "5mm", "indicator", "cc"],
    iconFile: "rgb-led.svg",
    pinOffsets: RGB_LED_PINS, pinLabels: ["R", "K", "G", "B"],
    bodyOutline: RGB_LED_OUTLINE, iconFillsBody: true, pinLabelOffset: {dx: 0, dy: -1.45}
  },
  {
    id: "rgb-led-anode", refPrefix: "D", category: "semiconductors.diodes", buildStage: "medium", name: "RGB LED (Common Anode, formed 2.54 mm)", fallbackLabel: "RGB+",
    keywords: ["light", "red green blue", "5mm", "indicator", "ca"],
    iconFile: "rgb-led.svg",
    pinOffsets: RGB_LED_PINS, pinLabels: ["R", "A", "G", "B"],
    bodyOutline: RGB_LED_OUTLINE, iconFillsBody: true, pinLabelOffset: {dx: 0, dy: -1.45}
  },
  {
    id: "crystal-hc49", refPrefix: "Y", category: "passives.timing", name: "Quartz Crystal (HC-49/US, formed 5.08 mm)", fallbackLabel: "XTAL", symbol: "crystal",
    keywords: ["crystal", "quartz", "oscillator", "clock", "frequency", "mhz"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}],
    bodyOutline: rectangularOutline(-1.234, -0.915, 3.234, 0.915), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.22}, freeFormValue: true
  },
  {
    id: "ceramic-resonator", refPrefix: "Y", category: "passives.timing", name: "Ceramic Resonator (CSTLS, formed 2.54 mm)", fallbackLabel: "RES",
    keywords: ["clock", "oscillator", "frequency", "murata", "cstls4m00g53", "mhz"],
    pinOffsets: INLINE_3_PINS, pinLabels: ["OUT", "GND", "IN"],
    bodyOutline: rectangularOutline(-0.575, -0.591, 2.575, 0.591), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.9}, freeFormValue: true
  },
  {
    id: "ldr", refPrefix: "R", category: "passives.resistors", buildStage: "small", name: "Photoresistor (PDV-P8103, formed 5.08 mm)", fallbackLabel: "LDR", symbol: "photoresistor",
    keywords: ["ldr", "light dependent resistor", "photocell", "sensor", "cds"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}],
    bodyOutline: rectangularOutline(-0.004, -1.004, 2.004, 1.004), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.3}, unit: "Ω", freeFormValue: true
  },
  {
    id: "thermistor", refPrefix: "RT", category: "passives.resistors", name: "NTC Thermistor (NTCLE100E3, 2.54 mm)", fallbackLabel: "NTC", symbol: "thermistor",
    keywords: ["temperature", "sensor", "negative temperature coefficient", "thermal", "vishay"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 1, dy: 0}],
    bodyOutline: rectangularOutline(-0.248, -0.591, 1.248, 0.591), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.9}, unit: "Ω", freeFormValue: true
  },
  {
    id: "film-capacitor", refPrefix: "C", category: "passives.capacitors", name: "Film Capacitor (MKS 2, formed 5.08 mm)", fallbackLabel: "FILM", symbol: "capacitor",
    keywords: ["polyester", "pet", "box", "nonpolar", "wima", "capacitor"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}],
    bodyOutline: rectangularOutline(-0.417, -0.492, 2.417, 0.492), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.8}, unit: "F"
  },
  // The housing hides both pin rows, so the numbers sit on the pins themselves.
  ...[2, 4, 8].map((positions): AdvancedComponentDefinition => ({
    id: `dip-switch-${positions}`, refPrefix: "SW", category: "switches",
    name: `DIP Switch (${positions}-position)`, fallbackLabel: `DIP${positions}`,
    keywords: ["dip switch", "configuration", "address", "spst", "piano", "cts 206"],
    pinOffsets: dipSwitchPins(positions),
    bodyOutline: dipSwitchOutline(positions), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  })),
  {
    id: "seven-segment-cc", refPrefix: "DS", category: "displays", name: "7-Segment Display (Common Cathode, 0.56\")", fallbackLabel: "8.",
    keywords: ["seven segment", "7seg", "led display", "digit", "numeric", "sc56-11", "5161as", "cc"],
    iconFile: "seven-segment.svg",
    pinOffsets: SEVEN_SEGMENT_PINS, pinLabels: sevenSegmentLabels("CC"),
    bodyOutline: SEVEN_SEGMENT_OUTLINE, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    id: "seven-segment-ca", refPrefix: "DS", category: "displays", name: "7-Segment Display (Common Anode, 0.56\")", fallbackLabel: "8.",
    keywords: ["seven segment", "7seg", "led display", "digit", "numeric", "sa56-11", "5161bs", "ca"],
    iconFile: "seven-segment.svg",
    pinOffsets: SEVEN_SEGMENT_PINS, pinLabels: sevenSegmentLabels("CA"),
    bodyOutline: SEVEN_SEGMENT_OUTLINE, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // Schurter OGN 0031.8201: 22.5 mm pin distance, which lands within 0.2 mm of a hole at
    // each end of a 9-hole (22.86 mm) span. Its pins are at the ends of its housing, 9.6 mm wide
    // (10.8 mm with the cover that clips over it).
    id: "fuse-holder", refPrefix: "F", category: "passives.protection", name: "Fuse Holder (5×20 mm, OGN, 9-hole span)", fallbackLabel: "FUSE", symbol: "fuse",
    keywords: ["fuse", "fuseholder", "5x20", "glass fuse", "schurter", "protection", "overcurrent"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 9, dy: 0}],
    bodyOutline: rectangularOutline(0, -1.89, 9, 1.89), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -2.15}, freeFormValue: true
  },
  {
    // Bourns PEC11R-4xxxF-S: A/C/B at 2.5 mm pitch and the push switch's two pins on the far
    // side, 14.5 mm away, formed to 2.54 mm and a 6-hole (15.24 mm) row spacing. The two wide
    // mounting lugs between the rows don't fit perfboard holes and aren't drawn.
    id: "rotary-encoder", refPrefix: "SW", category: "switches", name: "Rotary Encoder (PEC11R, push switch, formed)", fallbackLabel: "ENC",
    keywords: ["encoder", "incremental", "quadrature", "knob", "menu", "volume", "ec11", "bourns"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 1, dy: 0}, {dx: 2, dy: 0}, {dx: 0, dy: -6}, {dx: 2, dy: -6}],
    pinLabels: ["A", "C", "B", "S1", "S2"],
    bodyOutline: rectangularOutline(-1.46, -5.64, 3.46, -0.36), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0.5}
  },
  {
    // 5.5 × 2.1 mm jack with thin breadboard-friendly pins (SparkFun PRT-10811, 4UCON 18742),
    // opening to the right. Its pins sit 5.8 mm apart along the barrel with the switch pin
    // 4.8 mm to the side, formed to 2 holes along and 2 across.
    id: "dc-barrel-jack", refPrefix: "J", category: "connectors", name: "DC Barrel Jack (5.5 × 2.1 mm, formed)", fallbackLabel: "DC",
    keywords: ["power jack", "dc jack", "barrel", "power input", "wall adapter", "2.1mm", "5.5mm"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}, {dx: 1, dy: -2}],
    pinLabels: ["CTR", "SLV", "SW"],
    bodyOutline: rectangularOutline(-0.354, -1.772, 5.354, 1.772),
    iconOffset: {dx: 2.5, dy: 0}, iconFillsBody: true, front: JACK_OPENING
  },
  {
    // Omron B3F-1000: pins 6.5 × 4.5 mm apart, formed to the same 3 × 2 hole span as the KSA.
    id: "tactile-6x6", refPrefix: "SW", category: "switches", name: "Tactile Switch (6 × 6 mm, formed)", fallbackLabel: "BTN",
    symbol: "push-button",
    keywords: ["tactile", "momentary", "push button", "tact", "b3f-1000", "6x6", "6mm button", "6 mm button", "4-pin button", "4 pin button"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 3, dy: 0}, {dx: 3, dy: 2}, {dx: 0, dy: 2}],
    // Artwork extends to the formed leads across three pitches, outside the 6 mm body.
    bodyOutline: rectangularOutline(0.32, -0.18, 2.68, 2.18), iconFillsBody: true, iconSize: 150
  },
  {
    // 5 × 5 mm body, 6 mm to the top of the plunger. Allow one unused hole between the leads.
    id: "tactile-2pin-6mm", refPrefix: "SW", category: "switches", name: "Tactile Switch (2-pin, 6 mm tall, approximate)", approximateFootprint: true, fallbackLabel: "BTN",
    symbol: "push-button",
    keywords: ["push button", "pushbutton", "6mm button", "6 mm button", "2-pin button", "2 pin button", "two pin", "two lead", "momentary", "normally open", "spst", "5x5"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}],
    bodyOutline: rectangularOutline(0.016, -0.984, 1.984, 0.984), iconFillsBody: true,
    pinLabelOffsets: [{dx: -0.35, dy: 0}, {dx: 0.35, dy: 0}]
  },
  {
    // Self-locking DPDT switch: two rows of three at 2.5 mm, 6 mm apart, formed to 2.54 mm and a
    // 2-hole row spacing. The middle pin of each row is that pole's common.
    id: "latching-switch", refPrefix: "SW", category: "switches", name: "Latching Push Switch (8 × 8 mm DPDT, formed)", fallbackLabel: "LATCH",
    keywords: ["self locking", "push on push off", "power switch", "dpdt", "8x8", "482793"],
    pinLabels: ["1", "COM1", "3", "4", "COM2", "6"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 1, dy: 0}, {dx: 2, dy: 0}, {dx: 0, dy: -2}, {dx: 1, dy: -2}, {dx: 2, dy: -2}],
    bodyOutline: rectangularOutline(-0.575, -2.575, 2.575, 0.575), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // MTS-102 style miniature toggle: 4.7 mm pin pitch formed to 2 holes. Middle pin is common.
    id: "toggle-spdt", refPrefix: "SW", category: "switches", name: "Toggle Switch (MTS-102 SPDT, formed)", fallbackLabel: "TOG", symbol: "switch-spdt",
    keywords: ["toggle", "lever", "on on", "mts-102", "panel", "power switch"],
    pinOffsets: WIDE_INLINE_3_PINS, pinLabels: ["1", "COM", "3"],
    bodyOutline: rectangularOutline(-0.6, -1.6, 4.6, 1.6), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.9}
  },
  {
    // MTS-202 style: two rows of the SPDT layout, one per pole. Pins 2 and 5 are the commons.
    id: "toggle-dpdt", refPrefix: "SW", category: "switches", name: "Toggle Switch (MTS-202 DPDT, formed)", fallbackLabel: "TOG2",
    keywords: ["toggle", "lever", "on on", "mts-202", "panel", "double pole"],
    pinOffsets: [...WIDE_INLINE_3_PINS, ...WIDE_INLINE_3_PINS.map(({dx}) => ({dx, dy: -2}))],
    bodyOutline: rectangularOutline(-0.6, -3.52, 4.6, 1.52), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // A guitar pedal's latching stomp switch: nine solder lugs about 5 mm apart (4.8 × 5.3 mm on
    // most), on a 17 × 19.6 mm body under an M12 bushing. Lugs are numbered row by row, as wiring
    // diagrams number them: each column is a pole, its middle lug the common, so the middle row (4, 5,
    // 6) joins the top row in one position and the bottom row in the other. It goes on the case,
    // wired to the board.
    id: "footswitch-3pdt", refPrefix: "SW", category: "switches", name: "Footswitch (3PDT, latching, solder lugs)", fallbackLabel: "3PDT",
    keywords: ["stomp switch", "foot switch", "3pdt", "true bypass", "guitar pedal", "effects pedal", "latching", "9 lug", "bypass"],
    pinOffsets: [0, 2, 4].flatMap(dy => [0, 2, 4].map(dx => ({dx, dy}))),
    pinLabels: ["", "", "", "COM", "COM", "COM", "", "", ""],
    bodyOutline: rectangularOutline(-1.346, -1.858, 5.346, 5.858), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // KCD1-101 style snap-in rocker, on/off: a 21 × 15 mm bezel over a 19 × 13 mm body, its two solder
    // tabs along its length, put three holes apart (their spacing varies by maker). A case's power switch.
    id: "rocker-switch", refPrefix: "SW", category: "switches", name: "Rocker Switch (KCD1, SPST on/off)", fallbackLabel: "ROCKER", symbol: "switch",
    keywords: ["rocker", "kcd1", "kcd1-101", "power switch", "on off", "spst", "panel", "snap in"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 3, dy: 0}],
    bodyOutline: rectangularOutline(-2.634, -2.953, 5.634, 2.953), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  // PBS-110 style panel push buttons, momentary and normally open: a round cap on a 7 mm thread, the
  // hex nut that holds it to the case round it, about 12 mm across, and two solder lugs underneath, put
  // two holes apart (their spacing varies by maker). A case's reset or start button.
  ...["red", "black"].map((color): AdvancedComponentDefinition => ({
    id: `panel-button-${color}`, refPrefix: "SW", category: "switches",
    name: `Panel Push Button (${color}, momentary, 7 mm)`, fallbackLabel: "PB", symbol: "push-button",
    keywords: ["push button", "pushbutton", "panel mount", "panel", "momentary", "normally open", "spst", "pbs-110", "r13-507", "reset", "start", "case", "enclosure"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}],
    bodyOutline: rectangularOutline(-1.362, -2.362, 3.362, 2.362), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  })),
  ...[1, 2, 3, 4].map(rotarySwitch),
  ...[4, 3].map(membraneKeypad),
  {
    // Kingbright DC-10: 20 pins in a 0.3" DIP, numbered like a DIP IC. LED k runs from anode
    // pin k (bottom row) to cathode pin 21 - k, straight above it.
    id: "led-bargraph-10", refPrefix: "D", category: "displays", name: "LED Bar Graph (10-segment)", fallbackLabel: "BAR",
    keywords: ["bargraph", "bar graph", "level meter", "vu meter", "dc-10", "led array"],
    pinOffsets: dipSwitchPins(10),
    pinLabels: [
      ...Array.from({length: 10}, (_, i) => `A${i + 1}`),
      ...Array.from({length: 10}, (_, i) => `K${10 - i}`),
    ],
    bodyOutline: rectangularOutline(-0.5, -3.5, 9.5, 0.5), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    id: "seven-segment-4-cc", refPrefix: "DS", category: "displays", name: "4-Digit 7-Segment Display (Common Cathode, 0.56\")", fallbackLabel: "8888",
    keywords: ["seven segment", "7seg", "led display", "clock", "4 digit", "5641as", "cc", "multiplexed"],
    iconFile: "seven-segment-4.svg",
    pinOffsets: FOUR_DIGIT_PINS, pinLabels: FOUR_DIGIT_LABELS,
    bodyOutline: rectangularOutline(-7.42, -6.75, 12.42, 0.75), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    id: "seven-segment-4-ca", refPrefix: "DS", category: "displays", name: "4-Digit 7-Segment Display (Common Anode, 0.56\")", fallbackLabel: "8888",
    keywords: ["seven segment", "7seg", "led display", "clock", "4 digit", "5641bs", "ca", "multiplexed"],
    iconFile: "seven-segment-4.svg",
    pinOffsets: FOUR_DIGIT_PINS, pinLabels: FOUR_DIGIT_LABELS,
    bodyOutline: rectangularOutline(-7.42, -6.75, 12.42, 0.75), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // Maxim DS18B20 in TO-92, flat face toward the viewer.
    id: "ds18b20", refPrefix: "U", category: "sensors", name: "DS18B20 Temperature Sensor (TO-92)", fallbackLabel: "DS18",
    keywords: ["temperature", "1-wire", "onewire", "thermometer", "dallas", "maxim"],
    iconFile: "transistor.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["GND", "DQ", "VDD"],
    ...TO92
  },
  {
    // Vishay TSOP38238 (and VS1838B clones): 5.0 × 4.8 mm body, lens facing the viewer.
    id: "ir-receiver", refPrefix: "U", category: "sensors", name: "IR Receiver (TSOP38238, 38 kHz)", fallbackLabel: "IR",
    keywords: ["infrared", "remote control", "vs1838b", "tsop", "38khz", "demodulator"],
    pinOffsets: INLINE_3_PINS, pinLabels: ["OUT", "GND", "VS"], front: {side: "down", what: "lens"},
    bodyOutline: rectangularOutline(-0.1, -0.95, 2.1, 1.35),
    iconOffset: {dx: 1, dy: 0.2}, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.25}
  },
  {
    // Aosong DHT22 / AM2302 bare sensor, 15.1 × 7.7 mm footprint, standing 25 mm tall.
    id: "dht22", refPrefix: "U", category: "sensors", buildStage: "tall", name: "DHT22 Humidity Sensor (AM2302)", fallbackLabel: "DHT22",
    keywords: ["humidity", "temperature", "am2302", "dht", "hygrometer"],
    pinOffsets: inlinePins(4), pinLabels: ["VDD", "DATA", "NC", "GND"],
    ...moduleBoard(-1.531, -0.984, 4.531, 2.087), pinLabelOffset: {dx: 0, dy: -1.25}
  },
  {
    // Aosong DHT11 bare sensor, 12 × 5.5 mm footprint, standing 15.5 mm tall. Same pinout as the DHT22.
    id: "dht11", refPrefix: "U", category: "sensors", buildStage: "tall", name: "DHT11 Humidity Sensor", fallbackLabel: "DHT11",
    keywords: ["humidity", "temperature", "dht", "hygrometer"],
    pinOffsets: inlinePins(4), pinLabels: ["VDD", "DATA", "NC", "GND"],
    bodyOutline: rectangularOutline(-0.86, -1.08, 3.86, 1.08), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.4}
  },
  {
    // Same Sky CMA-4544PF-W: 9.7 mm capsule with two PC pins 2.54 mm apart under it, both 2 mm to one
    // side of its middle: from above, with OUT on the left, the capsule stands behind them.
    id: "electret-mic", refPrefix: "MK", category: "sensors", buildStage: "medium", name: "Electret Microphone (9.7 mm, PC pins)", fallbackLabel: "MIC",
    keywords: ["microphone", "mic", "audio", "condenser", "sound", "cma-4544"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 1, dy: 0}], pinLabels: ["OUT", "GND"],
    ...moduleBoard(-1.41, -2.697, 2.41, 1.123),
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // Same Sky SJ1-3523N stereo jack, opening to the right: sleeve pin nearest the opening,
    // tip and ring 5 mm behind it and 5 mm to either side, formed to 2 holes.
    id: "audio-jack-3-5mm", refPrefix: "J", category: "connectors", name: "Audio Jack (3.5 mm stereo, formed)", fallbackLabel: "AUX",
    keywords: ["headphone", "trs", "aux", "line in", "line out", "3.5mm", "sj1-3523n"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: -2, dy: -2}, {dx: -2, dy: 2}], pinLabels: ["SLV", "TIP", "RNG"],
    ...moduleBoard(-2.953, -2.362, 2.677, 2.362), front: JACK_OPENING
  },
  // JST XH (B2B-XH-A family): 2.5 mm pitch formed to 2.54 mm, in a housing 4.9 mm longer than
  // the pin row and 5.75 mm deep: the slotted side 2.35 mm from the pins, the plain one 3.4 mm. The 5-pin one takes a 28BYJ-48 stepper's plug.
  ...[2, 3, 4, 5].map((count): AdvancedComponentDefinition => ({
    id: `jst-xh-${count}`, refPrefix: "J", category: "connectors", name: `JST XH Connector (${count}-pin, formed)`, fallbackLabel: `XH${count}`,
    keywords: ["jst", "xh", "battery connector", "wire to board", "2.5mm", "b2b-xh"],
    pinOffsets: inlinePins(count),
    ...moduleBoard(-0.965, -0.925, count - 1 + 0.965, 1.339),
    pinLabelOffset: {dx: 0, dy: 1.6}, connector: "jst"
  })),
  {
    // MPD BS-7: a 22.35 mm round holder with its clip on a tab, 24.4 mm in all. Its pins are 20 mm apart,
    // + under the clip 0.7 mm from that end, − under the cell 3.7 mm from the other.
    id: "coin-cell-holder", refPrefix: "BT", powerSource: true, category: "batteries", name: "Coin Cell Holder (CR2032, 8-hole span)", fallbackLabel: "2032", symbol: "battery",
    keywords: ["cr2032", "coin cell", "button cell", "rtc backup", "3v", "bs-7"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 8, dy: 0}], pinLabels: ["+", "−"],
    ...moduleBoard(-0.21, -4.4, 9.4, 4.4),
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // Keystone 2462: both terminals at one end, 15 mm apart, 0.24 mm off a 6-hole span.
    id: "battery-2xaa", refPrefix: "BT", powerSource: true, category: "batteries", name: "Battery Holder (2 × AA, Keystone 2462)", fallbackLabel: "2×AA", symbol: "battery",
    keywords: ["aa", "battery", "3v", "two cell", "keystone"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: -6}], pinLabels: ["+", "−"],
    ...moduleBoard(-22.41, -9.481, 1.02, 3.481),
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // Keystone 1043: contacts 71.6 mm apart at either end, 0.24 mm off a 28-hole span each.
    id: "battery-18650", refPrefix: "BT", powerSource: true, category: "batteries", name: "Battery Holder (18650, Keystone 1043, 28-hole span)", fallbackLabel: "18650", symbol: "battery",
    keywords: ["18650", "li-ion", "lithium", "battery", "3.7v", "keystone"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 28, dy: 0}], pinLabels: ["+", "−"],
    bodyOutline: rectangularOutline(-1.18, -4.075, 29.18, 4.075), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: 0}
  },
  {
    // A 9 V PP3 battery (6LR61), 48.5 × 26.5 × 17.5 mm, lying flat with its snap on. The snap's red
    // and black leads come out of its back 12.7 mm (5 holes) apart, as the battery's studs are, and
    // their ends are its pins, to wire to the board.
    id: "battery-9v", refPrefix: "BT", powerSource: true, category: "batteries", name: "9V Battery (PP3, with snap)", fallbackLabel: "9V", symbol: "battery",
    keywords: ["9v", "pp3", "6lr61", "6f22", "battery snap", "battery clip", "battery connector", "alkaline", "block battery"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 5}], pinLabels: ["+", "−"],
    bodyOutline: rectangularOutline(-23.65, -2.72, 0.35, 7.72),
    iconOffset: {dx: -11.65, dy: 2.5}, iconFillsBody: true,
    pinLabelOffset: {dx: -0.7, dy: 0}
  },
  {
    // TI LM1117T / ST LD1117V in TO-220, in any fixed voltage (3.3 V is the usual one) or adjustable.
    id: "regulator-ld1117", refPrefix: "U", category: "ics.power", name: "LM1117 / LD1117 LDO Regulator (TO-220)", fallbackLabel: "1117",
    keywords: ["ams1117", "3.3v", "3v3", "low dropout", "ldo", "voltage regulator", "linear", "power supply"],
    iconFile: "mosfet.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["GND", "OUT", "IN"],
    ...TO220
  },
  {
    // 100 mA regulator in TO-92, flat face toward the viewer.
    id: "regulator-78l05", refPrefix: "U", category: "ics.power", buildStage: "small", name: "78L05 Voltage Regulator (TO-92)", fallbackLabel: "78L05",
    keywords: ["lm78l05", "mc78l05", "5v", "linear", "small", "power supply"],
    iconFile: "transistor.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["OUT", "GND", "IN"],
    ...TO92
  },
  {
    // BJTs and Darlingtons in the usual TO-220 order, seen from the marked front.
    id: "power-transistor", refPrefix: "Q", category: "semiconductors.transistors", buildStage: "medium", name: "Power Transistor (TO-220, BCE)", fallbackLabel: "BJT",
    keywords: ["tip120", "tip122", "tip31", "tip41", "darlington", "npn", "pnp", "bjt", "to-220"],
    iconFile: "mosfet.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["B", "C", "E"],
    ...TO220
  },
  {
    // TI LM35 in TO-92, flat face toward the viewer.
    id: "lm35", refPrefix: "U", category: "sensors", name: "LM35 Temperature Sensor (TO-92)", fallbackLabel: "LM35",
    keywords: ["temperature", "thermometer", "analog", "lm35dz", "tmp36"],
    iconFile: "transistor.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["VS", "OUT", "GND"],
    ...TO92
  },
  {
    // Worldsemi WS2812D-F5: 5 mm LED with leads 1.27 mm apart, spread to 2.54 mm. DOUT is beside the
    // flat, and VDD is the longest lead.
    id: "ws2812d-f5", refPrefix: "D", category: "semiconductors.diodes", buildStage: "medium", name: "Addressable RGB LED (WS2812D-F5, formed 2.54 mm)", fallbackLabel: "WS2812",
    keywords: ["neopixel", "ws2812", "ws2812b", "pl9823", "smart led", "digital led", "5mm"],
    iconFile: "rgb-led.svg",
    pinOffsets: RGB_LED_PINS, pinLabels: ["DOUT", "VDD", "GND", "DIN"],
    bodyOutline: RGB_LED_OUTLINE, iconFillsBody: true, pinLabelOffset: {dx: 0, dy: -1.45}
  },
  {
    // DIP-4 bridge (DF10M, DB107): rows 7.62 mm apart and pins 5.08 mm along them, + and − in one row.
    id: "bridge-rectifier", refPrefix: "D", category: "semiconductors.diodes", name: "Bridge Rectifier (DIP-4, DF10M / DB107)", fallbackLabel: "BR",
    keywords: ["rectifier", "full wave", "ac to dc", "df10m", "db107", "db-1", "graetz"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 2}, {dx: 3, dy: 2}, {dx: 3, dy: 0}], pinLabels: ["+", "−", "~", "~"],
    bodyOutline: rectangularOutline(0.25, -0.71, 2.75, 2.6),
    iconOffset: {dx: 1.5, dy: 0.945}, iconFillsBody: true,
    pinLabelOffsets: [{dx: -0.45, dy: 0}, {dx: -0.45, dy: 0}, {dx: 0.45, dy: 0}, {dx: 0.45, dy: 0}]
  },
  // KF128-style blocks whose pins fit the grid as they come. The 5.08 mm ones are further up.
  ...[2, 3, 4].map((count): AdvancedComponentDefinition => ({
    id: `screw-terminal-254-${count}`, refPrefix: "J", category: "connectors", name: `Screw Terminal (${count}-pin, 2.54 mm)`, fallbackLabel: `TB${count}`,
    keywords: ["terminal block", "kf128", "power input", "connector", "wire", "2.54mm"],
    pinOffsets: inlinePins(count),
    bodyOutline: rectangularOutline(-0.5, -1.25, count - 0.5, 1.25),
    iconOffset: {dx: (count - 1) / 2, dy: 0}, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -1.55}, connector: "screw", front: SCREW_OPENINGS
  })),
  {
    // Micro-B breakout (SparkFun BOB-12035, Adafruit 1833), header at the top and socket at the bottom, pins in the
    // socket's own order with its connector up.
    id: "micro-usb-breakout", breakout: true, refPrefix: "J", category: "connectors", name: "Micro USB Breakout (5-pin)", fallbackLabel: "USB",
    uprightBody: {depthMm: 2.8, widthMm: 6.9, color: "#bbc3cd"},
    keywords: ["usb", "micro usb", "micro-b", "power input", "5v", "module"],
    pinOffsets: inlinePins(5), pinLabels: ["VCC", "D-", "D+", "ID", "GND"], bodyColor: "#4d2a7c",
    ...moduleBoard(-1, -0.5, 5, 5.5), pinLabelOffset: LABEL_BELOW_PINS,
    front: {side: "down", what: "USB socket"}
  },
  {
    // The little USB-C power board, about 11 × 13 mm: the receptacle at the top with 5.1 kΩ from CC1
    // and CC2 to ground, so a USB-C charger gives it 5 V, and two pads two holes apart. No data lines.
    id: "usb-c-power-breakout", breakout: true, refPrefix: "J", category: "connectors", name: "USB-C Power Breakout (5 V, 2-pin, approximate)", approximateFootprint: true, fallbackLabel: "USB-C",
    keywords: ["usb-c", "usb c", "type-c", "type c", "power input", "5v", "charger", "vbus", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}], pinLabels: ["VBUS", "GND"], bodyColor: "#1c3f86",
    ...moduleBoard(-1.15, -4.4, 3.15, 0.6), pinLabelOffset: LABEL_ABOVE_PINS,
    front: {side: "up", what: "USB-C socket"}
  },
  {
    // 0.96" module, 27.3 × 27.8 mm, header centred along the top edge. Some makers swap VCC and GND.
    id: "oled-ssd1306-i2c", breakout: true, refPrefix: "DS", category: "displays", name: "OLED Display (0.96\", SSD1306, I2C 4-pin)", fallbackLabel: "OLED",
    uprightBody: {depthMm: 1.1, widthMm: 26.6},
    keywords: ["oled", "ssd1306", "sh1106", "128x64", "i2c", "screen", "module"],
    pinOffsets: inlinePins(4), pinLabels: ["GND", "VCC", "SCL", "SDA"], bodyColor: "#0f3d7a",
    ...moduleBoard(-3.875, -0.5, 6.875, 10.445), pinLabelOffset: LABEL_BELOW_PINS
  },
  {
    // The same 0.96" module wired for SPI: D0 is the clock, D1 the data.
    id: "oled-ssd1306-spi", breakout: true, refPrefix: "DS", category: "displays", name: "OLED Display (0.96\", SSD1306, SPI 7-pin)", fallbackLabel: "OLED",
    uprightBody: {depthMm: 1.1, widthMm: 26.6},
    keywords: ["oled", "ssd1306", "128x64", "spi", "screen", "module"],
    pinOffsets: inlinePins(7), pinLabels: ["GND", "VCC", "D0", "D1", "RES", "DC", "CS"], bodyColor: "#0f3d7a",
    ...moduleBoard(-2.375, -0.5, 8.375, 10.445), pinLabelOffset: LABEL_BELOW_PINS
  },
  {
    // Wincom WC1602A and its many clones: 80 × 36 mm, 16 pins along the top edge, pin 1 8 mm in.
    id: "lcd-1602", breakout: true, refPrefix: "DS", category: "displays", name: "Character LCD (16×2, HD44780)", fallbackLabel: "LCD",
    keywords: ["lcd", "1602", "16x2", "hd44780", "character display", "text", "screen", "module"],
    pinOffsets: inlinePins(16),
    pinLabels: ["VSS", "VDD", "VO", "RS", "RW", "E", "D0", "D1", "D2", "D3", "D4", "D5", "D6", "D7", "A", "K"], bodyColor: "#1f6f43",
    ...moduleBoard(-3.15, -0.984, 28.346, 13.189), pinLabelOffset: LABEL_BELOW_PINS
  },
  {
    // 45 × 20 mm board standing on its right-angle pins, so what's seen from above is its edge and
    // the two transducers, 12 mm deep, facing the board's bottom edge.
    id: "hc-sr04", breakout: true, refPrefix: "M", category: "modules.sensors", name: "Ultrasonic Sensor (HC-SR04)", fallbackLabel: "SR04",
    keywords: ["ultrasonic", "distance", "range finder", "sonar", "hc-sr04", "module"],
    pinOffsets: inlinePins(4), pinLabels: ["VCC", "TRIG", "ECHO", "GND"], bodyColor: "#1a4fa0",
    ...moduleBoard(-7.36, -0.5, 10.36, 5.2), pinLabelOffset: LABEL_ABOVE_PINS,
    front: {side: "down", what: "transducers"}
  },
  {
    // GY-521 breakout, about 21 × 16 mm, header along a long edge.
    id: "mpu6050-gy521", breakout: true, refPrefix: "M", category: "modules.sensors", name: "Accelerometer & Gyro (MPU6050, GY-521)", fallbackLabel: "6050",
    uprightBody: {depthMm: 1.1, widthMm: 4},
    keywords: ["mpu6050", "gy-521", "imu", "gyroscope", "accelerometer", "i2c", "motion", "module"],
    pinOffsets: inlinePins(8), pinLabels: ["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"], bodyColor: "#1a3f8a",
    ...moduleBoard(-0.63, -5.8, 7.63, 0.5), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // GY-BME280 I2C breakout, about 11.5 × 15 mm, with its own 3.3 V regulator.
    id: "bme280-i2c", breakout: true, refPrefix: "M", category: "modules.sensors", name: "Weather Sensor (BME280, I2C 4-pin)", fallbackLabel: "BME280",
    uprightBody: {depthMm: 0.9, widthMm: 2.5, color: "#bbc3cd"},
    keywords: ["bme280", "temperature", "humidity", "pressure", "barometer", "i2c", "module"],
    pinOffsets: inlinePins(4), pinLabels: ["VIN", "GND", "SCL", "SDA"], bodyColor: "#56308f",
    ...moduleBoard(-0.76, -5.4, 3.76, 0.5), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // GY-BMP280 breakout, about 15 × 11.5 mm, for I2C or SPI. 3.3 V only unless yours has a regulator.
    id: "bmp280-6pin", breakout: true, refPrefix: "M", category: "modules.sensors", name: "Pressure Sensor (BMP280, 6-pin)", fallbackLabel: "BMP280",
    uprightBody: {depthMm: 0.8, widthMm: 2, color: "#bbc3cd"},
    keywords: ["bmp280", "temperature", "pressure", "barometer", "i2c", "spi", "module"],
    pinOffsets: inlinePins(6), pinLabels: ["VCC", "GND", "SCL", "SDA", "CSB", "SDO"], bodyColor: "#56308f",
    ...moduleBoard(-0.45, -4.03, 5.45, 0.5), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // HC-SR501 PIR motion sensor: a 32 × 24 mm board under a 23 mm Fresnel dome, its parts and its three
    // pins on the underside. It runs from 5 V up and its output goes to 3.3 V while it sees movement;
    // its two pots set how sensitive it is and how long it stays on.
    id: "pir-hc-sr501", breakout: true, refPrefix: "M", category: "modules.sensors", name: "PIR Motion Sensor (HC-SR501)", fallbackLabel: "PIR",
    keywords: ["pir", "motion", "hc-sr501", "passive infrared", "occupancy", "presence", "alarm", "module"],
    pinOffsets: inlinePins(3), pinLabels: ["VCC", "OUT", "GND"], bodyColor: "#1f7a3d",
    ...moduleBoard(-5.36, -1.1, 7.36, 8.47), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // ADS1115 breakout, about 28 × 18 mm, header along a long edge.
    id: "ads1115-module", breakout: true, refPrefix: "M", category: "modules.sensors", name: "16-bit ADC (ADS1115)", fallbackLabel: "ADS1115",
    uprightBody: {depthMm: 1, widthMm: 3.6},
    keywords: ["ads1115", "adc", "analog to digital", "i2c", "16 bit", "module"],
    pinOffsets: inlinePins(10), pinLabels: ["VDD", "GND", "SCL", "SDA", "ADDR", "ALRT", "A0", "A1", "A2", "A3"], bodyColor: "#1f4fa3",
    ...moduleBoard(-1.01, -6.5, 10.01, 0.5), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // Ai-Thinker ESP-01: 14.4 × 24.7 mm, the 2 × 4 header at the end away from the antenna.
    id: "esp-01", breakout: true, refPrefix: "M", category: "modules.wireless", name: "ESP-01 Wi-Fi Module (ESP8266)", fallbackLabel: "ESP-01",
    keywords: ["esp01", "esp-01s", "esp8266", "wifi", "ai-thinker", "module"],
    pinOffsets: [...inlinePins(4), ...inlinePins(4).map(({dx}) => ({dx, dy: 1}))],
    pinLabels: ["GND", "IO2", "IO0", "RX", "TX", "EN", "RST", "3V3"], bodyColor: "#15181c",
    ...moduleBoard(-1.378, -8.134, 4.291, 1.591),
    pinLabelOffsets: [...inlinePins(4).map(() => LABEL_ABOVE_PINS), ...inlinePins(4).map(() => LABEL_BELOW_PINS)]
  },
  {
    // nRF24L01+ breakout: 29 × 15.25 mm, the 2 × 4 header at the end away from the antenna. Its pins
    // are numbered row by row. VCC is 3.3 V, though the signal pins take 5 V.
    id: "nrf24l01", breakout: true, refPrefix: "M", category: "modules.wireless", name: "2.4 GHz Radio (nRF24L01)", fallbackLabel: "nRF24",
    keywords: ["nrf24", "nrf24l01+", "2.4ghz", "rf", "transceiver", "spi", "module"],
    pinOffsets: [0, 1, 2, 3].flatMap(dy => [{dx: 0, dy}, {dx: 1, dy}]),
    pinLabels: ["GND", "VCC", "CE", "CSN", "SCK", "MOSI", "MISO", "IRQ"], bodyColor: "#14241d",
    ...moduleBoard(-0.59, -0.787, 10.827, 5.217),
    pinLabelOffsets: [0, 1, 2, 3].flatMap(() => [{dx: -0.72, dy: 0}, {dx: 0.8, dy: 0}])
  },
  {
    // HC-05 on its usual carrier, about 15.5 × 37 mm, header on a short edge, at the top
    // here with the radio up. RXD is 3.3 V logic.
    id: "hc-05", breakout: true, refPrefix: "M", category: "modules.wireless", name: "Bluetooth Serial (HC-05)", fallbackLabel: "HC-05",
    uprightBody: {depthMm: 1.7, widthMm: 12.7, color: "#307f61"},
    keywords: ["bluetooth", "hc-06", "serial", "uart", "wireless", "module"],
    pinOffsets: inlinePins(6), pinLabels: ["EN", "VCC", "GND", "TXD", "RXD", "STATE"], bodyColor: "#1a4fa0",
    ...moduleBoard(-0.55, -0.5, 5.55, 14.2), pinLabelOffset: LABEL_BELOW_PINS
  },
  {
    // GY-NEO6MV2, about 25 × 35 mm. Its antenna hangs from a lead on the U.FL socket.
    id: "gps-neo6m", breakout: true, refPrefix: "M", category: "modules.wireless", name: "GPS Receiver (NEO-6M, GY-NEO6MV2)", fallbackLabel: "GPS",
    uprightBody: {depthMm: 2.5, widthMm: 12.6, color: "#bbc3cd"},
    keywords: ["gps", "gnss", "neo-6m", "ublox", "uart", "location", "module"],
    pinOffsets: inlinePins(4), pinLabels: ["VCC", "RX", "TX", "GND"], bodyColor: "#1a4fa0",
    ...moduleBoard(-3.42, -0.5, 6.42, 13.28), pinLabelOffset: LABEL_BELOW_PINS
  },
  {
    // Blue EVB V2.2. The SIM holder is underneath, the header on the right when looking down
    // on the modem. Pin 1's edge offsets are estimated from the photo.
    id: "sim800l-evb", breakout: true, refPrefix: "M", category: "modules.wireless", name: "SIM800L EVB (GSM/GPRS)", fallbackLabel: "SIM800L",
    keywords: ["sim800l", "evb", "v2.2", "gsm", "gprs", "cellular", "2g", "sms", "modem", "uart", "module"],
    pinOffsets: Array.from({length: 7}, (_, dy) => ({dx: 0, dy})),
    pinLabels: ["5VIN", "GND", "VDD", "TXD", "RXD", "GND", "RST"], bodyColor: "#164875",
    ...moduleBoardMm(39, 27, 37.1, 8.1), pinLabelOffset: {dx: -0.8, dy: 0},
    front: {side: "up", what: "SIM card slot underneath"}
  },
  {
    // RFID-RC522, 40 × 60 mm, its header along a short edge and the antenna at the far end. Runs from 3.3 V.
    id: "rc522-module", breakout: true, refPrefix: "M", category: "modules.wireless", name: "RFID Reader (RC522, MFRC522)", fallbackLabel: "RC522",
    uprightBody: {depthMm: 3.5, widthMm: 10, color: "#bbc3cd"},
    keywords: ["rfid", "rc522", "mfrc522", "rfid-rc522", "mifare", "nfc", "13.56 mhz", "card reader", "key fob", "tag", "spi", "module"],
    pinOffsets: inlinePins(8), pinLabels: ["SDA", "SCK", "MOSI", "MISO", "IRQ", "GND", "RST", "3.3V"], bodyColor: "#1a4fa0",
    ...moduleBoardMm(40, 60, 11.11, 57.94), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // Elechouse's PN532 NFC Module V3, 42.7 × 40.4 mm. Pins 1 to 4 are its I2C header, which is the serial one
    // too (SDA its TXD, SCL its RXD), 5 to 12 its SPI header: the two switches choose between them.
    id: "pn532-v3", breakout: true, refPrefix: "M", category: "modules.wireless", name: "NFC Module V3 (PN532)", fallbackLabel: "PN532",
    keywords: ["nfc", "pn532", "rfid", "mifare", "ntag", "13.56 mhz", "card reader", "elechouse", "i2c", "spi", "hsu", "uart", "module"],
    pinOffsets: [...Array.from({length: 4}, (_, dy) => ({dx: 0, dy})), ...Array.from({length: 8}, (_, i) => ({dx: 4 + i, dy: -4}))],
    pinLabels: ["GND", "VCC", "SDA", "SCL", "SCK", "MISO", "MOSI", "SS", "VCC", "GND", "IRQ", "RSTO"], bodyColor: "#b3242b",
    ...moduleBoardMm(42.7, 40.4, 6.745, 16.39),
    pinLabelOffsets: [...Array.from({length: 4}, () => ({dx: 0.8, dy: 0})), ...Array.from({length: 8}, () => LABEL_BELOW_PINS)]
  },
  {
    // 23 × 25 mm PCB plus the 3 mm RJ45 overhang. Number both rows from the jack end.
    id: "w5500-lite", breakout: true, refPrefix: "M", category: "modules.networking", name: "W5500 Lite Ethernet (SPI)", fallbackLabel: "W5500",
    keywords: ["w5500", "wiznet", "ethernet", "rj45", "spi", "lan", "tcp/ip", "hw-884", "module"],
    pinOffsets: [0, 8].flatMap(dx => Array.from({length: 6}, (_, dy) => ({dx, dy}))),
    pinLabels: ["GND", "GND", "MOSI", "SCK", "CS", "INT", "GND", "3V3", "3V3", "NC", "RST", "MISO"], bodyColor: "#18764e",
    ...moduleBoardMm(23, 28, 1.34, 9.5), pinLabelOffsets: dualRowLabelSpots(6),
    front: {side: "up", what: "RJ45 socket"}
  },
  {
    // The common MAX485 board, 44 × 14 mm, its two rows 16 holes apart and numbered as the chip's pins are.
    // A and B are on its screw terminal too, which opens toward the VCC, B, A and GND pins.
    id: "max485-module", breakout: true, refPrefix: "M", category: "modules.networking", name: "RS-485 Transceiver Module (MAX485)", fallbackLabel: "RS485",
    keywords: ["rs485", "rs-485", "max485", "ttl to rs485", "modbus", "dmx", "differential", "half duplex", "serial", "uart", "module"],
    pinOffsets: dualRowOffsets(16, 4), pinLabels: dualRowLabels(["RO", "RE", "DE", "DI"], ["VCC", "B", "A", "GND"]), bodyColor: "#17489a",
    ...moduleBoardMm(44, 14, 1.68, 3.19), pinLabelOffsets: dualRowLabelSpots(4),
    front: {side: "right", what: "wire openings"}
  },
  {
    // HW-044: a 32 × 29 mm PCB, the DB9 socket's shell 6 mm out past its edge. Each of TXD and RXD goes to
    // the microcontroller's pin of the same name.
    id: "max3232-module", breakout: true, refPrefix: "M", category: "modules.networking", name: "RS-232 Serial Module (MAX3232, DB9)", fallbackLabel: "RS232",
    keywords: ["rs232", "rs-232", "max3232", "max232", "ttl to rs232", "db9", "de-9", "com port", "serial port", "uart", "hw-044", "module"],
    pinOffsets: inlinePins(4), pinLabels: ["GND", "TXD", "RXD", "VCC"], bodyColor: "#15509c",
    ...moduleBoardMm(32, 35, 12.19, 33.5), pinLabelOffset: LABEL_ABOVE_PINS,
    front: {side: "up", what: "DB9 socket"}
  },
  {
    // ZS-042 module, 38 × 22 mm, with straight or right-angle pins.
    id: "ds3231-module", breakout: true, refPrefix: "M", category: "modules.storage", name: "Real-Time Clock (DS3231, ZS-042)", fallbackLabel: "DS3231",
    uprightBody: {depthMm: 3.3, widthMm: 15.6, color: "#bbc3cd"},
    keywords: ["rtc", "clock", "ds3231", "zs-042", "i2c", "timekeeping", "module"],
    pinOffsets: inlinePins(6), pinLabels: ["32K", "SQW", "SCL", "SDA", "VCC", "GND"], bodyColor: "#15509c",
    ...moduleBoard(-1.83, -14.46, 6.83, 0.5), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // Catalex-style card socket board, 42 × 24 mm, header on a short edge, runs from 5 V.
    id: "microsd-module", breakout: true, refPrefix: "M", category: "modules.storage", name: "MicroSD Card Module (SPI)", fallbackLabel: "SD",
    uprightBody: {depthMm: 1.9, widthMm: 15.2, color: "#bbc3cd"},
    keywords: ["sd card", "microsd", "tf card", "storage", "logger", "spi", "catalex", "module"],
    pinOffsets: inlinePins(6), pinLabels: ["GND", "VCC", "MISO", "MOSI", "SCK", "CS"], bodyColor: "#1a4fa0",
    ...moduleBoard(-2.22, -16.04, 7.22, 0.5), pinLabelOffset: LABEL_ABOVE_PINS,
    front: {side: "up", what: "card slot"}
  },
  {
    // 18 mm square 3.3 V board plus the socket lip. Its header differs from the Catalex board.
    id: "microsd-mini", breakout: true, refPrefix: "M", category: "modules.storage", name: "MicroSD Card Module (Mini, 3.3 V SPI)", fallbackLabel: "microSD",
    uprightBody: {depthMm: 1.82, widthMm: 13, color: "#bbc3cd"},
    keywords: ["micro sd", "microsd", "sd card", "tf card", "3v3", "3.3v", "spi", "storage", "logger", "module"],
    pinOffsets: inlinePins(6), pinLabels: ["3V3", "CS", "MOSI", "CLK", "MISO", "GND"], bodyColor: "#185591",
    ...moduleBoardMm(18, 20, 2.65, 18.73), pinLabelOffset: LABEL_ABOVE_PINS,
    front: {side: "up", what: "card slot"}
  },
  ...hiLinkModules(2),
  ...hiLinkModules(3),
  ...hiLinkModules(5),
  // The power modules with four pads (IN and OUT at the corners) have no header, and their spacing varies by
  // maker: their spans are the nearest holes, for stiff wire legs or header pins bent to fit.
  {
    // 43 × 21 mm step-down board: pads about 40 × 17.8 mm apart, input at one end, output at the other.
    id: "lm2596-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Buck Converter (LM2596, 16 × 7 holes, approximate)", fallbackLabel: "LM2596",
    keywords: ["lm2596", "buck", "step down", "dc-dc", "converter", "regulator", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 7}, {dx: 16, dy: 0}, {dx: 16, dy: 7}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "OUT-"], bodyColor: "#1c4f9c",
    ...moduleBoard(-0.46, -0.63, 16.46, 7.63), pinLabelOffsets: padLabelSpots(2, 2)
  },
  {
    // 22 × 17 mm miniature step-down board, parts up with IN on the left: + along the bottom, − along the
    // top. Two holes a terminal, 18.8 mm from end to end, so its wire legs go to the nearest holes.
    id: "mp1584-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Mini Buck Converter (MP1584, 7 × 5 holes, approximate)", fallbackLabel: "MP1584",
    keywords: ["mp1584", "mp1584en", "buck", "step down", "dc-dc", "converter", "regulator", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: -5}, {dx: 7, dy: 0}, {dx: 7, dy: -5}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "OUT-"], bodyColor: "#1f6a4f",
    ...moduleBoard(-0.83, -5.85, 7.83, 0.85), pinLabelOffsets: padLabelSpots(2, 2)
  },
  {
    // 37 × 17 mm step-up board, parts up with IN on the left: + along the bottom, − along the top. Its pads
    // are 31.3 × 7.9 mm apart, so its wire legs go to the nearest holes.
    id: "mt3608-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Boost Converter (MT3608, 12 × 3 holes, approximate)", fallbackLabel: "MT3608",
    keywords: ["mt3608", "boost", "step up", "dc-dc", "converter", "regulator", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: -3}, {dx: 12, dy: 0}, {dx: 12, dy: -3}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "OUT-"], bodyColor: "#1c4f9c",
    ...moduleBoard(-1.323, -4.9, 13.323, 1.9), pinLabelOffsets: padLabelSpots(2, 2)
  },
  {
    // 17 × 11 mm, parts up with IN on the left: − along the top, + along the bottom, as on the MP1584
    // board. Its pads are about 14.9 × 8.9 mm apart, so its wire legs go to the nearest holes.
    id: "mini360-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Mini Buck Converter (Mini-360 / MP2307, 6 × 3 holes, approximate)", fallbackLabel: "Mini-360",
    keywords: ["mini360", "mini 360", "mp2307", "buck", "step down", "dc-dc", "converter", "regulator", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: -3}, {dx: 6, dy: 0}, {dx: 6, dy: -3}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "OUT-"], bodyColor: "#14795c",
    // Beside each pad along its end, as the parts come close to it on the other side.
    ...moduleBoardMm(17, 11, 0.88, 9.31), pinLabelOffsets: [LABEL_ABOVE_PINS, LABEL_BELOW_PINS, LABEL_ABOVE_PINS, LABEL_BELOW_PINS]
  },
  {
    // 54 × 23 mm, 5 A step-down board: pads about 49.9 × 19.4 mm apart, + along the top.
    id: "xl4015-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Buck Converter 5 A (XL4015, 20 × 8 holes, approximate)", fallbackLabel: "XL4015",
    keywords: ["xl4015", "xl4005", "5a", "buck", "step down", "dc-dc", "converter", "regulator", "high current", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 8}, {dx: 20, dy: 0}, {dx: 20, dy: 8}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "OUT-"], bodyColor: "#1b5590",
    ...moduleBoardMm(54, 23, 1.6, 1.34), pinLabelOffsets: padLabelSpots(2, 2)
  },
  {
    // 11 × 20 mm with a 2.54 mm header along one end, so it plugs into a breadboard.
    id: "mp2315-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Mini Buck Converter (MP2315, 4-pin header)", fallbackLabel: "MP2315",
    uprightBody: {depthMm: 3.2, widthMm: 6.6, color: "#a3a6a8"},
    keywords: ["mp2315", "buck", "step down", "dc-dc", "converter", "regulator", "breadboard", "module"],
    pinOffsets: inlinePins(4), pinLabels: ["EN", "IN+", "GND", "VO+"], bodyColor: "#2c8a45",
    ...moduleBoardMm(11, 20, 1.69, 18.72), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // Pololu 2858 (its dimension drawing 0J1031). A second GND pad by the left edge, off the 2.54 mm
    // grid from the header, isn't a pin here.
    id: "pololu-d24v22f5", breakout: true, refPrefix: "M", category: "modules.power", name: "Buck Regulator (Pololu D24V22F5, 5 V 2.5 A)", fallbackLabel: "D24V22F5",
    uprightBody: {depthMm: 6, widthMm: 14.8, color: "#bbc3cd"},
    keywords: ["d24v22f5", "pololu-d24v22f5", "d24v22fx", "2858", "pololu", "buck", "step down", "dc-dc", "converter", "regulator", "5v", "module"],
    pinOffsets: inlinePins(5), pinLabels: ["PG", "EN", "VIN", "GND", "VOUT"], bodyColor: "#1c7a4c",
    ...moduleBoardMm(17.8, 17.8, 1.27, 16.53), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // 45 × 20 mm step-up board: pads about 41.3 × 16.9 mm apart, + along the top.
    id: "xl6009-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Boost Converter (XL6009, 16 × 7 holes, approximate)", fallbackLabel: "XL6009",
    keywords: ["xl6009", "boost", "step up", "dc-dc", "converter", "regulator", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 7}, {dx: 16, dy: 0}, {dx: 16, dy: 7}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "OUT-"], bodyColor: "#1c4f9c",
    ...moduleBoardMm(45, 20, 2.18, 1.11), pinLabelOffsets: padLabelSpots(2, 2)
  },
  {
    // Pololu 4941 (its dimension drawing 0J1921).
    id: "pololu-u3v16f5", breakout: true, refPrefix: "M", category: "modules.power", name: "Boost Regulator (Pololu U3V16F5, 5 V)", fallbackLabel: "U3V16F5",
    uprightBody: {depthMm: 1.8, widthMm: 4},
    keywords: ["u3v16f5", "pololu-u3v16f5", "u3v16fx", "4941", "pololu", "boost", "step up", "dc-dc", "converter", "regulator", "battery", "5v", "module"],
    pinOffsets: inlinePins(3), pinLabels: ["VOUT", "GND", "VIN"], bodyColor: "#1c7a4c",
    ...moduleBoardMm(8.1, 13.1, 1.51, 11.83), pinLabelOffset: LABEL_ABOVE_PINS
  },
  {
    // Pololu 2123 (its dimension drawing 0J1442).
    id: "pololu-s7v8f5", breakout: true, refPrefix: "M", category: "modules.power", name: "Buck-Boost Regulator (Pololu S7V8F5, 5 V 1 A)", fallbackLabel: "S7V8F5",
    uprightBody: {depthMm: 1.8, widthMm: 4},
    keywords: ["s7v8f5", "pololu-s7v8f5", "s7v8", "2123", "tps63060", "pololu", "buck", "boost", "buck-boost", "buck boost", "step up", "step down", "step-up/step-down", "dc-dc", "converter", "regulator", "battery", "5v", "module"],
    pinOffsets: inlinePins(4), pinLabels: ["VOUT", "GND", "VIN", "SHDN"], bodyColor: "#1c7a4c",
    ...moduleBoardMm(11.4, 16.5, 1.89, 15.23), pinLabelOffset: LABEL_ABOVE_PINS
  },
  // Screw terminals and cable connectors use wire tails. These holes are connection points on the perfboard.
  {
    id: "ltc3780-module", breakout: true, refPrefix: "M", category: "modules.power",
    name: "Adjustable Buck-Boost Converter (LTC3780, wire leads, approximate)", fallbackLabel: "LTC3780",
    keywords: ["ltc3780", "buck", "boost", "buck-boost", "buck boost", "step up", "step down", "dc-dc", "converter", "automatic", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 2}, {dx: 29, dy: 0}, {dx: 29, dy: 2}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "OUT-"], bodyColor: "#145389",
    ...moduleBoardMm(81, 45, 3.67, 31.6), pinLabelOffsets: padLabelSpots(2, 2)
  },
  mornsun(5),
  mornsun(12),
  {
    id: "sen0262-module", breakout: true, refPrefix: "M", category: "modules.sensors",
    name: "4–20 mA Current to Voltage Receiver (DFRobot SEN0262, wire leads, approximate)", fallbackLabel: "SEN0262",
    keywords: ["4-20ma", "4-20 ma", "420ma", "0-25ma", "current loop", "analog", "industrial", "gravity", "adc", "converter", "sensor"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 2}, {dx: 8, dy: 0}, {dx: 8, dy: 1}, {dx: 8, dy: 2}], approximateFootprint: true,
    pinLabels: ["I+", "I-", "GND", "VCC", "SIGNAL"], bodyColor: "#25272b",
    ...moduleBoardMm(30, 22, 4.84, 8.46), pinLabelOffsets: padLabelSpots(2, 3)
  },
  {
    id: "ctvib01-module", breakout: true, refPrefix: "M", category: "modules.sensors",
    name: "0–5 V to 4–20 mA Current Loop Transmitter (CTVIB01, wire leads, approximate)", fallbackLabel: "CTVIB01",
    keywords: ["4-20ma", "4-20 ma", "420ma", "0-5v", "voltage to current", "analog", "industrial", "eletechsup", "converter", "sensor"],
    // The right-hand block shares its middle terminal between the supply and output.
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 2}, {dx: -14, dy: 1}, {dx: -14, dy: 3}, {dx: 0, dy: 4}],
    approximateFootprint: true, pinLabels: ["VCC", "GND", "VI+", "VI-", "OUT"], bodyColor: "#186a58",
    ...moduleBoardMm(42, 21, 38.78, 5.42), pinLabelOffsets: [...padLabelSpots(0, 2), ...padLabelSpots(2, 1)]
  },
  recomR78e("E3.3", "r-78e3v3", 3.3),
  recomR78e("E5.0", "r-78e5v0", 5),
  recomR78e("E12", "r-78e12", 12),
  {
    // 03962A board, 26 × 17 mm, with cell protection: supply pads beside the USB socket, the cell
    // (B+, B-) and the protected output (OUT+, OUT-) at the far end.
    id: "tp4056-module", breakout: true, refPrefix: "M", category: "modules.power", name: "Li-ion Charger (TP4056, with protection, approximate)", fallbackLabel: "TP4056",
    keywords: ["tp4056", "03962a", "lithium", "li-ion", "18650", "battery charger", "usb", "module"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 5}, {dx: 9, dy: 0}, {dx: 9, dy: 1}, {dx: 9, dy: 4}, {dx: 9, dy: 5}], approximateFootprint: true,
    pinLabels: ["IN+", "IN-", "OUT+", "B+", "B-", "OUT-"], bodyColor: "#1c4f9c",
    ...moduleBoard(-0.62, -0.85, 9.62, 5.85), pinLabelOffsets: padLabelSpots(2, 4),
    front: {side: "left", what: "USB socket"}
  },
  {
    // Pololu A4988 carrier and clones: 15.2 × 20.3 mm, rows 12.7 mm apart.
    id: "a4988", breakout: true, refPrefix: "M", category: "modules.motor", name: "Stepper Driver (A4988)", fallbackLabel: "A4988",
    keywords: ["a4988", "stepper", "pololu", "stepstick", "motor driver", "cnc", "3d printer", "module"],
    pinOffsets: dualRowOffsets(5, 8),
    pinLabels: dualRowLabels(["EN", "MS1", "MS2", "MS3", "RST", "SLP", "STEP", "DIR"], ["VMOT", "GND", "2B", "2A", "1A", "1B", "VDD", "GND"]), bodyColor: "#a8322a",
    ...moduleBoard(-0.5, -0.5, 5.5, 7.5), pinLabelOffsets: dualRowLabelSpots(8)
  },
  {
    // Pololu DRV8825 carrier and clones: the A4988's board and pins, with FLT where it has VDD.
    id: "drv8825", breakout: true, refPrefix: "M", category: "modules.motor", name: "Stepper Driver (DRV8825)", fallbackLabel: "DRV8825",
    keywords: ["drv8825", "stepper", "pololu", "stepstick", "motor driver", "cnc", "3d printer", "module"],
    pinOffsets: dualRowOffsets(5, 8),
    pinLabels: dualRowLabels(["EN", "M0", "M1", "M2", "RST", "SLP", "STEP", "DIR"], ["VMOT", "GND", "B2", "B1", "A1", "A2", "FLT", "GND"]), bodyColor: "#3f2a80",
    ...moduleBoard(-0.5, -0.5, 5.5, 7.5), pinLabelOffsets: dualRowLabelSpots(8)
  },
  {
    // One-channel relay board, about 26 × 50 mm: control header at one end, screw terminals for the
    // switched load at the other. Pin order varies by maker.
    id: "relay-module", breakout: true, refPrefix: "M", category: "modules.motor", name: "Relay Module (1-channel)", fallbackLabel: "RELAY",
    keywords: ["relay", "srd-05vdc", "5v relay", "switch", "mains", "module"],
    pinOffsets: inlinePins(3), pinLabels: ["VCC", "GND", "IN"], bodyColor: "#1a4fa0",
    ...moduleBoard(-4.12, -19.2, 6.12, 0.5), pinLabelOffset: LABEL_ABOVE_PINS,
    front: {side: "up", what: "load terminals' wire openings"}
  },
  {
    // DFRobot DFR0299: 20.7 mm square, rows about 17.78 mm apart, card socket at the top. It's
    // numbered like a DIP chip.
    id: "dfplayer-mini", breakout: true, refPrefix: "M", category: "modules.audio", name: "MP3 Player (DFPlayer Mini)", fallbackLabel: "MP3",
    keywords: ["dfplayer", "dfr0299", "mp3", "audio", "sound", "speaker", "microsd", "module"],
    pinOffsets: dualRowOffsets(7, 8),
    pinLabels: dualRowLabels(["VCC", "RX", "TX", "DAC_R", "DAC_L", "SPK1", "GND", "SPK2"], ["BUSY", "USB-", "USB+", "ADKEY2", "ADKEY1", "IO2", "GND", "IO1"]), bodyColor: "#142a55",
    ...moduleBoard(-0.575, -0.575, 7.575, 7.575), pinLabelOffsets: dualRowLabelSpots(8, 0.85),
    front: {side: "up", what: "card slot"}
  },
  {
    // SparkFun Arduino Pro Mini and clones: 18 × 33 mm, rows 0.6" apart. The serial header across the
    // top end faces away from the board, so it isn't one of its pins here.
    id: "arduino-pro-mini", breakout: true, refPrefix: "U", category: "modules.dev-boards", name: "Arduino Pro Mini", fallbackLabel: "MINI",
    keywords: ["pro mini", "sparkfun", "atmega328p", "avr", "ftdi", "3.3v", "module"],
    pinOffsets: dualRowOffsets(6, 12),
    pinLabels: dualRowLabels(["TXO", "RXI", "RST", "GND", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9"], ["RAW", "GND", "RST", "VCC", "A3", "A2", "A1", "A0", "D13", "D12", "D11", "D10"]), bodyColor: "#b5302a",
    ...moduleBoard(-0.5, -1.5, 6.5, 11.5), pinLabelOffsets: dualRowLabelSpots(12)
  },
  // VBAT and VBUS are printed BAT and USB on the boards: named here so the nets know them for rails. An
  // RP2040 Feather has D24 and D25 where the others have A4 and A5.
  featherBoard("feather-rp2040", "Adafruit Feather RP2040", ["rp2040", "raspberry pi", "circuitpython", "stemma qt", "usb-c", "4884"],
    ["RST", "3V3", "3V3", "GND", "A0", "A1", "A2", "A3", "D24", "D25", "SCK", "MOSI", "MISO", "RX", "TX", "D4"], FEATHER_RIGHT),
  // Its last pin, DB, is the serial port its messages come out of.
  featherBoard("feather-esp32-s3", "Adafruit Feather ESP32-S3", ["esp32-s3", "esp32", "esp", "wifi", "bluetooth", "circuitpython", "stemma qt", "usb-c", "5323", "5477"],
    featherLeft("3V3", "DB"), FEATHER_RIGHT),
  featherBoard("feather-esp32-v2", "Adafruit Feather ESP32 V2", ["esp32", "esp", "huzzah", "pico-mini", "wifi", "bluetooth", "stemma qt", "usb-c", "5400"],
    featherLeft("NC", "D37"), FEATHER_ESP32_RIGHT),
  featherBoard("feather-huzzah32", "Adafruit Feather HUZZAH32 (ESP32)", ["huzzah32", "esp32", "esp", "wroom", "wifi", "bluetooth", "3405", "3591"],
    featherLeft("NC", "D21"), FEATHER_ESP32_RIGHT),
  featherBoard("feather-m0-express", "Adafruit Feather M0 Express", ["samd21", "atsamd21", "arm", "cortex-m0", "circuitpython", "3403"],
    featherLeft("AREF", "GND"), FEATHER_RIGHT),
  featherBoard("feather-m4-express", "Adafruit Feather M4 Express", ["samd51", "atsamd51", "arm", "cortex-m4", "circuitpython", "3857"],
    featherLeft("AREF", "D4"), FEATHER_RIGHT),
  featherBoard("feather-nrf52840", "Adafruit Feather nRF52840 Express", ["nrf52840", "nordic", "bluefruit", "bluetooth", "ble", "arm", "cortex-m4", "circuitpython", "4062"],
    featherLeft("AREF", "D2"), FEATHER_RIGHT),
  featherBoard("feather-32u4-basic", "Adafruit Feather 32u4 Basic Proto", ["32u4", "atmega32u4", "avr", "arduino", "usb hid", "2771"],
    featherLeft("AREF", "GND").map(name => ({RX: "D0/RX", TX: "D1/TX"})[name] ?? name),
    ["VBAT", "EN", "VBUS", "D13", "D12", "D11", "D10", "D9", "D6", "D5", "D3/SCL", "D2/SDA"]),
  pentawattAmp("tda2030a", "TDA2030A Power Amplifier", ["tda2030", "14w", "18w", "hi-fi"], ["IN+", "IN-", "V-", "OUT", "V+"]),
  pentawattAmp("tda2050", "TDA2050 Power Amplifier", ["32w", "hi-fi"], ["IN+", "IN-", "V-", "OUT", "V+"]),
  pentawattAmp("lm1875", "LM1875 Power Amplifier", ["lm1875t", "20w", "30w", "hi-fi", "gainclone"], ["IN+", "IN-", "V-", "OUT", "V+"]),
  pentawattAmp("tda2003", "TDA2003 Power Amplifier", ["car radio", "10w", "12v", "single supply"], ["IN+", "IN-", "GND", "OUT", "V+"]),
  {
    // ST TDA7297: two bridged channels from one supply, so no output capacitors and neither speaker
    // lead on ground. Its Multiwatt-15 is 19.6 mm wide.
    id: "tda7297", refPrefix: "U", category: "ics.analog", name: "TDA7297 Stereo Bridge Amplifier (Multiwatt-15, formed)", fallbackLabel: "TDA7297",
    keywords: ["power amplifier", "audio", "btl", "bridged", "stereo", "15w", "multiwatt", "speaker"],
    pinOffsets: MULTIWATT_PINS,
    pinLabels: ["OUT1A", "OUT1B", "V+", "IN1", "NC", "MUTE", "STBY", "PGND", "SGND", "NC", "NC", "IN2", "V+", "OUT2B", "OUT2A"],
    pinLabelOffsets: staggeredLabelSpots(MULTIWATT_PINS),
    ...moduleBoard(-0.476, -3.772, 7.476, 0.2)
  },
  {
    // BD135-BD140 and the like, driver transistors for an amp's output stage: 2.28 mm pitch formed to
    // 2.54 mm. Not the TO-220's pin order. Metal side to the back.
    id: "transistor-to126", refPrefix: "Q", category: "semiconductors.transistors", buildStage: "medium", name: "Transistor (TO-126, ECB, formed)", fallbackLabel: "BD",
    keywords: ["bd139", "bd140", "bd135", "bd136", "mje340", "to-126", "npn", "pnp", "driver", "audio"],
    pinOffsets: INLINE_3_PINS, pinLabels: ["E", "C", "B"],
    bodyOutline: rectangularOutline(-0.575, -0.63, 2.575, 0.63), iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.95}
  },
  // Fixed regulators in TO-220, for a board's main rail and for op amps' split supplies. The
  // negative ones have their own pin order, not the 78xx's.
  ...["7809", "7812", "7815"].map((part): AdvancedComponentDefinition => ({
    id: `regulator-${part}`, refPrefix: "U", category: "ics.power", name: `${part} Voltage Regulator (TO-220)`, fallbackLabel: part,
    keywords: [`lm${part}`, `${Number(part.slice(2))}v`, "linear", "power supply", "split supply"],
    iconFile: "mosfet.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["IN", "GND", "OUT"],
    ...TO220
  })),
  ...["7905", "7912", "7915"].map((part): AdvancedComponentDefinition => ({
    id: `regulator-${part}`, refPrefix: "U", category: "ics.power", name: `${part} Negative Regulator (TO-220)`, fallbackLabel: part,
    keywords: [`lm${part}`, `-${Number(part.slice(2))}v`, "negative", "linear", "power supply", "split supply", "dual supply"],
    iconFile: "mosfet.svg",
    pinOffsets: INLINE_3_PINS, pinLabels: ["GND", "IN", "OUT"],
    ...TO220
  })),
  // Small speakers have solder tabs on their frame, not PC pins, and those tabs' spacing varies, so
  // these are reached with stiff wire legs. The frame fills the holes it's drawn over.
  ...[{mm: 28, span: 3, radius: 5.51}, {mm: 40, span: 5, radius: 7.87}].map(({mm, span, radius}): AdvancedComponentDefinition => ({
    id: `speaker-${mm}`, refPrefix: "LS", category: "outputs", name: `Speaker (${mm} mm, on wire legs)`, fallbackLabel: "SPK", symbol: "speaker",
    keywords: ["loudspeaker", "audio", "sound", "8 ohm", "4 ohm", "driver", "amplifier"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: span, dy: 0}], pinLabels: ["+", "−"],
    ...moduleBoard(span / 2 - radius, -0.5, span / 2 + radius, 2 * radius - 0.5),
    pinLabelOffset: LABEL_BELOW_PINS, unit: "Ω", freeFormValue: true
  })),
  // Same Sky RCJ-04 series, opening to the right: its two blades are 4.5 mm apart along the barrel,
  // formed to 2 holes. The rear one is the centre contact.
  ...[["black", "#1c1f23"], ["red", "#b5302a"], ["white", "#e8eaed"]].map(([color, paint]): AdvancedComponentDefinition => ({
    id: `rca-jack-${color}`, refPrefix: "J", category: "connectors", name: `RCA Jack (${color}, RCJ-04, formed)`, fallbackLabel: "RCA",
    keywords: ["rca", "phono", "cinch", "audio input", "line in", "line out", "rcj-04", "stereo"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 2, dy: 0}], pinLabels: ["TIP", "SLV"], bodyColor: paint,
    ...moduleBoard(-0.36, -1.97, 7.28, 1.97), pinLabelOffset: LABEL_ABOVE_PINS, front: JACK_OPENING
  })),
  {
    // Neutrik NMJ4HCD2, opening to the right: rows 16.23 mm apart, formed to 6 holes. TN and SN are
    // the switch contacts, closed to T and S until a plug goes in.
    id: "phone-jack-mono", refPrefix: "J", category: "connectors", name: "Guitar Jack (6.35 mm mono, switched, formed)", fallbackLabel: "6.35",
    keywords: ["6.35mm", "1/4 inch", "quarter inch", "guitar", "ts", "phone jack", "neutrik", "nmj4hcd2", "instrument"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: -5, dy: 0}, {dx: 0, dy: -6}, {dx: -5, dy: -6}], pinLabels: ["T", "S", "TN", "SN"], front: PHONE_JACK_OPENING,
    ...moduleBoard(-7.76, -6.39, 2.69, 0.39),
    pinLabelOffsets: [LABEL_ABOVE_PINS, LABEL_ABOVE_PINS, LABEL_BELOW_PINS, LABEL_BELOW_PINS]
  },
  {
    // Neutrik NMJ6HCD2: the mono jack with a ring contact, 6.35 mm along from the tip, half a hole
    // off the grid and bent onto it.
    id: "phone-jack-stereo", refPrefix: "J", category: "connectors", name: "Guitar Jack (6.35 mm stereo, switched, formed)", fallbackLabel: "6.35",
    keywords: ["6.35mm", "1/4 inch", "quarter inch", "headphones", "trs", "phone jack", "neutrik", "nmj6hcd2", "balanced"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: -3, dy: 0}, {dx: -5, dy: 0}, {dx: 0, dy: -6}, {dx: -3, dy: -6}, {dx: -5, dy: -6}],
    pinLabels: ["T", "R", "S", "TN", "RN", "SN"], front: PHONE_JACK_OPENING,
    ...moduleBoard(-7.76, -6.39, 2.69, 0.39),
    pinLabelOffsets: [LABEL_ABOVE_PINS, LABEL_ABOVE_PINS, LABEL_ABOVE_PINS, LABEL_BELOW_PINS, LABEL_BELOW_PINS, LABEL_BELOW_PINS]
  },
  // 5-way binding posts, a bench supply's or a meter's 4 mm banana sockets, seen from above: the cap
  // about 11 mm across over the nut that holds it to the case, its solder lug underneath the one pin.
  // A red one is usually +, a black one −.
  ...[["red", "+"], ["black", "−"]].map(([color, sign]): AdvancedComponentDefinition => ({
    id: `binding-post-${color}`, refPrefix: "J", category: "connectors", name: `Banana Jack (4 mm binding post, ${color})`, fallbackLabel: "4MM",
    keywords: ["banana", "banana jack", "banana socket", "binding post", "4mm", "test lead", "bench power supply", "multimeter", "5-way"],
    pinOffsets: [{dx: 0, dy: 0}], pinLabels: [sign],
    bodyOutline: rectangularOutline(-2.56, -2.56, 2.56, 2.56), iconFillsBody: true,
    pinLabelOffset: {dx: 2.05, dy: -2.05}
  })),
  {
    // Alps RK097 dual, shaft to the right: two rows of three at 2.5 mm, formed to 2.54 mm. A column is
    // one gang, its middle pin the wiper, for a stereo volume control.
    id: "potentiometer-dual", refPrefix: "RV", category: "passives.resistors", buildStage: "tall", name: "Dual Potentiometer (Alps RK097, stereo, formed)", fallbackLabel: "POT2",
    keywords: ["dual gang", "stereo pot", "volume", "balance", "rk097", "knob", "variable resistor", "a10k", "b10k"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: -1}, {dx: 0, dy: -2}, {dx: -1, dy: 0}, {dx: -1, dy: -1}, {dx: -1, dy: -2}],
    pinLabels: ["A1", "AW", "A3", "B1", "BW", "B3"], front: {side: "right", what: "shaft"},
    ...moduleBoard(-1.79, -2.85, 9.84, 0.89),
    pinLabelOffsets: [0, 1, 2].map(() => ({dx: 0.62, dy: 0})).concat([0, 1, 2].map(() => ({dx: -0.62, dy: 0}))),
    unit: "Ω", freeFormValue: true
  },
  {
    // Era EI 30/23 PCB transformer: 27.6 × 32.6 mm, rows 20 mm apart, the secondary's pins 10 mm apart,
    // each within 0.32 mm of a hole. Labels keep the maker's pin numbers.
    id: "transformer-ei30", refPrefix: "T", category: "passives", buildStage: "tall", name: "PCB Transformer (EI30, single secondary)", fallbackLabel: "EI30",
    keywords: ["transformer", "mains", "230v", "power supply", "linear", "ei30", "ac", "isolation"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: -8}, {dx: 8, dy: -6}, {dx: 8, dy: -2}], pinLabels: ["1 PRI", "5 PRI", "7 SEC", "9 SEC"],
    ...moduleBoard(-1.433, -10.417, 9.433, 2.417),
    pinLabelOffsets: [{dx: 1, dy: 0}, {dx: 1, dy: 0}, {dx: -1, dy: 0}, {dx: -1, dy: 0}], freeFormValue: true
  },
  {
    // The common PAM8403 board with a volume pot and on/off switch, 2.5-5.5 V, 3 W × 2 into 4 Ω: pads
    // along one 28 mm edge in three groups. The pot's shaft sticks out past the far edge, about 13 mm.
    // Its outputs are bridged, so neither speaker lead may go to ground.
    id: "pam8403-module", breakout: true, refPrefix: "M", category: "modules.audio", name: "Stereo Amplifier (PAM8403, with volume)", fallbackLabel: "PAM8403",
    keywords: ["pam8403", "class d", "3w", "5v", "audio amplifier", "speaker", "stereo", "module"],
    pinOffsets: [0, 1, 2, 3, 5, 6, 8, 9, 10].map(dy => ({dx: 0, dy})),
    pinLabels: ["R-", "R+", "L+", "L-", "GND", "VCC", "IN L", "IN G", "IN R"], bodyColor: "#1f7a3d",
    ...moduleBoard(-0.5, -0.5, 7.4, 10.5), pinLabelOffset: {dx: 0.85, dy: 0},
    front: {side: "right", what: "volume knob's shaft"}
  },
  {
    // A 9 g micro servo (the SG90 and its look-alikes), from above: a 22.5 × 12 mm case with ears 32 mm
    // across, its output shaft near one end, the horn on it, and its cable out of the other end. The
    // cable's three wires end at its pins in its plug's order, brown GND, red VCC (4.8 to 6 V), orange
    // PWM: wire them to a three-pin header on the board, where its plug pushes on.
    id: "servo-sg90", refPrefix: "M", category: "motors", name: "Micro Servo (SG90, 9 g)", fallbackLabel: "SERVO",
    keywords: ["servo", "sg90", "9g", "micro servo", "rc servo", "mg90s", "pwm", "actuator", "robot", "motor"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 1}, {dx: 0, dy: 2}], pinLabels: ["GND", "VCC", "PWM"],
    bodyOutline: rectangularOutline(-13.77, -1.37, 0.35, 3.37),
    iconOffset: {dx: -6.71, dy: 1}, iconFillsBody: true,
    pinLabelOffset: {dx: -0.62, dy: 0}
  },
  {
    // The "130" hobby motor (Mabuchi FA-130 size), 3 to 6 V, lying on one of its flats: a 20 × 15 mm can
    // 25 mm long with its 2 mm shaft out of one end and the two solder tabs of its end cap out of the
    // other, about 10 mm apart. Its tabs are its pins, either way round: turned round, it runs backwards.
    id: "dc-motor-130", refPrefix: "M", category: "motors", name: "DC Motor (130 size)", fallbackLabel: "MOTOR", symbol: "motor",
    keywords: ["dc motor", "130", "fa-130", "hobby motor", "toy motor", "brushed motor", "fan", "robot", "3v", "6v"],
    pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: 4}],
    bodyOutline: rectangularOutline(-13.93, -1.96, 0.3, 5.96),
    iconOffset: {dx: -6.815, dy: 2}, iconFillsBody: true, front: {side: "left", what: "shaft"},
    pinLabelOffset: {dx: -0.45, dy: 0}
  },
  {
    // The 28BYJ-48 geared stepper, 5 V, from its shaft's side: a 28 mm can with mounting ears 35 mm
    // apart, its shaft 8 mm off the middle, and the blue cover its cable comes out of. The cable's five
    // wires end at its pins in its plug's order, blue, pink, yellow, orange and red, the coils' common:
    // plug them into a 5-pin JST XH on the board, or wire them to a ULN2003 driver.
    id: "stepper-28byj48", refPrefix: "M", category: "motors", name: "Stepper Motor (28BYJ-48, 5 V)", fallbackLabel: "STEPPER",
    keywords: ["stepper", "stepper motor", "28byj-48", "28byj48", "unipolar", "geared", "uln2003", "5v", "robot"],
    pinOffsets: inlinePins(5), pinLabels: ["BLU", "PNK", "YEL", "ORG", "+5V"],
    bodyOutline: rectangularOutline(-6.27, -13.8, 10.27, 0.35),
    iconOffset: {dx: 2, dy: -6.725}, iconFillsBody: true,
    pinLabelOffset: {dx: 0, dy: -0.62}
  },
  ...DISCRETES,
  ...THROUGH_HOLE_PARTS,
  ...[5, 6, 10, 14, 15, 20, 25, 30, 40, 50].map(brassSpacer),
];

export function getAdvancedComponentDefinition(id: string): AdvancedComponentDefinition | undefined {
  return ADVANCED_COMPONENT_DEFINITIONS.find(def => def.id === id);
}
