import type {SchematicPart} from "./netlist";
import type {NetlistFormat, NetlistRead} from "./netlist-format";
import type {RequiredPart} from "../project-file/requirements";
import type {ProjectFile} from "../project-file/project-file";
import {PartPins, partPins} from "../project-file/pin-positions";
import {COMPONENT_DEFINITIONS, sameSortOfPart} from "../parts/component-definitions";
import {ADVANCED_COMPONENT_DEFINITIONS} from "../parts/advanced-component-definitions";
import {IC_DEFINITIONS} from "../parts/ic-definitions";
import {
  advancedChoice, blockChoice, catalogChipChoice, fallbackSuggestion, ImportedPad, madeChipChoice, madeRowChoice, ON_BOARD,
  PartChoice, PartFacts, SKIP, standardChoice,
} from "./part-choices";
import {requiredPartPins} from "./part-pins";

// Each part of a schematic's netlist matched to a part here: by the format's own rules (its
// program's names for footprints and symbols, NetlistFormat.suggest), else the shared ones
// (part-choices.ts's fallbackSuggestion). A part the board already has, by its ref, is used as it
// is. The import dialog shows the matches, and partChoices() what else each could be.

export interface PartImport {
  ref: string;
  value: string;
  // Its footprint and symbol as the program writes them: "Package_DIP:DIP-8_W7.62mm", "Device:R".
  footprint?: string;
  symbol?: string;
  pads: ImportedPad[];
  // The part on the board with the same ref, used as it is.
  onBoard?: {ref: string; name: string};
  suggested: PartChoice;
  // False for a guess from little to go on (its ref's letters, how many pads), worth a look.
  sure: boolean;
  // Why it's left out, or something to know about the match.
  note?: string;
  // What's known of it, for the other choices.
  facts: PartFacts;
}

const natural = (a: string, b: string) => a.localeCompare(b, undefined, {numeric: true});

const joined = (library: string | undefined, name: string | undefined) =>
  library || name ? (library ? `${library}:${name ?? ""}` : name) : undefined;

function factsOf(part: SchematicPart, pads: ImportedPad[], format: NetlistFormat): PartFacts {
  const fp = (part.footprint ?? "").toLowerCase();
  return {
    part, pads,
    fpLib: (part.footprintLibrary ?? "").toLowerCase(),
    fp,
    sym: (part.symbol ?? "").toLowerCase(),
    text: [part.value, part.symbol, part.description, joined(part.footprintLibrary, part.footprint)].filter(Boolean).join(" ").toLowerCase(),
    prefix: (part.ref.match(/^[A-Za-z]+/)?.[0] ?? "").toUpperCase(),
    count: pads.length,
    pins: Math.max(pads.length, format.footprintPins?.(fp) ?? 0),
  };
}

export function matchParts({format, netlist}: NetlistRead, project?: ProjectFile): PartImport[] {
  const padsOf = new Map<string, Map<string, ImportedPad>>();
  for (const net of netlist.nets) {
    for (const node of net.nodes) {
      const pads = padsOf.get(node.ref) ?? new Map<string, ImportedPad>();
      padsOf.set(node.ref, pads);
      const known = pads.get(node.pad);
      pads.set(node.pad, {
        pad: node.pad,
        ...(known?.name ?? node.name ? {name: known?.name ?? node.name} : {}),
        unconnected: (known?.unconnected ?? true) && (net.nodes.length === 1 || !!node.noConnect),
      });
    }
  }
  const board = new Map((project ? partPins(project) : []).map(part => [part.ref.toUpperCase(), part]));
  return netlist.parts.map(part => {
    const pads = padsOf.get(part.ref) ?? new Map<string, ImportedPad>();
    // A pin of the symbol on no net (some netlists leave them out) is still a pad.
    for (const pin of part.pins) {
      if (!pads.has(pin.pad)) pads.set(pin.pad, {pad: pin.pad, ...(pin.name ? {name: pin.name} : {}), unconnected: true});
      else if (pin.name && !pads.get(pin.pad)?.name) pads.set(pin.pad, {...pads.get(pin.pad) as ImportedPad, name: pin.name});
    }
    const facts = factsOf(part, [...pads.values()].sort((a, b) => natural(a.pad, b.pad)), format);
    const suggestion = format.suggest(facts) ?? fallbackSuggestion(facts);
    const sameRef = board.get(part.ref.toUpperCase());
    // The board's part with the schematic's ref is this one only if it could be: else it's another
    // part that happens to have the ref, and the schematic's is placed beside it under a ref of its own.
    const boardPart = sameRef && couldBe(sameRef, suggestion.choice.part) ? sameRef : undefined;
    const {sure} = suggestion;
    const note = sameRef && !boardPart
      ? `The board's ${sameRef.ref} is another part, so this one is placed as a new part.`
      // What's said of the match is about the part it would place, not a surface-mount one here already.
      : boardPart?.side === "bottom" ? undefined : suggestion.note;
    const choice = boardPart && suggestion.choice.part ? ON_BOARD : suggestion.choice;
    const footprint = joined(part.footprintLibrary, part.footprint);
    const symbol = part.symbolLibrary || part.symbol ? `${part.symbolLibrary ?? ""}:${part.symbol ?? ""}` : undefined;
    return {
      ref: part.ref,
      value: part.value,
      ...(footprint ? {footprint} : {}),
      ...(symbol ? {symbol} : {}),
      pads: facts.pads,
      ...(boardPart ? {onBoard: {ref: boardPart.ref, name: boardPart.part}} : {}),
      suggested: choice,
      sure,
      ...(note ? {note} : {}),
      facts,
    };
  });
}

// Whether the board's part could be the part the schematic's is matched to: the same kind, with as
// many pins, and for a two-lead part the same sort (a resistor isn't a capacitor).
function couldBe(boardPart: PartPins, part: RequiredPart | undefined): boolean {
  if (!part || boardPart.kind !== part.kind || boardPart.pins.length !== requiredPartPins(part).length) return false;
  if (part.kind !== "standard-component") return true;
  return sameSortOfPart(boardPart.part, part.definitionId);
}

// Every choice offered for a part: what it was matched to first, then parts made from its pads,
// then the catalog's parts with as many pins, then leaving it out.
export function partChoices(imported: PartImport): PartChoice[] {
  if (imported.onBoard) return [ON_BOARD, SKIP];
  const f = imported.facts;
  const choices: PartChoice[] = [];
  const add = (choice: PartChoice | undefined) => {
    if (choice && !choices.some(c => c.key === choice.key)) choices.push(choice);
  };
  if (imported.suggested.part) add(imported.suggested);
  add(madeChipChoice(f));
  add(madeRowChoice(f));
  if (f.pins > 1) add(blockChoice("header-pins", 1, f.pins, "made"));
  if (f.pins <= 2) for (const def of COMPONENT_DEFINITIONS) add(standardChoice(f, def, "two-lead"));
  for (const def of ADVANCED_COMPONENT_DEFINITIONS) {
    if (!def.gridSizable && def.pinOffsets.length === f.pins) add(advancedChoice(f, def.id, "parts"));
  }
  for (const def of IC_DEFINITIONS) if (def.heightPin * 2 === f.pins) add(catalogChipChoice(def, "chips"));
  add(SKIP);
  return choices;
}
