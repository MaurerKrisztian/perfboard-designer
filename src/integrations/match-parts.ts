import type {SchematicPart} from "./netlist";
import type {NetlistFormat, NetlistRead} from "./netlist-format";
import type {RequiredPart} from "../project-file/requirements";
import type {PartsLibrary} from "../project-file/parts-library";
import type {PlacedEntry} from "../project-file/part-plans";
import {projectParts} from "../project-file/layouts";
import type {ProjectFile} from "../project-file/project-file";
import {PartPins, partPins} from "../project-file/pin-positions";
import {COMPONENT_DEFINITIONS, sameSortOfPart} from "../parts/component-definitions";
import {ADVANCED_COMPONENT_DEFINITIONS} from "../parts/advanced-component-definitions";
import {CATALOG_ICS} from "../parts/ic-definitions";
import {
  advancedChoice, blockChoice, catalogChipChoice, fallbackSuggestion, ImportedPad, libraryChoices, madeChipChoice, madeRowChoice, ON_BOARD,
  PartChoice, PartFacts, SKIP, standardChoice,
} from "./part-choices";
import {customPadMap, requiredPartPins, turnedBlockPads} from "./part-pins";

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
  onBoard?: {ref: string; name: string; choice: PartChoice};
  customChoices: PartChoice[];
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

// A netlist describes one circuit shared by both layouts. Count twins once, keeping the
// soldered package when its breadboard counterpart is a through-hole substitute.
export function importBoard(project?: ProjectFile) {
  const inventory: Pick<ProjectFile, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents"> = {
    placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [],
  };
  const placed = new Map<string, PlacedEntry>();
  if (project) {
    for (const part of projectParts(project).values()) {
      placed.set(part.entry.ref.toUpperCase(), part);
      if (part.kind === "ic") inventory.placedIcs.push(part.entry);
      else if (part.kind === "standard-component") inventory.placedStandardComponents.push(part.entry);
      else inventory.placedAdvancedComponents.push(part.entry);
    }
  }
  const board = new Map(partPins(inventory).map(part => [part.ref.toUpperCase(), part]));
  return {inventory, placed, board};
}

export function matchParts(
  {format, netlist}: NetlistRead, project?: ProjectFile,
  library?: Pick<PartsLibrary, "customParts" | "customIcs">,
): PartImport[] {
  const {placed, board} = importBoard(project);
  const catalog = library ? libraryChoices(library).map(choice => ({
    choice, pins: requiredPartPins(choice.part),
    numbered: choice.part.kind !== "advanced-component" || !choice.part.custom?.shape,
  })) : [];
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
    const customChoices = catalog.flatMap(({choice, pins, numbered}) => {
      if (pins.length < facts.pins) return [];
      const map = customPadMap(facts.pads, pins, numbered, format.polarizedPads);
      return map ? [{...choice, pads: map}] : [];
    });

    const entry = placed.get(part.ref.toUpperCase());
    const reuse = sameRef && entry && suggestion.choice.part &&
      boardChoice(sameRef, entry, suggestion.choice.part, facts, format);
    const onBoard = sameRef && reuse ? {ref: sameRef.ref, name: sameRef.part, choice: reuse} : undefined;
    let {choice, sure, note} = suggestion;
    if (sameRef && onBoard) {
      if (onBoard.choice.pads && sameRef.pins.length > facts.pins) {
        sure = false;
        note = `The existing ${sameRef.ref} has extra pins. Choose Reuse to keep it.`;
      } else {
        choice = onBoard.choice;
        if (onBoard.choice.pads || sameRef.side === "bottom") note = undefined;
      }
    } else if (sameRef && suggestion.choice.part) {
      note = `The existing ${sameRef.ref} has a different part type or incompatible pins.`;
    }
    const footprint = joined(part.footprintLibrary, part.footprint);
    const symbol = part.symbolLibrary || part.symbol ? `${part.symbolLibrary ?? ""}:${part.symbol ?? ""}` : undefined;
    return {
      ref: part.ref,
      value: part.value,
      ...(footprint ? {footprint} : {}),
      ...(symbol ? {symbol} : {}),
      pads: facts.pads,
      ...(onBoard ? {onBoard} : {}),
      customChoices,
      suggested: choice,
      sure,
      ...(note ? {note} : {}),
      facts,
    };
  });
}

// A module may look like a DIP in the schematic. Check its actual pins, even if its catalog
// entry has since changed or disappeared. Other parts must agree in kind and pin count.
function boardChoice(board: PartPins, entry: PlacedEntry, plan: RequiredPart, facts: PartFacts, format: NetlistFormat): PartChoice | undefined {
  const advanced = entry.kind === "advanced-component" ? entry.entry : undefined;
  const customIc = entry.kind === "ic" && (entry.entry.category === "ics.custom" || entry.entry.category === "modules.custom");
  if (advanced?.custom || customIc) {
    if (board.pins.length < facts.pins) return undefined;
    const pads = customPadMap(facts.pads, board.pins, !advanced?.custom?.shape, format.polarizedPads);
    return pads ? {...ON_BOARD, pads} : undefined;
  }
  if (board.kind !== plan.kind || board.pins.length !== requiredPartPins(plan).length) return undefined;
  if (plan.kind === "standard-component" && !sameSortOfPart(board.part, plan.definitionId)) return undefined;
  if (advanced && plan.kind === "advanced-component" && plan.rows && plan.cols && plan.rows !== plan.cols &&
      plan.rows === advanced.cols && plan.cols === advanced.rows) {
    return {...ON_BOARD, pads: turnedBlockPads(facts.pads, board.pins, plan.rows, plan.cols)};
  }
  return ON_BOARD;
}

// A shortcut, never an automatic substitution. Several catalog entries may share a name.
export function customSuggestion(part: PartImport): {choice: PartChoice; byName: boolean} | undefined {
  if (part.onBoard || !part.suggested.part) return undefined;
  const key = (name: string) => name.trim().toLowerCase().replace(/[ _-]/g, "");
  const names = [part.facts.part.footprint, part.facts.part.symbol, part.value].map(name => key(name ?? "")).filter(Boolean);
  const matching = part.customChoices.filter(({part: plan}) => {
    const name = plan?.kind === "ic" ? plan.name : plan?.kind === "advanced-component" ? plan.custom?.name : undefined;
    return name && names.includes(key(name));
  });
  if (matching.length === 1) return {choice: matching[0], byName: true};
  if (matching.length || part.sure) return undefined;
  const sameSize = part.customChoices.filter(({part: plan}) => {
    const pins = plan?.kind === "ic" ? plan.heightPin * 2 : plan?.kind === "advanced-component" ? plan.custom?.pins.length : undefined;
    return pins === part.facts.pins;
  });
  return sameSize.length === 1 ? {choice: sameSize[0], byName: false} : undefined;
}

// Keep each ref's own pad mapping. Never overwrite another decision, including a remembered one.
export function matchingFootprintPicks(parts: PartImport[], source: PartImport, picks: Record<string, PartChoice>): Record<string, PartChoice> {
  const choice = picks[source.ref];
  if (!source.footprint || choice?.group !== "custom") return {};
  const others = parts.filter(part => part.footprint === source.footprint && !picks[part.ref]);
  return rememberedPicks(others, new Map([[source.footprint, choice.key]]));
}

// A remembered choice is a starting pick. Leave the normal suggestion available and give
// the board's own part and explicit exclusions precedence.
export function rememberedPicks(parts: PartImport[], remembered: ReadonlyMap<string, string>): Record<string, PartChoice> {
  const picks: Record<string, PartChoice> = {};
  for (const part of parts) {
    if (!part.footprint || part.onBoard || !part.suggested.part) continue;
    const key = remembered.get(part.footprint);
    const choice = part.customChoices.find(option => option.key === key);
    if (choice) picks[part.ref] = choice;
  }
  return picks;
}

// Every choice offered for a part: what it was matched to first, then parts made from its pads,
// then the catalog's parts with as many pins, then leaving it out.
export function partChoices(imported: PartImport): PartChoice[] {
  if (imported.suggested.key === "board") return [imported.suggested, ...imported.customChoices, SKIP];
  const f = imported.facts;
  const choices: PartChoice[] = [];
  const add = (choice: PartChoice | undefined) => {
    if (choice && !choices.some(c => c.key === choice.key)) choices.push(choice);
  };
  if (imported.suggested.part) add(imported.suggested);
  add(imported.onBoard?.choice);
  choices.push(...imported.customChoices);
  add(madeChipChoice(f));
  add(madeRowChoice(f));
  if (f.pins > 1) add(blockChoice("header-pins", 1, f.pins, "made"));
  if (f.pins <= 2) for (const def of COMPONENT_DEFINITIONS) add(standardChoice(f, def, "two-lead"));
  for (const def of ADVANCED_COMPONENT_DEFINITIONS) {
    if (!def.gridSizable && def.pinOffsets.length === f.pins) add(advancedChoice(f, def.id, "parts"));
  }
  for (const def of CATALOG_ICS) if (def.heightPin * 2 === f.pins) add(catalogChipChoice(def, "chips"));
  add(SKIP);
  return choices;
}
