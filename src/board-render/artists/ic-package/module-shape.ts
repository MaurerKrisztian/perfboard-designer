import {catalogDevBoard, DEV_BOARD_EDGE, LED_LIGHTS, PIN_NAME_ROOM, PIN_NAMES_IN, plainBoard} from "../../../parts/dev-boards";
import {GRID_PITCH_PX} from "../../../project-file/grid";
import {Painter, Point} from "../../painter/painter";
import {SvgPainter} from "../../painter/svg-painter";
import {PX_PER_MM} from "../../palette";
import {drawBoardJoint} from "../board-joint";
import {BOARD_ART} from "../part-art";
import {black, lightFor, sheen, white} from "../shading";
import {BOARD_FAR_END, BOARD_SIDE, BOARD_SOCKET_END, chipBody, chipFrame, ChipPlace, chipRows, SOCKET_PROUD} from "./chip-body";

// Top view of a dev board between its two rows of pins. The catalog's own are pictures (dev-<id>.svg,
// drawn by tools/part-art from what tells each apart); any other (the user's own, an old file's) gets a
// plain blue one that fits its size, drawn here with what the 3D board puts on it (plainBoard()). Its
// name is printed where the board has room, the right way up however it's turned.
//
// Both are upright in chip-body.ts's frame: pin 1 top left, the USB socket at the top.

export interface ModulePaint {
  chip: ChipPlace;
  title: string;
}

// The picture of the catalog's board of that name and size.
export function boardPicture(chip: Omit<ChipPlace, "at">): {icon: string; id: string} | undefined {
  const {pinsPerRow, rowsApart} = chipRows(chip);
  const id = catalogDevBoard(chip.name, pinsPerRow, rowsApart);
  return id !== undefined && id in BOARD_ART ? {icon: `dev-${id}.svg`, id} : undefined;
}

export function drawModule(painter: Painter, {chip, title}: ModulePaint) {
  const {at, angle} = chipFrame(chip), {pinsPerRow, rowsApart} = chipRows(chip);
  const w = rowsApart * GRID_PITCH_PX, h = (pinsPerRow - 1) * GRID_PITCH_PX;
  const picture = boardPicture(chip);
  let drawn = false;
  painter.group({translate: [at.x, at.y], rotate: angle}, () => {
    const top = BOARD_SOCKET_END + SOCKET_PROUD, foot = BOARD_FAR_END + SOCKET_PROUD;
    drawn = !!picture && painter.image(picture.icon, -BOARD_SIDE, -top, w + 2 * BOARD_SIDE, h + top + foot);
    if (!drawn) painter.group({translate: [w / 2, h / 2], scale: PX_PER_MM, artwork: true}, () => drawPlainBoard(painter, pinsPerRow, w / PX_PER_MM, h / PX_PER_MM, lightFor(angle)));
  });
  drawName(painter, chip, title, picture && drawn ? BOARD_ART[picture.id] : plainName(w / PX_PER_MM, h / PX_PER_MM));
}

// --- A plain board, in mm from the middle of its pins ---

const {side, end, socketEnd, proud} = DEV_BOARD_EDGE;
// The board's middle, a little toward pin 1's end from its pins'.
const MIDDLE = -socketEnd / 2;
const boardSize = (span: number, rows: number) => ({width: span + 2 * side, length: rows + 2 * end + socketEnd});

function plainName(span: number, rows: number) {
  const {width, length} = boardSize(span, rows), {name: [at, size]} = plainBoard(width, length);
  const room = at < -length / 2 + end + socketEnd - 1.6 ? width - 1.6 : Math.max(2, span - 2 * (PIN_NAMES_IN + PIN_NAME_ROOM) - 0.4);
  return {nameAt: at + MIDDLE, nameSize: size, nameRoom: room};
}

function drawPlainBoard(painter: Painter, pinsPerRow: number, span: number, rows: number, light: Point) {
  const {width, length} = boardSize(span, rows);
  const {mask, usb, chip, button, lights} = plainBoard(width, length);
  const rowsAt = Array.from({length: pinsPerRow}, (_, i) => -rows / 2 + i * rows / Math.max(1, pinsPerRow - 1));
  painter.group({translate: [0, MIDDLE]}, () => {
    painter.rect(-width / 2, -length / 2, width, length, {fill: mask, stroke: {paint: "#0b1f45", width: 0.12}}, 0.9);
    painter.rect(-width / 2, -length / 2, width, length, {fill: sheen(length / 2, light, 0.2, 0.26)}, 0.9);
    // Tracks from the pins in to the chip, under the mask.
    const to = chip ? chip.at : 0, reach = Math.max(0, span / 2 - 1.4 - (chip ? chip.size * 0.56 : 1));
    let tracks = "";
    for (const z of rowsAt.map(z => z - MIDDLE)) {
      const across = Math.min(reach, Math.abs(z - to) * 0.7), along = Math.sign(to - z) * across;
      for (const s of [-1, 1]) {
        const x = s * span / 2, from = s * (span / 2 - 1.4 - (reach - across) * 0.6);
        tracks += `M${x.toFixed(2)} ${z.toFixed(2)}L${from.toFixed(2)} ${z.toFixed(2)}L${(from - s * across).toFixed(2)} ${(z + along).toFixed(2)}`;
      }
    }
    painter.path(tracks, {stroke: {paint: white(0.13), width: 0.24, cap: "round", join: "round"}});
    painter.rect(-width / 2 + 0.18, -length / 2 + 0.18, width - 0.36, length - 0.36, {stroke: {paint: white(0.16), width: 0.1}}, 0.75);
    if (usb) drawSocket(painter, -length / 2 - proud, light);
    if (chip) drawController(painter, chip, light);
    if (button !== undefined) drawButton(painter, button, light);
    if (lights !== undefined) [LED_LIGHTS.amber, LED_LIGHTS.red, LED_LIGHTS.green].forEach((color, i) => drawLight(painter, (i - 1) * 2.3, lights, color));
  });
  rowsAt.forEach((z, i) => [-1, 1].forEach(s => drawBoardJoint(painter, s * span / 2, z, i === 0 && s < 0, light)));
}

// A shadow on the board under something `off` mm of shade tall.
const shade = (painter: Painter, x: number, z: number, w: number, h: number, off: number, r = 0.2) => {
  for (const share of [0.5, 1]) painter.rect(x - w / 2 + off * share * 0.5, z - h / 2 + off * share * 0.86, w, h, {fill: black(0.2)}, r);
};

function drawSocket(painter: Painter, top: number, light: Point) {
  const [w, h] = [7.6, 5.4], z = top + h / 2;
  shade(painter, 0, z, w, h, 0.5);
  for (const s of [-1, 1]) painter.rect(s * w / 2 - 0.45, z - 0.2, 0.9, 1.2, {fill: "#aeb6be", stroke: {paint: "#4a5158", width: 0.08}}, 0.15);
  painter.group({translate: [0, z]}, () => {
    painter.rect(-w / 2, -h / 2, w, h, {fill: "#c3c9cf", stroke: {paint: "#4a5158", width: 0.12}}, 0.45);
    painter.rect(-w / 2, -h / 2, w, h, {fill: sheen(w / 2, light, 0.85, 0.3)}, 0.45);
    for (const s of [-1, 1]) painter.rect(s * 1.7 - 0.45, -h / 2 + 0.9, 0.9, 1.9, {fill: "#5b636b", stroke: {paint: white(0.7), width: 0.08}}, 0.1);
    painter.line([{x: -w / 2 + 0.3, y: h / 2 - 0.7}, {x: w / 2 - 0.3, y: h / 2 - 0.7}], {paint: black(0.28), width: 0.1});
  });
}

function drawController(painter: Painter, {at, size, turn}: {at: number; size: number; turn: number}, light: Point) {
  const body = size * 0.8, half = body / 2, leg = size * 0.1;
  painter.group({translate: [0, at], rotate: turn * Math.PI / 180}, () => {
    shade(painter, 0, 0, body + leg, body + leg, 0.35);
    let legs = "";
    for (let i = 0; i < 8; i++) {
      const o = (i - 3.5) * size * 0.08;
      legs += `M${o} ${-half - leg}V${half + leg}M${-half - leg} ${o}H${half + leg}`;
    }
    painter.path(legs, {stroke: {paint: "#cfd5db", width: size * 0.042}});
    painter.rect(-half, -half, body, body, {fill: "#22262a", stroke: {paint: "#0a0c0e", width: 0.1}}, 0.12);
    const turned = turn * Math.PI / 180, cos = Math.cos(turned), sin = Math.sin(turned);
    const own = {x: light.x * cos + light.y * sin, y: light.y * cos - light.x * sin};
    painter.rect(-half + 0.2, -half + 0.2, body - 0.4, body - 0.4, {fill: sheen(half, own, 0.24, 0.14)}, 0.08);
    painter.circle(-half + body * 0.14, -half + body * 0.14, body * 0.045, {fill: "#0a0c0e", stroke: {paint: white(0.2), width: 0.05}});
  });
}

function drawButton(painter: Painter, z: number, light: Point) {
  shade(painter, 0, z, 5, 3, 0.4);
  for (const s of [-1, 1]) for (const e of [-1, 1]) painter.rect(s * 2.7 - 0.45, z + e * 0.85 - 0.3, 0.9, 0.6, {fill: "#c3c9cf", stroke: {paint: "#59616a", width: 0.06}}, 0.1);
  painter.group({translate: [0, z]}, () => {
    painter.rect(-2.5, -1.5, 5, 3, {fill: "#c9ced3", stroke: {paint: "#59616a", width: 0.1}}, 0.3);
    painter.rect(-2.5, -1.5, 5, 3, {fill: sheen(2.4, light, 0.7, 0.2)}, 0.3);
    painter.rect(-1.1, -0.75, 2.2, 1.5, {fill: "#f0ede3", stroke: {paint: "#8a857a", width: 0.08}}, 0.6);
  });
}

function drawLight(painter: Painter, x: number, z: number, color: string) {
  shade(painter, x, z, 0.85, 1.6, 0.18, 0.05);
  painter.rect(x - 0.42, z - 0.8, 0.84, 1.6, {fill: "#d3d8dd", stroke: {paint: "#59616a", width: 0.05}}, 0.06);
  painter.rect(x - 0.42, z - 0.45, 0.84, 0.9, {fill: color});
  painter.circle(x, z, 0.24, {fill: white(0.7)});
}

// --- Its name ---

function drawName(painter: Painter, chip: ChipPlace, title: string, {nameAt, nameSize, nameRoom}: {nameAt: number; nameSize: number; nameRoom: number}) {
  // As short as people say it: without the size or maker after it in brackets.
  const text = title.replace(/\s*\(.*$/, "");
  if (!text) return;
  const {at, angle} = chipFrame(chip), {pinsPerRow, rowsApart} = chipRows(chip);
  const x = rowsApart * GRID_PITCH_PX / 2, y = (pinsPerRow - 1) * GRID_PITCH_PX / 2 + nameAt * PX_PER_MM;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const font = {family: "sans", weight: 700} as const, room = nameRoom * PX_PER_MM;
  const biggest = Math.min(26, nameSize * PX_PER_MM);
  const size = Math.min(biggest, biggest * room / Math.max(1, painter.measureText(text, {...font, size: biggest})));
  // Left to right, or bottom to top where the board lies on its side.
  painter.group({translate: [at.x + x * cos - y * sin, at.y + x * sin + y * cos], rotate: Math.abs(sin) > 0.5 ? -Math.PI / 2 : 0, artwork: true}, () => {
    painter.text(text, 0, 0, {font: {...font, size}, color: "#eef1f4", align: "center", baseline: "middle", halo: {color: "rgba(3,10,20,0.6)", width: 2.5}, maxWidth: room});
  });
}

// A small generic board for the catalog: 8 pins per row, 4 holes wide, lying across the page.
export function moduleIconSvg(): string {
  const chip: ChipPlace = {name: "", category: "modules", at: [0, 0], widthPin: 8, heightPin: 5, rotation: 90};
  const painter = new SvgPainter();
  drawModule(painter, {chip, title: ""});
  const {x, y, w, h} = chipBody(chip), room = 3;
  return painter.toSvg(w + 2 * room, h + 2 * room, 1, x - room, y - room);
}
