import type {SavedSchematic, SchematicLabelKind, SchematicPoint, SymbolVariant} from "../project-file/schematic/schematic-file";
import type {SchematicItem} from "../project-file/schematic/schematic-edit";
import type {RequiredPart} from "../project-file/requirements";
import type {Program} from "../project-file/programs";
import type {Rotation} from "../project-file/project-file";
import type {SchematicHighlight, SchematicTheme} from "../board-render";

// A symbol about to be placed: what it is, turned and mirrored as it will go down. `link`: the
// part it's for, when it's one on the board already (the schematic panel's Add to schematic), whose
// identity and ref it keeps.
export interface SymbolToPlace {
  part: RequiredPart;
  catalogKey?: string;
  rotation: Rotation;
  mirror?: boolean;
  variant?: SymbolVariant;
  link?: {id: string; ref: string};
}

// What a click on the schematic does (src/features/schematic/schematic-tools.ts).
export type SchematicTool =
  | {kind: "select"}
  | {kind: "erase"}
  // Wires drawn point to point: `points` so far, the first where it started, and which of them
  // were clicked (`clicks`, indexes; the rest are corners); the next leg runs from the last to the
  // pointer, bending once, across first or (`flip`) up or down first.
  | {kind: "wire"; points: SchematicPoint[]; clicks: number[]; flip?: boolean}
  | {kind: "symbol"; symbol: SymbolToPlace}
  | {kind: "paste"; drawing: SavedSchematic; at: SchematicPoint; programs: ReadonlyMap<string, Program>}
  // A net label, power port or ground named `name`. `rotation`: turned by hand (R); absent, it
  // points away from what it lands on.
  | {kind: "label"; label: SchematicLabelKind; name: string; rotation?: Rotation}
  | {kind: "no-connect"}
  | {kind: "text"};

export type SchematicToolKind = SchematicTool["kind"];

// The open project's schematic and how the editor shows it. The schematic itself is the project's
// (saved with the board, its changes undone with the board's); the rest is the view of it.
export class SchematicState {
  // None until one is drawn: a project's schematic is optional.
  static current?: SavedSchematic;
  // Its requirements say other connections than it does (a file changed elsewhere): the schematic
  // panel offers to bring them in step, either way (schematic-document.ts).
  static outOfStep = false;

  static tool: SchematicTool = {kind: "select"};
  // What's selected: symbols by id, the rest by their index in their list.
  static selected: SchematicItem[] = [];
  // Under the pointer.
  static hovered?: SchematicItem;
  // Where the pointer is on the sheet, in grid steps (not rounded), while it's over it.
  static pointer?: {x: number; y: number};
  // A net or a problem lit up (the panel's), by what was clicked: `key` toggles it off again.
  static highlight?: {key: string; marks: SchematicHighlight};
  // The symbol whose properties are open (the UI's symbol dialog shows while this is set).
  static editing?: string;
  // A box being dragged out, in grid steps.
  static box?: {x0: number; y0: number; x1: number; y1: number};

  // How big the sheet is shown (1: a grid step is 20 CSS px) and where its point (0, 0) is on the
  // canvas, in CSS px.
  static zoom = 1;
  static panX = 0;
  static panY = 0;
  // The view shows the whole schematic as Fit left it, not zoomed or moved since: it's fitted again
  // when its pane changes size (side by side, a sidebar shown or hidden).
  static fitted = false;
  // Dark like the board, or as on paper (remembered, schematic-view.ts).
  static theme: SchematicTheme = "dark";
  // Pin numbers on chips' and modules' pins (remembered).
  static pinNumbers = true;
}
