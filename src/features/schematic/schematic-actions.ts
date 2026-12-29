import {projectRefsBesides} from "../layouts";
import type {RequiredPart} from "../../project-file/requirements";
import type {Program} from "../../project-file/programs";
import {
  labelKey, SavedSchematic, SchematicLabel, SchematicPoint, SchematicSymbol, SchematicText, SymbolVariant,
} from "../../project-file/schematic/schematic-file";
import {
  deleteItems, itemKey, mirrorItems, moveSelection, nextSymbolRef, obscuresDrawing, refPrefixOf, rotateItems, SchematicItem, tidyWires, updateSymbols,
} from "../../project-file/schematic/schematic-edit";
import {componentId} from "../../project-file/component-ids";
import {placedEntries, placedPartPlan} from "../../project-file/part-plans";
import {boardLayoutParts} from "../../project-file/schematic/schematic-sources";
import {layoutSchematic} from "../../project-file/schematic/schematic-layout";
import {schematicBounds} from "../../board-render";
import type {Part} from "../../interfaces/placed-part.interface";
import {SchematicState} from "../../state/SchematicState";
import {PartState} from "../../state/PartState";
import {SelectionState} from "../../state/SelectionState";
import {requestRedraw} from "../redraw-request";
import {askConfirm, askText} from "../ask-dialog";
import {removePart} from "../placed-parts";
import {programOf, setProgram} from "../programs";
import {boardSnapshot} from "../project/save-project";
import {placeRequiredParts} from "../parts-to-place";
import {changeSchematic, tryLayout} from "./schematic-document";
import {armSymbol, finishWire, mirrorArmed, notifyBlockedMove, notifySchematic, setSchematicTool, turnArmed, wireStepBack} from "./schematic-tools";
import {cancelSchematicGesture} from "./schematic-input";
import {centreSchematicOn, refreshSchematicView} from "./schematic-view";
import {bringForward} from "./workspace";

// What's done to the schematic's selection and its items: delete, turn, mirror, move, copy and
// paste, edit (a symbol's properties, a label's name, words), and going between a symbol and its
// part on the board. Each change is one undoable step (schematic-document.ts).

const current = () => SchematicState.current;

export function selectedSymbols(): SchematicSymbol[] {
  const schematic = current();
  if (!schematic) return [];
  const ids = new Set(SchematicState.selected.flatMap(item => item.kind === "symbol" ? [item.id] : []));
  return schematic.symbols.filter(symbol => ids.has(symbol.id));
}

export function deleteSchematicItems(items: SchematicItem[]) {
  const schematic = current();
  if (!schematic || !items.length) return;
  changeSchematic(deleteItems(schematic, items), []);
}

export function deleteSchematicSelection() {
  deleteSchematicItems(SchematicState.selected);
}

// R: what's being placed, else the selection, a quarter turn (`clockwise`, else back).
export function rotateSchematic(clockwise = true) {
  if (turnArmed()) return;
  const schematic = current();
  const items = SchematicState.selected.filter(item => item.kind === "symbol" || item.kind === "label");
  if (!schematic || !items.length) return;
  const rotated = rotateItems(schematic, items, clockwise);
  if (rotated === schematic) return notifyBlockedMove();
  changeSchematic(rotated, items);
}

// X: what's being placed, else the selected symbols, mirrored left to right.
export function mirrorSchematic() {
  if (mirrorArmed()) return;
  const schematic = current();
  const items = SchematicState.selected.filter(item => item.kind === "symbol" || item.kind === "label");
  if (!schematic || !items.length) return;
  const mirrored = mirrorItems(schematic, items);
  if (mirrored === schematic) return notifyBlockedMove();
  changeSchematic(mirrored, items);
}

// The arrow keys: the selection a grid step that way.
export function nudgeSchematic(dx: number, dy: number) {
  const schematic = current();
  if (!schematic || !SchematicState.selected.length) return;
  const moved = moveSelection(schematic, SchematicState.selected, dx, dy);
  if (moved.schematic === schematic) return notifyBlockedMove();
  changeSchematic(moved.schematic, moved.selected);
}

export function canNudgeSchematic(): boolean {
  return SchematicState.tool.kind === "select" && SchematicState.selected.length > 0;
}

export function selectAllSchematic() {
  const schematic = current();
  if (!schematic) return;
  SchematicState.tool = {kind: "select"};
  SchematicState.selected = [
    ...schematic.symbols.map(symbol => ({kind: "symbol" as const, id: symbol.id})),
    ...schematic.wires.map((_, index) => ({kind: "wire" as const, index})),
    ...schematic.labels.map((_, index) => ({kind: "label" as const, index})),
    ...schematic.noConnects.map((_, index) => ({kind: "no-connect" as const, index})),
    ...schematic.texts.map((_, index) => ({kind: "text" as const, index})),
  ];
  requestRedraw();
}

// Escape: a drag dropped, the wire's last leg taken back, the tool put down, else the selection or
// the lit net cleared. False when there was nothing to step back from.
export function stepBackSchematic(): boolean {
  if (cancelSchematicGesture()) return true;
  if (wireStepBack()) return true;
  if (SchematicState.tool.kind !== "select") {
    setSchematicTool({kind: "select"});
    return true;
  }
  if (SchematicState.selected.length) {
    SchematicState.selected = [];
    requestRedraw();
    return true;
  }
  if (SchematicState.highlight) {
    SchematicState.highlight = undefined;
    requestRedraw();
    return true;
  }
  return false;
}

// Enter: the wire being drawn ends where it was last clicked.
export function finishSchematicTool() {
  finishWire();
}

// What's copied: the items, as they were, kept apart from the schematic (pasting makes new parts).
interface Copied {
  symbols: SchematicSymbol[];
  wires: SavedSchematic["wires"];
  labels: SchematicLabel[];
  noConnects: SchematicPoint[];
  texts: SchematicText[];
  // Their top-left corner, which a paste puts at the pointer.
  at: SchematicPoint;
  // Each symbol's program, by its id, for a microcontroller that has one.
  programs: ReadonlyMap<string, Program>;
}

let copied: Copied | undefined;

export function canCopySchematic(): boolean {
  return SchematicState.selected.length > 0;
}

export function hasSchematicCopy(): boolean {
  return !!copied;
}

function copyOf(schematic: SavedSchematic, items: SchematicItem[]): Copied | undefined {
  const keys = new Set(items.map(itemKey));
  const picked = <T>(list: T[], kind: SchematicItem["kind"]) => list.filter((_, index) => keys.has(itemKey({kind, index} as SchematicItem)));
  const part: SavedSchematic = {
    symbols: schematic.symbols.filter(symbol => keys.has(itemKey({kind: "symbol", id: symbol.id}))),
    wires: picked(schematic.wires, "wire"),
    labels: picked(schematic.labels, "label"),
    noConnects: picked(schematic.noConnects, "no-connect"),
    texts: picked(schematic.texts, "text"),
  };
  const bounds = schematicBounds(part);
  if (!bounds) return undefined;
  const programs = new Map(part.symbols.flatMap(({id}): [string, Program][] => {
    const program = programOf(id);
    return program ? [[id, program]] : [];
  }));
  return {...part, at: [Math.floor(bounds.x), Math.floor(bounds.y)], programs};
}

export function copySchematic() {
  const schematic = current();
  if (schematic) copied = copyOf(schematic, SchematicState.selected) ?? copied;
}

export function cutSchematic() {
  copySchematic();
  deleteSchematicSelection();
}

// Puts a copy down with its top-left corner at `at`, each symbol a new part with the next free
// ref, selected.
function pasteAt(what: Copied, at: SchematicPoint) {
  const schematic = current();
  if (!schematic) return;
  const [dx, dy] = [at[0] - what.at[0], at[1] - what.at[1]];
  const shift = (p: SchematicPoint): SchematicPoint => [p[0] + dx, p[1] + dy];
  const boardRefs = projectRefsBesides();
  let next = schematic;
  const added: SchematicItem[] = [];
  const loaded: [string, Program][] = [];
  for (const symbol of what.symbols) {
    const ref = nextSymbolRef(next, boardRefs, refPrefixOf(symbol.part));
    const copy: SchematicSymbol = {...symbol, id: componentId(), ref, at: shift(symbol.at)};
    delete copy.locked;
    const program = what.programs.get(symbol.id);
    if (program) loaded.push([copy.id, program]);
    next = {...next, symbols: [...next.symbols, copy]};
    added.push({kind: "symbol", id: copy.id});
  }
  const wires = what.wires.map(wire => ({from: shift(wire.from), to: shift(wire.to)}));
  added.push(...wires.map((_, i) => ({kind: "wire" as const, index: next.wires.length + i})));
  added.push(...what.labels.map((_, i) => ({kind: "label" as const, index: next.labels.length + i})));
  added.push(...what.noConnects.map((_, i) => ({kind: "no-connect" as const, index: next.noConnects.length + i})));
  added.push(...what.texts.map((_, i) => ({kind: "text" as const, index: next.texts.length + i})));
  next = {
    ...next,
    wires: [...next.wires, ...wires],
    labels: [...next.labels, ...what.labels.map(label => ({...label, at: shift(label.at)}))],
    noConnects: [...next.noConnects, ...what.noConnects.map(shift)],
    texts: [...next.texts, ...what.texts.map(text => ({...text, at: shift(text.at)}))],
  };
  if (obscuresDrawing(schematic, {symbols: next.symbols.slice(schematic.symbols.length), wires})) {
    notifySchematic("This copy would cover a part or wire. Choose a clear space.");
    return;
  }
  setSchematicTool({kind: "select"});
  // Merged wires renumber the list: only the symbols and the rest stay selected then.
  const tidy = tidyWires(next);
  changeSchematic(tidy, tidy === next ? added : added.filter(item => item.kind !== "wire"));
  for (const [id, program] of loaded) setProgram(id, program);
}

// The preview and the eventual placement use the same anchor. Esc simply discards the tool.
function previewCopy(what: Copied) {
  setSchematicTool({kind: "paste", drawing: what, at: what.at, programs: what.programs});
}

export function pasteSchematic() {
  if (copied && current()) previewCopy(copied);
}

export function duplicateSchematic() {
  const schematic = current();
  const what = schematic && copyOf(schematic, SchematicState.selected);
  if (what) previewCopy(what);
}

export function commitPaste(at: SchematicPoint) {
  const tool = SchematicState.tool;
  if (tool.kind !== "paste") return;
  pasteAt({...tool.drawing, at: tool.at, programs: tool.programs}, at);
}

// Asks for a symbol to be edited: the UI's symbol dialog opens for SchematicState.editing.
export function editSymbol(id: string) {
  SchematicState.editing = id;
  requestRedraw();
}

export function stopEditingSymbol() {
  SchematicState.editing = undefined;
  requestRedraw();
}

// A double click: a symbol's properties, a label's name or the words, to change.
export async function editSchematicItem(item: SchematicItem) {
  if (item.kind === "symbol") editSymbol(item.id);
  else if (item.kind === "label") await renameLabel(item.index);
  else if (item.kind === "text") await editText(item.index);
}

export async function renameLabel(index: number) {
  const label = current()?.labels[index];
  if (!label) return;
  const what = label.kind === "net" ? "Net label" : label.kind === "power" ? "Power port" : "Ground";
  const sameName = (other: SchematicLabel) => labelKey(other.name) === labelKey(label.name);
  const count = current()?.labels.filter(sameName).length ?? 0;
  let all = count > 1;
  const name = await askText({
    title: `${what} name`,
    message: all ? "Clear the checkbox to rename only this label and separate it from the others." : "Labels with the same name are joined, wherever they are.",
    ...(all ? {option: {label: `Rename the entire net (${count} labels)`, checked: true, onChange: (checked: boolean) => { all = checked; }}} : {}),
    value: label.name,
    check: text => !text.trim() ? "It needs a name." : text.trim().length > 40 ? "That's longer than 40 characters." : undefined,
  });
  const schematic = current();
  if (name === null || !schematic?.labels[index]) return;
  const renamed = name.trim().replace(/\s+/g, " ");
  if (renamed === label.name) return;
  if (labelKey(renamed) !== labelKey(label.name) && schematic.labels.some(item => labelKey(item.name) === labelKey(renamed))
    && !await askConfirm("Join existing net?", `The name ${renamed} is already in use. Renaming will connect to that net.`, "Join net")) return;
  if (current() !== schematic) return;
  const labels = schematic.labels.map((item, i) => (all ? sameName(item) : i === index) ? {...item, name: renamed} : item);
  changeSchematic({...schematic, labels}, [{kind: "label", index}]);
}

export async function editText(index: number) {
  const text = current()?.texts[index];
  if (!text) return;
  const value = await askText({title: "Text on the schematic", value: text.text,
    check: words => words.trim().length > 500 ? "That's longer than 500 characters." : undefined});
  const schematic = current();
  if (value === null || !schematic?.texts[index]) return;
  if (!value.trim()) {
    changeSchematic(deleteItems(schematic, [{kind: "text", index}]), []);
    return;
  }
  changeSchematic({...schematic, texts: schematic.texts.map((item, i) => i === index ? {...item, text: value.trim()} : item)}, [{kind: "text", index}]);
}

// Whether `ref` is free for the symbol `id`: no other symbol has it, nor a board part but its own.
export function refFreeFor(id: string, ref: string): boolean {
  const key = ref.trim().toUpperCase();
  const schematic = current();
  return !schematic?.symbols.some(symbol => symbol.id !== id && symbol.ref.toUpperCase() === key)
    && !projectRefsBesides(id).some(ref => ref.toUpperCase() === key);
}

// The symbol dialog's changes: its ref, its part (value, colour, pin names, a pin block's size)
// and a transistor's kind, one undoable step with its part on the board.
export function updateSymbol(id: string, change: {ref?: string; part?: RequiredPart; variant?: SymbolVariant | null}) {
  const schematic = current();
  const symbol = schematic?.symbols.find(item => item.id === id);
  if (!schematic || !symbol) return;
  const {variant, ...rest} = symbol;
  const updated: SchematicSymbol = {
    ...rest,
    ...(change.ref ? {ref: change.ref.trim()} : {}),
    ...(change.part ? {part: change.part} : {}),
    ...(change.variant === null ? {} : change.variant ? {variant: change.variant} : variant ? {variant} : {}),
  };
  const symbols = schematic.symbols.map(item => item.id === id ? updated : item);
  const next = updateSymbols(schematic, symbols);
  if (next === schematic) return false;
  changeSchematic(next);
  return true;
}

// The part placed for a symbol, if it's on the board.
export function boardPartOf(id: string): Part | undefined {
  return PartState.parts.find(part => part.instanceId === id);
}

// Goes to the board to place the symbol's part there (its To place entry armed).
export function placeSymbolOnBoard(id: string) {
  bringForward("board");
  placeRequiredParts(id);
}

// Goes to the board with the symbol's part selected.
export function showSymbolOnBoard(id: string) {
  const part = boardPartOf(id);
  if (!part) return;
  bringForward("board");
  SelectionState.select([part], []);
  requestRedraw();
}

// Goes to the schematic with the symbols of these board parts selected and in view.
export function showPartsInSchematic(parts: Part[]) {
  const schematic = current();
  if (!schematic) return;
  const ids = new Set(parts.map(part => part.instanceId));
  const symbols = schematic.symbols.filter(symbol => ids.has(symbol.id));
  bringForward("schematic");
  SchematicState.tool = {kind: "select"};
  SchematicState.selected = symbols.map(symbol => ({kind: "symbol", id: symbol.id}));
  if (symbols[0]) centreSchematicOn(symbols[0].at);
  requestRedraw();
}

// The parts on the board that the schematic doesn't have.
export function boardOnlyParts(): Part[] {
  const schematic = current();
  if (!schematic) return [];
  const ids = new Set(schematic.symbols.map(symbol => symbol.id));
  return PartState.parts.filter(part => !ids.has(part.instanceId) && (part.kind !== "advanced-component" || part.getDefinition()?.pinOffsets.length));
}

// Arms a symbol for a board part the schematic doesn't have, to put down where it's clicked.
export function addBoardPartToSchematic(part: Part) {
  const entry = placedEntries(boardSnapshot()).get(part.instanceId);
  if (!entry) return;
  bringForward("schematic");
  void armSymbol(placedPartPlan(entry), {id: part.instanceId, ref: part.ref});
}

// Every board part the schematic doesn't have, as symbols in a row below the drawing, to wire.
export function addBoardPartsToSchematic() {
  const schematic = current();
  if (!schematic) return;
  const ids = new Set(schematic.symbols.map(symbol => symbol.id));
  const parts = boardLayoutParts(boardSnapshot()).filter(part => !ids.has(part.id));
  if (!parts.length) return;
  const bounds = schematicBounds(schematic);
  const laid = tryLayout(() => layoutSchematic(parts, [], [], {origin: bounds ? [Math.floor(bounds.x), Math.ceil(bounds.y + bounds.h) + 3] : [4, 4]}));
  if (!laid) return;
  changeSchematic({...schematic, symbols: [...schematic.symbols, ...laid.symbols]}, laid.symbols.map(symbol => ({kind: "symbol", id: symbol.id})));
  bringForward("schematic");
}

// Deletes a board part the schematic doesn't have, after asking.
export async function deleteBoardOnlyPart(part: Part) {
  if (!await askConfirm(`Delete ${part.ref} from the board?`, "It isn't in the schematic. Undo brings it back.", "Delete", true)) return;
  removePart(part);
  requestRedraw();
}

// Lights up a net, a problem's places or a part in the schematic (the panel's), or puts the light
// out when it's lit already.
export function toggleSchematicHighlight(key: string, marks: NonNullable<typeof SchematicState.highlight>["marks"], centre?: SchematicPoint) {
  if (SchematicState.highlight?.key === key) {
    SchematicState.highlight = undefined;
  } else {
    SchematicState.highlight = {key, marks};
    if (centre) centreSchematicOn(centre);
  }
  refreshSchematicView();
  requestRedraw();
}

// The label names the schematic uses, each once, for the label dialogs' suggestions.
export function usedLabelNames(): string[] {
  const seen = new Map<string, string>();
  for (const label of current()?.labels ?? []) if (!seen.has(labelKey(label.name))) seen.set(labelKey(label.name), label.name);
  return [...seen.values()];
}
