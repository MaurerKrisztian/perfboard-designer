import {GridPos, HOLE_PITCH_MM} from "./grid";
import type {ProjectFile, SavedWire} from "./project-file";
import {isOnBoard} from "./off-board";
import {isBottomWire, isSolderPath, solderPathHoles, wireLegs} from "./wire-path";
import {betweenBoards, isLead, WireFitting, wireFittings} from "./wire-fittings";
import {layoutProjectWires} from "./wire-crossings";
import {wireGauge} from "./wire-gauge";

// How long each wire is, so it can be cut to length before it goes on the board: worked out from a
// project file alone (like the nets), so the build guide (the editor's build mode, the view page and
// the project PDF), the wire lengths (wire-list.ts: the Component List's, the PDF's and the view
// page's) and the MCP server's get_build_steps all give the same lengths.
//
// A wire is measured along its route, hole centre to hole centre (holes are HOLE_PITCH_MM apart),
// each bend a sharp corner: a real bend's curve is a fraction of a millimetre shorter, well within
// what its ends are given. A jumper rises over each wire it crosses and each hole with a pin or a
// wire's end standing in it (wire-crossings.ts's hops, and the stretches where it lies along another
// wire: the places the 2D board draws it going over), and each rise takes about HUMP_MM more wire:
// the 3D board's eased hump over a wire of the default width (wire-stack.ts) and a wire bent over a
// 1.4 mm insulated one both come to that. Rises close together are one: the wire stays up between
// them. Then each end takes some more, by how it's fastened (END_ALLOWANCES): a link on the
// component side goes down through its hole and out below to be soldered, one on the copper side is
// tacked onto the joint, bare wire ends on its joint, a lead off the board is soldered to a part's
// pin on the case or fastened in a connector, and on a breadboard each end is pushed into its
// contact. Insulated wire is stripped by that much at each end, so its insulation runs from hole to
// hole. A solder bridge (a solder path of two holes) is only solder: there's nothing to cut. A lead's
// length is as drawn: the part it goes to sits somewhere on the case, so it's cut longer, to reach it.

// The wire one rise over something takes, besides its length along the board (mm).
export const HUMP_MM = 1;
// Rises closer than this along a wire (mm) are one: it doesn't come down between them.
const ONE_HUMP = 1.5 * HOLE_PITCH_MM;

// What's cut: an insulated link on the component side, one on the copper side, bare wire on the copper
// side (a solder path), or a lead running off the board, to a part on the case (off-board.ts).
export type WireKind = "link" | "copper-link" | "bare" | "lead";

// How a wire's end is fastened.
export type WireEnd =
  // Through a hole of the board, soldered on the copper side.
  | "hole"
  // Tacked onto a joint, or a pad, on the copper side.
  | "joint"
  // Bare wire's end, on its joint.
  | "bare"
  // Soldered to the pin or tag of a part off the board, on the case.
  | "pin"
  // Clamped in a screw terminal.
  | "screw"
  // Crimped into a plug pushed onto a header or into a female header (a dupont or JST housing).
  | "plug"
  // Pushed into a breadboard's contact.
  | "breadboard";

// How much wire each end takes beyond its hole's centre (mm), and how much of it is stripped bare.
export const END_ALLOWANCES: Readonly<Record<WireEnd, {extra: number; strip?: number}>> = {
  // Down through the 1.6 mm board and about 2 mm out below, to bend out and solder, trimmed after:
  // the 3 to 4 mm learn/perfboard-wiring/ says to strip.
  hole: {extra: 4, strip: 4},
  // Bare across the joint, a millimetre either side of the hole's centre, and no further: clear of
  // the next pad.
  joint: {extra: 1, strip: 2},
  bare: {extra: 1},
  // Hooked through the pin's tag, or wrapped round it, and soldered.
  pin: {extra: 5, strip: 5},
  // As deep as a terminal block's clamp.
  screw: {extra: 5, strip: 5},
  // As long as a crimp contact's grip.
  plug: {extra: 2, strip: 2},
  // Down into the contact, gripped well clear of its top: the 6 to 8 mm breadboards ask for.
  breadboard: {extra: 7, strip: 7},
};

export interface WireLength {
  // The wire's index in the project's wires.
  index: number;
  kind: WireKind;
  // Only for jumpers with a known gauge. Solder paths have no wire size.
  awg?: number;
  // Along its route, hole centre to hole centre, as drawn (mm).
  route: number;
  // How many times it rises over something on its way.
  humps: number;
  // How each end is fastened, its `from` end first.
  ends: [WireEnd, WireEnd];
  // In whole millimetres: the wire between its end holes as it lies (its route and its rises), and
  // the piece to cut, with what its ends take.
  span: number;
  cut: number;
  // How much insulation to strip off each end (mm), its `from` end first. Bare wire has none.
  strip?: [number, number];
  // A lead, measured as drawn: it's cut longer, to reach the part where it sits on the case, or for
  // slack between two boards (`betweenBoards`).
  asDrawn?: true;
  betweenBoards?: true;
}

// A solder path of two holes: a blob of solder, no wire.
export const isSolderBridge = (wire: SavedWire) => isSolderPath(wire) && solderPathHoles(wire).length <= 2;

// Its route's length, hole centre to hole centre (mm).
export function routeLength(wire: SavedWire): number {
  return wireLegs(wire).reduce((sum, leg) => sum + Math.hypot(leg.to[0] - leg.from[0], leg.to[1] - leg.from[1]), 0) * HOLE_PITCH_MM;
}

// Each wire's length, by its index in the project's wires: undefined for a solder bridge.
export function wireLengths(project: ProjectFile): (WireLength | undefined)[] {
  const {board} = project;
  const fittings = project.wires.some(wire => isLead(wire, board)) ? wireFittings(project) : [];
  const humps = humpCounts(project);
  return project.wires.map((wire, index): WireLength | undefined => {
    if (isSolderBridge(wire)) return undefined;
    const lead = isLead(wire, board);
    const kind: WireKind = isSolderPath(wire) ? "bare" : lead ? "lead" : isBottomWire(wire) ? "copper-link" : "link";
    const gauge = kind === "bare" ? undefined : wireGauge(wire.width);
    const endAt = (at: GridPos, fitting: WireFitting | undefined): WireEnd => {
      if (kind === "bare") return "bare";
      if (fitting) return fitting.kind === "screw" ? "screw" : "plug";
      if (!isOnBoard(board, at)) return "pin";
      if (board.type === "breadboard") return "breadboard";
      return kind === "copper-link" ? "joint" : "hole";
    };
    const ends: [WireEnd, WireEnd] = [endAt(wire.from, fittings[index]?.from), endAt(wire.to, fittings[index]?.to)];
    const [from, to] = ends.map(end => END_ALLOWANCES[end]);
    const route = routeLength(wire);
    const count = humps.get(index) ?? 0;
    const span = Math.round(route) + count * HUMP_MM;
    return {
      index, kind, ...(gauge ? {awg: gauge.awg} : {}), route, humps: count, ends, span, cut: span + from.extra + to.extra,
      ...(from.strip && to.strip ? {strip: [from.strip, to.strip]} : {}),
      ...(betweenBoards(wire, board) ? {asDrawn: true, betweenBoards: true} : lead ? {asDrawn: true} : {}),
    };
  });
}

// How many times each jumper rises over something: its hops (over a wire, or over a hole with
// something in it) and the stretches where it lies along another wire, those close together once.
function humpCounts(project: ProjectFile): Map<number, number> {
  const {hops, runs} = layoutProjectWires(project);
  const counts = new Map<number, number>();
  if (!hops.length && !runs.length) return counts;
  // How far along its wire (mm) a point on one of its legs is.
  const legStarts = new Map<number, number[]>();
  const along = (index: number, leg: number, at: readonly number[]) => {
    const legs = wireLegs(project.wires[index]);
    let starts = legStarts.get(index);
    if (!starts) {
      let sum = 0;
      starts = legs.map(({from, to}) => {
        const start = sum;
        sum += Math.hypot(to[0] - from[0], to[1] - from[1]);
        return start;
      });
      legStarts.set(index, starts);
    }
    const from = legs[leg]?.from ?? legs[0].from;
    return ((starts[leg] ?? 0) + Math.hypot(at[0] - from[0], at[1] - from[1])) * HOLE_PITCH_MM;
  };
  const stretches = new Map<number, [number, number][]>();
  const add = (index: number, a: number, b: number) => stretches.set(index, [...(stretches.get(index) ?? []), [Math.min(a, b), Math.max(a, b)]]);
  for (const hop of hops) {
    const at = along(hop.wire, hop.leg, hop.at);
    add(hop.wire, at, at);
  }
  for (const run of runs) add(run.wire, along(run.wire, run.leg, run.from), along(run.wire, run.leg, run.to));
  for (const [index, list] of stretches) {
    let count = 0;
    let end = -Infinity;
    for (const [a, b] of list.sort((x, y) => x[0] - y[0])) {
      if (a - end > ONE_HUMP) count++;
      end = Math.max(end, b);
    }
    counts.set(index, count);
  }
  return counts;
}

// --- In words ---

const mm = (value: number) => `${value} mm`;

// How much to strip, in words: "strip 4 mm at each end", or each end by its name (`ends`, the wire's
// `from` end first: "strip 4 mm at E3 and 5 mm at J1.2"), else "strip 4 mm and 5 mm".
export function wireStripText([a, b]: [number, number], ends?: [string, string]): string {
  if (a === b) return `strip ${mm(a)} at each end`;
  return ends ? `strip ${mm(a)} at ${ends[0]} and ${mm(b)} at ${ends[1]}` : `strip ${mm(a)} and ${mm(b)}`;
}

// The piece to cut, in words: "cut 33 mm of 24 AWG wire, strip 4 mm at each end", "cut 22 mm" (bare wire), and for a
// lead, "cut at least 46 mm, more to reach the case; strip ...". `ends` names its ends, as the build
// guide does.
export function wireLengthText(length: WireLength, ends?: [string, string]): string {
  const strip = length.strip ? wireStripText(length.strip, ends) : "";
  const piece = `${mm(length.cut)}${length.awg ? ` of ${length.awg} AWG wire` : ""}`;
  if (length.betweenBoards) return `cut at least ${piece}, allow slack between boards${strip ? `; ${strip}` : ""}`;
  if (length.asDrawn) return `cut at least ${piece}, more to reach the case${strip ? `; ${strip}` : ""}`;
  return strip ? `cut ${piece}, ${strip}` : `cut ${piece}`;
}

// How long it is on the board, in words: "25 mm between its holes", or as drawn for a lead.
export function wireSpanText(length: WireLength): string {
  return length.asDrawn ? `${mm(length.span)} as drawn` : `${mm(length.span)} between its holes`;
}
