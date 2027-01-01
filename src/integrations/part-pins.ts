import {transposedPinNumber} from "../parts/part-geometry";
import type {ImportedPad} from "./part-choices";
import {PlanPin, requiredPartPins} from "../project-file/part-plans";

// Which of a part's pins each of a schematic's pads is. A schematic numbers a footprint's pads and
// a part here numbers its pins, so pads are matched to pins by name where the names agree (a
// transistor's C/B/E, a buzzer's + and −), by the program's own rule for a polarized two-lead part
// without names (KiCad's: an electrolytic's pad 1 is +), and else by number.

// A part's pins with their names (src/project-file/part-plans.ts gives a plan's).
export type PinInfo = PlanPin;
export {requiredPartPins};

// A pin name compared loosely: "−" and "-" alike, case and spaces aside; an RGB LED's RK reads R.
function nameKey(name: string): string {
  const key = name.toUpperCase().replace(/−/g, "-").replace(/\s+/g, "");
  return /^[RGB][KA]$/.test(key) ? key[0] : key;
}

export interface PadMapping {
  // The part's definition, for the ones wired their own way.
  definitionId?: string;
  // A DIP chip or a board, whose pads are its pins by number whatever names the symbol gives them.
  chip?: boolean;
  // The pads of an unnamed polarized two-lead part: the cathode's or +'s, then the other's
  // (NetlistFormat.polarizedPads).
  polarizedPads?: [string, string];
}

// The schematic's pad → this part's pin, for pads the part has a pin for.
export function mapPads(pads: ImportedPad[], pins: PinInfo[], {definitionId, chip = false, polarizedPads}: PadMapping = {}): Record<string, number> {
  const map: Record<string, number> = {};
  const named = chip ? [] : pins.filter(pin => pin.label);

  // A 6 mm tactile switch drawn as a two-pin push button: pads 1 and 2 are across the switch, as
  // diagonally opposite legs always are.
  if ((definitionId === "tactile-6x6" || definitionId === "push-button") && pads.length === 2 && pins.length === 4) {
    const [first, second] = pads;
    return {[first.pad]: 1, [second.pad]: 3};
  }

  // By name, where every pad's name is a name of this part's pins, as often as it has them.
  if (named.length && pads.length && pads.every(pad => pad.name)) {
    const free = new Map<string, number[]>();
    for (const pin of named) free.set(nameKey(pin.label as string), [...(free.get(nameKey(pin.label as string)) ?? []), pin.pin]);
    const byName: Record<string, number> = {};
    const fits = pads.every(pad => {
      const pin = free.get(nameKey(pad.name as string))?.shift();
      if (pin === undefined) return false;
      byName[pad.pad] = pin;
      return true;
    });
    if (fits) return byName;
  }

  // A polarized two-lead part, its pads unnamed: the program's rule says which pad is a diode's or
  // LED's cathode, and a polarized capacitor's +.
  if (polarizedPads && pins.length === 2 && named.length === 2 && pads.length <= 2) {
    const keys = pins.map(pin => nameKey(pin.label as string));
    const first = keys.includes("K") ? "K" : keys.includes("+") ? "+" : undefined;
    if (first) {
      const firstPin = pins[keys.indexOf(first)].pin;
      const otherPin = pins[1 - keys.indexOf(first)].pin;
      for (const pad of pads) {
        if (pad.pad === polarizedPads[0]) map[pad.pad] = firstPin;
        else if (pad.pad === polarizedPads[1]) map[pad.pad] = otherPin;
      }
      return map;
    }
  }

  // Pins whose names start with the pad they're on ("1 COIL", "4 COM": a relay's).
  const numbered = new Map(pins.flatMap(pin => {
    const n = pin.label?.match(/^(\d+)\s/)?.[1];
    return n ? [[n, pin.pin] as const] : [];
  }));
  if (numbered.size === pins.length && pads.every(pad => numbered.has(pad.pad))) {
    for (const pad of pads) map[pad.pad] = numbered.get(pad.pad) as number;
    return map;
  }

  return mapByNumber(pads, pins);
}

function mapByNumber(pads: ImportedPad[], pins: PinInfo[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const pad of pads) {
    const n = Number(pad.pad);
    if (/^\d+$/.test(pad.pad) && n >= 1 && n <= pins.length) map[pad.pad] = n;
  }
  return map;
}

// A saved part can have spare pins (some netlists omit unused pads), but every known pad must
// have a distinct pin. Free-form modules number pins in the order the user chose, independently
// of their labels and locations. Parts in a named package still use its usual name matching.
export function customPadMap(pads: ImportedPad[], pins: PinInfo[], numbered: boolean, polarizedPads?: [string, string]): Record<string, number> | undefined {
  if (!pads.length || pads.length > pins.length) return undefined;
  const map = numbered ? mapByNumber(pads, pins) : mapPads(pads, pins, {polarizedPads});
  // A nonnumeric pad (A1, B2, ...) may be a pin label itself. Fall back to the
  // signal name only if unambiguous. Never let that reorder the numbered pads.
  if (numbered) {
    for (const {pad, name} of pads) {
      if (/^\d+$/.test(pad)) continue;
      const matching = (label: string) => pins.filter(pin => pin.label?.toUpperCase() === label.toUpperCase());
      let found = matching(pad);
      if (!found.length && name) found = matching(name);
      if (found.length !== 1) return undefined;
      map[pad] = found[0].pin;
    }
  }
  const assigned = pads.map(({pad}) => map[pad]);
  return assigned.every(Number.isInteger) && new Set(assigned).size === pads.length ? map : undefined;
}

// The editor turns a header by swapping rows and columns. Follow the same renumbering
// as transposePlannedBlock() when the netlist is imported again.
export function turnedBlockPads(pads: ImportedPad[], pins: PinInfo[], rows: number, cols: number) {
  const map = mapByNumber(pads, pins);
  for (const pad of Object.keys(map)) map[pad] = transposedPinNumber(map[pad], rows, cols);
  return map;
}
