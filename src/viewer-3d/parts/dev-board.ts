import {Group} from "three";
import {catalogDevBoard, DEV_BOARD_EDGE, LED_LIGHTS, PIN_NAME_ROOM, PIN_NAMES_IN, plainBoard} from "../../parts/dev-boards";
import {PITCH, SceneKit} from "../scene-kit";
import {rectangle} from "../shapes";
import {MODULE_BOARD_TOP, moduleJoints, modulePosts, printPads} from "./custom-module";
import {UprightIc} from "./dip-chip";
import {BoardPrint, buildPcb, Drill} from "./pcb";
import {BoardParts} from "./pcb-parts";

// Dev boards: a module between two rows of pins, built upright round its pins' middle (pin 1 back left)
// for build-ics.ts to turn and put in place. Each of the catalog's has what tells it apart, where the
// real one has it: the socket and the chip, the buttons, the radio. Any other (the user's own, an old
// file's) gets a plain blue one that fits its size. The 2D board's pictures of them (tools/part-art) are
// drawn from the looks here too.

const {side: SIDE, end: END, socketEnd: SOCKET_END, proud: PROUD} = DEV_BOARD_EDGE;

interface DevBoard {
  mask: string;
  // Its middle is x = 0, z = 0; `end` is how far from there each end is, pin 1's end toward -z.
  parts: (on: BoardParts, end: number) => void;
  // Where its name is printed between the pins' names: how far from the middle, and how high.
  name: readonly [z: number, height: number];
  // What it leaves the pins' names, if that's less than most do.
  nameRoom?: number;
  drills?: (end: number) => Drill[];
  print?: (print: BoardPrint, end: number) => void;
}

// A row of plated holes across the board.
const padRow = (count: number, z: number, pitch = 2): Drill[] =>
  Array.from({length: count}, (_, i) => ({x: (i - (count - 1) / 2) * pitch, z, r: 0.45, ring: 0.36}));

const {red: RED, green: GREEN, blue: BLUE, amber: AMBER} = LED_LIGHTS;

// The radio modules the ESP boards carry, soldered on by their edges with the antenna toward pin 1's end.
const esp8266 = (on: BoardParts, z: number, depth = 24) =>
  on.radio(0, z, [16, depth], {key: `esp12:${depth}`, mask: "#15304f", antenna: 6.4, can: [12.2, depth - 9.4], marks: ["ESP8266", "ESP-12", "2.4 GHz"], pads: 8});
const esp32 = (on: BoardParts, z: number, width: number, name: string, marks: string[]) =>
  on.radio(0, z, [width, 25], {key: `${name}:${width}`, antenna: 6, can: [width - 2, 16.6, 2.6], marks: [name, ...marks], pads: 12});

const esp32V1 = (radioWidth: number): DevBoard => ({
  mask: "#17191c", name: [6.3, 1.5], nameRoom: 1.8,
  parts(on, end) {
    esp32(on, -end + 12.5, radioWidth, "ESP32", ["WROOM-32", "Wi-Fi  BT"]);
    on.regulator(-4.4, 11.2, 0, {size: [3, 5, 1.6]});
    on.flatChip(4.4, 10.8, 4.4, {pads: 7, mark: "CP2102"});
    on.led(0.2, 10.2, RED, 90);
    on.led(0.2, 12.7, BLUE, 90);
    for (const side of [-1, 1]) on.button(side * 5.9, 16.6, 90, {size: [4, 3], height: 1.8});
    on.usb("micro", 0, end + PROUD, 180);
  },
});

export const DEV_BOARD_LOOKS: Record<string, DevBoard> = {
  "arduino-nano": {
    mask: "#174f86", name: [11.4, 1.5],
    parts(on, end) {
      on.usb("mini", 0, -end - PROUD);
      on.chip(0, -4.4, {size: [6.2, 6.2], height: 1.1, legs: 8, pitch: 0.62, four: true, reach: 0.85, legWidth: 0.32, turn: 45, mark: "328P"});
      on.small("rcr", 0, [-2.9, -10.6], [0, -10.6], [2.9, -10.6]);
      on.small("cr", 90, [-3.5, -8], [3.5, -8]);
      on.crystal(-2.8, 0.9, 0, [3.2, 1.6]);
      on.capacitor(2.9, 0.9);
      on.button(0, 4.4, 0, {color: "#e9e7df"});
      [AMBER, AMBER, RED, GREEN].forEach((color, i) => on.led((i - 1.5) * 2.1, 8.4, color, 90));
      on.header(0, 15.9, 3, 2);
    },
  },
  "arduino-nano-33": {
    mask: "#0d6079", name: [4.6, 1.5],
    parts(on, end) {
      on.usb("micro", 0, -end - PROUD);
      on.led(-3.4, -13.6, GREEN, 90);
      on.led(3.4, -13.6, AMBER, 90);
      on.button(0, -11.4, 0, {size: [4.4, 3], height: 1.8, color: "#e9e7df"});
      on.flatChip(0, -5, 6.6, {pads: 8, mark: "SAMD21"});
      on.small("rcrc", 90, [-3.2, 0.6], [-1.1, 0.6], [1.1, 0.6], [3.2, 0.6]);
      on.flatChip(-2.3, 2.6, 2.4, {pads: 3});
      on.crystal(2.2, 2.6);
      on.radio(0, end - 7, [8, 13.4], {key: "nina", antenna: 3.6, can: [7.2, 8.6, 1.9], marks: ["NINA", "W102"], turn: 180});
    },
  },
  "arduino-micro": {
    mask: "#0d6f78", name: [8.6, 1.5],
    parts(on, end) {
      on.usb("micro", 0, -end - PROUD);
      [AMBER, AMBER, GREEN].forEach((color, i) => on.led((i - 1) * 2.3, -15.4, color, 90));
      on.regulator(0, -10.6, 90);
      on.flatChip(0, -2.6, 6.8, {pads: 11, mark: "32U4"});
      on.small("crc", 90, [-3.4, 2.6], [0, 2.6], [3.4, 2.6]);
      on.crystal(0, 5.4, 0, [3.2, 2.5]);
      on.button(0, 12.2, 0, {size: [5, 3], height: 1.9, color: "#e9e7df"});
      on.header(0, 18, 3, 2);
    },
  },
  "arduino-pro-micro": {
    mask: "#a82c28", name: [8.2, 1.5],
    parts(on, end) {
      on.usb("micro", 0, -end - PROUD);
      on.small("crc", 90, [-3.2, -9.6], [0, -9.6], [3.2, -9.6]);
      on.flatChip(0, -2.6, 6, {pads: 11, turn: 45, mark: "32U4"});
      on.crystal(0, 4.4, 0, [3.2, 2.5]);
      on.small("cc", 90, [-3.2, 4.4], [3.2, 4.4]);
      on.sot(-2.6, 12.2, 90);
      on.led(0.6, 12.2, GREEN, 90);
      on.led(3, 12.2, RED, 90);
    },
  },
  "stm32-blue-pill": {
    mask: "#17508f", name: [19.6, 1.6],
    drills: end => padRow(4, end - 1.6),
    parts(on, end) {
      on.usb("micro", 0, -end - PROUD);
      on.header(0, -17.6, 3, 2);
      for (const z of [-18.87, -16.33]) on.jumper(-1.27, z, "#e2b51f", 90);
      on.button(0, -12.4, 0, {size: [4.4, 3], height: 1.8, color: "#e9e7df"});
      on.chip(0, -4, {size: [6.2, 6.2], height: 1.2, legs: 12, pitch: 0.44, four: true, reach: 0.85, legWidth: 0.22, turn: 45, mark: "STM32"});
      on.small("cc", 90, [-3.5, -7.8], [3.5, -7.8]);
      on.canCrystal(0, 3.6, 0, "8.000", [8, 3.4, 2.4]);
      on.crystal(-2.4, 7.8, 0, [3.2, 1.5]);
      on.sot(2.4, 8, 90);
      on.small("rcr", 90, [-3, 11.4], [0, 11.4], [3, 11.4]);
      on.led(-2.2, 15.6, RED);
      on.led(2.2, 15.6, GREEN);
    },
  },
  "stm32-black-pill": {
    mask: "#17191c", name: [17.4, 1.6], nameRoom: 1.9,
    drills: end => padRow(4, end - 1.6),
    parts(on, end) {
      on.usb("c", 0, -end - PROUD);
      for (const x of [-2.8, 0, 2.8]) on.button(x, -16.2, 90, {size: [3.8, 2.4], height: 1.7, color: x ? "#1f2225" : "#e9e7df"});
      on.small("rrr", 90, [-2.8, -12.4], [0, -12.4], [2.8, -12.4]);
      on.flatChip(0, -4.4, 6, {pads: 12, turn: 45, mark: "F411"});
      on.crystal(-2.4, 2.6);
      on.crystal(2.4, 2.6, 0, [3.2, 1.5]);
      on.small("ccrc", 90, [-3.3, 6.6], [-1.1, 6.6], [1.1, 6.6], [3.3, 6.6]);
      on.sot(-2.4, 11, 90);
      on.led(2.4, 11, BLUE);
    },
  },
  "teensy-40": {
    mask: "#17633f", name: [8.6, 1.6],
    drills: end => padRow(5, end - END, 1.75),
    parts(on, end) {
      on.usb("micro", 0, -end - PROUD);
      on.led(-3.3, -12, AMBER, 90);
      on.small("cr", 90, [-1.1, -12], [1.1, -12]);
      on.led(3.3, -12, RED, 90);
      on.flatChip(0, -4.8, 8.4, {pads: 0, height: 1.1, mark: "RT1062"});
      on.small("cccc", 90, [-3.3, 1.5], [-1.1, 1.5], [1.1, 1.5], [3.3, 1.5]);
      on.chip(-0.6, 5, {size: [3.4, 3.8], height: 1.3, legs: 4, pitch: 0.9, reach: 0.8, turn: 90});
      on.crystal(3, 5.2, 90, [3, 1.8]);
      on.button(0, 12.6, 0, {size: [5, 3], height: 1.9, color: "#e9e7df"});
    },
  },
  "seeed-xiao": {
    mask: "#17191c", name: [8.6, 1.3], nameRoom: 1.9,
    parts(on, end) {
      on.usb("c", 0, -end - PROUD);
      on.led(-2.4, -2.6, GREEN);
      on.led(2.4, -2.6, BLUE);
      on.shield(0, 2.6, 7.6, 8.6, 1.5, ["XIAO", "Seeed"]);
    },
  },
  "raspberry-pi-pico": {
    mask: "#17693f", name: [15.2, 1.7],
    drills: end => [
      ...padRow(3, end - 1.6, 1.9), ...[-1, 1].flatMap(x => [-1, 1].map(z => ({x: x * 4.9, z: z * (end - 1.6), r: 0.75, ring: 0.3}))),
    ],
    print: print => print.frame(0, 1.2, 9.4, 9.4, 0, 0.12),
    parts(on, end) {
      on.usb("micro", 0, -end - PROUD);
      on.led(-4.4, -18.4, GREEN, 90);
      on.button(-1.6, -15.2, 0, {size: [4.4, 3.4], height: 2, color: "#f0eee6"});
      on.flatChip(3.6, -13.4, 2.6, {pads: 5});
      on.coil(3.6, -17.4, 2.6, 1.3);
      on.chip(-0.6, -8.8, {size: [3.9, 4.9], height: 1.4, legs: 4, pitch: 1.27, turn: 90});
      on.small("cc", 90, [4.4, -9.4], [4.4, -6.6]);
      on.flatChip(0, 1.2, 7, {pads: 14, mark: "RP2040"});
      on.small("cccc", 90, [-3.4, -4.6], [-1.2, -4.6], [1.2, -4.6], [3.4, -4.6]);
      on.crystal(0, 8.2);
      on.small("rcr", 90, [-3.6, 8.2], [3.2, 8.2], [0, 11.6]);
    },
  },
  "nodemcu-amica": {
    mask: "#17191c", name: [5.7, 1.6], nameRoom: 2,
    parts(on, end) {
      esp8266(on, -end + 12);
      on.regulator(-4.4, 10.8, 0, {size: [3, 5, 1.6]});
      on.flatChip(4.2, 10.4, 4.6, {pads: 7, mark: "CP2102"});
      on.small("rcrc", 90, [0.2, 9.2], [0.2, 12], [7.6, 9.2], [7.6, 12]);
      for (const side of [-1, 1]) on.button(side * 5.9, 16.2, 90, {size: [4, 3], height: 1.8});
      on.usb("micro", 0, end + PROUD, 180);
    },
  },
  "nodemcu-lolin-v3": {
    mask: "#17191c", name: [5.6, 1.6],
    parts(on, end) {
      esp8266(on, -end + 12);
      on.regulator(-7.4, 11.8, 0, {size: [3, 5, 1.6]});
      on.chip(2.8, 10.9, {size: [3.9, 9.9], height: 1.6, legs: 8, pitch: 1.27, turn: 90, mark: "CH340G"});
      on.small("rcrcrc", 90, [-9.4, -12], [-9.4, -8], [-9.4, -4], [9.4, -12], [9.4, -8], [9.4, -4]);
      for (const side of [-1, 1]) on.button(side * 7.6, 17.4, 0, {size: [4.6, 3.2], height: 1.8});
      on.usb("micro", 0, end + PROUD, 180);
    },
  },
  "esp32-s3-devkitc": {
    mask: "#17191c", name: [2.6, 1.6], nameRoom: 1.8,
    parts(on, end) {
      esp32(on, -end + 13.5, 16.4, "ESP32-S3", ["WROOM-1", "Wi-Fi  BLE"]);
      on.flatChip(-4.2, 9, 4.4, {pads: 7, mark: "CP2102N"});
      on.regulator(4, 9.2);
      on.colorLed(0, 15.6);
      for (const side of [-1, 1]) on.button(side * 5.2, 16, 90, {size: [4.2, 3], height: 1.8});
      on.small("rcrcr", 90, [-7.2, 12.8], [-0.2, 11.8], [0.2, 7], [2.2, 20], [-2.2, 20]);
      for (const side of [-1, 1]) on.usb("micro", side * 4.1, end + PROUD, 180);
    },
  },
  "esp32-c3-devkitm": {
    mask: "#17191c", name: [0.4, 1.6],
    parts(on, end) {
      on.radio(0, -end + 8.6, [13.2, 16.6], {key: "esp32-c3", antenna: 4.6, can: [12, 9.8, 2], marks: ["ESP32-C3", "MINI-1"]});
      on.regulator(-4.6, 6.4);
      on.flatChip(4.4, 6, 4.4, {pads: 7, mark: "CP2102N"});
      on.colorLed(0, 12);
      for (const side of [-1, 1]) on.button(side * 5.8, 13, 90, {size: [4.2, 3], height: 1.8});
      on.small("rcrc", 90, [0, 5], [0, 7.6], [-6.4, 17.4], [6.4, 17.4]);
      on.usb("micro", 0, end + PROUD, 180);
    },
  },
  "esp32-devkit-v1-30": esp32V1(18),
  "esp32-devkit-v1-30-narrow": esp32V1(16.4),
  "esp32-devkitc-38": {
    mask: "#17191c", name: [2.2, 1.6],
    parts(on, end) {
      esp32(on, -end + 12.5, 18, "ESP32", ["WROOM-32", "Wi-Fi  BT"]);
      on.regulator(-5, 9);
      on.flatChip(4.6, 8.6, 5, {pads: 7, mark: "CP2102N"});
      on.small("rcrcrc", 90, [-0.2, 6.6], [-0.2, 9.6], [-6.6, 15], [-3, 15], [3, 15], [6.6, 15]);
      on.led(0, 14.8, RED, 90);
      for (const side of [-1, 1]) on.button(side * 6.8, 19.6, 0, {size: [5, 3.4], height: 2});
      on.usb("micro", 0, end + PROUD, 180);
    },
  },
  "wemos-d1-mini": {
    mask: "#17488c", name: [0, 0], nameRoom: 2,
    parts(on, end) {
      on.radio(0, -end + 10.8, [16, 21.4], {key: "d1-mini", mask: "#15304f", antenna: 5.6, can: [12.2, 12.6], marks: ["D1 mini", "ESP8266"], pads: 8});
      // The rest is on the underside, between the pins.
      const under = on.below(1.6);
      under.usb("micro", 0, end + PROUD, 180);
      under.chip(0, 1.4, {size: [3.9, 9.9], height: 1.6, legs: 8, pitch: 1.27, turn: 90});
      under.button(-6.4, 8.4, 0, {size: [4, 3], height: 1.8});
      under.finish("d1-mini:under");
    },
  },
};

// A board for any size (plainBoard() in src/parts/dev-boards.ts).
function plainLook(width: number, length: number): DevBoard {
  const {mask, name, usb, chip, button, lights} = plainBoard(width, length);
  return {
    mask, name,
    parts(on, end) {
      if (usb) on.usb("micro", 0, -end - PROUD);
      if (chip) {
        const {at, size, turn} = chip;
        on.chip(0, at, {size: [size * 0.8, size * 0.8], height: 1.1, legs: 8, pitch: size * 0.08, four: true, reach: size * 0.1, legWidth: size * 0.042, turn});
      }
      if (button !== undefined) on.button(0, button, 0, {size: [5, 3], height: 1.9});
      if (lights !== undefined) [AMBER, RED, GREEN].forEach((color, i) => on.led((i - 1) * 2.3, lights, color, 90));
    },
  };
}

// The catalog's own board of that name, if it's that size too.
function lookFor({name, pins, span}: UprightIc): DevBoard | undefined {
  const rows = span / PITCH;
  const id = Math.abs(rows - Math.round(rows)) < 0.01 ? catalogDevBoard(name, pins.length / 2, Math.round(rows)) : undefined;
  return id ? DEV_BOARD_LOOKS[id] : undefined;
}

export function buildDevBoard(kit: SceneKit, ic: UprightIc, wireLegs: boolean): Group {
  const {name, pins, rotation} = ic;
  const width = ic.span + 2 * SIDE, length = ic.length + 2 * END + SOCKET_END, end = length / 2;
  const known = lookFor(ic), look = known ?? plainLook(width, length);
  const middle = -SOCKET_END / 2;
  const spots = pins.map(({x, z}) => ({x, z: z - middle}));
  const {nameRoom = PIN_NAME_ROOM} = look;
  const sideways = rotation % 180 !== 0;
  // The row of pins that's on the reader's right, or at the bottom.
  const last = rotation < 180 ? 1 : -1;
  const print = (on: BoardPrint) => {
    on.fan(spots.filter(({x}) => x < 0), 0, 0, width * 0.3, length * 0.45);
    on.fan(spots.filter(({x}) => x > 0), 0, 0, width * 0.3, length * 0.45);
    printPads(on, spots);
    look.print?.(on, end);
    // Every name the right way up for the reader, however the board's turned.
    pins.forEach(({pin, label = `${pin}`}, i) => {
      const {x, z} = spots[i], inward = -Math.sign(x) || 1;
      if (sideways) on.text(label, x + inward * (PIN_NAMES_IN + 0.45), z, PIN_NAME_ROOM, 1, {turn: -rotation});
      else on.text(label, x + inward * PIN_NAMES_IN, z, Math.min(nameRoom, ic.span / 2 - PIN_NAMES_IN - 0.2), 1, {turn: -rotation, align: x * last > 0 ? "right" : "left"});
    });
    const [z, height] = look.name;
    const room = z < spots[0].z - 1.6 ? width - 1.6 : Math.max(2, ic.span - 2 * (PIN_NAMES_IN + nameRoom) - 0.4);
    // Bottom to top where the board lies on its side.
    if (height) on.text(name.replace(/\s*\(.*$/, ""), 0, z, room, height, {turn: rotation === 90 || rotation === 180 ? 180 : 0, weight: "700"});
  };
  const group = modulePosts(kit, pins, wireLegs);
  const board = new Group();
  board.position.set(0, MODULE_BOARD_TOP, middle);
  board.add(moduleJoints(kit, spots), buildPcb(kit, {
    key: known && ["dev", rotation, name, ...pins.map(({label}) => label)].join("|"),
    mask: look.mask, outline: rectangle(width, length, 0.8, {steps: 3}), drills: look.drills?.(end), print,
  }));
  const parts = new BoardParts(kit, board);
  look.parts(parts, end);
  parts.finish(`dev:${known ? name : "plain"}`);
  return group.add(board);
}
