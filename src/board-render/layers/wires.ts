import {GridPos, gridToPx, GRID_PITCH_PX, HOLE_PITCH_MM} from "../../project-file/grid";
import {SavedWire} from "../../project-file/project-file";
import {WireHop} from "../../project-file/wire-crossings";
import {WireEndFittings, WireFitting} from "../../project-file/wire-fittings";
import {holesAlong, isBottomWire, isSolderPath, solderPathHoles, wireLegs, wirePoints} from "../../project-file/wire-path";
import {BoardView, isHovered, isSameItem, isSelected, soleSelected} from "../board-view";
import {Painter, Point} from "../painter/painter";
import {
  DEFAULT_WIRE_COLOR, DEFAULT_WIRE_WIDTH, HOLE_RADIUS, OVER_EDGE_COLOR, PAD_RADIUS, SELECTION_COLOR, SOLDER_COLOR, SOLDER_EDGE, SOLDER_JOINT_RADIUS,
  SOLDER_PATH_WIDTH,
} from "../palette";

// Wires, and how crossings show (see src/project-file/wire-crossings.ts). A wire runs straight from
// hole to hole through its corners, each bend rounded off as a real bent wire's is. Where a wire
// goes over something it doesn't join (another wire, or a hole holding a pin, a lead or a wire's
// end): a dark edge either side of it there, cutting whatever is underneath, so it reads as
// passing over. Where three or more things do join: a solder dot, like a schematic's junction dot.
// Solder paths (on the copper side, joining every hole they cover) are drawn on their own, under
// the jumpers: a trail of solder with a bead on each of its holes, its corners left square.

const HOVER_COLOR = "#94a3b8";
// A white or nearly white wire's thin outline, without which it's lost on white paper, a white page
// or a breadboard, and how light a colour is to need one (0 to 255).
const PALE_WIRE_EDGE = "#7b8794";
const PALE_WIRE_EDGE_WIDTH = 1.5;
const PALE = 215;
// A junction's blob of solder over the wire ends: the hole's own solder (layers/holes.ts), only
// bigger, covering it whole so there's one outline, not two a pixel apart.
const JUNCTION_RADIUS = HOLE_RADIUS + 2;
const BEND_HANDLE_FILL = "#ffffff";
// A solder path's bead on each of its holes, covering the pad.
const SOLDER_BEAD_RADIUS = PAD_RADIUS - 0.5;
const SOLDER_SHINE = "#ffffff";
// How strongly a wire shows through a part standing over it: enough to follow it by, and on the
// realistic board, whose parts have pictures of their own to show, less; least a solder path, which is
// wide and pale.
const THROUGH_PART_OPACITY = 0.45;
const THROUGH_PICTURE_OPACITY = {jumper: 0.35, solder: 0.2};
// How tightly a wire bends at a corner (its centreline's radius, drawing px), and in how many
// straight steps the bend is drawn.
const BEND_RADIUS = 14;
const BEND_STEPS = 6;
// In the solder side view, the clear space between a joint's solder and a wire only passing over it.
const JOINT_GAP = 4;

const widthOf = (wire: SavedWire) => wire.width || DEFAULT_WIRE_WIDTH;
// How wide it's drawn: a solder path has no width of its own.
export const drawnWidthOf = (wire: SavedWire) => isSolderPath(wire) ? SOLDER_PATH_WIDTH : widthOf(wire);

// A wire's centreline in drawing px, from `from` to `to`: a jumper's corners rounded off, a solder
// path's left as they are.
export function wireLine(wire: SavedWire): Point[] {
  const points = wirePoints(wire).map(([col, row]) => ({x: gridToPx(col), y: gridToPx(row)}));
  return isSolderPath(wire) ? points : roundedWireLine(points);
}

// A line through `points` (drawing px) with each corner replaced by a curve from a little before
// it to a little after it, never using more than half of either leg so neighbouring bends don't
// overlap. A corner that doesn't turn is kept.
export function roundedWireLine(points: Point[]): Point[] {
  if (points.length < 3) return points;
  const line: Point[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [a, p, b] = [points[i - 1], points[i], points[i + 1]];
    const toA = Math.hypot(a.x - p.x, a.y - p.y), toB = Math.hypot(b.x - p.x, b.y - p.y);
    const turn = (a.x - p.x) * (b.y - p.y) - (a.y - p.y) * (b.x - p.x);
    if (!toA || !toB || turn === 0) {
      line.push(p);
      continue;
    }
    const r = Math.min(BEND_RADIUS, toA / 2, toB / 2);
    const p1 = {x: p.x + (a.x - p.x) / toA * r, y: p.y + (a.y - p.y) / toA * r};
    const p2 = {x: p.x + (b.x - p.x) / toB * r, y: p.y + (b.y - p.y) / toB * r};
    for (let k = 0; k <= BEND_STEPS; k++) {
      const t = k / BEND_STEPS;
      const [w1, w2, w3] = [(1 - t) * (1 - t), 2 * (1 - t) * t, t * t];
      line.push({x: w1 * p1.x + w2 * p.x + w3 * p2.x, y: w1 * p1.y + w2 * p.y + w3 * p2.y});
    }
  }
  line.push(points[points.length - 1]);
  return line;
}

// Whether a colour written "#fff" or "#ffffff", as the wire colours are, is that light.
function isPale(paint: string): boolean {
  const hex = /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(paint) ? paint.slice(1) : undefined;
  if (!hex) return paint.toLowerCase() === "white";
  const [r, g, b] = [0, 1, 2].map(i => parseInt(hex.length === 3 ? hex[i] + hex[i] : hex.slice(i * 2, i * 2 + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b >= PALE;
}

// A jumper's own line, with a pale one's outline.
function drawInsulation(painter: Painter, line: Point[], paint: string, width: number) {
  if (isPale(paint)) painter.line(line, {paint: PALE_WIRE_EDGE, width: width + PALE_WIRE_EDGE_WIDTH * 2, cap: "round", join: "round"});
  painter.line(line, {paint, width, cap: "round", join: "round"});
}

// Which jumpers a drawWires() call draws: all, those on the top face, those on the solder side, or
// the solder side's that aren't selected or hovered (the faded ones in the top view).
export type WireFace = "all" | "top" | "bottom";

// The jumpers, in list order, so a later wire is drawn over an earlier one, as wire-crossings.ts
// assumes. Solder paths are drawSolderPaths'.
export function drawWires(painter: Painter, wires: SavedWire[], hops: WireHop[], view: BoardView, face: WireFace = "all", only?: (index: number) => boolean) {
  const hopsByWire = new Map<number, WireHop[]>();
  for (const hop of hops) hopsByWire.set(hop.wire, [...(hopsByWire.get(hop.wire) ?? []), hop]);

  wires.forEach((wire, index) => {
    if (isSolderPath(wire)) return;
    if (face !== "all" && isBottomWire(wire) !== (face === "bottom")) return;
    if (only && !only(index)) return;
    const line = wireLine(wire);
    const ends = [line[0], line[line.length - 1]];
    const width = widthOf(wire);
    const item = {kind: "wire", index} as const;
    // Selected with other things, it can't be bent there: the glow, but no handles.
    const handles = isSameItem(soleSelected(view), item);
    // A glow along it, and a handle on each end.
    drawGlow(painter, line, width, view, index);
    if (handles) for (const end of ends) painter.circle(end.x, end.y, width + 3, {fill: SELECTION_COLOR});
    drawOverEdges(painter, line, wire, wires, hopsByWire.get(index) ?? []);
    drawInsulation(painter, line, wire.color || DEFAULT_WIRE_COLOR, width);
    if (handles) drawBendHandles(painter, wire);
  });
}

// The glow under a selected or hovered wire, `width` px wide itself.
function drawGlow(painter: Painter, line: Point[], width: number, view: BoardView, index: number) {
  const item = {kind: "wire", index} as const;
  if (isSelected(view, item)) painter.line(line, {paint: SELECTION_COLOR, width: width + 6, cap: "round", join: "round"});
  else if (isHovered(view, item)) painter.line(line, {paint: HOVER_COLOR, width: width + 3, cap: "round", join: "round"});
}

const holeKey = ([col, row]: GridPos) => `${col},${row}`;

// The jumpers on one face as the solder side view shows them, where every joint is a blob of solder
// (`joints`) that would hide a dark edge: each wire is broken by a gap round every joint it only
// passes over (a pin, a lead or another wire's end it doesn't join, or a solder path's hole), so it
// stops short of that solder, while a wire ending in a joint runs into it. Where it crosses another
// wire it gets its dark edges, as in the top view. A selected or hovered one glows (`view`); its
// handles go over the joints (drawWireHandles). `only`: some of them, by index.
export function drawWiresFromBelow(
  painter: Painter, wires: SavedWire[], hops: WireHop[], joints: GridPos[], face: "top" | "bottom", view: BoardView = {}, only?: (index: number) => boolean,
) {
  const isJoint = new Set(joints.map(holeKey));
  wires.forEach((wire, index) => {
    if (isSolderPath(wire) || isBottomWire(wire) !== (face === "bottom") || (only && !only(index))) return;
    const line = wireLine(wire);
    const width = widthOf(wire);
    drawOverEdges(painter, line, wire, wires, hops.filter(hop => hop.wire === index && hop.over === "wire"));
    const gaps = holesPassedOver(wire)
      .filter(at => isJoint.has(holeKey(at)))
      .map(([col, row]) => nearestAlong(line, {x: gridToPx(col), y: gridToPx(row)}));
    // Round caps reach half the wire's width past each piece's end.
    const half = SOLDER_JOINT_RADIUS + JOINT_GAP + width / 2;
    for (const piece of piecesBetweenGaps(line, gaps, half)) {
      drawGlow(painter, piece, width, view, index);
      drawInsulation(painter, piece, wire.color || DEFAULT_WIRE_COLOR, width);
    }
  });
}

// The holes a jumper passes over without ending in them: its corners and the holes along its legs.
function holesPassedOver(wire: SavedWire): GridPos[] {
  const corners = wirePoints(wire).slice(1, -1);
  const along = wireLegs(wire).flatMap(leg => holesAlong(leg).map(hole => hole.at));
  return [...corners, ...along];
}

// `line` with a gap `half` px either side of each point `gaps` (px along it), as the pieces left.
function piecesBetweenGaps(line: Point[], gaps: number[], half: number): Point[][] {
  const pieces: Point[][] = [];
  let from = 0;
  for (const at of [...gaps].sort((a, b) => a - b)) {
    if (at - half > from) pieces.push(sliceLine(line, from, at - half));
    from = Math.max(from, at + half);
  }
  pieces.push(sliceLine(line, from, Infinity));
  return pieces.filter(piece => piece.length > 1);
}

// Every solder path, with the selected or hovered one marked as a jumper is. Given `netColors` (each
// wire's net's colour, the circuit view's), each is a trail in its net's colour instead of solder.
export function drawSolderPaths(painter: Painter, wires: SavedWire[], view: BoardView, only?: (index: number) => boolean, netColors?: string[]) {
  wires.forEach((wire, index) => {
    if (!isSolderPath(wire)) return;
    if (only && !only(index)) return;
    const line = wireLine(wire);
    const item = {kind: "wire", index} as const;
    drawSolderPathGlow(painter, wire, view, index);
    if (netColors) drawNetTrail(painter, line, netColors[index]);
    else drawSolderPath(painter, wire);
    if (isSameItem(soleSelected(view), item)) drawWireHandles(painter, wire);
  });
}

// The glow under a selected or hovered solder path.
export function drawSolderPathGlow(painter: Painter, wire: SavedWire, view: BoardView, index: number) {
  const item = {kind: "wire", index} as const;
  const selected = isSelected(view, item);
  if (!selected && !isHovered(view, item)) return;
  painter.line(wireLine(wire), {paint: selected ? SELECTION_COLOR : HOVER_COLOR, width: SOLDER_PATH_WIDTH + (selected ? 8 : 6), cap: "round", join: "round"});
}

// The one selected wire's handles, over the solder at its ends: a solder path's, and any wire's from
// the solder side. The size of a default jumper's, like its bend handles (drawBendHandles): a solder
// path has no width of its own, and handles as wide as the trail would hide its beads.
export function drawWireHandles(painter: Painter, wire: SavedWire) {
  const line = wireLine(wire);
  for (const end of [line[0], line[line.length - 1]]) {
    painter.circle(end.x, end.y, widthOf(wire) + 3, {fill: SELECTION_COLOR, stroke: {paint: BEND_HANDLE_FILL, width: 1.5}});
  }
  drawBendHandles(painter, wire);
}

// One solder path: an outlined trail along its route, a bead of solder on each hole it covers,
// and the trail again over the beads' outlines so it reads as one piece of solder.
export function drawSolderPath(painter: Painter, wire: SavedWire) {
  const line = wireLine(wire);
  const beads = solderPathHoles(wire).map(([col, row]) => ({x: gridToPx(col), y: gridToPx(row)}));
  painter.line(line, {paint: SOLDER_EDGE, width: SOLDER_PATH_WIDTH + 3, cap: "round", join: "round"});
  for (const bead of beads) painter.circle(bead.x, bead.y, SOLDER_BEAD_RADIUS, {fill: SOLDER_COLOR, stroke: {paint: SOLDER_EDGE, width: 1.5}});
  painter.line(line, {paint: SOLDER_COLOR, width: SOLDER_PATH_WIDTH, cap: "round", join: "round"});
  for (const bead of beads) painter.circle(bead.x - 2.5, bead.y - 2.5, 2.2, {fill: SOLDER_SHINE});
}

// A solder path in the circuit view: a broad trail in its net's colour, see-through as the strips
// are there, so it reads as solder on the copper side rather than as a wire.
const NET_TRAIL_OPACITY = 0.55;

function drawNetTrail(painter: Painter, line: Point[], color: string) {
  painter.line(line, {paint: OVER_EDGE_COLOR, width: SOLDER_PATH_WIDTH + 3, cap: "round", join: "round"});
  painter.group({opacity: NET_TRAIL_OPACITY}, () => painter.line(line, {paint: color, width: SOLDER_PATH_WIDTH, cap: "round", join: "round"}));
}

// On the selected wire, over it: a handle on each bend, to drag it, and a dot in the middle of
// each leg, where a new bend can be pulled out (the editor's wire-reshape.ts).
function drawBendHandles(painter: Painter, wire: SavedWire) {
  const points = wirePoints(wire).map(([col, row]) => ({x: gridToPx(col), y: gridToPx(row)}));
  const width = widthOf(wire);
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    painter.circle((a.x + b.x) / 2, (a.y + b.y) / 2, 3.5, {fill: SELECTION_COLOR, stroke: {paint: BEND_HANDLE_FILL, width: 1.5}});
  }
  for (const p of points.slice(1, -1)) {
    painter.circle(p.x, p.y, width + 3, {fill: BEND_HANDLE_FILL, stroke: {paint: SELECTION_COLOR, width: 2.5}});
  }
}

// Drawn just under the wire itself, so the wire runs between its two edges: the stretch of the
// wire either side of each hop, which follows a bend when the hop is on one.
function drawOverEdges(painter: Painter, line: Point[], wire: SavedWire, wires: SavedWire[], hops: WireHop[]) {
  for (const hop of hops) {
    // Long enough to cut across what's underneath: the other wire, or the hole's pad.
    const under = hop.under !== undefined ? wires[hop.under] : undefined;
    const half = under ? widthOf(under) / 2 + 5 : PAD_RADIUS + 2;
    const at = nearestAlong(line, {x: gridToPx(hop.at[0]), y: gridToPx(hop.at[1])});
    const stretch = sliceLine(line, at - half, at + half);
    if (stretch.length > 1) painter.line(stretch, {paint: OVER_EDGE_COLOR, width: widthOf(wire) + 6, join: "round"});
  }
}

// How far along `line` (px from its start) the point of it nearest to `p` is.
function nearestAlong(line: Point[], p: Point): number {
  let best = 0, bestDistance = Infinity, start = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const t = length ? Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (length * length))) : 0;
    const distance = Math.hypot(a.x + t * (b.x - a.x) - p.x, a.y + t * (b.y - a.y) - p.y);
    if (distance < bestDistance) [best, bestDistance] = [start + t * length, distance];
    start += length;
  }
  return best;
}

// The part of `line` from `from` to `to` px along it (clamped to the line).
function sliceLine(line: Point[], from: number, to: number): Point[] {
  const out: Point[] = [];
  let start = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const end = start + length;
    if (end >= from && start <= to && length) {
      const point = (s: number) => ({x: a.x + (b.x - a.x) * (s - start) / length, y: a.y + (b.y - a.y) * (s - start) / length});
      if (!out.length) out.push(point(Math.max(from, start)));
      out.push(point(Math.min(to, end)));
    }
    start = end;
  }
  return out;
}

// Every wire's line again, faded: drawn over the parts that stand above the wires, so a wire
// running under a part's body still shows through it. Elsewhere it lands on the wire itself and
// changes nothing. Solder paths first, as they're drawn under the jumpers. A selected or hovered
// wire is drawn whole, its glow and handles too, and faded as one piece, so its highlight carries
// on under the part instead of stopping at its edge. Then the junctions under parts (`junctions`),
// over the wires as everywhere. Given `netColors` (the circuit view's), solder paths are in those.
// `only`: the wires lying on the board (not the leads over it, drawLeads()).
export function drawWiresThroughParts(
  painter: Painter, wires: SavedWire[], hops: WireHop[], view: BoardView, junctions: GridPos[], netColors?: string[], only?: (index: number) => boolean,
) {
  const isPicked = (index: number) => isSelected(view, {kind: "wire", index}) || isHovered(view, {kind: "wire", index});
  const shown = (index: number) => !only || only(index);
  const through = netColors ? {jumper: THROUGH_PART_OPACITY, solder: THROUGH_PART_OPACITY} : THROUGH_PICTURE_OPACITY;
  painter.group({opacity: through.solder}, () => {
    wires.forEach((wire, index) => {
      if (!isSolderPath(wire) || isPicked(index)) return;
      const paint = netColors?.[index] ?? SOLDER_COLOR;
      painter.line(wireLine(wire), {paint, width: SOLDER_PATH_WIDTH, cap: "round", join: "round"});
    });
  });
  painter.group({opacity: through.jumper}, () => {
    wires.forEach((wire, index) => {
      if (isSolderPath(wire) || isBottomWire(wire) || isPicked(index) || !shown(index)) return;
      painter.line(wireLine(wire), {paint: wire.color || DEFAULT_WIRE_COLOR, width: widthOf(wire), cap: "round", join: "round"});
    });
  });
  const pickedHere = (index: number) => isPicked(index) && shown(index);
  if (wires.some((_, index) => pickedHere(index))) {
    painter.group({opacity: THROUGH_PART_OPACITY, isolate: true}, () => {
      drawSolderPaths(painter, wires, view, pickedHere, netColors);
      drawWires(painter, wires, hops, view, "all", pickedHere);
    });
  }
  if (junctions.length) painter.group({opacity: through.jumper}, () => drawJunctions(painter, junctions));
}

export function drawJunctions(painter: Painter, junctions: GridPos[]) {
  for (const [col, row] of junctions) {
    const x = gridToPx(col), y = gridToPx(row);
    painter.circle(x, y, JUNCTION_RADIUS, {fill: SOLDER_COLOR, stroke: {paint: SOLDER_EDGE, width: 1}});
    painter.circle(x - 2.2, y - 2.2, 2.2, {fill: SOLDER_SHINE});
  }
}

// --- Leads ---

// Wires running off the board, to parts on the case (wire-fittings.ts): they hang in the air over
// the board, so they're drawn over its parts, and go over nothing. An end fastened to a connector is
// drawn there: into a screw terminal's opening on its front edge, the last stretch straight out from
// it and the bare end in the opening; out of the top of a plug on a header's pin, a dark dupont
// housing (or a JST's pale one) covering the pin.

// A plug's housing seen from above, about the pitch across, as they stand side by side on a header.
const PLUG_SIZE = 42;
const PLUG_TOP = 18;
const PLUG = {fill: "#17191f", top: "#2c313b", edge: "#5b6472"};
const JST_PLUG = {fill: "#e9dfc3", top: "#d4c8a4", edge: "#9c8f6d"};
const BARE_COPPER = "#d0d4d8";
// How far a lead into a screw terminal runs straight out from the opening, and how far its bare end
// goes in (drawing px).
const SCREW_APPROACH = 32;
const SCREW_BARE_END = 18;

const px = ([col, row]: readonly number[]): Point => ({x: gridToPx(col), y: gridToPx(row)});

// Where a lead's end is fastened: a screw terminal's opening, or the pin a plug is on.
export function fittingPoint(fitting: WireFitting): Point {
  if (!fitting.facing || fitting.reach === undefined) return px(fitting.at);
  return px([fitting.at[0] + fitting.facing[0] * fitting.reach, fitting.at[1] + fitting.facing[1] * fitting.reach]);
}

// A lead's centreline: through its holes as any wire's, but into a screw terminal's opening from
// straight out in front of it rather than to the pin's hole (from the place before, when that's
// straight out in front of the opening already).
export function leadLine(wire: SavedWire, fittings: WireEndFittings = {}): Point[] {
  const points = wirePoints(wire).map(px);
  const into = (fitting: WireFitting, before: Point | undefined): Point[] => {
    const opening = fittingPoint(fitting);
    const [fx, fy] = fitting.facing ?? [0, 1];
    if (before) {
      const dx = before.x - opening.x, dy = before.y - opening.y;
      if (dx * fx + dy * fy > 1 && Math.abs(dx * fy - dy * fx) < 1) return [opening];
    }
    return [{x: opening.x + fx * SCREW_APPROACH, y: opening.y + fy * SCREW_APPROACH}, opening];
  };
  if (fittings.to?.facing) points.splice(points.length - 1, 1, ...into(fittings.to, points[points.length - 2]));
  if (fittings.from?.facing) points.splice(0, 1, ...into(fittings.from, points[1]).reverse());
  return roundedWireLine(points.filter((p, i) => i === 0 || p.x !== points[i - 1].x || p.y !== points[i - 1].y));
}

function drawPlug(painter: Painter, fitting: WireFitting) {
  if (fitting.sidePlugLength && fitting.facing) {
    const end = fittingPoint(fitting);
    const length = fitting.sidePlugLength * GRID_PITCH_PX / HOLE_PITCH_MM;
    const [dx, dy] = fitting.facing;
    const start = {x: end.x - dx * length, y: end.y - dy * length};
    painter.line([start, end], {paint: PLUG.edge, width: PLUG_SIZE, cap: "butt"});
    painter.line([start, end], {paint: PLUG.fill, width: PLUG_SIZE - 4, cap: "butt"});
    return;
  }
  const {x, y} = px(fitting.at);
  const look = fitting.kind === "jst" ? JST_PLUG : PLUG;
  painter.rect(x - PLUG_SIZE / 2, y - PLUG_SIZE / 2, PLUG_SIZE, PLUG_SIZE, {fill: look.fill, stroke: {paint: look.edge, width: 1.5}}, 4);
  painter.rect(x - PLUG_TOP / 2, y - PLUG_TOP / 2, PLUG_TOP, PLUG_TOP, {fill: look.top}, 2);
}

// The leads (`isLead`, by index), with what they're fastened to (`fittings`, by index). In list
// order; given `colors` (the circuit view's net colours), in those.
export function drawLeads(
  painter: Painter, wires: SavedWire[], fittings: WireEndFittings[], isLead: (index: number) => boolean, view: BoardView, colors?: string[],
) {
  // The plugs first, each once, so the wires come out of their tops.
  const plugs = new Map<string, WireFitting>();
  wires.forEach((_, index) => {
    if (!isLead(index)) return;
    for (const fitting of [fittings[index]?.from, fittings[index]?.to]) {
      if (fitting && fitting.kind !== "screw") plugs.set(holeKey(fitting.at), fitting);
    }
  });
  for (const plug of plugs.values()) {
    if (plug.bottom) painter.group({opacity: 0.35}, () => drawPlug(painter, plug));
    else drawPlug(painter, plug);
  }

  wires.forEach((wire, index) => {
    if (!isLead(index) || isSolderPath(wire)) return;
    const ends = fittings[index] ?? {};
    const line = leadLine(wire, ends);
    const width = widthOf(wire);
    const item = {kind: "wire", index} as const;
    const handles = isSameItem(soleSelected(view), item);
    if (isSelected(view, item)) {
      painter.line(line, {paint: SELECTION_COLOR, width: width + 6, cap: "round", join: "round"});
      if (handles) for (const end of [line[0], line[line.length - 1]]) painter.circle(end.x, end.y, width + 3, {fill: SELECTION_COLOR});
    } else if (isHovered(view, item)) {
      painter.line(line, {paint: HOVER_COLOR, width: width + 3, cap: "round", join: "round"});
    }
    // The bare end in a screw terminal's opening.
    for (const fitting of [ends.from, ends.to]) {
      if (fitting?.kind !== "screw") continue;
      const opening = fittingPoint(fitting);
      const [fx, fy] = fitting.facing ?? [0, 1];
      painter.line([opening, {x: opening.x - fx * SCREW_BARE_END, y: opening.y - fy * SCREW_BARE_END}], {
        paint: BARE_COPPER, width: Math.max(2, width * 0.6), cap: "round",
      });
    }
    drawInsulation(painter, line, colors?.[index] ?? (wire.color || DEFAULT_WIRE_COLOR), width);
    if (handles) drawBendHandles(painter, wire);
  });
}
