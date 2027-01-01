import type {SchematicPart} from "./netlist";
import {MAX_PLANNED_PINS_A_SIDE} from "../project-file/read-project-file";
import type {PartsLibrary} from "../project-file/parts-library";
import type {RequiredPart} from "../project-file/requirements";
import {ComponentDefinition, ComponentUnit, getComponentDefinition, LED_COLORS} from "../parts/component-definitions";
import {getAdvancedComponentDefinition} from "../parts/advanced-component-definitions";
import {CATALOG_ICS, IcDefinition} from "../parts/ic-definitions";
import {CustomPartPin, customPartShape, MAX_CUSTOM_PART_SIDE, shapedPartSpec} from "../parts/custom-parts";
import {formatComponentValue, parseComponentValue} from "../parts/component-value";
import {MAX_PIN_NAME_LENGTH} from "../parts/pin-names";

// What a schematic's part can become here, and the toolkit a format's matching rules
// (NetlistFormat.suggest) build their answers with: a part from the catalog, one made from the
// part's pads, or nothing. Every format shares these, so a part is offered the same way whichever
// program drew it; only how a program names its footprints and symbols is a format's own.

// One pad of a schematic's part: its number on the footprint and its pin's name in the symbol.
export interface ImportedPad {
  pad: string;
  name?: string;
  // The schematic leaves it unconnected: alone on its net, or marked no-connect.
  unconnected: boolean;
}

// What a part can become here: a part to place, or nothing (`part` absent: left out).
export interface PartChoice {
  // Tells it apart from a part's other choices.
  key: string;
  label: string;
  group: "suggested" | "custom" | "made" | "two-lead" | "parts" | "chips" | "none";
  part?: RequiredPart;
  // The schematic's pad → this part's pin, for a part made from its pads (or wired its own way).
  pads?: Record<string, number>;
}

// What's known of a schematic's part, worked out once for matching.
export interface PartFacts {
  part: SchematicPart;
  pads: ImportedPad[];
  // Lower case: the footprint's library and name, the symbol's name, and everything together.
  fpLib: string;
  fp: string;
  sym: string;
  text: string;
  // The ref's letters, upper case: "R", "RV", "U".
  prefix: string;
  count: number;
  // How many pins its footprint says it has (a DIP-8's 8), when the name says; else `count`.
  pins: number;
}

// What a part most likely is: a choice, whether it's a match or a guess from little to go on, and
// something to know about it.
export interface Suggestion {
  choice: PartChoice;
  sure: boolean;
  note?: string;
}

export const SKIP: PartChoice = {key: "skip", label: "Leave it out", group: "none"};
// For a schematic's part the board already has (by its ref): that part, as it is.
export const ON_BOARD: PartChoice = {key: "board", label: "The part on the board", group: "suggested"};

// A match, and one from little to go on. Every choice they're given exists (an unknown one would
// leave the part out rather than fail).
export const sure = (choice: PartChoice | undefined, note?: string): Suggestion =>
  ({choice: choice ?? SKIP, sure: true, ...(note ? {note} : {})});
export const guess = (choice: PartChoice | undefined, note?: string): Suggestion =>
  ({choice: choice ?? SKIP, sure: false, ...(note ? {note} : {})});
export const leaveOut = (note: string): Suggestion => ({choice: SKIP, sure: true, note});

// ---------------------------------------------------------------------------------------------
// Choices

// The schematic's value as a value for a part here: dropped when it's only the symbol's name.
function keptValue(f: PartFacts): string | undefined {
  const value = f.part.value.trim();
  if (!value || value === "~" || value.toLowerCase() === f.sym) return undefined;
  if (/^(conn|screw_terminal|pin_?header|pin_?socket|sw_|jumper|mountinghole|testpoint)/i.test(value)) return undefined;
  return value.slice(0, 60);
}

// "22uF/25V" → "22µF", "5,1K" → "5.1kΩ", "4k7" → "4.7kΩ"; text that isn't a value stays as it is.
function unitValue(raw: string | undefined, unit: ComponentUnit): string | undefined {
  if (!raw) return undefined;
  const first = raw.split(/[\s/]/)[0].replace(",", ".");
  const parsed = parseComponentValue(first, unit) ?? parseComponentValue(first.replace(/(?:ohms?|Ω)$/i, ""), unit);
  if (parsed === 0) return undefined;
  return parsed !== undefined ? formatComponentValue(parsed, unit) : raw;
}

// An LED's colour, from what the schematic says about it.
function ledColor(f: PartFacts): string | undefined {
  const words = f.text.replace(/[^a-z]+/g, " ");
  return LED_COLORS.find(color => new RegExp(`\\b${color.id}\\b`).test(words))?.id;
}

export function standardChoice(f: PartFacts, def: ComponentDefinition, group: PartChoice["group"] = "suggested"): PartChoice {
  const kept = keptValue(f);
  let value: string | undefined;
  let color: string | undefined;
  if (def.led) {
    color = ledColor(f);
    value = color ? LED_COLORS.find(c => c.id === color)?.label : kept;
  } else {
    value = def.unit ? unitValue(kept, def.unit) : kept;
  }
  return {
    key: `standard:${def.id}`, label: def.name, group,
    part: {kind: "standard-component", definitionId: def.id, ...(value ? {value} : {}), ...(color ? {color} : {})},
  };
}

// The two-lead part `id` (component-definitions.ts), as the best match.
export function standard(f: PartFacts, id: string): PartChoice | undefined {
  const def = getComponentDefinition(id);
  return def ? standardChoice(f, def) : undefined;
}

export function advancedChoice(f: PartFacts, id: string, group: PartChoice["group"] = "suggested", pads?: Record<string, number>): PartChoice {
  const def = getAdvancedComponentDefinition(id);
  const value = def?.unit ? unitValue(keptValue(f), def.unit) : keptValue(f);
  return {
    key: `advanced:${id}`, label: def?.name ?? id, group,
    part: {kind: "advanced-component", definitionId: id, ...(value ? {value} : {})},
    ...(pads ? {pads} : {}),
  };
}

// A pin block (header pins, a female header) `cols` pins across and `rows` down, numbered row by
// row as schematics number a header's pads: a 2×5 header's odd pads down its left side, even down
// its right.
export function blockChoice(id: "header-pins" | "female-header", cols: number, rows: number, group: PartChoice["group"] = "suggested"): PartChoice | undefined {
  if (cols < 1 || rows < 1 || cols > MAX_PLANNED_PINS_A_SIDE || rows > MAX_PLANNED_PINS_A_SIDE) return undefined;
  const name = id === "header-pins" ? "Header Pins" : "Female Header";
  return {
    key: `${id}:${cols}x${rows}`, label: `${name} ${cols}×${rows}`, group,
    part: {kind: "advanced-component", definitionId: id, rows, cols},
  };
}

export function catalogChipChoice(def: IcDefinition, group: PartChoice["group"] = "suggested"): PartChoice {
  return {
    key: `ic:${def.id}`, label: def.name, group,
    part: {kind: "ic", name: def.name, widthPin: def.widthPin, heightPin: def.heightPin, pinDescription: {...def.pinDescription}, category: def.category},
  };
}

// Build the catalog once per import. Only the choice key needs a custom IC's catalog id.
type LibraryChoice = PartChoice & {part: RequiredPart};
export function libraryChoices(library: Pick<PartsLibrary, "customParts" | "customIcs">): LibraryChoice[] {
  const choices: LibraryChoice[] = [];
  for (const custom of library.customParts) {
    const count = custom.pins.length;
    choices.push({
      key: `custom:${custom.id}`, group: "custom",
      label: `${custom.name} (${count} ${count === 1 ? "pin" : "pins"}, ${custom.cols}×${custom.rows})`,
      part: {kind: "advanced-component", definitionId: "custom", custom},
    });
  }
  for (const {id, ...ic} of library.customIcs) {
    if (ic.widthPin > MAX_PLANNED_PINS_A_SIDE || ic.heightPin > MAX_PLANNED_PINS_A_SIDE) continue;
    choices.push({
      key: `custom-ic:${id}`, label: `${ic.name} (${ic.heightPin * 2} pins, ${ic.widthPin}×${ic.heightPin})`, group: "custom",
      part: {kind: "ic", ...ic},
    });
  }
  return choices;
}

const partName = (f: PartFacts) => (keptValue(f) ?? f.part.symbol ?? f.part.ref).slice(0, 60);
const pinLabel = (name: string | undefined) => name?.slice(0, MAX_PIN_NAME_LENGTH);
const numericPads = (f: PartFacts) => f.pads.every(pad => /^\d+$/.test(pad.pad));

// A chip made from the schematic's pads: a DIP with its pins named as the schematic names them.
// Only for pads numbered 1 to n, as a DIP's are; `widthPin` is the holes across it (a 0.3" DIP's 4).
export function madeChipChoice(f: PartFacts, widthPin = 4, group: PartChoice["group"] = "made"): PartChoice | undefined {
  if (!numericPads(f) || widthPin > MAX_PLANNED_PINS_A_SIDE) return undefined;
  const highest = Math.max(f.pins, ...f.pads.map(pad => Number(pad.pad)));
  const pins = highest + (highest % 2);
  if (pins < 4 || !Number.isFinite(pins) || pins > MAX_PLANNED_PINS_A_SIDE * 2) return undefined;
  const pinDescription: Record<number, string> = {};
  for (const pad of f.pads) {
    const label = pinLabel(pad.name);
    if (label) pinDescription[Number(pad.pad)] = label;
  }
  return {
    key: `chip:${widthPin}`, label: `Chip, ${pins} pins`, group,
    part: {kind: "ic", name: partName(f), widthPin, heightPin: pins / 2, pinDescription, category: "ics.custom"},
  };
}

// A part made from the schematic's pads: its pins in a row (or rows of up to 40), in pad order,
// each named as the schematic names it.
export function madeRowChoice(f: PartFacts, group: PartChoice["group"] = "made"): PartChoice | undefined {
  const count = f.count;
  if (!count || count > MAX_CUSTOM_PART_SIDE * MAX_CUSTOM_PART_SIDE) return undefined;
  const cols = Math.min(count, MAX_CUSTOM_PART_SIDE);
  const rows = Math.ceil(count / cols);
  const pads: Record<string, number> = {};
  const pins: CustomPartPin[] = f.pads.map((pad, i) => {
    pads[pad.pad] = i + 1;
    const label = pinLabel(pad.name);
    return {at: [i % cols, Math.floor(i / cols)], ...(label ? {label} : {})};
  });
  const refPrefix = f.prefix.slice(0, 4) || undefined;
  return {
    key: "row", label: count === 1 ? "Custom part, 1 pin" : `Custom part, ${count} pins in a row`, group, pads,
    part: {
      kind: "advanced-component", definitionId: "custom",
      custom: {name: partName(f), ...(refPrefix ? {refPrefix} : {}), cols, rows, pins},
    },
  };
}

// A part in a built-in package (a TO-92's, a TO-220's) with the schematic's name and pin names,
// when it names every pin; else the package itself, `id`.
export function packageChoice(f: PartFacts, id: string): PartChoice {
  const shape = customPartShape(id);
  const named = f.pads.length === shape?.pinOffsets.length && f.pads.every(pad => pad.name) && numericPads(f);
  if (!shape || !named) return advancedChoice(f, id);
  const labels = shape.pinOffsets.map((_, i) => pinLabel(f.pads.find(pad => Number(pad.pad) === i + 1)?.name) ?? "");
  const refPrefix = f.prefix.slice(0, 4) || undefined;
  return {
    key: `shape:${id}`, label: `${shape.name}, as ${partName(f)}`, group: "suggested",
    part: {kind: "advanced-component", definitionId: "custom", custom: shapedPartSpec(shape, {name: partName(f), ...(refPrefix ? {refPrefix} : {}), labels})},
  };
}

// ---------------------------------------------------------------------------------------------
// Recognising parts by what any schematic says: their value and their pins

// Chip families sold under other names with the same pinout: TLC555 is an NE555.
const CHIP_ALIASES: [RegExp, string][] = [
  [/^(?:lm|tlc|icm7|sa|se|na|mc1)?555/, "ne555"],
  [/^(?:lm|tlc)?556/, "ne556"],
  [/^lm2904/, "lm358"],
];

// The catalog chip the schematic's part is, by its value or symbol and its pin count.
export function catalogChip(f: PartFacts): IcDefinition | undefined {
  const names = [f.part.value, f.part.symbol ?? ""].map(name => name.toLowerCase().replace(/[^a-z0-9]/g, "")
    // 74LS125, 74HCT14, CD74HC00: the editor lists the 74HC part.
    .replace(/^(?:sn|cd|mc|m)?74(?:ls|hct|hc|ac|act|als|lv|lvc|f)?(\d)/, "74hc$1"));
  const fitting = CATALOG_ICS.filter(def => def.heightPin * 2 === f.pins);
  for (const name of names) {
    if (!name) continue;
    for (const [pattern, id] of CHIP_ALIASES) {
      if (pattern.test(name)) {
        const def = fitting.find(d => d.id === id);
        if (def) return def;
      }
    }
    const key = (d: IcDefinition) => d.id.replace(/[^a-z0-9]/g, "");
    const longest = (defs: IcDefinition[]) => defs.sort((a, b) => key(b).length - key(a).length)[0];
    const def = longest(fitting.filter(d => name.startsWith(key(d)))) ??
      longest(fitting.filter(d => key(d).length >= 5 && name.includes(key(d))));
    if (def) return def;
  }
  return undefined;
}

// A DIP chip `widthPin` holes across: the catalog's, else one made from its pads.
export function chip(f: PartFacts, widthPin: number, note?: string): Suggestion {
  const def = catalogChip(f);
  if (def && def.widthPin === widthPin) return sure(catalogChipChoice(def), note);
  const made = madeChipChoice(f, widthPin, "suggested");
  return made ? sure(made, note) : guess(madeRowChoice(f, "suggested"), note);
}

const REGULATORS: [RegExp, string][] = [
  [/(?:^|[^0-9])78l0?5/, "regulator-78l05"],
  [/(?:^|[^0-9a-z])(?:lm|l|mc|ua|ka)?7805/, "regulator-7805"],
  [/(?:^|[^0-9a-z])(?:lm|l|mc|ua|ka)?7809/, "regulator-7809"],
  [/(?:^|[^0-9a-z])(?:lm|l|mc|ua|ka)?7812/, "regulator-7812"],
  [/(?:^|[^0-9a-z])(?:lm|l|mc|ua|ka)?7815/, "regulator-7815"],
  [/(?:^|[^0-9a-z])(?:lm|l|mc|ua|ka)?7905/, "regulator-7905"],
  [/(?:^|[^0-9a-z])(?:lm|l|mc|ua|ka)?7912/, "regulator-7912"],
  [/(?:^|[^0-9a-z])(?:lm|l|mc|ua|ka)?7915/, "regulator-7915"],
  [/lm317|lm338|lm350/, "regulator-lm317"],
  [/1117/, "regulator-ld1117"],
  // RECOM's switching ones with a 7805's pins: "R-78E5.0-0.5".
  [/r-?78e3\.3/, "r-78e3v3"],
  [/r-?78e5/, "r-78e5v0"],
  [/r-?78e12/, "r-78e12"],
];

// The catalog regulator the schematic names, by its part number.
export const regulator = (f: PartFacts) => REGULATORS.find(([pattern]) => pattern.test(f.text))?.[1];

// What a part is when its program's own names haven't said: a chip its value names, else a guess
// from its ref's letters and how many pads it has, else a part made from its pads.
export function fallbackSuggestion(f: PartFacts): Suggestion {
  if (!f.pins) return leaveOut("It has no pins in the netlist.");
  const def = catalogChip(f);
  if (def) return sure(catalogChipChoice(def));
  const {prefix, count} = f;
  if (count <= 2) {
    const byLetter: Record<string, string> = {R: "resistor", C: "ceramic-capacitor", L: "inductor", D: "diode", LED: "led"};
    if (byLetter[prefix]) return guess(standard(f, byLetter[prefix]));
    const advancedByLetter: Record<string, string> = {Y: "crystal-hc49", X: "crystal-hc49", F: "fuse-holder", BT: "battery-9v", BZ: "buzzer", LS: "buzzer", SW: "tactile-6x6", S: "tactile-6x6"};
    if (advancedByLetter[prefix]) return guess(advancedChoice(f, advancedByLetter[prefix]));
  }
  if (count === 3 && ["RV", "VR", "POT"].includes(prefix)) return guess(advancedChoice(f, "potentiometer"));
  if (["U", "IC"].includes(prefix) && count >= 4 && count % 2 === 0) return guess(madeChipChoice(f, 4, "suggested") ?? madeRowChoice(f, "suggested"));
  if (["J", "P", "CN", "CON", "X", "JP"].includes(prefix)) return guess(blockChoice("header-pins", 1, count) ?? madeRowChoice(f, "suggested"));
  return guess(madeRowChoice(f, "suggested"));
}
