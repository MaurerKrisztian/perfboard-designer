import {footprintCorrection, plannedDefinitionFor} from "../parts/custom-parts";
import {CORRECTED_FOOTPRINT} from "../parts/footprint-corrections";
import {advancedPartShape, GridPoint} from "../parts/part-geometry";
import {BoardProblem, checkBoard} from "./board-checks";
import type {GridPos} from "./grid";
import {computeNets, Netlist} from "./nets";
import {partPins} from "./pin-positions";
import {pluggedParts} from "./plugged-parts";
import type {ProjectFile, SavedAdvancedComponent} from "./project-file";
import {solderPathHoles} from "./wire-path";

// Giving a placed part its catalog entry's corrected footprint (src/parts/footprint-corrections.ts), when
// someone asks for it: never by itself. From a layout's project file alone (its own board, or
// layoutProject()'s breadboard), so the editor's one click and the MCP server's op do the same.
//
// Where only the body was wrong no pin moves, so it can always be done. Where pins move, each keeps its
// number and what it's connected to: the wires that ended on it and the female header it's plugged into go
// with it, and the part is shifted to wherever that joins and breaks nothing and brings no new error. If
// there's no such place nothing is changed, as only its owner can say how to rewire it.

export type FootprintFix =
  // `news`: what the board checks now say of it that they didn't, a body over another part's.
  | {project: ProjectFile; news: BoardProblem[]}
  // Its + and − were swapped, and it has pin names of its own, which may allow for that already.
  | {refused: "own-pin-names"}
  // A hole one of its pins leaves has a note, which names what's in it.
  | {refused: "hole-note"}
  // No place near it keeps every connection.
  | {refused: "no-room"};

// The placed parts still on a footprint the catalog had wrong, by ref.
export function outdatedFootprints(project: ProjectFile): string[] {
  return project.placedAdvancedComponents.filter(footprintCorrection).map(part => part.ref);
}

// How far the part may be shifted to fit, in holes each way.
const REACH = 7;

const key = (at: readonly number[]) => `${at[0]},${at[1]}`;
const spot = ({x, y}: GridPoint): GridPos => [Math.round(x), Math.round(y)];

// Which pins and wires are joined, and what each net is called.
const connections = ({nets}: Netlist) =>
  JSON.stringify(nets.map(net => [net.name, net.pins.map(pin => [pin.ref, pin.pin]).sort(), [...net.wires].sort()]).map(net => JSON.stringify(net)).sort());

// A problem whatever hole it's now in, as the same one may move with the part.
const about = (problem: BoardProblem) =>
  JSON.stringify(problem, (name, value) => ["at", "from", "to", "holes"].includes(name) ? undefined : value);

const isTrouble = (problem: BoardProblem) =>
  problem.level === "error" || ["parts-overlap", "hole-shared", "wire-over-pin", "wire-over-wire-end", "wire-under-ic", "rails-shorted", "part-shorted"].includes(problem.kind);

function newProblems(before: ProjectFile, after: ProjectFile): BoardProblem[] {
  const known = new Set(checkBoard(before).map(about));
  return checkBoard(after).filter(problem => isTrouble(problem) && !known.has(about(problem)));
}

const replacePart = (project: ProjectFile, part: SavedAdvancedComponent, next: SavedAdvancedComponent): ProjectFile =>
  ({...project, placedAdvancedComponents: project.placedAdvancedComponents.map(entry => entry === part ? next : entry)});

/** The project with that part's footprint put right, or why it can't be. Undefined for a part that needs nothing. */
export function correctFootprint(project: ProjectFile, ref: string): FootprintFix | undefined {
  const part = project.placedAdvancedComponents.find(entry => entry.ref === ref);
  const correction = part && footprintCorrection(part);
  if (!part || !correction) return undefined;
  if (correction.wrong === "body") {
    const after = replacePart(project, part, {...part, footprint: CORRECTED_FOOTPRINT});
    return {project: after, news: newProblems(project, after)};
  }
  if (correction.polarity && part.pinDescription) return {refused: "own-pin-names"};
  const holes = new Set(partPins(project).find(placed => placed.ref === ref)?.pins.map(pin => key(pin.at)));
  if (project.pads.some(pad => pad.note && holes.has(key(pad.at)))) return {refused: "hole-note"};
  return movePins(project, part) ?? {refused: "no-room"};
}

function movePins(project: ProjectFile, part: SavedAdvancedComponent): FootprintFix | undefined {
  const def = plannedDefinitionFor(part);
  const parts = partPins(project);
  const old = parts.find(placed => placed.ref === part.ref);
  if (!def || !old?.body) return undefined;
  const before = connections(computeNets(project));
  const middle = (box: {left: number; right: number; top: number; bottom: number}) => [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
  const [oldX, oldY] = middle(old.body);

  const places: {next: SavedAdvancedComponent; pins: GridPos[]; far: number}[] = [];
  for (let dx = -REACH; dx <= REACH; dx++) {
    for (let dy = -REACH; dy <= REACH; dy++) {
      const next: SavedAdvancedComponent = {...part, footprint: CORRECTED_FOOTPRINT, at: [part.at[0] + dx, part.at[1] + dy]};
      const shape = advancedPartShape(def, next);
      const pins = shape.pins.map(spot);
      const [x, y] = middle(shape.body);
      const moved = pins.reduce((sum, at, i) => sum + Math.hypot(at[0] - old.pins[i].at[0], at[1] - old.pins[i].at[1]), 0);
      places.push({next, pins, far: Math.hypot(x - oldX, y - oldY) * pins.length + moved});
    }
  }
  places.sort((a, b) => a.far - b.far);
  for (const {next, pins} of places) {
    const after = withPinsAt(project, part, next, new Map(old.pins.map((pin, i) => [key(pin.at), pins[i]])), parts);
    if (after && connections(computeNets(after)) === before && !newProblems(project, after).length) return {project: after, news: []};
  }
  return undefined;
}

// The part at its new place with what's in its pins' holes taken along: `to` is where each old one goes.
function withPinsAt(
  project: ProjectFile, part: SavedAdvancedComponent, next: SavedAdvancedComponent, to: Map<string, GridPos>, parts: ReturnType<typeof partPins>,
): ProjectFile | undefined {
  const sockets = pluggedParts(project, parts).get(part.ref) ?? [];
  const headers = new Map<string, GridPos>();
  for (const header of parts) {
    if (!sockets.includes(header.ref)) continue;
    // A strip goes only as a whole: every hole of it is one of the part's, and all go the same way.
    const steps = new Set(header.pins.map(({at}) => {
      const there = to.get(key(at));
      return there ? key([there[0] - at[0], there[1] - at[1]]) : "stays";
    }));
    if (steps.size !== 1 || steps.has("stays")) return undefined;
    const there = to.get(key(header.pins[0].at)) as GridPos;
    const entry = project.placedAdvancedComponents.find(placed => placed.ref === header.ref);
    if (!entry) return undefined;
    headers.set(header.ref, [entry.at[0] + there[0] - header.pins[0].at[0], entry.at[1] + there[1] - header.pins[0].at[1]]);
  }
  const wires = project.wires.map(wire => {
    const from = to.get(key(wire.from)) ?? wire.from, end = to.get(key(wire.to)) ?? wire.to;
    return from === wire.from && end === wire.to ? wire : {...wire, from, to: end};
  });
  // Solder runs from pad to neighbouring pad: a path that would have to jump over a gap can't be made.
  const broken = wires.some((wire, i) => {
    if (wire === project.wires[i] || wire.kind !== "solder") return false;
    const holes = solderPathHoles(wire);
    return holes.slice(1).some((at, h) => Math.max(Math.abs(at[0] - holes[h][0]), Math.abs(at[1] - holes[h][1])) > 1);
  });
  if (broken) return undefined;
  const moved = replacePart(project, part, next);
  return {
    ...moved, wires,
    placedAdvancedComponents: moved.placedAdvancedComponents.map(entry => headers.has(entry.ref) ? {...entry, at: headers.get(entry.ref) as GridPos} : entry),
  };
}
