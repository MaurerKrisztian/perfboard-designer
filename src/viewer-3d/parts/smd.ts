import {Group, Mesh, MeshPhysicalMaterial, Vector3} from "three";
import {parseComponentValue} from "../../parts/component-value";
import {getSmdResistorCode} from "../../parts/component-value-codes";
import {ComponentDefinition, ledPaint} from "../../parts/component-definitions";
import {SMD_PACKAGES} from "../../parts/smd-packages";
import {BOARD_BOTTOM_Y, ink, SceneKit, textPlane} from "../scene-kit";
import {block, loft, prism, rectangle, strip} from "../shapes";

// Surface-mount parts (src/parts/smd-packages.ts), flat on the copper side. Each is built as it would
// stand on the top face (its base on y = 0, its printing on top), then turned over about the line
// between its pads to hang under the board: its printing faces whoever looks at the copper side.

// How far a chip's base is below the board's bottom face: the pads' copper and the solder under its ends.
const SMD_STANDOFF = 0.06;
const RGB = ["#ef4444", "#22c55e", "#3b82f6"];

interface Chip {
  kit: SceneKit;
  chip: Group;
  cx: number;
  length: number;
  width: number;
  terminal: number;
}

/** The tinned caps over a chip's ends, wrapped round them a touch proud of its body. */
function endCaps({kit, chip, cx, length, width, terminal}: Chip, height: number, round = 0.1) {
  for (const side of [-1, 1]) {
    chip.add(kit.box(terminal, height + 0.04, width + 0.04, kit.leadMaterial, new Vector3(cx + side * (length - terminal) / 2, (height + 0.04) / 2, 0), round));
  }
}

function resistor(part: Chip, value: string | undefined) {
  const {kit, chip, cx, length, width, terminal} = part;
  const height = 0.55, body = length - 2 * terminal;
  // Alumina, under the dark glass over its film.
  chip.add(kit.box(length - 0.1, height, width - 0.02, kit.paint("#e6e6e0", 0.55), new Vector3(cx, height / 2, 0), 0.04));
  chip.add(kit.box(body + 0.12, 0.08, width - 0.12, kit.paint("#1d2126", 0.3), new Vector3(cx, height + 0.02, 0), 0.03));
  endCaps(part, height, 0.08);
  const ohms = value ? parseComponentValue(value, "Ω") : undefined;
  const code = ohms !== undefined ? getSmdResistorCode(ohms) : undefined;
  if (code) {
    const label = textPlane(code, body * 0.9, width * 0.75, "#eef2f6");
    label.rotation.x = -Math.PI / 2;
    label.position.set(cx, height + 0.065, 0);
    chip.add(label);
  }
}

function capacitor(part: Chip) {
  const {kit, chip, cx, length, width} = part;
  const height = 1.0;
  chip.add(kit.box(length - 0.1, height, width, kit.paint("#b98a55", 0.45), new Vector3(cx, height / 2, 0), 0.14));
  endCaps(part, height, 0.12);
}

function led(part: Chip, cathode: number, color: string | undefined) {
  const {kit, chip, cx, length, width, terminal} = part;
  const base = 0.4, height = 0.75, body = length - 2 * terminal;
  // A white carrier with plated ends, the lens cast across its middle.
  chip.add(kit.box(length - 0.04, base, width, kit.paint("#eceee8", 0.5), new Vector3(cx, base / 2, 0), 0.04));
  for (const side of [-1, 1]) {
    chip.add(kit.box(terminal, base + 0.05, width * 0.86, kit.leadMaterial, new Vector3(cx + side * (length - terminal) / 2, (base + 0.05) / 2, 0), 0.05));
  }
  const stripes = color === "rgb" ? RGB : [color ? ledPaint(color) ?? color : undefined];
  const across = (body - 0.1) / stripes.length;
  stripes.forEach((tint, i) => {
    const material = new MeshPhysicalMaterial({
      color: tint ? ink(tint) : "#e9eef2", emissive: tint ? ink(tint) : "#000000", emissiveIntensity: 0.25, roughness: 0.15, clearcoat: 1, transparent: true, opacity: tint ? 0.9 : 0.55,
    });
    const mesh = new Mesh(block(across, height - base, width - 0.1, 0.09), material);
    mesh.position.set(cx + (i - (stripes.length - 1) / 2) * across, (base + height) / 2, 0);
    chip.add(mesh);
  });
  // Its cathode's end is marked green, on the carrier beside the lens.
  chip.add(kit.box(0.16, 0.04, width * 0.8, kit.paint("#16a34a"), new Vector3(cx + cathode * (body / 2 - 0.03), base + 0.03, 0)));
}

function diode(part: Chip, cathode: number, height: number, leadWidth: number) {
  const {kit, chip, cx, length, width, terminal} = part;
  const body = length - 2 * terminal, middle = 0.1 + (height - 0.1) * 0.45;
  // Moulded in two halves, each with its draft; its leads leave where they meet and bend down to the pads.
  const plastic = loft(rectangle(body, width, 0.08), [[0, 0.12], [middle - 0.12, 0], [middle - 0.05, 0], [height - 0.18, 0.09], [height - 0.1, 0.16]]);
  chip.add(kit.solid(plastic, kit.paint("#24272b", 0.55), cx, 0.1, 0));
  for (const side of [-1, 1]) {
    const x = (d: number) => cx + side * d;
    const route: [Vector3, number][] = [[new Vector3(x(body / 2 - 0.3), middle, 0), leadWidth], [new Vector3(x(body / 2 + 0.14), middle, 0), leadWidth],
      [new Vector3(x(body / 2 + 0.2), 0.08, 0), leadWidth], [new Vector3(x(length / 2), 0.08, 0), leadWidth]];
    chip.add(kit.solid(strip(route, 0.13, new Vector3(0, 0, 1), 0.1), kit.leadMaterial));
  }
  chip.add(kit.solid(prism(rectangle(0.36, width - 0.36), 0.02, {chamfer: 0}), kit.paint("#cdd2d8"), cx + cathode * (body / 2 - 0.42), height + 0.0, 0));
}

function plain(part: Chip, height: number) {
  const {kit, chip, cx, length, width} = part;
  chip.add(kit.box(length - 0.1, height, width, kit.paint("#3a4046"), new Vector3(cx, height / 2, 0), 0.06));
  endCaps(part, height);
}

export function buildSmd(kit: SceneKit, span: number, def: ComponentDefinition, value?: string, color?: string): Group {
  const pkg = SMD_PACKAGES[def.smd as keyof typeof SMD_PACKAGES];
  const chip = new Group();
  const part: Chip = {kit, chip, cx: span / 2, length: pkg.length, width: pkg.width, terminal: pkg.terminal};
  // Which way from its middle its cathode's end is: toward the start pad (-x) or the end pad.
  const cathode = def.leadLabels?.[0] === "K" ? -1 : 1;
  if (pkg.shape === "sod") diode(part, cathode, pkg.height, pkg.terminalWidth);
  else if (def.led) led(part, cathode, color);
  else if (def.symbol === "resistor") resistor(part, value);
  else if (def.symbol === "capacitor") capacitor(part);
  else plain(part, pkg.height);
  // Turned over inside a group of its own, which buildStandardPart() places and turns like any part.
  const under = new Group();
  under.add(chip);
  under.rotation.x = Math.PI;
  under.position.y = BOARD_BOTTOM_Y - SMD_STANDOFF;
  const group = new Group();
  group.add(under);
  return group;
}
