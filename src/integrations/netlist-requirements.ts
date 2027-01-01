import type {NetlistRead} from "./netlist-format";
import {importBoard, PartImport} from "./match-parts";
import type {PartChoice} from "./part-choices";
import type {ProjectFile} from "../project-file/project-file";
import {CircuitRequirements, includeRequiredComponents, RequiredComponent, RequiredNet, RequiredPin, requiredPinKey} from "../project-file/requirements";
import {placedPartPlan, requiredPartName} from "../project-file/part-plans";
import {componentId} from "../project-file/component-ids";
import {BoardRefs, isValidRef} from "../project-file/part-refs";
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
  // The actual pin assignment behind each row of the preview, including reused parts.
  padMaps: Map<string, {component: RequiredComponent; map: Record<string, number>}>;
  nets: number;
  // Pads whose connections couldn't come through ("Q1.4"): the part chosen has no pin for them.
  lost: string[];
}

const natural = (a: string, b: string) => a.localeCompare(b, undefined, {numeric: true});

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
  const {inventory, placed, board} = importBoard(project);
  const polarizedPads = format.polarizedPads;

  const components: RequiredComponent[] = [];
  const padMaps: NetlistImportResult["padMaps"] = new Map();
  // Reserve the schematic's own refs before numbering collisions. Replacing an unrelated
  // U1 must not claim U2 when U2 is another part later in the file.
  const refs = new BoardRefs(board.keys());
  const reserved = new Set<string>();
  for (const {ref, suggested} of imports) {
    if ((picks[ref] ?? suggested).part && refs.claim(ref)) reserved.add(ref);
  }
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
      const component = {id, ref: boardPart.ref, name: boardPart.part, pins, part: placedPartPlan(boardEntry)};
      components.push(component);
      padMaps.set(imported.ref, {component, map: pick.pads ?? mapPads(imported.pads, pins, {definitionId, chip: boardPart.kind === "ic", polarizedPads})});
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
    const ref = reserved.has(imported.ref) || refs.claim(wanted) ? wanted : refs.claimNext(wanted.match(/^[A-Za-z]{1,10}/)?.[0] ?? "X");
    const component = {id, ref, name: requiredPartName(pick.part).slice(0, 200), pins, part: pick.part};
    components.push(component);
    toPlace++;
    padMaps.set(imported.ref, {component, map: pick.pads ?? mapPads(imported.pads, pins, {definitionId, chip: pick.part.kind === "ic", polarizedPads})});
  }

  const nets: RequiredNet[] = [];
  const unusedPins = new Map<string, RequiredPin>();
  const assigned = new Set<string>();
  const lost = new Set<string>();
  for (const net of netlist.nets) {
    const pins: RequiredPin[] = [];
    const seen = new Set<string>();
    for (const node of net.nodes) {
      const part = padMaps.get(node.ref);
      if (!part) continue;
      const pin = part.map[node.pad];
      if (!Number.isInteger(pin)) {
        if (net.nodes.length > 1) lost.add(`${node.ref}.${node.pad}`);
        continue;
      }
      const key = requiredPinKey({componentId: part.component.id, pin});
      if (net.nodes.length === 1 || node.noConnect) {
        unusedPins.set(key, {componentId: part.component.id, pin});
        continue;
      }
      if (seen.has(key)) continue;
      seen.add(key);
      // Two of the schematic's nets on one pin here (two pads on one pin): the first keeps it.
      if (assigned.has(key)) {
        lost.add(`${node.ref}.${node.pad}`);
        continue;
      }
      pins.push({componentId: part.component.id, pin});
    }
    if (pins.length > 1) {
      for (const pin of pins) assigned.add(requiredPinKey(pin));
      const name = format.netName(net.name);
      nets.push({id: `net-${nets.length + 1}`, ...(name ? {name} : {}), pins});
    }
  }
  const unused = [...unusedPins.values()].filter(pin => !assigned.has(requiredPinKey(pin)));

  const requirements = includeRequiredComponents({validate: true, components, nets, unused}, inventory);
  return {
    requirements, toPlace, onBoard, leftOut, padMaps, nets: nets.length,
    lost: [...lost].sort(natural),
  };
}
