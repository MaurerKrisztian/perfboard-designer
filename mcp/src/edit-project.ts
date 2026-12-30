import {editPanels, panelAt, panelCuts, withPanelCuts, panelProblem} from "./editor";
import {
  cornerHole, cornerName, mountingChoices, advancedPinCount, BoardRefs, boardPins, catalogDefinitionFor, newFootprint, CUSTOM_PART_ID, customPartDefinition, customPartShape, type CustomPartSpec,
  fileVersionFor, GridPos, icPins, isSolderPath, isValidRef, keptPinNames, MAX_CUSTOM_PART_SIDE, MAX_DESCRIPTION_LENGTH, MAX_PIN_NAME_LENGTH, partPins,
  pinName, type PinNames, pluggedParts, ProjectFile, readCustomPart, readDescription, type Rotation, type SavedAdvancedComponent, SavedCustomIc, SavedIc, SavedWire,
  shapedPartSpec, boardMountings, isInWorkspace, isOnBoard, MAX_OFF_BOARD_SPACE, offBoardSpace, resizedPlaces, straddlesEdge, wirePoints,
} from "./editor";
import {findPart, icEntry, noSuchPart} from "./parts";
import {findPin, pinsByRef} from "./expected-nets";
import type {EditOp, GivenOp, Op} from "./edit-ops";
import {emptyHolesOfStrip, findWire, takenHoles, withHolesRead} from "./op-holes";
import {holeKey, joinList, offBoard, outsideSpace, placeOf, plural, sameHole, showHole, showPlace, toGridPos} from "./text";
import {
  ensureComponentIds, includeRequiredComponents, placedPartPlan, planForLayout, type RequiredPart, requiredPartName, type SavedBuildItem, schematicInStep,
  correctFootprint, getComponentDefinition, SMD_PACKAGES, smdPadsFit, withSchematic,
} from "./editor";
import {OpError} from "./edit-error";
import {resolveAppearance} from "./board-appearance";
import {editSchematic, syncPlacedSymbols, updatePlannedSymbol} from "./edit-schematic";
import {
  boardsIn, breadboardAt, breadboardHole, breadboardHoleName, breadboardSpan, bridgeGap, hasHole, headerPitch, isBreadboardSize, MAX_BREADBOARDS, onOwnStrips,
  type PlacedPin, readArrangement, placedEntries, type PlacedEntry, NEW_WIRE_WIDTH, resizedBreadboard, suitedGap,
} from "./editor";
import {boardSummary, aBreadboard, breadboardPlacesText} from "./project-summary";

// edit_project's operations (edit-ops.ts): small changes to a project (add a part, route a wire,
// cut a strip) so an agent never rewrites the whole file to change one thing. They only edit the
// file's entries: what's connected is still worked out by the editor's nets code afterwards.

export interface EditResult {
  project: ProjectFile;
  // What each op did, in words.
  changes: string[];
  // Parts added or moved, for reporting where their pins landed.
  placed: string[];
}

export const isEditError = (err: unknown): err is OpError => err instanceof OpError;

// While one of a project's two layouts is edited as a project file of its own (its breadboard, or
// its board while it has a breadboard: layoutProject()), the other one: its parts are the same
// parts (add_part by one's ref puts that part here too), and their refs are taken.
export interface OtherLayout {
  name: string;
  parts: Pick<ProjectFile, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">;
}

let elsewhere: {name: string; parts: Map<string, PlacedEntry>} | undefined;

// Applies `ops` in order to a copy of `project`. Throws, naming the op, if one can't be done: then
// nothing is changed.
export function applyEdits(project: ProjectFile, ops: GivenOp[], other?: OtherLayout): EditResult {
  const draft = structuredClone(project);
  const changes: string[] = [];
  const placed = new Set<string>();
  elsewhere = other && {name: other.name, parts: placedEntries(other.parts)};
  try {
    ops.forEach((op, i) => {
      try {
        changes.push(applyOne(draft, withHolesRead(draft, op), placed));
        if (draft.board.panels) {
          const problem = panelProblem(draft);
          if (problem) throw new OpError(problem);
        }
      } catch (err) {
        if (err instanceof OpError) throw new OpError(`ops[${i}] (${op.op}): ${err.message} No change was made.`, err.message);
        throw err;
      }
    });
  } finally {
    elsewhere = undefined;
  }
  // The version that holds what the ops made: a bend needs version 4, or reading the file back
  // would straighten the wire.
  ensureComponentIds(draft);
  if (draft.schematic) {
    // The schematic's symbols follow their parts' refs and values, and its connections stay the
    // requirements, as in the editor (which leaves the board's other parts out of them).
    const synced = schematicInStep(draft);
    draft.schematic = synced.schematic;
    if (synced.requirements) draft.requirements = synced.requirements;
  } else if (draft.requirements) {
    draft.requirements = includeRequiredComponents(draft.requirements, draft);
  }
  draft.version = fileVersionFor(draft);
  // Parts removed after being placed have nothing to report.
  const refs = new Set(allParts(draft).map(part => part.ref));
  return {project: draft, changes, placed: [...placed].filter(ref => refs.has(ref))};
}

// Each op says what it did, in words.
function applyOne(project: ProjectFile, op: EditOp, placed: Set<string>): string {
  if ((op.op === "add_part" || op.op === "update_part") && op.side !== undefined) {
    if (op.mounting !== undefined && op.mounting !== op.side) {
      throw new OpError("Header `side` and `mounting` must match when both are given.");
    }
    const {side, ...part} = op;
    op = {...part, mounting: side};
  }
  switch (op.op) {
    case "add_part": return addPart(project, op, placed);
    case "update_part": {
      if (project.schematic && plannedPart(project, op.ref)) {
        if (op.mounting) throw new OpError("Set mounting when placing the part on the board.");
        const newRef = op.newRef === undefined ? undefined : claimRef(project, op.newRef, "", op.ref.trim());
        return updatePlannedSymbol(project, op, newRef);
      }
      const said = updatePart(project, op, placed);
      syncPlacedSymbols(project, op.newRef ?? op.ref);
      return said;
    }
    case "update_footprint": return updateFootprint(project, op, placed);
    case "remove_parts": return removeParts(project, op);
    case "add_wire": return addWire(project, op);
    case "update_wire": return updateWire(project, op);
    case "remove_wires": return removeWires(project, op);
    case "set_panel": {
      const {action, id, appearance, ...settings} = op;
      if (action !== "add" && !id) throw new OpError("Give the board letter as id.");
      if (action !== "update" && op.rotate) throw new OpError("Rotate a board with action update.");
      const prior = project.board.panels?.find(p => p.id === id);
      const type = op.type ?? prior?.type ?? "perfboard";
      if (op.strips && type !== "stripboard") throw new OpError("Only a stripboard has strips.");
      try {
        const next = editPanels(project, {...settings, action, id,
          appearance: resolveAppearance(type, appearance, prior?.type === type ? prior.appearance : undefined)});
        // Adding or removing a board can replace or drop the saved enclosure fields.
        delete project.enclosure;
        delete project.enclosures;
        Object.assign(project, next);
      } catch (error) {
        throw new OpError((error as Error).message);
      }
      return boardSummary(project.board);
    }
    case "set_board":
      return setBoard(project, op);
    case "set_breadboard": return setBreadboard(project, op);
    case "add_cuts": return addCuts(project, op);
    case "remove_cuts": return removeCuts(project, op);
    case "set_pad": return setPad(project, op);
    case "set_description": return setDescription(project, op);
    case "set_schematic":
    case "add_symbol":
    case "update_symbol":
    case "remove_symbols":
    case "connect":
    case "disconnect":
    case "rename_net":
    case "set_unused":
    case "set_schematic_text":
    case "auto_layout":
      ensureComponentIds(project);
      return editSchematic(project, op);
    case "remove_schematic": return removeSchematic(project);
    case "set_build_order": return setBuildOrder(project, op);
  }
}

// Where the pins of these parts landed, as "pin label": [column, row], or a breadboard's hole by name.
export function pinsOf(project: ProjectFile, refs: string[]): Record<string, Record<string, GridPos | string>> {
  const wanted = new Set(refs);
  const result: Record<string, Record<string, GridPos | string>> = {};
  for (const part of partPins(project)) {
    if (!wanted.has(part.ref)) continue;
    result[part.ref] = Object.fromEntries(part.pins.map(pin => [`${pin.pin}${pin.label ? ` ${pin.label}` : ""}`, placeOf(project.board, pin.at)]));
  }
  return result;
}

// --- Parts ---

// A planned part while it's being placed: its ref, which claimRef otherwise keeps for it.
let placingPlannedRef: string | undefined;

interface PlannedPart {
  id: string;
  ref: string;
  part: RequiredPart;
  // Where it's planned: in the schematic, or (without one) in the required connections, as an
  // imported netlist plans its parts; or placed on the project's other layout.
  in: "schematic" | "requirements" | "elsewhere";
}

// The parts the project plans but the board hasn't yet: the schematic's, else the required
// connections' with what to place; and the parts on the project's other layout but not on this
// one, as they're placed there.
function plannedParts(project: ProjectFile): PlannedPart[] {
  const onBoard = new Set(allParts(project).map(part => part.entry.instanceId));
  const planned: PlannedPart[] = project.schematic
    ? project.schematic.symbols.filter(symbol => !onBoard.has(symbol.id))
      .map(symbol => ({id: symbol.id, ref: symbol.ref, part: symbol.part, in: "schematic"}))
    : (project.requirements?.components ?? []).flatMap(component => component.part && !onBoard.has(component.id)
      ? [{id: component.id, ref: component.ref, part: component.part, in: "requirements" as const}]
      : []);
  if (elsewhere) {
    const known = new Set(planned.map(part => part.id));
    for (const [id, entry] of elsewhere.parts) {
      if (!onBoard.has(id) && !known.has(id)) planned.push({id, ref: entry.entry.ref, part: placedPartPlan(entry), in: "elsewhere"});
    }
  }
  return planned;
}

const plannedWhere = (part: PlannedPart) =>
  part.in === "schematic" ? "the schematic" : part.in === "requirements" ? "the required connections" : `the ${elsewhere?.name ?? "other layout"}`;

const plannedPart = (project: ProjectFile, ref: string) =>
  plannedParts(project).find(part => part.ref.toUpperCase() === ref.trim().toUpperCase());

function setMounting(project: ProjectFile, ref: string, mounting: Op<"add_part">["mounting"]) {
  if (!mounting) return;
  const found = findRef(project, ref);
  if (project.board.type === "breadboard" || found.kind === "standard-component" || !isOnBoard(project.board, found.entry.at)
      || !mountingChoices(found.entry).includes(mounting)) {
    throw new OpError(`Mounting "${mounting}" doesn't apply to ${ref} here. Use top or bottom for a header, socket or direct for a DIP, or headers, removable or wire-legs for a module.`);
  }
  if (mounting === "bottom") {
    const plugged = pluggedParts(project);
    if (plugged.has(ref) || [...plugged.values()].some(headers => headers.includes(ref))) {
      throw new OpError(`Unplug the parts sharing ${ref} before changing its mounting side.`);
    }
  }
  if (mounting === "top") delete found.entry.mounting;
  else found.entry.mounting = mounting;
}

function checkCornerMount(project: ProjectFile, entry: SavedAdvancedComponent) {
  const {board} = project;
  if (entry.custom || !catalogDefinitionFor(entry)?.spacerHeightMm) throw new OpError("Only M3 spacers can use corner mounts.");
  if (board.type === "breadboard" || (!board.panels && !board.appearance?.mounting) || !cornerHole(board, entry.at)) {
    throw new OpError("Choose a corner of a perfboard or stripboard with mounting holes enabled.");
  }
  if (project.placedAdvancedComponents.some(p => p !== entry && p.cornerMount && sameHole(p.at, entry.at))) {
    throw new OpError(`${cornerName(entry.at, board.panels)} is already in use.`);
  }
}

// Places a part: given by `part`, `custom` or `chip`, or, for a ref the project plans but the board
// hasn't yet, as it's planned (then it's that part: they share its identity).
function addPart(project: ProjectFile, op: Op<"add_part">, placed: Set<string>): string {
  const planned = op.ref !== undefined ? plannedPart(project, op.ref) : undefined;
  if (!planned) return addGivenPart(project, op, placed);
  const plan = planForLayout(planned.part, project.board.type === "breadboard");
  const asPlanned = op.part === undefined && op.custom === undefined && op.chip === undefined;
  placingPlannedRef = planned.ref;
  let said: string;
  try {
    said = asPlanned ? placePlanned(project, {...op, ref: planned.ref}, plan, placed) : addGivenPart(project, {...op, ref: planned.ref}, placed);
  } finally {
    placingPlannedRef = undefined;
  }
  const added = findRef(project, planned.ref);
  const where = plannedWhere(planned);
  if (!asPlanned && !samePlan(placedPartPlan(added), plan)) {
    throw new OpError(`${planned.ref} is ${requiredPartName(plan)} in ${where}: leave out \`part\` to place it as planned, or give this part another ref.`);
  }
  added.entry.instanceId = planned.id;
  syncPlacedSymbols(project, planned.ref);
  return `${said} It's ${planned.ref} of ${where}.`;
}

// Whether two plans are the same part (a catalog part, chip or custom part), whatever its value.
function samePlan(a: RequiredPart, b: RequiredPart): boolean {
  if (a.kind === "ic" || b.kind === "ic") return a.kind === "ic" && b.kind === "ic" && a.name === b.name;
  if (a.kind !== b.kind || a.definitionId !== b.definitionId) return false;
  return a.kind !== "advanced-component" || b.kind !== "advanced-component" || a.custom?.name === b.custom?.name;
}

// A planned part placed as it's planned: its part, value, colour, size and pin names.
function placePlanned(project: ProjectFile, op: Op<"add_part">, plan: RequiredPart, placed: Set<string>): string {
  if (plan.kind === "standard-component") {
    return addGivenPart(project, {...op, part: plan.definitionId, value: op.value ?? plan.value, color: op.color ?? plan.color}, placed);
  }
  if (plan.kind === "ic") {
    const chip = findCustomChip(project, plan.name);
    if (chip || !findPart(plan.name)) {
      const entry: SavedCustomIc = chip ?? {
        name: plan.name, widthPin: plan.widthPin, heightPin: plan.heightPin, pinDescription: {...plan.pinDescription},
        ...(plan.category ? {category: plan.category} : {}), ...(plan.datasheet ? {datasheet: plan.datasheet} : {}),
      };
      if (!chip) project.customIcs.push(entry);
      return placeChip(project, op, entry, false, placed);
    }
    return addGivenPart(project, {...op, part: plan.name}, placed);
  }
  const said = plan.custom
    ? placeCustomPart(project, {...op, value: op.value ?? plan.value}, structuredClone(plan.custom), false, placed)
    : addGivenPart(project, {
      ...op, part: plan.definitionId, value: op.value ?? plan.value,
      ...(plan.rows ? {rows: op.rows ?? plan.rows, cols: op.cols ?? plan.cols} : {}),
    }, placed, plan.rotation);
  if (plan.pinDescription) {
    const entry = findRef(project, op.ref as string).entry as SavedAdvancedComponent;
    entry.pinDescription = {...plan.pinDescription};
  }
  return said;
}

// A surface-mount part's pads: the board's own holes (not off it, nor on a breadboard, which has
// none), as far apart as its package says, in a row or a column.
function checkSmdPads(project: ProjectFile, id: string, from: GridPos, to: GridPos) {
  const def = getComponentDefinition(id);
  if (!def?.smd) return;
  const pkg = SMD_PACKAGES[def.smd];
  if (project.board.type === "breadboard") {
    throw new OpError(`${id} is a surface-mount part, which can't go on a breadboard${def.throughHole ? `: add "${def.throughHole}" here instead, with the same ref` : ""}.`);
  }
  if (!isOnBoard(project.board, from) || !isOnBoard(project.board, to)) {
    throw new OpError(`${id} is a surface-mount part, soldered to the board's own pads: put \`from\` and \`to\` on the board.`);
  }
  if (!smdPadsFit(pkg, from, to)) {
    const apart = pkg.span === 1 ? "neighbouring holes" : `holes ${pkg.span} apart`;
    throw new OpError(`${id} is a surface-mount part: \`from\` and \`to\` are the holes whose pads it bridges, ${apart} in a row or a column.`);
  }
}

// `usual`: which way round a fixed-pin part goes when that's left out.
function addGivenPart(project: ProjectFile, op: Op<"add_part">, placed: Set<string>, usual: Rotation = 0): string {
  if (op.cornerMount && (!op.part || findPart(op.part)?.kind !== "advanced-component")) throw new OpError("Only M3 spacers can use corner mounts.");
  const given = [op.part, op.custom, op.chip].filter(field => field !== undefined).length;
  if (given !== 1) {
    throw new OpError("Give one of `part` (a catalog id, or the name of a custom part or chip the project has), `custom` (a new part of your own) or `chip` (a new chip or dev board of your own).");
  }
  if (op.custom) return placeCustomPart(project, op, makeCustomPart(project, op.custom), true, placed);
  if (op.chip) return placeChip(project, op, makeChip(project, op.chip), true, placed);

  const name = op.part!;
  const part = findPart(name);
  if (!part) {
    const chip = findCustomChip(project, name);
    if (chip) return placeChip(project, op, chip, false, placed);
    const custom = findCustomPart(project, name);
    if (custom) return placeCustomPart(project, op, structuredClone(custom), false, placed);
    throw new OpError(`${noSuchPart(name)} Use list_parts to find one, or make it with \`custom\` or \`chip\`.`);
  }

  if (part.kind === "standard-component") {
    notFor(`a two-lead part (${part.id})`, op, ["at", "rotation", "rows", "cols"]);
    if (!op.from || !op.to) throw new OpError(`${part.id} is a two-lead part: give \`from\` and \`to\`, the holes of its two leads.`);
    checkPlace(project, op.from, "`from`");
    checkPlace(project, op.to, "`to`");
    checkSmdPads(project, part.id, toGridPos(op.from), toGridPos(op.to));
    const ref = claimRef(project, op.ref, part.refPrefix);
    project.placedStandardComponents.push({
      ref, definitionId: part.id, from: toGridPos(op.from), to: toGridPos(op.to),
      ...(op.value ? {value: op.value} : {}), ...(op.color ? {color: op.color} : {}),
    });
    setMounting(project, ref, op.mounting);
    placed.add(ref);
    return `Added ${ref} (${part.name}${op.value ? ` ${op.value}` : ""}) from ${showPlace(project.board, op.from)} to ${showPlace(project.board, op.to)}${whereItIs(project, ref)}.`;
  }

  const at = placedBy(project, op);
  if (part.kind === "advanced-component") {
    if (!part.sizable) notFor(`${part.id} (not a pin block)`, op, ["rows", "cols"]);
    const ref = claimRef(project, op.ref, part.refPrefix);
    const entry = turnedToFit(project, op.rotation, {
      ref, definitionId: part.id, at, rotation: usual, rows: op.rows ?? 1, cols: op.cols ?? 1, ...newFootprint({definitionId: part.id}),
      ...(op.value ? {value: op.value} : {}),
    });
    if (op.cornerMount) {
      checkCornerMount(project, entry);
      entry.cornerMount = true;
    }
    project.placedAdvancedComponents.push(entry);
    setMounting(project, ref, op.mounting);
    placed.add(ref);
    return `Added ${ref} (${part.name}${part.sizable ? `, ${op.rows ?? 1}×${op.cols ?? 1}` : ""}) at ${entry.cornerMount ? cornerName(at, project.board.panels) : showPlace(project.board, at)}${turnSaid(entry.rotation)}${whereItIs(project, ref)}.`;
  }

  notFor("a chip", op, ["rows", "cols", "value"]);
  const ref = claimRef(project, op.ref, "U");
  const entry = chipAt(project, at, op.rotation, (from, rotation) => icEntry(part, from, rotation, ref));
  project.placedIcs.push(entry);
  setMounting(project, ref, op.mounting);
  placed.add(ref);
  return `Added ${ref} (${part.name}) ${chipPlaceSaid(project, entry)}${whereItIs(project, ref)}.`;
}

// Where a part placed by `at` goes: the hole of pin 1, or of a chip's or pin block's top-left pin.
function placedBy(project: ProjectFile, op: Op<"add_part">): GridPos {
  notFor("a part placed by `at`", op, ["from", "to", "color"]);
  if (!op.at) throw new OpError("Give `at`: the hole of pin 1 (a chip's or pin block's top-left pin).");
  if (!op.cornerMount) checkPlace(project, op.at, "`at`");
  return toGridPos(op.at);
}

const turnSaid = (rotation: Rotation) => rotation ? `, turned ${rotation}°` : "";

// --- Which way round a part goes on a breadboard ---

// How a chip or dev board lies across a breadboard's channel, as people put them in: pin 1 at the
// bottom left.
const ACROSS_CHANNEL: Rotation = 270;
const TURNS: Rotation[] = [0, 90, 180, 270];

// A chip placed by `at`, its top-left pin's hole, turned as asked. On a breadboard, where it only goes in
// across the channel, it lies so unless it's told otherwise, and `at` may be pin 1's hole too, as people
// say it ("pin 1 in e5"): it's that where its pins can't go in by the other.
function chipAt(project: ProjectFile, at: GridPos, rotation: Rotation | undefined, chip: (at: GridPos, rotation: Rotation) => SavedIc): SavedIc {
  const {board} = project;
  if (board.type !== "breadboard") return chip(at, rotation ?? 0);
  const goesIn = (entry: SavedIc) => onOwnStrips(board, icPins(entry).map(pin => pin.at));
  const turn = rotation ?? ACROSS_CHANNEL;
  const given = chip(at, turn);
  const [first] = icPins(given);
  const byPinOne = chip([2 * at[0] - first.at[0], 2 * at[1] - first.at[1]], turn);
  return !goesIn(given) && goesIn(byPinOne) ? byPinOne : given;
}

// Where a chip went, for the reply: on a breadboard by its first and last pins, which say which way round
// it is, and for a dev board across two that are closer than suits it, the gap that would.
function chipPlaceSaid({board}: ProjectFile, entry: SavedIc): string {
  if (board.type !== "breadboard") return `with its top-left pin at ${showHole(entry.at)}${turnSaid(entry.rotation)}`;
  const pins = icPins(entry);
  const [first, last] = [pins[0], pins[pins.length - 1]];
  const [on, other] = [first, last].map(pin => breadboardAt(board, pin.at)?.label);
  const pitch = on !== other ? headerPitch(entry, board.size) : undefined;
  const suited = pitch !== undefined ? bridgeGap(board.size, pitch) : undefined;
  return `with pin 1 in ${showPlace(board, first.at)} and pin ${last.pin} in ${showPlace(board, last.at)}${
    suited !== undefined && suited !== board.gap ? `; with gap ${suited} (set_breadboard) every pin would have four free holes` : ""}`;
}

// A fixed-pin part turned as asked. Left out on a breadboard, it's as it comes (its entry's turn), or the
// first way each of its pins has a strip of its own there: a push button only goes in across the channel.
function turnedToFit(project: ProjectFile, rotation: Rotation | undefined, entry: SavedAdvancedComponent): SavedAdvancedComponent {
  const {board} = project;
  if (rotation !== undefined) return {...entry, rotation};
  if (board.type !== "breadboard") return entry;
  const goesIn = (turn: Rotation) => onOwnStrips(board,
    partPins({placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [{...entry, rotation: turn}]})[0].pins.map(pin => pin.at));
  return {...entry, rotation: [entry.rotation, ...TURNS].find(goesIn) ?? entry.rotation};
}

// --- Parts of the agent's own ---

const REF_LETTERS = /^[A-Z]{1,4}$/;
const MAX_NAME = 60;
const MAX_PIN_NAME = MAX_PIN_NAME_LENGTH;

// A custom part of this name on the board (any copy's spec: they're all the same part).
function findCustomPart(project: ProjectFile, name: string): CustomPartSpec | undefined {
  const wanted = name.trim().toLowerCase();
  return project.placedAdvancedComponents.find(part => part.custom?.name.toLowerCase() === wanted)?.custom;
}

function findCustomChip(project: ProjectFile, name: string): SavedCustomIc | undefined {
  const wanted = name.trim().toLowerCase();
  return project.customIcs.find(ic => ic.name.toLowerCase() === wanted);
}

// A new part's name: not one a later `part` would find something else by.
function newPartName(given: string, what: string): string {
  const name = given.trim();
  if (!name) throw new OpError(`\`${what}.name\` is empty: name the part, e.g. "BC337".`);
  if (name.length > MAX_NAME) throw new OpError(`\`${what}.name\` is longer than ${MAX_NAME} characters.`);
  const catalog = findPart(name);
  if (catalog) throw new OpError(`"${name}" is already the catalog's ${catalog.name} (id ${catalog.id}): place that with \`part\`, or give yours another name.`);
  return name;
}

function checkedPinName(label: string | undefined, i: number, what: string): string {
  const name = label?.trim() ?? "";
  if (name.length > MAX_PIN_NAME) throw new OpError(`${what} pin ${i + 1}'s name is longer than ${MAX_PIN_NAME} characters.`);
  return name;
}

// The custom part `custom` describes, checked the way the editor reads one.
function makeCustomPart(project: ProjectFile, custom: NonNullable<Op<"add_part">["custom"]>): CustomPartSpec {
  const name = newPartName(custom.name, "custom");
  if (findCustomChip(project, name)) throw new OpError(`The project already has a custom chip named "${name}": give this part another name.`);
  const existing = findCustomPart(project, name);
  const refPrefix = custom.refPrefix?.trim().toUpperCase();
  if (refPrefix !== undefined && !REF_LETTERS.test(refPrefix)) throw new OpError("`custom.refPrefix` is 1 to 4 letters, such as M or Q.");
  const pins = custom.pins ?? [];
  const labels = pins.map((pin, i) => checkedPinName(pin.label, i, "`custom.pins`:"));

  let spec: CustomPartSpec;
  if (custom.shape !== undefined) {
    const shape = customPartShape(custom.shape);
    if (!shape) {
      const part = findPart(custom.shape);
      throw new OpError(part
        ? `${part.id} can't be a custom part's \`shape\`: give a fixed-pin part from list_parts other than header-pins, such as "transistor" (TO-92) or "mosfet" (TO-220).`
        : `${noSuchPart(custom.shape)} \`custom.shape\` is the id of a fixed-pin part from list_parts, such as "transistor" (TO-92) or "mosfet" (TO-220).`);
    }
    const holes = ["cols", "rows", "color"].filter(field => custom[field as "cols" | "rows" | "color"] !== undefined);
    if (pins.some(pin => pin.at)) holes.push("pins[].at");
    if (holes.length) throw new OpError(`With \`shape\` the package decides the part's holes and look: leave out ${holes.map(f => `\`custom.${f}\``).join(", ")}.`);
    if (labels.length > shape.pinOffsets.length) {
      throw new OpError(`${shape.name} has ${plural(shape.pinOffsets.length, "pin")}, but \`custom.pins\` names ${labels.length}.`);
    }
    spec = shapedPartSpec(shape, {name, ...(refPrefix ? {refPrefix} : {}), labels});
  } else {
    if (!pins.length) {
      throw new OpError("`custom.pins` needs every pin's hole `at` within the body, pin 1 first. Or give `custom.shape` to take a catalog part's package.");
    }
    const holes = pins.map((pin, i) => {
      if (!pin.at) throw new OpError(`\`custom.pins[${i}]\` has no \`at\`: without \`shape\`, give each pin's hole within the body.`);
      if (pin.at[0] < 0 || pin.at[1] < 0) throw new OpError(`\`custom.pins[${i}].at\` ${showHole(pin.at)} is outside the body: holes count from its top-left one, [0, 0].`);
      return toGridPos(pin.at);
    });
    const cols = custom.cols ?? Math.max(...holes.map(at => at[0])) + 1;
    const rows = custom.rows ?? Math.max(...holes.map(at => at[1])) + 1;
    if (cols > MAX_CUSTOM_PART_SIDE || rows > MAX_CUSTOM_PART_SIDE) {
      throw new OpError(`The body is ${cols}×${rows} holes; a custom part is at most ${MAX_CUSTOM_PART_SIDE} holes a side.`);
    }
    holes.forEach((at, i) => {
      if (at[0] >= cols || at[1] >= rows) throw new OpError(`\`custom.pins[${i}].at\` ${showHole(at)} is outside a body of ${cols}×${rows} holes.`);
      const first = holes.findIndex(other => sameHole(other, at));
      if (first < i) throw new OpError(`Pins ${first + 1} and ${i + 1} are both at ${showHole(at)}: each pin needs its own hole.`);
    });
    const color = custom.color?.trim();
    spec = {
      name, ...(refPrefix ? {refPrefix} : {}), cols, rows,
      pins: holes.map((at, i) => ({at, ...(labels[i] ? {label: labels[i]} : {})})),
      ...(color ? {color} : {}),
    };
  }
  // The editor's reader is the judge of what a custom part may be.
  const read = readCustomPart(spec);
  if (!read) throw new OpError("That custom part can't be saved: check its pins and size.");
  if (!existing) return read;
  // The same part whatever links to its datasheet, which only the editor adds.
  const shape = (part: CustomPartSpec) => JSON.stringify({...part, id: undefined, datasheet: undefined});
  if (shape(existing) !== shape(read)) {
    throw new OpError(`The board already has a different custom part named "${name}": place that one with \`part\`, or give this one another name.`);
  }
  return existing.datasheet ? {...read, datasheet: existing.datasheet} : read;
}

function placeCustomPart(project: ProjectFile, op: Op<"add_part">, spec: CustomPartSpec, isNew: boolean, placed: Set<string>): string {
  notFor("a custom part", op, ["rows", "cols"]);
  const at = placedBy(project, op);
  const ref = claimRef(project, op.ref, customPartDefinition(spec).refPrefix);
  const entry = turnedToFit(project, op.rotation, {
    ref, definitionId: CUSTOM_PART_ID, at, rotation: 0, rows: 1, cols: 1, ...newFootprint({definitionId: CUSTOM_PART_ID, custom: spec}),
    ...(op.value ? {value: op.value} : {}), custom: spec,
  });
  project.placedAdvancedComponents.push(entry);
  setMounting(project, ref, op.mounting);
  placed.add(ref);
  const shape = customPartShape(spec.shape);
  const what = shape ? `in the ${shape.name} package` : `${spec.cols}×${spec.rows} holes, ${plural(spec.pins.length, "pin")}`;
  return `Added ${ref} (${spec.name}, ${isNew ? "a new custom part" : "custom"}, ${what}) with pin 1 at ${showPlace(project.board, at)}${turnSaid(entry.rotation)}${whereItIs(project, ref)}.`;
}

// The custom chip `chip` describes, added to the project's customIcs (where the editor's catalog
// picks it up), or the same one already there.
function makeChip(project: ProjectFile, chip: NonNullable<Op<"add_part">["chip"]>): SavedCustomIc {
  const name = newPartName(chip.name, "chip");
  if (findCustomPart(project, name)) throw new OpError(`The board already has a custom part named "${name}": give this chip another name.`);
  const total = chip.pinsPerSide * 2;
  const names = chip.pins ?? [];
  if (names.length > total) throw new OpError(`A chip with ${chip.pinsPerSide} pins a side has ${total} pins, but \`chip.pins\` names ${names.length}.`);
  const pinDescription: Record<number, string> = {};
  names.forEach((label, i) => {
    const pin = checkedPinName(label, i, "`chip.pins`:");
    if (pin) pinDescription[i + 1] = pin;
  });
  const entry: SavedCustomIc = {
    name, widthPin: chip.width, heightPin: chip.pinsPerSide, pinDescription, category: chip.board ? "modules.custom" : "ics.custom",
  };
  const existing = findCustomChip(project, name);
  if (existing) {
    const same = existing.widthPin === entry.widthPin && existing.heightPin === entry.heightPin
      && JSON.stringify(existing.pinDescription) === JSON.stringify(entry.pinDescription) && (existing.category ?? "ics.custom") === entry.category;
    if (!same) throw new OpError(`The project already has a different custom chip named "${name}": place that one with \`part\`, or give this one another name.`);
    return existing;
  }
  // An id, so the editor adds it to its catalog once however often the board is opened. Its own
  // custom chips have ids below 100.
  project.customIcs.push({id: 1000 + hashOf(JSON.stringify(entry)), ...entry});
  return project.customIcs[project.customIcs.length - 1];
}

function placeChip(project: ProjectFile, op: Op<"add_part">, chip: SavedCustomIc, isNew: boolean, placed: Set<string>): string {
  notFor("a chip", op, ["rows", "cols", "value"]);
  const at = placedBy(project, op);
  const ref = claimRef(project, op.ref, "U");
  const entry = chipAt(project, at, op.rotation, (from, rotation) => {
    const sideways = rotation === 90 || rotation === 270;
    return {
      ref, name: chip.name, at: from, rotation,
      widthPin: sideways ? chip.heightPin : chip.widthPin, heightPin: sideways ? chip.widthPin : chip.heightPin,
      pinDescription: {...chip.pinDescription}, ...(chip.category ? {category: chip.category} : {}), ...(chip.datasheet ? {datasheet: chip.datasheet} : {}),
    };
  });
  project.placedIcs.push(entry);
  setMounting(project, ref, op.mounting);
  placed.add(ref);
  return `Added ${ref} (${chip.name}${isNew ? ", a new custom chip" : ""}) ${chipPlaceSaid(project, entry)}${whereItIs(project, ref)}.`;
}

// A small whole number from text (FNV-1a), the same every time.
function hashOf(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0) % 1_000_000_000;
}

// Gives a part placed on a footprint the catalog had wrong the corrected one, as the editor's Update footprint does.
function updateFootprint(project: ProjectFile, op: Op<"update_footprint">, placed: Set<string>): string {
  const {ref} = findRef(project, op.ref).entry;
  const fixed = correctFootprint(project, ref);
  if (!fixed) throw new OpError(`${ref} already has its catalog entry's footprint.`);
  if ("refused" in fixed) throw new OpError(`${ref}'s footprint can't be updated safely: ${{
    "own-pin-names": "its + and − pads were swapped, and it has pin names of its own that may allow for that already. Check them against the real module, clear them with update_part's pinNames {}, then update it.",
    "hole-note": "one of the holes its pins leave has a note naming what's in it. Remove or move the note with set_pad first.",
    "no-room": "no place near it keeps every connection without a new problem. Move what's around it, or remove the part and place it again.",
  }[fixed.refused]}`);
  Object.assign(project, fixed.project);
  placed.add(ref);
  const overlaps = fixed.news.length ? " Its real body now overlaps something: see the problems below." : "";
  return `${ref} now has its corrected footprint.${overlaps}`;
}

function updatePart(project: ProjectFile, op: Op<"update_part">, placed: Set<string>): string {
  const found = findRef(project, op.ref);
  const said: string[] = [];
  if (op.cornerMount && found.kind !== "advanced-component") throw new OpError("Only M3 spacers can use corner mounts.");
  const by = op.by ?? [0, 0];
  const moved = (at: readonly number[]) => [at[0] + by[0], at[1] + by[1]];
  if (op.by && (op.at || op.from || op.to)) throw new OpError("Give `by` or new positions, not both.");

  if (found.kind === "standard-component") {
    notFor("a two-lead part", op, ["at", "rotation", "rows", "cols", "pinNames"]);
    const e = found.entry;
    const from = op.from ?? moved(e.from);
    const to = op.to ?? moved(e.to);
    checkPlace(project, from, "`from`");
    checkPlace(project, to, "`to`");
    if (op.by || op.from || op.to) checkSmdPads(project, e.definitionId, toGridPos(from), toGridPos(to));
    if (!sameHole(from, e.from) || !sameHole(to, e.to)) said.push(`now runs from ${showPlace(project.board, from)} to ${showPlace(project.board, to)}`);
    e.from = toGridPos(from);
    e.to = toGridPos(to);
    if (op.color !== undefined) {
      if (op.color) e.color = op.color;
      else delete e.color;
      said.push(op.color ? `color ${op.color}` : "no color");
    }
  } else {
    notFor("a part placed by `at`", op, ["from", "to", "color"]);
    const e = found.entry;
    const at = op.at ?? moved(e.at);
    const movedAnchor = !sameHole(at, e.at);
    const keepDrill = found.kind === "advanced-component" && found.entry.cornerMount && !movedAnchor && op.cornerMount !== false;
    if (!op.cornerMount && !keepDrill) checkPlace(project, at, "`at`");
    e.at = toGridPos(at);
    if (found.kind === "advanced-component" && op.cornerMount) {
      checkCornerMount(project, found.entry);
      found.entry.cornerMount = true;
      said.push(cornerName(e.at, project.board.panels));
    } else if (movedAnchor || (found.kind === "advanced-component" && found.entry.cornerMount && op.cornerMount === false)) {
      if (found.kind === "advanced-component") delete found.entry.cornerMount;
      if (found.kind !== "ic") said.push(`now at ${showPlace(project.board, at)}`);
    }
    if (op.rotation !== undefined && op.rotation !== e.rotation) {
      // A chip's widthPin and heightPin describe it as placed.
      if (found.kind === "ic" && (op.rotation - found.entry.rotation) % 180 !== 0) {
        [found.entry.widthPin, found.entry.heightPin] = [found.entry.heightPin, found.entry.widthPin];
      }
      e.rotation = op.rotation;
      said.push(`turned to ${op.rotation}°`);
    }
    if (found.kind === "ic" && movedAnchor) {
      if (op.at) e.at = chipAt(project, e.at, e.rotation, from => ({...found.entry, at: from})).at;
      said.push(`now ${chipPlaceSaid(project, found.entry)}`);
    }
    if (found.kind === "advanced-component") {
      if (op.rows !== undefined || op.cols !== undefined) {
        found.entry.rows = op.rows ?? found.entry.rows;
        found.entry.cols = op.cols ?? found.entry.cols;
        said.push(`${found.entry.rows}×${found.entry.cols}`);
        const lost = dropLostPinNames(found.entry);
        if (lost.length) said.push(`no names on ${plural(lost.length, "pin")} it no longer has (${lost.join(", ")})`);
      }
      if (op.pinNames !== undefined) said.push(namePins(found.ref, found.entry, op.pinNames));
    } else {
      notFor("a chip", op, ["rows", "cols", "value", "pinNames"]);
    }
  }

  if (op.mounting) {
    setMounting(project, found.ref, op.mounting);
    said.push(`mounting ${op.mounting}`);
  }
  if (op.value !== undefined && found.kind !== "ic") {
    if (op.value) found.entry.value = op.value;
    else delete found.entry.value;
    said.push(op.value ? `value ${op.value}` : "no value");
  }
  // Moved, turned or resized, it goes all on the board or all off it.
  if (op.by || op.at || op.from || op.to || op.rotation !== undefined || op.rows !== undefined || op.cols !== undefined) {
    const where = whereItIs(project, found.entry.ref);
    if (where) said.push(where.slice(2));
  }
  const oldRef = found.ref;
  if (op.newRef !== undefined && op.newRef.trim() !== oldRef) {
    found.entry.ref = claimRef(project, op.newRef, "", oldRef);
    said.push(`renamed ${found.entry.ref}`);
  }
  placed.delete(oldRef);
  placed.add(found.entry.ref);
  return said.length ? `${oldRef}: ${said.join(", ")}.` : `${oldRef}: nothing to change.`;
}

function removeParts(project: ProjectFile, op: Op<"remove_parts">): string {
  const parts = op.refs.map(ref => findRef(project, ref));
  const gone = new Set(parts.map(p => p.entry));
  project.placedIcs = project.placedIcs.filter(e => !gone.has(e));
  project.placedStandardComponents = project.placedStandardComponents.filter(e => !gone.has(e));
  project.placedAdvancedComponents = project.placedAdvancedComponents.filter(e => !gone.has(e));
  return `Removed ${parts.map(p => p.ref).join(", ")}.`;
}

function allParts(project: ProjectFile) {
  return [
    ...project.placedIcs.map(entry => ({entry, kind: "ic" as const, ref: entry.ref})),
    ...project.placedStandardComponents.map(entry => ({entry, kind: "standard-component" as const, ref: entry.ref})),
    ...project.placedAdvancedComponents.map(entry => ({entry, kind: "advanced-component" as const, ref: entry.ref})),
  ];
}

function findRef(project: ProjectFile, ref: string) {
  const parts = allParts(project);
  const part = parts.find(p => p.ref.toUpperCase() === ref.trim().toUpperCase());
  if (!part) {
    const refs = parts.map(p => p.ref);
    throw new OpError(`There's no part ${ref}.${refs.length ? ` The board has ${refs.join(", ")}.` : " The board has no parts."}`);
  }
  return part;
}

// The ref a part gets: `wanted`, if it's valid and free, else the next free one for `prefix`.
// `except` is the part's own ref when renaming it.
function claimRef(project: ProjectFile, wanted: string | undefined, prefix: string, except?: string): string {
  // The refs of the planned parts not on the board yet are theirs (but for the one being placed).
  const planned = plannedParts(project).filter(part => part.ref !== placingPlannedRef && part.ref.toUpperCase() !== except?.toUpperCase());
  const taken = wanted !== undefined ? planned.find(part => part.ref.toUpperCase() === wanted.trim().toUpperCase()) : undefined;
  if (taken) {
    throw new OpError(`Ref ${taken.ref} is a part of ${plannedWhere(taken)} not on ${elsewhere ? "this layout" : "the board"} yet: add_part with that ref places it as planned.`);
  }
  const refs = new BoardRefs([...allParts(project).map(p => p.ref).filter(ref => ref !== except), ...planned.map(part => part.ref)]);
  if (wanted === undefined) return refs.claimNext(prefix);
  const ref = wanted.trim();
  if (!refs.claim(ref)) {
    throw new OpError(isValidRef(ref)
      ? `Ref ${wanted} is already used by another part.`
      : `"${wanted}" isn't a valid ref: a letter, then up to 15 letters, digits, _ or -.`);
  }
  return ref;
}

// Refuses fields given that don't apply to this kind of part.
function notFor(kind: string, op: Record<string, unknown>, fields: string[]) {
  const given = fields.filter(field => op[field] !== undefined);
  if (given.length) throw new OpError(`${given.map(f => `\`${f}\``).join(", ")} ${given.length === 1 ? "doesn't" : "don't"} apply to ${kind}.`);
}

// --- A fixed-pin part's own pin names (SavedAdvancedComponent.pinDescription) ---

// Gives `entry` the pin names `update_part`'s `pinNames` lists, checked against its pins and kept
// as the editor keeps them (a name the catalog already gives a pin isn't stored), and says which.
function namePins(ref: string, entry: SavedAdvancedComponent, given: Record<string, string>): string {
  const def = catalogDefinitionFor(entry);
  if (!def) throw new OpError(`${ref} is a "${entry.definitionId}", which this server doesn't know, so its pins can't be named.`);
  const pins = advancedPinCount(def, entry.rows, entry.cols);
  for (const [pin, name] of Object.entries(given)) {
    const number = Number(pin);
    if (!Number.isInteger(number) || number < 1 || number > pins) {
      throw new OpError(`\`pinNames\` keys are ${ref}'s pin numbers, 1 to ${pins}: "${pin}" isn't one.`);
    }
    checkedPinName(name, number - 1, "`pinNames`:");
  }
  setPinNames(entry, keptPinNames(given, def, pins));
  const named = Object.entries(entry.pinDescription ?? {});
  return named.length ? `pin names ${named.map(([pin, name]) => `${pin} ${name || "(its number)"}`).join(", ")}` : "the catalog's pin names";
}

// The pins whose names a resized pin block lost because it no longer has them, which it then
// forgets: said, not dropped without a word when the file is read back.
function dropLostPinNames(entry: SavedAdvancedComponent): number[] {
  const def = catalogDefinitionFor(entry);
  const named = Object.keys(entry.pinDescription ?? {}).map(Number);
  if (!def || !named.length) return [];
  setPinNames(entry, keptPinNames(entry.pinDescription, def, advancedPinCount(def, entry.rows, entry.cols)));
  return named.filter(pin => entry.pinDescription?.[pin] === undefined);
}

function setPinNames(entry: SavedAdvancedComponent, names: PinNames | undefined) {
  if (names) entry.pinDescription = names;
  else delete entry.pinDescription;
}

// --- Wires ---

type WireEnd = readonly number[] | string;

// A new jumper's face: only "bottom" is written, as the file leaves the top unsaid.
const sideOf = (op: {side?: "top" | "bottom"}): Pick<SavedWire, "side"> => op.side === "bottom" ? {side: "bottom"} : {};

// A breadboard has no underside to wire.
function checkSide(project: ProjectFile, op: {side?: "top" | "bottom"}) {
  if (op.side === "bottom" && project.board.type === "breadboard") throw new OpError("A breadboard's wires all lie on top: leave out `side`.");
}

function addWire(project: ProjectFile, op: Op<"add_wire">): string {
  if (op.path && (op.from || op.to)) throw new OpError("Give either `path` or `from` and `to`, not both.");
  checkSide(project, op);
  if (op.solder) return addSolderPath(project, op);
  if (project.board.type === "breadboard" && op.width === undefined) op = {...op, width: NEW_WIRE_WIDTH.breadboard};
  if (op.path && op.via) throw new OpError("`via` goes with `from` and `to`; a `path`'s corners are wire ends instead.");
  if (op.via && op.from && op.to) return addBentWire(project, op, op.from, op.to, op.via);
  const given = op.path ?? (op.from && op.to ? [op.from, op.to] : undefined);
  if (!given) throw new OpError("A wire needs `from` and `to`, or a `path` of two or more holes.");
  const points = given.map((end, i) => wireEndAt(project, end, op.path ? `path[${i}]` : i ? "`to`" : "`from`"));
  // Holes repeated back to back would make wires of no length.
  const corners = points.filter((end, i) => i === 0 || !sameHole(end.at, points[i - 1].at));
  if (corners.length < 2) throw new OpError("The wire starts and ends in the same hole.");
  const first = project.wires.length;
  for (let i = 1; i < corners.length; i++) {
    project.wires.push({
      from: corners[i - 1].at, to: corners[i].at,
      ...(op.color ? {color: op.color} : {}), ...(op.width ? {width: op.width} : {}), ...sideOf(op),
    });
  }
  const made = corners.length - 1;
  return made === 1
    ? `Added wires[${first}] from ${corners[0].said} to ${corners[1].said}.`
    : `Added wires[${first}]-[${first + made - 1}] along ${corners.map(end => end.said).join(" → ")}.`;
}

// One wire from `from` to `to`, bending at the holes in `via`.
function addBentWire(project: ProjectFile, op: Op<"add_wire">, fromEnd: WireEnd, toEnd: WireEnd, via: number[][]): string {
  const from = wireEndAt(project, fromEnd, "`from`");
  const to = wireEndAt(project, toEnd, "`to`");
  const wire: SavedWire = {
    from: from.at, to: to.at, ...withBends(project, from.at, to.at, via),
    ...(op.color ? {color: op.color} : {}), ...(op.width ? {width: op.width} : {}), ...sideOf(op),
  };
  project.wires.push(wire);
  return `Added wires[${project.wires.length - 1}] from ${from.said} to ${to.said}${bendsSaid(project, wire)}.`;
}

// One solder path along `path`, or from `from` to `to` bending at `via`. Its bends join like the
// rest of its holes, so a path's corners are just bends here.
function addSolderPath(project: ProjectFile, op: Op<"add_wire">): string {
  if (project.board.type === "breadboard") throw new OpError("Nothing is soldered on a breadboard: join things with jumper wires, or by putting them in one strip.");
  if (op.color !== undefined || op.width !== undefined) throw new OpError("A solder path is bare solder: it takes no `color` or `width`.");
  if (op.side !== undefined) throw new OpError("A solder path is always on the copper side: `side` is for jumper wires.");
  if (op.path && op.via) throw new OpError("Give a solder path's bends as `path` or as `via` with `from` and `to`, not both.");
  const given = op.path ?? (op.from && op.to ? [op.from, ...(op.via ?? []), op.to] : undefined);
  if (!given) throw new OpError("A solder path needs `from` and `to`, or a `path` of two or more holes.");
  const points = given.map((end, i) => wireEndAt(project, end, op.path ? `path[${i}]` : i === 0 ? "`from`" : i === given.length - 1 ? "`to`" : `via[${i - 1}]`, true));
  const [from, to] = [points[0], points[points.length - 1]];
  const wire: SavedWire = {
    from: from.at, to: to.at, ...withBends(project, from.at, to.at, points.slice(1, -1).map(point => point.at), true), kind: "solder",
  };
  project.wires.push(wire);
  return `Added wires[${project.wires.length - 1}], a solder path from ${from.said} to ${to.said}${bendsSaid(project, wire)}.`;
}

// A wire's `via` from the holes given: each on the board (for a jumper, or in the space round it
// for parts off it), a hole repeating the one before it left out. Refuses a wire that would start
// and end in one hole.
function withBends(project: ProjectFile, from: GridPos, to: GridPos, via: number[][], onBoardOnly = false): Pick<SavedWire, "via"> {
  via.forEach((at, k) => onBoardOnly ? checkOnBoard(project, at, `via[${k}]`, SOLDER_ON_BOARD) : checkPlace(project, at, `via[${k}]`));
  const points = [from, ...via.map(toGridPos), to].filter((at, i, all) => i === 0 || !sameHole(at, all[i - 1]));
  if (sameHole(from, to)) throw new OpError(`The wire would start and end in hole ${showPlace(project.board, from)}.`);
  const corners = points.slice(1, -1);
  return corners.length ? {via: corners} : {};
}

const bendsSaid = ({board}: ProjectFile, wire: SavedWire) => wire.via?.length ? `, bending at ${wire.via.map(at => showPlace(board, at)).join(", ")}` : "";

function updateWire(project: ProjectFile, op: Op<"update_wire">): string {
  checkSide(project, op);
  const i = findWire(project, op.wire);
  const solder = isSolderPath(project.wires[i]);
  const from = op.from === undefined ? undefined : wireEndAt(project, op.from, "`from`", solder);
  const to = op.to === undefined ? undefined : wireEndAt(project, op.to, "`to`", solder);
  if (isSolderPath(project.wires[i]) && (op.color !== undefined || op.width !== undefined)) {
    throw new OpError(`wires[${i}] is a solder path: it has no \`color\` or \`width\`.`);
  }
  if (isSolderPath(project.wires[i]) && op.side !== undefined) throw new OpError(`wires[${i}] is a solder path: it's always on the copper side.`);
  const updated: SavedWire = {
    ...project.wires[i], ...(from ? {from: from.at} : {}), ...(to ? {to: to.at} : {}),
    ...(op.color !== undefined ? {color: op.color} : {}), ...(op.width !== undefined ? {width: op.width} : {}),
  };
  if (!updated.color) delete updated.color;
  if (op.side === "top") delete updated.side;
  if (op.side === "bottom") updated.side = "bottom";
  if (sameHole(updated.from, updated.to)) throw new OpError(`The wire would start and end in hole ${showPlace(project.board, updated.from)}.`);
  if (op.via !== undefined) {
    delete updated.via;
    Object.assign(updated, withBends(project, updated.from, updated.to, op.via, solder));
  }
  project.wires[i] = updated;
  return `wires[${i}] now runs from ${from?.said ?? showPlace(project.board, updated.from)} to ${to?.said ?? showPlace(project.board, updated.to)}${bendsSaid(project, updated) || (op.via !== undefined ? ", straight" : "")}.`;
}

function removeWires(project: ProjectFile, op: Op<"remove_wires">): string {
  const indexes = new Set(op.wires.map(selector => findWire(project, selector)));
  const sorted = [...indexes].sort((a, b) => a - b);
  project.wires = project.wires.filter((_, i) => !indexes.has(i));
  return `Removed ${sorted.map(i => `wires[${i}]`).join(", ")}; later wires move up by ${sorted.length === 1 ? "one" : "as many"}.`;
}

// Where a wire end goes: the hole given, or the hole of the pin named, as of this op (so a part
// added earlier in the same edit can be wired to). `said` is how the reply names it. A solder path
// (`onBoardOnly`) stays on the board; a jumper may run off it, to a part in the space round it.
function wireEndAt(project: ProjectFile, end: readonly number[] | string, what: string, onBoardOnly = false): {at: GridPos; said: string} {
  if (typeof end !== "string") {
    if (onBoardOnly) checkOnBoard(project, end, what, SOLDER_ON_BOARD);
    else checkPlace(project, end, what);
    if (project.board.type === "breadboard") checkBreadboardEnd(project, toGridPos(end), what);
    return {at: toGridPos(end), said: showPlace(project.board, end)};
  }
  const pin = findPin(end, pinsByRef(boardPins(project)));
  if (typeof pin === "string") throw new OpError(`${what} ${pin}.`);
  if (onBoardOnly && !isOnBoard(project.board, pin.at)) throw new OpError(`${what} ${pinName(pin)} is off the board. ${SOLDER_ON_BOARD}`);
  // On a breadboard the pin fills its hole: the wire goes in the nearest empty hole of its strip.
  if (project.board.type === "breadboard" && isOnBoard(project.board, pin.at)) {
    const free = emptyHolesOfStrip(project, pin.at)[0];
    if (!free) throw new OpError(`${what} ${pinName(pin)}'s strip has no empty hole left for a wire: move a part, or wire to another of the net's strips.`);
    return {at: free, said: `${pinName(pin)}'s strip at ${showPlace(project.board, free)}`};
  }
  return {at: pin.at, said: `${pinName(pin)} ${showHole(pin.at)}`};
}

// A wire's end on a breadboard goes into a hole, an empty one.
function checkBreadboardEnd(project: ProjectFile, at: GridPos, what: string) {
  const board = project.board;
  if (board.type !== "breadboard" || !isOnBoard(board, at)) return;
  if (!breadboardHole(board, at)) {
    throw new OpError(`${what} ${showHole(at)} is ${breadboardHoleName(board, at)}, where the breadboard has no hole.`);
  }
  if (!takenHoles(project).has(holeKey(at))) return;
  const free = emptyHolesOfStrip(project, at).slice(0, 3);
  throw new OpError(`${what} ${showPlace(board, at)} holds something already, and a breadboard's hole takes one lead or wire end.${free.length ? ` Its strip's empty holes: ${free.map(hole => showPlace(board, hole)).join(", ")}.` : " Its strip has no empty hole."} Or name the pin ("U1.8"), and the wire goes beside it.`);
}

// --- The board ---

function setBoard(project: ProjectFile, op: Op<"set_board">): string {
  const {board} = project;
  if (board.type === "breadboard") throw new OpError("This is the breadboard: change its size with set_breadboard.");
  if (board.panels && (op.offBoardSpace === undefined || op.cols || op.rows || op.type || op.strips || op.appearance))
    throw new OpError("Use set_panel with action update and the board letter as id. Only offBoardSpace applies to the whole assembly.");
  const cols = op.cols ?? board.cols;
  const rows = op.rows ?? board.rows;
  const type = op.type ?? board.type;
  const appearance = resolveAppearance(type, op.appearance, board.appearance);
  if (!board.panels && !appearance?.mounting && project.placedAdvancedComponents.some(part => part.cornerMount)) {
    throw new OpError("Move or remove the corner spacers before disabling mounting holes.");
  }
  const space = op.offBoardSpace ?? offBoardSpace(board);
  if (op.strips && type !== "stripboard") throw new OpError("`strips` is for a stripboard.");
  if (space > MAX_OFF_BOARD_SPACE) throw new OpError(`\`offBoardSpace\` is at most ${MAX_OFF_BOARD_SPACE} holes.`);

  // What's on the board stays put; what's off it keeps its distance from the edges it's past, as in
  // the editor. Nothing may be left out: a part, or a wire with any hole, that wouldn't fit.
  const places = resizedPlaces(project, cols, rows, space);
  const parts = allParts(project).filter(part => !places.parts.has(part.ref)).map(part => part.ref);
  const wires = project.wires.flatMap((wire, i) => places.wires[i]?.length === wirePoints(wire).length ? [] : [`wires[${i}]`]);
  const pads = project.pads.filter(pad => !isOnBoard({cols, rows}, pad.at)).length;
  if (parts.length || wires.length || pads) {
    const what = [
      parts.join(", "),
      wires.length > 6 ? `${wires.length} wires (${wires.slice(0, 6).join(", ")}...)` : wires.join(", "),
      pads ? plural(pads, "note") : "",
    ].filter(Boolean);
    const where = `a board ${cols}×${rows} holes${space ? ` with ${space} holes of space round it` : ""}`;
    throw new OpError(`These wouldn't fit on ${where}: ${what.join("; ")}. Move or remove them first.`);
  }

  if (board.panels) {
    if (space) board.offBoardSpace = space;
    else delete board.offBoardSpace;
    return boardSummary(board);
  }
  const moved: string[] = [];
  for (const part of allParts(project)) {
    const [dc, dr] = places.parts.get(part.ref) as GridPos;
    if (!dc && !dr) continue;
    const shift = (at: GridPos): GridPos => [at[0] + dc, at[1] + dr];
    if (part.kind === "standard-component") {
      part.entry.from = shift(part.entry.from);
      part.entry.to = shift(part.entry.to);
    } else {
      part.entry.at = shift(part.entry.at);
    }
    moved.push(part.ref);
  }
  project.wires.forEach((wire, i) => {
    const route = places.wires[i] as GridPos[];
    if (route.every((at, k) => sameHole(at, wirePoints(wire)[k]))) return;
    wire.from = route[0];
    wire.to = route[route.length - 1];
    if (route.length > 2) wire.via = route.slice(1, -1);
    else delete wire.via;
    moved.push(`wires[${i}]`);
  });

  const details = {
    cols, rows, ...(space ? {offBoardSpace: space} : {}),
    ...(board.holeNames ? {holeNames: board.holeNames} : {}), appearance,
  };
  if (type === "stripboard") {
    const cuts = board.type === "stripboard" ? board.cuts.filter(([c, r]) => c < cols && r < rows) : [];
    project.board = {type, ...details, strips: op.strips ?? (board.type === "stripboard" ? board.strips : "horizontal"), cuts};
  } else {
    project.board = {type, ...details};
  }
  const dropped = board.type === "stripboard" && type === "perfboard" && board.cuts.length;
  const now = project.board;
  const spaceSaid = space ? ` with ${space} holes of space round it for parts off the board (columns ${-space} to ${cols + space - 1}, rows ${-space} to ${rows + space - 1})` : "";
  return `The board is now a ${now.cols}×${now.rows} ${now.type}${now.type === "stripboard" ? ` with ${now.strips} strips` : ""}${spaceSaid}.`
    + (op.appearance === undefined ? "" : ` Board color ${appearance.color}, ${appearance.finish} finish.`)
    + `${dropped ? ` Its ${dropped} cut${dropped === 1 ? " was" : "s were"} dropped.` : ""}`
    + `${moved.length ? ` ${moved.join(", ")} moved with the board edges.` : ""}`;
}

// The breadboards an op asks for, as the file has them; a letter on its own is the one that stays.
function breadboardArrangement(given: string[]): readonly string[] {
  const rows = given.map(row => row.toUpperCase());
  const letters = rows.join("").replace(/ /g, "");
  const arrangement = /^[A-Z]$/.test(letters) ? [letters] : readArrangement(rows);
  if (!arrangement) throw new OpError(`\`arrangement\` is a string for each row of breadboards, with a capital letter of its own for each board and a space where there's none, like ["AB","C"]: 1 to ${MAX_BREADBOARDS} of them.`);
  return arrangement;
}

// The breadboards' size, where each of them stands and the gap between one and the next below, and the
// space kept round them for parts off them (a battery holder, a pot on its leads): everything stays at
// the hole of the same name on the same board, or the change is refused.
function setBreadboard(project: ProjectFile, op: Op<"set_breadboard">): string {
  const board = project.board;
  if (board.type !== "breadboard") throw new OpError('set_breadboard changes the breadboard: give edit_project layout "breadboard".');
  const size = op.size ?? board.size;
  if (!isBreadboardSize(size)) throw new OpError("`size` is \"half\", \"full\" or \"mini\".");
  const space = op.offBoardSpace ?? offBoardSpace(board);
  if (space > MAX_OFF_BOARD_SPACE) throw new OpError(`\`offBoardSpace\` is at most ${MAX_OFF_BOARD_SPACE} holes.`);
  const arrangement = op.arrangement ? breadboardArrangement(op.arrangement) : board.arrangement;
  if (op.gap && breadboardSpan(arrangement).down === 1) throw new OpError('`gap` is the room between a breadboard and one below it: give an `arrangement` with one, like ["A","B"].');
  const gap = op.gap ?? suitedGap(project, size);
  const {entries, dropped} = resizedBreadboard(project, {size, ...(arrangement ? {arrangement} : {}), gap});
  const resized = entries.board as typeof board;
  const lost = [dropped.parts && plural(dropped.parts, "part"), dropped.wires && plural(dropped.wires, "wire"), dropped.notes && plural(dropped.notes, "note")].filter(Boolean);
  if (lost.length) {
    const stay = boardsIn(arrangement).map(({letter}) => letter);
    const gone = boardsIn(board.arrangement).flatMap(({letter}) => stay.includes(letter) ? [] : [letter]);
    throw new OpError(`${lost.join(", ")} wouldn't fit on ${aBreadboard(resized)}${gone.length ? `, without ${joinList(gone)}` : ""}: everything keeps the hole of the same name. Move or remove them first.`);
  }
  const next = {...entries, board: {...resized, ...(space ? {offBoardSpace: space} : {})}};
  if (!space) delete next.board.offBoardSpace;
  const fits = (at: readonly number[]) => isInWorkspace(next.board, toGridPos(at));
  const out = [
    ...allParts({...project, ...next}).filter(part => partPins({...project, ...next, placedIcs: part.kind === "ic" ? [part.entry] : [], placedStandardComponents: part.kind === "standard-component" ? [part.entry] : [], placedAdvancedComponents: part.kind === "advanced-component" ? [part.entry] : []})
      .some(p => p.pins.some(pin => !fits(pin.at)))).map(part => part.ref),
    ...next.wires.flatMap((wire, i) => wirePoints(wire).every(fits) ? [] : [`wires[${i}]`]),
  ];
  if (out.length) throw new OpError(`These wouldn't fit in ${space ? `${space} holes of space` : "no space"} round the breadboard: ${out.join(", ")}.`);
  Object.assign(project, next);
  const several = !!resized.arrangement;
  return `${several ? "The breadboards are" : "The breadboard is"} now ${aBreadboard(next.board)}${space ? ` with ${space} holes of space round ${several ? "them" : "it"} for parts off ${several ? "them" : "it"}` : ""}. ${breadboardPlacesText(next.board)}`;
}

// The board, for an op on its strip cuts.
function stripboard(project: ProjectFile, at: number[][]): {cuts: GridPos[]} {
  const board = project.board;
  if (board.panels) {
    for (const hole of at) if (panelAt(board.panels, toGridPos(hole))?.type !== "stripboard")
      throw new OpError(`Only a stripboard can be cut at ${showHole(hole)}.`);
    return {cuts: panelCuts(board)};
  }
  if (board.type !== "stripboard") throw new OpError("Only a stripboard has cuts: change it with set_board first.");
  at.forEach((hole, i) => checkOnBoard(project, hole, `at[${i}]`));
  return board;
}

function addCuts(project: ProjectFile, op: Op<"add_cuts">): string {
  const board = stripboard(project, op.at);
  const added = op.at.filter((at, i) => !board.cuts.some(cut => sameHole(cut, at)) && !op.at.slice(0, i).some(prev => sameHole(prev, at)));
  board.cuts.push(...added.map(toGridPos));
  if (project.board.panels) project.board.panels = withPanelCuts(project.board.panels, board.cuts);
  return `Cut the strip${added.length === 1 ? "" : "s"} at ${added.map(showHole).join(", ") || "nothing new (already cut)"}.`;
}

function removeCuts(project: ProjectFile, op: Op<"remove_cuts">): string {
  const board = stripboard(project, op.at);
  const before = board.cuts.length;
  board.cuts = board.cuts.filter(cut => !op.at.some(at => sameHole(at, cut)));
  if (project.board.panels) project.board.panels = withPanelCuts(project.board.panels, board.cuts);
  return `Removed ${plural(before - board.cuts.length, "cut")}.`;
}

function setPad(project: ProjectFile, op: Op<"set_pad">): string {
  checkOnBoard(project, op.at, "`at`");
  project.pads = project.pads.filter(pad => !sameHole(pad.at, op.at));
  if (!op.note) return `Removed the note on hole ${showPlace(project.board, op.at)}.`;
  project.pads.push({at: toGridPos(op.at), note: op.note});
  return `Noted "${op.note}" on hole ${showPlace(project.board, op.at)}.`;
}

function setDescription(project: ProjectFile, op: Op<"set_description">): string {
  if (op.text.length > MAX_DESCRIPTION_LENGTH) throw new OpError(`It's ${op.text.length} characters long, past the limit of ${MAX_DESCRIPTION_LENGTH}.`);
  const description = readDescription(op.text);
  if (!description) {
    delete project.description;
    return "Removed the description.";
  }
  project.description = description;
  return `Set the description (${plural(description.length, "character")}).`;
}

// --- The schematic ---

function removeSchematic(project: ProjectFile): string {
  if (!project.schematic) throw new OpError("The project has no schematic.");
  const next = withSchematic(project, undefined);
  delete project.schematic;
  project.requirements = next.requirements;
  return "Removed the schematic. What it connected stays as the project's required connections.";
}

// --- The build order ---

type BuildItemInput = Op<"set_build_order">["steps"][number]["items"][number];

function setBuildOrder(project: ProjectFile, op: Op<"set_build_order">): string {
  if (project.board.type === "breadboard") throw new OpError("A build order is for soldering the board: give layout \"board\".");
  if (!op.steps.length) {
    delete project.build;
    return "Back to the automatic build order, the lowest parts first.";
  }
  const named = new Set<string>();
  const plugged = pluggedParts(project);
  const mounts = boardMountings(project, plugged);
  const steps = op.steps.map((step, s) => ({
    ...(step.title?.trim() ? {title: step.title.trim().slice(0, 120)} : {}),
    ...(step.note?.trim() ? {note: step.note.trim().slice(0, 2000)} : {}),
    items: step.items.map((item, i) => {
      const saved = savedBuildItem(project, plugged, mounts, item, `steps[${s}].items[${i}]`);
      const key = JSON.stringify("part" in saved || "chip" in saved ? {...saved, ref: undefined} : saved);
      if (named.has(key)) throw new OpError(`steps[${s}].items[${i}] is already in a step: name each thing once.`);
      named.add(key);
      return saved;
    }),
  }));
  project.build = {steps};
  const things = steps.reduce((sum, step) => sum + step.items.length, 0);
  return `Set the build order: ${plural(steps.length, "step")} naming ${plural(things, "thing")}; get_build_steps shows where the rest go.`;
}

// A part plugged into female headers (`plugged`, by ref) goes in by being plugged in: by its ref
// alone or as a chip, it's that.
function savedBuildItem(project: ProjectFile, plugged: Map<string, string[]>, mounts: ReturnType<typeof boardMountings>, item: BuildItemInput, where: string): SavedBuildItem {
  if (typeof item === "string") {
    if (item.trim().toLowerCase() === "test") return {test: true};
    const {entry} = findRef(project, item);
    const id = entry.instanceId ?? entry.ref;
    return plugged.has(entry.ref) ? {chip: id, ref: entry.ref} : {part: id, ref: entry.ref};
  }
  if ("chip" in item) {
    const {entry} = findRef(project, item.chip);
    const mount = mounts.get(entry.ref);
    if (mount !== "socket" && mount !== "removable" && !plugged.has(entry.ref)) {
      throw new OpError(`${where}: ${entry.ref} isn't a chip that plugs into a socket, nor a part plugged into female headers; name it by its ref alone.`);
    }
    return {chip: entry.instanceId ?? entry.ref, ref: entry.ref};
  }
  if ("wire" in item) {
    const index = findWire(project, item.wire);
    const wire = project.wires[index];
    return {wire: [wire.from, wire.to]};
  }
  checkOnBoard(project, item.cut, `${where}'s cut`);
  const {board} = project;
  if (!panelCuts(board).some(at => sameHole(at, item.cut))) {
    throw new OpError(`${where}: there's no cut at ${showHole(item.cut)}.`);
  }
  return {cut: toGridPos(item.cut)};
}

// Notes, cuts and solder paths are on the board itself; `why` says so where it helps.
function checkOnBoard(project: ProjectFile, at: readonly number[], what: string, why = "") {
  const {cols, rows} = project.board;
  if (at[0] < 0 || at[1] < 0 || at[0] >= cols || at[1] >= rows) {
    throw new OpError(`${what} ${showHole(at)} is ${offBoard(cols, rows)}.${why ? ` ${why}` : ""}`);
  }
}

const SOLDER_ON_BOARD = "A solder path is solder on the board's copper: it stays on the board.";

// Where a part or a jumper wire may go: a hole of the board, or a place in the space the board keeps
// round it for parts off it (its offBoardSpace: a pot, jack or switch on the case, wired to the board).
function checkPlace(project: ProjectFile, at: readonly number[], what: string) {
  const {board} = project;
  const space = offBoardSpace(board);
  if (!space) {
    checkOnBoard(project, at, what, "For a part off the board (on the case), give the board space round it first: set_board with offBoardSpace.");
    return;
  }
  if (!isInWorkspace(board, toGridPos(at))) throw new OpError(`${what} ${showHole(at)} is ${outsideSpace(board.cols, board.rows, space)}.`);
}

// A part goes all on the board or all off it, never across its edge: refused across it, and said
// when it's off it (", off the board").
function whereItIs(project: ProjectFile, ref: string): string {
  const part = partPins(project).find(p => p.ref === ref);
  if (!part?.pins.length) return "";
  const {board} = project;
  const pins = part.pins.map(pin => pin.at);
  if (offBoardSpace(board) && straddlesEdge(board, pins)) {
    const on = part.pins.filter(pin => isOnBoard(board, pin.at)).map(pin => `${pin.pin} ${showHole(pin.at)}`);
    const off = part.pins.filter(pin => !isOnBoard(board, pin.at)).map(pin => `${pin.pin} ${showHole(pin.at)}`);
    throw new OpError(`${ref} would sit across the board's edge, pins ${on.join(", ")} on it and ${off.join(", ")} off it: a part goes all on the board or all off it.`);
  }
  if (board.type === "breadboard") {
    const lost = part.pins.filter(pin => isOnBoard(board, pin.at) && !hasHole(board, pin.at));
    if (lost.length) {
      throw new OpError(`${ref} would have ${pinsByPlace(board, lost)} where there's no hole. ${part.kind === "ic" ? CHIP_HINT : "render_board shows where the holes are."}`);
    }
  }
  return pins.every(at => !isOnBoard(board, at)) ? ", off the board" : "";
}

// Pins without a hole, by where they'd be: "pins 2 and 3 (A's channel at 10), pin 8 (A's edge)".
function pinsByPlace(board: Extract<ProjectFile["board"], {type: "breadboard"}>, pins: PlacedPin[]): string {
  const places = new Map<string, string[]>();
  for (const pin of pins) places.set(breadboardHoleName(board, pin.at), [...(places.get(breadboardHoleName(board, pin.at)) ?? []), String(pin.pin)]);
  return [...places].map(([place, numbers]) => `pin${numbers.length === 1 ? "" : "s"} ${joinList(numbers)} (${place})`).join(", ");
}

const CHIP_HINT = 'A chip lies across the channel: leave out `rotation` and give `at` as pin 1\'s hole, in row e ("e5"). A wide dev board can go across a breadboard and the one below it (set_breadboard\'s arrangement ["A","B"]): give `at` in row a of the upper one ("A:a5").';
