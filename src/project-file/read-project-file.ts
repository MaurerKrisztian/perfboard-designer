import {assembly, MAX_BOARD_SIDE, MAX_PANELS} from "./panels";
import {panelProblem} from "./edit-panels";
import type {Panel} from "./project-file";
import {cornerHole} from "./mounting-holes";
import {readMounting} from "./mounting";
import {GRID_PITCH_PX, GridPos, holesAlong, pxToGrid} from "./grid";
import {
  fileVersionFor, PROJECT_FILE_VERSION, ProjectFile, Rotation, SavedAdvancedComponent, SavedBoard, SavedBreadboardLayout, SavedCustomIc,
  SavedIc, SavedPad, SavedPerfboard, SavedStandardComponent, SavedWire
} from "./project-file";
import {BoardRefs, refPrefixFor} from "./part-refs";
import {
  newFootprint, plannedCatalogDefinitionFor, CUSTOM_PART_ID, CustomPartPin, CustomPartSpec, customPartShape, MAX_CUSTOM_PART_SIDE, shapedPartSpec,
} from "../parts/custom-parts";
import {CORRECTED_FOOTPRINT} from "../parts/footprint-corrections";
import {AdvancedComponentDefinition} from "../parts/advanced-component-definitions";
import {advancedPinCount} from "../parts/part-geometry";
import {keptDatasheetLink} from "../parts/datasheets";
import {keptPinNames, MAX_PIN_NAME_LENGTH, PinNames} from "../parts/pin-names";
import {ensureComponentIds} from "./component-ids";
import {readRequirements, RequiredPart} from "./requirements";
import {getComponentDefinition, samePartAnyPackage} from "../parts/component-definitions";
import {readDescription} from "./description";
import {readBuildPlan} from "./build-order";
import {MAX_OFF_BOARD_SPACE} from "./off-board";
import {readAppearance} from "./board-appearance";
import {keptHoleNames} from "./hole-names";
import {readSchematic} from "./schematic/read-schematic";
import {breadboardBoard, BreadboardSize, isBreadboardSize, readArrangement} from "./breadboard";
import {placedEntries} from "./part-plans";
import {partRefs, readPrograms} from "./programs";

// Reads any version of a project file into the current ProjectFile shape. Pure: no DOM and no
// editor state, so the editor (file and localStorage loads) and the 3D viewer share it.

// Thrown for anything that can't be read as a project at all. The message is shown to the user.
export class ProjectFileError extends Error {}

export interface ReadProjectResult {
  project: ProjectFile;
  // Entries left out because they were malformed or fell off the board (and the space round it).
  skipped: number;
}

const NOT_A_PROJECT = "This file isn't a Perfboard Designer project.";
// A bigger board almost certainly means a corrupt or hostile file, and building it would hang the
// tab. Far beyond any real perfboard (the largest preset is 29 x 43).
export {MAX_BOARD_SIDE};

type Entry = Record<string, unknown>;

function asEntry(value: unknown): Entry | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Entry : undefined;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function positiveNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

// Pin counts and block sizes: whole and at least 1.
function wholeCount(value: unknown): number | undefined {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : undefined;
}

function rotation(value: unknown): Rotation {
  const n = Number(value);
  return n === 90 || n === 180 || n === 270 ? n : 0;
}

function pinLabels(value: unknown): Record<number, string> {
  const labels: Record<number, string> = {};
  const entry = asEntry(value);
  if (!entry) return labels;
  for (const key of Object.keys(entry)) {
    const pin = Number(key);
    const label = entry[key];
    if (Number.isInteger(pin) && pin > 0 && typeof label === "string") labels[pin] = label;
  }
  return labels;
}

// A placed part's own pin names (SavedAdvancedComponent.pinDescription), as the editor keeps them
// (keptPinNames): only for pins the part has, so a hostile pin number can't make every drawing of
// it build a huge list, and only where they differ from the names its definition `def` gives.
function pinNames(value: unknown, def: AdvancedComponentDefinition | undefined, rows: number, cols: number): PinNames | undefined {
  return keptPinNames(pinLabels(value), def, def ? advancedPinCount(def, rows, cols) : Infinity);
}

function readCustomIc(entry: Entry): SavedCustomIc | undefined {
  const widthPin = wholeCount(entry.widthPin);
  const heightPin = wholeCount(entry.heightPin);
  if (!widthPin || !heightPin) return undefined;
  const id = Number(entry.id);
  return {
    ...(Number.isFinite(id) && entry.id !== null && entry.id !== "" ? {id} : {}),
    name: text(entry.name) ?? "Custom IC",
    widthPin,
    heightPin,
    pinDescription: pinLabels(entry.pinDescription),
    ...(typeof entry.category === "string" ? {category: entry.category} : {}),
    ...optional("datasheet", keptDatasheetLink(entry.datasheet)),
  };
}

const REF_PREFIX = /^[A-Za-z]{1,4}$/;
const MAX_LABEL_LENGTH = MAX_PIN_NAME_LENGTH;

// A custom part's definition (SavedAdvancedComponent.custom), or undefined if it can't be one: a
// body of 1 to MAX_CUSTOM_PART_SIDE holes a side and at least one pin, each in its own hole of it,
// or a known package (`shape`), whose holes it takes.
export function readCustomPart(value: unknown): CustomPartSpec | undefined {
  const entry = asEntry(value);
  if (!entry) return undefined;
  const refPrefix = typeof entry.refPrefix === "string" && REF_PREFIX.test(entry.refPrefix) ? entry.refPrefix.toUpperCase() : undefined;
  const id = text(entry.id)?.slice(0, 64);
  const name = text(entry.name)?.trim().slice(0, 60);
  const datasheet = optional("datasheet", keptDatasheetLink(entry.datasheet));
  // A known package decides the size and the pins' holes; only the pins' names are read.
  const shapeId = text(entry.shape)?.trim().slice(0, 64);
  const shape = customPartShape(shapeId);
  if (shape) {
    const labels = Array.isArray(entry.pins) ? entry.pins.map(item => text(asEntry(item)?.label)?.trim().slice(0, MAX_LABEL_LENGTH) ?? "") : [];
    return shapedPartSpec(shape, {...(id ? {id} : {}), name: name || shape.name, ...(refPrefix ? {refPrefix} : {}), labels, ...datasheet});
  }
  const cols = wholeCount(entry.cols);
  const rows = wholeCount(entry.rows);
  if (!cols || !rows || cols > MAX_CUSTOM_PART_SIDE || rows > MAX_CUSTOM_PART_SIDE || !Array.isArray(entry.pins)) return undefined;
  const pins: CustomPartPin[] = [];
  const taken = new Set<string>();
  for (const item of entry.pins) {
    const pin = asEntry(item);
    const at = pin && Array.isArray(pin.at) && pin.at.length === 2 ? pin.at : undefined;
    const [col, row] = at ?? [];
    if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || row < 0 || col >= cols || row >= rows) return undefined;
    if (taken.has(`${col},${row}`)) return undefined;
    taken.add(`${col},${row}`);
    const label = text(pin?.label)?.trim().slice(0, MAX_LABEL_LENGTH);
    pins.push({at: [col, row], ...(label ? {label} : {})});
  }
  if (!pins.length) return undefined;
  const color = text(entry.color)?.trim().slice(0, 32);
  return {
    ...(id ? {id} : {}), name: name || "Custom Module",
    ...(refPrefix ? {refPrefix} : {}), cols, rows, pins, ...(color ? {color} : {}),
    // A package this build doesn't have: drawn as a plain module, and kept for one that has it.
    ...(shapeId ? {shape: shapeId} : {}), ...datasheet,
  };
}

// Bigger than any chip or pin block a board could hold: a plan asking for more is corrupt.
export const MAX_PLANNED_PINS_A_SIDE = 100;

// What to place for a required part not on the board yet (requirements.ts's RequiredPart), read as
// strictly as a placed part's entry, so placing it can't put anything on the board a file couldn't.
// Undefined, and so dropped, when it isn't one this build can place.
export function readRequiredPart(value: unknown): RequiredPart | undefined {
  const entry = asEntry(value);
  if (!entry) return undefined;
  const definitionId = text(entry.definitionId);
  if (entry.kind === "standard-component") {
    if (!definitionId || !getComponentDefinition(definitionId)) return undefined;
    return {kind: "standard-component", definitionId, ...optional("value", text(entry.value)), ...optional("color", text(entry.color))};
  }
  if (entry.kind === "advanced-component") {
    if (!definitionId) return undefined;
    const isCustom = entry.custom !== undefined || definitionId === CUSTOM_PART_ID;
    const custom = isCustom ? readCustomPart(entry.custom) : undefined;
    if (isCustom && !custom) return undefined;
    const def = plannedCatalogDefinitionFor({definitionId, custom});
    if (!def?.pinOffsets.length) return undefined;
    const rows = wholeCount(entry.rows) ?? 1;
    const cols = wholeCount(entry.cols) ?? 1;
    if (rows > MAX_PLANNED_PINS_A_SIDE || cols > MAX_PLANNED_PINS_A_SIDE) return undefined;
    return {
      kind: "advanced-component", definitionId: custom ? CUSTOM_PART_ID : definitionId,
      ...(entry.rotation === undefined ? {} : {rotation: rotation(entry.rotation)}),
      ...(def.gridSizable ? {rows, cols} : {}),
      ...(entry.upright === true && def?.uprightBody ? {upright: true as const} : {}),
      ...optional("value", text(entry.value)), ...(custom ? {custom} : {}),
      ...optional("pinDescription", pinNames(entry.pinDescription, def, rows, cols)),
    };
  }
  if (entry.kind === "ic") {
    const name = text(entry.name);
    const widthPin = wholeCount(entry.widthPin);
    const heightPin = wholeCount(entry.heightPin);
    if (!name || !widthPin || !heightPin || widthPin > MAX_PLANNED_PINS_A_SIDE || heightPin > MAX_PLANNED_PINS_A_SIDE) return undefined;
    return {
      kind: "ic", name, widthPin, heightPin, pinDescription: pinLabels(entry.pinDescription),
      ...(typeof entry.category === "string" ? {category: entry.category} : {}),
      ...optional("datasheet", keptDatasheetLink(entry.datasheet)),
    };
  }
  return undefined;
}

// The custom IC list kept in localStorage, which uses the same entry shape as project files.
export function readCustomIcs(raw: unknown): SavedCustomIc[] {
  return Array.isArray(raw)
    ? raw.map(asEntry).map(entry => entry && readCustomIc(entry)).filter((ic): ic is SavedCustomIc => !!ic)
    : [];
}

class Reader {
  skipped = 0;

  // `space`: the holes of space the board keeps round it for parts off it (version 13).
  constructor(readonly cols: number, readonly rows: number, readonly space = 0) {
    if (cols > MAX_BOARD_SIDE || rows > MAX_BOARD_SIDE) {
      throw new ProjectFileError(`This board is too large to open (the limit is ${MAX_BOARD_SIDE} x ${MAX_BOARD_SIDE} holes).`);
    }
  }

  onBoard(col: number | undefined, row: number | undefined): GridPos | undefined {
    if (col === undefined || row === undefined || !Number.isInteger(col) || !Number.isInteger(row)) return undefined;
    return col >= 0 && row >= 0 && col < this.cols && row < this.rows ? [col, row] : undefined;
  }

  // On the board or in the space round it.
  inWorkspace(col: unknown, row: unknown): GridPos | undefined {
    if (typeof col !== "number" || typeof row !== "number" || !Number.isInteger(col) || !Number.isInteger(row)) return undefined;
    const s = this.space;
    return col >= -s && row >= -s && col < this.cols + s && row < this.rows + s ? [col, row] : undefined;
  }

  // Version 2: a [column, row] pair. A hole of the board: where notes, cuts and solder paths go.
  gridPos(value: unknown): GridPos | undefined {
    return Array.isArray(value) && value.length === 2 ? this.onBoard(value[0], value[1]) : undefined;
  }

  // A [column, row] pair on the board or off it, in the space round it: where parts and jumper
  // wires go (version 13).
  place(value: unknown): GridPos | undefined {
    return Array.isArray(value) && value.length === 2 ? this.inWorkspace(value[0], value[1]) : undefined;
  }

  bend(value: unknown): GridPos | undefined {
    if (!Array.isArray(value) || value.length !== 2 || !value.every(n => typeof n === "number" && Number.isInteger(2 * n))) return undefined;
    const [c, r] = value;
    return this.inWorkspace(Math.floor(c), Math.floor(r)) && this.inWorkspace(Math.ceil(c), Math.ceil(r)) ? [c, r] : undefined;
  }

  // Version 1: pixel coordinates, which must sit exactly on a hole.
  pxPos(x: unknown, y: unknown): GridPos | undefined {
    if (typeof x !== "number" || typeof y !== "number") return undefined;
    return this.onBoard(pxToGrid(x), pxToGrid(y));
  }

  // Reads each entry of a list, leaving out (and counting) the ones `read` rejects.
  list<T>(value: unknown, read: (entry: Entry) => T | undefined): T[] {
    const result: T[] = [];
    for (const item of Array.isArray(value) ? value : []) {
      const entry = asEntry(item);
      const parsed = entry && read(entry);
      if (parsed) result.push(parsed);
      else this.skipped++;
    }
    return result;
  }

  // Holes with a note only: an entry without one (an older file's coloured hole) says nothing
  // worth keeping.
  pads(value: unknown, read: (entry: Entry) => {at?: GridPos; note?: string}): SavedPad[] {
    const pads: SavedPad[] = [];
    for (const item of Array.isArray(value) ? value : []) {
      const entry = asEntry(item);
      if (!entry) continue;
      const {at, note} = read(entry);
      if (!note) continue;
      if (!at) {
        this.skipped++;
        continue;
      }
      pads.push({at, note});
    }
    return pads;
  }

  // A perfboard of this size. Every version 1 and 2 board is one.
  perfboard(surface?: unknown): SavedPerfboard {
    const appearance = readAppearance("perfboard", surface, this);
    return {type: "perfboard", cols: this.cols, rows: this.rows, appearance};
  }

  // Version 3's board entry. Anything but a stripboard reads as a perfboard. Any version may name
  // its holes its own way (version 15's `holeNames`): older readers skip them, so the file's
  // version doesn't say.
  board(entry: Entry): SavedBoard {
    const space = this.space ? {offBoardSpace: this.space} : {};
    if (entry.type === "breadboard" && isBreadboardSize(entry.size)) return readBreadboardBoard(entry.size, entry, this.space);
    const holeNames = keptHoleNames(entry.holeNames);
    const details = {...space, ...(holeNames ? {holeNames} : {})};
    if (entry.type !== "stripboard") return {...this.perfboard(entry.appearance), ...details};
    const appearance = readAppearance("stripboard", entry.appearance, this);
    return {
      type: "stripboard", cols: this.cols, rows: this.rows, ...details, appearance,
      strips: entry.strips === "vertical" ? "vertical" : "horizontal",
      cuts: this.cuts(entry.cuts),
    };
  }

  // A wire's corners (version 4), undefined if any isn't somewhere `place` allows (a hole of the
  // board, or for a jumper the space round it too): a wire bent somewhere else can't be drawn as it
  // was meant. A corner repeating the hole before it says nothing.
  corners(value: unknown, from: GridPos, place: (value: unknown) => GridPos | undefined): GridPos[] | undefined {
    if (value === undefined) return [];
    if (!Array.isArray(value)) return undefined;
    const corners: GridPos[] = [];
    for (const item of value) {
      const at = place(item);
      if (!at) return undefined;
      const [col, row] = corners[corners.length - 1] ?? from;
      if (at[0] !== col || at[1] !== row) corners.push(at);
    }
    return corners;
  }

  // A stripboard's cut holes, each listed once.
  cuts(value: unknown): GridPos[] {
    const cuts: GridPos[] = [];
    const seen = new Set<string>();
    for (const item of Array.isArray(value) ? value : []) {
      const at = this.gridPos(item);
      if (!at) {
        this.skipped++;
        continue;
      }
      const key = `${at[0]},${at[1]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cuts.push(at);
    }
    return cuts;
  }

  result(board: SavedBoard, project: Omit<ProjectFile, "version" | "board">): ReadProjectResult {
    giveEveryPartARef(project);
    ensureComponentIds(project, true);
    return {project: {version: fileVersionFor({board, ...project}), board, ...project}, skipped: this.skipped};
  }
}

// Every part keeps the ref the file gives it, if that's well-formed and no earlier part took it;
// the rest are numbered after them. Version 1 and 2 files have no refs, so all their parts are
// numbered, in file order: U1, U2..., R1, R2...
function giveEveryPartARef(project: Pick<ProjectFile, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">) {
  const parts = [
    ...project.placedIcs.map(entry => ({entry, kind: "ic" as const, definitionId: undefined})),
    ...project.placedStandardComponents.map(entry => ({entry, kind: "standard-component" as const, definitionId: entry.definitionId})),
    ...project.placedAdvancedComponents.map(entry => ({entry, kind: "advanced-component" as const, definitionId: entry.definitionId, custom: entry.custom})),
  ];
  const refs = new BoardRefs();
  const unnamed = parts.filter(({entry}) => !refs.claim(entry.ref));
  for (const part of unnamed) part.entry.ref = refs.claimNext(refPrefixFor(part));
}

function optional<K extends string, V>(key: K, value: V | undefined): {[P in K]?: V} {
  return (value === undefined ? {} : {[key]: value}) as {[P in K]?: V};
}

// The holes of space a board keeps round it for parts off it (version 13), 0 for none. Any version
// may have it: a board with nothing in the space is written as the version its other contents need.
function offBoardSpaceOf(entry: Entry): number {
  const space = Math.round(Number(entry.offBoardSpace));
  return Number.isFinite(space) && space > 0 ? Math.min(space, MAX_OFF_BOARD_SPACE) : 0;
}

// Versions 2 to 21: grid positions. Version 3 added the board type (with a stripboard's cuts) and
// part refs, version 4 bent wires, version 5 solder paths, version 6 custom parts, version 9 wires on the solder side, version 10 the description, version 11 parts' own pin names, version 12 the build order, version 13 parts and wires off the board, version 14 parts to place and nets' names in the requirements, version 15 the board's own hole names and the schematic, version 16 the breadboard, version 17 several breadboards, version 18 corrected footprints, version 19 multiple soldered boards, version 20 microcontroller sketches, version 21 half-grid jumper bends. A version 2 board
// is always a perfboard, and its parts are given refs on reading.
type GridVersion = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21;

function readGridFile(data: Entry, version: GridVersion): ReadProjectResult {
  const boardEntry = asEntry(data.board);
  if (!boardEntry) throw new ProjectFileError(NOT_A_PROJECT);
  const r = readerFor(boardEntry, version);
  if (!r) throw new ProjectFileError(NOT_A_PROJECT);
  let board = version >= 3 ? r.board(boardEntry) : r.perfboard();
  if (boardEntry.panels !== undefined) {
    if (boardEntry.type !== "perfboard" || !Array.isArray(boardEntry.panels) || boardEntry.panels.length > MAX_PANELS)
      throw new ProjectFileError("Invalid board assembly.");
    const panels = boardEntry.panels.map((raw): Panel => {
      const p = asEntry(raw);
      if (!p || p.panels !== undefined || p.offBoardSpace !== undefined
        || typeof p.id !== "string" || typeof p.x !== "number" || typeof p.y !== "number"
        || typeof p.cols !== "number" || typeof p.rows !== "number" || (p.type !== "perfboard" && p.type !== "stripboard"))
        throw new ProjectFileError("Invalid board in assembly.");
      const local = new Reader(p.cols, p.rows);
      const single = local.board(p);
      if (single.type === "breadboard" || local.skipped) throw new ProjectFileError("Invalid panel or cut.");
      const name = text(p.name)?.trim().slice(0, 32);
      return {...single, id: p.id, x: p.x, y: p.y, ...(name ? {name} : {})};
    });
    try {
      board = assembly(panels, r.space);
    } catch (error) {
      throw new ProjectFileError((error as Error).message);
    }
    if (board.cols !== r.cols || board.rows !== r.rows) throw new ProjectFileError("Assembly dimensions do not match its boards.");
  }
  const {pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents} = readLayout(r, data, version, board);

  const customIcs = r.list(data.customIcs, readCustomIc);

  let requirements;
  try {
    requirements = readRequirements(data.requirements, readRequiredPart);
  } catch (error) {
    throw new ProjectFileError(error instanceof Error ? error.message : "Invalid requirements.");
  }
  const description = readDescription(data.description);
  // Any version may have one: older editors leave it be, and a file without the field is the same.
  const build = readBuildPlan(data.build, (value: unknown) => r.place(value));
  // Any version may have one too, as older readers skip it.
  const {schematic, skipped: schematicSkipped} = readSchematic(data.schematic, readRequiredPart);
  const result = r.result(board, {
    pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents, customIcs,
    ...(requirements ? {requirements} : {}), ...(description ? {description} : {}), ...(build ? {build} : {}),
    ...(schematic ? {schematic} : {}),
  });
  // Any version may have one as well (version 16), older readers skipping it.
  const breadboard = readBreadboard(data.breadboard, result.project);
  if (breadboard.layout) result.project.breadboard = breadboard.layout;
  if (board.panels) {
    const problem = panelProblem(result.project);
    if (problem) throw new ProjectFileError(problem);
  }
  // Accept pre-release sketches in older files, then upgrade only if a sketch survived validation.
  const {programs, skipped: programsSkipped} = Array.isArray(data.programs) && data.programs.length
    ? readPrograms(data.programs, partRefs(result.project)) : {skipped: 0};
  if (programs) result.project.programs = programs;
  if (programs || breadboard.layout) result.project.version = fileVersionFor(result.project);
  return {...result, skipped: result.skipped + schematicSkipped + breadboard.skipped + programsSkipped};
}

function readBreadboardBoard(size: BreadboardSize, entry: Entry, space: number) {
  // A `count` alone, from before breadboards could stand beside each other: so many, one below another.
  const {count} = entry;
  const stack = count === 2 || count === 3 || count === 4 ? ["A", "B", "C", "D"].slice(0, count) : undefined;
  const arrangement = readArrangement(entry.arrangement) ?? stack;
  const gap = typeof entry.gap === "number" ? entry.gap : undefined;
  return breadboardBoard({size, arrangement, gap}, space);
}

// A reader for a board entry's grid: its size (a breadboard's from what size it is), and the space
// it keeps round it (version 13). Undefined for an entry with no size.
function readerFor(boardEntry: Entry, version: GridVersion): Reader | undefined {
  const space = version >= 3 ? offBoardSpaceOf(boardEntry) : 0;
  if (version >= 3 && boardEntry.type === "breadboard" && isBreadboardSize(boardEntry.size)) {
    const shape = readBreadboardBoard(boardEntry.size, boardEntry, space);
    return new Reader(shape.cols, shape.rows, space);
  }
  const cols = wholeCount(boardEntry.cols);
  const rows = wholeCount(boardEntry.rows);
  return cols && rows ? new Reader(cols, rows, space) : undefined;
}

// A layout's notes, wires and parts (the board's, or the breadboard's), read onto `r`'s grid.
function readLayout(r: Reader, data: Entry, version: GridVersion, board: SavedBoard) {
  // Where a part or a jumper may go: on the board, or off it in the space round it.
  const place = (value: unknown) => r.place(value);
  const hole = (value: unknown) => r.gridPos(value);

  const pads = r.pads(data.pads, entry => ({at: r.gridPos(entry.at), note: text(entry.note)}));

  const wires = r.list<SavedWire>(data.wires, entry => {
    // A solder path is bare solder on the board's copper: only ever on the board.
    const solder = version >= 5 && entry.kind === "solder";
    const at = solder ? hole : place;
    const from = at(entry.from);
    const to = at(entry.to);
    if (!from || !to) return undefined;
    const via = version >= 4 ? r.corners(entry.via, from, version >= 21 && !solder ? value => r.bend(value) : at) : [];
    if (!via) return undefined;
    // The last corner can't be the end hole either.
    const last = via[via.length - 1];
    if (last && last[0] === to[0] && last[1] === to[1]) via.pop();
    // A solder path is bare solder: no colour or thickness to keep.
    if (solder) return {from, to, ...(via.length ? {via} : {}), kind: "solder"};
    return {
      from, to, ...(via.length ? {via} : {}),
      ...optional("color", text(entry.color)), ...optional("width", positiveNumber(entry.width)),
      ...(version >= 9 && entry.side === "bottom" ? {side: "bottom" as const} : {}),
    };
  });

  const placedIcs = r.list<SavedIc>(data.placedIcs, entry => {
    const at = place(entry.at);
    const widthPin = wholeCount(entry.widthPin);
    const heightPin = wholeCount(entry.heightPin);
    if (!at || !widthPin || !heightPin) return undefined;
    return {
      instanceId: text(entry.instanceId), ref: text(entry.ref) ?? "", name: text(entry.name) ?? "Component", widthPin, heightPin,
      rotation: rotation(entry.rotation), pinDescription: pinLabels(entry.pinDescription), at,
      ...optional("mounting", readMounting({name: text(entry.name) ?? "Component", category: text(entry.category)}, entry.mounting)),
      ...(typeof entry.category === "string" ? {category: entry.category} : {}),
      ...optional("datasheet", keptDatasheetLink(entry.datasheet)),
    };
  });

  const placedStandardComponents = r.list<SavedStandardComponent>(data.placedStandardComponents, entry => {
    const definitionId = text(entry.definitionId);
    const from = place(entry.from);
    const to = place(entry.to);
    if (!definitionId || !from || !to) return undefined;
    return {instanceId: text(entry.instanceId), ref: text(entry.ref) ?? "", definitionId, from, to, ...optional("value", text(entry.value)), ...optional("color", text(entry.color))};
  });

  const placedAdvancedComponents = r.list<SavedAdvancedComponent>(data.placedAdvancedComponents, entry => {
    const definitionId = text(entry.definitionId);
    if (!definitionId) return undefined;
    // A custom part can't be drawn or wired without its definition.
    const isCustom = version >= 6 && (entry.custom !== undefined || definitionId === CUSTOM_PART_ID);
    const custom = isCustom ? readCustomPart(entry.custom) : undefined;
    if (isCustom && !custom) return undefined;
    const rows = wholeCount(entry.rows) ?? 1;
    const cols = wholeCount(entry.cols) ?? 1;
    const def = plannedCatalogDefinitionFor({definitionId, custom});
    const drill = entry.cornerMount === true && !custom && def?.spacerHeightMm && board.type !== "breadboard"
      && (board.panels || board.appearance?.mounting) && Array.isArray(entry.at) && entry.at.length === 2
      && cornerHole(board, [entry.at[0], entry.at[1]]);
    const at = drill ? drill.corner : place(entry.at);
    if (!at) return undefined;
    return {
      instanceId: text(entry.instanceId), ref: text(entry.ref) ?? "", definitionId: custom ? CUSTOM_PART_ID : definitionId, at, rotation: rotation(entry.rotation),
      rows, cols,
      ...(drill ? {cornerMount: true as const} : {}),
      ...optional("mounting", readMounting({definitionId, custom}, board.type === "breadboard" && def?.gridSizable ? undefined : entry.mounting)),
      ...(entry.upright === true && def?.uprightBody ? {upright: true as const} : {}),
      // Only this says it's not the footprint from before a correction, which it otherwise keeps.
      ...(entry.footprint === CORRECTED_FOOTPRINT ? newFootprint({definitionId, custom}) : {}),
      ...optional("value", text(entry.value)), ...(custom ? {custom} : {}),
      ...optional("pinDescription", pinNames(entry.pinDescription, def, rows, cols)),
    };
  });

  return {pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents};
}

// The project's breadboard (version 16), read as strictly as its board: a breadboard of a size this
// build knows (else none), its entries on its grid, bad ones left out and counted. Its parts are the
// project's: one with a board part's identity is that part, so it takes that part's ref and facts
// (else, a different part, it's given an identity of its own); one only on the breadboard keeps its
// ref if no other part of the project has it, else gets the lowest free one.
function readBreadboard(value: unknown, project: ProjectFile): {layout?: SavedBreadboardLayout; skipped: number} {
  const data = asEntry(value);
  const boardEntry = data && asEntry(data.board);
  if (!data || !boardEntry || boardEntry.type !== "breadboard" || !isBreadboardSize(boardEntry.size)) return {skipped: data ? 1 : 0};
  const r = readerFor(boardEntry, PROJECT_FILE_VERSION) as Reader;
  const board = readBreadboardBoard(boardEntry.size, boardEntry, r.space);
  const read = readLayout(r, data, PROJECT_FILE_VERSION, board);
  // Nothing on a breadboard is soldered, and it has no underside to wire: a solder path is left
  // out, a jumper said to be underneath lies on top.
  const wires = read.wires.filter(wire => wire.kind !== "solder").map(wire => {
    const onTop = {...wire};
    delete onTop.side;
    return onTop;
  });
  const layout: SavedBreadboardLayout = {board, ...read, wires};
  matchBoardParts(layout, project);
  return {layout, skipped: r.skipped + read.wires.length - wires.length};
}

// The breadboard's parts as the board's: the same part (identity, kind and part) the board's facts,
// another one an identity and a ref no board part has. A two-lead part keeps its own definition where
// the board's is the same part in another package: a surface-mount one on the board is mounted
// through the holes on the breadboard (samePartAnyPackage()).
function matchBoardParts(layout: SavedBreadboardLayout, project: ProjectFile) {
  const board = placedEntries(project);
  const ids = new Set(board.keys());
  const kept = new Map<string, string>();
  const sameAs = (id: string | undefined) => id ? board.get(id) : undefined;
  for (const entry of layout.placedIcs) {
    const twin = sameAs(entry.instanceId);
    if (twin?.kind === "ic" && twin.entry.name === entry.name && twin.entry.heightPin * twin.entry.widthPin === entry.heightPin * entry.widthPin) {
      Object.assign(entry, {ref: twin.entry.ref, pinDescription: {...twin.entry.pinDescription}});
      if (twin.entry.datasheet) entry.datasheet = twin.entry.datasheet; else delete entry.datasheet;
    } else if (entry.instanceId && ids.has(entry.instanceId)) entry.instanceId = undefined;
  }
  for (const entry of layout.placedStandardComponents) {
    const twin = sameAs(entry.instanceId);
    if (twin?.kind === "standard-component") {
      const {ref, definitionId, value, color} = twin.entry;
      Object.assign(entry, {ref, definitionId: samePartAnyPackage(entry.definitionId, definitionId) ? entry.definitionId : definitionId});
      if (value) entry.value = value; else delete entry.value;
      if (color) entry.color = color; else delete entry.color;
    } else if (entry.instanceId && ids.has(entry.instanceId)) entry.instanceId = undefined;
  }
  for (const entry of layout.placedAdvancedComponents) {
    const twin = sameAs(entry.instanceId);
    if (twin?.kind === "advanced-component" && twin.entry.definitionId === entry.definitionId) {
      const {ref, value, pinDescription, custom} = twin.entry;
      entry.ref = ref;
      if (value) entry.value = value; else delete entry.value;
      if (pinDescription) entry.pinDescription = {...pinDescription}; else delete entry.pinDescription;
      if (custom) entry.custom = custom;
    } else if (entry.instanceId && ids.has(entry.instanceId)) entry.instanceId = undefined;
  }
  for (const [id, entry] of placedEntries(layout)) if (board.has(id)) kept.set(id, entry.entry.ref);
  // Refs: the board's parts', the shared parts' (theirs too), then each breadboard-only part's own
  // where it's free, the rest numbered after them.
  const refs = new BoardRefs([...board.values()].map(part => part.entry.ref));
  const own = [
    ...layout.placedIcs.map(entry => ({entry, kind: "ic" as const, definitionId: undefined})),
    ...layout.placedStandardComponents.map(entry => ({entry, kind: "standard-component" as const, definitionId: entry.definitionId})),
    ...layout.placedAdvancedComponents.map(entry => ({entry, kind: "advanced-component" as const, definitionId: entry.definitionId, custom: entry.custom})),
  ].filter(({entry}) => !(entry.instanceId && kept.has(entry.instanceId)));
  const unnamed = own.filter(({entry}) => !refs.claim(entry.ref));
  for (const part of unnamed) part.entry.ref = refs.claimNext(refPrefixFor(part));
  ensureComponentIds(layout, true, ids);
}

// Version 1: pixel coordinates, every hole listed, and the whole IC catalog (built-ins included).
// Reads what the version 1 loader kept, with the same fallbacks.
function readV1(data: Entry): ReadProjectResult {
  const canvas = asEntry(data.canvas);
  const width = canvas && positiveNumber(canvas.width);
  const height = canvas && positiveNumber(canvas.height);
  const cols = width && holesAlong(width);
  const rows = height && holesAlong(height);
  if (!cols || !rows) throw new ProjectFileError(NOT_A_PROJECT);
  const r = new Reader(cols, rows);

  const pads = r.pads(data.dots, entry => ({at: r.pxPos(entry.x, entry.y), note: text(entry.description)}));

  const point = (value: unknown) => {
    const entry = asEntry(value);
    return entry && r.pxPos(entry.x, entry.y);
  };

  const wires = r.list<SavedWire>(data.lines, entry => {
    const from = point(entry.start);
    const to = point(entry.end);
    if (!from || !to) return undefined;
    return {from, to, ...optional("color", text(entry.color)), ...optional("width", positiveNumber(entry.width))};
  });

  const placedIcs = r.list<SavedIc>(data.placedIcs, entry => {
    const widthPin = wholeCount(entry.widthPin);
    const heightPin = wholeCount(entry.heightPin);
    const x = entry.topLeftDotX;
    const y = entry.topLeftDotY;
    if (!widthPin || !heightPin || typeof x !== "number" || typeof y !== "number") return undefined;
    // The version 1 loader snapped an IC whose corner wasn't on a hole to the nearest one.
    const nearest = (px: number, count: number) =>
      Math.min(count - 1, Math.max(0, Math.round((px - GRID_PITCH_PX / 2) / GRID_PITCH_PX)));
    return {
      ref: "", name: text(entry.name) ?? "Component", widthPin, heightPin,
      rotation: rotation(entry.rotationAngle), pinDescription: pinLabels(entry.pinDescription),
      at: [nearest(x, r.cols), nearest(y, r.rows)],
    };
  });

  const placedStandardComponents = r.list<SavedStandardComponent>(data.placedStandardComponents, entry => {
    const definitionId = text(entry.definitionId);
    const from = r.pxPos(entry.startDotX, entry.startDotY);
    const to = r.pxPos(entry.endDotX, entry.endDotY);
    if (!definitionId || !from || !to) return undefined;
    return {ref: "", definitionId, from, to, ...optional("value", text(entry.value)), ...optional("color", text(entry.color))};
  });

  const placedAdvancedComponents = r.list<SavedAdvancedComponent>(data.placedAdvancedComponents, entry => {
    const definitionId = text(entry.definitionId);
    const at = r.pxPos(entry.anchorDotX, entry.anchorDotY);
    if (!definitionId || !at) return undefined;
    return {
      ref: "", definitionId, at, rotation: rotation(entry.rotationAngle),
      rows: wholeCount(entry.rows) ?? 1, cols: wholeCount(entry.cols) ?? 1,
      ...optional("value", text(entry.value)),
    };
  });

  // Only user-made entries: the built-ins are part of the app, not the project.
  const customIcs = r.list(
    (Array.isArray(data.ICs) ? data.ICs : []).filter(ic => asEntry(ic)?.isCustom),
    readCustomIc
  );

  return r.result(r.perfboard(), {pads, wires, placedIcs, placedStandardComponents, placedAdvancedComponents, customIcs});
}

export function readProjectFile(raw: unknown): ReadProjectResult {
  const data = asEntry(raw);
  if (!data) throw new ProjectFileError(NOT_A_PROJECT);
  // Version 1 never had a `board`, so a file without a version that has one was written by hand
  // (or by a program) to the current format, and only left the version out.
  if (data.version === undefined) return asEntry(data.board) ? readGridFile(data, PROJECT_FILE_VERSION) : readV1(data);
  if (typeof data.version === "number" && Number.isInteger(data.version) && data.version >= 2 && data.version <= PROJECT_FILE_VERSION) {
    return readGridFile(data, data.version as GridVersion);
  }
  if (typeof data.version === "number" && data.version > PROJECT_FILE_VERSION) {
    throw new ProjectFileError(
      "This project was saved by a newer version of Perfboard Designer. Reload the page to get the latest version, then open it again."
    );
  }
  throw new ProjectFileError(NOT_A_PROJECT);
}
