import type {Enclosure, Enclosures} from "./enclosure";
import type {BoardAppearance} from "./board-appearance";
import {GridPos} from "./grid";
import {type CustomPartSpec, modelIdFor} from "../parts/custom-parts";
import {FOOTPRINT_CORRECTIONS} from "../parts/footprint-corrections";
import type {PinNames} from "../parts/pin-names";
import type {SavedProgram} from "./programs";
import type {CircuitRequirements} from "./requirements";
import type {SavedSchematic} from "./schematic/schematic-file";
import {hasOffBoardItems} from "./off-board";
import type {BreadboardSetup} from "./breadboard";

// The project file format, version 20. Positions are grid [column, row] pairs counted from the
// top-left hole (column = left to right, row = top to bottom), not pixels, and only holes with a
// note are listed. Older files are still read, see read-project-file.ts:
// - version 19: the same, minus microcontroller sketches and the optional enclosure designs.
// - version 18: one soldered board.
// - version 17: the same as 18, minus parts with a corrected footprint (a placed part's `footprint`).
// - version 16: one breadboard only.
// - version 15: the same, minus the breadboard (`breadboard`), the circuit built a second way.
// - version 14: the same, minus the names the board's own printing gives its holes (the board's
//   `holeNames`) and the schematic (`schematic`).
// - version 13: the same as 14, minus what to place for a required part not on the board yet (a
//   requirements component's `part`) and a required net's own name (its `name`), which an
//   imported schematic's netlist brings (requirements.ts, src/integrations).
// - version 12: the same as 13, minus parts and wires off the board (in the board's `offBoardSpace`).
// - version 11: the same as 12, minus the order to build the board in (`build`).
// - version 10: the same as 11, minus a placed fixed-pin part's own pin names (`pinDescription`).
// - version 9: the same as 10, minus the description (`description`).
// - version 8: the same as 9, minus wires on the solder side (a wire's `side`).
// - version 7: the same as 8, minus circuit requirements (`requirements`).
// - version 6: the same as 7, minus part identities (a placed part's `instanceId`).
// - version 5: the same as 6, minus custom parts (a fixed-pin part's `custom`).
// - version 4: the same as 5, minus solder paths (a wire's `kind`).
// - version 3: the same as 4, minus bent wires (a wire's `via`).
// - version 2: the same as 3, minus the board type (always a perfboard) and part refs.
// - version 1 (no `version` field): pixel coordinates, every hole listed, the whole IC catalog.
export const PROJECT_FILE_VERSION = 20;

// A file says the oldest version that holds everything in it: 20 with sketches, 19 with several soldered boards,
// else 18 with a part whose corrected footprint
// has its pins in other holes than before (`footprint`), else 17 with several breadboards, else 13
// with a part or wire off the board, else 9 with a wire on the solder side, else 8 with requirements, else 6 with a
// custom part, else 5 with a solder path, else 4 if a wire bends, else 3. So a board without them
// still opens in editors and tools from before. Part identities (version 7) don't raise it: older
// readers skip the field, and identities only matter to requirements, which are version 8. Nor does
// the description (version 10): older readers skip it too, and the board is the same without it.
// Nor do a placed part's own pin names (version 11): older readers show the part's own names instead.
// Nor does the build order (version 12): older readers build the board in their own order. Nor
// does an empty space round the board (version 13's `offBoardSpace`): only what's placed in it. Nor
// do the parts still to place and the nets' names of requirements (version 14): older readers keep
// the parts required and name the nets after their pins. Nor do the board's own hole names (version
// 15): older readers name the holes their own way.
// The schematic (version 15) also leaves the version unchanged. Older readers keep its requirements.
// Sketches require version 20 so an older reader refuses the file before it can discard source code.
// Nor does the breadboard (version 16, `breadboard`): older readers open the board without it. A
// file whose own board is a breadboard (one of the breadboard's views, as programs pass it round,
// breadboardProject() in layouts.ts) is 16: no older reader knows that board. Several breadboards
// (version 17) do raise it: an older reader would keep only the first one's circuit. A corrected footprint
// (version 18) raises it only when its pins moved: an older reader would connect the wrong holes. One
// whose body alone changed connects the same there, so it doesn't. Nor does the enclosure (version 20): older
// readers skip it, and the board is the same without it.
export type FileVersion = 3 | 4 | 5 | 6 | 8 | 9 | 13 | 16 | 17 | 18 | 19 | 20;

export function fileVersionFor(
  project: Pick<ProjectFile, "board" | "wires" | "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents" | "requirements" | "breadboard" | "programs">,
): FileVersion {
  if (project.programs?.length) return 20;
  if (project.board.panels) return 19;
  if ([project, project.breadboard].some(layout => layout?.placedAdvancedComponents.some(hasMovedPins))) return 18;
  if (project.breadboard?.board.arrangement || (project.board.type === "breadboard" && project.board.arrangement)) return 17;
  if (project.board.type === "breadboard") return 16;
  if (hasOffBoardItems(project)) return 13;
  if (project.wires.some(wire => wire.side === "bottom")) return 9;
  if (project.requirements) return 8;
  if (project.placedAdvancedComponents.some(part => part.custom)) return 6;
  if (project.wires.some(wire => wire.kind === "solder")) return 5;
  return project.wires.some(wire => wire.via?.length) ? 4 : 3;
}

// Whether a placed part's pins are in other holes than an older reader would put them.
function hasMovedPins(part: SavedAdvancedComponent): boolean {
  return !!part.footprint && FOOTPRINT_CORRECTIONS[modelIdFor(part)]?.wrong === "pins";
}

export type Rotation = 0 | 90 | 180 | 270;

// A perfboard has a separate copper pad around every hole: nothing is connected until it's wired.
// A stripboard has long copper strips instead, each connecting a whole line of holes. A breadboard
// (version 16) is solderless: spring contacts join its holes in fixed strips of five and along its
// power rails (breadboard.ts). A project's own board is a perfboard or a stripboard; its breadboard
// is the project's `breadboard`.
export type BoardType = "perfboard" | "stripboard" | "breadboard";
// A board parts are soldered on: what a project's own board is.
export type SolderedBoardType = Exclude<BoardType, "breadboard">;

// Which way a stripboard's strips run. "horizontal": every hole in the same row is on one strip.
// "vertical": every hole in the same column is.
export type StripDirection = "horizontal" | "vertical";

// An assembly uses one grid for placements and jumpers. Only the panels have copper.
// Each panel's cuts and printing are local to its top-left hole.
export type Panel = {id: string; name?: string; x: number; y: number} &
  (Omit<SavedPerfboard, "panels" | "offBoardSpace"> | Omit<SavedStripboard, "panels" | "offBoardSpace">);

export interface SavedPerfboard {
  panels?: Panel[];
  type: "perfboard";
  cols: number;
  rows: number;
  offBoardSpace?: number;
  holeNames?: SavedHoleNames;
  appearance?: BoardAppearance;
}

export interface SavedStripboard {
  panels?: never;
  type: "stripboard";
  cols: number;
  rows: number;
  offBoardSpace?: number;
  holeNames?: SavedHoleNames;
  appearance?: BoardAppearance;
  strips: StripDirection;
  // Holes where the strip is cut (drilled through). A cut splits its strip in two, and the cut
  // hole itself connects to neither side: a lead in it is connected to nothing.
  cuts: GridPos[];
}

// A solderless breadboard (version 16), as the project's `breadboard` has it. Its size says its
// grid, holes and contacts (breadboard.ts: "half", 400 holes; "full", 830; "mini", 170, no rails).
// There may be up to four of that size (version 17), beside each other and one below another as
// `arrangement` pictures them: a line for each row of boards, a capital letter for each board and a
// space where there's none (["AB", "C"]: B to the right of A, C below A). `gap`, 0 to 12, is the empty
// rows between a board and the one below it, where there's more than one row. Both are absent for one
// on its own. They share one grid, so `cols` and `rows` are the whole of it, gaps and places without a
// board too, written for programs that only want the grid. Positions on it count from its grid's
// top-left corner, like any board's, though there's no hole there: its holes are where breadboard.ts
// says (column 1 at grid column 1, rows j to f, the channel, e to a, the rails beyond them), each other
// board's as far from its own corner. It may keep space round it for parts off it, as any board may (a
// battery holder, a pot on its leads).
export interface SavedBreadboard extends BreadboardSetup {
  panels?: never;
  type: "breadboard";
  cols: number;
  rows: number;
  offBoardSpace?: number;
  // Never set: a breadboard's holes have the names it prints (breadboard.ts). Here so every board
  // can be asked.
  holeNames?: undefined;
}

// `offBoardSpace` (version 13): how many holes of space the board keeps round it, on every side,
// for parts that aren't on it (a pot, jack or switch on the case, a battery holder), wired to it.
// Absent: none. Places there are columns from -offBoardSpace to cols + offBoardSpace - 1 (rows
// likewise) that aren't on the board itself. Parts and jumper wires may be placed there; notes,
// cuts and solder paths stay on the board. Off the board there are no holes and no copper: what's
// in one place there (a part's pin and the wire ends soldered to it) is joined, and nothing else.
// A part goes all on the board or all off it. See off-board.ts.
export type SavedBoard = SavedPerfboard | SavedStripboard | SavedBreadboard;

// `holeNames` (version 15): how the board's own printing names its holes, where that isn't the
// usual way (a piece cut from a bigger board, a board lettered along the top), so the names the
// editor gives holes (round the board's edge, in the build guide, the component list and the
// board's checks) are the ones on the board in hand. Only names for people: positions in the file
// are still [col, row] from the top-left hole. Absent, or any field left out: the rows are
// lettered from A at the top, the columns numbered from 1 at the left, so the top-left hole is
// "A1". A hole's name is its lettered line's label, then its numbered line's ("A14", "C5"). See
// hole-names.ts.
export interface SavedHoleNames {
  // Which lines are lettered (A to Z, then AA, AB…): "rows" or "columns". The others are numbered.
  letters?: "rows" | "columns";
  // The edge the columns are counted from: "left" or "right".
  colsFrom?: "left" | "right";
  // The edge the rows are counted from: "top" or "bottom".
  rowsFrom?: "top" | "bottom";
  // The label of the column (row) at that edge, counted from 1 as a whole number: 1 is "1", or
  // "A" when lettered; 3 is "3" or "C"; 27 is "27" or "AA". The next one in is one more.
  firstCol?: number;
  firstRow?: number;
}

// A hole with a note on it ("+9V", "GND", "to battery"). Purely a label: it says nothing about
// what's connected. (Files from before notes were the only mark may give a hole a `color` too;
// it's ignored.)
export interface SavedPad {
  at: GridPos;
  note: string;
}

// What a wire is made of (version 5):
// - "jumper": an insulated jumper wire on the component side. It joins the holes at its two ends
//   and nothing else: not the holes it passes over, and not its corners.
// - "solder": a solder path, a trail of solder bridging pad to pad on the copper side. Bare metal,
//   so it joins every hole it runs over: its ends, its corners and each hole along the way
//   (solderPathHoles() in wire-path.ts), and any solder path it touches. A cut hole on a
//   stripboard has no copper for it to join, so whatever is in one stays unconnected.
export type WireKind = "jumper" | "solder";

// A wire: a jumper unless `kind` says otherwise.
export interface SavedWire {
  from: GridPos;
  to: GridPos;
  // Where it bends on its way from `from` to `to`, in order (version 4): it runs straight from
  // hole to hole through these. A jumper's corner is a bend over a hole, never a joint; a solder
  // path's joins that hole like the rest of its holes. Absent: straight.
  via?: GridPos[];
  // Absent: "jumper". Only solder paths say it.
  kind?: WireKind;
  // A jumper's insulation colour and thickness (drawing px). A solder path has neither.
  color?: string;
  width?: number;
  // Which face of the board a jumper lies on (version 9). Absent: "top", the component side.
  // A "bottom" jumper is on the solder side: it joins the holes at its ends like any jumper (so a
  // wire or a pin in the same hole is on its net), but never goes over or under a top wire, since
  // they're on different faces. Only jumpers have it; a solder path is always on the copper side.
  side?: WireSide;
}

export type WireSide = "top" | "bottom";

// Every placed part has a `ref`: its reference designator (R1, C2, U1...), unique on the board
// ignoring case. See part-refs.ts.

// Optional board-only assembly detail. Older readers ignore it, as with pin names.
export type Mounting = "socket" | "direct" | "headers" | "removable" | "wire-legs" | "top" | "bottom";

export interface SavedIc {
  mounting?: Mounting;
  instanceId?: string;
  ref: string;
  name: string;
  // Pin columns and rows as placed, i.e. already swapped by any 90/270 rotation.
  widthPin: number;
  heightPin: number;
  rotation: Rotation;
  pinDescription: Record<number, string>;
  // Top-left pin.
  at: GridPos;
  // The catalog category the chip was placed from; "modules…" parts are drawn as boards. Absent in
  // files from before this was recorded.
  category?: string;
  // A user-made chip's datasheet: a link to it, http or https, at most 500 characters
  // (keptDatasheetLink in src/parts/datasheets.ts). A built-in chip's is known by its name and
  // isn't in the file. Older readers skip it.
  datasheet?: string;
}

export interface SavedStandardComponent {
  instanceId?: string;
  ref: string;
  definitionId: string;
  from: GridPos;
  to: GridPos;
  value?: string;
  color?: string;
}

export interface SavedAdvancedComponent {
  // Stand a compatible module on its pin row. Omitted for flat boards.
  upright?: true;
  // A spacer in a mounting drill. "at" identifies the corner (see cornerIndex),
  // but the spacer occupies no electrical hole.
  cornerMount?: true;
  mounting?: Mounting;
  instanceId?: string;
  ref: string;
  definitionId: string;
  // The anchor pin (the definition's pins[0]), or a grid-sizable block's top-left pin.
  at: GridPos;
  rotation: Rotation;
  rows: number;
  cols: number;
  value?: string;
  // Version 18: 2 on a part whose catalog footprint was corrected (src/parts/footprint-corrections.ts) and
  // that has the corrected one. Absent on such a part, it's from before that and keeps the pins' holes and
  // the body it was placed with, which the board checks report. Never on any other part. Only a corrected
  // part whose pins moved raises the file's version, as an older reader would put them where they were.
  footprint?: 2;
  // Version 11: this one part's pin names, by pin number ("1": "+5V", "2": "GND"), for a connector
  // whose pins mean something here. They replace the definition's own names on the board and in
  // the nets; a blank one ("") shows a pin the definition names by its number. Only pins the part
  // has, each name at most 24 characters and only where it differs from the definition's own
  // (src/parts/pin-names.ts). Only this placed part is renamed, never the catalog entry it came
  // from; the MCP server writes it through `edit_project`'s `pinNames`, as does the editor's Pin
  // Names action.
  pinDescription?: PinNames;
  // A user-made part (version 6, definitionId "custom"): its whole definition, so the board needs
  // nothing else to draw it and know its pins (src/parts/custom-parts.ts): `name`, `cols` x `rows`
  // holes of body, its `pins` in order, each `at` a [column, row] within the body from its top-left
  // hole with an optional `label`, and optionally `refPrefix`, `color` (the body's) and `id` (its
  // entry in the editor's catalog). `at` above is pin 1's hole. With `shape`, the id of a built-in
  // fixed-pin part (e.g. "transistor", a TO-92), it's that part's package with its own name and pin
  // names: the package decides its pins' holes (`cols`, `rows` and each `at` are written to match,
  // so a reader without shapes still finds the same pins) and how it's drawn; `color` is unused.
  // `datasheet` may link to its datasheet, as a chip's does.
  custom?: CustomPartSpec;
}

// A user-made IC catalog entry. Loading a file adds these to the catalog (keyed by id) rather
// than replacing it.
export interface SavedCustomIc {
  id?: number;
  name: string;
  widthPin: number;
  heightPin: number;
  pinDescription: Record<number, string>;
  // Where the part is listed in the Components panel; absent in files from before the catalog.
  category?: string;
  // A link to its datasheet, as a placed chip's.
  datasheet?: string;
}

// The order to build the board in, as its maker set it (version 12): the steps of its build guide,
// in order, each naming what goes on the board then. Without it a board is built in the automatic
// order, the lowest parts first (src/project-file/build-order.ts, src/parts/build-stages.ts), and
// anything on the board no step names goes where that order would put it, so a board changed in a
// program that doesn't know about steps still builds whole.
export interface SavedBuildPlan {
  steps: SavedBuildStep[];
}

export interface SavedBuildStep {
  // The step's name ("Power supply") and a note to whoever builds it ("Bend R3's leads first"):
  // without a title it's named after what's in it.
  title?: string;
  note?: string;
  // What goes in, in order.
  items: SavedBuildItem[];
}

// One thing done in a step:
// - {part}: a placed part put in, by its `instanceId` (or else its ref, as a file written by hand
//   may name it); the editor writes the ref beside the id for people to read. A chip goes into its
//   socket in a step of its own, {chip}, also by its id: {part} is its socket. A part plugged into
//   female headers (plugged-parts.ts), which follows from where it is, goes in only as {chip}.
// - {wire}: a wire or solder path, by the holes at its two ends (either way round).
// - {cut}: a stripboard's cut, by its hole.
// - {test}: looking the board over and testing it before the chips go in.
export type SavedBuildItem =
  | {part: string; ref?: string}
  | {chip: string; ref?: string}
  | {wire: [GridPos, GridPos]}
  | {cut: GridPos}
  | {test: true};

// The circuit built on a solderless breadboard (version 16): its own board, wires and parts, beside
// the project's board (the perfboard or stripboard it's soldered on) and its schematic. The same
// parts: a part on both has the same `instanceId` and ref, value, colour and pin names on both, as
// its symbol in the schematic does, and the requirements check both. Only jumper wires: nothing on
// a breadboard is soldered, so no solder paths, cuts or wires on its underside, and a hole takes
// one lead or one wire end (a check warns otherwise, board-checks.ts). Absent: nothing's on one.
// Older readers skip it, so it doesn't raise a file's version unless there are several breadboards
// (version 17). layouts.ts gives it as a project file
// of its own (breadboardProject()) for everything that reads boards.
export interface SavedBreadboardLayout {
  board: SavedBreadboard;
  // Holes with a note ("+9V" on a rail).
  pads: SavedPad[];
  wires: SavedWire[];
  placedIcs: SavedIc[];
  placedStandardComponents: SavedStandardComponent[];
  placedAdvancedComponents: SavedAdvancedComponent[];
}

export interface ProjectFile {
  // The enclosure of the soldered board (version 20). As with the build order this does not
  // raise the minimum reader version.
  enclosure?: Enclosure;
  // With multiple boards, each design belongs to a panel by ID instead.
  enclosures?: Enclosures;
  requirements?: CircuitRequirements;
  // The circuit drawn as a schematic, when its maker drew one (version 15): symbols, wires, net
  // labels and power ports on a sheet of its own (schematic/schematic-file.ts). While there is one,
  // `requirements` are its connections (schematic/schematic-requirements.ts).
  schematic?: SavedSchematic;
  // The order to build it in, when its maker set one (version 12).
  build?: SavedBuildPlan;
  // The circuit on a breadboard too, when it's built on one (version 16).
  breadboard?: SavedBreadboardLayout;
  // What's in its microcontrollers (version 20): a program for each part that has one (programs.ts), on whichever of
  // the board, the breadboard and the schematic that part is.
  programs?: SavedProgram[];
  // What the board is and how it works, in its maker's words, for whoever opens it (version 10). Up
  // to 20,000 characters of a small part of Markdown, no raw HTML: # headings, - and 1. lists,
  // **bold**, *italic*, `code`, [links](https://...). A part's ref in it, with or without a pin (R1,
  // U1.8, D1.K), finds that part on the board where it's shown. See description.ts.
  description?: string;
  version: FileVersion;
  board: SavedBoard;
  pads: SavedPad[];
  wires: SavedWire[];
  // One array per kind, each in stacking order (see PartState.parts).
  placedIcs: SavedIc[];
  placedStandardComponents: SavedStandardComponent[];
  placedAdvancedComponents: SavedAdvancedComponent[];
  customIcs: SavedCustomIc[];
}

// Project files carry the browser's custom IC catalog. Only repeat a catalog link if the same
// name and URL are already in the project itself. Unrelated chips can share a name.
export function projectIcEntries(catalog: SavedCustomIc[], project: Pick<ProjectFile, "placedIcs" | "breadboard" | "schematic" | "requirements">): SavedCustomIc[] {
  if (!catalog.some(ic => ic.datasheet)) return catalog;
  const links = new Set<string>();
  const remember = ({name, datasheet}: Pick<SavedCustomIc, "name" | "datasheet">) => {
    if (datasheet) links.add(JSON.stringify([name, datasheet]));
  };
  project.placedIcs.forEach(remember);
  project.breadboard?.placedIcs.forEach(remember);
  for (const {part} of project.schematic?.symbols ?? []) if (part.kind === "ic") remember(part);
  for (const {part} of project.requirements?.components ?? []) if (part?.kind === "ic") remember(part);
  return catalog.map(ic => {
    if (!ic.datasheet || links.has(JSON.stringify([ic.name, ic.datasheet]))) return ic;
    const copy = {...ic};
    delete copy.datasheet;
    return copy;
  });
}
