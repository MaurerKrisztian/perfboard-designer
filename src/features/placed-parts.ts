import type {Part} from "../interfaces/placed-part.interface";
import type {ILine} from "../interfaces/line.interface";
import type {IChange} from "../interfaces/change.interface";
import {PartState} from "../state/PartState";
import {Canvas} from "../state/Canvas";
import {LineState} from "../state/LineState";
import {BuildState} from "../state/BuildState";
import {ViewState} from "../state/ViewState";
import {catchesClick} from "./part-see-through";
import {HistoryState} from "../state/HistoryState";
import {SelectionState} from "../state/SelectionState";
import {BoardRefs, refPrefixFor} from "../project-file/part-refs";
import {RequirementsState} from "../state/RequirementsState";
import {SchematicState} from "../state/SchematicState";
import {includeRequiredComponents} from "../project-file/requirements";
import {reportUsage} from "./analytics";
import {partRefusal} from "./off-board";
import {heldParts, projectRefsBesides} from "./layouts";
import {applyPartFacts, partFacts} from "./part-facts";

// Stacking group of each kind within PartState.parts.
const KIND_ORDER: Record<Part["kind"], number> = {"ic": 0, "standard-component": 1, "advanced-component": 2};

// Puts a part on the board, on top of the others of its kind. Records no history: for loading,
// undo/redo, and callers that record their own entry.
export function addToBoard(part: Part) {
  const rank = KIND_ORDER[part.kind];
  const index = PartState.parts.findIndex(p => KIND_ORDER[p.kind] > rank);
  PartState.parts.splice(index === -1 ? PartState.parts.length : index, 0, part);
}

// Takes a part off the board, dropping it from the selection. Records no history. Returns false
// if it wasn't on the board.
export function takeOffBoard(part: Part): boolean {
  SelectionState.forget({part});
  const index = PartState.parts.indexOf(part);
  if (index < 0) return false;
  PartState.parts.splice(index, 1);
  return true;
}

// The lowest free ref for its kind, or `wanted` (a required part's own, from a schematic) when
// it's free. The schematic's symbols keep theirs for the parts they'll place: only a part's own
// symbol's is free for it.
function giveRef(part: Part, wanted?: string) {
  const symbols = (SchematicState.current?.symbols ?? []).filter(symbol => symbol.id !== part.instanceId);
  // Every part's on both layouts, but the same part's on the other (it shares its ref).
  const refs = new BoardRefs([...projectRefsBesides(part.instanceId), ...symbols.map(symbol => symbol.ref)]);
  part.ref = wanted && refs.claim(wanted) ? wanted : refs.claimNext(refPrefixFor(part));
}

// New parts join the circuit requirements' inventory (when there are requirements), as the
// change that does it; undefined when there's nothing to change. Not while there's a schematic,
// whose requirements are its own: a part placed that isn't in it is the schematic panel's to add.
// Each new one is required as placed (its plan), so the other layout lists it to place, and taken
// off this one it's listed here again until it's forgotten.
function requireParts(parts: Part[]): IChange | undefined {
  const before = RequirementsState.current;
  if (!before || !parts.length || SchematicState.current) return undefined;
  const next = includeRequiredComponents(before, {
    placedIcs: parts.flatMap(part => part.kind === "ic" ? [part.serialize()] : []),
    placedStandardComponents: parts.flatMap(part => part.kind === "standard-component" ? [part.serialize()] : []),
    placedAdvancedComponents: parts.flatMap(part => part.kind === "advanced-component" ? [part.serialize()] : []),
  });
  if (next === before) return undefined;
  RequirementsState.current = next;
  return {type: "set", kind: "requirements", from: before, to: next};
}

// Places a new part as one undoable step, and selects it. Refused (false) where it would sit across
// the board's edge, some pins on it and some off (off-board.ts). `ref`: the ref it should have,
// when it's free (a part from the To place list keeps its schematic's).
export function placePart(part: Part, ref?: string): boolean {
  if (partRefusal(part)) return false;
  const twin = heldParts().find(other => other.instanceId === part.instanceId && other.kind === part.kind);
  if (twin) applyPartFacts(part, partFacts(twin));
  giveRef(part, twin?.ref ?? ref);
  addToBoard(part);
  SelectionState.current = {kind: "part", part};
  const required = requireParts([part]);
  const added: IChange = {type: "add", kind: "part", part};
  HistoryState.record(required ? {type: "batch", kind: "batch", changes: [added, required]} : added);
  reportUsage({name: "place_part", part_id: catalogId(part)});
  return true;
}

// Places new parts the editor made for the board (the auto-placer's) as one undoable step, with
// `more` changes of the caller's in it (a stripboard's cuts), after those made `first` (breadboards
// added for them): each as placePart() places one, with its
// twin's facts from the other layout and the ref `refs` gives it when that's free (a planned part's),
// else the lowest free one for its kind. A part that would sit across the board's edge is left out.
// The step, or undefined when there was nothing to record, and the parts placed.
export function placeNewParts(parts: Part[], refs: (string | undefined)[], more: IChange[] = [], first: IChange[] = []): {change?: IChange; placed: Part[]} {
  const placed: Part[] = [];
  const changes: IChange[] = [...first];
  parts.forEach((part, i) => {
    if (partRefusal(part)) return;
    const twin = heldParts().find(other => other.instanceId === part.instanceId && other.kind === part.kind);
    if (twin) applyPartFacts(part, partFacts(twin));
    giveRef(part, twin?.ref ?? refs[i]);
    addToBoard(part);
    placed.push(part);
    changes.push({type: "add", kind: "part", part});
  });
  const required = requireParts(placed);
  if (required) changes.push(required);
  changes.push(...more);
  if (!changes.length) return {placed};
  const change: IChange = changes.length === 1 ? changes[0] : {type: "batch", kind: "batch", changes};
  HistoryState.record(change);
  return {change, placed};
}

// Which catalog entry a part was placed from, by its definition's id; a custom chip's id is made up
// in this browser, so all of them are "custom_ic".
const catalogId = (part: Part) => part.kind === "ic" ? part.definitionId ?? "custom_ic" : part.definitionId;

// Places new parts and wires (a paste) as one undoable step, each part with the lowest free ref
// for its kind, and selects them all.
export function placeItems(parts: Part[], lines: ILine[]) {
  const changes: IChange[] = [];
  for (const part of parts) {
    giveRef(part);
    addToBoard(part);
    changes.push({type: "add", kind: "part", part});
  }
  for (const line of lines) {
    LineState.lines.push(line);
    changes.push({type: "add", kind: "line", line});
  }
  const required = requireParts(parts);
  if (required) changes.push(required);
  if (!changes.length) return;
  HistoryState.record(changes.length === 1 ? changes[0] : {type: "batch", kind: "batch", changes});
  SelectionState.select(parts, lines);
}

// Removes a part as one undoable step. Returns false if it wasn't on the board.
export function removePart(part: Part): boolean {
  if (!takeOffBoard(part)) return false;
  HistoryState.record({type: "remove", kind: "part", part});
  return true;
}

// Whether a part is on the board's copper side: a surface-mount one, or a module or header mounted there.
function isOnCopperSide(part: Part): boolean {
  return part.layer === "solder-side"
    || (part.kind === "advanced-component" && part.mounting === "bottom" && !part.anchorDot.offBoard);
}

// Whether a part can be picked up from the side showing: in the solder side view only those on that
// side, as the rest are behind the board. Build mode, which only ticks parts off, takes them all.
export function isWithinReach(part: Part): boolean {
  return !ViewState.solderSide || BuildState.on || isOnCopperSide(part);
}

// Topmost placed part under a canvas point, optionally limited to the parts `accept` allows.
// Searches in reverse draw order (see drawBoard: the surface-mount parts on the copper side first,
// faded, then the under-board layer, then the layer over the wires, each in list order), so a click
// lands on the part that's visibly on top. At a
// point a pointer on the 3D board was mapped to, only the part seen there is found
// (Canvas.pointerMapper.seenPartAt): none seen from below the board, whose parts are on its other
// side, and none where the pointer is on the board beside a part. Likewise in the solder side view
// (isWithinReach).
export function findPartAt(x: number, y: number, accept?: (part: Part) => boolean): Part | undefined {
  const seen = Canvas.pointerMapper?.seenPartAt(x, y);
  return topPartAt(x, y, part => isWithinReach(part) && (!accept || accept(part)) && (!seen || part.ref === seen.ref));
}

// The flat board's own hit test, whatever a pointer on the 3D board sees there. A see-through part is
// found only by its pins and edge (part-see-through.ts), so what's under it is found instead.
export function topPartAt(x: number, y: number, accept?: (part: Part) => boolean): Part | undefined {
  for (const layer of ["over-wires", "under-board", "solder-side"] as const) {
    for (let i = PartState.parts.length - 1; i >= 0; i--) {
      const part = PartState.parts[i];
      if (part.layer === layer && part.containsPoint(x, y) && catchesClick(part, x, y) && (!accept || accept(part))) return part;
    }
  }
  return undefined;
}
