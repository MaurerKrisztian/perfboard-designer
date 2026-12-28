import {panelPlaceNamed, boardPins, breadboardPlaceNamed, breadboardStripAt, type GridPos, isOnBoard, type NamedPlace, pinName, type ProjectFile} from "./editor";
import {OpError} from "./edit-error";
import type {EditOp, GivenOp, WireSelector} from "./edit-ops";
import {findPin, pinsByRef} from "./expected-nets";
import {holeKey, plural, sameHole, showPlace, toGridPos} from "./text";

// The holes edit_project's ops name. A breadboard's have names printed on it, which agents may give
// ("A:e5", "B:top +3") instead of [column, row], and a wire's end or a part's lead may be a whole rail
// ("A:top +") or a pin ("U1.8"), going in an empty hole of it. They're all read here, as of each op (so
// after a set_breadboard earlier in the same edit): applying an op sees only [column, row], and the pins
// wires end at.

type Given = readonly number[] | string;
type Ends = [from: Given | undefined, to: Given | undefined];

// A pin by name has a dot ("U1.8", "D1.K"); no hole's name does.
const isPin = (name: string) => name.includes(".");

// The hole or rail a name stands for on the project's board; refused where it isn't one. `orPin`: a pin
// would do too.
function placeNamed(project: ProjectFile, name: string, what: string, orPin = false): Exclude<NamedPlace, {problem: string}> {
  const {board} = project;
  const pin = orPin ? 'a pin (REF.pin, like "U1.8") or ' : "";
  if (board.panels) {
    const at = panelPlaceNamed(board, name);
    if (!at) throw new OpError(`${what} "${name}" is not a hole. Use a board letter (${board.panels.map(p => p.id).join(", ")}) and printed hole, e.g. B:A1, or global [column,row].`);
    return {at};
  }
  if (board.type !== "breadboard") {
    throw new OpError(`${what} "${name}" isn't ${pin}a hole: on the ${board.type} give a hole as [column, row]. Only a breadboard's holes have names (layout "breadboard").`);
  }
  const place = breadboardPlaceNamed(board, name);
  if (!place) throw new OpError(`${what} "${name}" isn't ${pin}a hole: give one as it's printed (${board.arrangement ? '"A:e5", "A:top +3"' : '"e5", "top +3"'}) or as [column, row].`);
  if ("problem" in place) throw new OpError(`${what} "${name}": ${place.problem}.`);
  return place;
}

// A hole however it's given.
export function holeGiven(project: ProjectFile, given: Given, what: string): GridPos {
  if (typeof given !== "string") return toGridPos(given);
  if (isPin(given)) throw new OpError(`${what} "${given}" is a pin: give a hole.`);
  const place = placeNamed(project, given, what);
  if ("rail" in place) throw new OpError(`${what} "${given}" is a whole rail: say which of its holes, like "${given.trim()}${place.rail[0][0]}".`);
  return place.at;
}

// The holes on a board where something is already: parts' pins and wires' ends.
export function takenHoles(project: ProjectFile): Set<string> {
  const taken = new Set<string>();
  for (const pin of boardPins(project)) taken.add(holeKey(pin.at));
  for (const wire of project.wires) for (const at of [wire.from, wire.to]) taken.add(holeKey(at));
  return taken;
}

const distance = (a: GridPos, b: GridPos) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// The empty holes of the breadboard's strip (or rail) through `at`, nearest first.
export function emptyHolesOfStrip(project: ProjectFile, at: GridPos): GridPos[] {
  const {board} = project;
  if (board.type !== "breadboard") return [];
  const taken = takenHoles(project);
  return (breadboardStripAt(board, at) ?? []).filter(hole => !taken.has(holeKey(hole))).sort((a, b) => distance(a, at) - distance(b, at));
}

// The wire an op means, by its place in the list or its two ends.
export function findWire(project: ProjectFile, selector: number | readonly (readonly number[])[]): number {
  if (typeof selector === "number") {
    if (selector >= project.wires.length) throw new OpError(`There's no wires[${selector}]: the board has ${plural(project.wires.length, "wire")}.`);
    return selector;
  }
  const [a, b] = selector;
  const i = project.wires.findIndex(w => (sameHole(w.from, a) && sameHole(w.to, b)) || (sameHole(w.from, b) && sameHole(w.to, a)));
  if (i < 0) throw new OpError(`No wire runs between ${showPlace(project.board, a)} and ${showPlace(project.board, b)}.`);
  return i;
}

const wireRead = (project: ProjectFile, wire: WireSelector, what: string) =>
  typeof wire === "number" ? wire : wire.map((end, i) => holeGiven(project, end, `${what}[${i}]`));

// A lead put by a pin's name: in the nearest empty hole of its strip, which joins them.
function besidePin(project: ProjectFile, name: string, what: string): GridPos {
  const {board} = project;
  const pin = findPin(name, pinsByRef(boardPins(project)));
  if (typeof pin === "string") throw new OpError(`${what} ${pin}.`);
  if (board.type !== "breadboard" || !isOnBoard(board, pin.at)) {
    throw new OpError(`${what} ${pinName(pin)} fills its hole: give the lead a hole of its own as [column, row], and wire it to the pin.`);
  }
  const free = emptyHolesOfStrip(project, pin.at)[0];
  if (!free) throw new OpError(`${what} ${pinName(pin)}'s strip has no empty hole left for the lead: put it on another of the net's strips.`);
  return free;
}

// Both ends of a wire (or, `leads`, of a two-lead part), `now` where the ones not given are already. A
// wire's end given as a pin stays one: wireEndAt() finds its hole.
function endsRead(project: ProjectFile, ends: Ends, now: [GridPos?, GridPos?], leads: boolean): Ends {
  if (ends.every(end => typeof end !== "string")) return ends;
  const rails: (GridPos[] | undefined)[] = [undefined, undefined];
  const read = ends.map((end, i): Given | undefined => {
    const what = i ? "`to`" : "`from`";
    if (typeof end !== "string") return end;
    if (isPin(end)) return leads ? besidePin(project, end, what) : end;
    const place = placeNamed(project, end, what, true);
    if ("at" in place) return place.at;
    const taken = takenHoles(project);
    rails[i] = place.rail.filter(at => !taken.has(holeKey(at)));
    if (!rails[i]?.length) throw new OpError(`${what} "${end}" has no empty hole left.`);
    return undefined;
  });
  // A whole rail's hole is the empty one nearest the other end; of two rails, the two nearest each other.
  const at = (end: Given | undefined, i: number): GridPos[] => {
    if (typeof end !== "string") return end ? [toGridPos(end)] : now[i] ? [now[i] as GridPos] : [];
    const pin = findPin(end, pinsByRef(boardPins(project)));
    return typeof pin === "string" ? [] : [pin.at];
  };
  const [from, to] = [0, 1].map(i => rails[i] ?? at(read[i], i));
  if (!rails[0] && !rails[1]) return read as Ends;
  let nearest: [GridPos, GridPos] | undefined;
  for (const a of from) for (const b of to) {
    if (!sameHole(a, b) && (!nearest || distance(a, b) < distance(...nearest))) nearest = [a, b];
  }
  return [0, 1].map(i => rails[i] ? nearest?.[i] ?? rails[i]?.[0] : read[i]) as Ends;
}

const given = <K extends string, V>(key: K, value: V | undefined) => value === undefined ? {} : {[key]: value} as Record<K, V>;

// An op with every hole in it read as [column, row].
export function withHolesRead(project: ProjectFile, op: GivenOp): EditOp {
  const holes = (list: readonly Given[] | undefined, what: string) => list?.map((at, i) => holeGiven(project, at, `${what}[${i}]`));
  switch (op.op) {
    case "add_part":
    case "update_part": {
      const placed = project.placedStandardComponents.find(part => part.ref.toUpperCase() === op.ref?.trim().toUpperCase());
      const [from, to] = endsRead(project, [op.from, op.to], [placed?.from, placed?.to], true);
      return {...op, ...given("at", op.at && holeGiven(project, op.at, "`at`")), ...given("from", from), ...given("to", to)} as EditOp;
    }
    case "add_wire":
    case "update_wire": {
      const wire = op.op === "update_wire" ? wireRead(project, op.wire, "wire") : undefined;
      const now = wire === undefined ? undefined : project.wires[findWire(project, wire)];
      const [from, to] = endsRead(project, [op.from, op.to], [now?.from, now?.to], false);
      const path = op.op === "add_wire" ? op.path?.map((end, i) => typeof end === "string" && isPin(end) ? end : holeGiven(project, end, `path[${i}]`)) : undefined;
      return {...op, ...given("wire", wire), ...given("from", from), ...given("to", to), ...given("via", holes(op.via, "via")), ...given("path", path)} as EditOp;
    }
    case "remove_wires": return {...op, wires: op.wires.map((wire, i) => wireRead(project, wire, `wires[${i}]`))} as EditOp;
    case "add_cuts":
    case "remove_cuts": return {...op, at: holes(op.at, "at")} as EditOp;
    case "set_pad": return {...op, at: holeGiven(project, op.at, "`at`")} as EditOp;
    case "set_build_order": return {
      ...op, steps: op.steps.map((step, s) => ({
        ...step, items: step.items.map((item, i) => {
          const where = `steps[${s}].items[${i}]`;
          if (typeof item === "string") return item;
          if ("wire" in item) return {wire: holes(item.wire, `${where}.wire`)};
          return "cut" in item ? {cut: holeGiven(project, item.cut, `${where}.cut`)} : item;
        }),
      })),
    } as EditOp;
    default: return op as EditOp;
  }
}
