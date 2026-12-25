import type {IDot} from "../interfaces/dot.interface";
import type {ILine} from "../interfaces/line.interface";
import {BoardState} from "../state/BoardState";
import {LineState} from "../state/LineState";
import {PartState} from "../state/PartState";
import type {Part} from "../interfaces/placed-part.interface";
import {isInWorkspace, isOnBoard} from "../project-file/off-board";
import {breadboardHole, breadboardBoard, breadboardStripAt} from "../project-file/breadboard";
import {CHIP_REACH, landingPlace, onOwnStrips, PART_REACH} from "../project-file/breadboard-landing";
import {GridPos, gridToPx, toGridPos} from "../project-file/grid";
import {holeName} from "../project-file/hole-names";
import {findDotAt} from "./dot-lookup";

// A breadboard's hole takes one lead or one wire end: its contact holds one. So a wire put on a
// hole something's in already goes into the nearest empty hole of the same strip instead (which the
// board's contacts join to it), and none goes where there's no hole (its channel, its margins…).
// The wire tool and a dragged wire put their ends through here.

const at = (a: {x: number; y: number}, b: {x: number; y: number}) => a.x === b.x && a.y === b.y;

// Whether something's in the hole already: a part's pin, or a wire's end (but `ignore`'s).
export function holeTaken(dot: IDot, ignore?: ILine): boolean {
  return PartState.parts.some(part => part.getPinPositions().some(pin => at(pin, dot)))
    || LineState.lines.some(line => line !== ignore && (at(line.start, dot) || at(line.end, dot)));
}

// The places something's in: a part's pin or a wire's end, but those of `parts` and `lines`.
function takenPlaces(parts: Part[], lines: ILine[]): Set<string> {
  const taken = new Set<string>();
  for (const part of PartState.parts) {
    if (!parts.includes(part)) for (const pin of part.getPinPositions()) taken.add(String(toGridPos(pin)));
  }
  for (const line of LineState.lines) {
    if (lines.includes(line)) continue;
    taken.add(String(toGridPos(line.start)));
    taken.add(String(toGridPos(line.end)));
  }
  return taken;
}

// Build once for a drag step or a paste search. Exclude the items that are moving.
// A bend or part body can cross a gap, but every contact needs its own real hole.
export function contactCheck(parts: Part[] = [], lines: ILine[] = []) {
  const board = breadboardBoard(BoardState.breadboard, BoardState.offBoardSpace);
  const taken = takenPlaces(parts, lines);
  return (contacts: GridPos[]): boolean => {
    const used = new Set<string>();
    for (const at of contacts) {
      if (!isInWorkspace(board, at)) return false;
      if (!isOnBoard(board, at)) continue;
      const key = String(at);
      if (!breadboardHole(board, at) || taken.has(key) || used.has(key)) return false;
      used.add(key);
    }
    return true;
  };
}

// Which of these holes of a breadboard have something in them already, for a part whose pins would go
// there. `moving`: the part itself, if it's on the board already. None on a perfboard or a stripboard,
// where two things may share a hole.
export function holesInTheWay(contacts: GridPos[], moving: Part[] = []): GridPos[] {
  if (!BoardState.isBreadboard) return [];
  const taken = takenPlaces(moving, []);
  return contacts.filter(at => taken.has(String(at)));
}

// Why a part's pins can't all go in these holes, if they can't: "A:a14 is taken", so it's plain what to
// move.
export function takenRefusal(contacts: GridPos[], moving: Part[] = []): string | undefined {
  if (contactCheck(moving)(contacts)) return undefined;
  const board = breadboardBoard(BoardState.breadboard);
  const names = holesInTheWay(contacts, moving).map(at => holeName(board, at));
  if (!names.length) return "Each pin needs a hole of its own";
  return names.length > 2 ? `${names.length} of its holes are taken` : `${names.join(" and ")} ${names.length > 1 ? "are" : "is"} taken`;
}

// Where a part held with its anchor on `dot` goes in on a breadboard: the nearest place each of its pins
// has a free hole (breadboard-landing.ts), else where it would go but for what's in its way, or there:
// either way it's refused. `pins`: from the anchor.
// A chip or a dev board also moves off a place that joins its pins; any other part stays wherever its
// pins do have holes (a power module's go in the rails). `moving`: the part itself, if it's on the
// board already.
export function landingDot(dot: IDot, pins: GridPos[], kind: Part["kind"], moving: Part[] = []): IDot {
  if (!BoardState.isBreadboard || dot.offBoard) return dot;
  const free = contactCheck(moving);
  const at = toGridPos(dot);
  const contacts = pins.map(([col, row]): GridPos => [at[0] + col, at[1] + row]);
  const chip = kind === "ic";
  if (free(contacts) && (!chip || onOwnStrips(BoardState.breadboard, contacts))) return dot;
  const place = landingPlace(BoardState.breadboard, pins, at, free, chip ? CHIP_REACH : PART_REACH);
  return (place && findDotAt(gridToPx(place[0]), gridToPx(place[1]))) ?? dot;
}

// Where a wire's end goes when it's put at `dot`: there, but on a breadboard the nearest empty hole of
// its strip when something's in it already (undefined when the strip's full), and nowhere where
// there's no hole.
export function wireEndHole(dot: IDot, ignore?: ILine): IDot | undefined {
  if (!BoardState.isBreadboard || dot.offBoard) return dot;
  if (dot.noHole) return undefined;
  if (!holeTaken(dot, ignore)) return dot;
  const strip = breadboardStripAt(BoardState.breadboard, toGridPos(dot)) ?? [];
  const free = strip
    .map(([col, row]) => findDotAt(gridToPx(col), gridToPx(row)))
    .filter((hole): hole is IDot => !!hole && hole !== dot && !holeTaken(hole, ignore))
    .sort((a, b) => Math.hypot(a.x - dot.x, a.y - dot.y) - Math.hypot(b.x - dot.x, b.y - dot.y));
  return free[0];
}

// What the board says where a wire can't end.
export const NO_HOLE_HERE = "No hole here";
export const STRIP_FULL = "This strip's holes are all taken";

export function wireEndRefusal(dot: IDot): string | undefined {
  if (!BoardState.isBreadboard || dot.offBoard) return undefined;
  if (dot.noHole) return NO_HOLE_HERE;
  return wireEndHole(dot) ? undefined : STRIP_FULL;
}
