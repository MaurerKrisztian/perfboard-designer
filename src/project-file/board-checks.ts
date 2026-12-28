import {panelAt} from "./panels";
import {topPinAccess} from "./mounting";
import {GridPos} from "./grid";
import {comparePins, computeNets, Net, Netlist, NetPin} from "./nets";
import {ProjectFile} from "./project-file";
import {Box, partPins, PartPins, PlacedPin} from "./pin-positions";
import {isFemaleHeader, pluggedParts} from "./plugged-parts";
import {isInWorkspace, isOnBoard, offBoardSpace, straddlesEdge} from "./off-board";
import {isBottomWire, isSolderPath, solderPathHoles, WireLeg, wireLegs, wirePoints} from "./wire-path";
import {isLead, wireFittings} from "./wire-fittings";
import {layoutProjectWires} from "./wire-crossings";
import {RailLevel, ShortedRails, shortedRails, supplyRails} from "./rails";
import {breadboardHole, breadboardBlocks, singleContact, railName} from "./breadboard";
import {ShortedPart, shortedParts} from "./shorted-parts";
import {PolarityWarning, polarityWarnings} from "./polarity";
import {CUSTOM_PART_ID, footprintCorrection} from "../parts/custom-parts";
import {smdPackageOf} from "../parts/component-definitions";
import {smdPadsFit} from "../parts/smd-packages";
import {needsEsp32WidthCheck} from "../parts/dev-boards";

// Every check of a board, in one place: what's wrong with it, or worth a look, from a project file
// and its nets alone, like the nets themselves. The editor's Nets panel, the project PDF and the
// MCP server's validate_project all show what this finds, each problem at the one level it has
// here, so they never disagree. Only the words differ: people read hole names and "the wire from
// A3 to C3" (problem-text.ts), agents [col, row] and wires[i] (the MCP server words its own).
//
// - An error makes the board wrong: it can't be built as drawn (two parts' pins in one hole, a part
//   off the board).
// - A warning is a likely mistake: a short, a part shorted out or in backwards, pins and wires
//   connected to nothing, duplicate wires.
// - A note is worth a look but often meant: a wire passing over a pin it doesn't join, a strip
//   joining a part's own pins, wires crossing.
//
// The checks that need the file as written, not as read (entries the reader left out, version
// fields, an agent's expected nets), are the MCP server's own.

export type CheckLevel = "error" | "warning" | "note";

// A part's pin or body in a hole.
export interface HoleUser {
  ref: string;
  // Its pin there, or absent for the body over the hole.
  pin?: number;
  label?: string;
  body: boolean;
}

export type BoardProblem = {level: CheckLevel} & (
  // A custom part without its spec, or a part this catalog doesn't know.
  | {kind: "custom-without-spec"; ref: string}
  | {kind: "unknown-part"; ref: string; id: string}
  | {kind: "esp32-header-width"; ref: string}
  // A part placed before its catalog footprint was corrected (src/parts/footprint-corrections.ts): its
  // `pins` are in the wrong holes, or else only its body is wrong.
  | {kind: "footprint-outdated"; ref: string; pins: boolean}
  // A part partly on the board and partly off it (only where the board keeps space round it).
  | {kind: "across-edge"; ref: string; off: PlacedPin[]}
  // A pin off the board, or out of the space it keeps round it (`space`).
  | {kind: "pin-off-board"; ref: string; pin: PlacedPin; space: number}
  | {kind: "leads-in-one-hole"; ref: string; at: GridPos}
  // A surface-mount part (src/parts/smd-packages.ts) whose pads aren't its package's span apart in a
  // row or a column (`span` holes, `package` its name), or that's off the board's pads: in the space
  // round the board, or on a breadboard (`breadboard`), which has none.
  | {kind: "smd-span"; ref: string; from: GridPos; to: GridPos; span: number; package: string}
  | {kind: "smd-no-pads"; ref: string; breadboard: boolean}
  // Two parts in one hole: an error, but for two parts' leads, which fit (a warning). `notPlugged`:
  // a part over a female header with some pins out of its sockets.
  | {kind: "hole-shared"; at: GridPos; users: HoleUser[]; notPlugged?: {ref: string; header: string; pins: number[]}}
  | {kind: "parts-overlap"; refs: [string, string]}
  // Surface-mount parts with their pads on one pad: joined there, but their ends touch.
  | {kind: "smd-pad-shared"; at: GridPos; refs: string[]}
  // Wires, by their place in project.wires.
  | {kind: "zero-length-wire"; wire: number; at: GridPos}
  | {kind: "duplicate-wire"; wire: number; first: number; from: GridPos; to: GridPos}
  | {kind: "wire-end-on-pin"; wire: number; at: GridPos; ref: string; pin: number; bottomHeader?: boolean}
  | {kind: "wire-under-ic"; wire: number; ref: string}
  | {kind: "wire-end-loose"; wire: number; at: GridPos; offBoard: boolean}
  | {kind: "socket-taken"; wire: number; header: string; pin: number; part: string}
  | {kind: "pin-plugged-twice"; wires: number[]; ref: string; pin: number}
  // Stripboard: a pin or a wire's end in a cut hole, and a part's own pins on one strip.
  | {kind: "pin-in-cut"; ref: string; pin: number; at: GridPos}
  | {kind: "wire-end-in-cut"; wire: number; at: GridPos}
  | {kind: "strip-joins-pins"; ref: string; groups: PlacedPin[][]}
  // Breadboard: a pin or a wire's end where it has no hole (its channel, its margins…), a hole
  // holding more than one lead or wire end (its contact takes one), and a supply on the rail its
  // line marks for the other side (`rail`: "top + rail").
  | {kind: "pin-no-hole"; ref: string; pin: number; at: GridPos}
  | {kind: "wire-end-no-hole"; wire: number; at: GridPos}
  | {kind: "hole-crowded"; at: GridPos; refs: string[]; wires: number[]}
  | {kind: "rail-marked-other"; rail: string; at: GridPos; supply: string; side: RailLevel}
  // A wire running or bending (`bend`) over a hole it doesn't join: one with pins, or with other
  // wires' ends (on a breadboard, only bending); and wires crossing.
  | {kind: "wire-over-pin"; wire: number; at: GridPos; pins: NetPin[]; bend: boolean}
  | {kind: "wire-over-wire-end"; wire: number; at: GridPos; wires: number[]; bend: boolean}
  | {kind: "wires-cross"; wire: number; under: number; at: [number, number]}
  // What the nets show.
  | ({kind: "part-shorted"} & ShortedPart)
  | {kind: "loose-pins"; ref: string; pins: NetPin[]; stubs: number[]; chip: boolean}
  | {kind: "stray-wires"; wires: number[]; pin?: NetPin}
  | ({kind: "rails-shorted"} & ShortedRails)
  | {kind: "backwards"; warning: PolarityWarning}
);

export type ProblemKind = BoardProblem["kind"];

// An IC pin marked as not connected inside: "NC", "N.C.", "N/C".
const NO_CONNECT = /^N\.?\/?C\.?$/i;

const holeKey = ([c, r]: readonly number[]) => `${c},${r}`;
const sameHole = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1];

interface Board {
  project: ProjectFile;
  parts: PartPins[];
  holes: Map<string, {part: PartPins; user: HoleUser}[]>;
  plugged: Map<string, string[]>;
  nets: Netlist;
  problems: BoardProblem[];
  // Wires with a problem at an end found already, so they aren't reported again as stray.
  badEnds: Set<number>;
}

// Everything wrong with the board, or worth a look: the checks in the order they're listed in.
export function checkBoard(project: ProjectFile, netlist: Netlist = computeNets(project)): BoardProblem[] {
  const parts = partPins(project);
  const board: Board = {
    project, parts, holes: holeUsers(parts), plugged: pluggedParts(project, parts), nets: netlist, problems: [], badEnds: new Set(),
  };
  checkParts(board);
  checkHoles(board);
  checkWireEnds(board);
  if (project.board.type !== "breadboard") checkDipClearance(board);
  checkPlugs(board);
  if (project.board.type === "stripboard" || project.board.panels?.some(p => p.type === "stripboard")) checkStrips(board);
  if (project.board.type === "breadboard") checkBreadboard(board);
  checkWiresOverHoles(board);
  // A part with both leads in one hole is shorted out by it, said already.
  const oneHole = new Set(board.problems.flatMap(problem => problem.kind === "leads-in-one-hole" ? [problem.ref] : []));
  for (const short of shortedParts(project, netlist)) {
    if (!oneHole.has(short.ref)) board.problems.push({level: "warning", kind: "part-shorted", ...short});
  }
  const loose = checkLoosePins(board);
  checkStrayWires(board, loose);
  for (const short of shortedRails(project, netlist)) board.problems.push({level: "warning", kind: "rails-shorted", ...short});
  for (const warning of polarityWarnings(project, netlist)) board.problems.push({level: "warning", kind: "backwards", warning});
  return board.problems;
}

// Where a problem is on the board, to light it up: its holes and wires (by place in project.wires).
export function problemPlaces(problem: BoardProblem, project: ProjectFile): {holes: GridPos[]; wires: number[]} {
  const pinsOf = (ref: string) => partPins(project).find(part => part.ref === ref)?.pins.map(pin => pin.at) ?? [];
  switch (problem.kind) {
  case "custom-without-spec":
  case "unknown-part":
  case "esp32-header-width":
  case "footprint-outdated":
  case "across-edge":
    return {holes: pinsOf(problem.ref), wires: []};
  case "pin-off-board":
    return {holes: [problem.pin.at], wires: []};
  case "leads-in-one-hole":
  case "hole-shared":
  case "pin-in-cut":
  case "pin-no-hole":
    return {holes: [problem.at], wires: []};
  case "hole-crowded":
    return {holes: [problem.at], wires: problem.wires};
  case "wire-end-no-hole":
    return {holes: [problem.at], wires: [problem.wire]};
  case "rail-marked-other": {
    const net = computeNets(project).netAt(problem.at);
    return {holes: net?.holes ?? [problem.at], wires: net?.wires ?? []};
  }
  case "parts-overlap":
    return {holes: problem.refs.flatMap(pinsOf), wires: []};
  case "smd-span":
    return {holes: [problem.from, problem.to], wires: []};
  case "smd-no-pads":
    return {holes: pinsOf(problem.ref), wires: []};
  case "smd-pad-shared":
    return {holes: [problem.at], wires: []};
  case "zero-length-wire":
  case "wire-end-on-pin":
  case "wire-end-loose":
  case "wire-end-in-cut":
    return {holes: [problem.at], wires: [problem.wire]};
  case "duplicate-wire":
    return {holes: [problem.from, problem.to], wires: [problem.first, problem.wire]};
  case "wire-under-ic":
    return {holes: pinsOf(problem.ref), wires: [problem.wire]};
  case "socket-taken":
    return {holes: [project.wires[problem.wire].from, project.wires[problem.wire].to], wires: [problem.wire]};
  case "pin-plugged-twice":
    return {holes: [], wires: problem.wires};
  case "strip-joins-pins":
    return {holes: problem.groups.flat().map(pin => pin.at), wires: []};
  case "wire-over-pin":
  case "wire-over-wire-end":
    return {holes: [problem.at], wires: [problem.wire]};
  case "wires-cross":
    return {holes: [], wires: [problem.wire, problem.under]};
  case "part-shorted":
  case "rails-shorted":
    return {holes: problem.net.holes, wires: problem.net.wires};
  case "loose-pins":
    return {holes: problem.pins.map(pin => pin.at), wires: problem.stubs};
  case "stray-wires":
    return {holes: [], wires: problem.wires};
  case "backwards":
    return {holes: problem.warning.ends.map(end => end.at), wires: []};
  }
}

// What's in each hole: parts' pins, and holes a part's body covers.
function holeUsers(parts: PartPins[]): Board["holes"] {
  const holes: Board["holes"] = new Map();
  const put = (at: GridPos, part: PartPins, user: HoleUser) => holes.set(holeKey(at), [...(holes.get(holeKey(at)) ?? []), {part, user}]);
  for (const part of parts) {
    for (const pin of part.pins) put(pin.at, part, {ref: part.ref, pin: pin.pin, ...(pin.label ? {label: pin.label} : {}), body: false});
    for (const at of part.coveredHoles) put(at, part, {ref: part.ref, body: true});
  }
  return holes;
}

// Unknown parts, pins off the board (or, where the board keeps space round it for parts off it,
// out of that space, or a part across the board's edge), and two-lead parts with both leads in one
// hole.
function checkParts({project, parts, problems}: Board) {
  const {board} = project;
  for (const ic of project.placedIcs) {
    if (needsEsp32WidthCheck(ic)) problems.push({level: "error", kind: "esp32-header-width", ref: ic.ref});
  }
  for (const part of project.placedAdvancedComponents) {
    const correction = footprintCorrection(part);
    if (!correction) continue;
    const pins = correction.wrong === "pins";
    problems.push({level: pins || correction.orientation ? "error" : "warning", kind: "footprint-outdated", ref: part.ref, pins});
  }
  const space = offBoardSpace(board);
  for (const part of parts) {
    if (!part.known && part.part === CUSTOM_PART_ID) problems.push({level: "error", kind: "custom-without-spec", ref: part.ref});
    else if (!part.known) problems.push({level: "error", kind: "unknown-part", ref: part.ref, id: part.part});
    if (space && straddlesEdge(board, part.pins.map(pin => pin.at))) {
      problems.push({level: "error", kind: "across-edge", ref: part.ref, off: part.pins.filter(pin => !isOnBoard(board, pin.at))});
      continue;
    }
    for (const pin of part.pins) {
      if (space ? !isInWorkspace(board, pin.at) : !isOnBoard(board, pin.at)) problems.push({level: "error", kind: "pin-off-board", ref: part.ref, pin, space});
    }
  }
  for (const part of project.placedStandardComponents) {
    const smd = smdPackageOf(part.definitionId);
    if (sameHole(part.from, part.to)) problems.push({level: "error", kind: "leads-in-one-hole", ref: part.ref, at: part.from});
    else if (smd && !smdPadsFit(smd, part.from, part.to)) {
      problems.push({level: "error", kind: "smd-span", ref: part.ref, from: part.from, to: part.to, span: smd.span, package: smd.name});
    }
    // A surface-mount part is soldered to the board's copper pads: there are none off the board (one
    // across its edge is said already), nor on a breadboard.
    const pads = [part.from, part.to];
    const offPads = space > 0 && pads.every(at => isInWorkspace(board, at) && !isOnBoard(board, at));
    if (smd && (board.type === "breadboard" || offPads)) problems.push({level: "error", kind: "smd-no-pads", ref: part.ref, breadboard: board.type === "breadboard"});
  }
}

// Two parts in one hole, but for a part plugged into a female header's socket: an error, as a
// pin fills its hole, but two parts' thin leads fit through one hole and are soldered as one
// joint, so that's only a warning. A surface-mount part is on the copper side: what it meets there
// is checkCopperSide()'s. And parts whose bodies overlap on the same face (a warning).
function checkHoles({project, parts, holes, plugged, problems}: Board) {
  const clashing = new Set<string>();
  const headers = new Set(project.placedAdvancedComponents.filter(isFemaleHeader).map(entry => entry.ref));
  const sockets = new Set(parts.filter(part => headers.has(part.ref)).flatMap(part => part.pins.map(pin => holeKey(pin.at))));
  // Parts told already why they aren't plugged in.
  const told = new Set<string>();
  for (const [hole, all] of holes) {
    const allRefs = [...new Set(all.map(u => u.part.ref))];
    if (allRefs.length < 2) continue;
    allRefs.forEach(a => allRefs.forEach(b => clashing.add(`${a}|${b}`)));
    if (all.some(u => u.part.side === "bottom")) {
      const [c, r] = hole.split(",").map(Number);
      checkCopperSide([c, r], all, problems);
    }
    // Through the board and on the component side.
    const users = all.filter(u => u.part.side !== "bottom");
    const refs = [...new Set(users.map(u => u.part.ref))];
    if (refs.length < 2) continue;
    // A part's pin in the socket of the female header it's plugged into.
    if (refs.length === 2 && !users.some(u => u.user.body) && refs.some(ref => plugged.get(ref)?.some(header => refs.includes(header)))) continue;
    // A part over a female header with some of its pins out of its sockets: say which.
    const header = refs.find(ref => headers.has(ref));
    const others = refs.filter(ref => !headers.has(ref));
    const part = header && others.length === 1 && !told.has(others[0]) ? parts.find(p => p.ref === others[0]) : undefined;
    const outside = part?.pins.filter(pin => !sockets.has(holeKey(pin.at))) ?? [];
    if (part) told.add(part.ref);
    // A breadboard's contact holds one lead: two can't share it.
    const leadsOnly = project.board.type !== "breadboard" && users.every(u => !u.user.body && u.part.kind === "standard-component");
    const [c, r] = hole.split(",").map(Number);
    problems.push({
      level: leadsOnly ? "warning" : "error", kind: "hole-shared", at: [c, r], users: users.map(u => u.user),
      ...(part && header && outside.length ? {notPlugged: {ref: part.ref, header, pins: outside.map(pin => pin.pin)}} : {}),
    });
  }
  const bodyBelow = (part: PartPins) => part.side === "bottom" || !!part.bottomHeader;
  const overlaps = (a: Box, b: Box) =>
    a.left < b.right - 0.01 && b.left < a.right - 0.01 && a.top < b.bottom - 0.01 && b.top < a.bottom - 0.01;
  parts.forEach((a, i) => parts.slice(i + 1).forEach(b => {
    if (a.body && b.body && bodyBelow(a) === bodyBelow(b) && !clashing.has(`${a.ref}|${b.ref}`) && overlaps(a.body, b.body)) {
      problems.push({level: "warning", kind: "parts-overlap", refs: [a.ref, b.ref]});
    }
  }));
}

// A hole with a surface-mount part's pad or body in it, on the copper side. A pad is soldered to the
// hole's own pad, and so may a lead through the hole be, or a wire's end: that's how the part joins
// them, nothing wrong. But where a body lies over the hole there's no room for anything else (an
// error, as two parts in one hole are), and two parts' pads on one pad touch end to end (a note:
// often it fits).
function checkCopperSide(at: GridPos, users: {part: PartPins; user: HoleUser}[], problems: BoardProblem[]) {
  const onCopper = users.filter(u => u.part.side === "bottom");
  const refsOf = (list: typeof users) => [...new Set(list.map(u => u.part.ref))];
  const bodies = onCopper.filter(u => u.user.body);
  if (users.some(u => u.part.bottomHeader || u.part.mountingHole)) {
    // A header housing or spacer nut leaves no room for an SMD package.
    problems.push({level: "error", kind: "hole-shared", at, users: users.map(u => u.user)});
    return;
  }
  if (bodies.length) {
    // The body, and every other part's pin, pad or body on this face (a lead through the hole is).
    const clash = users.filter(u => u.part.side === "bottom" || !u.user.body);
    if (refsOf(clash).length > 1) {
      problems.push({level: "error", kind: "hole-shared", at, users: clash.map(u => u.user)});
      return;
    }
  }
  // Sharing one end can be intentional. Sharing both puts the bodies in exactly the same
  // place, even if one part is reversed. Report that pair once, at the earlier of its pads.
  const byOtherPad = new Map<string, string[]>();
  for (const {part, user} of onCopper) {
    if (user.body) continue;
    const other = part.pins.find(pin => !sameHole(pin.at, at));
    if (!other) continue;
    const key = holeKey(other.at);
    const refs = byOtherPad.get(key) ?? [];
    if (holeKey(at) < key) {
      for (const ref of refs) problems.push({level: "error", kind: "parts-overlap", refs: [ref, part.ref]});
    }
    refs.push(part.ref);
    byOtherPad.set(key, refs);
  }
  if (byOtherPad.size > 1) problems.push({level: "note", kind: "smd-pad-shared", at, refs: [...byOtherPad.values()].flat()});
}

// Wires of no length, running between the same holes as another, or (on a perfboard, or off the
// board) ending in an empty hole. A solder path joins all its holes, so only the first two apply to
// it (the nets show one joining nothing).
function checkWireEnds({project, parts, plugged, problems, badEnds}: Board) {
  const access = project.board.type === "breadboard" ? undefined : topPinAccess(project, parts, plugged);
  const fittings = wireFittings(project);
  const pinHoles = new Set(parts.flatMap(part => part.pins.map(pin => holeKey(pin.at))));
  const wireConnections = new Map<string, number>();
  for (const wire of project.wires) {
    const connectedHoles = isSolderPath(wire) ? solderPathHoles(wire) : [wire.from, wire.to];
    for (const hole of connectedHoles) wireConnections.set(holeKey(hole), (wireConnections.get(holeKey(hole)) ?? 0) + 1);
  }
  const alone = project.board.type === "breadboard" && singleContact(project.board, [
    ...parts.flatMap(part => part.pins.map(pin => pin.at)), ...project.wires.flatMap(wire => [wire.from, wire.to]),
  ]);
  // The first wire between each pair of holes, either way round.
  const runs = new Map<string, number>();
  project.wires.forEach((wire, i) => {
    if (sameHole(wire.from, wire.to)) {
      problems.push({level: "error", kind: "zero-length-wire", wire: i, at: wire.from});
      badEnds.add(i);
    }
    const run = [holeKey(wire.from), holeKey(wire.to)].sort().join("|");
    const first = runs.get(run);
    if (first === undefined) runs.set(run, i);
    else if (!sameHole(wire.from, wire.to)) problems.push({level: "warning", kind: "duplicate-wire", wire: i, first, from: wire.from, to: wire.to});
    if (isSolderPath(wire)) return;
    for (const which of ["from", "to"] as const) {
      const end = wire[which];
      const pin = access?.get(holeKey(end));
      if (pin && (!isBottomWire(wire) || pin.bottomHeader) && !fittings[i][which] && !sameHole(wire.from, wire.to)) {
        problems.push({level: pin.thin ? "note" : "warning", kind: "wire-end-on-pin", wire: i, at: end, ref: pin.ref, pin: pin.pin, bottomHeader: pin.bottomHeader});
      }
      // On a breadboard, an end in a strip (or rail) with nothing else on it.
      if (project.board.type === "breadboard" && isOnBoard(project.board, end)) {
        if (alone && alone(end)) {
          problems.push({level: "warning", kind: "wire-end-loose", wire: i, at: end, offBoard: false});
          badEnds.add(i);
        }
        continue;
      }
      const surface = project.board.panels ? panelAt(project.board.panels, end)?.type : project.board.type;
      if ((surface === "perfboard" || !isOnBoard(project.board, end)) && !pinHoles.has(holeKey(end)) && (wireConnections.get(holeKey(end)) ?? 0) < 2) {
        problems.push({level: "warning", kind: "wire-end-loose", wire: i, at: end, offBoard: !isOnBoard(project.board, end)});
        badEnds.add(i);
      }
    }
  });
}

// Clip the leg to the rectangle between the outermost pin centres. A manual wire can cross
// between holes at any angle. Just touching a pin from outside takes no room under the chip.
function runsUnderDip({from, to}: WireLeg, box: Box): boolean {
  let start = 0, end = 1;
  for (const axis of [0, 1] as const) {
    const min = Math.ceil(axis === 0 ? box.left : box.top);
    const max = Math.floor(axis === 0 ? box.right : box.bottom);
    const delta = to[axis] - from[axis];
    if (!delta) {
      if (from[axis] < min || from[axis] > max) return false;
      continue;
    }
    const a = (min - from[axis]) / delta, b = (max - from[axis]) / delta;
    start = Math.max(start, Math.min(a, b));
    end = Math.min(end, Math.max(a, b));
  }
  return start < end;
}

function checkDipClearance({project, parts, holes, problems}: Board) {
  const chips = parts.filter(part => part.dip && part.pins.every(pin => isOnBoard(project.board, pin.at)));
  if (!chips.length) return;
  project.wires.forEach((wire, i) => {
    if (isSolderPath(wire) || isBottomWire(wire) || sameHole(wire.from, wire.to)) return;
    // A lead to the case hangs above the board. Only its landing needs clearance.
    const lead = isLead(wire, project.board);
    const points = lead ? [wire.from, wire.to] : wirePoints(wire);
    const covered = new Set<PartPins>();
    for (const at of points) {
      for (const {part, user} of holes.get(holeKey(at)) ?? []) if (user.body) covered.add(part);
    }
    const legs = lead ? [] : wireLegs(wire);
    for (const chip of chips) {
      if (covered.has(chip) || legs.some(leg => chip.body && runsUnderDip(leg, chip.body))) {
        problems.push({level: "warning", kind: "wire-under-ic", wire: i, ref: chip.ref});
      }
    }
  });
}

// Leads to parts off the board plugged onto a connector's pin (a header's, a socket's, a JST's): a
// pin takes one plug, and a female header's socket with a part plugged into it none. A screw
// terminal's clamp holds two wires well enough, so it isn't counted.
function checkPlugs({project, parts, plugged: pluggedIn, problems}: Board) {
  const plugged = new Map<string, {ref: string; pin: number; wires: number[]}>();
  // The part plugged into each socket that has one, by the socket's hole.
  const partIn = new Map<string, string>();
  for (const part of parts) if (pluggedIn.has(part.ref)) for (const pin of part.pins) partIn.set(holeKey(pin.at), part.ref);
  wireFittings(project).forEach((ends, i) => {
    for (const fitting of [ends.from, ends.to]) {
      if (!fitting || fitting.kind === "screw") continue;
      const taken = fitting.kind === "socket" ? partIn.get(holeKey(fitting.at)) : undefined;
      if (taken) {
        problems.push({level: "warning", kind: "socket-taken", wire: i, header: fitting.ref, pin: fitting.pin, part: taken});
        continue;
      }
      const key = `${fitting.ref}.${fitting.pin}`;
      const seen = plugged.get(key) ?? {ref: fitting.ref, pin: fitting.pin, wires: []};
      seen.wires.push(i);
      plugged.set(key, seen);
    }
  });
  for (const {ref, pin, wires} of plugged.values()) {
    if (wires.length > 1) problems.push({level: "warning", kind: "pin-plugged-twice", wires, ref, pin});
  }
}

// Stripboard: leads in cut holes (connected to nothing), a part's own pins left on one strip, and
// wires ending in cut holes. Two pins of a chip or a header on one strip are often meant (a 555's 4
// and 8), so that's a note; a two-lead part's both leads on one strip is shorted out, a warning the
// nets give (shorted-parts.ts).
function checkStrips({project, parts, nets, problems, badEnds}: Board) {
  // What the strips join with no wires: pins of one part on one of these nets are joined by the
  // copper, not by a wire on purpose.
  const copper = computeNets({...project, wires: []});
  for (const part of parts) {
    const byNet = new Map<Net, PlacedPin[]>();
    const seen = new Set<string>();
    for (const pin of part.pins) {
      // Pins sharing a hole are reported as a clash already.
      if (seen.has(holeKey(pin.at))) continue;
      seen.add(holeKey(pin.at));
      // A cut hole has no copper, so no net.
      const net = copper.netAt(pin.at);
      if (!net) {
        problems.push({level: "warning", kind: "pin-in-cut", ref: part.ref, pin: pin.pin, at: pin.at});
        continue;
      }
      byNet.set(net, [...(byNet.get(net) ?? []), pin]);
    }
    const groups = [...byNet.values()].filter(pins => pins.length > 1);
    if (groups.length && part.kind !== "standard-component") problems.push({level: "note", kind: "strip-joins-pins", ref: part.ref, groups});
  }
  project.wires.forEach((wire, i) => {
    for (const end of [wire.from, wire.to]) {
      if (nets.netAt(end)) continue;
      problems.push({level: "warning", kind: "wire-end-in-cut", wire: i, at: end});
      badEnds.add(i);
    }
  });
}

// Breadboard: pins and wire ends where it has no hole (errors), a hole holding more than one lead
// or wire end (an error: its contact takes one), a part's own pins on one strip of five (a warning:
// a chip not across the channel, a transistor with two legs in one column; a two-lead part's both
// leads there is shorted out, which the nets say), and a supply on the rail marked for the other
// side of it (a note: it works, but reads wrong to whoever builds it).
function checkBreadboard({project, parts, nets, holes, plugged, problems, badEnds}: Board) {
  const {board} = project;
  if (board.type !== "breadboard") return;
  const noHole = (at: GridPos) => isOnBoard(board, at) && !breadboardHole(board, at);
  for (const part of parts) {
    for (const pin of part.pins) if (noHole(pin.at)) problems.push({level: "error", kind: "pin-no-hole", ref: part.ref, pin: pin.pin, at: pin.at});
  }
  const endsIn = new Map<string, number[]>();
  project.wires.forEach((wire, i) => {
    for (const end of [wire.from, wire.to]) {
      if (noHole(end)) {
        problems.push({level: "error", kind: "wire-end-no-hole", wire: i, at: end});
        badEnds.add(i);
      } else if (isOnBoard(board, end)) endsIn.set(holeKey(end), [...(endsIn.get(holeKey(end)) ?? []), i]);
    }
  });
  // A wire end in a hole with a pin, or with another wire's end (two parts' pins are a hole-shared
  // error already). A header's socket a part is plugged into holds the part's pin, as on any board.
  for (const [key, wires] of endsIn) {
    const users = (holes.get(key) ?? []).filter(user => !user.user.body);
    const refs = [...new Set(users.map(user => user.part.ref))];
    if (wires.length + Math.min(refs.length, 1) < 2) continue;
    if (refs.some(ref => plugged.has(ref))) continue;
    const [c, r] = key.split(",").map(Number);
    problems.push({level: "error", kind: "hole-crowded", at: [c, r], refs, wires});
  }
  // A part's own pins joined by the board's strips alone.
  const contacts = computeNets({...project, wires: []});
  for (const part of parts) {
    if (part.kind === "standard-component" || plugged.has(part.ref)) continue;
    const byNet = new Map<Net, PlacedPin[]>();
    const seen = new Set<string>();
    for (const pin of part.pins) {
      if (seen.has(holeKey(pin.at))) continue;
      seen.add(holeKey(pin.at));
      const net = contacts.netAt(pin.at);
      if (net) byNet.set(net, [...(byNet.get(net) ?? []), pin]);
    }
    const groups = [...byNet.values()].filter(pins => pins.length > 1);
    if (groups.length) problems.push({level: "warning", kind: "strip-joins-pins", ref: part.ref, groups});
  }
  // The supply's sides on the rails marked for them.
  const supplies = supplyRails(project, nets);
  for (const rail of breadboardBlocks(board).flatMap(block => block.rails)) {
    const net = rail.cols.map(col => nets.netAt([col, rail.row])).find(Boolean);
    const supply = net && supplies.get(net);
    if (!supply?.wired) continue;
    const wrong = rail.sign === "+" ? supply.level !== "positive" : supply.level === "positive";
    if (wrong) problems.push({level: "note", kind: "rail-marked-other", rail: railName(rail), at: [rail.cols[0], rail.row], supply: supply.name, side: supply.level});
  }
}

// A wire running or bending over a hole it doesn't join: one holding a pin, or other wires' ends;
// and wires crossing. Jumper wires are insulated and joined only at their ends, so all of it is
// often meant: notes. A breadboard's jumpers are loose, arching over whatever is plugged in between
// their ends, so there only a bend on a taken hole is worth a look: it's drawn as if it went in.
function checkWiresOverHoles({project, parts, nets, problems}: Board) {
  const loose = project.board.type === "breadboard";
  // Surface-mount parts' pads are on the copper side: only a wire there passes over them.
  const onCopper = new Set(parts.flatMap(part => part.side === "bottom" ? [part.ref] : []));
  const pinsIn = new Map<string, NetPin[]>();
  for (const pin of nets.nets.flatMap(net => net.pins).sort(comparePins)) pinsIn.set(holeKey(pin.at), [...(pinsIn.get(holeKey(pin.at)) ?? []), pin]);
  const endsIn = new Map<string, number[]>();
  project.wires.forEach((wire, i) => {
    for (const end of new Set([holeKey(wire.from), holeKey(wire.to)])) endsIn.set(end, [...(endsIn.get(end) ?? []), i]);
  });
  for (const hop of layoutProjectWires(project).hops) {
    if (hop.over === "wire" && hop.under !== undefined) {
      problems.push({level: "note", kind: "wires-cross", wire: hop.wire, under: hop.under, at: [hop.at[0], hop.at[1]]});
      continue;
    }
    const at: GridPos = [hop.at[0], hop.at[1]];
    const bend = (project.wires[hop.wire].via ?? []).some(corner => sameHole(corner, at));
    if (loose && !bend) continue;
    const bottom = isBottomWire(project.wires[hop.wire]);
    const pins = (pinsIn.get(holeKey(at)) ?? []).filter(pin => bottom || !onCopper.has(pin.ref));
    if (pins.length) problems.push({level: "note", kind: "wire-over-pin", wire: hop.wire, at, pins, bend});
    else problems.push({level: "note", kind: "wire-over-wire-end", wire: hop.wire, at, wires: endsIn.get(holeKey(at)) ?? [], bend});
  }
}

// Pins on no net with another pin: a two-lead part's can't be left so, and a chip's seldom are.
// Other parts' (headers, modules, connectors) often are, so they're left to the nets' list of
// unconnected pins, as are a chip's no-connect pins. Returns the pins reported.
function checkLoosePins({parts, nets, problems}: Board): Set<NetPin> {
  const chips = new Set(parts.filter(part => part.dip).map(part => part.ref));
  const loose = nets.nets
    .filter(net => net.pins.length === 1)
    .map(net => net.pins[0])
    // In a cut hole is reported already; a no-connect pin is meant to be left alone.
    .filter(pin => nets.netAt(pin.at) && (pin.kind === "standard-component"
      || pin.kind === "ic" && chips.has(pin.ref) && !NO_CONNECT.test(pin.label ?? "")))
    .sort(comparePins);
  const byPart = new Map<string, NetPin[]>();
  for (const pin of loose) byPart.set(pin.ref, [...(byPart.get(pin.ref) ?? []), pin]);
  for (const [ref, pins] of byPart) {
    // Wires ending on them that lead nowhere else.
    const stubs = pins.flatMap(pin => nets.netAt(pin.at)?.wires ?? []);
    problems.push({level: "warning", kind: "loose-pins", ref, pins, stubs, chip: pins[0].kind === "ic"});
  }
  return new Set(loose);
}

// Wires on no net of two or more pins, unless an end's problem was found already, or the one pin
// they reach was (as a loose pin).
function checkStrayWires({nets, problems, badEnds}: Board, reported: Set<NetPin>) {
  for (const net of nets.nets) {
    if (!net.wires.length || net.pins.length > 1) continue;
    if (net.wires.some(i => badEnds.has(i)) || net.pins.some(pin => reported.has(pin))) continue;
    problems.push({level: "warning", kind: "stray-wires", wires: net.wires, ...(net.pins[0] ? {pin: net.pins[0]} : {})});
  }
}
