import type {NetlistRead} from "./netlist-format";
import type {PartImport} from "./match-parts";
import type {PartChoice} from "./part-choices";
import type {ProjectFile, SavedAdvancedComponent, SavedIc, SavedStandardComponent} from "../project-file/project-file";
import {CircuitRequirements, includeRequiredComponents, RequiredComponent, RequiredNet, RequiredPart, RequiredPin, requiredPinKey} from "../project-file/requirements";
import {partPins} from "../project-file/pin-positions";
import {componentId} from "../project-file/component-ids";
import {BoardRefs, isValidRef} from "../project-file/part-refs";
import {catalogDefinitionFor} from "../parts/custom-parts";
import {mapPads, requiredPartPins} from "./part-pins";

// A schematic's netlist as a board's required connections (src/project-file/requirements.ts), with
// each part matched (match-parts.ts) as picked: each part a required part to place (its
// RequiredPart, which the editor lists as To place), or the board's own part with its ref, its
// RequiredPart the part as it is, so it goes back to To place if it's taken off, and each net a
// required net between their pins, which the board is then held to and the ratsnest draws. The
// parts aren't put on the board. This is all an import gives the editor: requirements, as any
// board can have, so nothing past here knows where they came from.

export interface NetlistImportResult {
  requirements: CircuitRequirements;
  // Parts waiting to be placed, and the schematic's parts the board already has.
  toPlace: number;
  onBoard: number;
  leftOut: string[];
  nets: number;
  // Pads whose connections couldn't come through ("Q1.4"): the part chosen has no pin for them.
  lost: string[];
}

const natural = (a: string, b: string) => a.localeCompare(b, undefined, {numeric: true});

// What a part here is called in requirements, as requiredComponents() names a placed one.
function requiredName(part: RequiredPart): string {
  if (part.kind === "standard-component") return part.definitionId;
  if (part.kind === "ic") return part.name;
  return part.custom?.name ?? part.definitionId;
}

// A part on the board, as its entry in the project file.
type BoardEntry =
  | {kind: "ic"; entry: SavedIc}
  | {kind: "standard-component"; entry: SavedStandardComponent}
  | {kind: "advanced-component"; entry: SavedAdvancedComponent};

// What to place for a part the board has, should it be taken off: the part as it is (its value,
// colour, size, pin names), read back as read-project-file.ts reads a plan.
function boardPartPlan(placed: BoardEntry): RequiredPart {
  if (placed.kind === "standard-component") {
    const {definitionId, value, color} = placed.entry;
    return {kind: "standard-component", definitionId, ...(value ? {value} : {}), ...(color ? {color} : {})};
  }
  if (placed.kind === "ic") {
    const {name, widthPin, heightPin, rotation, pinDescription, category} = placed.entry;
    // A turned chip's entry has its size as placed; a plan has it unturned.
    const turned = rotation === 90 || rotation === 270;
    return {
      kind: "ic", name, widthPin: turned ? heightPin : widthPin, heightPin: turned ? widthPin : heightPin,
      pinDescription: {...pinDescription}, ...(category ? {category} : {}),
    };
  }
  const {definitionId, rotation, rows, cols, value, pinDescription, custom} = placed.entry;
  return {
    kind: "advanced-component", definitionId,
    ...(rotation ? {rotation} : {}),
    ...(catalogDefinitionFor({definitionId, custom})?.gridSizable ? {rows, cols} : {}),
    ...(value ? {value} : {}),
    ...(pinDescription ? {pinDescription: {...pinDescription}} : {}),
    ...(custom ? {custom} : {}),
  };
}

// A ref a part here can have: the schematic's, made to fit (a letter first, letters, digits, _ and -).
function usableRef(ref: string): string {
  if (isValidRef(ref)) return ref;
  const cleaned = ref.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 16);
  return isValidRef(cleaned) ? cleaned : `X${cleaned}`.slice(0, 16);
}

export function importRequirements(
  {format, netlist}: NetlistRead,
  imports: PartImport[],
  picks: Record<string, PartChoice>,
  project: ProjectFile,
): NetlistImportResult {
  // The board's parts by ref, which is unique on the board ignoring case.
  const placed = new Map<string, BoardEntry>();
  for (const entry of project.placedIcs) placed.set(entry.ref.toUpperCase(), {kind: "ic", entry});
  for (const entry of project.placedStandardComponents) placed.set(entry.ref.toUpperCase(), {kind: "standard-component", entry});
  for (const entry of project.placedAdvancedComponents) placed.set(entry.ref.toUpperCase(), {kind: "advanced-component", entry});
  const board = new Map(partPins(project).map(part => [part.ref.toUpperCase(), part]));
  const polarizedPads = format.polarizedPads;

  const components: RequiredComponent[] = [];
  const padMaps = new Map<string, {id: string; map: Record<string, number>}>();
  // Refs taken: the board's, and the new parts' as they're given theirs.
  const refs = new BoardRefs([...board.values()].map(part => part.ref));
  const leftOut: string[] = [];
  let toPlace = 0;
  let onBoard = 0;
  for (const imported of imports) {
    const pick = picks[imported.ref] ?? imported.suggested;
    const boardPart = pick.key === "board" ? board.get(imported.ref.toUpperCase()) : undefined;
    const boardEntry = boardPart && placed.get(imported.ref.toUpperCase());
    if (boardPart && boardEntry) {
      const id = boardEntry.entry.instanceId ?? boardEntry.entry.ref;
      const pins = boardPart.pins.map(({pin, label}) => ({pin, ...(label ? {label} : {})}));
      const definitionId = boardEntry.kind === "ic" ? undefined : boardEntry.entry.definitionId;
      components.push({id, ref: boardPart.ref, name: boardPart.part, pins, part: boardPartPlan(boardEntry)});
      padMaps.set(imported.ref, {id, map: mapPads(imported.pads, pins, {definitionId, chip: boardPart.kind === "ic", polarizedPads})});
      onBoard++;
      continue;
    }
    if (!pick.part) {
      leftOut.push(imported.ref);
      continue;
    }
    const pins = requiredPartPins(pick.part);
    if (!pins.length) {
      leftOut.push(imported.ref);
      continue;
    }
    const id = componentId();
    const definitionId = pick.part.kind === "ic" ? undefined : pick.part.definitionId;
    const wanted = usableRef(imported.ref);
    const ref = refs.claim(wanted) ? wanted : refs.claimNext(wanted.match(/^[A-Za-z]+/)?.[0] ?? "X");
    components.push({id, ref, name: requiredName(pick.part).slice(0, 200), pins, part: pick.part});
    toPlace++;
    padMaps.set(imported.ref, {id, map: pick.pads ?? mapPads(imported.pads, pins, {definitionId, chip: pick.part.kind === "ic", polarizedPads})});
  }

  const nets: RequiredNet[] = [];
  const unusedPins: RequiredPin[] = [];
  const assigned = new Set<string>();
  const lost = new Set<string>();
  for (const net of netlist.nets) {
    const pins: RequiredPin[] = [];
    for (const node of net.nodes) {
      const part = padMaps.get(node.ref);
      if (!part) continue;
      const pin = part.map[node.pad];
      if (pin === undefined) {
        if (net.nodes.length > 1) lost.add(`${node.ref}.${node.pad}`);
        continue;
      }
      const key = requiredPinKey({componentId: part.id, pin});
      if (pins.some(other => requiredPinKey(other) === key)) continue;
      // Two of the schematic's nets on one pin here (two pads on one pin): the first keeps it.
      if (assigned.has(key)) {
        lost.add(`${node.ref}.${node.pad}`);
        continue;
      }
      pins.push({componentId: part.id, pin});
    }
    if (pins.length > 1) {
      for (const pin of pins) assigned.add(requiredPinKey(pin));
      const name = format.netName(net.name);
      nets.push({id: `net-${nets.length + 1}`, ...(name ? {name} : {}), pins});
    } else if (pins.length === 1 && (net.nodes.length === 1 || net.nodes[0].noConnect)) {
      unusedPins.push(pins[0]);
    }
  }
  const unused = unusedPins.filter(pin => !assigned.has(requiredPinKey(pin)));

  const requirements = includeRequiredComponents({validate: true, components, nets, unused}, project);
  return {
    requirements, toPlace, onBoard, leftOut, nets: nets.length,
    lost: [...lost].sort(natural),
  };
}
