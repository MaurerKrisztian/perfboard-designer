import {BufferGeometry, Float32BufferAttribute, Group, Vector3} from "three";
import {AdvancedComponentDefinition, getAdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {getIconFile} from "../../parts/component-definitions";
import {MODULE_BOARD_THICKNESS, uprightProfile} from "../../parts/part-geometry";
import {ink, SceneKit} from "../scene-kit";
import {arc, circle, drum, hexNut, lathe, loft, outline, pipe, prism, rectangle, roundCorners, sheet, strip} from "../shapes";
import {buildModuleBoard, ModuleLook} from "./custom-module";
import {CHARACTER_LCD, OLED} from "./display-module";
import {FEATHER_LOOKS} from "./feather";
import {bushing, knurledShaft} from "./hardware";
import {bodyBounds} from "./part-geometry";
import {Drill} from "./pcb";
import {BoardParts} from "./pcb-parts";
import {buildScrewTerminal} from "./screw-terminal";

// The catalog's breakout modules: a board on header pins (custom-module.ts) with what makes each one
// recognisable standing on it, placed as its 2D artwork has it. Everything is in mm from the middle of
// the board's outline, x along it and z across it (+z is the artwork's bottom edge). What stands on a
// module that can be stood upright is no higher than its definition's `uprightBody` says.

const DARK = "#1f2225";
const [RED, GREEN, BLUE, AMBER] = ["#ff5a4d", "#5fe08a", "#5aa2ff", "#ffc04a"];

const holes = (r: number, ...at: [x: number, z: number][]): Drill[] => at.map(([x, z]) => ({x, z, r, ring: 0.4}));
// Both sides of the middle.
const pair = (r: number, x: number, z: number) => holes(r, [-x, z], [x, z]);

// Extrude a socket's face along the board from z to z + length.
function upright(points: ReturnType<typeof outline>, length: number, z: number, options?: Parameters<typeof prism>[2]) {
  return prism(points, length, options).rotateX(-Math.PI / 2).translate(0, 0, z + length);
}

// An RJ45 socket with its transformers inside, 13.6 mm high, its opening `front` mm behind the middle: the
// steel shell, sprung fingers in its sides, and in its mouth the contacts and a light at each top corner.
function ethernetJack(on: BoardParts, front: number) {
  const {kit} = on;
  const [width, height, depth] = [16.1, 13.4, 25.2];
  const jack = on.at(0, front);
  const steel = kit.metal("nickel", 0.3), plastic = kit.paint(DARK, 0.5);
  const outside = rectangle(width, height, 0.4, {z: height / 2 + 0.1}), inside = rectangle(width - 0.7, height - 0.7, 0.2, {z: height / 2 + 0.1});
  jack.add(kit.solid(upright(outside, depth, 0, {chamfer: 0.08, holes: [inside]}), steel));
  jack.add(kit.solid(upright(rectangle(width - 0.4, height - 0.4, 0, {z: height / 2 + 0.1}), 0.3, depth - 0.4, {chamfer: 0}), steel));
  // The way in for a plug, with its latch's gap above.
  const mouth = outline([6, 2.2], [6, 9.4], [3.2, 9.4], [3.2, 10.9], [1.7, 10.9], [1.7, 12], [-1.7, 12], [-1.7, 10.9], [-3.2, 10.9], [-3.2, 9.4], [-6, 9.4], [-6, 2.2]);
  jack.add(kit.solid(upright(inside, 11.5, 0.25, {chamfer: 0, holes: [mouth]}), plastic));
  jack.add(kit.solid(upright(inside, 0.4, 11.6, {chamfer: 0}), kit.paint("#0d0f11", 0.7)));
  for (const side of [-1, 1]) {
    const color = side > 0 ? "#65d071" : "#f2b33d";
    jack.add(kit.box(3, 1.7, 0.4, kit.standard(`pcb-led:${color}`, {color, roughness: 0.25, emissive: color, emissiveIntensity: 0.35}), new Vector3(side * 5.6, 12, 0.2), 0.1));
    for (const y of [4.2, 9.4]) {
      jack.add(kit.solid(strip([
        [new Vector3(side * (width / 2 + 0.02), y, 8.2), 1.6], [new Vector3(side * (width / 2 + 0.45), y, 4.2), 1.6], [new Vector3(side * (width / 2 + 0.05), y, 2.4), 1.1],
      ], 0.15, new Vector3(0, 1, 0), 0.4), steel));
    }
    jack.add(kit.solid(strip([
      [new Vector3(side * 4.4, height + 0.12, 8), 2.4], [new Vector3(side * 4.4, height + 0.5, 4), 2.4], [new Vector3(side * 4.4, height + 0.14, 2.2), 1.7],
    ], 0.15, new Vector3(1, 0, 0), 0.4), steel));
  }
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 1.02;
    jack.add(kit.solid(strip([[new Vector3(x, 2.5, 1.4), 0.42], [new Vector3(x, 2.7, 3), 0.42], [new Vector3(x, 5.4, 9.8), 0.42]], 0.25, new Vector3(1, 0, 0), 0.4), kit.metal("gold")));
  }
  on.mark("HanRun", 0, front + 13, height + 0.1, 10, 2.6, {color: "#40464e"});
  on.mark("HR961160C", 0, front + 16, height + 0.1, 9, 1.6, {color: "#40464e"});
}

// A right-angle DB9 socket, its flange's face `front` mm behind the middle and its shell 6 mm out past that: the
// flange with its two jack posts, the sockets in the shell, and behind it the pins bent down to the board.
function serialSocket(on: BoardParts, front: number) {
  const {kit} = on;
  const jack = on.at(0, front);
  const steel = kit.metal("nickel", 0.3), plastic = kit.paint(DARK, 0.5);
  // Wider along the top, where pins 1 to 5 are.
  const shell = (by: number) => roundCorners(outline([-6.97 + by, 2.05 + by], [6.97 - by, 2.05 + by], [8.45 - by, 10.45 - by], [-8.45 + by, 10.45 - by]), 2.1 - by, 5);
  const rows = [[5, 7.67, 12], [4, 4.83, 8.8]] as const;
  const pins = rows.flatMap(([count, y, back]) => Array.from({length: count}, (_, i) => ({x: (i - (count - 1) / 2) * 2.77, y, back})));
  const sockets = pins.map(({x, y}) => circle(0.65, 12).map(p => p.set(p.x + x, p.y + y)));
  jack.add(kit.solid(upright(rectangle(30.8, 12.5, 1.6, {z: 6.25}), 0.5, 0, {chamfer: 0.08}), steel));
  jack.add(kit.solid(upright(shell(0), 6, -6, {chamfer: 0.12, holes: [shell(0.45)]}), steel));
  jack.add(kit.solid(upright(shell(0.45), 5.7, -5.7, {chamfer: 0, holes: sockets}), plastic));
  jack.add(kit.solid(upright(rectangle(17.2, 10.4, 0.4, {z: 6.25}), 6.3, 0.5, {chamfer: 0.15}), plastic));
  for (const side of [-1, 1]) {
    jack.add(kit.solid(hexNut(4.8, 4.6, 1.3, {double: false}).rotateX(-Math.PI / 2), steel, side * 12.5, 6.25, 0));
    // What holds it down: a bracket from the flange back along the board, soldered through it.
    jack.add(kit.box(5, 0.5, 9.4, steel, new Vector3(side * 12.5, 0.27, 5.1), 0.08));
    jack.add(kit.box(0.5, 6.5, 7, steel, new Vector3(side * 9.9, 3.3, 3.9), 0.08));
  }
  const contact = pipe(0.64, 0.47, 5.55, {segments: 12}).rotateX(-Math.PI / 2);
  for (const {x, y, back} of pins) {
    jack.add(kit.solid(contact, kit.metal("tin"), x, y, 0));
    jack.add(kit.solid(strip([
      [new Vector3(x, y, 6.6), 0.6], [new Vector3(x, y, back - 0.6), 0.6], [new Vector3(x, y - 0.6, back), 0.6], [new Vector3(x, 0, back), 0.6],
    ], 0.5, new Vector3(1, 0, 0), 0.5), kit.metal("tin")));
  }
}

// A surface-mount DIP switch of two ways one above the other, each slid along x, toward +x for on.
function modeSwitch(on: BoardParts, x: number, z: number) {
  const {kit} = on;
  const part = on.at(x, z);
  part.add(kit.solid(prism(rectangle(6.2, 4.9, 0.15), 2.5, {chamfer: 0.15}), kit.paint(DARK, 0.5)));
  for (const way of [-1, 1]) {
    part.add(kit.box(2.6, 0.03, 1, kit.paint("#08090a", 0.8), new Vector3(-0.7, 2.51, way * 0.64), 0));
    part.add(kit.box(1, 0.7, 0.9, kit.paint("#e8c52f", 0.45), new Vector3(-1.4, 2.6, way * 0.64), 0.08));
    for (const side of [-1, 1]) part.add(kit.box(1.5, 0.2, 0.6, kit.metal("tin"), new Vector3(side * 3.7, 0.12, way * 1.27), 0.05));
  }
  on.mark("ON", x + 2.1, z, 2.51, 1.9, 1.2, {turn: 90});
}

// Points round an arc, for print.
const bow = (x: number, z: number, radius: number, from: number, to: number) => arc(x, z, radius, from, to, 14).map(p => [p.x, p.y] as const);
// A rectangle with its corners cut by `corner`, closed.
function cutCorners(x: number, z: number, corner: number): [number, number][] {
  const [a, b] = [x - corner, z - corner];
  return [[-a, -z], [a, -z], [x, -b], [x, b], [a, z], [-a, z], [-x, b], [-x, -b], [-a, -z]];
}

// The radio's shield label on the SIM800L, with a stylised code in place of a device identifier.
const simLabel = (kit: SceneKit) => kit.printed("sim800l", 632, 556, (ctx, w, h) => {
  ctx.scale(w / 316, h / 278);
  const ribbon = ink("#c63849"), dark = ink("#40464e");
  ctx.fillStyle = ink("#f5f4ed");
  ctx.fillRect(0, 0, 316, 278);
  ctx.fillStyle = ribbon;
  ctx.fillRect(0, 0, 316, 12);
  ctx.fillRect(0, 0, 99, 73);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px Arial";
  ctx.fillText("SIM", 22, 53);
  ctx.fillStyle = dark;
  ctx.font = "bold 36px Arial";
  ctx.fillText("SIM800L", 128, 55);
  ctx.fillText("CE", 48, 173);
  for (const [x, y, width] of [[19, 96, 268], [19, 112, 147], [19, 218, 119], [19, 234, 90]]) ctx.fillRect(x, y, width, 7);
  ctx.lineWidth = 10;
  ctx.strokeStyle = dark;
  ctx.stroke(new Path2D("M184 132h32v32h-32Z M255 132h32v32h-32Z M184 204h32v32h-32Z M233 127v49h-50 M280 181h-26v23h-20v36h23v-17h26v17 M217 188h17"));
}, {roughness: 0.55});

// A PIR sensor's dome: rings of small lenses, each shaded as if it bulged on its own. They all share the
// same steps round it, so the rings meet without a gap.
function lensDome(radius: number, height: number): BufferGeometry {
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  const steps = 3, round = 64;
  [[0, 14, 1], [14, 34, 8], [34, 55, 16], [55, 75, 16], [75, 90, 16]].forEach(([from, to, cells], ring) => {
    for (let cell = 0; cell < cells; cell++) {
      const base = positions.length / 3;
      const across = round / cells;
      for (let i = 0; i <= steps; i++) for (let k = 0; k <= across; k++) {
        const polar = (from + (to - from) * i / steps) * Math.PI / 180, around = (cell + k / across + ring % 2 / 2) / cells * Math.PI * 2;
        const [sin, cos, dx, dz] = [Math.sin(polar), Math.cos(polar), Math.cos(around), Math.sin(around)];
        positions.push(radius * sin * dx, height * cos, radius * sin * dz);
        const [u, v] = [cells === 1 ? 0 : k / across * 2 - 1, i / steps * 2 - 1];
        const bulge = 0.34;
        new Vector3(sin * dx / radius, cos / height, sin * dz / radius).normalize()
          .addScaledVector(new Vector3(-dz, 0, dx), u * bulge).addScaledVector(new Vector3(cos * dx, -sin, cos * dz), v * bulge).normalize().toArray(normals, normals.length);
        if (i && k) {
          const [d, c] = [base + i * (across + 1) + k, base + i * (across + 1) + k - 1];
          const [b, a] = [d - across - 1, c - across - 1];
          indices.push(a, b, d, a, d, c);
        }
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

// The motor drivers: a chip with its slug, a trimmer to set the current, and the sense resistors.
const stepperDriver = (chipZ: number, trimmerZ: number, name: string): ModuleLook => ({
  print: print => print.text(name, 0, (chipZ + trimmerZ) / 2 + Math.sign(trimmerZ) * 0.4, 5.4, 1.2, {weight: "700"}),
  parts(on) {
    on.flatChip(0, chipZ, 5, {pads: 7, height: 0.9, mark: name});
    on.smallTrimmer(0, trimmerZ, 3.4, 1.7);
    const far = -trimmerZ * 1.13;
    on.small("crc", 90, [-1.8, far], [0, far], [1.8, far]);
    for (const x of [-1.4, 1.4]) on.resistor(x, chipZ - Math.sign(trimmerZ) * 3.6, 0, 2);
  },
});

// The Bluetooth module an HC-05 carries.
const hc05Radio = (own: BoardParts) => {
  own.antenna(0, -9.9, 9.6, 3.2, 7);
  own.flatChip(0, -2, 5.6, {pads: 9, height: 0.8, mark: "BC417"});
  own.flatChip(0, 5.4, 4.4, {pads: 6, height: 0.75, mark: "MX29"});
  own.crystal(-3.8, 9.6, 0, [2.6, 1.8]);
  own.small("ccrc", 90, [-4.2, -3], [4.2, -3], [4.2, -0.4], [2.6, 9.6]);
};

// A GY-NEO6MV2 with its header along the bottom, or (`way` -1) turned round, along the top.
const gpsLook = (way: 1 | -1): ModuleLook => {
  const turn = way > 0 ? 0 : 180;
  return {
    drills: holes(1.5, [-10.4, -15.4 * way], [10.4, -15.4 * way], [-10.4, 13 * way], [10.4, 13 * way]),
    print: print => print.text("GY-GPS6MV2", 0, 12.2 * way, 12, 1.7, {weight: "700"}),
    parts(on) {
      on.shield(0, -5.4 * way, 12.6, 12.2, 2.4, ["u-blox", "NEO-6M", "0-001"]);
      // The little cell that keeps its clock going.
      const cell = on.at(-4.4 * way, 5 * way);
      cell.add(on.kit.solid(drum(3.1, 1.9, {chamfer: 0.25}), on.kit.metal("nickel")));
      cell.add(on.kit.solid(drum(2.4, 0.05, {chamfer: 0}), on.kit.metal("steel"), 0, 1.9, 0));
      on.aerialSocket(5.9 * way, 4.4 * way);
      on.chip(1.2 * way, 5.2 * way, {size: [2.6, 3], height: 1.3, legs: 4, pitch: 0.7, reach: 0.6, legWidth: 0.3, turn: 90 + turn});
      on.sot(6 * way, 8.6 * way, 90 + turn, [3, 2]);
      on.led(-8.4 * way, 9.4 * way, RED, 90 + turn);
      on.small("rcr", turn, [-9 * way, 0], [-9 * way, 2 * way], [9 * way, 0]);
    },
  };
};

export const BREAKOUT_LOOKS: Record<string, ModuleLook> = {
  ...FEATHER_LOOKS,
  "oled-ssd1306-i2c": OLED,
  "oled-ssd1306-spi": OLED,
  "lcd-1602": CHARACTER_LCD,
  "mpu6050-gy521": {
    drills: pair(1.2, 8.4, -5.9),
    print(print) {
      print.text("GY-521", -4.6, 2.9, 8, 1.7, {weight: "700"});
      // Which way its axes point.
      print.line([-1.6, -6.4], [2.6, -6.4], [2, -7]);
      print.line([2.6, -6.4], [2, -5.8]);
      print.text("X", 3.6, -6.4, 1.2, 1.1);
      print.line([-1.6, -6.4], [-1.6, -4.4]);
      print.text("Y", -2.6, -4.8, 1.2, 1.1);
    },
    parts(on) {
      on.flatChip(0, -1.4, 4, {height: 0.87, mark: "MPU6050"});
      on.sot(5.4, 1.9, 90, [3, 2]);
      on.small("rrcc", 0, [-5.2, -3.4], [-5.2, -1.6], [5.2, -3.4], [5.2, -1.6]);
      on.led(-8.6, 1.2, GREEN, 90);
    },
  },
  "bme280-i2c": {
    drills: pair(1, 3.9, -6),
    print: print => print.text("BME280", 0, 2.9, 7.6, 1.5, {weight: "700"}),
    parts(on) {
      on.sensor(0, -3, [2.5, 2.5, 0.9]);
      on.sot(0, 0.8, 90);
      on.small("rrcc", 90, [-3.7, 0.4], [3.7, 0.4], [-2.6, -3], [2.6, -3]);
    },
  },
  "bmp280-6pin": {
    drills: pair(1, 5.8, -4.2),
    print: print => print.text("BMP280", 0, 1.1, 8, 1.6, {weight: "700"}),
    parts(on) {
      on.sensor(0, -3, [2.5, 2, 0.8]);
      on.small("crrc", 90, [-3.6, -1.4], [3.6, -1.4], [-5.4, -1.4], [5.4, -1.4]);
    },
  },
  "ads1115-module": {
    drills: pair(1.2, 12.2, -7.2),
    print: print => print.text("ADS1115", 0, 3.6, 12, 2, {weight: "700"}),
    parts(on) {
      on.chip(0, -3, {size: [3, 3.2], height: 0.98, legs: 5, pitch: 0.55, reach: 0.9, legWidth: 0.26, turn: 90, mark: "BOGI"});
      on.small("rrrr", 0, [-6.5, 0.4], [-4, 0.4], [4, 0.4], [6.5, 0.4]);
      on.small("cc", 90, [-4, -3], [4, -3]);
    },
  },
  "esp-01": {
    print: print => print.text("ESP-01", -4.1, 4.5, 4.6, 1.2, {weight: "700"}),
    parts(on) {
      on.antenna(-1.9, -8.9, 7.6, 4.8, 6, true);
      on.flatChip(0, -1.6, 4.8, {pads: 8, mark: "ESP8266"});
      on.crystal(-4.8, -1.9, 90, [2.8, 2]);
      on.chip(1.9, 3.6, {size: [2.6, 3.6], height: 1.3, legs: 4, pitch: 0.85, reach: 0.7, legWidth: 0.36, turn: 90});
      on.small("cr", 90, [4.2, -3], [4.2, -0.6]);
      on.led(6, -3.4, BLUE, 90);
      on.led(6, -0.6, RED, 90);
      on.small("cr", 0, [-5, 2.6], [-2.8, 2.6]);
    },
  },
  nrf24l01: {
    print: print => print.text("nRF24L01+", 0.4, 6.7, 9, 1.1, {weight: "700"}),
    parts(on) {
      on.antenna(10.9, 0, 4.8, 12.4, 6);
      on.flatChip(0.2, -2, 4, {pads: 5, mark: "NRF24"});
      on.canCrystal(-0.5, 3.6, 0, "16.000", [8.4, 3.2, 2.4]);
      on.small("ccr", 0, [5.6, -5], [5.6, -3.2], [5.6, -1.2]);
      on.small("rcc", 90, [-4.6, -5], [-4.6, -2.4], [-3, -5.4]);
      on.capacitor(5.6, 1, 0, 2);
    },
  },
  // Header at the top here, radio at the far end.
  "hc-05": {
    print: print => print.text("HC-05", 0, -9.2, 8, 2, {weight: "700"}),
    parts(on) {
      on.daughter(0, 5.9, [12.7, 24.4], {key: "hc-05", mask: "#23694a", turn: 180, pads: 11, clear: 5}, hc05Radio);
      on.sot(3.8, -12.7, 270, [3, 2]);
      on.button(-3.8, -12.6, 180, {size: [3.8, 2.8], height: 1.6});
      on.led(0, -12.6, RED, 270);
    },
  },
  "was-hc-05": {
    print: print => print.text("HC-05", 0, 9.2, 8, 2, {weight: "700"}),
    parts(on) {
      on.daughter(0, -5.9, [12.7, 24.4], {key: "hc-05", mask: "#23694a", pads: 11, clear: 5}, hc05Radio);
      on.sot(-3.8, 12.7, 90, [3, 2]);
      on.button(3.8, 12.6, 0, {size: [3.8, 2.8], height: 1.6});
      on.led(0, 12.6, RED, 90);
    },
  },
  "gps-neo6m": gpsLook(-1),
  "was-gps-neo6m": gpsLook(1),
  "sim800l-evb": {
    drills: holes(2, [-16.55, -10.55], [16.55, -10.55], [-16.55, 10.55]),
    print(print) {
      print.text("SIM800L EVB", -1.7, -6.7, 15, 2.2, {weight: "700"});
      print.text("NET", -2.2, -9.4, 2.6, 0.9);
      print.text("RING", 1.6, -9.4, 2.6, 0.9);
    },
    parts(on) {
      const {kit} = on;
      on.shield(-1.6, 4, 17.5, 15.6, 2.4);
      on.at(-1.6, 4, 0, 2.415).add(kit.solid(sheet(rectangle(15.8, 13.9)), simLabel(kit)));
      on.aerialSocket(-6.5, -10.8);
      on.led(-2.2, -11.4, AMBER);
      on.led(1.6, -11.4, GREEN);
      for (const x of [8, 11.8]) on.diode(x, -9.4, 90);
      on.chip(10.4, -0.6, {size: [2.6, 3], height: 1.2, legs: 4, pitch: 0.7, reach: 0.6, legWidth: 0.3});
      const bulk = on.at(-13.7, 1.6, 90);
      bulk.add(kit.solid(prism(rectangle(7.3, 4.3), 3.2, {chamfer: 0.2}), kit.paint("#d39a22", 0.5)), kit.box(1, 0.03, 3.7, kit.paint("#7b3d12", 0.5), new Vector3(-2.6, 3.21, 0), 0));
      for (const side of [-1, 1]) bulk.add(kit.box(0.4, 1.5, 2.6, kit.metal("tin"), new Vector3(side * 3.75, 0.75, 0), 0.05));
      on.small("rrcrrcc", 0, [-12.3, -6], [-12.3, -4.2], [9, -4.3], [12, -4.3], [8.8, 3.4], [11.8, 3.4], [11.8, 5.4]);
      on.capacitor(9.6, 8.6, 90, 3.2);
      // The SIM's holder is underneath, its slot toward the top edge.
      const under = on.below(MODULE_BOARD_THICKNESS);
      under.cardSocket(2.5, -5, [15.6, 16, 1.5], {contacts: 6});
    },
  },
  // Its header at the bottom here, the antenna's loop round the far end.
  "rc522-module": {
    drills: holes(1.6, [-17, 14], [17, 14], [-13, -23], [13, -23]),
    print(print) {
      for (let turn = 0; turn < 3; turn++) {
        const [x, top, bottom] = [18.7 - turn * 1.3, -28.7 + turn * 1.3, -0.4 - turn * 1.3];
        const loop = [[-1.6 - turn, bottom], [-x + 2, bottom], [-x, bottom - 2], [-x, top + 2], [-x + 2, top], [x - 2, top], [x, top + 2], [x, bottom - 2], [x - 2, bottom], [1.6 + turn, bottom]] as const;
        for (const width of [0.9, 0.6]) print.track(width, ...loop);
      }
      print.text("RFID-RC522", 0, -22.8, 18, 2.6, {weight: "700"});
      for (const [i, radius] of [2, 4, 6, 8, 10].entries()) for (const way of [0, 180]) print.band(0.55, ...bow(0, -11, radius, way - 32 - i * 2, way + 32 + i * 2));
      print.disc(0, -11, 0.5);
    },
    parts(on) {
      on.canCrystal(-16.9, 22.4, 90, "27.120", [10, 4, 3.4]);
      on.flatChip(0, 19.3, 5, {pads: 8, mark: "MFRC522"});
      on.small("cc", 90, [-12.6, 25.1], [-12.6, 19.8]);
      on.small("crrc", 0, [-7.6, 15.6], [-7.6, 18.1], [-7.6, 20.6], [-7.6, 23.1]);
      on.small("crcc", 0, [7.6, 15.6], [7.6, 18.1], [7.6, 20.6], [7.6, 23.1]);
      on.small("cccccc", 90, ...[-6.5, -3.9, -1.3, 1.3, 3.9, 6.5].map(x => [x, 5.4] as const));
      on.led(15, 24.6, RED);
      on.resistor(15, 22.2);
      for (const z of [19.6, 17.2]) on.resistor(15, z, 0, 1.8);
    },
  },
  // Placed from Elechouse's own photo of it, turned to lie as its drawing does. The loop is under the white band.
  "pn532-v3": {
    corner: 1.5,
    drills: [{x: -13.1, z: -12.8, r: 1.5, ring: 1.5}, {x: 14.5, z: 12.8, r: 1.5, ring: 1.5}, {x: 18.75, z: 0, r: 0.3, ring: 0.35},
      ...Array.from({length: 10}, (_, i) => ({x: -3.3 + i * 1.27, z: 10.6, r: 0.3, ring: 0.3}))],
    print(print) {
      print.band(2.6, ...cutCorners(18.75, 17.7, 2.2));
      print.text("PWR", -3.8, 3.9, 3, 1.1);
      // Which way the two switches go.
      [["HSU", "0", "0"], ["I2C", "1", "0"], ["SPI", "0", "1"]].forEach((row, i) => row.forEach((text, k) => {
        const [x, z, width] = [[-12.2, -10, -8.3][k], 12.9 + i * 1.15, k ? 1.7 : 2.7];
        print.frame(x, z, width, 1.15, 0, 0.1);
        print.text(text, x, z + 0.03, width - 0.3, 0.85);
      }));
    },
    parts(on) {
      on.flatChip(5.7, 0, 6, {pads: 10, turn: 180, mark: "PN532"});
      on.crystal(6, -6.4);
      modeSwitch(on, -10.2, 9);
      on.chip(-6.7, -0.2, {size: [1.3, 2.1], height: 0.95, legs: 3, pitch: 0.65, reach: 0.5, legWidth: 0.26, turn: 90});
      on.led(-3.8, 2.3, RED);
      on.small("rrr", 0, [-3.8, 0.8], [-6.5, -2.4], [-6.5, 2.2]);
      on.small("rrrrr", 90, [-4.9, -6.6], [-3.6, -6.6], [-2.3, -6.6], [-1, -6.6], [0.3, -6.6]);
      on.small("ccc", 90, [3.2, -6.6], [8.7, -6.6], [0.8, -2.6]);
      on.small("rrcc", 90, [2, 5.9], [5.9, 5.9], [7.2, 5.9], [10.2, 5.9]);
      on.capacitor(8.7, 6.1, 90, 1.8);
      on.small("rcccr", 90, [10.3, -4.9], [11.5, -4.9], [12.7, -4.9], [13.9, -4.9], [15.3, -4.9]);
      on.small("cc", 90, [10.5, 0], [11.7, 0]);
      on.small("cc", 0, [13.8, -0.7], [13.8, 0.7]);
      for (const side of [-1, 1]) {
        on.resistor(13.8, side * 2.4, 0, 1.8);
        on.small("cc", 90, [15.9, side * 2], [16.9, side * 1.6]);
      }
    },
  },
  "w5500-lite": {
    overhang: 3, socketWidth: 16.1, unnamed: true,
    print: print => print.text("W5500 Lite", 0, 12.4, 12, 1.6, {weight: "700"}),
    parts(on) {
      ethernetJack(on, -14);
      const under = on.below(MODULE_BOARD_THICKNESS);
      under.chip(0, 0, {size: [6.8, 6.8], height: 1.2, legs: 12, pitch: 0.48, four: true, reach: 0.8, legWidth: 0.24, turn: 45, mark: "W5500"});
      under.crystal(6.1, 3.3, 90);
      under.finish("w5500:under");
    },
  },
  // Its chip and its row of pins in the chip's own order, two sides of it.
  "max485-module": {
    covers: {left: 8, right: 16.7, top: -7, bottom: 7},
    print(print) {
      print.text("RS-485", -7.4, 5.6, 7, 1.3, {weight: "700"});
    },
    parts(on) {
      const {kit} = on;
      const terminal = getAdvancedComponentDefinition("screw-terminal-2");
      if (terminal) {
        const block = buildScrewTerminal(kit, terminal), middle = bodyBounds(terminal);
        block.position.set(-middle.centerX, 0, -middle.centerZ);
        on.at(12.4, 0, -90).add(block);
      }
      on.small("rrrr", 0, [-13.6, -3.8], [-13.6, -1.3], [-13.6, 1.3], [-13.6, 3.8]);
      on.chip(-7.2, -1.5, {size: [3.9, 4.9], legs: 4, pitch: 1.27, turn: 180, mark: "MAX485"});
      on.capacitor(-7.2, 3.3, 0, 2.6);
      on.small("crrr", 0, [1, -4.2], [1, -1.5], [1, 1.2], [1, 3.9]);
      on.resistor(5.4, -2.8, 90);
      on.led(5.4, 2.8, RED, 90);
    },
  },
  // Placed from photos of an HW-044 and its board's measurements.
  "max3232-module": {
    overhang: 6, socketWidth: 30.8,
    drills: holes(1.2, [-13.25, 15.5], [13.25, 15.5]),
    print: print => print.text("TTL-RS232", -7.5, 13.1, 6.8, 1.2, {weight: "700"}),
    parts(on) {
      serialSocket(on, -11.5);
      on.chip(-0.2, 8, {size: [3.9, 9.9], legs: 8, pitch: 1.27, turn: -90, mark: "MAX3232"});
      on.small("cccc", 0, [-10, 11.5], [-10, 9.6], [-10, 7.1], [-10, 5.2]);
      on.capacitor(8, 11.7);
      on.led(8, 8.6, RED);
      on.resistor(8, 5.7);
    },
  },
  "ds3231-module": {
    drills: pair(1.5, 9, -17),
    print: print => print.text("DS3231 RTC", 0, 13.2, 12, 1.7, {weight: "700"}),
    parts(on) {
      const {kit} = on;
      const holder = on.at(0, -8.2);
      const steel = kit.metal("steel", 0.3), nickel = kit.metal("nickel");
      holder.add(kit.solid(lathe([[0, 0.25], [7, 0.25], [7.7, 0.55], [7.8, 1], [7.8, 2.7], [7.55, 2.95], [6.6, 2.95], [6.45, 3.05], [0, 3.05]], {segments: 44}), nickel));
      // The spring over it and the tabs either side it's soldered down by.
      holder.add(kit.solid(strip([
        [new Vector3(-9.6, 0.12, 0), 4], [new Vector3(-8.2, 0.12, 0), 4], [new Vector3(-8.15, 3.15, 0), 5], [new Vector3(-4.8, 3.2, 0), 3.2],
      ], 0.2, new Vector3(0, 0, 1), 0.4), steel));
      holder.add(kit.solid(strip([
        [new Vector3(9.6, 0.12, 0), 4], [new Vector3(8.2, 0.12, 0), 4], [new Vector3(8.15, 3.15, 0), 5], [new Vector3(6.4, 3.2, 0), 4],
      ], 0.2, new Vector3(0, 0, 1), 0.4), steel));
      on.mark("CR2032", 1, -9.6, 3.07, 8, 1.9, {color: "#4a5057"});
      on.mark("3V  +", 1, -7, 3.07, 5, 1.7, {color: "#4a5057"});
      on.chip(-1.4, 4.7, {size: [4.8, 8.4], height: 2, legs: 8, pitch: 1.02, reach: 0.9, legWidth: 0.42, turn: 90, mark: "DS3231SN"});
      on.chip(7, 4.4, {size: [2.6, 3], height: 1.3, legs: 4, pitch: 0.7, reach: 0.6, legWidth: 0.3, turn: 90});
      on.small("rrcr", 90, [-7.4, 9.8], [-5.2, 9.8], [5.2, 9.8], [7.4, 9.8]);
      on.led(-8.6, 4.6, RED, 90);
    },
  },
  "microsd-module": {
    drills: holes(1.3, [-10.1, -19.1], [10.1, -19.1], [-10.1, 13.2], [10.1, 13.2]),
    print: print => print.text("MicroSD Card", 0, 13, 13, 1.8, {weight: "700"}),
    parts(on) {
      on.cardSocket(0, -12.2, [15, 15.6, 1.85], {mark: "microSD"});
      on.chip(-3.4, 3.6, {size: [3.7, 7], height: 1.45, legs: 7, pitch: 1, reach: 0.8, legWidth: 0.38, turn: 90, mark: "LVC125A"});
      on.regulator(6.2, 3.6, 0, {size: [2.6, 4.8, 1.5]});
      on.small("rrrc", 90, [-4, 8.9], [-1.4, 8.9], [1.2, 8.9], [4.4, 8.9]);
      on.capacitor(-9.4, 3.4, 90, 2);
    },
  },
  "microsd-mini": {
    overhang: 2, socketWidth: 13,
    drills: pair(1, 7.15, 4.8),
    print: print => print.frame(0, 6.6, 11.6, 0, 0, 0.12),
    parts(on) {
      on.cardSocket(0, -3.9, [13, 12.2, 1.78], {mark: "microSD"});
      on.small("rrrc", 0, [-4.2, 4.6], [-1.45, 4.6], [1.3, 4.6], [4.05, 4.6]);
    },
  },
  "lm2596-module": {
    drills: holes(1.5, [-17.2, 6.3], [17.2, -6.3]),
    print: print => print.text("LM2596", 8.6, 9.1, 8, 1.5, {weight: "700"}),
    parts(on) {
      on.capacitorCan(-15.4, 0, 7.6, 7.7, "100", 90);
      on.capacitorCan(15.4, 0, 7.6, 7.7, "220", 90);
      on.coil(-5.9, -3.6, 9, 5, "470");
      on.regulator(5.2, -3.2, 90, {mark: "LM2596S", size: [6.4, 8.6, 4], legs: 5});
      on.trimmer(-3, 6.4);
      on.diode(5.6, 6.4, 180);
      on.small("rcr", 90, [10, 6.6], [12, 6.6], [-9.4, 6.6]);
      on.led(9.8, -8.6, RED);
    },
  },
  "mp1584-module": {
    print: print => print.text("MP1584EN", -2, 6.6, 8, 1.3, {weight: "700"}),
    parts(on) {
      on.coil(4.3, -0.8, 6.6, 3, "8R2");
      on.chip(-3.6, -3.2, {size: [3.6, 4.4], height: 1.4, legs: 4, pitch: 1.15, reach: 0.9, turn: 90, mark: "1584"});
      on.smallTrimmer(-5.2, 3, 3.6, 1.8);
      on.small("rrc", 0, [-1.2, 2], [-1.2, 3.8], [4.2, 4]);
      on.capacitor(4.2, -6, 0, 2);
      on.small("cr", 90, [-7.8, -2.8], [0.2, -6.6]);
    },
  },
  "mt3608-module": {
    print: print => print.text("MT3608", 0.6, 6.4, 8, 1.4, {weight: "700"}),
    parts(on) {
      on.coil(-7, -0.6, 6.6, 3.2, "220");
      on.sot(0.4, -4, 90, [3, 3], [1.6, 2.9, 1.1]);
      on.diode(-0.4, -0.6);
      on.trimmer(6.6, 2.2);
      on.capacitor(-12.4, -0.6, 90, 3.2);
      on.capacitor(9.8, -5.6, 0, 3.2);
      on.small("rr", 0, [4.4, -4.6], [4.4, -6.2]);
    },
  },
  "was-mt3608-module": {
    print: print => print.text("MT3608", 0.6, 6.4, 8, 1.4, {weight: "700"}),
    parts(on) {
      on.coil(-7, -0.6, 6.6, 3.2, "220");
      on.sot(0.4, -4, 90, [3, 3], [1.6, 2.9, 1.1]);
      on.diode(0.6, 0.6);
      on.trimmer(8.4, 1.8);
      on.capacitor(-12.4, -0.6, 90, 3.2);
      on.capacitor(13.8, -3.6, 90, 3.2);
      on.small("rr", 0, [7, -4.6], [10, -4.6]);
    },
  },
  "mini360-module": {
    parts(on) {
      on.mouldedCoil(3.1, 1.6, 6.5, 2.4);
      on.chip(-2.8, 1.4, {size: [3.9, 4.9], legs: 4, pitch: 1.27, turn: 90, mark: "MP2307"});
      on.smallTrimmer(2.9, -3.75, 2.9, 1.4);
      for (const x of [-7.35, 7.35]) on.capacitor(x, 0, 90, 2.6);
      on.small("crcr", 90, [-5.6, -3.6], [-4.1, -3.6], [-2.6, -3.6], [-1.1, -3.6]);
      on.small("rc", 90, [-5.95, -0.6], [-5.95, 3.3]);
    },
  },
  "xl4015-module": {
    drills: holes(1.6, [-17.7, -8.9], [16.9, 8.9]),
    print: print => print.text("XL4015", 1.4, 9.4, 7.4, 1.5, {weight: "700"}),
    parts(on) {
      on.capacitorCan(-21.4, 0, 10, 10, "220", 90);
      on.capacitorCan(21.4, 0, 10, 10, "220", 90);
      on.regulator(-8, 2.4, -90, {mark: "XL4015E1", size: [8.6, 10, 4.4], legs: 5});
      on.trimmer(-2.6, -8.75);
      on.ringCoil(7.6, 0.4, 13.4);
      on.diode(8.4, 8.5, 0, [5.4, 3.4, 2.3]);
      on.small("cr", 0, [-11.2, -9.6], [-11.2, -7.6]);
      on.capacitor(-14.4, -3.4, 90);
      on.resistor(7.6, -9.3, 0, 2);
      on.led(12.6, -9.3, RED);
    },
  },
  "mp2315-module": {
    parts(on) {
      on.mouldedCoil(-1.9, 1, 6.3, 3.1, {mark: "4R7", turn: 90});
      for (const x of [-2.8, 2.6]) on.capacitor(x, 5.75, 0, 3.2);
      on.chip(-2.1, -4.45, {size: [1.6, 2.9], height: 0.9, legs: 4, pitch: 0.65, reach: 0.6, legWidth: 0.3, mark: "IAGCN"});
      on.smallTrimmer(3.3, -7.3, 2.9, 1.4);
      for (let i = 0; i < 6; i++) on.resistor(3.8, 3.7 - i * 1.55);
      on.small("r", 90, [-4.45, -4.2], [-4.3, -8.2], [-2.75, -8.2], [-1.2, -8.2]);
      on.small("c", 90, [0.1, -4.2], [0.35, -8.2]);
      on.resistor(1.65, -4.2, 90);
    },
  },
  "pololu-d24v22f5": {
    // The two for screws, and its second GND.
    drills: [...holes(1.09, [-6.6, -6.6], [6.6, 6.6]), ...holes(0.51, [-7.63, -3.06])],
    parts(on) {
      on.capacitorCan(-4.6, 1.6, 6.3, 5.9, "47", 90);
      on.capacitorCan(3.1, 1.7, 6.3, 5.9, "180", 90);
      on.coil(5.2, -5.7, 5.8, 4.5, "100");
      on.capacitor(-1.9, -7.6, 0, 3.2);
      on.capacitor(-2.7, -4.6, 90, 3.2);
      on.small("c", 90, [0.9, -7.2]);
      on.small("c", 0, [0.6, -4.8], [0.6, -3.4]);
    },
  },
  "ltc3780-module": {
    drills: [...pair(1.6, 37, -19.5), ...pair(1.6, 37, 19.5)],
    print: print => print.text("LTC3780", 22, 10, 11, 2, {weight: "700"}),
    parts(on) {
      for (const side of [-1, 1]) {
        on.heatSink(side * 18, -11);
        for (const z of [-11, 0.5]) on.capacitorCan(side * 33, z, 10, 11, "470");
        on.small("rccr", 90, [side * 8, 2], [side * 8, 5], [side * 8, 8], [side * 8, 11]);
        on.diode(side * 20, 4);
      }
      on.flatCoil(0, -11, 19);
      on.chip(-16, 10, {size: [5.3, 8.2], legs: 12, pitch: 0.65, turn: 90, mark: "LTC3780"});
      for (const x of [-11, 0, 11]) on.trimmer(x, 19);
      on.chip(0, 7, {size: [3.9, 4.9], legs: 4, pitch: 1.27});
      on.small("crcr", 0, [23, 15], [23, 18], [-26, 15], [-26, 18]);
    },
  },
  "sen0262-module": {
    corner: 3, drills: holes(1.6, [4.1, -7.5], [4.1, 7.5]),
    print: print => print.text("SEN0262", -6, 8, 10, 1.65),
    parts(on) {
      on.chip(1.2, 0, {size: [2, 3], legs: 3, pitch: 0.95, turn: 90});
      on.resistor(-4.4, 0, 90, 3.2);
      for (const side of [-1, 1]) {
        on.diode(-5, side * 5.6);
        on.small("rrc", 0, [-1.4, side * 1.2], [-1.4, side * 3.1], [1.4, side * 3.7]);
      }
    },
  },
  "ctvib01-module": {
    print: print => print.text("CTVIB01", 0, -6, 10, 1.7),
    parts(on) {
      for (const side of [-1, 1]) {
        on.trimmer(-15, side * 7.6);
        on.small("rccr", 90, [-6, side * 8], [-3, side * 8], [0, side * 8], [3, side * 8]);
      }
      on.chip(0, 0, {size: [3.9, 4.9], legs: 4, pitch: 1.27, turn: 90});
      on.small("rcrr", 90, [5, 0], [7, 0], [9, 0], [11, 0]);
      on.small("rccr", 0, [-8, -3], [-8, -1], [-8, 1], [-8, 3]);
      on.diode(9, 7);
    },
  },
  "xl6009-module": {
    drills: holes(1.6, [-15.1, -7.7], [16.3, 7.6]),
    print: print => print.text("XL6009", 5.4, 8.9, 8, 1.4, {weight: "700"}),
    parts(on) {
      on.capacitorCan(-17.9, 0, 8, 10, "100", 90);
      on.capacitorCan(17.9, 0, 8, 10, "220", 90);
      on.regulator(-6.7, -1.2, 90, {size: [8.6, 10, 4.4], legs: 5});
      on.mark("XL6009E1", -6.7, -1.2, 4.4, 8, 1.7);
      on.coil(6.8, 1.7, 11.8, 7, "470");
      on.trimmer(9.4, -7.2);
      on.diode(-7.4, 8.3);
      on.capacitor(-13, 7, 90, 2);
      on.small("rc", 90, [1.6, -8.3], [1.6, -5.9]);
      on.small("cr", 0, [16.2, -8.6], [16.2, -6.9]);
    },
  },
  "pololu-u3v16f5": {
    parts(on) {
      on.coil(1.5, -4.1, 4, 1.8);
      on.chip(-0.35, 0.45, {size: [1.3, 2.1], height: 0.6, legs: 4, pitch: 0.5, reach: 0.35, legWidth: 0.25});
      on.small("r", 90, [1.6, -0.75], [-2.9, -2.6]);
      on.resistor(-2.4, -5);
      on.small("c", 0, [-1, -1.6]);
      on.small("c", 90, [-2.3, 0.3]);
      for (const [x, z] of [[2.2, 1.05], [2.2, 2.45], [-2.2, 2.45]]) on.capacitor(x, z, 0, 2);
    },
  },
  "pololu-s7v8f5": {
    print: print => print.text("S7V8F5", 0, -7.3, 7, 1.1, {weight: "700"}),
    parts(on) {
      on.flatChip(-0.6, -1.7, 3, {pads: 5, height: 0.9, mark: "63060"});
      on.coil(0.4, 2.7, 4, 1.8);
      for (let i = 0; i < 7; i++) on.capacitor(-4.2, 4.2 - i * 1.4, 0, 2);
      on.small("rc", 90, [-2, -4.9], [-0.4, -4.9]);
      on.small("rcrr", 0, [4.2, -5.6], [4.2, -4.1], [4.2, -2.6], [4.2, -1.1]);
      for (const z of [1.6, 3.2]) on.capacitor(4.2, z, 0, 2);
    },
  },
  "tp4056-module": {
    print: print => print.text("TP4056", 1, 6.7, 7, 1.4, {weight: "700"}),
    parts(on) {
      on.usb("micro", -13, 0, -90);
      on.chip(-1.4, 0.4, {size: [3.9, 4.9], height: 1.5, legs: 4, pitch: 1.27, turn: 90, mark: "TP4056"});
      on.led(-2.2, -6, RED);
      on.led(1.2, -6, BLUE);
      on.sot(5.6, -3.2, 90, [3, 3], [1.6, 2.9, 1.1]);
      on.chip(5.8, 2.4, {size: [2.9, 3.2], height: 1.1, legs: 4, pitch: 0.65, reach: 0.8, legWidth: 0.28, turn: 90});
      on.small("rrrc", 90, [-6.6, -5.6], [-5.4, 5.4], [-3.6, 5.4], [3, 0.4]);
    },
  },
  a4988: stepperDriver(-2, 6, "A4988"),
  drv8825: stepperDriver(2, -6, "DRV8825"),
  "relay-module": {
    print(print) {
      print.text("1 Relay Module", 0, 19.6, 13, 1.7, {weight: "700"});
      ["NO", "COM", "NC"].forEach((name, i) => print.text(name, (i - 1) * 5.08, -14.9, 3.6, 1.1));
    },
    parts(on) {
      const {kit} = on;
      const terminal = getAdvancedComponentDefinition("screw-terminal-3");
      if (terminal) {
        const block = buildScrewTerminal(kit, terminal), middle = bodyBounds(terminal);
        block.position.set(-middle.centerX, 0, -middle.centerZ);
        on.at(0, -20.4, 180).add(block);
      }
      // The relay's case, moulded with a step round its foot.
      const relay = on.at(0, -4.2);
      const blue = kit.paint("#2159b8", 0.42);
      relay.add(kit.solid(loft(rectangle(15.2, 19, 0.5), [[0.1, 0.1], [0.3, 0], [1.2, 0], [1.3, 0.12], [14.8, 0.3], [15.25, 0.45], [15.5, 0.9]]), blue));
      relay.add(kit.solid(pipe(0.7, 0.4, 0.25, {segments: 16}), blue, 5.6, 15.45, -7.6));
      [["SONGLE", 2.3], ["SRD-05VDC-SL-C", 1.5], ["10A 250VAC", 1.4], ["10A 30VDC", 1.4]].forEach(([text, size], i) =>
        on.mark(`${text}`, 0, [-7.6, -5, -2.8, -0.9][i], 15.5, 12, Number(size), {color: "#e8eef8"}));
      on.chip(-6, 11.2, {size: [2.6, 3], height: 1.3, legs: 2, pitch: 1.6, reach: 0.7, legWidth: 0.5});
      on.diode(1.6, 9.4, 180, [3, 1.7, 1.3]);
      on.sot(1.6, 13, 90);
      on.led(7.6, 9, RED);
      on.led(7.6, 13, GREEN);
      on.small("rrr", 90, [-2.4, 16.4], [0, 16.4], [2.4, 16.4]);
    },
  },
  "dfplayer-mini": {
    unnamed: true,
    print: print => print.text("DFPlayer Mini", 0, 9.2, 9, 1.1, {weight: "700"}),
    parts(on) {
      on.cardSocket(0, -5, [12.4, 10.6, 1.8], {mark: "TF"});
      on.chip(0, 4, {size: [3.7, 8.4], height: 1.45, legs: 8, pitch: 1.02, reach: 0.8, legWidth: 0.38, turn: 90, mark: "YX5200"});
      on.led(-2.8, 7.6, BLUE);
      on.small("cr", 0, [0, 7.6], [2.8, 7.6]);
    },
  },
  "arduino-pro-mini": {
    drills: Array.from({length: 6}, (_, i) => ({x: (i - 2.5) * 2.54, z: -15.1, r: 0.5, ring: 0.42})),
    print: print => print.text("PRO MINI", 0, 6.6, 8.2, 1.5, {weight: "700"}),
    parts(on) {
      on.button(0, -10.8, 0, {size: [4.4, 3], height: 1.8, color: "#e9e7df"});
      on.chip(0, -0.8, {size: [6.2, 6.2], height: 1.1, legs: 8, pitch: 0.62, four: true, reach: 0.85, legWidth: 0.32, turn: 45, mark: "328P"});
      on.small("cc", 90, [-3.4, -6.4], [3.4, -6.4]);
      on.led(0, -7, GREEN);
      on.crystal(0, 10.4, 0, [3.2, 1.6]);
      on.sot(-2.4, 13.6, 90);
      on.led(2.4, 13.4, RED);
    },
  },
  "micro-usb-breakout": {
    drills: pair(1.3, 5.7, -0.1),
    print: print => print.text("Micro USB", 0, -1.4, 8, 1.5, {weight: "700"}),
    parts: on => on.usb("micro", 0, 7.6, 180),
  },
  "was-micro-usb-breakout": {
    drills: pair(1.3, 5.7, 0.1),
    print: print => print.text("Micro USB", 0, 1.4, 8, 1.5, {weight: "700"}),
    parts: on => on.usb("micro", 0, -7.6),
  },
  "usb-c-power-breakout": {
    parts(on) {
      on.usb("c", 0, -6.15);
      on.small("rr", 0, [0, 3.2], [0, 4.7]);
    },
  },
  "pir-hc-sr501": {
    drills: pair(1, 14, 0),
    parts(on) {
      const {kit} = on;
      const white = kit.paint("#eeeee7", 0.42);
      const lens = on.at(0, 0);
      lens.add(kit.solid(prism(rectangle(23.6, 23.6, 1), 2.2, {chamfer: 0.3}), white));
      lens.add(kit.solid(drum(11.6, 1, {chamfer: 0.25, base: 0, segments: 48}), white, 0, 2.2, 0));
      lens.add(kit.solid(lensDome(11.2, 11), kit.paint("#f4f4ee", 0.38), 0, 3.1, 0));
    },
  },
  "pam8403-module": {
    print: print => print.text("PAM8403", 0.6, -12.6, 8, 1.3, {weight: "700"}),
    parts(on) {
      const {kit} = on;
      on.chip(-0.8, -7.6, {size: [3.9, 8.2], height: 1.5, legs: 8, pitch: 0.98, legWidth: 0.4, turn: 90, mark: "PAM8403"});
      on.capacitorCan(-0.6, 0, 6, 5.4, "470", 90);
      on.capacitor(7, -10, 90, 2);
      on.small("rrccr", 90, [7, -6.4], [5.2, -2.6], [7, -2.6], [5.2, 0.6], [7, 0.6]);
      // The volume control, its shaft out over the board's edge.
      const pot = on.at(-1.6, 9);
      pot.add(kit.solid(loft(rectangle(11.6, 9.4, 0.5), [[0.4, 0.1], [0.5, 0], [8.6, 0.05], [9, 0.45]]), kit.paint("#17776a", 0.45)));
      pot.add(kit.box(1.2, 9.6, 9.9, kit.metal("nickel"), new Vector3(6.3, 4.9, 0), 0.1));
      for (const z of [-1, 1]) pot.add(kit.box(3, 0.4, 0.5, kit.metal("nickel"), new Vector3(5, 9.1, z * 3), 0));
      const shaft = new Group();
      shaft.add(bushing(kit, 3.4, 4.6));
      const knurl = knurledShaft(kit, 3, 9.8);
      knurl.position.y = 4.6;
      shaft.add(knurl);
      shaft.position.set(6.9, 4.7, 0);
      shaft.rotation.z = -Math.PI / 2;
      pot.add(shaft);
      on.mark("VOLUME", -2.4, 9, 9, 8, 1.7, {color: "#dcebe8"});
    },
  },
};

export function isBreakoutModule(id: string): boolean {
  return id in BREAKOUT_LOOKS;
}

export function buildBreakoutModule(kit: SceneKit, id: string, def: AdvancedComponentDefinition, wireLegs: boolean, upright = false): Group {
  // One from before its footprint was corrected has its old picture's name, and its old look where that differs.
  const picture = getIconFile(def).replace(/\.svg$/, "");
  const key = picture.startsWith("was-") ? picture : id;
  return buildModuleBoard(kit, def, BREAKOUT_LOOKS[key] ?? BREAKOUT_LOOKS[id], {key, wireLegs, upright: upright ? uprightProfile(def) : undefined});
}
