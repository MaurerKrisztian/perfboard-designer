import type {Rotation} from "../project-file";
import type {RequiredPart} from "../requirements";

// A project's schematic (version 15, optional): the circuit drawn as symbols joined by wires, net
// labels and power ports, as a person reads a circuit, beside the board that builds it. It's the
// board's intended connectivity in a form people draw: while a project has one, its requirements
// (requirements.ts) are the schematic's connections (schematic-requirements.ts), so the board is
// checked against it, its parts wait in To place until they're on the board, and the ratsnest and
// the autorouter wire what it says. It never holds what the board has (no holes, no wires on the
// board): a part on both is one part, its symbol's `id` being the board part's `instanceId`.
//
// Positions are [x, y] points on the sheet's grid (whole numbers, x to the right, y down), the
// grid a symbol's pins end on; the editor draws a grid step as 20 px. Older readers skip the
// field, so it never raises a file's version: the board, and its requirements, are the same
// without it. (Files from before this, from editors that had another schematic view, may hold a
// `schematic` of another shape: read-schematic.ts finds nothing of this one's in it and drops it.)

export type SchematicPoint = [number, number];

// A transistor's kind, where its part doesn't say: a TO-92 or TO-220 can hold either.
export type SymbolVariant = "npn" | "pnp" | "nmos" | "pmos";

export interface SchematicSymbol {
  // The part's identity: the board part's `instanceId` once it's placed, its required component's
  // id (requirements.ts) all along.
  id: string;
  // Keep the symbol's position and orientation during layout and group edits.
  locked?: boolean;
  // Its reference designator (R1, U2), as on the board: unique among the schematic's symbols and
  // the board's parts, ignoring case.
  ref: string;
  // What it is: the part to place for it (its value, an LED's colour, a chip's name and pins'
  // names, a part's own pin names), which the board's part is placed from.
  part: RequiredPart;
  // Where its origin is (schematic-symbols.ts places its pins round it).
  at: SchematicPoint;
  // Turned clockwise, after `mirror`.
  rotation: Rotation;
  // Mirrored left to right before it's turned. Absent: not mirrored.
  mirror?: boolean;
  // A transistor's kind (schematic-symbols.ts): "npn" or "pnp" for a bipolar one (absent: npn),
  // "nmos" or "pmos" for a MOSFET (absent: nmos). Other parts don't have one.
  variant?: SymbolVariant;
}

// A straight wire from one point to another. Wires join at their ends: where a wire's end, a
// pin's end or a label lies on another wire (at its end or along it), they're joined; two wires
// merely crossing aren't.
export interface SchematicWire {
  from: SchematicPoint;
  to: SchematicPoint;
}

// "net": a net label, its name on a tag; "power": a supply port (an arrow or bar, "+5V", "VCC");
// "ground": a ground symbol ("GND"). Every label with the same name, compared ignoring case, is
// on the same net, wherever it is: a power port's name is its rail's.
export type SchematicLabelKind = "net" | "power" | "ground";

export interface SchematicLabel {
  kind: SchematicLabelKind;
  // 1 to 40 characters.
  name: string;
  // Where it joins: the point its wire or pin ends on.
  at: SchematicPoint;
  // Which way it points from `at`, clockwise from right: a net label's text runs that way (0: to
  // the right, 180: to the left, 90: down, 270: up); a power port points up at 0, a ground symbol
  // down at 0, each turned from there.
  rotation: Rotation;
}

// Words on the sheet, joining nothing: a note on what a part of the circuit does.
export interface SchematicText {
  at: SchematicPoint;
  // Up to 500 characters; a line break starts a new line.
  text: string;
}

export interface SavedSchematic {
  symbols: SchematicSymbol[];
  wires: SchematicWire[];
  labels: SchematicLabel[];
  // Pins marked "not connected", each a point on a pin's end: they're to be left unconnected on
  // the board too (the requirements' `unused`).
  noConnects: SchematicPoint[];
  texts: SchematicText[];
}

// The sheet's grid step, in drawing pixels.
export const SCHEMATIC_GRID_PX = 20;

export function emptySchematic(): SavedSchematic {
  return {symbols: [], wires: [], labels: [], noConnects: [], texts: []};
}

export function hasSchematicItems(sheet: SavedSchematic | undefined): boolean {
  return !!(sheet && (sheet.symbols.length || sheet.wires.length || sheet.labels.length || sheet.noConnects.length || sheet.texts.length));
}

export const samePoint = (a: SchematicPoint, b: SchematicPoint) => a[0] === b[0] && a[1] === b[1];
export const pointKey = (p: SchematicPoint) => `${p[0]},${p[1]}`;

// The name labels are joined by: case aside, spaces trimmed.
export const labelKey = (name: string) => name.trim().toUpperCase();
