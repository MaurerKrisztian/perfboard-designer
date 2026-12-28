import {getIconFile} from "../../parts/component-definitions";
import {PIN_TILE_HALF} from "../../parts/advanced-component-definitions";
import {catalogDefinitionFor} from "../../parts/custom-parts";
import {isInlineThree, symbolReversed} from "../../parts/part-symbols";
import {rotateOffset} from "../../parts/rotate-offset";
import {UPRIGHT_FACE_MM, UPRIGHT_PIN_TIP_MM} from "../../parts/part-geometry";
import {GRID_PITCH_PX, HOLE_PITCH_MM} from "../../project-file/grid";
import {SavedAdvancedComponent} from "../../project-file/project-file";
import {Painter, PathData, Point} from "../painter/painter";
import {drawLabelPlate, PLATE_PADDING} from "../label-plate";
import {GHOST_DASH, GHOST_OPACITY, LABEL_HALO, PX_PER_MM, SELECTION_COLOR} from "../palette";
import {AdvancedGeometry, advancedPartGeometry, boundingRect, Rect} from "./advanced-geometry";
import {drawCustomBoard} from "./custom-board";
import {drawGlassName} from "./glass-name";
import {PART_ART} from "./part-art";
import {labelText, PartArtist, PartLook} from "./part-artist";
import {drawNamedPinMark, drawPinMark, PIN1_COLOR, PIN_COLOR} from "./pin-mark";
import {acrossLight, black, lightFor, white} from "./shading";
import {drawSelectedEdge, drawShadow, Silhouette} from "./shadow";
import {drawInlineThree} from "./symbols/inline-three";
import {drawBox, drawBoxName, drawFootprint} from "./symbols/part-box";
import {symbolPaint, withGhost} from "./symbols/symbol-style";
import {drawFourPinButton, drawTwoTerminal} from "./symbols/two-terminal";

// Fixed-pin parts (pots, transistors, switches, header pins…): the part's picture filling its body
// (assets/icons/components/, drawn by tools/part-art), with its pins' marks and names on it. A module of
// the user's own is a board in its colour (custom-board.ts), and one standing on its edge is drawn as
// it's seen from above.

// Its body, until its picture has loaded (and if it never does).
const BODY_COLOR = "#2a3038";
const BODY_EDGE = "#0c0f13";
// How far what has no picture stands off the board, in mm: the user's own modules on their header pins,
// and a module standing on its edge.
const BOARD_HEIGHT = 9, UPRIGHT_HEIGHT = 14;
const PIN_LABEL_FONT = {family: "mono", size: 11, weight: 700} as const;
const ON_PIN_FONT = {...PIN_LABEL_FONT, size: 9.5};
const PIN_LABEL_COLOR = "#f8fafc";
// How much room a pin's name takes, halo included, in its monospace font.
const PIN_LABEL_CHAR_HALF_WIDTH = 3.6;
const PIN_LABEL_HALF_HEIGHT = 8;
// Local, pre-rotation offset (grid units) from a pin to where its number label is drawn.
// Definitions whose body would sit on top of that spot override it with pinLabelOffset.
const PIN_LABEL_OFFSET = {dx: 0, dy: -0.35};
// Stand-in colors for a perPinIcon tile, used until its SVG has loaded (and if it never does).
// Deliberately close to the artwork so a missing icon degrades rather than breaks the drawing.
const TILE_BODY_COLOR = "#1f1f26";
const TILE_PAD_COLOR = "#e8d296";
const PIN_GOLD = "#dfb863";
const TILE_PAD_RADIUS_RATIO = 0.13;
const LABEL_GAP = 3;

const pinLabelOffset = (g: AdvancedGeometry, i: number) => g.def.pinLabelOffsets?.[i] ?? g.def.pinLabelOffset ?? PIN_LABEL_OFFSET;

// Where a pin's name goes, in drawing px.
function pinLabelSpot(g: AdvancedGeometry, i: number, rotation: number): Point {
  const offset = pinLabelOffset(g, i);
  const shift = rotateOffset(offset.dx, offset.dy, rotation as 0 | 90 | 180 | 270);
  return {x: g.pins[i].x + shift.x * GRID_PITCH_PX, y: g.pins[i].y + shift.y * GRID_PITCH_PX};
}

const pinLabelText = (g: AdvancedGeometry, i: number) => g.def.pinLabels?.[i] || String(i + 1);

// The labels round a part's pins, and where each goes: every pin's name, or its number when it has
// none, but only the named pins of a pin block (a header whose pins are RS and EN), whose tiles
// carry no numbers. Drawn and measured from this one list, so the board grows to fit what's drawn.
function shownPinLabels(g: AdvancedGeometry, rotation: number): {pin: number; text: string; at: Point}[] {
  return g.pins.flatMap((_, i) => {
    const text = g.def.perPinIcon ? g.def.pinLabels?.[i]?.trim() ?? "" : pinLabelText(g, i);
    return text ? [{pin: i, text, at: pinLabelSpot(g, i, rotation)}] : [];
  });
}

function drawPinLabel(painter: Painter, {text, at}: {text: string; at: Point}) {
  painter.text(text, at.x, at.y, {font: PIN_LABEL_FONT, color: PIN_LABEL_COLOR, align: "center", baseline: "middle", halo: LABEL_HALO});
}

// Whether `p` is inside `polygon` (even-odd).
function insidePolygon(p: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < a.x + (p.y - a.y) * (b.x - a.x) / (b.y - a.y)) inside = !inside;
  }
  return inside;
}

const polygonPath = (points: Point[]): PathData => `M${points.map(({x, y}) => `${x} ${y}`).join("L")}Z`;
const rectPath = ({x, y, w, h}: Rect): PathData => `M${x} ${y}h${w}v${h}h${-w}Z`;

// The body's edge, for its shadow and its outline while it's selected: its picture's own, else the
// body's outline or the box round its pins.
function silhouetteOf(g: AdvancedGeometry, rotation: number): Silhouette {
  const inPlace = {at: {x: 0, y: 0}, angle: 0, scale: 1};
  const angle = rotation * Math.PI / 180;
  const upright = uprightPieces(g);
  if (upright) return {outline: upright.map(rectPath).join(""), at: g.pins[0], angle, scale: 1, height: UPRIGHT_HEIGHT};
  if (g.def.noIcon) return {outline: bodyPath(g), ...inPlace, height: BOARD_HEIGHT};
  const art = PART_ART[getIconFile(g.def)];
  const height = art?.height ?? BOARD_HEIGHT;
  if (art?.outline && !g.def.perPinIcon) return {outline: art.outline, at: g.iconAnchor, angle, scale: PX_PER_MM, height};
  return {outline: bodyPath(g), ...inPlace, height};
}

const bodyPath = (g: AdvancedGeometry): PathData => g.outline.length >= 3 ? polygonPath(g.outline) : rectPath(g.bodyRect);

// Whether its picture shows its pins itself, as a module's shows each in its joint.
const showsPins = (g: AdvancedGeometry) => !g.upright && (!!g.def.noIcon || !!PART_ART[getIconFile(g.def)]?.pins);

// Whether a pin's name goes on the pin itself, for want of room round it (a display's, a DIP switch's):
// its mark holds it then.
const namedOnPin = (g: AdvancedGeometry, i: number) => {
  const {dx, dy} = pinLabelOffset(g, i);
  return !dx && !dy && !showsPins(g);
};

function markPins(painter: Painter, g: AdvancedGeometry) {
  g.pins.forEach((pin, i) => {
    if (namedOnPin(g, i)) drawNamedPinMark(painter, pin.x, pin.y, pinLabelText(g, i), ON_PIN_FONT, i === 0);
    else drawPinMark(painter, pin.x, pin.y, i === 0);
  });
}

const insideRect = (p: Point, {x, y, w, h}: Rect) => p.x > x && p.x < x + w && p.y > y && p.y < y + h;

// The names beside its pins, over its picture or its glass: one past its body's edge is over the board's
// holes, so it has a plate.
function drawNamesBesidePins(painter: Painter, g: AdvancedGeometry, rotation: number) {
  for (const label of shownPinLabels(g, rotation)) {
    if (namedOnPin(g, label.pin)) continue;
    const {text, at} = label;
    if (!insideRect(at, g.bodyRect)) drawLabelPlate(painter, at.x, at.y, painter.measureText(text, PIN_LABEL_FONT), PIN_LABEL_FONT.size);
    drawPinLabel(painter, label);
  }
}

// The lowest its ref can go under: its body, or its pins and their names where they stand out below it (an
// encoder's), so the ref doesn't cover them.
function footOf(g: AdvancedGeometry, rotation: number): number {
  const {x, y, w, h} = g.bodyRect, foot = y + h, mid = x + w / 2;
  const near = (p: Point) => Math.abs(p.x - mid) < GRID_PITCH_PX;
  const pins = g.pins.filter(p => p.y > foot && near(p)).map(p => p.y + PIN_LABEL_HALF_HEIGHT);
  const names = shownPinLabels(g, rotation).filter(({at}) => at.y > foot && near(at)).map(({at}) => at.y + PIN_LABEL_HALF_HEIGHT);
  return Math.max(foot, ...pins, ...names);
}

// Parts whose icon is one pin's artwork (header pins): the tiles themselves are the body, so
// there's no body polygon, no pin markers and no pin numbers to draw - a 2x20 header would
// otherwise be buried under 40 numbers and 40 marker dots. Only names given to its pins show.
function drawTiledPins(painter: Painter, g: AdvancedGeometry, rotation: number, look: PartLook) {
  // One full grid pitch per tile, so neighbouring pins butt into a continuous strip.
  const tile = PIN_TILE_HALF * 2 * GRID_PITCH_PX;
  const half = tile / 2;
  for (const pin of g.pins) {
    // The tile is square, so it looks the same at every rotation.
    if (painter.image(getIconFile(g.def), pin.x - half, pin.y - half, tile, tile)) continue;
    painter.rect(pin.x - half, pin.y - half, tile, tile, {fill: TILE_BODY_COLOR});
    painter.circle(pin.x, pin.y, tile * TILE_PAD_RADIUS_RATIO, {fill: TILE_PAD_COLOR});
  }
  // See-through where it would go: outlined, so the block shows against the holes.
  if (look.ghost && g.outline.length >= 3) painter.polygon(g.outline, {stroke: {paint: SELECTION_COLOR, width: 2, dash: GHOST_DASH}});
  for (const label of shownPinLabels(g, rotation)) {
    if (look.fromBelow) painter.group({flipX: 2 * label.at.x}, () => drawPinLabel(painter, label));
    else drawPinLabel(painter, label);
  }
}

// Its picture's size, in the part's unrotated frame. The picture is drawn to its body's box, so it fills
// it: but for a part whose box is only its pins', a definition's iconSize.
function iconBox(g: AdvancedGeometry, quarterTurned: boolean): {w: number; h: number} {
  if (g.def.iconSize) return {w: g.def.iconSize, h: g.def.iconSize};
  // bodyRect measures the body box after rotation: at 90/270 its width and height are swapped relative
  // to the picture, which is turned into place.
  const {w, h} = g.bodyRect;
  return quarterTurned ? {w: h, h: w} : {w, h};
}

// --- A module standing on its edge ---

const UPRIGHT_PIN_WIDTH = 11;

// What's seen of it from above, in its own frame (its first pin at the origin, its row along x): the
// header's plastic, its board edge on, and the thickest thing on its face (UprightBody).
function uprightPieces(g: AdvancedGeometry): [header: Rect, board: Rect, front: Rect] | undefined {
  const body = g.def.uprightBody;
  if (!g.upright || !body) return undefined;
  const {left, right, direction} = g.upright;
  const pitch = GRID_PITCH_PX, mm = pitch / HOLE_PITCH_MM;
  const face = UPRIGHT_FACE_MM * mm, depth = face + body.depthMm * mm, long = body.widthMm * mm;
  const piece = (x: number, from: number, to: number, w: number): Rect => ({x, y: direction > 0 ? from : -to, w, h: to - from});
  const xs = g.def.pinOffsets.map(({dx}) => dx * pitch);
  return [
    piece(Math.min(...xs) - pitch / 2 + 1, -pitch / 2 + 1, pitch / 2, Math.max(...xs) - Math.min(...xs) + pitch - 2),
    piece(left * pitch, pitch / 2, face, (right - left) * pitch),
    piece((left + right) * pitch / 2 - long / 2, face, depth, long),
  ];
}

// From above it's its header, the edge of its board and the depth of what's on its front. Its name
// stays readable when the pin row runs vertically.
function drawUpright(painter: Painter, g: AdvancedGeometry, part: SavedAdvancedComponent) {
  const pieces = uprightPieces(g);
  if (!g.upright || !pieces) return;
  const [header, board, front] = pieces;
  const {direction} = g.upright, angle = part.rotation * Math.PI / 180, light = lightFor(angle);
  const wire = part.mounting === "wire-legs";
  painter.group({translate: [g.pins[0].x, g.pins[0].y], rotate: angle, artwork: true}, () => {
    // A long solid lying along the row, the light along its upper edge.
    const block = ({x, y, w, h}: Rect, color: string, shine: number, r: number) => {
      painter.rect(x, y, w, h, {fill: color, stroke: {paint: black(0.7), width: 1.4}}, r);
      painter.group({translate: [x + w / 2, y + h / 2]}, () => painter.rect(-w / 2, -h / 2, w, h, {fill: acrossLight(h / 2, light, shine)}, r));
    };
    if (!wire) {
      block(header, TILE_BODY_COLOR, 0.2, 3);
      for (let x = header.x + GRID_PITCH_PX - 1; x < header.x + header.w - 2; x += GRID_PITCH_PX) {
        painter.line([{x, y: header.y + 1}, {x, y: header.y + header.h - 1}], {paint: black(0.55), width: 1.6});
      }
    }
    for (const {dx} of g.def.pinOffsets) {
      const x = dx * GRID_PITCH_PX, end = direction * GRID_PITCH_PX / 2;
      const bar = {x: x - UPRIGHT_PIN_WIDTH / 2, y: Math.min(-UPRIGHT_PIN_WIDTH / 2, end), w: UPRIGHT_PIN_WIDTH, h: Math.abs(end) + UPRIGHT_PIN_WIDTH / 2};
      painter.rect(bar.x, bar.y, bar.w, bar.h, {fill: wire ? PIN_COLOR : PIN_GOLD, stroke: {paint: wire ? "#4b5763" : "#6b4c12", width: 1.2}}, 2);
      painter.rect(bar.x + 2, bar.y + 2, 2.4, bar.h - 4, {fill: white(0.6)}, 1);
      painter.circle(x, 0, 4, {fill: dx === 0 ? PIN1_COLOR : white(0.75), stroke: {paint: black(0.45), width: 1}});
    }
    block(front, g.def.uprightBody?.color ?? "#272d36", 0.34, 3);
    block(board, g.def.bodyColor ?? BODY_COLOR, 0.3, 2);
    // The pins' ends in it, soldered.
    for (const {dx} of g.def.pinOffsets) {
      const tip = (UPRIGHT_PIN_TIP_MM - UPRIGHT_FACE_MM) * GRID_PITCH_PX / HOLE_PITCH_MM;
      painter.rect(dx * GRID_PITCH_PX - 5, direction > 0 ? front.y : front.y + front.h - tip, 10, tip, {fill: PIN_GOLD, stroke: {paint: "#6b4c12", width: 1}}, 1.5);
    }
  });
  painter.group({translate: [g.iconAnchor.x, g.iconAnchor.y], rotate: part.rotation % 180 ? -Math.PI / 2 : 0}, () => {
    painter.text(g.def.fallbackLabel, 0, 0, {font: {family: "sans", size: 15, weight: 700},
      color: "#fff", align: "center", baseline: "middle", maxWidth: board.w - 8, halo: {color: black(0.45), width: 2.5}});
  });
}

// --- Every other part ---

function drawBody(painter: Painter, g: AdvancedGeometry, rotation: number, look: PartLook) {
  const {def} = g, angle = rotation * Math.PI / 180;
  if (def.noIcon) {
    drawCustomBoard(painter, g, lightFor(angle));
    // As long as its maker wrote it: kept within the body.
    if (!look.glass) painter.text(def.fallbackLabel, g.iconAnchor.x, g.iconAnchor.y, {
      font: {family: "sans", size: 14, weight: 700}, color: "#ffffff", align: "center", baseline: "middle",
      maxWidth: Math.max(10, g.bodyRect.w - 8), halo: LABEL_HALO,
    });
    return;
  }
  const {w, h} = iconBox(g, rotation === 90 || rotation === 270);
  let drawn = false;
  painter.group({translate: [g.iconAnchor.x, g.iconAnchor.y], rotate: angle}, () => {
    drawn = painter.image(getIconFile(def), -w / 2, -h / 2, w, h);
  });
  if (!drawn) {
    painter.path(bodyPath(g), {fill: def.bodyColor ?? BODY_COLOR, stroke: {paint: BODY_EDGE, width: 2}});
    if (!look.glass) painter.text(def.fallbackLabel, g.iconAnchor.x, g.iconAnchor.y, {
      font: {family: "sans", size: 11, weight: 700}, color: "#ffffff", align: "center", baseline: "middle",
    });
  }
}

// The circuit view's drawing: its symbol across its pins inside its dashed footprint, or, for a part
// without one (or whose pins the symbol can't take), its body as a box with its name. A box names
// all its pins as the realistic drawing does; a symbol shows only the names this board gives them.
function drawSymbol(painter: Painter, part: SavedAdvancedComponent, look: PartLook) {
  const g = advancedPartGeometry(part);
  if (!g) return;
  const paint = symbolPaint(look);
  const symbol = g.def.symbol;
  const selected = !!look.selected;
  const catalog = catalogDefinitionFor(part);
  let drawn = false;
  if (symbol && isInlineThree(symbol)) {
    drawFootprint(painter, g.outline, g.bodyRect, paint, selected);
    drawn = drawInlineThree(painter, symbol, g.pins, part.rotation, paint);
  } else if (symbol === "push-button" && g.pins.length === 4) {
    drawFootprint(painter, g.outline, g.bodyRect, paint, selected);
    drawFourPinButton(painter, g.pins, paint);
    drawn = true;
  } else if (symbol && g.pins.length === 2) {
    drawFootprint(painter, g.outline, g.bodyRect, paint, selected);
    // Up to twice its size in a body over two holes across: a battery holder, a buzzer.
    const grow = Math.min(2, Math.max(1, Math.min(g.bodyRect.w, g.bodyRect.h) / (2 * GRID_PITCH_PX)));
    drawTwoTerminal(painter, symbol, g.pins[0], g.pins[1], paint, {reversed: symbolReversed(symbol, catalog?.pinLabels?.[0]), grow});
    drawn = true;
  }
  if (!drawn) {
    // A pin block's tiles are its body: a box round them, no name in the way of its pins.
    if (g.def.perPinIcon) drawBox(painter, [], boundingRect(g.pins, PIN_TILE_HALF * GRID_PITCH_PX), paint);
    else drawBox(painter, g.outline, g.bodyRect, paint);
    // A part of the user's own by its own name: one in a catalog package keeps the package's label.
    if (!g.def.perPinIcon && !look.glass) drawBoxName(painter, part.custom ? g.def.name : g.def.fallbackLabel, g.bodyRect, g.iconAnchor, selected, g.pins);
    for (const label of shownPinLabels(g, part.rotation)) drawPinLabel(painter, label);
    return;
  }
  // Names this board gave its pins (a battery's "+9V").
  g.pins.forEach((_, i) => {
    const name = g.def.pinLabels?.[i]?.trim();
    if (name && name !== catalog?.pinLabels?.[i]?.trim()) drawPinLabel(painter, {text: name, at: pinLabelSpot(g, i, part.rotation)});
  });
}

export const advancedArtist: PartArtist<SavedAdvancedComponent> = {
  layer: "over-wires",

  drawSymbol(painter, part, look) {
    withGhost(painter, look, () => drawSymbol(painter, part, look));
  },

  draw(painter, part, look) {
    const g = advancedPartGeometry(part);
    if (!g) return;
    painter.group(look.ghost ? {opacity: GHOST_OPACITY, isolate: true} : {}, () => {
      if (look.selected) drawSelectedEdge(painter, silhouetteOf(g, part.rotation));
      if (g.def.perPinIcon) {
        drawTiledPins(painter, g, part.rotation, look);
        return;
      }
      if (g.upright) drawUpright(painter, g, part);
      else drawBody(painter, g, part.rotation, look);
      // On the board they're marked over every part (drawPinMarks): one still in hand marks its own.
      if (look.ghost && !g.upright && !showsPins(g)) markPins(painter, g);
      // Its pins' names or numbers, the right way up and over its picture, at every rotation.
      drawNamesBesidePins(painter, g, part.rotation);
    });
  },

  // A header soldered to the copper side is under the board, where it throws none on top.
  drawShadow(painter, part) {
    const g = advancedPartGeometry(part);
    if (g) drawShadow(painter, silhouetteOf(g, part.rotation));
  },

  // The board's Labels print its ref below it already. An upright module's body is too thin for a name.
  drawGlassText(painter, part, look) {
    const g = advancedPartGeometry(part);
    if (!g) return;
    drawNamesBesidePins(painter, g, part.rotation);
    if (g.upright) return;
    drawGlassName(painter, [look.showRef ? "" : part.ref, g.def.name].filter(Boolean).join(" "), g.bodyRect, g.pins);
  },

  drawOutline(painter, part, stroke) {
    const g = advancedPartGeometry(part);
    if (!g) return;
    const {outline, at, angle, scale} = silhouetteOf(g, part.rotation);
    painter.group({translate: [at.x, at.y], rotate: angle, scale}, () => painter.path(outline, {stroke: {
      ...stroke, width: stroke.width / scale, ...(stroke.dash ? {dash: stroke.dash.map(length => length / scale)} : {}),
    }}));
  },

  // Each pin marked, so the pins show where the body covers them: a blue ring with the pin's dot
  // (pin 1's blue) in it. Not where they show anyway: a pin block's tiles are its pins, and a module's
  // picture has them (unless it's seen through).
  drawPinMarks(painter, part, look) {
    const g = advancedPartGeometry(part);
    if (g && !g.def.perPinIcon && (look.glass || !showsPins(g))) markPins(painter, g);
  },

  // The body as drawn: a pin block's tiles, the outline, or the box round the pins.
  covers(part) {
    const g = advancedPartGeometry(part);
    if (!g) return () => false;
    if (g.def.perPinIcon) {
      const half = PIN_TILE_HALF * GRID_PITCH_PX;
      return p => g.pins.some(pin => Math.abs(p.x - pin.x) < half && Math.abs(p.y - pin.y) < half);
    }
    if (g.outline.length >= 3) return p => insidePolygon(p, g.outline);
    return p => insideRect(p, g.bodyRect);
  },

  // The body, and the labels round its pins as far as the font reaches.
  extent(part) {
    const g = advancedPartGeometry(part);
    if (!g) return undefined;
    const {x, y, w, h} = g.bodyRect;
    const corners = [{x, y}, {x: x + w, y: y + h}];
    for (const {text, at} of shownPinLabels(g, part.rotation)) {
      const halfWidth = text.length * PIN_LABEL_CHAR_HALF_WIDTH + PLATE_PADDING;
      corners.push({x: at.x - halfWidth, y: at.y - PIN_LABEL_HALF_HEIGHT}, {x: at.x + halfWidth, y: at.y + PIN_LABEL_HALF_HEIGHT});
    }
    return boundingRect(corners);
  },

  // Below the body (pin numbers sit above the pins), or above it on the board's bottom edge.
  label(part) {
    const text = labelText(part.ref, part.value);
    const g = advancedPartGeometry(part);
    if (!text || !g) return undefined;
    const rect = g.bodyRect;
    const centerX = rect.x + rect.w / 2, foot = footOf(g, part.rotation);
    return {text, spots: [
      (w) => ({x: centerX - w / 2, y: foot + LABEL_GAP}),
      (w, h) => ({x: centerX - w / 2, y: rect.y - LABEL_GAP - h}),
    ]};
  },
};
