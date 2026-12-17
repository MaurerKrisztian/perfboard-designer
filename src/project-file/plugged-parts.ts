import {GridPos} from "./grid";
import type {ProjectFile, SavedAdvancedComponent} from "./project-file";
import {partPins, PartPins} from "./pin-positions";
import {isOnBoard} from "./off-board";
import {advancedDefinitionFor} from "../parts/custom-parts";

// Parts plugged into female headers. A female header soldered to the board (a connector whose
// definition says "socket") is a socket for whatever has pins to push into it: a module or a dev
// board on its header pins, most often, so it comes out again, but a display, a chip or a
// transistor too. A part with every pin in a female header's socket is plugged into that header:
// it stands on top of it instead of being soldered to the board. The 3D board stands it on the
// header, the build guide solders the header in with the sockets and plugs the part in after the
// test, and the MCP server's validate_project takes the holes it shares with the header for what
// they are. Only a whole part plugs in: a part with some pins in sockets and some not, or a socket
// with two parts' pins in it, is two parts in one hole, as it would be on a real board. Nothing
// about the nets changes (everything in a hole is joined anyway) and nothing is saved: it follows
// from where the parts are. Pure, like the rest of src/project-file/.

type Parts = Pick<ProjectFile, "board" | "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">;

const holeKey = ([col, row]: readonly number[]) => `${col},${row}`;

// Only upward-facing sockets can receive a part placed on the component side.
export function isFemaleHeader(entry: SavedAdvancedComponent): boolean {
  return entry.mounting !== "bottom" && advancedDefinitionFor(entry)?.connector === "socket";
}

// The female headers' sockets on the board, and whose pins are in its holes.
export interface HeaderSockets {
  // The female headers' refs.
  headers: Set<string>;
  // Which female header's socket each hole of the board is, by "col,row".
  socket: Map<string, string>;
  // The refs of the parts with a pin in each hole, by "col,row".
  users: Map<string, Set<string>>;
}

export function headerSockets(project: Parts, parts: PartPins[] = partPins(project)): HeaderSockets {
  const headers = new Set(project.placedAdvancedComponents.filter(isFemaleHeader).map(entry => entry.ref));
  const socket = new Map<string, string>();
  const users = new Map<string, Set<string>>();
  for (const part of parts) {
    // A surface-mount part's pad on a header's pin is on the copper side: it doesn't fill the socket.
    if (part.side === "bottom") continue;
    for (const pin of part.pins) {
      if (!isOnBoard(project.board, pin.at)) continue;
      const at = holeKey(pin.at);
      if (headers.has(part.ref)) socket.set(at, part.ref);
      users.set(at, (users.get(at) ?? new Set()).add(part.ref));
    }
  }
  return {headers, socket, users};
}

// The female headers a part with pins in these holes is plugged into: each pin in a socket with
// nothing else in it but the header's own pin (and the part's, `own`, when it's on the board
// already), each socket taking one pin. In the order of its pins; undefined when it isn't plugged in.
export function socketsFor(sockets: HeaderSockets, pins: readonly {at: GridPos}[], own?: string): string[] | undefined {
  if (!pins.length || (own !== undefined && sockets.headers.has(own))) return undefined;
  const into: string[] = [];
  const taken = new Set<string>();
  for (const pin of pins) {
    const at = holeKey(pin.at);
    const header = sockets.socket.get(at);
    if (!header || taken.has(at)) return undefined;
    taken.add(at);
    for (const user of sockets.users.get(at) ?? []) if (user !== header && user !== own) return undefined;
    if (!into.includes(header)) into.push(header);
  }
  return into;
}

// Every part plugged into female headers, by its ref: the headers it's plugged into.
export function pluggedParts(project: Parts, parts: PartPins[] = partPins(project)): Map<string, string[]> {
  const plugged = new Map<string, string[]>();
  if (!project.placedAdvancedComponents.some(isFemaleHeader)) return plugged;
  const sockets = headerSockets(project, parts);
  for (const part of parts) {
    // A surface-mount part's pads are on the copper side, soldered to the header's pins there.
    if (!part.known || part.side === "bottom" || part.bottomHeader) continue;
    const into = socketsFor(sockets, part.pins, part.ref);
    if (into) plugged.set(part.ref, into);
  }
  return plugged;
}
