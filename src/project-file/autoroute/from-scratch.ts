import {fileVersionFor, ProjectFile} from "../project-file";
import {computeNets, NetPin, pinId} from "../nets";
import {requiredPinKey} from "../requirements";
import type {AutorouteOptions} from "./options";

// Routing from scratch: the editor's Autoroute with All, the MCP server's autoroute with
// fromScratch. It starts from the board without its wires, and on a stripboard the router may cut
// (options.cuts), without its cuts either: it makes the ones it needs. The router's result then
// takes the place of every wire, added to that board. Apart from the router (autoroute.ts), so the
// editor's page can use it without loading the router, which runs in a worker.

export const clearsCuts = (project: ProjectFile, options: Pick<AutorouteOptions, "cuts">): boolean =>
  project.board.type === "stripboard" && options.cuts;

export function withoutWiring(project: ProjectFile, options: Pick<AutorouteOptions, "cuts">): ProjectFile {
  const {board} = project;
  const without = {...project, board: board.type === "stripboard" && clearsCuts(project, options) ? {...board, cuts: []} : board, wires: []};
  return {...without, version: fileVersionFor(without)};
}

// What routing from scratch would lose for good: the pins the board joins to others that `without`
// (withoutWiring()) leaves apart, among those no required net lists, as the router wires only
// required nets. Named as nets name them ("R1.2", "D1.K"), in the nets' order.
export function connectionsLost(project: ProjectFile, without: ProjectFile): string[] {
  const entries = [...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents];
  const idOf = new Map(entries.map(entry => [entry.ref, entry.instanceId ?? entry.ref]));
  const listed = new Set((project.requirements?.nets ?? []).flatMap(net => net.pins.map(requiredPinKey)));
  const isListed = (pin: NetPin) => listed.has(requiredPinKey({componentId: idOf.get(pin.ref) ?? pin.ref, pin: pin.pin}));
  const joinedAfter = new Map<string, Set<string>>();
  for (const net of computeNets(without).nets) {
    const keys = new Set(net.pins.map(pinId));
    for (const key of keys) joinedAfter.set(key, keys);
  }
  const lost: string[] = [];
  for (const net of computeNets(project).nets) {
    if (net.pins.length < 2) continue;
    for (const pin of net.pins) {
      if (isListed(pin)) continue;
      const after = joinedAfter.get(pinId(pin));
      if (net.pins.some(other => !after?.has(pinId(other)))) lost.push(pinId(pin));
    }
  }
  return lost;
}
