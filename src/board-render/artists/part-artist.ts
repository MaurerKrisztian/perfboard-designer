import {SavedAdvancedComponent, SavedIc, SavedStandardComponent} from "../../project-file/project-file";
import {Painter, Point, Stroke} from "../painter/painter";
import {Rect} from "./advanced-geometry";

// How each kind of placed part is drawn, from its entry in the project file. One artist per kind
// (ic-artist.ts, standard-artist.ts, advanced-artist.ts), registered in index.ts here: a new kind
// of part is a new artist and one line there. Parts of a known kind need no code at all, only a
// definition.

export type BoardPart =
  | {kind: "ic"; entry: SavedIc}
  | {kind: "standard-component"; entry: SavedStandardComponent}
  | {kind: "advanced-component"; entry: SavedAdvancedComponent};

export interface PartLook {
  selected?: boolean;
  // A tool's preview of where the part would go: see-through.
  ghost?: boolean;
  // Drawn see-through: its name is left off its faded body, as drawGlassText writes it over it.
  glass?: boolean;
  // Print the ref on the part, for parts that carry their own name (chips).
  showRef?: boolean;
  // The board marks every pin itself (the circuit view's net colours), so the part needn't ring
  // its pins.
  pinsMarked?: boolean;
  // Drawn as its schematic symbol (drawSymbol), as the circuit view shows parts: drawPart() goes by it.
  symbol?: boolean;
  // Its symbol the US (ANSI) way (BoardView.usSymbols).
  usSymbols?: boolean;
  // The colour of pin `pin`'s net, which a symbol's lead to that pin is drawn in (the circuit view's).
  pinColor?: (pin: number) => string | undefined;
  // A chip not plugged in yet, as a build guide's step shows it: its empty socket.
  socket?: boolean;
  // Seen from the solder side, mirrored (a surface-mount part there): nothing printed on it, which
  // the mirror would turn round.
  fromBelow?: boolean;
}

// Where a part's label (ref and value, "R1 10kΩ") goes. Beside it: the top-left corner of the
// label's box for each spot to try, given the box's size, best first; the first spot that keeps
// the label on the board wins. On its body: centred on a point, turned to read bottom to top
// when `vertical`.
export type LabelSpot = (w: number, h: number) => Point;
export type PartLabel =
  | {text: string; spots: LabelSpot[]}
  | {text: string; at: Point; vertical: boolean};

export interface PartArtist<Entry> {
  // Chips lie flat under the board's holes and wires; everything else stands above the wires.
  layer: "under-board" | "over-wires";
  draw(painter: Painter, entry: Entry, look: PartLook): void;
  // The shadow it throws on the board, drawn before every part of its layer, so none falls on a
  // neighbour's body. Only for the realistic board from above.
  drawShadow?(painter: Painter, entry: Entry): void;
  // What of it lies on the holes' pads, drawn once they are, under the wires (a DIP chip's legs). Only for
  // parts under the holes (chips).
  drawOverHoles?(painter: Painter, entry: Entry): void;
  // The part as the circuit view shows it: its schematic symbol (symbols/), or a box with its name,
  // inside the footprint `draw` covers, so clicks find it the same.
  drawSymbol(painter: Painter, entry: Entry, look: PartLook): void;
  // The edge of its body, round one drawn see-through. Absent for parts that show well enough
  // without (two-lead ones).
  drawOutline?(painter: Painter, entry: Entry, stroke: Stroke): void;
  // What a see-through part still says at full strength, drawn over every part: its ref and
  // name near its bottom edge, between two rows of holes, and its pins' names.
  drawGlassText?(painter: Painter, entry: Entry, look: PartLook): void;
  // Drawn after every part, but under the labels: marks on its pins, so pins its body (or another
  // part) covers still show.
  drawPinMarks?(painter: Painter, entry: Entry, look: PartLook): void;
  // What its body stands over: whether a point (drawing px) is under it. A junction there goes
  // under the part with the wires, and shows through it faded as they do, rather than over the
  // body. Absent for parts lying under the wires (chips).
  covers?(entry: Entry): (point: Point) => boolean;
  // Drawn after every part and label, on top of everything (a chip's pin numbers).
  drawOverlay?(painter: Painter, entry: Entry, look: PartLook): void;
  // Absent for parts that print their own name (chips).
  label?(entry: Entry): PartLabel | undefined;
  // The box round everything the part draws, for showing what passes the board's edge
  // (board-overhang.ts). Undefined for a part this build doesn't know.
  extent(entry: Entry): Rect | undefined;
}

// What a label says: the ref and value, or undefined when there's neither.
export function labelText(ref: string, value?: string): string | undefined {
  const text = [ref, value?.trim()].filter(Boolean).join(" ");
  return text || undefined;
}
