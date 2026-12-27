import {
  ADVANCED_COMPONENT_DEFINITIONS, AdvancedComponentDefinition, type Box, bridgeGap, CATALOG_CATEGORIES, CategoryId, COMPONENT_DEFINITIONS,
  ComponentDefinition, freeOnOneBoard, getCategoryPath, CATALOG_ICS, IcDefinition, inches, isModuleCategory, newFootprint, PartKind, type PartFront, partPins,
  type PartSide, PinOffset, type ProjectFile, Rotation, SavedIc, SMD_PACKAGES, turnedSide,
} from "./editor";
import {plural} from "./text";

// The editor's parts catalog as data for programs: every part a project can place, with what a
// project file entry for it needs and where its pins are. Read straight from the editor's own
// definitions, so it can't drift from them.

interface CatalogPartBase {
  kind: PartKind;
  // What a project file names the part by: `definitionId` for standard and advanced components.
  // ICs have no id in the file (an entry carries the chip's name and pins), so it's just a handle.
  id: string;
  name: string;
  // "Passives › Resistors"
  category: string;
  keywords?: readonly string[];
  // Letters of its reference designator: "R" makes R1, R2...
  refPrefix: string;
}

export interface StandardCatalogPart extends CatalogPartBase {
  kind: "standard-component";
  // The unit `value` is in ("10k" for a resistor means 10 kΩ); absent for parts without a value.
  valueUnit?: string;
  // Which lead is which on a polarized part: [the `from` lead, the `to` lead].
  leadLabels?: readonly [string, string];
  led: boolean;
  // A part standing up as a can (an electrolytic capacitor), in mm: how wide and tall the can is
  // and how far apart its leads come out of it.
  canMm?: ComponentDefinition["can"];
  // A surface-mount part, soldered flat on the copper side across two holes' pads: its package, its
  // size in mm, how many holes apart its pads go (in a row or a column), and the through-hole part
  // that goes in its place on a breadboard.
  smd?: {package: string; lengthMm: number; widthMm: number; padsApart: number; throughHole?: string};
}

export interface CatalogPin {
  pin: number;
  label?: string;
  // Grid offset from the anchor (pin 1) at rotation 0: dx columns right, dy rows down.
  dx: number;
  dy: number;
}

export interface AdvancedCatalogPart extends CatalogPartBase {
  approximateFootprint?: true;
  kind: "advanced-component";
  valueUnit?: string;
  // The user picks the block's rows and cols (header pins): pins form a rows x cols lattice whose
  // top-left pin is the anchor, numbered row by row.
  sizable: boolean;
  pins: CatalogPin[];
  // Holes under the body that aren't pins: nothing else can go in them.
  coveredHoles: {dx: number; dy: number}[];
  // The box its body takes at rotation 0, from pin 1 (a pin block's for one pin): see bodyBox().
  body: Box;
  // On a part with a side that has to face out of the board (its definition's `front`): what's
  // there, and which way it faces at each rotation, "0" to "270".
  front?: {what: string; faces: Record<string, PartSide>};
}

export interface IcCatalogPart extends CatalogPartBase {
  kind: "ic";
  module: boolean;
  // As a placedIcs entry wants them at rotation 0: holes across, rows included, and pins per row.
  widthPin: number;
  heightPin: number;
  pinDescription: Record<number, string>;
  // The box its body takes at rotation 0, from its top-left pin: see bodyBox().
  body: Box;
}

export type CatalogPart = StandardCatalogPart | AdvancedCatalogPart | IcCatalogPart;

function categoryName(id: CategoryId): string {
  return getCategoryPath(id).map(category => category.name).join(" › ");
}

function standardPart(def: ComponentDefinition): StandardCatalogPart {
  const smd = def.smd ? SMD_PACKAGES[def.smd] : undefined;
  return {
    kind: "standard-component", id: def.id, name: def.name, category: categoryName(def.category),
    ...(def.keywords ? {keywords: def.keywords} : {}), refPrefix: def.refPrefix,
    ...(def.unit ? {valueUnit: def.unit} : {}), ...(def.leadLabels ? {leadLabels: def.leadLabels} : {}),
    led: def.led === true, ...(def.can ? {canMm: def.can} : {}),
    ...(smd ? {smd: {
      package: smd.name, lengthMm: smd.length, widthMm: smd.width, padsApart: smd.span, ...(def.throughHole ? {throughHole: def.throughHole} : {}),
    }} : {}),
  };
}

// What a can's size means on the board, for get_part: how many holes it covers across, and how
// far apart its leads go most easily.
type CanMm = NonNullable<StandardCatalogPart["canMm"]>;
const canLeadHoles = ({leadPitch}: CanMm) => Math.max(1, Math.round(leadPitch / 2.54));

function canNotes(can: CanMm): string {
  const holes = (mm: number) => plural(Math.round(mm / 2.54 * 10) / 10, "hole");
  return `It stands up as a ${can.diameter} x ${can.height} mm can, about ${holes(can.diameter)} across: `
    + `its body reaches ${holes(can.diameter / 2)} from the middle between its leads, so keep other parts out of that. `
    + `Its leads come out ${can.leadPitch} mm apart: put them ${plural(canLeadHoles(can), "hole")} apart. `
    + "Pick the can size the capacitance and voltage need (a bigger value or voltage takes a bigger can).";
}

// How a surface-mount part goes on the board, for get_part.
function smdNotes(smd: NonNullable<StandardCatalogPart["smd"]>): string {
  const apart = smd.padsApart === 1 ? "neighbouring holes" : `holes ${smd.padsApart} apart`;
  return `A surface-mount part (SMD, ${smd.package}, ${smd.lengthMm} x ${smd.widthMm} mm), soldered flat on the copper side with no leads through the board: put it in placedStandardComponents with \`from\` and \`to\` the holes whose pads it bridges, ${apart} in a row or a column. `
    + "Its pad may share a hole with a through-hole pin or a wire's end, and it may lie under a part on the component side. Two SMD parts sharing one pad get a note. Sharing both pads is an overlap error. "
    + `It can't go off the board or on a breadboard${smd.throughHole ? ` (place "${smd.throughHole}" there instead)` : ""}. On a stripboard, put it across the strips: along one it's shorted out.`;
}

const round = (n: number) => Math.round(n * 1000) / 1000;
const offset = ({dx, dy}: PinOffset) => ({dx: round(dx), dy: round(dy)});

// The box a part's body takes on the board, in holes, edges included, with pin 1 (a chip's or pin
// block's top-left pin) in hole [0, 0] at rotation 0: the box the board's overlap check uses, as
// partPins() works it out from the shared part geometry. It may reach well past the pins (a screw
// terminal's, either side of its pin row), which the pins alone don't show.
function bodyBox(placed: Pick<ProjectFile, "placedIcs" | "placedAdvancedComponents">): Box {
  const box = partPins({...placed, placedStandardComponents: []})[0]?.body ?? {left: 0, top: 0, right: 0, bottom: 0};
  return {left: round(box.left), top: round(box.top), right: round(box.right), bottom: round(box.bottom)};
}

const ROTATIONS: readonly Rotation[] = [0, 90, 180, 270];

// What's on the side a part has to face out of the board with, and which way that is at each
// rotation: a screw terminal's wire openings face down at 0, left at 90, up at 180, right at 270.
function frontOf({side, what}: PartFront): NonNullable<AdvancedCatalogPart["front"]> {
  return {what, faces: Object.fromEntries(ROTATIONS.map(rotation => [String(rotation), turnedSide(side, rotation)]))};
}

function advancedPart(def: AdvancedComponentDefinition): AdvancedCatalogPart {
  return {
    kind: "advanced-component", id: def.id, name: def.name, category: categoryName(def.category),
    ...(def.keywords ? {keywords: def.keywords} : {}), refPrefix: def.refPrefix,
    ...(def.unit ? {valueUnit: def.unit} : {}),
    approximateFootprint: def.approximateFootprint,
    sizable: def.gridSizable === true,
    pins: def.pinOffsets.map((o, i) => ({pin: i + 1, ...(def.pinLabels?.[i] ? {label: def.pinLabels[i]} : {}), ...offset(o)})),
    coveredHoles: (def.shadedOffsets ?? []).map(offset),
    body: bodyBox({
      placedIcs: [],
      placedAdvancedComponents: [{ref: "X1", definitionId: def.id, at: [0, 0], rotation: 0, rows: 1, cols: 1, ...newFootprint({definitionId: def.id})}],
    }),
    ...(def.front ? {front: frontOf(def.front)} : {}),
  };
}

function icPart(def: IcDefinition): IcCatalogPart {
  return {
    kind: "ic", id: def.id, name: def.name, category: categoryName(def.category),
    ...(def.keywords ? {keywords: def.keywords} : {}), refPrefix: "U",
    module: isModuleCategory(def.category),
    widthPin: def.widthPin, heightPin: def.heightPin, pinDescription: def.pinDescription,
    body: bodyBox({
      placedIcs: [{ref: "U1", name: def.name, at: [0, 0], rotation: 0, widthPin: def.widthPin, heightPin: def.heightPin, pinDescription: def.pinDescription}],
      placedAdvancedComponents: [],
    }),
  };
}

export const CATALOG: readonly CatalogPart[] = [
  ...COMPONENT_DEFINITIONS.map(standardPart),
  ...ADVANCED_COMPONENT_DEFINITIONS.map(advancedPart),
  ...CATALOG_ICS.map(icPart),
];

export function findPart(id: string): CatalogPart | undefined {
  const wanted = id.trim().toLowerCase();
  return CATALOG.find(part => part.id.toLowerCase() === wanted)
    ?? CATALOG.find(part => part.kind === "ic" && part.name.toLowerCase() === wanted);
}

// The parts with the most of the words of `text` in their id, name, keywords and (optionally)
// category, best first: for hints when nothing matches in full.
function closest(text: string, parts: readonly CatalogPart[], withCategory: boolean, limit: number): CatalogPart[] {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const score = (part: CatalogPart) => {
    const haystack = [part.id, part.name, ...(withCategory ? [part.category] : []), ...(part.keywords ?? [])].join(" ").toLowerCase();
    return words.filter(word => haystack.includes(word)).length;
  };
  return parts.map(part => ({part, score: score(part)}))
    .filter(({score}) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({part}) => part);
}

// Ids that look like `id`, best first, quoted for a "did you mean" hint: '"resistor", "ldr"'. Empty
// when none do.
export function partsLike(id: string, limit = 3): string {
  return closest(id, CATALOG, false, limit).map(part => `"${part.id}"`).join(", ");
}

export function noSuchPart(id: string): string {
  const like = partsLike(id);
  return `There's no part "${id}".${like ? ` Did you mean ${like}?` : ""}`;
}

// For a list_parts query no part matches every word of: the parts matching the most of them.
export function closestParts(query: string, kind?: PartKind, limit = 5): CatalogPart[] {
  return closest(query, CATALOG.filter(part => !kind || part.kind === kind), true, limit);
}

export function searchParts(query?: string, kind?: PartKind): CatalogPart[] {
  const words = (query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  return CATALOG.filter(part => {
    if (kind && part.kind !== kind) return false;
    const haystack = [part.id, part.name, part.category, ...(part.keywords ?? [])].join(" ").toLowerCase();
    return words.every(word => haystack.includes(word));
  });
}

const pinCount = (part: CatalogPart) => part.kind === "standard-component" ? (part.smd ? "2 pads, SMD" : "2 leads")
  : part.kind === "ic" ? `${part.heightPin * 2} pins`
  : part.sizable ? "rows x cols pins" : `${part.pins.length} pins`;

// One line per part, for listings: enough to choose, with get_part for the rest.
export function summarize(part: CatalogPart) {
  return {kind: part.kind, id: part.id, name: part.name, category: part.category, pins: pinCount(part)};
}

// Where each category comes in the editor's Components panel.
const CATEGORY_ORDER = new Map(CATALOG_CATEGORIES.map((category, i) => [categoryName(category.id), i]));

// The whole catalog at a glance, for list_parts without a query: per category, in the editor's
// order, each part's id with its name and pin count ("resistor": "Resistor, 2 leads").
export function partsByCategory(parts: readonly CatalogPart[]): Record<string, Record<string, string>> {
  const order = (part: CatalogPart) => CATEGORY_ORDER.get(part.category) ?? CATEGORY_ORDER.size;
  const groups: Record<string, Record<string, string>> = {};
  for (const part of [...parts].sort((a, b) => order(a) - order(b))) {
    (groups[part.category] ??= {})[part.id] = `${part.name}, ${pinCount(part)}`;
  }
  return groups;
}

// A project file entry for the part, placed with its anchor at `at`, to copy and adjust.
export function exampleEntry(part: CatalogPart, at: [number, number] = [1, 1], ref = `${part.refPrefix}1`) {
  switch (part.kind) {
    case "standard-component":
      return {
        list: "placedStandardComponents",
        entry: {
          ref, definitionId: part.id, from: at, to: [at[0] + (part.smd ? part.smd.padsApart : part.canMm ? canLeadHoles(part.canMm) : 3), at[1]],
          ...(part.valueUnit ? {value: part.valueUnit === "Ω" ? "10k" : part.canMm ? "100u" : part.valueUnit === "F" ? "100n" : "10u"} : {}),
          ...(part.led ? {color: "#ef4444"} : {}),
        },
      };
    case "advanced-component":
      return {
        list: "placedAdvancedComponents",
        entry: {ref, definitionId: part.id, at, rotation: 0, rows: 1, cols: part.sizable ? 4 : 1, ...newFootprint({definitionId: part.id})},
      };
    case "ic":
      return {list: "placedIcs", entry: icEntry(part, at, 0, ref)};
  }
}

// A placedIcs entry for a catalog chip. widthPin and heightPin describe it as placed, so a chip
// turned 90 or 270 has them swapped.
export function icEntry(part: IcCatalogPart, at: [number, number], rotation: Rotation, ref: string): SavedIc {
  const turned = rotation === 90 || rotation === 270;
  return {
    ref, name: part.name, at, rotation,
    widthPin: turned ? part.heightPin : part.widthPin, heightPin: turned ? part.widthPin : part.heightPin,
    pinDescription: {...part.pinDescription}, category: CATALOG_ICS.find(def => def.id === part.id)?.category ?? "ics",
  };
}

// What get_part says about `body` and `value`, where they apply.
const KEEP_BODIES_APART = "Keep other parts' bodies out of it: two bodies overlapping is a warning (edges touching is fine).";
const FREE_TEXT_VALUE = "`value` is optional free text, e.g. its part number or rating (\"1N5822\", \"12V\", \"2A\"); the component list shows it with the part's name.";

// How a chip or dev board goes on breadboards.
function breadboardNotes({module, widthPin}: IcCatalogPart): string {
  const lies = "On a breadboard it lies across the channel: with add_part leave out `rotation` and give `at` as pin 1's hole, in row e (\"e5\").";
  const pitch = widthPin - 1;
  const gap = module ? bridgeGap("half", pitch) : undefined;
  if (gap === undefined) return lies;
  const free = freeOnOneBoard(pitch);
  return `${lies} Its header rows are ${inches(pitch)} apart, which leaves ${free ? plural(free, "free hole") : "no free hole"} by the pins down one side; `
    + `across a breadboard and the one below it there are four by every pin: set_breadboard with arrangement ["A","B"] and gap ${gap}, then \`at\` "A:a5", its top-left pin.`;
}

// How to place a part, in words, for get_part.
export function placementNotes(part: CatalogPart): string {
  switch (part.kind) {
    case "standard-component":
      return [
        part.smd ? smdNotes(part.smd) : "A two-lead part: put it in placedStandardComponents with `from` and `to`, the two holes its leads go through (any two different holes; usually in line, 3 or more apart for a resistor or diode laid flat, 1-2 apart for a capacitor or LED standing up).",
        part.leadLabels ? `Polarized: the \`from\` lead is ${part.leadLabels[0]} and the \`to\` lead is ${part.leadLabels[1]}.` : "The leads are interchangeable.",
        part.valueUnit ? `\`value\` is in ${part.valueUnit} with SI prefixes, e.g. "4.7k", "100n", "10u".` : part.led ? "" : FREE_TEXT_VALUE,
        part.led ? "`color` (\"#rrggbb\") is the LED's color." : "",
        part.canMm ? canNotes(part.canMm) : "",
      ].filter(Boolean).join(" ");
    case "advanced-component":
      if (!part.pins.length) {
        return "M3 spacer with no electrical pins or schematic symbol. For a corner drill, enable appearance.mounting on any perfboard or stripboard "
          + "and use cornerMount: true with add_part or update_part. Use at to identify the grid corner, e.g. [17,23] for bottom right on 18×24. "
          + "The drill is separate from the pad, so coveredHoles applies only to ordinary grid placement. "
          + "For project files use placedAdvancedComponents, rotation 0 and rows and cols 1.";
      }
      return part.sizable
        ? [
          "A block of pins: put it in placedAdvancedComponents with `at` as its top-left pin and `rows`/`cols` as its size (keep rotation 0; for a vertical strip use rows > 1, cols = 1). Pins are numbered row by row from the top-left.",
          `Its body reaches half a hole past its outer pins on every side (\`body\` is one pin's). ${KEEP_BODIES_APART}`,
        ].join(" ")
        : [
          "A fixed-footprint part: put it in placedAdvancedComponents with `at` as pin 1's hole and `rotation` 0, 90, 180 or 270 (clockwise, turning about pin 1); rows and cols stay 1.",
          "Its other pins are at the `pins` offsets from pin 1 at rotation 0; at 90 an offset (dx, dy) becomes (-dy, dx), at 180 (-dx, -dy), at 270 (dy, -dx).",
          part.coveredHoles.length ? "`coveredHoles` are holes under its body that nothing else can use." : "",
          "`body` is the box its body takes at rotation 0, in holes from pin 1 like the pins (it reaches past them, sometimes by a hole or more); turned, its corners (left, top) and (right, bottom) turn as offsets do, and the box is between them.",
          KEEP_BODIES_APART,
          newFootprint({definitionId: part.id}).footprint ? "In a project file keep the entry's `footprint`: 2. Without it the part is read as one placed before its footprint was corrected, on the old, wrong one." : "",
          part.front ? `Its front (its ${part.front.what}) has to face out of the board, so put it at an edge: \`front.faces\` is the way the front faces at each rotation (up: toward row 0, down: toward the last row, left: toward column 0, right: toward the last column).` : "",
          part.valueUnit ? `\`value\` is optional, in ${part.valueUnit}.` : FREE_TEXT_VALUE,
        ].filter(Boolean).join(" ");
    case "ic":
      return [
        "A dual-row chip or module: put it in placedIcs with `at` as its top-left pin, copying name, widthPin, heightPin and pinDescription from here.",
        `At rotation 0 its pins are two columns, ${part.widthPin - 1} apart: pins 1-${part.heightPin} run down the left column and ${part.heightPin + 1}-${part.heightPin * 2} back up the right one.`,
        "Rotated 90 or 270, swap widthPin and heightPin in the entry (they describe the part as placed); `at` stays its top-left pin. Use get_pin_positions to see where each pin lands.",
        "The holes between the two pin rows are under the body and can't be used.",
        `\`body\` is the box its body takes at rotation 0, in holes from \`at\`; rotated 90 or 270, swap its right and bottom as you swap widthPin and heightPin. ${KEEP_BODIES_APART}`,
        breadboardNotes(part),
      ].join(" ");
  }
}
