import {ComponentDefinition, getComponentDefinition, isLed, ledPaint} from "../../parts/component-definitions";
import {symbolReversed} from "../../parts/part-symbols";
import {gridToPx} from "../../project-file/grid";
import {SavedStandardComponent} from "../../project-file/project-file";
import {Painter, Point} from "../painter/painter";
import {GHOST_DASH, GHOST_OPACITY, LEAD_COLOR, LEAD_EDGE, LEAD_SHINE, PAD_RADIUS, SELECTION_COLOR} from "../palette";
import {boundingRect} from "./advanced-geometry";
import {LeadPart, leadPartFor} from "./lead-parts";
import {labelText, PartArtist, PartLook} from "./part-artist";
import {drawPinMark} from "./pin-mark";
import {black, lightFor} from "./shading";
import {drawSelectedEdge, drawShadow, Silhouette} from "./shadow";
import {standardPartSpan, StandardPartSpan} from "./standard-geometry";
import {symbolPaint, withGhost} from "./symbols/symbol-style";
import {drawTwoTerminal} from "./symbols/two-terminal";
import {drawSmdChip} from "./smd-chip";
import {SMD_PACKAGES, SmdPackageId} from "../../parts/smd-packages";

// Flexible-lead parts (resistors, capacitors, LEDs…): two leads from hole to hole and the part's
// body between them (lead-parts.ts), turned along the span. A surface-mount one has no leads: it's
// drawn at its real size between its pads (smd-chip.ts), and it lies on the copper side, which the
// board draws it on (draw-board.ts).

// Lead weight tracks the body so bigger parts don't end up with hairline leads: 4px at the
// 64px default body, up to 6px (a 96px body's), so a big can's leads stay leads.
const LEAD_WIDTH_RATIO = 4 / 64;
const LEAD_WIDTH_MAX = 6;
// A body stops a little short of its box (the resistor 4 hundredths of it at each end, the LED's
// flat cathode edge 6), so a lead stopping at the box would leave a green sliver before it. Leads run
// this far past the box edge instead; the body is drawn over them, so the overlap never shows.
const LEAD_BODY_OVERLAP_RATIO = 0.12;
const LABEL_GAP = 3;
// A selected part's marks: its body's edge (drawSelectedEdge) and a ring round each lead's pad.
const SELECTION_WIDTH = 2.5;
const LEAD_RING_RADIUS = PAD_RADIUS + 3;

// Half the body's thickness across the leads, in px: artworkHalfThickness is in hundredths of the
// body's box, bodyAcross px across.
const halfThickness = (def: ComponentDefinition, bodyAcross: number) => bodyAcross * (def.artworkHalfThickness ?? 50) / 100;

const ends = (part: SavedStandardComponent) => ({
  from: {x: gridToPx(part.from[0]), y: gridToPx(part.from[1])},
  to: {x: gridToPx(part.to[0]), y: gridToPx(part.to[1])},
});

// Its body as lead-parts.ts draws it, and where that is on the board; undefined for a surface-mount
// part, and for one this build has no drawing of.
function bodyOf(part: SavedStandardComponent, def: ComponentDefinition): {art: LeadPart; silhouette: Silhouette} | undefined {
  const art = def.smd ? undefined : leadPartFor(def, part.value);
  if (!art) return undefined;
  const {from, to} = ends(part);
  const {angle, bodySize} = standardPartSpan(from, to, def);
  const at = {x: (from.x + to.x) / 2, y: (from.y + to.y) / 2};
  return {art, silhouette: {outline: art.outline, at, angle, scale: bodySize / 100, height: art.height}};
}

// Whether print along a part turned by `angle` would read upside down: it reads left to right, or
// bottom to top on a part standing up and down.
function readsUpsideDown(angle: number): boolean {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return cos < -1e-6 || (Math.abs(cos) <= 1e-6 && sin > 0);
}

// The stretches of lead that show, from each hole to just inside the body, in the part's own frame.
function leadsOf({length, bodySize, bodyStart, bodyEnd}: StandardPartSpan): Point[][] {
  const overlap = bodySize * LEAD_BODY_OVERLAP_RATIO;
  return [
    ...(bodyStart > 0 ? [[{x: 0, y: 0}, {x: bodyStart + overlap, y: 0}]] : []),
    ...(bodyEnd < length ? [[{x: bodyEnd - overlap, y: 0}, {x: length, y: 0}]] : []),
  ];
}

const leadWidth = (bodySize: number) => Math.min(bodySize * LEAD_WIDTH_RATIO, LEAD_WIDTH_MAX);

// Tinned wire: its own colour between two dark edges, the light along its upper side.
function drawLeads(painter: Painter, span: StandardPartSpan, look: PartLook) {
  const leads = leadsOf(span), width = leadWidth(span.bodySize);
  const line = (points: Point[], paint: string, w: number, shift = 0) =>
    painter.line(points.map(({x, y}) => ({x, y: y + shift})), {paint, width: w, cap: "round", ...(look.ghost ? {dash: GHOST_DASH} : {})});
  if (look.ghost) {
    for (const lead of leads) line(lead, LEAD_COLOR, width);
    return;
  }
  for (const lead of leads) {
    line(lead, look.selected ? "#0b4a6b" : LEAD_EDGE, width + 1.8);
    line(lead, look.selected ? SELECTION_COLOR : LEAD_COLOR, width);
    line(lead, LEAD_SHINE, width * 0.3, lightFor(span.angle).y * width * 0.2);
  }
}

export const standardArtist: PartArtist<SavedStandardComponent> = {
  layer: "over-wires",

  // Its leads, and its artwork centred between them, turned as the part is. The artwork's square
  // is mostly empty across the leads, so that way it reaches only as far as it's drawn.
  extent(part) {
    const def = getComponentDefinition(part.definitionId);
    if (!def) return undefined;
    const {from, to} = ends(part);
    const {angle, bodySize, bodyAcross} = standardPartSpan(from, to, def);
    const along = bodySize / 2, across = halfThickness(def, bodyAcross);
    const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
    const reachX = along * cos + across * sin, reachY = along * sin + across * cos;
    const center = {x: (from.x + to.x) / 2, y: (from.y + to.y) / 2};
    return boundingRect([from, to, {x: center.x - reachX, y: center.y - reachY}, {x: center.x + reachX, y: center.y + reachY}]);
  },

  draw(painter, part, look) {
    const def = getComponentDefinition(part.definitionId);
    if (!def) return;
    const {from, to} = ends(part);
    const span = standardPartSpan(from, to, def), {length, angle} = span;
    if (length === 0) return;

    const body = bodyOf(part, def);
    painter.group(look.ghost ? {opacity: GHOST_OPACITY, isolate: true} : {}, () => {
      if (def.smd) {
        painter.group({translate: [from.x, from.y], rotate: angle, artwork: true}, () => {
          drawSmdChip(painter, part, def, SMD_PACKAGES[def.smd as SmdPackageId], length, {
            ghost: look.ghost, selected: look.selected, fromBelow: look.fromBelow, upsideDown: readsUpsideDown(angle), light: lightFor(angle),
          });
        });
        return;
      }
      painter.group({translate: [from.x, from.y], rotate: angle}, () => drawLeads(painter, span, look));
      if (!body) return;
      const {art, silhouette: {at, scale}} = body;
      if (look.selected) drawSelectedEdge(painter, body.silhouette);
      painter.group({translate: [at.x, at.y], rotate: angle, scale, artwork: true}, () => {
        art.draw(painter, part, {light: lightFor(angle), upsideDown: readsUpsideDown(angle)});
      });
    });
  },

  // Its leads' too, close under them.
  drawShadow(painter, part) {
    const def = getComponentDefinition(part.definitionId);
    const body = def && bodyOf(part, def);
    if (!body) return;
    const {from, to} = ends(part);
    const span = standardPartSpan(from, to, def);
    if (span.length === 0) return;
    for (const shift of [1.6, 3]) {
      painter.group({translate: [from.x + shift * 0.5, from.y + shift * 0.86], rotate: span.angle}, () => {
        for (const lead of leadsOf(span)) painter.line(lead, {paint: black(0.2), width: leadWidth(span.bodySize), cap: "round"});
      });
    }
    drawShadow(painter, body.silhouette);
  },

  // Its symbol between its leads' holes, the LED's in its colour.
  drawSymbol(painter, part, look) {
    const def = getComponentDefinition(part.definitionId);
    if (!def) return;
    const {from, to} = ends(part);
    const tint = def.led && part.color && part.color !== "rgb" ? ledPaint(part.color) ?? part.color : undefined;
    withGhost(painter, look, () => drawTwoTerminal(painter, def.symbol, from, to, symbolPaint(look), {
      reversed: !!def.symbol && symbolReversed(def.symbol, def.leadLabels?.[0]),
      label: def.fallbackLabel,
      ...(tint ? {tint} : {}),
    }));
  },

  // Leads whose holes the body covers (a capacitor or an LED on neighbouring holes) marked as a
  // fixed-pin part's pins are, so where it goes in, and the wires that end there, still show.
  drawPinMarks(painter, part) {
    const def = getComponentDefinition(part.definitionId);
    // A surface-mount part's pads are on the copper side, where it's drawn faded over the holes.
    if (!def || def.smd) return;
    const {from, to} = ends(part);
    const {length, bodyStart} = standardPartSpan(from, to, def);
    if (length === 0 || bodyStart >= PAD_RADIUS) return;
    for (const hole of [from, to]) drawPinMark(painter, hole.x, hole.y);
  },

  // A selected part's leads' holes ringed, over everything, so where it goes in shows even
  // under wires and labels.
  // Its artwork's box, reaching a lead's hole the way drawPinMarks counts it: a lead it marks is a
  // lead it covers.
  covers(part) {
    const def = getComponentDefinition(part.definitionId);
    // A surface-mount part lies on the copper side, under nothing on top.
    if (!def || def.smd) return () => false;
    const {from, to} = ends(part);
    const {length, angle, bodyAcross, bodyStart, bodyEnd} = standardPartSpan(from, to, def);
    if (length === 0) return () => false;
    const across = halfThickness(def, bodyAcross);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return ({x, y}) => {
      const along = (x - from.x) * cos + (y - from.y) * sin;
      const side = (y - from.y) * cos - (x - from.x) * sin;
      return along > bodyStart - PAD_RADIUS && along < bodyEnd + PAD_RADIUS && Math.abs(side) < across;
    };
  },

  drawOverlay(painter, part, look) {
    if (!look.selected) return;
    const {from, to} = ends(part);
    for (const hole of [from, to]) painter.circle(hole.x, hole.y, LEAD_RING_RADIUS, {stroke: {paint: SELECTION_COLOR, width: SELECTION_WIDTH}});
  },

  // Beside the body: to its right when the part runs mostly up and down (or its left, if that's
  // off the board), else above it (or below).
  label(part) {
    const def = getComponentDefinition(part.definitionId);
    // LEDs store their colour name as the value, which the body's tint already shows.
    const text = labelText(part.ref, isLed(part.definitionId) ? undefined : part.value);
    if (!text || !def) return undefined;
    const {from, to} = ends(part);
    const dx = to.x - from.x, dy = to.y - from.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length === 0) return undefined;

    // The visible artwork is a rectangle (full body length, artworkHalfThickness across) turned
    // to the part's angle. Clear its axis-aligned extent in the label's direction, so the text
    // hugs straight parts while diagonal ones don't get a corner poking into it.
    const {bodySize, bodyAcross} = standardPartSpan(from, to, def);
    const halfLength = bodySize / 2;
    const halfThick = halfThickness(def, bodyAcross);
    const cos = Math.abs(dx) / length, sin = Math.abs(dy) / length;
    const midX = (from.x + to.x) / 2, midY = (from.y + to.y) / 2;
    if (sin > cos) {
      const extentX = cos * halfLength + sin * halfThick;
      return {text, spots: [
        (_w, h) => ({x: midX + extentX + LABEL_GAP, y: midY - h / 2}),
        (w, h) => ({x: midX - extentX - LABEL_GAP - w, y: midY - h / 2}),
      ]};
    }
    const extentY = sin * halfLength + cos * halfThick;
    return {text, spots: [
      (w, h) => ({x: midX - w / 2, y: midY - extentY - LABEL_GAP - h}),
      (w) => ({x: midX - w / 2, y: midY + extentY + LABEL_GAP}),
    ]};
  },
};
