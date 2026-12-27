import {mountedPart} from "../layouts";
import type {RequiredPart} from "../../project-file/requirements";
import {requiredPartPins} from "../../project-file/part-plans";
import {circuitPinGroups} from "../../project-file/circuit";
import type {SchematicPoint, SchematicSymbol} from "../../project-file/schematic/schematic-file";
import {moveSymbols, updateSymbols} from "../../project-file/schematic/schematic-edit";
import {ComponentUnit, getComponentDefinition} from "../../parts/component-definitions";
import {plannedCatalogDefinitionFor} from "../../parts/custom-parts";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {VALUE_EXAMPLES} from "../standard-components/standard-component-actions";
import {SchematicState} from "../../state/SchematicState";
import {changeSchematic, requirementsOf} from "./schematic-document";
import {selectedSymbols} from "./schematic-actions";
import {notifyBlockedMove} from "./schematic-tools";

// The unit its value is in, and whether it may be words besides ("B10K" on a pot).
export function valueKind(part: RequiredPart): {unit?: ComponentUnit; free: boolean; has: boolean} {
  if (part.kind === "ic") return {free: true, has: false};
  if (part.kind === "standard-component") {
    const def = getComponentDefinition(part.definitionId);
    return {unit: def?.unit, free: !def?.unit, has: !def?.led};
  }
  const def = plannedCatalogDefinitionFor(part);
  return {unit: def?.unit, free: !def?.unit || !!def?.freeFormValue, has: true};
}

export function readValue(part: RequiredPart, value: string): {value?: string} | {error: string} {
  const {has, free, unit} = valueKind(part);
  const trimmed = value.trim();
  if (!has || !trimmed) return {};
  const parsed = unit ? parseComponentValue(trimmed, unit) : undefined;
  if (unit && parsed === undefined && !free) return {error: "Try a value like " + VALUE_EXAMPLES[unit].replace("e.g. ", "") + "."};
  return {value: unit && parsed !== undefined ? formatComponentValue(parsed, unit) : trimmed};
}

export function changeValues(symbols: SchematicSymbol[], text: string): string | undefined {
  const sheet = SchematicState.current;
  if (!sheet || !symbols.length) return;
  const changes = new Map<string, RequiredPart>();
  for (const {id, part} of symbols) {
    if (part.kind === "ic" || !valueKind(part).has) return "Choose parts with editable values.";
    const result = readValue(part, text);
    if ("error" in result) return result.error;
    if (result.value === part.value) continue;
    const next = {...part};
    if (result.value) next.value = result.value;
    else delete next.value;
    changes.set(id, next);
  }
  if (changes.size) changeSchematic({...sheet, symbols: sheet.symbols.map(symbol => {
    const part = changes.get(symbol.id);
    return part ? {...symbol, part} : symbol;
  })});
}

export function toggleLocks() {
  const sheet = SchematicState.current;
  const symbols = selectedSymbols();
  if (!sheet || !symbols.length) return;
  const unlock = symbols.every(symbol => symbol.locked);
  const ids = new Set(symbols.map(symbol => symbol.id));
  changeSchematic({...sheet, symbols: sheet.symbols.map(symbol => {
    if (!ids.has(symbol.id)) return symbol;
    const next = {...symbol};
    if (unlock) delete next.locked;
    else next.locked = true;
    return next;
  })}, SchematicState.selected);
}

// Align origins on a common row or column, or space them evenly between the outermost two.
export function arrangeSelection(axis: 0 | 1, distribute = false) {
  const sheet = SchematicState.current;
  const symbols = selectedSymbols().sort((a, b) => a.at[axis] - b.at[axis]);
  if (!sheet || symbols.length < 2) return;
  if (symbols.some(s => s.locked)) return notifyBlockedMove();
  const low = symbols[0].at[axis];
  const high = symbols[symbols.length - 1].at[axis];
  const moves = new Map<string, SchematicPoint>();
  symbols.forEach(({id, at}, i) => {
    const coordinate = Math.round(low + (high - low) * (distribute ? i / (symbols.length - 1) : 0.5));
    if (coordinate !== at[axis]) moves.set(id, axis === 0 ? [coordinate, at[1]] : [at[0], coordinate]);
  });
  if (!moves.size) return;
  const next = moveSymbols(sheet, moves);
  if (next === sheet) return notifyBlockedMove();
  changeSchematic(next);
}

// Never discard an existing pin. A mounted two-lead component can reuse both anchors. Other
// packages need to be removed from the board first, so that their footprint can be placed anew.
export function compatiblePart(symbol: SchematicSymbol, part: RequiredPart) {
  if (mountedPart(symbol.id) && (symbol.part.kind !== "standard-component" || part.kind !== "standard-component")) return false;
  const pinNumbers = (plan: RequiredPart) => requiredPartPins(plan).map(p => p.pin).sort().join(",");
  return pinNumbers(part) === pinNumbers(symbol.part);
}

export function replacePart(symbol: SchematicSymbol, part: RequiredPart): string | undefined {
  const sheet = SchematicState.current;
  if (!sheet?.symbols.includes(symbol) || !compatiblePart(symbol, part)) return "Choose a part with matching pins.";
  const replacement = {...symbol, part};
  delete replacement.variant;
  const next = updateSymbols(sheet, sheet.symbols.map(s => s === symbol ? replacement : s));
  const groups = (drawing: typeof next) => JSON.stringify(circuitPinGroups(requirementsOf(drawing)));
  if (next === sheet || groups(sheet) !== groups(next)) return "Can't keep these connections. Try making more space first.";
  changeSchematic(next);
}
