import type {Part} from "../interfaces/placed-part.interface";
import {BuildState} from "../state/BuildState";
import {gridToPx, toGridPos} from "../project-file/grid";
import {Canvas} from "../state/Canvas";
import {SeeThroughState} from "../state/SeeThroughState";

// Which placed parts are see-through, and where one can still be picked up. The switches are in
// see-through.ts; this is apart from them because the board's hit tests ask it (placed-parts.ts),
// which drawing the board leads back to.

// How near a pin, or in from the body's edge, a see-through part is still found (drawing px). More
// than the step the 3D board looks for a part's body by (bodyPoint in board-3d-input.ts), so it
// always finds the edge.
const PIN_REACH = 12;
const EDGE_REACH = 14;
// On a board shown small the edge reaches further in, to stay this wide on screen (CSS px), up to
// EDGE_REACH_MAX (drawing px); there a hole near the edge is still the hole, this close to it.
const EDGE_ON_SCREEN = 10;
const EDGE_REACH_MAX = 36;
const HOLE_REACH = 10;

// Whether a part can be made see-through: not a surface-mount one, already under the board, nor a
// pin block, whose body is its pins.
export function canSeeThrough(part: Part): boolean {
  if (part.layer === "solder-side") return false;
  return part.kind !== "advanced-component" || !part.getDefinition()?.perPinIcon;
}

// Whether the board bar's switch takes a part in: chips, modules and other fixed-pin parts. Two-lead
// parts stay as they are, as they hide little.
export function coveredBySeeThroughAll(part: Part): boolean {
  return SeeThroughState.all && part.kind !== "standard-component";
}

// Build mode shows every part solid, as it goes in.
export function isSeeThrough(part: Part): boolean {
  if (BuildState.on || !canSeeThrough(part)) return false;
  return SeeThroughState.parts.has(part.instanceId) || coveredBySeeThroughAll(part);
}

// Whether a click at (x, y), within `part`, is on it: anywhere on a solid part, but only on the pins
// and along the edge of a see-through one. The rest of its body lets the click through to what's
// under it.
export function catchesClick(part: Part, x: number, y: number): boolean {
  if (!isSeeThrough(part)) return true;
  if (part.getPinPositions().some(pin => Math.hypot(pin.x - x, pin.y - y) <= PIN_REACH)) return true;
  const nearEdge = (reach: number) => [[reach, 0], [-reach, 0], [0, reach], [0, -reach]].some(([dx, dy]) => !part.containsPoint(x + dx, y + dy));
  if (nearEdge(EDGE_REACH)) return true;
  const reach = Math.min(EDGE_REACH_MAX, EDGE_ON_SCREEN * Canvas.drawingPerCssPx());
  if (reach <= EDGE_REACH || !nearEdge(reach)) return false;
  const [col, row] = toGridPos({x, y});
  return Math.hypot(x - gridToPx(col), y - gridToPx(row)) > HOLE_REACH;
}
