import {ComponentDefinition, getComponentDefinition, getIconFile, isLed, ledPaint} from "../../parts/component-definitions";
import {symbolReversed} from "../../parts/part-symbols";
import {gridToPx} from "../../project-file/grid";
import {SavedStandardComponent} from "../../project-file/project-file";
import {Painter} from "../painter/painter";
import {GHOST_DASH, GHOST_OPACITY, PAD_RADIUS, SELECTION_COLOR} from "../palette";
import {boundingRect} from "./advanced-geometry";
import {labelText, PartArtist} from "./part-artist";
import {drawPinMark} from "./pin-mark";
import {decorationsFor} from "./standard-decorations";
import {standardPartSpan} from "./standard-geometry";
import {symbolPaint, withGhost} from "./symbols/symbol-style";
import {drawTwoTerminal} from "./symbols/two-terminal";
import {drawSmdChip} from "./smd-chip";
import {SMD_PACKAGES} from "../../parts/smd-packages";

// Flexible-lead parts (resistors, capacitors, LEDs…): two leads from hole to hole and the part's
// icon as a square body between them, turned along the span. A surface-mount one has no leads: it's
// drawn at its real size between its pads (smd-chip.ts), and it lies on the copper side, which the
// board draws it on (draw-board.ts).

const LEAD_COLOR = "#cbd5e1";
// Lead weight tracks the body so bigger parts don't end up with hairline leads: 4px at the
// 64px default body, matching the 4-viewBox-unit outline the icons are drawn with, up to 6px (a
// 96px body's), so a big can's leads stay leads.
const LEAD_WIDTH_RATIO = 4 / 64;
const LEAD_WIDTH_MAX = 6;
// The icons leave a transparent margin inside their 100x100 viewBox (the resistor body starts
// at x=7, the LED's flat cathode edge at x=8), so a lead stopping at the body box would leave
// a green sliver before the artwork begins. Leads run this far past the box edge instead; the
// body is drawn over them afterwards, so the overlap never shows.
const LEAD_BODY_OVERLAP_RATIO = 0.12;
const LABEL_GAP = 3;
// A selected part's marks: a frame this far clear of its artwork, and a ring round each lead's
// pad. Outlines only, so on a crowded board what's round the part stays readable.
const FRAME_GAP = 4;
const SELECTION_WIDTH = 2.5;
const LEAD_RING_RADIUS = PAD_RADIUS + 3;

// Half the visible artwork's thickness across the leads, in px: artworkHalfThickness is in the
// icon's 100-unit box, drawn bodyAcross px across.
const halfThickness = (def: ComponentDefinition, bodyAcross: number) => bodyAcross * (def.artworkHalfThickness ?? 50) / 100;

const ends = (part: SavedStandardComponent) => ({
  from: {x: gridToPx(part.from[0]), y: gridToPx(part.from[1])},
  to: {x: gridToPx(part.to[0]), y: gridToPx(part.to[1])},
});

// Until the icon is available (and if it never is): a box with the part's short name.
function drawStandIn(painter: Painter, bodyStart: number, bodySize: number, bodyAcross: number, label: string, selected?: boolean, ghost?: boolean) {
  painter.rect(bodyStart, -bodyAcross / 2, bodySize, bodyAcross, {
    fill: selected ? "rgba(30,58,138,0.9)" : "rgba(17,24,39,0.85)",
    stroke: {paint: selected ? SELECTION_COLOR : "#475569", width: selected ? 3 : 2, ...(ghost ? {dash: GHOST_DASH} : {})},
  });
  painter.text(label, bodyStart + bodySize / 2, 1, {
    font: {family: "sans", size: 11, weight: 700}, color: "#ffffff", align: "center", baseline: "middle",
  });
}

// A selected part's frame round its artwork, rounded to hug it, in the part's turned frame and
// behind it. The leads turning blue alone was too thin to see; drawOverlay rings the leads' holes.
function drawSelectionFrame(painter: Painter, def: ComponentDefinition, bodyAcross: number, bodyStart: number, bodyEnd: number) {
  const across = halfThickness(def, bodyAcross) + FRAME_GAP;
  const start = bodyStart - FRAME_GAP;
  painter.rect(start, -across, bodyEnd + FRAME_GAP - start, 2 * across, {
    stroke: {paint: SELECTION_COLOR, width: SELECTION_WIDTH},
  }, across);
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
    const {length, angle, bodySize, bodyAcross, bodyStart, bodyEnd} = standardPartSpan(from, to, def);
    if (length === 0) return;

    painter.group({translate: [from.x, from.y], rotate: angle, ...(look.ghost ? {opacity: GHOST_OPACITY} : {})}, () => {
      if (look.selected) drawSelectionFrame(painter, def, bodyAcross, bodyStart, bodyEnd);
      if (def.smd) {
        // Its printing reads left to right, or bottom to top on a part standing up and down.
        const cos = Math.cos(angle), sin = Math.sin(angle);
        const upsideDown = cos < -1e-6 || (Math.abs(cos) <= 1e-6 && sin > 0);
        drawSmdChip(painter, part, def, SMD_PACKAGES[def.smd], length, {ghost: look.ghost, fromBelow: look.fromBelow, upsideDown});
        return;
      }
      const lead = {
        paint: look.selected ? SELECTION_COLOR : LEAD_COLOR, width: Math.min(bodySize * LEAD_WIDTH_RATIO, LEAD_WIDTH_MAX), cap: "round" as const,
        ...(look.ghost ? {dash: GHOST_DASH} : {}),
      };
      const overlap = bodySize * LEAD_BODY_OVERLAP_RATIO;
      if (bodyStart > 0) painter.line([{x: 0, y: 0}, {x: bodyStart + overlap, y: 0}], lead);
      if (bodyEnd < length) painter.line([{x: bodyEnd - overlap, y: 0}, {x: length, y: 0}], lead);

      if (painter.image(getIconFile(def), bodyStart, -bodyAcross / 2, bodySize, bodyAcross)) {
        for (const decorate of decorationsFor(def)) decorate(painter, part, bodyStart, bodySize, bodyAcross);
      } else {
        drawStandIn(painter, bodyStart, bodySize, bodyAcross, def.fallbackLabel, look.selected, look.ghost);
      }
    });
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
