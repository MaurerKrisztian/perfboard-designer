// The unit a component's value is expressed in. Drives both how the value-entry
// prompt parses user input (SI prefixes, shorthand notations) and how it's displayed.
export type ComponentUnit = "Ω" | "F" | "H";

import {CategoryId} from "./catalog-categories";
import {TwoTerminalSymbol} from "./part-symbols";
import type {BuildStage} from "./build-stages";
import {SMD_PACKAGES, SmdPackage, SmdPackageId} from "./smd-packages";

export interface ComponentDefinition {
  id: string;
  // Where the part is listed in the Components panel tree (see catalog-categories.ts).
  category: CategoryId;
  name: string;
  // Extra search terms (abbreviations, part families) that don't appear in `name`.
  keywords?: string[];
  // Letters of a placed part's reference designator: "R" makes R1, R2...
  refPrefix: string;
  // The artwork's file in COMPONENT_ICON_DIR, when it isn't named after the id ("<id>.svg").
  iconFile?: string;
  fallbackLabel: string;
  unit?: ComponentUnit;
  // Side length of the rendered square body, in canvas pixels. Defaults to DEFAULT_BODY_SIZE.
  bodySize?: number;
  // The rendered body's size across the leads, in canvas pixels, when the icon is squashed to less
  // than its length (a ceramic disc's face, drawn only as thick as the disc). Defaults to bodySize.
  bodyAcrossSize?: number;
  // Half the artwork's thickness across the lead axis, in the icon's 100-unit viewBox
  // (outline stroke included). Lets value labels hug the visible body instead of the whole
  // square icon box. Defaults to 50, i.e. the full box.
  artworkHalfThickness?: number;
  // A colored LED: the context menu offers its color, which tints the body and becomes its value.
  led?: boolean;
  // Which lead is which on a polarized part, as the 2D and 3D artwork draw it: [the start dot's
  // lead, the end dot's], which a project file's `from` and `to` are. Absent when the leads are
  // interchangeable.
  leadLabels?: [string, string];
  // A part standing up as a can (an electrolytic capacitor), in mm: how wide and tall the can is
  // and how far apart its leads come out. The 2D body is drawn that wide (see canBodySize) and the
  // 3D can built that size, so both show how much of the board it takes.
  can?: CanSize;
  // Its schematic symbol, drawn between its leads in the circuit view (part-symbols.ts).
  symbol?: TwoTerminalSymbol;
  // When it goes in as the board is built, where that isn't its category's (build-stages.ts): an
  // LED stands taller than the diodes it's listed with.
  buildStage?: BuildStage;
  // A surface-mount part (smd-packages.ts): soldered flat on the copper side, across the pads of
  // holes its package's span apart in a row or a column, with no leads through the board. Its body
  // (bodySize along the pads, bodyAcrossSize across) is the package's real size.
  smd?: SmdPackageId;
  // The through-hole part a surface-mount one stands for ("resistor"): what goes in its place where
  // it can't go, on a breadboard.
  throughHole?: string;
}

export interface CanSize {
  diameter: number;
  height: number;
  leadPitch: number;
}

// One grid step is GridConfig.dotSpace (50px), so the default body spans a bit more than
// hole-to-hole: a component placed between adjacent dots covers the whole gap.
export const DEFAULT_BODY_SIZE = 64;

export function getComponentBodySize(def: ComponentDefinition): number {
  return def.bodySize ?? DEFAULT_BODY_SIZE;
}

export function getComponentBodyAcross(def: ComponentDefinition): number {
  return def.bodyAcrossSize ?? getComponentBodySize(def);
}

// A body in canvas pixels that draws the part its real width, `mm`, as the 3D view builds it: one
// grid step (50px) is 2.54 mm, and `iconFill` is how much of its icon's 100-unit box the artwork
// spans along the leads.
const PX_PER_MM = 50 / 2.54;
const realWidthBody = (mm: number, iconFill: number) => Math.round(mm * PX_PER_MM / iconFill);

// electrolytic-capacitor.svg's can is 88 of its box's 100 units across.
const canBodySize = (diameter: number) => realWidthBody(diameter, 0.88);

// An LED's flange, the rim round its base and the widest part of it from above, is 0.8 mm wider
// than its lens: 5.8 mm on a 5 mm LED. led.svg draws it 96 units across.
export const ledFlangeDiameter = (diameter: number) => diameter + 0.8;
const ledBodySize = (diameter: number) => realWidthBody(ledFlangeDiameter(diameter), 0.96);

// A ceramic disc 5 mm across and 2.5 mm thick. ceramic-capacitor.svg draws its face 92 units wide
// and 75 tall, which is squashed to the disc's thickness: from above, that's all the room it takes.
export const CERAMIC_DISC = {diameter: 5, thickness: 2.5};

// The radial electrolytic can sizes sold most, each with the height and lead spacing it usually
// has. The 5 mm one keeps the original id, so boards made before there were sizes still open.
const ELECTROLYTIC_CANS: {id: string; can: CanSize}[] = [
  {id: "electrolytic-capacitor", can: {diameter: 5, height: 11, leadPitch: 2}},
  {id: "electrolytic-capacitor-6.3mm", can: {diameter: 6.3, height: 11, leadPitch: 2.5}},
  {id: "electrolytic-capacitor-8mm", can: {diameter: 8, height: 11.5, leadPitch: 3.5}},
  {id: "electrolytic-capacitor-10mm", can: {diameter: 10, height: 16, leadPitch: 5}},
  {id: "electrolytic-capacitor-12.5mm", can: {diameter: 12.5, height: 20, leadPitch: 5}},
  {id: "electrolytic-capacitor-16mm", can: {diameter: 16, height: 25, leadPitch: 7.5}},
];

const electrolyticCapacitor = ({id, can}: typeof ELECTROLYTIC_CANS[number]): ComponentDefinition => ({
  id, refPrefix: "C", category: "passives.capacitors", name: `Electrolytic Capacitor (${can.diameter} mm)`,
  keywords: ["cap", "polarized", "elco", "radial", "can", `${can.diameter}mm`, `${can.diameter}x${can.height}`],
  iconFile: "electrolytic-capacitor.svg", fallbackLabel: "C+", unit: "F",
  bodySize: canBodySize(can.diameter), artworkHalfThickness: 44, leadLabels: ["-", "+"], can, symbol: "polarized-capacitor",
  buildStage: "medium",
});

// Relative to the editor page (app/index.html), which sits one level below the site root
// where the publicDir icons are served. Relative rather than "/icons/...", so the site works
// both at perfboarddesigner.com and under the GitHub Pages subfolder /perfboard-designer/.
export const COMPONENT_ICON_DIR = "../icons/components/";

// The artwork's file name, which the board renderer asks its painter for.
export function getIconFile(def: {id: string; iconFile?: string}): string {
  return def.iconFile ?? `${def.id}.svg`;
}

// The artwork's address from the editor page, for the catalog's buttons.
export function getIconPath(def: ComponentDefinition): string {
  return `${COMPONENT_ICON_DIR}${getIconFile(def)}`;
}

const THROUGH_HOLE_DEFINITIONS: ComponentDefinition[] = [
  {id: "resistor", refPrefix: "R", category: "passives.resistors", name: "Resistor", keywords: ["res"], fallbackLabel: "R", unit: "Ω", artworkHalfThickness: 17, symbol: "resistor"},
  {id: "ceramic-capacitor", refPrefix: "C", category: "passives.capacitors", name: "Ceramic Capacitor", keywords: ["cap", "mlcc", "disc"], fallbackLabel: "C", unit: "F", bodySize: realWidthBody(CERAMIC_DISC.diameter, 0.92), bodyAcrossSize: realWidthBody(CERAMIC_DISC.thickness, 0.75), artworkHalfThickness: 38, symbol: "capacitor"},
  ...ELECTROLYTIC_CANS.map(electrolyticCapacitor),
  {id: "inductor", refPrefix: "L", category: "passives", name: "Inductor", keywords: ["coil", "choke"], fallbackLabel: "L", unit: "H", artworkHalfThickness: 17, symbol: "inductor"},
  {id: "led", refPrefix: "D", category: "semiconductors.diodes", name: "LED", keywords: ["light", "light emitting diode", "5mm"], fallbackLabel: "LED", bodySize: ledBodySize(5), led: true, leadLabels: ["K", "A"], symbol: "led", buildStage: "medium"},
  {id: "led-3mm", refPrefix: "D", category: "semiconductors.diodes", name: "LED (3 mm)", keywords: ["light", "light emitting diode", "3mm", "t-1", "indicator"], fallbackLabel: "LED", iconFile: "led.svg", bodySize: ledBodySize(3), led: true, leadLabels: ["K", "A"], symbol: "led", buildStage: "medium"},
  {id: "diode", refPrefix: "D", category: "semiconductors.diodes", name: "Diode", keywords: ["rectifier", "1n4148", "1n4007"], fallbackLabel: "D", artworkHalfThickness: 18, leadLabels: ["A", "K"], symbol: "diode"},
  {id: "zener-diode", refPrefix: "D", category: "semiconductors.diodes", name: "Zener Diode", keywords: ["zener", "1n4733", "1n4733a", "5.1v"], iconFile: "diode.svg", fallbackLabel: "D", artworkHalfThickness: 18, leadLabels: ["A", "K"], symbol: "diode"},
  {id: "schottky-diode", refPrefix: "D", category: "semiconductors.diodes", name: "Schottky Diode", keywords: ["schottky", "1n5819"], iconFile: "diode.svg", fallbackLabel: "D", artworkHalfThickness: 18, leadLabels: ["A", "K"], symbol: "diode"},
];

// Surface-mount versions of through-hole parts, in the packages whose pads land on neighbouring holes
// of the 2.54 mm grid, soldered on the copper side (smd-packages.ts). Each is a part of its own, with
// its through-hole part's value, polarity and symbol: so a board holding one never reads as holding a
// through-hole part, in a reader from before them too (it sees a part it doesn't know).
const SMD_VERSIONS: {of: string; package: SmdPackageId; iconFile: string; keywords: string[]}[] = [
  {of: "resistor", package: "1206", iconFile: "smd-resistor.svg", keywords: ["res", "chip resistor"]},
  {of: "ceramic-capacitor", package: "1206", iconFile: "smd-capacitor.svg", keywords: ["cap", "mlcc", "chip capacitor"]},
  {of: "led", package: "1206", iconFile: "smd-led.svg", keywords: ["light", "light emitting diode", "indicator", "chip led"]},
  {of: "diode", package: "sod-123", iconFile: "smd-diode.svg", keywords: ["rectifier", "1n4148w", "sod123"]},
  {of: "zener-diode", package: "sod-123", iconFile: "smd-diode.svg", keywords: ["zener", "bzt52", "sod123"]},
  {of: "schottky-diode", package: "sod-123", iconFile: "smd-diode.svg", keywords: ["schottky", "1n5819hw", "b5819w", "sod123"]},
];

// A body drawn at its real size, `mm` long: one grid step (50px) is 2.54 mm.
const mmBody = (mm: number) => Math.round(mm * PX_PER_MM);

function smdVersion({of, package: id, iconFile, keywords}: typeof SMD_VERSIONS[number]): ComponentDefinition {
  const base = THROUGH_HOLE_DEFINITIONS.find(def => def.id === of) as ComponentDefinition;
  const pkg: SmdPackage = SMD_PACKAGES[id];
  return {
    id: `${base.id}-${pkg.id}`, refPrefix: base.refPrefix, category: "smd", name: `${base.name} (${pkg.name} SMD)`,
    keywords: [...keywords, "smd", "surface mount", pkg.name.toLowerCase(), "solder side", "copper side"],
    iconFile, fallbackLabel: base.fallbackLabel, ...(base.unit ? {unit: base.unit} : {}),
    bodySize: mmBody(pkg.length), bodyAcrossSize: mmBody(pkg.width),
    ...(base.led ? {led: true} : {}), ...(base.leadLabels ? {leadLabels: base.leadLabels} : {}), ...(base.symbol ? {symbol: base.symbol} : {}),
    smd: pkg.id, throughHole: base.id,
  };
}

export const COMPONENT_DEFINITIONS: ComponentDefinition[] = [...THROUGH_HOLE_DEFINITIONS, ...SMD_VERSIONS.map(smdVersion)];

export function getComponentDefinition(id: string): ComponentDefinition | undefined {
  return COMPONENT_DEFINITIONS.find(def => def.id === id);
}

export function isLed(definitionId: string): boolean {
  return getComponentDefinition(definitionId)?.led === true;
}

// The id of the through-hole part a definition stands for: its own, but for a surface-mount one.
const throughHoleId = (id: string) => getComponentDefinition(id)?.throughHole ?? id;

// Whether two definitions are the same part in different packages, or the same definition: a
// surface-mount resistor and a through-hole one are, as each layout of a project mounts a part its
// own way (a surface-mount one can't go on a breadboard).
export function samePartAnyPackage(a: string, b: string): boolean {
  return throughHoleId(a) === throughHoleId(b);
}

// Whether two two-lead parts are the same sort, whatever their packages: a resistor and a
// photoresistor are, a resistor and a capacitor aren't. Surface-mount parts are listed in a category of
// their own, so each goes by its through-hole part's.
export function sameSortOfPart(a: string, b: string): boolean {
  return getComponentDefinition(throughHoleId(a))?.category === getComponentDefinition(throughHoleId(b))?.category;
}

// The package of a surface-mount part, by its definition's id; undefined for any other part.
export function smdPackageOf(definitionId: string): SmdPackage | undefined {
  const id = getComponentDefinition(definitionId)?.smd;
  return id ? SMD_PACKAGES[id] : undefined;
}

// The LED colours the editor offers: what a placed LED's `color` says, what people call it, and
// the paint it's drawn in (an RGB LED is drawn in stripes instead). Any other `color` is a CSS
// colour of its own.
export const LED_COLORS = [
  {id: "red", label: "Red", paint: "#ef4444"},
  {id: "green", label: "Green", paint: "#22c55e"},
  {id: "blue", label: "Blue", paint: "#3b82f6"},
  {id: "yellow", label: "Yellow", paint: "#facc15"},
  {id: "rgb", label: "RGB"},
] as const;

export type LedColor = typeof LED_COLORS[number]["id"];

const ledColor = (color: string) => LED_COLORS.find(c => c.id === color || ("paint" in c && c.paint === color.toLowerCase()));

// The paint a solid LED colour is drawn in; undefined for "rgb" and for any other colour.
export function ledPaint(color: string): string | undefined {
  const known = LED_COLORS.find(c => c.id === color);
  return known && "paint" in known ? known.paint : undefined;
}

// An LED's colour as people say it: "red", or its paint "#ef4444", is "Red"; any other as given.
export function ledColorLabel(color: string): string {
  return ledColor(color)?.label ?? color;
}
