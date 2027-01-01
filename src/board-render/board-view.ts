import {GridPos} from "../project-file/grid";
import {SavedWire} from "../project-file/project-file";

// How to show a board, beyond what its project file says: which labels, and what to mark. The
// editor fills it from its selection, hover and Nets panel (src/features/board-canvas/editor-view.ts);
// everyone else (exports, thumbnails, the MCP server) mostly draws the plain board.

// One thing on the board, as the project file knows it.
export type BoardItem =
  | {kind: "part"; ref: string}
  // By index into the file's wires.
  | {kind: "wire"; index: number}
  | {kind: "hole"; at: GridPos};

// How the board is drawn: as it will look ("realistic"), or "circuit", for checking what's
// connected: a flat board with every net in a colour of its own (net-colors.ts,
// layers/circuit-view.ts) and the parts as schematic symbols (artists/symbols/). The same parts and
// wires in the same places, so clicking works the same on both.
export type BoardStyle = "realistic" | "circuit";

export interface BoardView {
  // Screen zoom for the density of printed coordinates. Exports keep all marks.
  zoom?: number;
  // "realistic" unless it says "circuit". Everything below applies to both, but the solder side has
  // a look of its own.
  style?: BoardStyle;
  // The circuit view's symbols the US (ANSI) way: resistors and potentiometers with a zigzag.
  usSymbols?: boolean;
  // "mono" draws it for a black and white printer (ink.ts): white, its empty holes faint, its wires
  // black. Not the circuit view, whose colours are what it shows, nor a breadboard.
  ink?: "mono";
  // Each part's ref and value next to it ("R1 10kΩ"); a chip's ref goes on its body.
  partLabels?: boolean;
  // Column numbers and row letters printed round the board's edge, as on a real board.
  holeLabels?: boolean;
  // The space round the board for parts off it (the board's offBoardSpace, off-board.ts) marked
  // out, a faint point where each hole would be: where the editor lets them go. Pictures leave it
  // out and show only what's placed there.
  offBoardSpace?: boolean;
  // What's selected: one part, wire or hole, or several parts and wires. A selected wire shows its
  // handles only when it's the one thing selected.
  selected?: BoardItem[];
  // Under the pointer: a hole and a wire can both be, and a see-through part (only its edge shows it).
  hovered?: BoardItem[];
  // Parts whose bodies are drawn as glass, by ref, so what they hide shows: only the editor's own
  // view of the board, never a picture of it.
  seeThrough?: string[];
  // The first click of a two-click placement.
  startHole?: GridPos;
  // A net lit up: its holes and wires.
  highlight?: {holes: GridPos[]; wires: SavedWire[]};
  // The ratsnest: straight lines from pin to pin for the connections the requirements still want
  // (src/project-file/ratsnest.ts). While any are `strong`, those are bold and the rest faint.
  ratsnest?: {from: GridPos; to: GridPos; strong?: boolean}[];
  // The board from below, for soldering: mirrored, the component side faded, every joint marked.
  // Of the rest of the view, holeLabels, selected, hovered, startHole, highlight, ratsnest and build
  // apply to it, mirrored with it.
  solderSide?: boolean;
  // A step of the board's build guide (src/project-file/build-order.ts), drawn on the board as it
  // stands then (buildStepView()): what the step still has to do is marked where it goes, an outline
  // round each part, a glow along each wire and a ring on each hole it's soldered into; from the
  // solder side those holes are rings to solder rather than solder. `sockets`: chips not plugged in
  // yet, drawn as their empty sockets. `focus`: the one thing pointed at (its line in the guide, or
  // on the board), done or not: it stands out, and the rest of the step fades back.
  build?: {todo: BoardItem[]; sockets?: string[]; focus?: BoardItem};
}

export const PLAIN_VIEW: BoardView = {};

export function isSameItem(a: BoardItem | undefined, b: BoardItem): boolean {
  if (!a || a.kind !== b.kind) return false;
  if (a.kind === "part" && b.kind === "part") return a.ref === b.ref;
  if (a.kind === "wire" && b.kind === "wire") return a.index === b.index;
  return a.kind === "hole" && b.kind === "hole" && a.at[0] === b.at[0] && a.at[1] === b.at[1];
}

export function isSelected(view: BoardView, item: BoardItem): boolean {
  return view.selected?.some(selected => isSameItem(selected, item)) ?? false;
}

// The one thing selected, if just one is.
export function soleSelected(view: BoardView): BoardItem | undefined {
  return view.selected?.length === 1 ? view.selected[0] : undefined;
}

export function isHovered(view: BoardView, item: BoardItem): boolean {
  return view.hovered?.some(hovered => isSameItem(hovered, item)) ?? false;
}
