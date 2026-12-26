import {HistoryState} from "../../state/HistoryState";
import {partFacts, sameFacts} from "../part-facts";
import {withSyncedSchematic} from "../schematic/schematic-document";
import type {Part} from "../../interfaces/placed-part.interface";
import {redrawCanvas} from "../draw-canvas";
import {ComponentUnit, isLed, LedColor, ledColorLabel} from "../../parts/component-definitions";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {commonNumbers} from "../../parts/datasheets";
import {SelectionState} from "../../state/SelectionState";
import {askText} from "../ask-dialog";

export const VALUE_EXAMPLES: Record<ComponentUnit, string> = {
  "Ω": "e.g. 220, 4.7k, 1M",
  "F": "e.g. 100pF, 10uF, 0.1uF",
  "H": "e.g. 100nH, 10uH, 1mH",
};

// One-tap values offered under the box: the ones most hobby boards use.
export const COMMON_VALUES: Record<ComponentUnit, string[]> = {
  "Ω": ["100Ω", "220Ω", "330Ω", "470Ω", "1kΩ", "4.7kΩ", "10kΩ", "47kΩ", "100kΩ", "1MΩ"],
  "F": ["22pF", "100pF", "10nF", "100nF", "1µF", "10µF", "100µF", "470µF"],
  "H": ["10µH", "100µH", "1mH", "10mH"],
};

// What to type for a part that's sold under many numbers.
export const numberExample = (numbers: string[]): string => `e.g. ${numbers.slice(0, 2).join(", ")}`;

function recordEdit(part: Part, from: ReturnType<typeof partFacts>) {
  const to = partFacts(part);
  if (sameFacts(from, to)) return;
  HistoryState.record(withSyncedSchematic({type: "set", kind: "part-facts", part, from, to}));
  redrawCanvas();
}

export function setSelectedLedColor(color: LedColor | undefined) {
  const component = SelectionState.part;
  if (component?.kind !== "standard-component" || !isLed(component.definitionId)) return;
  const from = partFacts(component);
  component.color = color;
  component.value = color ? ledColorLabel(color) : undefined;
  recordEdit(component, from);
}

// Asks for the selected part's value; an empty answer clears it. A part with a unit only takes a
// value that reads as one (stored formatted, e.g. "4.7kΩ"), unless its definition allows free text. A
// part sold under many numbers (a transistor) offers the usual ones, each with a datasheet.
export async function setSelectedComponentValue() {
  const selected = SelectionState.part;
  const component = selected?.kind === "ic" ? undefined : selected;
  if (!component) return;

  const from = partFacts(component);
  const definition = component.getDefinition();
  const unit = definition?.unit;
  const name = definition?.name ?? "part";
  const title = `${component.ref} ${name} value`;
  if (!unit) {
    const numbers = commonNumbers(component.definitionId);
    const value = await askText({
      title, value: component.value || "",
      placeholder: numbers.length ? numberExample(numbers) : "e.g. 220Ω, 10µF, 5V",
      ...(numbers.length ? {message: "Give its part number, and its datasheet is a click away.", suggestions: numbers} : {}),
    });
    if (value !== null) {
      component.value = value.trim() ? value.trim() : undefined;
      recordEdit(component, from);
    }
    return;
  }

  const freeForm = !!definition && "freeFormValue" in definition && !!definition.freeFormValue;
  const value = await askText({
    title,
    value: component.value || "",
    placeholder: freeForm ? `${VALUE_EXAMPLES[unit]}, B10K` : VALUE_EXAMPLES[unit],
    suggestions: COMMON_VALUES[unit],
    check: (text) => !text.trim() || freeForm || parseComponentValue(text, unit) !== undefined
      ? undefined
      : `Couldn't read "${text.trim()}" as a value. Try a format like ${VALUE_EXAMPLES[unit].replace("e.g. ", "")}.`,
  });
  if (value === null) return;
  const parsed = parseComponentValue(value, unit);
  component.value = !value.trim() ? undefined : parsed !== undefined ? formatComponentValue(parsed, unit) : value.trim();
  recordEdit(component, from);
}
