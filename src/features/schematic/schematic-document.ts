import type {IChange} from "../../interfaces/change.interface";
import type {ProjectFile} from "../../project-file/project-file";
import type {CircuitRequirements} from "../../project-file/requirements";
import {emptySchematic, SavedSchematic, SchematicSymbol} from "../../project-file/schematic/schematic-file";
import {schematicConnections, SchematicConnections, SchematicNet, schematicPinKey} from "../../project-file/schematic/schematic-nets";
import type {SchematicHighlight} from "../../board-render";
import {sameConnections, schematicRequirements} from "../../project-file/schematic/schematic-requirements";
import {SchematicItem, withBoardParts} from "../../project-file/schematic/schematic-edit";
import {schematicFromBoard, schematicFromRequirements} from "../../project-file/schematic/schematic-sources";
import {transposedPinNames} from "../../parts/pin-names";
import {SchematicState} from "../../state/SchematicState";
import {RequirementsState} from "../../state/RequirementsState";
import {HistoryState} from "../../state/HistoryState";
import {placedPartPlan, planInPackage} from "../../project-file/part-plans";
import {partEntry} from "../project/board-entries";
import {requestRedraw} from "../redraw-request";
import {askConfirm, tell} from "../ask-dialog";
import {reportUsage} from "../analytics";
import {boardSnapshot} from "../project/save-project";
import {applyPartFacts, factsFromPlan, partFacts, sameFacts} from "../part-facts";
import {activeLayoutName, mountedPart, syncHeldParts} from "../layouts";

// The open project's schematic as a document: changing it as one undoable step, opening it with a
// project, and keeping it, its requirements and the board in step.
//
// While a project has a schematic, its requirements (the Nets panel's Required connections) are
// the schematic's connections: every change to the schematic records the requirements it makes in
// the same step, so the board is checked against it, its parts wait in To place, and the ratsnest
// and the autorouter wire what it says. A symbol and the part placed for it are one part (the
// symbol's id is the part's instanceId): its ref, value, colour and pin names, changed on either
// side, follow on the other.

// A schematic's connections, worked out once for each: a schematic is never changed in place.
const connectionsCache = new WeakMap<SavedSchematic, SchematicConnections>();

export function connectionsOf(schematic: SavedSchematic): SchematicConnections {
  let found = connectionsCache.get(schematic);
  if (!found) {
    found = schematicConnections(schematic);
    connectionsCache.set(schematic, found);
  }
  return found;
}

// The requirements `schematic` makes, checked or not as the board's are now.
export function requirementsOf(schematic: SavedSchematic, validate = RequirementsState.current?.validate ?? true): CircuitRequirements {
  return schematicRequirements(schematic, validate, connectionsOf(schematic));
}

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// What stays selected once the schematic is another: the symbols still in it. (Wires, labels and
// the rest go by their place in their lists, which another schematic gives to other things.)
function keptSelection(schematic: SavedSchematic | undefined): SchematicItem[] {
  if (!schematic) return [];
  const ids = new Set(schematic.symbols.map(symbol => symbol.id));
  return SchematicState.selected.filter(item => item.kind === "symbol" && ids.has(item.id));
}

// Puts `next` in place as one undoable step, with the requirements it makes and what it changes
// of the parts on the board, and selects `selected` (else what's still there).
export function changeSchematic(next: SavedSchematic | undefined, selected?: SchematicItem[], replaceCircuit = false) {
  const before = SchematicState.current;
  if (next === before) {
    if (selected) {
      SchematicState.selected = selected;
      requestRedraw();
    }
    return;
  }
  const changes: IChange[] = [{type: "set", kind: "schematic", from: before, to: next}];
  SchematicState.current = next;
  // A project edited elsewhere may have two conflicting versions of the circuit. Even a
  // harmless operation such as locking a symbol must not silently choose between them.
  const unresolved = !!next && SchematicState.outOfStep && !replaceCircuit;
  if (next) {
    const was = RequirementsState.current;
    const made = requirementsOf(next, was?.validate ?? true);
    if (!unresolved && !sameJson(made, was)) {
      RequirementsState.current = made;
      changes.push({type: "set", kind: "requirements", from: was, to: made});
    }
    changes.push(...boardFollows(before, next));
  }
  SchematicState.outOfStep = unresolved;
  SchematicState.selected = selected ?? keptSelection(next);
  SchematicState.hovered = undefined;
  relight(next);
  HistoryState.record(changes.length === 1 ? changes[0] : {type: "batch", kind: "batch", changes});
  requestRedraw();
}

// The parts on the board whose symbols changed take their symbols' ref, value, colour and pin
// names: the changes that do it, made.
function boardFollows(before: SavedSchematic | undefined, next: SavedSchematic): IChange[] {
  const was = new Map((before?.symbols ?? []).map(symbol => [symbol.id, symbol]));
  const changes: IChange[] = [];
  for (const symbol of next.symbols) {
    const old = was.get(symbol.id);
    if (old && old.ref === symbol.ref && old.part === symbol.part) continue;
    const part = mountedPart(symbol.id);
    if (!part) continue;
    const from = partFacts(part);
    const to = factsFromPlan(symbol.ref, symbol.part, part);
    if (sameFacts(from, to)) continue;
    changes.push({type: "set", kind: "part-facts", part, from, to});
  }
  for (const change of changes) if (change.kind === "part-facts") applyPartFacts(change.part, change.to);
  if (changes.length) syncHeldParts();
  return changes;
}

// Undo and redo: the schematic as it was, with nothing recorded (its requirements come back in the
// same step).
export function putSchematic(schematic: SavedSchematic | undefined) {
  SchematicState.current = schematic;
  SchematicState.selected = keptSelection(schematic);
  SchematicState.hovered = undefined;
  relight(schematic);
}

// What lights a net up: its wires, labels, joins and pins.
export function netMarks(net: SchematicNet): SchematicHighlight {
  return {wires: net.wires, labels: net.labels, points: net.points, pins: net.pins.map(pin => schematicPinKey(pin.symbolId, pin.pin))};
}

// The key a net is lit by: one of its pins, so the light follows the net through a change.
export const netKey = (net: SchematicNet) => net.pins.length ? `net:${schematicPinKey(net.pins[0].symbolId, net.pins[0].pin)}` : undefined;

// After a change, a lit net stays lit as it is now (the net its pin is on); anything else lit (a
// problem's places) goes out.
function relight(schematic: SavedSchematic | undefined) {
  const lit = SchematicState.highlight;
  if (!lit) return;
  const pin = lit.key.startsWith("net:") ? lit.key.slice(4) : undefined;
  const connections = schematic && pin ? connectionsOf(schematic) : undefined;
  const index = pin ? connections?.netOfPin.get(pin) : undefined;
  const net = index === undefined ? undefined : connections?.nets[index];
  SchematicState.highlight = net ? {key: lit.key, marks: netMarks(net)} : undefined;
}

// A project opened: its schematic, or none, shown whole the next time it's on screen.
export function schematicOpened(schematic: SavedSchematic | undefined) {
  SchematicState.current = schematic;
  SchematicState.selected = [];
  SchematicState.hovered = undefined;
  SchematicState.highlight = undefined;
  SchematicState.box = undefined;
  SchematicState.tool = {kind: "select"};
  SchematicState.outOfStep = false;
  fitWanted = true;
}

let fitWanted = true;

// Whether the view is to show the whole schematic when it's next drawn (a project just opened),
// which asking forgets.
export function takeFitWanted(): boolean {
  const wanted = fitWanted;
  fitWanted = false;
  return wanted;
}

export function wantFit() {
  fitWanted = true;
}

// After a change to the board: its parts' refs, values and pin names in the schematic, and the
// requirements, while they say what the schematic does, with its refs and parts as they are now.
// Nothing recorded: the board's change was, or isn't undone. Returns whether anything changed.
export function syncWithBoard(project: ProjectFile): boolean {
  const schematic = SchematicState.current;
  if (!schematic) {
    const changed = SchematicState.outOfStep;
    SchematicState.outOfStep = false;
    return changed;
  }
  let changed = false;
  const synced = withBoardParts(schematic, project);
  if (synced !== schematic) {
    if (synced.wires !== schematic.wires) putSchematic(synced);
    else SchematicState.current = synced;
    changed = true;
  }
  const current = RequirementsState.current;
  const made = requirementsOf(synced, current?.validate ?? true);
  const inStep = !current || sameConnections(made, current);
  if (inStep && !sameJson(made, current)) {
    RequirementsState.current = made;
    changed = true;
  }
  if (SchematicState.outOfStep === inStep) {
    SchematicState.outOfStep = !inStep;
    changed = true;
  }
  return changed;
}

// A board-side pin rename can move the symbol's pins. Record the actual route with
// the edit so Undo restores every bend, even if a wire shrank to nothing.
export function withSyncedSchematic(change: IChange): IChange {
  const before = SchematicState.current;
  syncHeldParts();
  const requirements = RequirementsState.current;
  if (before) syncWithBoard(boardSnapshot());
  else if (requirements && (change.kind === "part-facts" || change.kind === "pin-names")) {
    const part = change.part;
    const components = requirements.components.map(component => component.id === part.instanceId
      ? {...component, ref: part.ref, part: planInPackage(placedPartPlan(partEntry(part)), component.part)} : component);
    if (!sameJson(components, requirements.components)) RequirementsState.current = {...requirements, components};
  }
  const changes = [change];
  if (before !== SchematicState.current) {
    changes.push({type: "set", kind: "schematic", from: before, to: SchematicState.current});
  }
  if (requirements !== RequirementsState.current) {
    changes.push({type: "set", kind: "requirements", from: requirements, to: RequirementsState.current});
  }
  return changes.length === 1 ? change : {type: "batch", kind: "batch", changes};
}

// The schematic's own connections become the requirements again, one undoable step: for
// requirements changed elsewhere (another program, an older editor).
export function useSchematicConnections() {
  const schematic = SchematicState.current;
  if (!schematic) return;
  const was = RequirementsState.current;
  const made = requirementsOf(schematic, was?.validate ?? true);
  RequirementsState.current = made;
  SchematicState.outOfStep = false;
  HistoryState.record({type: "set", kind: "requirements", from: was, to: made});
  requestRedraw();
}

// A failed layout must leave both the old drawing and its circuit intact.
export function tryLayout(make: () => SavedSchematic): SavedSchematic | undefined {
  try {
    return make();
  } catch (error) {
    void tell("Couldn’t draw the schematic", error instanceof Error ? error.message : "Check the parts and their pin numbers.");
    return undefined;
  }
}

// A new schematic laid out from the requirements, in place of the one there is: for requirements
// changed elsewhere, or an imported netlist's.
export async function redrawFromRequirements(ask = true): Promise<boolean> {
  const requirements = RequirementsState.current;
  if (!requirements) return false;
  if (ask && SchematicState.current && !await askConfirm(
    "Draw the schematic again?",
    "This replaces the drawing with a new layout of the required parts and connections. Undo restores the previous drawing.",
    "Draw again",
  )) return false;
  if (!drawSchematicOf(requirements)) return false;
  reportUsage({name: "schematic", schematic_action: "from_requirements"});
  return true;
}

// A new schematic drawn from these requirements (an imported netlist's), in place of the one there
// is, and the board's required connections with it: one undoable step, nothing asked.
export function drawSchematicOf(requirements: CircuitRequirements): boolean {
  const schematic = tryLayout(() => schematicFromRequirements(requirements, boardSnapshot()));
  if (!schematic) return false;
  if (schematic.symbols.length !== requirements.components.length) {
    void tell("Missing parts", "Some required parts have no symbol or placement. Place or define them before drawing this circuit.");
    return false;
  }
  changeSchematic(schematic, [], true);
  wantFit();
  return true;
}

// A new schematic laid out from a build as it's wired (the one open, else `from`, the other one's
// project file, called `name`), in place of the one there is (asking first).
export async function drawFromBoard(from?: ProjectFile, name = activeLayoutName()): Promise<boolean> {
  const hasPlan = RequirementsState.current;
  if ((SchematicState.current || hasPlan?.nets.length || hasPlan?.components.length) && !await askConfirm(
    `Draw the schematic from the ${name}?`,
    `This replaces the drawing and required connections with the ${name}'s wiring as it is, including any wiring mistakes. Parts still waiting for placement will be omitted. Undo restores the previous circuit.`,
    `Draw from the ${name}`,
  )) return false;
  const project = from ?? boardSnapshot();
  const schematic = tryLayout(() => schematicFromBoard(project));
  if (!schematic) return false;
  changeSchematic(schematic, [], true);
  wantFit();
  reportUsage({name: "schematic", schematic_action: "from_board"});
  return true;
}

// An empty schematic to draw on. The board's required connections follow it from then on, so
// when it has some, asks first.
export async function startSchematic(): Promise<boolean> {
  const requirements = RequirementsState.current;
  const some = !!requirements && (requirements.nets.length > 0 || requirements.components.some(component => component.part));
  if (some && !await askConfirm(
    "Start an empty schematic?",
    "From now on the board's required connections are the schematic's, so the ones it has now go as you draw. To keep them, draw the schematic from them instead. Undo brings them back.",
    "Start empty",
  )) return false;
  changeSchematic(emptySchematic(), []);
  wantFit();
  reportUsage({name: "schematic", schematic_action: "start"});
  return true;
}

// Takes the schematic out of the project, after asking. Its connections stay as the board's
// required connections, to edit in the Nets panel from then on.
export async function removeSchematic(): Promise<boolean> {
  if (!SchematicState.current) return false;
  if (!await askConfirm(
    "Delete the schematic?",
    "The drawing goes. What it connects stays as the board's required connections, and Undo brings the drawing back.",
    "Delete",
    true,
  )) return false;
  changeSchematic(undefined, []);
  reportUsage({name: "schematic", schematic_action: "delete"});
  return true;
}

// A symbol's part turned before it's placed (a pin block, tools/planned-part.ts): its rows and
// columns, and its pins' names, swap, so its pins keep their places in the drawing as the same pins
// of the block. Nothing recorded, as turning a part being placed isn't.
export function turnPlannedSymbol(id: string): boolean {
  const schematic = SchematicState.current;
  const symbol = schematic?.symbols.find(item => item.id === id);
  const plan = symbol?.part;
  if (!schematic || !symbol || plan?.kind !== "advanced-component" || !plan.rows || !plan.cols) return false;
  const turned: SchematicSymbol = {
    ...symbol,
    part: {
      ...plan, rows: plan.cols, cols: plan.rows,
      ...(plan.pinDescription ? {pinDescription: transposedPinNames(plan.pinDescription, plan.rows, plan.cols)} : {}),
    },
  };
  const next = {...schematic, symbols: schematic.symbols.map(item => item === symbol ? turned : item)};
  SchematicState.current = next;
  RequirementsState.current = requirementsOf(next);
  return true;
}
