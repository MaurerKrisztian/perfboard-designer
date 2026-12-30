import {BufferGeometry, Float32BufferAttribute, Group, Material, Vector3} from "three";
import {fitFont, ink, PITCH, SceneKit} from "../scene-kit";
import {arc, block, circle, drum, lathe, loft, Outline, outline, pipe, prism, rectangle, roundCorners, shrink, strip} from "../shapes";
import {buildModuleRing} from "./discretes";
import {headerPin, headerPlastic, PinSpot} from "./header-pins";
import {buildPcb} from "./pcb";

// The small parts that stand on modules and dev boards, each at x, z mm from its board's middle and
// `turn` degrees clockwise as seen from above. They're at their real sizes, simplified to what can be
// told apart on a part a few mm across.

const EPOXY = "#1f2225";
const PRINT = "#b4bbc2";

/** What's printed on something standing on the board. */
interface Mark {
  text: string;
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  turn: number;
  color: string;
}

interface MarkOptions {
  turn?: number;
  color?: string;
}

/** A chip with legs: its body and how it's legged. */
export interface Legged {
  // Its body between the legs, along them, and how high it stands.
  size: readonly [width: number, length: number];
  height?: number;
  // Along each legged side; with `four`, on all four sides.
  legs: number;
  pitch: number;
  four?: boolean;
  // How far the legs reach out past the body, and how wide each is.
  reach?: number;
  legWidth?: number;
  turn?: number;
  mark?: string;
}

// The JST sockets, seen into their opening, and how far back they go from it.
const JST_SOCKETS = {
  ph: {width: 7.9, height: 5.4, depth: 7.6, pins: 2, pitch: 2, wall: 0.8},
  sh: {width: 6, height: 2.95, depth: 4.25, pins: 4, pitch: 1, wall: 0.5},
  "sh-up": {width: 6, height: 2.9, depth: 4.25, pins: 4, pitch: 1, wall: 0.5},
};

// A gull-wing leg out of a body's side at x = 0: down to the board and out along it, toward +x.
function gullWing(reach: number, height: number, width: number): BufferGeometry {
  const thick = Math.min(0.18, height * 0.2);
  return strip([
    [new Vector3(-0.15, height, 0), width], [new Vector3(reach * 0.3, height, 0), width],
    [new Vector3(reach * 0.5, thick / 2 + 0.02, 0), width], [new Vector3(reach, thick / 2 + 0.02, 0), width],
  ], thick, new Vector3(0, 0, 1), 0);
}

// What's drawn from the front, [x, height], carried back `depth` mm from z = 0, its front end toward -z.
const facingBack = (points: Outline, depth: number, options?: Parameters<typeof prism>[2]) =>
  prism(points, depth, options).rotateX(-Math.PI / 2).translate(0, 0, depth);

export class BoardParts {
  private readonly marks: Mark[] = [];

  // `group` is the board's own frame, its top face at y = 0.
  constructor(readonly kit: SceneKit, readonly group: Group) {}

  /** A part's own frame, standing on the board. */
  at(x: number, z: number, turn = 0, y = 0): Group {
    const part = new Group();
    part.position.set(x, y, z);
    part.rotation.y = -turn * Math.PI / 180;
    this.group.add(part);
    return part;
  }

  /** What stands on the underside, seen as if the board were turned over sideways: its x is mirrored. */
  below(thickness: number): BoardParts {
    const under = new Group();
    under.rotation.z = Math.PI;
    under.position.y = -thickness;
    this.group.add(under);
    return new BoardParts(this.kit, under);
  }

  /** Print on something's top, `y` over the board. */
  mark(text: string, x: number, z: number, y: number, width: number, height: number, {turn = 0, color = PRINT}: MarkOptions = {}) {
    this.marks.push({text, x, y, z, width, height, turn, color});
  }

  /** Everything mark()ed, as one see-through mesh with all its print in one picture. `key` names it. */
  finish(key: string) {
    if (!this.marks.length) return;
    const gap = 0.1;
    const width = Math.max(...this.marks.map(mark => mark.width));
    const tops: number[] = [];
    const height = this.marks.reduce((top, mark) => {
      tops.push(top);
      return top + mark.height + gap;
    }, 0);
    const ppm = Math.min(56, 2000 / Math.max(width, height));
    const material = this.kit.printed(`marks:${key}`, width * ppm, height * ppm, (ctx, w, h) => {
      ctx.scale(w / width, h / height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      this.marks.forEach((mark, i) => {
        ctx.fillStyle = ink(mark.color);
        fitFont(ctx, mark.text, mark.width * 0.96, mark.height * 0.9);
        ctx.fillText(mark.text, mark.width / 2, tops[i] + mark.height * 0.53);
      });
    }, {transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.7});
    const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
    this.marks.forEach((mark, i) => {
      const angle = mark.turn * Math.PI / 180, [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const [dx, dz] = [(u - 0.5) * mark.width, (v - 0.5) * mark.height];
        positions.push(mark.x + dx * cos - dz * sin, mark.y + 0.015, mark.z + dx * sin + dz * cos);
        uvs.push(u * mark.width / width, 1 - (tops[i] + v * mark.height) / height);
      }
      indices.push(...[0, 2, 1, 0, 3, 2].map(corner => i * 4 + corner));
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new Float32BufferAttribute(positions.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    this.group.add(this.kit.solid(geometry, material));
  }

  // --- Chip resistors, capacitors and other two-ended ones ---

  // A block between two tinned ends, lying along x.
  private twoEnded(x: number, z: number, turn: number, [length, width, height]: readonly [number, number, number], body: Material): Group {
    const part = this.at(x, z, turn);
    const end = length * 0.2;
    part.add(this.kit.box(length - 2 * end, height, width, body, new Vector3(0, height / 2, 0), 0));
    for (const side of [-1, 1]) part.add(this.kit.box(end, height + 0.05, width + 0.05, this.kit.metal("tin"), new Vector3(side * (length - end) / 2, height / 2 + 0.025, 0), 0.05));
    return part;
  }

  resistor(x: number, z: number, turn = 0, size = 1.6) {
    const part = this.twoEnded(x, z, turn, [size, size * 0.52, 0.42], this.kit.paint("#e4e2da", 0.6));
    part.add(this.kit.box(size * 0.6, 0.05, size * 0.47, this.kit.paint(EPOXY, 0.6), new Vector3(0, 0.445, 0), 0));
  }

  capacitor(x: number, z: number, turn = 0, size = 1.6) {
    this.twoEnded(x, z, turn, [size, size * 0.52, size * 0.45], this.kit.paint("#a97c4c", 0.5));
  }

  /** Rows of resistors and capacitors, r and c, at each [x, z] in turn. */
  small(kinds: string, turn: number, ...places: (readonly [number, number])[]) {
    places.forEach(([x, z], i) => kinds[i % kinds.length] === "r" ? this.resistor(x, z, turn) : this.capacitor(x, z, turn));
  }

  /** `lift`: how far above the board it's soldered, for one on what stands on it. */
  led(x: number, z: number, color: string, turn = 0, lift = 0) {
    const part = this.twoEnded(x, z, turn, [1.7, 0.85, 0.3], this.kit.paint("#e9e6da", 0.5));
    part.position.y += lift;
    part.add(this.kit.box(0.95, 0.4, 0.8, this.kit.standard(`pcb-led:${color}`, {color, roughness: 0.25, emissive: color, emissiveIntensity: 0.35}), new Vector3(0, 0.48, 0), 0.1));
  }

  /** A white full-colour LED `size` mm across, its chip showing through a round window. */
  colorLed(x: number, z: number, size = 5) {
    const {kit} = this;
    const part = this.at(x, z);
    part.scale.setScalar(size / 5);
    part.add(kit.solid(prism(rectangle(5, 5, 0.2), 1.5, {chamfer: 0.08, holes: [circle(1.95, 24)]}), kit.paint("#eceae2", 0.5)));
    part.add(kit.solid(drum(1.95, 1.15, {chamfer: 0, segments: 24}), kit.paint("#e8d9a0", 0.25)));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) part.add(kit.box(0.5, 0.3, 1, kit.metal("tin"), new Vector3(sx * 2.45, 0.15, sz * 1.6), 0));
  }

  /** A power diode, its band at the +x end. */
  diode(x: number, z: number, turn = 0, [length, width, height] = [4.3, 2.6, 2.1]) {
    const part = this.at(x, z, turn);
    part.add(this.kit.solid(prism(rectangle(length, width), height, {chamfer: 0.2}), this.kit.paint(EPOXY, 0.6)));
    part.add(this.kit.box(length * 0.12, 0.03, width - 0.45, this.kit.paint("#c9ccd0", 0.6), new Vector3(length * 0.32, height + 0.01, 0), 0));
    for (const side of [-1, 1]) part.add(this.kit.box(0.5, height * 0.45, width * 0.6, this.kit.metal("tin"), new Vector3(side * (length / 2 + 0.05), height * 0.225, 0), 0.05));
  }

  // --- Chips ---

  /** A chip on gull-wing legs, pin 1 at its back left corner. */
  chip(x: number, z: number, {size: [width, length], height = 1.45, legs, pitch, four = false, reach = 1, legWidth = 0.4, turn = 0, mark}: Legged) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    const middle = height * 0.5;
    part.add(kit.solid(loft(rectangle(width, length), [[0.08, 0.1], [middle, 0], [height - 0.08, 0.08], [height, 0.16]]), kit.paint(EPOXY, 0.6)));
    const leg = gullWing(reach, middle, legWidth);
    for (const side of four ? [0, 1, 2, 3] : [0, 2]) {
      const row = new Group();
      row.rotation.y = side * Math.PI / 2;
      for (let i = 0; i < legs; i++) row.add(kit.solid(leg, kit.metal("tin"), (side % 2 ? length : width) / 2, 0, (i - (legs - 1) / 2) * pitch));
      part.add(row);
    }
    this.pinOne(x, z, turn, width, length, height);
    if (mark) this.mark(mark, x, z, height, ...this.markSize(width, length), {turn: four ? turn : turn - 90});
  }

  /** A chip whose pads are under it, their ends just showing round its foot. */
  flatChip(x: number, z: number, size: number, {pads = 6, height = 0.85, turn = 0, mark}: {pads?: number; height?: number; turn?: number; mark?: string} = {}) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    part.add(kit.box(size, height, size, kit.paint(EPOXY, 0.6), new Vector3(0, height / 2 + 0.03, 0), 0.05));
    const step = size * 0.84 / pads;
    for (const side of [0, 1, 2, 3]) {
      const row = new Group();
      row.rotation.y = side * Math.PI / 2;
      for (let i = 0; i < pads; i++) row.add(kit.box(0.3, 0.12, step * 0.5, kit.metal("tin"), new Vector3(size / 2 - 0.05, 0.08, (i - (pads - 1) / 2) * step), 0));
      part.add(row);
    }
    this.pinOne(x, z, turn, size, size, height + 0.03);
    if (mark) this.mark(mark, x, z, height + 0.03, size * 0.8, size * 0.26, {turn});
  }

  // The spot by pin 1.
  private pinOne(x: number, z: number, turn: number, width: number, length: number, height: number) {
    const angle = turn * Math.PI / 180, inset = Math.min(0.75, width * 0.16);
    const [dx, dz] = [-width / 2 + inset, -length / 2 + inset];
    this.mark("●", x + dx * Math.cos(angle) - dz * Math.sin(angle), z + dx * Math.sin(angle) + dz * Math.cos(angle), height, inset, inset, {color: "#7d858d"});
  }

  private markSize = (width: number, length: number): [number, number] => [length * 0.78, Math.min(width * 0.32, 1.5)];

  /** SOT-23 and its bigger relations: a leg or three either side. */
  sot(x: number, z: number, turn = 0, legs: readonly [number, number] = [2, 1], [width, length, height] = [1.4, 2.9, 1.05]) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    part.add(kit.solid(prism(rectangle(width, length), height, {chamfer: 0.12}), kit.paint(EPOXY, 0.6)));
    const leg = gullWing(0.6, height * 0.5, 0.42);
    legs.forEach((count, side) => {
      const row = new Group();
      row.rotation.y = side ? 0 : Math.PI;
      for (let i = 0; i < count; i++) row.add(kit.solid(leg, kit.metal("tin"), width / 2, 0, count > 1 ? (i / (count - 1) - 0.5) * 1.9 : 0));
      part.add(row);
    });
  }

  /** A power chip: a wide tab on its -x side, its legs on the other. A voltage regulator's, unless it's
   *  given a size (between its tab and legs, along them, and high). */
  regulator(x: number, z: number, turn = 0, {mark, size: [width, length, height] = [3.5, 6.5, 1.65], legs = 3}: {mark?: string; size?: readonly [number, number, number]; legs?: number} = {}) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    const middle = height * 0.5, reach = 0.6 + height * 0.6, pitch = length * 0.71 / (legs - 1);
    part.add(kit.solid(loft(rectangle(width, length), [[0.05, 0.1], [middle, 0], [height - 0.15, 0.1], [height, 0.25]]), kit.paint(EPOXY, 0.6)));
    const [leg, tab] = [gullWing(reach, middle, Math.min(0.9, pitch * 0.42)), gullWing(reach, middle, length * 0.52)];
    for (let i = 0; i < legs; i++) part.add(kit.solid(leg, kit.metal("tin"), width / 2, 0, (i - (legs - 1) / 2) * pitch));
    const back = kit.solid(tab, kit.metal("tin"), -width / 2, 0, 0);
    back.rotation.y = Math.PI;
    part.add(back);
    if (mark) this.mark(mark, x, z, height, length * 0.8, Math.min(1.7, width * 0.34), {turn: turn + 90});
  }

  /** A sensor in a metal lid with a hole for the air. */
  sensor(x: number, z: number, [width, depth, height]: readonly [number, number, number], turn = 0) {
    const part = this.at(x, z, turn);
    part.add(this.kit.box(width, 0.25, depth, this.kit.paint("#2c5b46", 0.5), new Vector3(0, 0.125, 0), 0));
    part.add(this.kit.solid(prism(rectangle(width - 0.12, depth - 0.12, 0.2, {steps: 2}), height - 0.25, {chamfer: 0.08, base: 0, holes: [arc(width * 0.22, -depth * 0.2, 0.2, 0, 360, 12).slice(1)]}), this.kit.metal("nickel"), 0, 0.25, 0));
    part.add(this.kit.box(0.5, 0.05, 0.5, this.kit.paint("#0b0c0e", 0.8), new Vector3(width * 0.22, height - 0.3, -depth * 0.2), 0));
  }

  // --- Metal cans, crystals, coils ---

  /** A radio's screening can: a lid pressed over a frame soldered down. */
  shield(x: number, z: number, width: number, depth: number, height: number, marks: readonly string[] = [], color = "#4b5057") {
    const {kit} = this;
    const part = this.at(x, z);
    const metal = kit.metal("nickel", 0.34);
    part.add(kit.solid(prism(rectangle(width, depth, 0.4), height, {chamfer: 0.28, base: 0}), metal));
    part.add(kit.solid(prism(rectangle(width + 0.24, depth + 0.24, 0.45), height * 0.42, {chamfer: 0.08, base: 0}), metal));
    // Dimples that hold the lid on.
    const dimple = lathe([[0.32, 0], [0.24, 0.08], [0, 0.12]], {segments: 10});
    for (const side of [0, 1, 2, 3]) {
      const long = side % 2 ? width : depth, out = (side % 2 ? depth : width) / 2;
      const row = new Group();
      row.rotation.y = side * Math.PI / 2;
      for (const share of [-0.28, 0.28]) {
        const spot = kit.solid(dimple, metal, out, height * 0.68, long * share);
        spot.rotation.z = -Math.PI / 2;
        row.add(spot);
      }
      part.add(row);
    }
    const line = Math.min(1.7, depth * 0.62 / Math.max(1, marks.length));
    marks.forEach((text, i) => this.mark(text, x, z + (i - (marks.length - 1) / 2) * line * 1.15, height, width * 0.78, line * (i ? 0.72 : 1), {color}));
  }

  /** A quartz crystal in a flat metal lid. */
  crystal(x: number, z: number, turn = 0, [width, depth] = [3.2, 2.5]) {
    const part = this.at(x, z, turn);
    part.add(this.kit.box(width, 0.35, depth, this.kit.paint("#d8d2c4", 0.6), new Vector3(0, 0.175, 0), 0));
    part.add(this.kit.solid(prism(rectangle(width - 0.3, depth - 0.3, 0.25), 0.4, {chamfer: 0.1, base: 0}), this.kit.metal("nickel"), 0, 0.33, 0));
  }

  /** A quartz crystal in a drawn can, lying along x on its plastic foot. */
  canCrystal(x: number, z: number, turn = 0, mark?: string, [length, width, height] = [11, 4.4, 3.4]) {
    const part = this.at(x, z, turn);
    const round = (l: number, w: number) => rectangle(l, w, w / 2, {steps: 7});
    part.add(this.kit.solid(prism(rectangle(length + 0.4, width + 0.4, 0.6), 0.5, {chamfer: 0.08}), this.kit.paint(EPOXY, 0.6)));
    part.add(this.kit.solid(prism(round(length, width), 0.4, {chamfer: 0.1}), this.kit.metal("nickel"), 0, 0.45, 0));
    part.add(this.kit.solid(prism(round(length - 0.8, width - 0.8), height - 0.8, {chamfer: 0.35, base: 0}), this.kit.metal("nickel"), 0, 0.8, 0));
    if (mark) this.mark(mark, x, z, height, length * 0.62, width * 0.42, {turn, color: "#454a50"});
  }

  /** A shielded coil: a grey block with the end of its core showing on top. */
  coil(x: number, z: number, size: number, height: number, mark?: string) {
    const {kit} = this;
    const part = this.at(x, z);
    const core = size * 0.36;
    const ferrite = kit.paint("#3b3f45", 0.7);
    part.add(kit.solid(prism(rectangle(size, size, size * 0.14, {steps: 1}), height, {chamfer: 0.2, holes: [circle(size * 0.43, 28)]}), ferrite));
    part.add(kit.solid(drum(size * 0.43, height - 0.5, {chamfer: 0, segments: 28}), kit.metal("copper", 0.4)));
    part.add(kit.solid(drum(core, height, {chamfer: 0.15, base: 0, segments: 28}), ferrite));
    if (mark) this.mark(mark, x, z, height, core * 1.5, core * 0.8, {color: "#d6dade"});
  }

  /** A coil moulded into a grey block, its ends folded up two of its sides. */
  mouldedCoil(x: number, z: number, size: number, height: number, {mark, turn = 0}: {mark?: string; turn?: number} = {}) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    part.add(kit.solid(prism(rectangle(size, size, 0.35), height, {chamfer: 0.22}), kit.paint("#9b9ea1", 0.62)));
    for (const side of [-1, 1]) part.add(kit.box(size * 0.45, height * 0.35, 0.24, kit.metal("tin"), new Vector3(0, height * 0.175, side * (size / 2 + 0.06)), 0.05));
    if (mark) this.mark(mark, x, z, height, size * 0.62, size * 0.32, {turn, color: "#5d6165"});
  }

  flatCoil(x: number, z: number, diameter: number) {
    this.at(x, z).add(buildModuleRing(this.kit, diameter, false));
  }

  heatSink(x: number, z: number) {
    const part = this.at(x, z), black = this.kit.paint("#24262a", 0.4);
    part.add(this.kit.box(14, 2, 20, black, new Vector3(0, 1, 0), 0.2));
    for (let i = -3; i <= 3; i++) part.add(this.kit.box(1, 8, 20, black, new Vector3(i * 2, 6, 0), 0.1));
  }

  /** A coil wound on a ring standing on its rim, `diameter` mm across, soldered to a pad at each side. */
  ringCoil(x: number, z: number, diameter: number, turn = 0) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    part.add(buildModuleRing(kit, diameter, true));
    for (const side of [-1, 1]) part.add(kit.box(2.6, 0.35, 2, kit.metal("tin"), new Vector3(0, 0.17, side * diameter * 0.25), 0.1));
  }

  /** An aluminium can on its square foot, its minus side marked black. */
  capacitorCan(x: number, z: number, diameter: number, height: number, mark?: string, turn = 0) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    const r = diameter / 2, half = r + 0.25, cut = half * 0.45;
    const foot = outline([half, half], [-half + cut, half], [-half, half - cut], [-half, -half + cut], [-half + cut, -half], [half, -half]);
    part.add(kit.solid(prism(foot, 1.1, {chamfer: 0.12}), kit.paint(EPOXY, 0.6)));
    const aluminium = kit.metal("aluminium", 0.34);
    part.add(kit.solid(lathe([
      [r - 0.05, 0.9], [r, 1.2], [r, 1.7], [r - 0.22, 1.95], [r - 0.22, 2.1], [r, 2.35], [r, height - 0.45], [r - 0.13, height - 0.13], [r - 0.45, height], [0, height],
    ], {segments: 30, crease: 28}), aluminium));
    const black = arc(0, 0, r - 0.42, -52, 52, 12);
    part.add(kit.solid(prism(black, 0.03, {chamfer: 0}), kit.paint("#24272b", 0.6), 0, height, 0));
    const lean = turn * Math.PI / 180;
    if (mark) this.mark(mark, x - r * 0.28 * Math.cos(lean), z - r * 0.28 * Math.sin(lean), height, r * 1.1, r * 0.5, {color: "#33383d"});
  }

  // --- What you use ---

  /** A push button that small: a plated frame, the button through its top. */
  button(x: number, z: number, turn = 0, {size: [width, depth] = [6, 3.5], height = 2.4, color = "#1f2225"}: {size?: [number, number]; height?: number; color?: string} = {}) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    const frame = height * 0.62;
    part.add(kit.solid(prism(rectangle(width * 0.94, depth, 0.2), frame, {chamfer: 0.1}), kit.metal("nickel")));
    part.add(kit.solid(prism(rectangle(width * 0.42, depth * 0.44, depth * 0.2), height - frame + 0.1, {chamfer: 0.14, base: 0}), kit.paint(color, 0.5), 0, frame - 0.1, 0));
    for (const side of [-1, 1]) part.add(kit.box(0.8, 0.12, depth * 0.4, kit.metal("tin"), new Vector3(side * width * 0.5, 0.08, 0), 0));
  }

  /** A trimmer turned from above, standing on its pins. */
  trimmer(x: number, z: number, turn = 0, [width, depth, height] = [9.5, 4.9, 10]) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    const blue = kit.paint("#1f56b3", 0.42);
    part.add(kit.solid(prism(rectangle(width, depth, 0.25), height, {chamfer: 0.2}), blue));
    const screw = kit.metal("brass");
    const sx = -width / 2 + 1.7;
    part.add(kit.solid(pipe(1.45, 1.15, 0.35, {segments: 20}), blue, sx, height - 0.05, 0));
    for (const side of [0, Math.PI]) {
      const half = kit.solid(prism(arc(0, 0, 1.05, 8, 172, 10), 0.45, {chamfer: 0.08, base: 0}), screw, sx, height, 0);
      half.rotation.y = side + 0.6;
      part.add(half);
    }
    part.add(kit.solid(drum(1.05, 0.2, {chamfer: 0, segments: 20}), screw, sx, height, 0));
  }

  /** A trimmer turned by a cross slot in its middle, `size` mm across. */
  smallTrimmer(x: number, z: number, size: number, height: number, turn = 25) {
    const {kit} = this;
    const part = this.at(x, z);
    part.add(kit.solid(prism(rectangle(size, size, size * 0.12), height * 0.5, {chamfer: 0.08}), kit.paint("#e6e2d6", 0.5)));
    const rotor = this.at(x, z, turn, height * 0.5);
    const [w, r] = [size * 0.07, size * 0.27];
    const cross = outline([w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w], [-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w]);
    const nickel = kit.metal("nickel");
    rotor.add(kit.solid(drum(size * 0.42, height * 0.15, {chamfer: 0, segments: 24}), nickel));
    rotor.add(kit.solid(prism(circle(size * 0.42, 24), height * 0.35, {chamfer: 0.08, base: 0, holes: [cross]}), nickel, 0, height * 0.15, 0));
  }

  // --- Sockets and headers ---

  // A folded shell round its opening, which looks toward -z from z = 0, closed at the back; `lip` flares its rim.
  private shell(part: Group, points: Outline, depth: number, wall: number, lip = 0) {
    const {kit} = this;
    const metal = kit.metal("nickel", 0.26);
    const inside = shrink(points, wall);
    part.add(kit.solid(facingBack(points, depth, {chamfer: 0.05, holes: [inside]}), metal));
    part.add(kit.solid(facingBack(shrink(points, wall * 0.5), 0.2, {chamfer: 0}).translate(0, 0, depth - 0.3), metal));
    if (lip) part.add(kit.solid(facingBack(shrink(points, -lip), 0.3, {chamfer: 0.06, holes: [inside]}), metal));
    part.add(kit.solid(facingBack(shrink(points, wall * 0.9), depth * 0.45, {chamfer: 0}).translate(0, 0, depth * 0.52), kit.paint(EPOXY, 0.6)));
  }

  /** The tongue in a socket, with its contacts. */
  private tongue(part: Group, [width, height, depth]: readonly [number, number, number], y: number, from: number, contacts: number, both = false) {
    const {kit} = this;
    part.add(kit.box(width, height, depth, kit.paint(EPOXY, 0.6), new Vector3(0, y, from + depth / 2), 0.05));
    const step = width * 0.86 / contacts;
    for (let i = 0; i < contacts; i++) for (const side of both ? [-1, 1] : [-1]) {
      part.add(kit.box(step * 0.55, 0.05, depth * 0.8, kit.metal("gold"), new Vector3((i - (contacts - 1) / 2) * step, y + side * height / 2, from + depth * 0.5), 0));
    }
  }

  /** A USB socket, its opening at x, z looking toward -z; it reaches back over the board from there. */
  usb(kind: "micro" | "mini" | "c", x: number, z: number, turn = 0) {
    const part = this.at(x, z, turn);
    // The windows its springs are cut from, in the top.
    const [top, from, long] = {micro: [2.6, 1, 1.9], mini: [3.85, 1.6, 3.4], c: [3.23, 1.6, 2.2]}[kind];
    for (const side of [-1, 1]) {
      part.add(this.kit.box(1.2, 0.03, long, this.kit.paint("#2b2e32", 0.6), new Vector3(side * 1.75, top + 0.01, from + long / 2), 0));
      part.add(this.kit.box(0.75, 0.08, long - 0.35, this.kit.metal("nickel", 0.26), new Vector3(side * 1.75, top + 0.02, from + long / 2 + 0.17), 0));
    }
    if (kind === "micro") {
      const face = roundCorners(outline([3.7, 2.6], [-3.7, 2.6], [-3.7, 1.35], [-2.85, 0.05], [2.85, 0.05], [3.7, 1.35]), 0.35, 3);
      this.shell(part, face, 5, 0.25, 0.14);
      this.tongue(part, [4.2, 0.6, 2.4], 1.75, 0.5, 5);
    } else if (kind === "mini") {
      const face = roundCorners(outline([3.8, 3.85], [-3.8, 3.85], [-3.8, 1.9], [-3.1, 1.2], [-3.1, 0.05], [3.1, 0.05], [3.1, 1.2], [3.8, 1.9]), 0.35, 3);
      this.shell(part, face, 9, 0.3);
      this.tongue(part, [4.4, 1, 4.4], 2.35, 0.6, 5);
    } else {
      const face = rectangle(8.94, 3.2, 1.6, {z: 1.63, steps: 7});
      this.shell(part, face, 7.3, 0.28);
      this.tongue(part, [6.6, 0.7, 3.4], 1.63, 0.5, 8, true);
    }
  }

  /** A memory card's socket, its slot looking toward -z: a stamped cover over a plastic frame, with a bay
   *  in its front edge to push the card by and windows its springs show in. */
  cardSocket(x: number, z: number, [width, depth, height]: readonly [number, number, number], {turn = 0, contacts = 8, mark}: {turn?: number; contacts?: number; mark?: string} = {}) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    const metal = kit.metal("nickel", 0.3), plastic = kit.paint(EPOXY, 0.6);
    const [w, d] = [width / 2, depth / 2], bay = Math.min(3.2, w * 0.5);
    const slot = rectangle(width - 2.2, height * 0.5, 0, {z: height * 0.55});
    part.add(kit.solid(facingBack(rectangle(width - 0.5, height - 0.25, 0, {z: (height - 0.25) / 2}), depth - 0.4, {chamfer: 0, holes: [slot]}), plastic, 0, 0, -d + 0.2));
    part.add(kit.box(width - 2.3, height * 0.5, 0.4, plastic, new Vector3(0, height * 0.55, d - 0.6), 0));
    part.add(kit.box(width - 2.3, 0.1, depth * 0.62, kit.paint("#33373c", 0.6), new Vector3(0, height * 0.32, d * 0.3), 0));
    const cover = [...outline([w, d], [-w, d], [-w, -d]), ...arc(0, -d, bay, 180, 0, 12), ...outline([w, -d])];
    const windows = [-1, 1].map(side => rectangle(width * 0.16, depth * 0.2, 0, {x: side * width * 0.3, z: depth * 0.08}));
    part.add(kit.solid(prism(cover, 0.22, {chamfer: 0.04, holes: windows}), metal, 0, height - 0.22, 0));
    for (const side of [-1, 1]) {
      part.add(kit.box(0.2, height - 0.1, depth * 0.94, metal, new Vector3(side * (w - 0.1), (height - 0.1) / 2, 0), 0));
      part.add(kit.box(width * 0.09, 0.12, depth * 0.17, metal, new Vector3(side * width * 0.3, height - 0.2, depth * 0.08), 0));
      for (const end of [-1, 1]) part.add(kit.box(1, 0.14, 1.3, kit.metal("tin"), new Vector3(side * (w + 0.3), 0.08, end * d * 0.72), 0));
    }
    for (let i = 0; i < contacts; i++) {
      part.add(kit.box(0.5, 0.16, 1.1, kit.metal("tin"), new Vector3((i - (contacts - 1) / 2) * width * 0.092, 0.09, d + 0.35), 0));
    }
    if (mark) {
      const lean = turn * Math.PI / 180, back = d * 0.62;
      this.mark(mark, x - Math.sin(lean) * back, z + Math.cos(lean) * back, height, width * 0.62, Math.min(2.2, depth * 0.17), {turn, color: "#50565d"});
    }
  }

  /** An aerial's coaxial socket, 2.6 mm across. */
  aerialSocket(x: number, z: number) {
    const {kit} = this;
    const part = this.at(x, z);
    part.add(kit.box(2.6, 0.35, 2.6, kit.paint("#e6e0d0", 0.5), new Vector3(0, 0.175, 0), 0));
    for (const side of [-1, 1]) part.add(kit.box(0.6, 0.2, 2.4, kit.metal("gold"), new Vector3(side * 1.35, 0.1, 0), 0));
    part.add(kit.solid(pipe(1, 0.78, 0.9, {segments: 20}), kit.metal("gold"), 0, 0.33, 0));
    part.add(kit.solid(drum(0.22, 0.7, {segments: 10}), kit.metal("gold"), 0, 0.33, 0));
  }

  /** A JST socket, its opening at x, z looking toward -z: "ph", a battery's, or "sh", the little four-pin one
   *  I2C boards are chained by. "sh-up" is that one standing on its back, round x, z, open at the top. */
  jst(kind: "ph" | "sh" | "sh-up", x: number, z: number, turn = 0) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    const {width, height, depth, pins, pitch, wall} = JST_SOCKETS[kind];
    const plastic = kit.paint(EPOXY, 0.5), tin = kit.metal("tin");
    const up = kind === "sh-up";
    // Drawn from its opening, which looks up on one that stands.
    const face = (points: Outline, length: number, back: number, options?: Parameters<typeof prism>[2]) => up
      ? prism(points, length, options).translate(0, depth - back - length, 0)
      : facingBack(points, length, options).translate(0, 0, back);
    const middle = up ? 0 : height / 2 + 0.05;
    const outside = rectangle(width, height, 0.15, {z: middle}), inside = rectangle(width - 2 * wall, height - 2 * wall, 0, {z: middle});
    const floor = depth * 0.72;
    part.add(kit.solid(face(outside, floor, 0, {chamfer: 0.06, holes: [inside]}), plastic));
    part.add(kit.solid(face(outside, depth - floor, floor, {chamfer: 0}), plastic));
    for (let i = 0; i < pins; i++) {
      const at = (i - (pins - 1) / 2) * pitch, size = pitch * 0.25;
      part.add(kit.solid(face(rectangle(size, size, 0, {x: at, z: middle}), floor * 0.75, floor * 0.25, {chamfer: 0}), tin));
      part.add(kit.box(size * 1.2, 0.2, 1, tin, new Vector3(at, 0.1, up ? height / 2 + 0.4 : depth + 0.4), 0));
    }
    // The tabs that hold it down.
    for (const side of [-1, 1]) part.add(kit.box(0.9, 0.25, up ? 1.2 : 2, tin, new Vector3(side * (width / 2 + 0.2), 0.125, up ? -height * 0.3 : depth * 0.3), 0));
  }

  /** A pin header standing up on the board, its middle at x, z: at half its size, with `fine`, a 1.27 mm one. */
  header(x: number, z: number, cols: number, rows: number, {turn = 0, above = 6, color, fine}: {turn?: number; above?: number; color?: string; fine?: boolean} = {}) {
    const {kit} = this;
    const part = this.at(x, z, turn);
    if (fine) part.scale.setScalar(0.5);
    const spots: PinSpot[] = Array.from({length: cols * rows}, (_, i) => ({x: (i % cols - (cols - 1) / 2) * PITCH, z: (Math.floor(i / cols) - (rows - 1) / 2) * PITCH}));
    part.add(headerPlastic(kit, spots, {plastic: color ? kit.paint(color, 0.5) : undefined}));
    for (const spot of spots) part.add(headerPin(kit, spot, 2.5 + above, -2.4, kit.metal("gold")));
  }

  /** A jumper pulled over two pins of a header, along z. */
  jumper(x: number, z: number, color: string, turn = 0) {
    const part = this.at(x, z, turn, 2.6);
    part.add(this.kit.solid(prism(rectangle(2.4, 5, 0.3, {steps: 1}), 5.6, {chamfer: 0.25}), this.kit.paint(color, 0.45)));
    part.add(this.kit.box(1.5, 0.1, 3.8, this.kit.paint(EPOXY, 0.7), new Vector3(0, 5.58, 0), 0));
  }

  // --- Radios ---

  /** A track folded back and forth into an antenna, its long runs along z, or along x. */
  antenna(x: number, z: number, width: number, depth: number, runs: number, alongX = false, y = 0) {
    const [span, length] = alongX ? [depth, width] : [width, depth];
    const track = Math.min(0.55, span / runs * 0.5);
    const gold = this.kit.metal("gold", 0.36);
    const add = (across: number, along: number, w: number, l: number) => {
      const [dx, dz, sx, sz] = alongX ? [along, across, l, w] : [across, along, w, l];
      this.group.add(this.kit.solid(block(sx, 0.05, sz, 0), gold, x + dx, y + 0.025, z + dz));
    };
    for (let i = 0; i < runs; i++) {
      const across = -span / 2 + i * span / (runs - 1);
      add(across, 0, track, length);
      if (i < runs - 1) add(across + span / (runs - 1) / 2, (i % 2 ? -1 : 1) * (length - track) / 2, span / (runs - 1) + track, track);
    }
  }

  /** A smaller board soldered flat on this one by the pads along its edges: `build` puts on what's on it,
   *  placed from its own middle. */
  daughter(x: number, z: number, [width, depth]: readonly [number, number], {
    key, mask = "#15171a", turn = 0, pads = 0, clear = 0,
  }: {key: string; mask?: string; turn?: number; pads?: number; clear?: number}, build: (own: BoardParts) => void) {
    const {kit} = this;
    const thickness = 0.8;
    const board = this.at(x, z, turn, thickness);
    board.add(buildPcb(kit, {key: `on:${key}`, mask, outline: rectangle(width, depth, 0.3, {steps: 2}), thickness}));
    // Half holes down both long edges, but for the antenna's end.
    const rows = depth - clear - 1.6;
    for (let i = 0; i < pads; i++) for (const side of [-1, 1]) {
      board.add(kit.box(1, thickness + 0.06, rows / pads * 0.55, kit.metal("gold", 0.36), new Vector3(side * (width / 2 - 0.45), -thickness / 2, -depth / 2 + clear + 0.8 + rows * (i + 0.5) / pads), 0));
    }
    const own = new BoardParts(kit, board);
    build(own);
    own.finish(`on:${key}`);
  }

  /** A radio module: its antenna at its back end, and the rest under a screened can. */
  radio(x: number, z: number, size: readonly [number, number], {antenna = 5.5, can: [canWidth, canDepth, canHeight = 2.2], marks = [], ...board}: {
    key: string; mask?: string; antenna?: number; can: readonly [width: number, depth: number, height?: number]; marks?: readonly string[]; pads?: number; turn?: number;
  }) {
    const [width, depth] = size;
    this.daughter(x, z, size, {...board, clear: antenna}, own => {
      own.shield(0, antenna / 2 + (depth - antenna - canDepth) * 0.12, canWidth, canDepth, canHeight, marks);
      own.antenna(0, -depth / 2 + antenna * 0.5, width * 0.8, antenna * 0.62, Math.round(width / 1.7));
    });
  }
}
