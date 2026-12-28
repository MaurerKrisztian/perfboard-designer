import {FEATHER_USB_PROUD_MM} from "../../parts/advanced-component-definitions";
import {LED_LIGHTS} from "../../parts/dev-boards";
import type {ModuleLook} from "./custom-module";
import type {BoardPrint, Drill} from "./pcb";
import type {BoardParts} from "./pcb-parts";

// Adafruit's Feather boards, everything where it is in the board files Adafruit publishes
// (github.com/adafruit, "Adafruit … Feather … PCB"). Those measure a board lying on its side with its USB
// socket at the left, and so do the places here: mm along it from its USB end, then mm across it from the
// edge the long row of pins is at. A few small parts are moved a little, clear of the names printed here.

const WIDTH = 22.86, LENGTH = 50.8;

type Spot = readonly [along: number, across: number];

const at = (along: number, across: number): [x: number, z: number] => [across - WIDTH / 2, along - LENGTH / 2 + FEATHER_USB_PROUD_MM / 2];

const {red: RED, blue: BLUE, amber: AMBER} = LED_LIGHTS;

interface Feather {
  usb: "micro" | "c";
  // Its name, a line each, down the board from the first one's place.
  name: readonly string[];
  nameAt: Spot;
  // Where its reset button is, and any other, `turn` 90 for one that lies along the board.
  buttons: readonly (readonly [...Spot, turn: number])[];
  // Its three-legged and five-legged regulators, chargers and switches.
  sots: readonly Spot[];
  // Chip resistors and capacitors, across the board and along it.
  across?: readonly Spot[];
  along?: readonly Spot[];
  // The holes it's screwed down by at its far end: how far in from its edges and their radius.
  farHoles?: readonly [inset: number, r: number];
  // The first and last of its columns of prototyping holes.
  proto?: readonly [from: number, to: number];
  // What its radio module hides, from there to its far end, that far either side of its middle.
  radio?: readonly [from: number, half: number];
  battery?: number;
  chips: (on: BoardParts) => void;
}

// The prototyping holes: five across, one more column at the end, and beside the pins four each for ground
// and 3.3 V.
const protoHoles = (from: number, to: number): Drill[] => {
  const spots: Spot[] = [];
  const columns = [...Array.from({length: Math.round((to - from) / 2.54) + 1}, (_, i) => from + i * 2.54), 49.53];
  for (const along of columns) for (let row = 0; row < 5; row++) spots.push([along, 6.35 + row * 2.54]);
  for (const across of [4.445, 18.415]) for (let i = 0; i < 4; i++) {
    const along = 38.1 + i * 2.54;
    if (along > from - 0.1) spots.push([along, across]);
  }
  return spots.map(spot => {
    const [x, z] = at(...spot);
    return {x, z, r: 0.5, ring: 0.3};
  });
};

function feather({usb, name, nameAt, buttons, sots, across = [], along = [], farHoles: [inset, r] = [2.54, 1.27], proto, radio, battery = 22.8, chips}: Feather): ModuleLook {
  const hole = (spot: Spot, radius: number, ring?: number): Drill => {
    const [x, z] = at(...spot);
    return {x, z, r: radius, ring};
  };
  return {
    overhang: FEATHER_USB_PROUD_MM, socketWidth: usb === "c" ? 8.94 : 7.5, corner: 2.54,
    drills: [
      hole([2.54, 2.54], 1.25, 0.4), hole([2.54, WIDTH - 2.54], 1.25, 0.4),
      hole([LENGTH - 2.54, inset], r), hole([LENGTH - 2.54, WIDTH - inset], r),
      ...(proto ? protoHoles(...proto) : []),
    ],
    ...(radio ? {covers: {left: -radio[1], right: radio[1], top: at(radio[0], 0)[1], bottom: LENGTH / 2 + 1}} : {}),
    print(print: BoardPrint) {
      name.forEach((line, i) => print.text(line, ...at(nameAt[0] + i * 1.7, nameAt[1]), 9, 1.35, {weight: "700"}));
    },
    parts(on) {
      on.usb(usb, ...at(-FEATHER_USB_PROUD_MM, WIDTH / 2));
      on.jst("ph", ...at(10.9, battery), 90);
      on.led(...at(2, 17.4), RED);
      on.led(...at(2, 5.5), AMBER);
      on.diode(...at(10.6, 12.2), 90, [2.7, 1.6, 1.1]);
      for (const [a, c, turn] of buttons) on.button(...at(a, c), turn, {size: [4.6, 2.8], height: 1.9, color: "#e9e7df"});
      for (const spot of sots) on.sot(...at(...spot), 90);
      on.small("rcc", 0, at(5.7, 20.9), ...across.map(spot => at(...spot)));
      on.small("rcc", 90, at(5.4, 5.5), ...along.map(spot => at(...spot)));
      chips(on);
    },
  };
}

export const FEATHER_LOOKS: Record<string, ModuleLook> = {
  "feather-rp2040": feather({
    usb: "c", name: ["Feather", "RP2040"], nameAt: [22.8, 10.6],
    buttons: [[11.8, 6.6, 90], [48.9, 15.24, 0]], sots: [[16.5, 11], [18.5, 15.5], [11.4, 9.8]],
    across: [[14, 9.65], [15.6, 16.9], [27.9, 9.5], [27.4, 12.9], [39.4, 7.7], [40.9, 7.7], [42.4, 7.7], [44, 7.8]],
    along: [[15.1, 13.9], [32.5, 5.9], [38.4, 5.9], [34, 17.5], [37.8, 17.4], [25.1, 17.4], [21.8, 17.2]],
    chips(on) {
      on.colorLed(...at(17.75, 6.8), 3.5);
      on.flatChip(...at(34.42, 11.43), 7, {pads: 14, mark: "RP2040"});
      on.crystal(...at(28.32, 16), 0, [2, 2.5]);
      on.chip(...at(42.42, 13.6), {size: [5.3, 5.3], height: 1.8, legs: 4, pitch: 1.27, mark: "8 MB"});
      on.jst("sh", ...at(50.6, 8.26), 180);
    },
  }),
  "feather-esp32-s3": feather({
    usb: "c", name: ["Feather", "ESP32-S3"], nameAt: [26, 14.8], farHoles: [1.84, 1.1], radio: [30.2, 7.75],
    buttons: [[10.8, 6.7, 90], [20.95, 6.7, 90]], sots: [[15.5, 10.4], [18.1, 16.3], [25.5, 7], [10.4, 9.6]],
    across: [[12.9, 9.4], [18.7, 11.9], [15.7, 15.9], [14.2, 6], [17.3, 6]],
    along: [[21.5, 16.4], [15.9, 13.1], [26.9, 10.4]],
    chips(on) {
      on.jst("sh-up", ...at(22.35, 11.6));
      on.colorLed(...at(29, 8.1), 1.8);
      on.radio(...at(40.5, WIDTH / 2), [15.4, 20.5], {key: "feather-s3", turn: 180, antenna: 4.9, can: [14, 14, 2.2], marks: ["ESP32-S3", "MINI-1", "Wi-Fi  BLE"], pads: 12});
    },
  }),
  "feather-esp32-v2": feather({
    usb: "c", name: ["Feather", "ESP32 V2"], nameAt: [25.2, 12.6], radio: [33.5, 6.7],
    buttons: [[11.75, 6.7, 90], [26.2, 6.7, 90]], sots: [[20.8, 16.2], [17.1, 14], [11.75, 9.8]],
    across: [[15.9, 9.4], [14.4, 9.4], [22.3, 13.6], [20.3, 13.6]], along: [[16.9, 11.7], [17, 17], [16.3, 5.9]],
    chips(on) {
      on.flatChip(...at(20.5, 8.76), 4, {pads: 6, mark: "CP2102N"});
      on.colorLed(...at(31.2, 6.9), 3.5);
      on.jst("sh-up", ...at(30.4, 14.9));
      on.radio(...at(42, WIDTH / 2), [13.2, 16.6], {key: "feather-pico-mini", turn: 180, antenna: 4.6, can: [12, 10.6, 2], marks: ["ESP32", "PICO-MINI"], pads: 9});
    },
  }),
  "feather-huzzah32": feather({
    usb: "micro", name: ["HUZZAH32"], nameAt: [20.4, 9.4], farHoles: [1.84, 1.1], radio: [25.2, 9],
    buttons: [[9.14, 6.7, 0]], sots: [[17.9, 14.9], [17.9, 11.6], [22.7, 12.3], [22.5, 6.6], [12.9, 10.4]],
    across: [[14.4, 12.9], [11.7, 6], [13.2, 6], [16.1, 16.8]], along: [[22.6, 14.6], [22.6, 15.9], [22.4, 17.2], [19, 17.2]],
    chips(on) {
      on.flatChip(...at(16.9, 6.9), 4, {pads: 6, mark: "CP2104"});
      on.radio(...at(38, WIDTH / 2), [18, 25.5], {key: "feather-wroom", turn: 180, antenna: 6, can: [16, 17.2, 2.6], marks: ["ESP32", "WROOM-32", "Wi-Fi  BT"], pads: 14});
    },
  }),
  "feather-m0-express": feather({
    usb: "micro", name: ["Feather M0", "Express"], nameAt: [29.1, 13.6], proto: [39.37, 46.99],
    buttons: [[9.4, 6.7, 90]], sots: [[18.2, 15.5], [13.8, 7.9]],
    across: [[8.1, 13.6], [16.4, 11.9], [13.9, 11.6], [17.8, 11.8], [16.4, 7.5], [17.7, 7.5], [15.6, 16.1]], along: [[22.1, 17], [22.5, 15.6], [34.4, 13]],
    chips(on) {
      on.crystal(...at(17.8, 5.9), 90, [3.2, 1.5]);
      on.flatChip(...at(24.1, 9.65), 7, {pads: 12, mark: "SAMD21"});
      on.chip(...at(33.9, 8.7), {size: [5.3, 5.3], height: 1.8, legs: 4, pitch: 1.27, mark: "2 MB"});
      on.colorLed(...at(33.8, 16), 3.5);
    },
  }),
  "feather-m4-express": feather({
    usb: "micro", name: ["Feather M4", "Express"], nameAt: [21.4, 15.5], proto: [39.37, 46.99],
    buttons: [[9.4, 6.7, 90]], sots: [[14.7, 10.9], [18.4, 15.6], [9.4, 9.8]],
    across: [[12, 9.8], [17.1, 10.9], [18.8, 11.3], [13.9, 6.5], [19.1, 7.9]], along: [[14.7, 13.9], [21.5, 6.4], [21.4, 8.1], [30, 5.8], [35, 17]],
    chips(on) {
      on.colorLed(...at(16.5, 6.9), 3.5);
      on.crystal(...at(23.3, 5.9), 90, [3, 1.4]);
      on.coil(...at(21.1, 10.7), 2, 1);
      on.flatChip(...at(30.2, 11.05), 9, {pads: 16, mark: "SAMD51"});
      on.flatChip(...at(36.6, 8.4), 3, {pads: 0, height: 0.6});
    },
  }),
  "feather-nrf52840": feather({
    usb: "micro", name: ["Feather", "nRF52840"], nameAt: [23.6, 16.2], radio: [34.6, 5.4], battery: 22.4,
    buttons: [[11.1, 6.7, 90], [29.9, 6.7, 90]], sots: [[15.1, 9.3], [19, 13.6], [9.8, 9.6]],
    across: [[12.3, 9.9], [20.8, 16.8], [6.8, 7.4], [32.3, 17]], along: [[19.1, 9.2], [19.1, 10.6], [15.2, 12.4], [31.2, 10.3], [31.4, 11.9], [36.5, 5.6], [40.7, 17.3]],
    chips(on) {
      on.colorLed(...at(19.4, 6.8), 3.5);
      on.header(...at(24.7, 11.43), 5, 2, {turn: 90, fine: true});
      on.crystal(...at(29.4, 15.9), 90, [3.2, 1.5]);
      on.led(...at(44, 17.3), BLUE, 90);
      on.radio(...at(42.55, WIDTH / 2), [10.5, 15.5], {key: "feather-mdbt50", turn: 180, antenna: 4, can: [9.4, 10.2, 1.6], marks: ["MDBT50Q", "nRF52840"], pads: 10});
    },
  }),
  "feather-32u4-basic": feather({
    usb: "micro", name: ["Feather", "32u4 Basic"], nameAt: [28.3, 11.3], proto: [31.75, 46.99],
    buttons: [[9.4, 6.7, 90]], sots: [[16.6, 14.8], [14, 7.9]],
    across: [[8.1, 13.6], [14.4, 11.6], [19.1, 15.3], [29, 17]], along: [[8.2, 9.6], [11.8, 10.2], [17.4, 17.2], [28.4, 15.6]],
    chips(on) {
      on.flatChip(...at(23.6, 10.6), 7, {pads: 11, mark: "32U4"});
      on.crystal(...at(28.1, 6.2), 0, [3.2, 1.3]);
    },
  }),
};
