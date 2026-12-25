import {LinearGradient, Painter, Point} from "../../painter/painter";
import {SvgPainter} from "../../painter/svg-painter";
import {Rect} from "../advanced-geometry";
import {black, lightFor, sheen, white} from "../shading";
import {chipFrame, ChipPlace, chipRows, DIP_OVERHANG, uprightBody} from "./chip-body";

// Top view of a DIP package, drawn from pin counts alone so any size works: a moulded body with its
// edges falling away round the top, the notch and the dimple at pin 1's end, and a row of tinned legs
// shouldering out of each side and bending down into its holes. The board renderer paints it for every
// placed chip and the catalog buttons use it as an SVG, both from this one drawing. Sizes are drawing
// px at a 50px pitch (2.54mm).
//
// It's drawn "upright" (chip-body.ts's frame): pin 1 top left, pins down both sides, the notch on top.

const PITCH = 50;
// The body stands this far inside the pin rows (a real 7.62mm DIP's body is ~0.86mm narrower
// than its row spacing, per side).
export const DIP_INSET = 17;
const NOTCH_RADIUS = 9;
// How far the body's sides slope in from its edge to its top.
const BEVEL = 5;
const EPOXY = "#25292e";
const TIN = "#c7cdd4";

export interface DipPaint {
  chip: ChipPlace;
  // What's printed on it: nothing for one seen through.
  title: string;
  // The chip's empty socket, before the chip goes in (a build guide's step).
  socket?: boolean;
}

// How far a socket's frame stands outside its pin rows.
const SOCKET_EDGE = 14;

// The body's (or a socket's) edge upright, for its shadow and its outline while it's selected.
export function dipOutline(chip: ChipPlace, socket = false): Rect {
  const {x, y, w, h} = uprightBody(chip);
  const room = socket ? SOCKET_EDGE : -DIP_INSET;
  return {x: x - room, y, w: w + 2 * room, h};
}

// An empty DIP socket: a frame round the pin rows, open down the middle, with the notch at pin 1's
// end. Its contacts are the holes it's soldered into, which the board draws over it.
function drawSocket(painter: Painter, frame: Rect, light: Point) {
  const middle = {x: frame.x + frame.w / 2, y: frame.y + frame.h / 2};
  painter.rect(frame.x, frame.y, frame.w, frame.h, {fill: "#30343a", stroke: {paint: "#0a0c0e", width: 1.6}}, 4);
  painter.group({translate: [middle.x, middle.y]}, () => {
    painter.rect(-frame.w / 2, -frame.h / 2, frame.w, frame.h, {fill: sheen(Math.max(frame.w, frame.h) / 2, light, 0.14, 0.2)}, 4);
  });
  painter.rect(frame.x + 2, frame.y + 2, frame.w - 4, frame.h - 4, {stroke: {paint: white(0.13), width: 1.4}}, 3);
  const inset = SOCKET_EDGE + DIP_INSET + 6;
  painter.rect(frame.x + inset, frame.y + 10, frame.w - 2 * inset, frame.h - 20, {
    fill: "rgba(4,8,6,0.74)", stroke: {paint: white(0.12), width: 1.5},
  }, 3);
  drawNotch(painter, middle.x, frame.y, light);
}

// Cut into the end by pin 1: dark, its far wall catching the light.
function drawNotch(painter: Painter, x: number, y: number, light: Point) {
  painter.arc(x, y, NOTCH_RADIUS, 0, Math.PI, {fill: "#0c0e10"});
  painter.arc(x - light.x * 1.6, y, NOTCH_RADIUS - 2.4, 0.1, Math.PI - 0.1, {fill: "#1a1d21"});
  painter.path(`M${x - NOTCH_RADIUS} ${y}A${NOTCH_RADIUS} ${NOTCH_RADIUS} 0 0 0 ${x + NOTCH_RADIUS} ${y}`, {stroke: {paint: white(0.24), width: 1.2}});
}

// One leg, from under the body out to its hole: broad at the shoulder, then the narrow foot going down
// through the board.
function drawLeg(painter: Painter, y: number, edge: number, out: 1 | -1) {
  const across: LinearGradient = {kind: "linear", x1: 0, y1: y - 10, x2: 0, y2: y + 10, stops: [
    {offset: 0, color: white(0.7)}, {offset: 0.4, color: white(0.15)}, {offset: 0.5, color: black(0)}, {offset: 1, color: black(0.36)},
  ]};
  const x = (from: number) => edge + out * from;
  const leg = `M${x(-4)} ${y - 9.5}L${x(9)} ${y - 9.5}L${x(12.5)} ${y - 6.5}L${x(DIP_INSET + 6)} ${y - 6.5}`
    + `L${x(DIP_INSET + 6)} ${y + 6.5}L${x(12.5)} ${y + 6.5}L${x(9)} ${y + 9.5}L${x(-4)} ${y + 9.5}Z`;
  painter.path(leg, {fill: TIN, stroke: {paint: "#4e5862", width: 1.2, join: "round"}});
  painter.path(leg, {fill: across});
}

// Each leg again on its hole's pad, once the holes are drawn (they go over a chip's body): its foot from
// the body's edge down into the solder.
export function drawDipLegs(painter: Painter, chip: ChipPlace) {
  const {at, angle} = chipFrame(chip), light = lightFor(angle);
  const {pinsPerRow, rowsApart} = chipRows(chip);
  painter.group({translate: [at.x, at.y], rotate: angle}, () => {
    for (let i = 0; i < pinsPerRow; i++) {
      for (const side of [0, 1]) {
        const y = i * PITCH, hole = side * rowsApart * PITCH, x = (from: number) => hole + (side ? -from : from);
        const foot = `M${x(DIP_INSET - 0.5)} ${y - 8.5}L${x(9)} ${y - 8.5}L${x(6)} ${y - 5}L${x(0.5)} ${y - 5}`
          + `A5 5 0 0 ${side ? 1 : 0} ${x(0.5)} ${y + 5}L${x(6)} ${y + 5}L${x(9)} ${y + 8.5}L${x(DIP_INSET - 0.5)} ${y + 8.5}Z`;
        painter.path(foot, {fill: TIN, stroke: {paint: "#48515b", width: 1.3, join: "round"}});
        // Its lit edge, and bright along the bend where it turns down.
        const lit = light.y <= 0 ? -1 : 1;
        painter.line([{x: x(DIP_INSET - 1.5), y: y + lit * 6.6}, {x: x(10), y: y + lit * 6.6}], {paint: white(0.85), width: 1.8, cap: "round"});
        painter.line([{x: x(8), y: y - 5.6}, {x: x(8), y: y + 5.6}], {paint: white(0.6), width: 1.8, cap: "round"});
      }
    }
  });
}

export function drawDip(painter: Painter, {chip, title, socket}: DipPaint) {
  const {at, angle} = chipFrame(chip), light = lightFor(angle);
  const {pinsPerRow, rowsApart} = chipRows(chip);
  const body = dipOutline(chip, socket);

  painter.group({translate: [at.x, at.y], rotate: angle, artwork: true}, () => {
    if (socket) {
      drawSocket(painter, body, light);
      return;
    }
    for (let i = 0; i < pinsPerRow; i++) {
      drawLeg(painter, i * PITCH, DIP_INSET, -1);
      drawLeg(painter, i * PITCH, rowsApart * PITCH - DIP_INSET, 1);
    }
    const {x, y, w, h} = body;
    painter.rect(x, y, w, h, {fill: EPOXY, stroke: {paint: "#07090b", width: 1.6}}, 3);
    painter.group({translate: [x + w / 2, y + h / 2]}, () => {
      // Its sloping sides, lit or in shade each for the way it faces, round the top.
      const [ow, oh, iw, ih] = [w / 2, h / 2, w / 2 - BEVEL, h / 2 - BEVEL];
      const facing = (nx: number, ny: number) => {
        const lit = nx * light.x + ny * light.y;
        return lit > 0 ? white(0.06 + 0.3 * lit) : black(0.12 - 0.42 * lit);
      };
      painter.polygon([{x: -ow, y: -oh}, {x: ow, y: -oh}, {x: iw, y: -ih}, {x: -iw, y: -ih}], {fill: facing(0, -1)});
      painter.polygon([{x: -ow, y: oh}, {x: ow, y: oh}, {x: iw, y: ih}, {x: -iw, y: ih}], {fill: facing(0, 1)});
      painter.polygon([{x: -ow, y: -oh}, {x: -iw, y: -ih}, {x: -iw, y: ih}, {x: -ow, y: oh}], {fill: facing(-1, 0)});
      painter.polygon([{x: ow, y: -oh}, {x: iw, y: -ih}, {x: iw, y: ih}, {x: ow, y: oh}], {fill: facing(1, 0)});
      painter.rect(-iw, -ih, 2 * iw, 2 * ih, {fill: sheen(Math.hypot(iw, ih), light, 0.2, 0.16)});
    });
    drawNotch(painter, x + w / 2, y, light);
    // The dimple by pin 1, left by the mould.
    const [px, py] = [x + 12.5, y + 11];
    painter.circle(px, py, 3.3, {fill: "#101316"});
    painter.circle(px - light.x * 0.8, py - light.y * 0.8, 2.6, {fill: "#2c3137"});
  });

  drawName(painter, chip, title, socket ? "#7f8a94" : "#ccd3da");
}

// Printed along the long axis, always upright for the reader: left to right when the chip lies
// across the board, bottom to top when it stands. A chip too short for that (a DIP-4) has it across,
// between its two pairs of pins.
function drawName(painter: Painter, chip: ChipPlace, title: string, color: string) {
  if (!title) return;
  const {at, angle} = chipFrame(chip), {pinsPerRow, rowsApart} = chipRows(chip);
  const w = rowsApart * PITCH, h = (pinsPerRow - 1) * PITCH;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const bodyLong = h + 2 * DIP_OVERHANG, bodyShort = w - 2 * DIP_INSET;

  const maxSize = Math.max(11, Math.min(18, bodyShort * 0.145));
  const across = pinsPerRow === 2;
  const room = across ? bodyShort * 0.88 : bodyLong * 0.62;
  const size = Math.min(maxSize, (maxSize * room) / Math.max(1, painter.measureText(title, {family: "mono", size: maxSize, weight: 600})));
  const flat = Math.abs(sin) > 0.5 !== across;
  painter.group({translate: [at.x + w / 2 * cos - h / 2 * sin, at.y + w / 2 * sin + h / 2 * cos], rotate: flat ? 0 : -Math.PI / 2, artwork: true}, () => {
    painter.text(title, 0, 0, {font: {family: "mono", size, weight: 600}, color, align: "center", baseline: "middle"});
  });
}

// A small generic chip for the catalog: a DIP-8 lying across the page.
export function dipIconSvg(): string {
  const painter = new SvgPainter();
  drawDip(painter, {chip: {name: "", category: "ics", at: [0, 0], widthPin: 4, heightPin: 4, rotation: 90}, title: ""});
  const half = PITCH / 2, foot = 8, end = DIP_OVERHANG + 3;
  return painter.toSvg(3 * PITCH + 2 * end, 3 * PITCH + 2 * foot, 1, half - end, half - foot);
}
