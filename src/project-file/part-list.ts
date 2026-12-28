import {cornerName} from "./mounting-holes";
import {boardMountings} from "./mounting";
import {GridPos} from "./grid";
import {holeName} from "./hole-names";
import {offBoardRefs} from "./off-board";
import {ProjectFile} from "./project-file";
import {partPins} from "./pin-positions";
import {PartKind} from "./part-refs";
import type {RequiredPart} from "./requirements";
import {COMPONENT_ICON_DIR, ComponentDefinition, ComponentUnit, getIconFile, getComponentDefinition, ledColorLabel} from "../parts/component-definitions";
import {advancedDefinitionFor, plannedDefinitionFor} from "../parts/custom-parts";
import {icDefinitionByName} from "../parts/ic-definitions";
import {CATALOG_CATEGORIES, CategoryId, getCategoryPath, isCategoryId} from "../parts/catalog-categories";
import {isModuleName} from "../parts/ic-package";
import {formatComponentValue, parseComponentValue} from "../parts/component-value";

// The board's parts as a list: every placed part with what it is, its value and where it sits (a
// bill of materials), and the same parts grouped into a shopping list. Worked out from a project
// file alone, like the nets, so the editor's Component List and any program reading the file agree.

export interface PartListRow {
  // A socket or header shares its parent's ref but has its own icon.
  hardwareIcon?: string;
  ref: string;
  kind: PartKind;
  // What it is, as the catalog names it: "Resistor", "NE555 Timer", "Header Pins (2 × 8)". A part
  // this version doesn't know keeps its definition id.
  part: string;
  // Its value, written out with its unit when it reads as one ("10k" is "10kΩ" for a resistor),
  // or an LED's colour ("Red"); absent when it has none.
  value?: string;
  // The value as a number in its unit (Ω, F, H), when it reads as one.
  amount?: number;
  // Its catalog category, and the names down to it, top level first: ["Passives", "Resistors"].
  category?: CategoryId;
  type: string[];
  pins: number;
  // Pin 1's hole, or the mounting hole for hardware.
  at: GridPos;
  // Off the board, on the case (off-board.ts): `at` is no hole of the board then.
  offBoard?: boolean;
  // Where it is, for people: pin 1's hole by the board's own names ("B2", hole-names.ts), or "Off
  // the board".
  position: string;
}

// Parts that are the same thing with the same value, for buying them.
export interface PartListGroup {
  hardwareIcon?: string;
  part: string;
  value?: string;
  amount?: number;
  category?: CategoryId;
  type: string[];
  // In ref order; the quantity is how many.
  refs: string[];
}

const byRef = (a: string, b: string) => a.localeCompare(b, undefined, {numeric: true, sensitivity: "base"});

const kindOf = (category: CategoryId | undefined) => ({...(category ? {category} : {}), type: category ? getCategoryPath(category).map(c => c.name) : []});

// A value as written, read in `unit` when the part has one: written out the editor's way, with its
// amount. Text that doesn't read as one (a pot's "B10K") is kept as it is.
function valueOf(text: string | undefined, unit: ComponentUnit | undefined): {value?: string; amount?: number} {
  const trimmed = text?.trim();
  if (!trimmed) return {};
  const amount = unit ? parseComponentValue(trimmed, unit) : undefined;
  return amount === undefined || !unit ? {value: trimmed} : {value: formatComponentValue(amount, unit), amount};
}

// A two-lead part's value: an LED's is its colour, set or not.
const twoLeadValue = (def: ComponentDefinition | undefined, part: {value?: string; color?: string}) =>
  def?.led && !part.value?.trim() && part.color ? {value: ledColorLabel(part.color)} : valueOf(part.value, def?.unit);

// A required part's value while it waits to be placed (requirements.ts's RequiredPart), as this list
// will write it once it's placed ("470" as "470Ω", an LED's colour); undefined with none.
export function plannedPartValue(plan: RequiredPart): string | undefined {
  if (plan.kind === "ic") return undefined;
  if (plan.kind === "standard-component") return twoLeadValue(getComponentDefinition(plan.definitionId), plan).value;
  return valueOf(plan.value, plannedDefinitionFor(plan)?.unit).value;
}

// A chip's category: the one it was placed from, else a built-in chip's by its name, else custom.
function chipCategory(name: string, category: string | undefined): CategoryId {
  if (isCategoryId(category)) return category;
  return icDefinitionByName(name)?.category ?? (isModuleName(name) ? "modules.custom" : "ics.custom");
}

// Every placed part, in ref order (R1, R2, R10...).
export function partList(project: ProjectFile): PartListRow[] {
  const partsByRef = new Map(partPins(project).map(part => [part.ref, part]));
  const offBoard = offBoardRefs(project);
  const place = (ref: string) => {
    const part = partsByRef.get(ref);
    const pins = part?.pins ?? [];
    const first = pins.find(pin => pin.pin === 1) ?? pins[0];
    const at = first?.at ?? part?.mountingHole ?? [0, 0] as GridPos;
    const off = offBoard.has(ref);
    return {pins: pins.length, at, ...(off ? {offBoard: true} : {}), position: off ? "Off the board" : holeName(project.board, at)};
  };
  const rows: PartListRow[] = [];

  for (const ic of project.placedIcs) {
    rows.push({ref: ic.ref, kind: "ic", part: ic.name, ...kindOf(chipCategory(ic.name, ic.category)), ...place(ic.ref)});
  }
  for (const entry of project.placedStandardComponents) {
    const def = getComponentDefinition(entry.definitionId);
    const value = twoLeadValue(def, entry);
    rows.push({
      ref: entry.ref, kind: "standard-component", part: def?.name ?? entry.definitionId,
      ...value, ...kindOf(def?.category), ...place(entry.ref),
    });
  }
  for (const entry of project.placedAdvancedComponents) {
    const def = advancedDefinitionFor(entry);
    const location = place(entry.ref);
    if (entry.cornerMount) location.position = cornerName(entry.at, project.board.panels);
    if (entry.upright) location.position += " (upright)";
    if (entry.mounting === "bottom" && !location.offBoard && project.board.type !== "breadboard") location.position += " (solder side)";
    const size = def?.gridSizable ? ` (${entry.rows} × ${entry.cols})` : "";
    rows.push({
      ref: entry.ref, kind: "advanced-component", part: def ? `${def.name}${size}` : entry.definitionId,
      ...valueOf(entry.value, def?.unit), ...kindOf(def?.category), ...location,
    });
  }
  return rows.sort((a, b) => byRef(a.ref, b.ref));
}

// Hardware belongs to the placed part. Keep its ref for selection and printed lists,
// without creating extra parts, pins or requirements in the electrical model.
export function billOfMaterials(project: ProjectFile): PartListRow[] {
  const mounts = boardMountings(project);
  const upright = new Set(project.placedAdvancedComponents.filter(part => part.upright).map(part => part.ref));
  const chips = new Map(project.placedIcs.map(ic => [ic.ref, ic]));
  return partList(project).flatMap(row => {
    const mounting = mounts.get(row.ref);
    const hardware = (part: string, id: "female-header" | "header-pins"): PartListRow => ({
      hardwareIcon: COMPONENT_ICON_DIR + getIconFile({id}),
      ref: row.ref, kind: "advanced-component", part, pins: row.pins,
      at: row.at, position: row.position, ...kindOf("connectors"),
    });
    const ic = chips.get(row.ref);
    if (mounting === "socket" && ic) {
      const across = ic.rotation % 180 ? ic.heightPin : ic.widthPin;
      const spacing = Math.round((across - 1) * 254) / 100;
      return [row, hardware(`DIP socket (${row.pins} pins, ${spacing} mm rows)`, "female-header")];
    }
    if (mounting === "headers" || mounting === "removable") {
      const size = `2.54 mm, ${row.pins} positions`;
      const type = upright.has(row.ref) ? "Right-angle male" : "Male";
      const male = hardware(`${type} header set (${size})`, "header-pins");
      return mounting === "removable" ? [row, male, hardware(`Female header set (${size})`, "female-header")] : [row, male];
    }
    return [row];
  });
}

// The rows grouped by part and value (the same amount, or the same text ignoring case): in catalog
// order, then by part, then smallest value first.
export function groupPartList(rows: PartListRow[]): PartListGroup[] {
  const groups = new Map<string, PartListGroup>();
  for (const row of rows) {
    const key = `${row.part}\n${row.amount ?? (row.value ?? "").toLowerCase()}`;
    const group = groups.get(key);
    if (group) {
      group.refs.push(row.ref);
      continue;
    }
    groups.set(key, {
      ...(row.hardwareIcon ? {hardwareIcon: row.hardwareIcon} : {}),
      part: row.part, ...(row.value ? {value: row.value} : {}), ...(row.amount !== undefined ? {amount: row.amount} : {}),
      ...(row.category ? {category: row.category} : {}), type: row.type, refs: [row.ref],
    });
  }
  const catalogOrder = (group: PartListGroup) => {
    const index = CATALOG_CATEGORIES.findIndex(c => c.id === group.category);
    return index < 0 ? CATALOG_CATEGORIES.length : index;
  };
  const byValue = (a: PartListGroup, b: PartListGroup) => a.amount !== undefined && b.amount !== undefined
    ? a.amount - b.amount
    : byRef(a.value ?? "", b.value ?? "");
  return [...groups.values()]
    .map(group => ({...group, refs: group.refs.sort(byRef)}))
    .sort((a, b) => catalogOrder(a) - catalogOrder(b) || byRef(a.part, b.part) || byValue(a, b));
}

export const TYPE_SEPARATOR = " › ";

// Text a spreadsheet would run as a formula when it starts a cell. Names and values come from
// project files anyone can write, so such text is written with a leading ' to stay text.
const FORMULA_START = /^[=+\-@\t\r]/;

// A CSV field, quoted when it has to be.
function csvField(value: string | number): string {
  const text = typeof value === "string" && FORMULA_START.test(value) ? `'${value}` : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// Lines of fields as CSV text, quoted where they have to be. The wire lengths' CSV too.
export function csvText(lines: (string | number)[][]): string {
  return lines.map(line => line.map(csvField).join(",")).join("\r\n") + "\r\n";
}

// One line per part, holes named as printed on the board ("B2"), or "Off the board".
export function partListCsv(rows: PartListRow[]): string {
  return csvText([
    ["Ref", "Part", "Value", "Type", "Pins", "Position"],
    ...rows.map(row => [row.ref, row.part, row.value ?? "", row.type.join(TYPE_SEPARATOR), row.pins, row.position]),
  ]);
}

// One line per group, with how many and which.
export function groupedPartListCsv(groups: PartListGroup[]): string {
  return csvText([
    ["Qty", "Part", "Value", "Type", "Refs"],
    ...groups.map(group => [group.refs.length, group.part, group.value ?? "", group.type.join(TYPE_SEPARATOR), group.refs.join(" ")]),
  ]);
}
