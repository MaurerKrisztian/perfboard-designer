import {contactCheck} from "./breadboard-holes";
import type {Part} from "../interfaces/placed-part.interface";
import {IDot} from "../interfaces/dot.interface";
import {ILine} from "../interfaces/line.interface";
import {Canvas} from "../state/Canvas";
import {DotState} from "../state/DotState";
import {LineState} from "../state/LineState";
import {PartState} from "../state/PartState";
import {SelectionState} from "../state/SelectionState";
import {ToolState} from "../state/ToolState";
import {GridPos, gridToPx, holesAlong, toGridPos, wireGridPos} from "../project-file/grid";
import {SavedWire} from "../project-file/project-file";
import {buildDotIndex, dotPositionKey} from "./dot-lookup";
import {linePoints} from "./line-path";
import {lineFromWire, PartEntry, partEntry, partFromEntry} from "./project/board-entries";
import {savedWire} from "./project/save-project";
import {placeItems} from "./placed-parts";
import {programOf, setProgram} from "./programs";
import {deleteItems} from "./delete-selection";
import {setActiveTool} from "./active-tool";
import {redrawCanvas} from "./draw-canvas";
import {tell} from "./ask-dialog";
import {BoardState} from "../state/BoardState";
import {panelAt} from "../project-file/panels";
import {isInWorkspace, isOnBoard, straddlesEdge} from "../project-file/off-board";
import type {Program} from "../project-file/programs";
import {partPins} from "../project-file/pin-positions";

// Copy, cut, paste and duplicate for the selected parts and wires (Ctrl+C, X, V and D, and the
// selection bar's Duplicate). A copy is their project-file entries with every hole counted from
// the copy's top-left corner, so it pastes onto any board, another project's too, and nothing
// done to the board afterwards changes it. Pasted parts are new parts: new refs (the lowest free
// for their kind) and new identities, a microcontroller with the program it had. Pasted wires don't join
// or split the wires they land on.

interface Copy {
  parts: PartEntry[];
  // Each part's program, for a microcontroller that has one.
  programs: (Program | undefined)[];
  wires: SavedWire[];
  // Its size in holes.
  cols: number;
  rows: number;
  // Where its top-left corner was on the board it was copied from.
  from: GridPos;
  // The holes it uses, from its corner: all that each part's box covers, and each wire's ends
  // and corners. Where it lands, these should be free.
  cells: GridPos[];
  // Each part's pins, from its corner: where it lands, a part goes all on the board or all off it
  // (src/features/off-board.ts).
  pins: GridPos[][];
  // Each surface-mount part's pads, from its corner: where it lands, they're on the board's own holes.
  pads: GridPos[][];
}

let clipboard: Copy | undefined;

const holeKey = ([col, row]: GridPos) => `${col},${row}`;

// Every hole in the box from `a` to `b`.
function holesBetween(a: GridPos, b: GridPos): GridPos[] {
  const holes: GridPos[] = [];
  for (let col = Math.min(a[0], b[0]); col <= Math.max(a[0], b[0]); col++) {
    for (let row = Math.min(a[1], b[1]); row <= Math.max(a[1], b[1]); row++) holes.push([col, row]);
  }
  return holes;
}

// The corners of the box around a part: its pins and the holes it covers.
function partBox(part: Part): [GridPos, GridPos] {
  // A copied corner spacer pastes as ordinary hardware on the grid.
  if (part.kind === "advanced-component" && part.anchorDot.mount) {
    const [c, r] = part.anchorDot.mount.corner;
    return [[c - 1, r - 1], [c + 1, r + 1]];
  }
  const holes = [...part.getOccupiedPositions(), ...part.getPinPositions()].map(toGridPos);
  const cols = holes.map(([col]) => col), rows = holes.map(([, row]) => row);
  return [[Math.min(...cols), Math.min(...rows)], [Math.max(...cols), Math.max(...rows)]];
}

function shiftedEntry(saved: PartEntry, [dc, dr]: GridPos): PartEntry {
  const move = ([col, row]: GridPos): GridPos => [col + dc, row + dr];
  if (saved.kind === "standard-component") return {kind: saved.kind, entry: {...saved.entry, from: move(saved.entry.from), to: move(saved.entry.to)}};
  if (saved.kind === "ic") return {kind: saved.kind, entry: {...saved.entry, at: move(saved.entry.at)}};
  return {kind: saved.kind, entry: {...saved.entry, at: move(saved.entry.at)}};
}

function shiftedWire(wire: SavedWire, [dc, dr]: GridPos): SavedWire {
  const move = ([col, row]: GridPos): GridPos => [col + dc, row + dr];
  return {...wire, from: move(wire.from), to: move(wire.to), ...(wire.via ? {via: wire.via.map(move)} : {})};
}

function copyOf(parts: Part[], lines: ILine[]): Copy | undefined {
  if (!parts.length && !lines.length) return undefined;
  const boxes = parts.map(partBox);
  const wireHoles = lines.flatMap(line => linePoints(line).map(wireGridPos));
  const corners = [...boxes.flat(), ...wireHoles];
  const left = Math.floor(Math.min(...corners.map(([col]) => col))), top = Math.floor(Math.min(...corners.map(([, row]) => row)));
  const right = Math.ceil(Math.max(...corners.map(([col]) => col))), bottom = Math.ceil(Math.max(...corners.map(([, row]) => row)));
  const back: GridPos = [-left, -top];
  const copied = parts.map(part => {
    // A copy of its own: a part's nested fields (a custom part's spec) mustn't be shared.
    const saved = structuredClone(partEntry(part));
    delete saved.entry.instanceId;
    if (saved.kind === "advanced-component") delete saved.entry.cornerMount;
    saved.entry.ref = "";
    return shiftedEntry(saved, back);
  });
  const pins = partPins({
    placedIcs: copied.flatMap(saved => saved.kind === "ic" ? [saved.entry] : []),
    placedStandardComponents: copied.flatMap(saved => saved.kind === "standard-component" ? [saved.entry] : []),
    placedAdvancedComponents: copied.flatMap(saved => saved.kind === "advanced-component" ? [saved.entry] : []),
  });
  return {
    parts: copied,
    programs: parts.map(part => programOf(part.instanceId)),
    wires: lines.map(line => shiftedWire(savedWire(line), back)),
    cols: right - left + 1,
    rows: bottom - top + 1,
    from: [left, top],
    cells: [...boxes.flatMap(([a, b]) => holesBetween(a, b)), ...wireHoles].map(([col, row]) => [col - left, row - top]),
    pins: pins.map(part => part.mountingHole ? [part.mountingHole] : part.pins.map(pin => pin.at)),
    pads: pins.flatMap(part => part.side === "bottom" ? [part.pins.map(pin => pin.at)] : []),
  };
}

// The board, and the space it keeps round it for parts off it.
function boardSize(): {cols: number; rows: number; offBoardSpace: number} {
  return {cols: holesAlong(Canvas.gridWidth), rows: holesAlong(Canvas.gridHeight), offBoardSpace: BoardState.offBoardSpace};
}

// Whether the copy fits with its top-left corner at this hole: all of it on the board or in the
// space round it, each part all on the board or all off it, and a surface-mount part on it.
function fits(copy: Copy, [col, row]: GridPos, check?: ReturnType<typeof contactCheck>): boolean {
  const board = boardSize();
  const space = board.offBoardSpace;
  const inside = (at: GridPos) => isInWorkspace(board, at);
  if (!inside([col, row]) || !inside([col + copy.cols - 1, row + copy.rows - 1])) return false;
  const shift = ([c, r]: GridPos): GridPos => [c + col, r + row];
  const panels = BoardState.setup.panels;
  if (panels) {
    const owner = (at: GridPos) => panelAt(panels, shift(at)) ?? (!isOnBoard(board, shift(at)) ? "off" : undefined);
    if (copy.pins.some(pins => pins.some(at => !owner(at) || owner(at) !== owner(pins[0])))) return false;
    if (copy.wires.some(w => !owner(w.from) || !owner(w.to) || (w.kind === "solder" &&
      [w.to, ...w.via ?? []].some(at => owner(at) !== owner(w.from) || owner(at) === "off")))) return false;
  }
  if (space && copy.pins.some(pins => straddlesEdge(board, pins.map(shift)))) return false;
  if (copy.pads.some(pads => pads.some(at => !isOnBoard(board, shift(at))))) return false;
  return !check || check([...copy.pins.flat(), ...copy.wires.flatMap(wire => [wire.from, wire.to])].map(shift));
}

// The holes the board's parts and wires use, as the copy's cells count them.
function usedHoles(): Set<string> {
  const used = new Set<string>();
  for (const part of PartState.parts) for (const hole of holesBetween(...partBox(part))) used.add(holeKey(hole));
  for (const line of LineState.lines) for (const dot of linePoints(line)) used.add(holeKey(wireGridPos(dot)));
  return used;
}

// Where a copy goes with no pointer to put it at: beside where it was copied from (below, right,
// above or left of it, a hole apart), else the first free place on the board from the top left.
// Nowhere free: overlapping, at the first of those it fits. Undefined: it's bigger than the board.
function placeFor(copy: Copy): GridPos | undefined {
  const [col, row] = copy.from;
  const beside: GridPos[] = [[col, row + copy.rows + 1], [col + copy.cols + 1, row], [col, row - copy.rows - 1], [col - copy.cols - 1, row]];
  const {cols, rows} = boardSize();
  const anywhere: GridPos[] = [];
  for (let r = 0; r + copy.rows <= rows; r++) for (let c = 0; c + copy.cols <= cols; c++) anywhere.push([c, r]);
  const check = BoardState.isBreadboard ? contactCheck() : undefined;
  const places = [...beside, ...anywhere].filter(place => fits(copy, place, check));
  const used = usedHoles();
  const isFree = ([c, r]: GridPos) => copy.cells.every(([dc, dr]) => !used.has(holeKey([c + dc, r + dr])));
  return places.find(isFree) ?? places[0];
}

// The copy with its top-left corner at `hole`, moved back onto the board (or into the space round
// it) as far as it has to be, and on to the nearest place where no part of it sits across the
// board's edge.
function placeAt(copy: Copy, [col, row]: GridPos): GridPos | undefined {
  const {cols, rows, offBoardSpace: space} = boardSize();
  if (copy.cols > cols + 2 * space || copy.rows > rows + 2 * space) return undefined;
  const corner: GridPos = [
    Math.max(-space, Math.min(col, cols + space - copy.cols)), Math.max(-space, Math.min(row, rows + space - copy.rows)),
  ];
  const check = BoardState.isBreadboard ? contactCheck() : undefined;
  if (fits(copy, corner, check)) return corner;
  const reach = Math.max(copy.cols, copy.rows) + 1;
  const near: GridPos[] = [];
  for (let dc = -reach; dc <= reach; dc++) {
    for (let dr = -reach; dr <= reach; dr++) near.push([corner[0] + dc, corner[1] + dr]);
  }
  const distance = ([c, r]: GridPos) => Math.hypot(c - corner[0], r - corner[1]);
  return near.filter(place => fits(copy, place, check)).sort((a, b) => distance(a) - distance(b))[0] ?? placeFor(copy);
}

// Puts a copy on the board with its top-left corner at `corner`, which it fits from, as one
// undoable step, and selects what it put there. In Select mode, so it can be dragged away.
function putDown(copy: Copy, corner: GridPos) {
  if (ToolState.active.kind !== "select") setActiveTool({kind: "select"});
  const dots = buildDotIndex();
  const dotAt = ([col, row]: GridPos) => dots.get(dotPositionKey(gridToPx(col + corner[0]), gridToPx(row + corner[1]))) as IDot;
  const parts = copy.parts.map(saved => partFromEntry(structuredClone(saved), dotAt));
  if (BoardState.isBreadboard) {
    for (const part of parts) if (part.kind === "advanced-component" && part.mounting === "bottom") part.mounting = undefined;
  }
  placeItems(parts, copy.wires.map(wire => lineFromWire(wire, dotAt)));
  parts.forEach((part, i) => copy.programs[i] && setProgram(part.instanceId, copy.programs[i]));
  redrawCanvas();
}

function tooBig() {
  if (BoardState.isBreadboard) {
    void tell("No free holes", "Each pin and jumper end needs a hole of its own. Copy fewer things, or add a breadboard in the Breadboard section, then paste again.");
    return;
  }
  void tell("No room on the board", "There's nowhere on the board for what you're pasting. Make the board bigger in the Board section, then paste again.");
}

export function hasCopy(): boolean {
  return clipboard !== undefined;
}

// Whether there are parts or wires selected to copy.
export function canCopy(): boolean {
  return SelectionState.parts.length + SelectionState.lines.length > 0;
}

// Ctrl+C: the selected parts and wires, to paste later.
export function copySelection() {
  clipboard = copyOf(SelectionState.parts, SelectionState.lines) ?? clipboard;
}

// Ctrl+X: copies the selected parts and wires, then deletes them.
export function cutSelection() {
  const copy = copyOf(SelectionState.parts, SelectionState.lines);
  if (!copy) return;
  clipboard = copy;
  deleteItems(SelectionState.parts, SelectionState.lines);
  SelectionState.clear();
  redrawCanvas();
}

// Ctrl+V: what was copied, with its top-left corner at the hole under the pointer (moved back
// onto the board if it would hang off it), or else beside where it was copied from.
export function pasteClipboard() {
  if (!clipboard) return;
  if (BoardState.isBreadboard && clipboard.wires.some(wire => wire.kind === "solder" || wire.side === "bottom")) {
    void tell("Can't paste these wires", "Breadboards only accept top-side jumpers. Copy the parts without solder paths or bottom-side wires.");
    return;
  }
  if (BoardState.isBreadboard && clipboard.pads.length) {
    void tell("Can't paste these parts", "SMD parts are soldered to a board's pads, which a breadboard doesn't have. Copy the other parts without them.");
    return;
  }
  const hole = DotState.hoverDot;
  const corner = hole ? placeAt(clipboard, toGridPos(hole)) : placeFor(clipboard);
  if (!corner) return tooBig();
  putDown(clipboard, corner);
}

// Ctrl+D or the selection bar's Duplicate: a copy of the selected parts and wires beside them,
// where there's room, leaving what's been copied alone.
export function duplicateSelection() {
  const copy = copyOf(SelectionState.parts, SelectionState.lines);
  if (!copy) return;
  const corner = placeFor(copy);
  if (!corner) return tooBig();
  putDown(copy, corner);
}
