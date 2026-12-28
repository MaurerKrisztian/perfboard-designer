import {panelAt} from "./panels";
import {GridPos, HOLE_PITCH_MM} from "./grid";
import type {ProjectFile, SavedBoard, SavedWire} from "./project-file";
import {isOnBoard} from "./off-board";
import {isSolderPath, solderPathHoles} from "./wire-path";
import {advancedDefinitionFor} from "../parts/custom-parts";
import {advancedPartShape, sideStep} from "../parts/part-geometry";
import {rotateOffset} from "../parts/rotate-offset";
import type {ConnectorKind} from "../parts/advanced-component-definitions";

// How the ends of a wire are fastened. A wire on the board is soldered into the holes at its ends. A
// wire that runs off the board (a lead, to a part on the case: off-board.ts) is soldered too, but
// where it ends on a connector's pin it's fastened to the connector instead, as a real lead is:
// clamped in a screw terminal's opening, a plug pushed into a female header's socket or onto a
// header pin, a housing pushed into a JST XH header (each connector's definition says which,
// `connector`). The 2D and 3D boards draw it there, the build guide says so and leaves the hole
// unringed, and nothing about what's connected changes: the lead is on that pin's net either way.
// Pure, like the rest of src/project-file/.

export interface WireFitting {
  kind: ConnectorKind;
  // The plug mates from underneath a downward-facing header.
  bottom?: boolean;
  // The connector, its catalog part and which of its pins.
  ref: string;
  definitionId: string;
  pin: number;
  // The pin's hole.
  at: GridPos;
  // For a side-entry plug or screw terminal, which way its wire opening faces (a step of one hole, [columns, rows]: its
  // definition's `front`, else its bottom edge, turned with it) and how far from the pin's hole the
  // opening is, in holes, out at the body's edge on that side.
  facing?: GridPos;
  reach?: number;
  // A right-angle plug extends back from the wire entry along the connector axis (mm).
  sidePlugLength?: number;
}

// A wire's two ends: undefined where it's soldered.
export interface WireEndFittings {
  from?: WireFitting;
  to?: WireFitting;
}

type Connectable = Pick<ProjectFile, "board" | "wires" | "placedAdvancedComponents">;

const key = ([col, row]: readonly number[]) => `${col},${row}`;

// Whether a wire runs off the board: an end or a corner of it off the board. A solder path never does.
type WireBoard = Pick<SavedBoard, "cols" | "rows" | "panels">;

export function betweenBoards(wire: SavedWire, board: WireBoard): boolean {
  if (!board.panels) return false;
  const from = panelAt(board.panels, wire.from);
  const to = panelAt(board.panels, wire.to);
  return !!from && !!to && from !== to;
}

export function isLead(wire: SavedWire, board: WireBoard): boolean {
  return !isSolderPath(wire) && ((wire.side !== "bottom" && betweenBoards(wire, board))
    || [wire.from, wire.to, ...(wire.via ?? [])].some(at => !isOnBoard(board, at)));
}

// Every connector pin a lead can be fastened to, by its hole.
export function connectorPins(project: Pick<ProjectFile, "board" | "placedAdvancedComponents">): Map<string, WireFitting> {
  const pins = new Map<string, WireFitting>();
  for (const entry of project.placedAdvancedComponents) {
    const def = advancedDefinitionFor(entry);
    const kind = def?.connector;
    if (!def || !kind) continue;
    const screw = kind === "screw";
    const sidePlugLength = def.front && (kind === "pin" || kind === "socket") ? (kind === "pin" ? 14 : 12) : undefined;
    const front = sideStep(def.front?.side ?? "down");
    const turned = rotateOffset(front.dx, front.dy, entry.rotation);
    const facing: GridPos = [turned.x, turned.y];
    const reach = screw ? Math.max(...(def.bodyOutline ?? def.pinOffsets).map(point => point.dx * front.dx + point.dy * front.dy)) : undefined;
    advancedPartShape(def, entry).pins.forEach((point, i) => {
      const at: GridPos = [Math.round(point.x), Math.round(point.y)];
      // A female header's socket stays what a lead meets there, a part plugged into it or not.
      if (pins.get(key(at))?.kind === "socket") return;
      pins.set(key(at), {
        kind, ref: entry.ref, definitionId: def.id, pin: i + 1, at,
        ...(entry.mounting === "bottom" && isOnBoard(project.board, at) ? {bottom: true} : {}),
        ...(screw ? {facing, reach} : {}),
        ...(sidePlugLength ? {facing, sidePlugLength, reach: ((kind === "pin" ? 4 : 10) + sidePlugLength) / HOLE_PITCH_MM} : {}),
      });
    });
  }
  return pins;
}

// Each wire's fittings, by index into the project's wires: none for a wire on the board, nor for
// a lead's end soldered into a hole or to a part's pin.
export function wireFittings(project: Connectable): WireEndFittings[] {
  if (!project.wires.some(wire => isLead(wire, project.board))) return project.wires.map(() => ({}));
  const pins = connectorPins(project);
  return project.wires.map(wire => {
    if (!isLead(wire, project.board)) return {};
    const from = pins.get(key(wire.from));
    const to = pins.get(key(wire.to));
    return {...(from ? {from} : {}), ...(to ? {to} : {})};
  });
}

// The holes a wire is soldered into: every hole of a solder path, a jumper's two ends, but for a
// lead's ends fastened to a connector.
export function solderedHoles(wire: SavedWire, fittings: WireEndFittings = {}): GridPos[] {
  if (isSolderPath(wire)) return solderPathHoles(wire);
  return [...(fittings.from ? [] : [wire.from]), ...(fittings.to ? [] : [wire.to])];
}

// How a lead's end is fastened, in words: "screwed into J1's terminal 2", "plugged into J2's socket
// 3", "plugged onto J3's pin 1", "in J4's JST plug, pin 2".
export function fittingText(fitting: WireFitting): string {
  switch (fitting.kind) {
    case "screw": return `screwed into ${fitting.ref}'s terminal ${fitting.pin}`;
    case "socket": return `plugged into ${fitting.ref}'s socket ${fitting.pin}`;
    case "pin": return `plugged onto ${fitting.ref}'s pin ${fitting.pin}`;
    case "jst": return `in ${fitting.ref}'s JST plug, pin ${fitting.pin}`;
  }
}
