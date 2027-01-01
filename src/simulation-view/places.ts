import type {Point, Rect} from "../board-render";
import {catalogDevBoard, COLOR_LEDS, DEV_BOARD_EDGE, devBoardLeds} from "../parts/dev-boards";
import {type ScreenLook, SCREENS} from "../parts/screens";
import {GRID_PITCH_PX, HOLE_PITCH_MM} from "../project-file/grid";
import {SCHEMATIC_GRID_PX} from "../project-file/schematic/schematic-file";
import type {SimulationCircuit} from "../simulation";
import type {PartFrame, ScenePart} from "./scene";

// Where on a part its lights are, what moves on it and what's worked: places on its body's box, as
// shares of its width and height from its middle (so from -0.5 to 0.5), which turn and stretch with
// the part. They say where a thing is on the real part (a servo's shaft, a digit's segments), so they
// hold however its picture is drawn; a part not listed gets the middle of its body.

type Place = readonly [number, number];

/** A light: an LED's lens, a segment of a digit, three colours in one lens. */
export interface SceneLamp {
  part: number;
  // The circuit's lights that shine there: more than one mixes.
  lights: number[];
  // All of its part's body is its lens.
  whole?: boolean;
  at: Point;
  // Its lens's, or half a bar's length.
  radius: number;
  // A display's segment: a stroke with round ends.
  bar?: {from: Point; to: Point; width: number};
}

/** A display's glass. */
export interface SceneScreen {
  part: number;
  // Which of the circuit's screens it is, and which of its lights shines behind it.
  screen: number;
  behind?: number;
  look: ScreenLook;
  // Where its top left corner is, which way it lies and how many px a mm of it takes.
  at: Point;
  angle: number;
  scale: number;
}

/** What moves or sounds. */
export interface SceneAction {
  part: number;
  at: Point;
  radius: number;
  // Which way its zero points.
  angle: number;
}

/** Something to press, switch or turn, where it is on its part. */
export interface SceneControl {
  part: number;
  control: number;
  shape: "button" | "knob" | "switch" | "lever";
  at: Point;
  // How far from there a press still works it.
  radius: number;
  // A lever's way to "on".
  angle: number;
}

/** A place on a part's body, on the picture. */
export function placeOn({middle, angle, width, height}: PartFrame, [u, v]: Place): Point {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const x = u * width, y = v * height;
  return {x: middle.x + x * cos - y * sin, y: middle.y + x * sin + y * cos};
}

// --- Lights ---

// A 7-segment digit, on a face 246 wide and 375 tall, leaning over as they do: the middle line of
// each segment, and how thick it is.
const FACE = {width: 246, height: 375, thick: 16, lean: Math.tan(6 * Math.PI / 180), from: 20};
const SEGMENTS: Record<string, [number, number, number, number]> = {
  A: [82, 86, 146, 86], B: [163, 102, 163, 170], C: [163, 204, 163, 271], D: [82, 288, 146, 288],
  E: [65, 204, 65, 271], F: [65, 102, 65, 170], G: [82, 187, 146, 187],
};
const POINT: [number, number] = [205, 288];
// Four of them on one, 992 wide.
const FOUR = {width: 992, from: 30, step: 238, point: 215};

type Shape = {bar: [Place, Place]; thick: number} | {dot: Place; radius: number};

// What a part goes by in the lists below: `was-` its id when it's on its footprint from before that was
// corrected (as its picture's file is named), if it differs there.
const listed = <T>(list: Record<string, T>, definition: string, {uncorrected}: {uncorrected?: boolean}): T | undefined =>
  (uncorrected ? list[`was-${definition}`] : undefined) ?? list[definition];

const FEATHER_LED: Shape = {dot: [0.261, -0.446], radius: 0.026};

// The little lights soldered on a board: the one that says it's on, an Arduino's own, and one of any color.
const LITTLE: Record<string, Record<string, Shape>> = {
  "relay-module": {relay: {dot: [0.277, 0.218], radius: 0.025}},
  "arduino-pro-mini": {power: {dot: [-0.114, 0.404], radius: 0.026}, led: {dot: [0.114, 0.404], radius: 0.026}},
  ...Object.fromEntries(["rp2040", "huzzah32", "m0-express", "m4-express", "nrf52840", "32u4-basic"].map(board => [`feather-${board}`, {led: FEATHER_LED}])),
  "feather-esp32-s3": {led: FEATHER_LED, color: {dot: [-0.146, 0.077], radius: 0.03}},
  "feather-esp32-v2": {led: FEATHER_LED, color: {dot: [-0.198, 0.12], radius: 0.06}},
  "esp-01": {led: {dot: [0.36, -0.36], radius: 0.03}},
  "mpu6050-gy521": {power: {dot: [-0.283, -0.214], radius: 0.022}},
  "ds3231-module": {power: {dot: [0.338, 0.275], radius: 0.021}},
  "hc-05": {power: {dot: [0, -0.338], radius: 0.03}},
  "was-hc-05": {power: {dot: [0, 0.338], radius: 0.03}},
  "max485-module": {power: {dot: [0.123, 0.2], radius: 0.02}},
  "max3232-module": {power: {dot: [0.25, 0.246], radius: 0.028}},
  "rc522-module": {power: {dot: [0.375, 0.41], radius: 0.022}},
  "pn532-v3": {power: {dot: [-0.089, 0.057], radius: 0.021}},
  "sim800l-evb": {power: {dot: [0.04, -0.408], radius: 0.024}},
};

function segment(name: string, face: number, from: number, point: number): Shape | undefined {
  const at = (x: number, y: number): Place => [(x + from - y * FACE.lean) / face - 0.5, y / FACE.height - 0.5];
  if (name === "DP") return {dot: [point / face - 0.5, POINT[1] / FACE.height - 0.5], radius: 9 / face};
  const line = SEGMENTS[name];
  return line && {bar: [at(line[0], line[1]), at(line[2], line[3])], thick: FACE.thick / face};
}

// Where a light is, by its part and its name there; its thickness and radius as shares of the width.
function shapeOf(definition: string, light: string, frame: ScenePart): Shape | undefined {
  if (definition.startsWith("seven-segment-4")) {
    const digit = Number(light[0]) - 1;
    return segment(light.slice(1), FOUR.width, FOUR.from + digit * FOUR.step, FOUR.point + digit * FOUR.step);
  }
  if (definition.startsWith("seven-segment")) return segment(light, FACE.width, FACE.from, POINT[0]);
  if (definition === "led-bargraph-10") {
    const x = (25 + 50 * (Number(light) - 1)) / 500 - 0.5;
    return {bar: [[x, 68 / 200 - 0.5], [x, 132 / 200 - 0.5]], thick: 26 / 500};
  }
  return listed(LITTLE, definition, frame)?.[light];
}

/** The lamps on a part. `symbol`: it's drawn as its schematic symbol, small. */
export function lampsOn(circuit: SimulationCircuit, part: number, frame: ScenePart, symbol: boolean): SceneLamp[] {
  // One behind a display's glass shows there.
  const behind = circuit.screens.flatMap(screen => screen.part === part ? [screen.behind] : []);
  const lights: {id: string; all: number[]}[] = [];
  circuit.lights.forEach(({part: on, id}, i) => {
    if (on !== part || behind.includes(id)) return;
    // The three colours of a board's own LED are in one lens.
    const color = id.startsWith("color-");
    const lens = color && lights.find(light => light.id === "color");
    if (lens) lens.all.push(i);
    else lights.push({id: color ? "color" : id, all: [i]});
  });
  if (!lights.length) return [];
  const definition = circuit.parts[part].definitionId ?? "";
  // Of the parts without an id in the catalog, only dev boards have lights.
  if (symbol && (!definition || definition in LITTLE)) {
    // At the foot of its box, under its pins' names.
    return lights.map(({all}, k) => ({part, lights: all, at: placeOn(frame, [(k - (lights.length - 1) / 2) * 14 / frame.width, 0.5 - 10 / frame.height]), radius: 5}));
  }
  if (!definition) {
    const places = boardLights(circuit.parts[part].name, frame);
    return lights.map(({id, all}, k) => ({
      part, lights: all, at: places.get(id) ?? byLastPins(frame, (k - (lights.length - 1) / 2) * 20), radius: id === "color" && places.has(id) ? 2 * PX_PER_MM : 7,
    }));
  }
  const shaped = lights.map(({id, all}) => ({all, shape: shapeOf(definition, id, frame)}));
  if (!shaped.some(({shape}) => shape)) {
    // Its lens is its whole body, as an LED's is, whatever colours are in it. A board's little lights
    // go along its edge.
    const lens = symbol || circuit.parts[part].pins.length === 2 || /led|ws2812/.test(definition);
    if (lens || lights.length > 4) {
      return [{part, lights: lights.flatMap(({all}) => all), whole: true, at: frame.middle, radius: symbol ? 11 : Math.min(frame.width, frame.height) * 0.45}];
    }
    return lights.map(({all}, k) => ({part, lights: all, at: placeOn(frame, [0.5 - 9 / frame.width, -0.5 + (12 + 16 * k) / frame.height]), radius: 5}));
  }
  // On a symbol the face is drawn in its box, between the pins' names.
  const face = symbol && /^seven-segment/.test(definition) ? smallFace(frame, definition.startsWith("seven-segment-4")) : frame;
  return shaped.flatMap(({shape, all}): SceneLamp[] => {
    if (!shape) return [];
    if ("dot" in shape) return [{part, lights: all, at: placeOn(face, shape.dot), radius: Math.max(2, shape.radius * face.width)}];
    const [from, to] = shape.bar.map(place => placeOn(face, place));
    const width = shape.thick * face.width;
    return [{part, lights: all, at: {x: (from.x + to.x) / 2, y: (from.y + to.y) / 2}, radius: Math.hypot(to.x - from.x, to.y - from.y) / 2 + width / 2, bar: {from, to, width}}];
  });
}

// A dev board's two rows of pins say where it is and which way round it lies.
function rowsOf({pins}: ScenePart) {
  const first = pins[0], last = pins[pins.length / 2 - 1], across = pins[pins.length - 1];
  const [wide, long] = [Math.hypot(across.x - first.x, across.y - first.y), Math.hypot(last.x - first.x, last.y - first.y)];
  // From the middle of its pins, so far across it and along it, in px.
  const at = (over: number, along: number): Point => ({
    x: (last.x + across.x) / 2 + (across.x - first.x) / wide * over + (last.x - first.x) / (long || 1) * along,
    y: (last.y + across.y) / 2 + (across.y - first.y) / wide * over + (last.y - first.y) / (long || 1) * along,
  });
  return {wide, long, at};
}

// Where the lights are that its board has, by what they say.
function boardLights(name: string, frame: ScenePart): Map<string, Point> {
  const {wide, at} = rowsOf(frame);
  const px = PX_PER_MM;
  // The board reaches further past its pins at pin 1's end.
  const place = ([x, z]: readonly [number, number]) => at(x * px, (z - DEV_BOARD_EDGE.socketEnd / 2) * px);
  const size = [frame.pins.length / 2, Math.round(wide / GRID_PITCH_PX)] as const;
  const color = COLOR_LEDS[catalogDevBoard(name, ...size) ?? ""];
  return new Map([
    ...devBoardLeds(name, ...size).flatMap(({at: spot, is}) => is ? [[is, place(spot)] as const] : []), ...(color ? [["color", place(color)] as const] : []),
  ]);
}

// One the board isn't drawn with is between the last of its pins, as its socket is at the other end.
function byLastPins(frame: ScenePart, aside: number): Point {
  const {long, at} = rowsOf(frame);
  return at(aside, long / 2 - 11);
}

function smallFace({middle, width, height}: PartFrame, four: boolean): PartFrame {
  const shape = (four ? FOUR.width : FACE.width) / FACE.height;
  const tall = Math.min(height * 0.6, width * 0.45 / shape);
  return {middle, angle: 0, width: tall * shape, height: tall};
}

// --- Displays ---

const PX_PER_MM = GRID_PITCH_PX / HOLE_PITCH_MM;
// How long a letter of a pin's name is in a symbol's box, and what's round the name, in px.
const NAME = {letter: 7.2, round: 8};

/** The displays on a part. On its symbol the glass is in its box, in the room its pins' names leave. */
export function screensOn(circuit: SimulationCircuit, part: number, frame: ScenePart, symbol: boolean): SceneScreen[] {
  const {definitionId = "", pins} = circuit.parts[part];
  const look = SCREENS[definitionId];
  if (!look) return [];
  const {left, top, width, height} = look;
  let scale = PX_PER_MM, at = placeOn(frame, [left * scale / frame.width, top * scale / frame.height]);
  if (symbol) {
    const free = betweenNames(frame, pins.map(({label, mark}) => (label ?? mark ?? "").length));
    scale = Math.max(0.1, Math.min(free.w / width, free.h / height));
    at = {x: free.x + (free.w - width * scale) / 2, y: free.y + (free.h - height * scale) / 2};
  }
  return circuit.screens.flatMap(({part: own, behind}, screen) => {
    if (own !== part) return [];
    const light = circuit.lights.findIndex(item => item.part === part && item.id === behind);
    return [{part, screen, ...(light < 0 ? {} : {behind: light}), look, at, angle: symbol ? 0 : frame.angle, scale}];
  });
}

// What's left of a symbol's box beside its pins' names, which are so many letters long: the pins stick out
// of it by a step of the sheet's grid.
function betweenNames({middle, width, height, pins}: ScenePart, letters: number[]): Rect {
  const room = (axis: "x" | "y", half: number, side: 1 | -1) => Math.max(5, ...pins.map((pin, i) =>
    (pin[axis] - middle[axis]) * side > half - 1 ? SCHEMATIC_GRID_PX + NAME.round + NAME.letter * letters[i] : 0));
  const [left, right, top, bottom] = [room("x", width / 2, -1), room("x", width / 2, 1), room("y", height / 2, -1), room("y", height / 2, 1)];
  return {x: middle.x - width / 2 + left, y: middle.y - height / 2 + top, w: width - left - right, h: height - top - bottom};
}

// --- What moves ---

// Where a shaft is, and how far what's on it reaches, as a share of the body's width.
const SHAFTS: Record<string, {at: Place; reach: number}> = {
  "servo-sg90": {at: [-0.197, 0], reach: 0.47},
  "stepper-28byj48": {at: [0, -0.335], reach: 0.22},
  "dc-motor-130": {at: [-0.04, 0], reach: 0.19},
};

export function actionsOn(circuit: SimulationCircuit, index: number, frame: ScenePart, symbol: boolean): SceneAction {
  const {part} = circuit.actions[index];
  const shaft = SHAFTS[circuit.parts[part].definitionId ?? ""];
  if (symbol || !shaft) return {part, at: frame.middle, radius: Math.min(frame.width, frame.height) * 0.42, angle: frame.angle};
  return {part, at: placeOn(frame, shaft.at), radius: shaft.reach * frame.width, angle: frame.angle};
}

// --- What's worked ---

// Where a knob or a cap is, when it isn't in the middle of its body.
const HANDLES: Record<string, Place> = {
  "potentiometer": [0, -0.16], "was-potentiometer": [0, -0.27], "potentiometer-dual": [-0.36, 0], "trimmer": [-0.3, 0],
};

// Screw centres in the module artwork, relative to the board centre. The brass
// screw on a W103 is 3 mm to the left of the trimmer's centre.
const TRIMMERS: Record<string, Record<string, Place>> = {
  "lm2596-module": {volts: [-6 / 43, 6.4 / 21]},
  "mp1584-module": {volts: [-5.2 / 22, 3 / 17]},
  "mt3608-module": {volts: [3.6 / 37.2, 2.2 / 17.27]},
  "was-mt3608-module": {volts: [5.4 / 36, 1.8 / 17]},
  "mini360-module": {volts: [2.9 / 17, -3.75 / 11]},
  "xl4015-module": {volts: [-5.6 / 54, -8.75 / 23]},
  "mp2315-module": {volts: [3.3 / 11, -7.3 / 20]},
  "xl6009-module": {volts: [6.4 / 45, -7.2 / 20]},
  "ltc3780-module": {cutoff: [-14 / 81, 19 / 45], amps: [-3 / 81, 19 / 45], volts: [8 / 81, 19 / 45]},
  "ctvib01-module": {high: [-18 / 42, -7.6 / 21], low: [-18 / 42, 7.6 / 21]},
};
// A keypad's keys, in rows, on its face: how far apart, from the first one.
const KEYPADS: Record<string, {first: Place; step: Place; rows: string[]}> = {
  "keypad-4x4": {first: [246.06 / 1377.95 - 0.5, 263.29 / 1940.75 - 0.5], step: [295.28 / 1377.95, 329.72 / 1940.75], rows: ["123A", "456B", "789C", "*0#D"]},
  "keypad-3x4": {first: [295.28 / 1377.95 - 0.5, 263.29 / 1940.75 - 0.5], step: [393.7 / 1377.95, 329.72 / 1940.75], rows: ["123", "456", "789", "*0#"]},
};

export function controlsOn(circuit: SimulationCircuit, index: number, frame: ScenePart, symbol: boolean): SceneControl | undefined {
  const {part, id, kind, label, group} = circuit.controls[index];
  const {definitionId = "", pins} = circuit.parts[part];
  const own = circuit.controls.filter(control => control.part === part);
  const small = Math.min(frame.width, frame.height);
  const base = {part, control: index, angle: frame.angle};

  const slide = /^slide(\d+)$/.exec(id);
  if (slide) {
    if (symbol) return undefined;
    // Between the two pins it joins, which face each other.
    const a = frame.pins[Number(slide[1]) - 1], b = frame.pins[pins.length - Number(slide[1])];
    if (!a || !b) return undefined;
    return {...base, shape: "lever", at: {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}, radius: 22, angle: Math.atan2(b.y - a.y, b.x - a.x)};
  }
  const keypad = KEYPADS[definitionId];
  if (keypad) {
    const row = keypad.rows.findIndex(keys => keys.includes(label));
    if (symbol || row < 0) return undefined;
    const at = placeOn(frame, [keypad.first[0] + keypad.step[0] * keypad.rows[row].indexOf(label), keypad.first[1] + keypad.step[1] * row]);
    return {...base, shape: "button", at, radius: Math.min(keypad.step[0] * frame.width, keypad.step[1] * frame.height) * 0.42};
  }
  const screw = listed(TRIMMERS, definitionId, frame)?.[id];
  if (screw && !symbol) {
    const radius = Math.min(small * 0.21, 64);
    return {...base, shape: "knob", at: placeOn(frame, screw), radius};
  }
  // Otherwise work the first control on a part's picture. A dev board's pins, each a group, are worked from a
  // list, as is what holds a motor back, whose picture shows it turning.
  if (own[0] !== circuit.controls[index] || group || own.length > 6 || circuit.actions.some(action => action.part === part)) return undefined;
  const at = placeOn(frame, (!symbol && listed(HANDLES, definitionId, frame)) || [0, 0]);
  const shape = kind === "slider" ? "knob" as const : kind;
  return {...base, shape, at, radius: symbol ? Math.max(14, small * 0.5) : Math.max(20, small * (shape === "button" ? 0.42 : 0.4))};
}
