import {GRID_PITCH_PX, gridToPx} from "../../project-file/grid";
import {PIN_NAME_ROOM, PIN_NAMES_IN} from "../../parts/dev-boards";
import {icPins} from "../../parts/part-geometry";
import {SavedIc} from "../../project-file/project-file";
import {Painter, TextStyle} from "../painter/painter";
import {GHOST_OPACITY, LABEL_HALO, PX_PER_MM, SELECTION_COLOR} from "../palette";
import {chipBody, chipFrame, isBoard, uprightBody} from "./ic-package/chip-body";
import {DIP_INSET, dipOutline, drawDip, drawDipLegs} from "./ic-package/dip-shape";
import {drawModule} from "./ic-package/module-shape";
import {PartArtist, PartLook} from "./part-artist";
import {drawGlassName} from "./glass-name";
import {Rect} from "./advanced-geometry";
import {drawBox} from "./symbols/part-box";
import {drawSelectedEdge, drawShadow} from "./shadow";
import {BOX_TEXT, symbolPaint, withGhost} from "./symbols/symbol-style";

// Dual-row parts: DIP chips, and dev boards (Modules › Dev Boards), which get a board's look. The
// package lies flat under the holes; a ring on every pin and the pin numbers with their names
// ("1:GND") go on top of everything, so they read over wires and parts.

const PIN_RING_RADIUS = 5;
const PIN_LABEL = {font: {family: "mono", size: 9, weight: 600}, color: "#dbe3ec", baseline: "alphabetic"} as const;
// Over a board's chips and tracks.
const BOARD_LABEL_HALO = {color: "rgba(3,10,20,0.72)", width: 2.4};
// How far a chip and a board stand off the board they're on, in mm: the board on its header pins.
const DIP_HEIGHT = 4, BOARD_HEIGHT = 11;
// How rounded their corners are, in drawing px.
const DIP_CORNER = 3, BOARD_CORNER = 17;

function drawPinLabels(painter: Painter, chip: SavedIc, look: PartLook) {
  const board = isBoard(chip);
  const left = gridToPx(chip.at[0]), top = gridToPx(chip.at[1]);
  const right = left + GRID_PITCH_PX * (chip.widthPin - 1);
  const bottom = top + GRID_PITCH_PX * (chip.heightPin - 1);
  // How far labels sit inside the pin rows: a DIP's body starts DIP_INSET inside them, a board's pins
  // are each in a joint its names stand clear of.
  const pastJoint = PIN_NAMES_IN * PX_PER_MM;
  const sideInset = board ? pastJoint : DIP_INSET + 8;
  const topInset = board ? pastJoint + 8 : DIP_INSET + 15;
  const bottomInset = board ? pastJoint + 1 : DIP_INSET + 7;
  // Keep each side's labels on its half of the body, clear of the name printed down the middle.
  const across = GRID_PITCH_PX * ((chip.rotation % 180 ? chip.heightPin : chip.widthPin) - 1);
  const sideMax = board ? Math.min(PIN_NAME_ROOM * PX_PER_MM + 4, across / 2 - sideInset - 3) : Math.max(20, across / 2 - sideInset - 12);
  const endMax = 46;
  const label = (pin: number, nameFirst: boolean) => {
    const name = chip.pinDescription[pin];
    if (!name) return `${pin}`;
    return nameFirst ? `${name}:${pin}` : `${pin}:${name}`;
  };
  const text = (content: string, x: number, y: number, style: Pick<TextStyle, "align" | "maxWidth">) =>
    painter.text(content, x, y, {...PIN_LABEL, ...style, ...(look.glass ? {halo: LABEL_HALO} : board ? {halo: BOARD_LABEL_HALO} : {})});

  // Each row's labels read inwards from its side: the number on the outside, the name towards the
  // middle.
  for (const {pin, at, side} of icPins(chip)) {
    const x = gridToPx(at[0]), y = gridToPx(at[1]);
    if (side === "left") text(label(pin, false), left + sideInset, y + 3, {align: "left", maxWidth: sideMax});
    else if (side === "right") text(label(pin, true), right - sideInset, y + 3, {align: "right", maxWidth: sideMax});
    else if (side === "top") text(label(pin, false), x, top + topInset, {align: "center", maxWidth: endMax});
    else text(label(pin, true), x, bottom - bottomInset, {align: "center", maxWidth: endMax});
  }
}

// The circuit view's chip: a box from pin row to pin row with its name down the middle, as a
// schematic draws a chip (its pins' names go on it with drawOverlay), and a DIP's notch at pin 1's end.
// As big as the area clicks find it in (Ic.containsPoint).
const NOTCH_RADIUS = 9;

const chipBox = (chip: SavedIc): Rect => chipBody(chip);

// A half circle into the box, on the edge pin 1's end turns to.
function drawNotch(painter: Painter, box: Rect, rotation: SavedIc["rotation"], line: string) {
  const stroke = {stroke: {paint: line, width: 2}};
  const midX = box.x + box.w / 2, midY = box.y + box.h / 2;
  if (rotation === 90) painter.arc(box.x + box.w, midY, NOTCH_RADIUS, Math.PI / 2, 3 * Math.PI / 2, stroke);
  else if (rotation === 180) painter.arc(midX, box.y + box.h, NOTCH_RADIUS, Math.PI, 2 * Math.PI, stroke);
  else if (rotation === 270) painter.arc(box.x, midY, NOTCH_RADIUS, -Math.PI / 2, Math.PI / 2, stroke);
  else painter.arc(midX, box.y, NOTCH_RADIUS, 0, Math.PI, stroke);
}

// Down the middle, along the box's longer side, clear of the pins' names either side of it.
function drawChipName(painter: Painter, box: Rect, title: string, selected: boolean) {
  if (!title) return;
  const tall = box.h > box.w;
  const long = tall ? box.h : box.w, short = tall ? box.w : box.h;
  const maxSize = Math.max(11, Math.min(18, short * 0.17));
  const size = Math.min(maxSize, maxSize * long * 0.62 / Math.max(1, painter.measureText(title, {family: "mono", size: maxSize, weight: 600})));
  painter.group({translate: [box.x + box.w / 2, box.y + box.h / 2], ...(tall ? {rotate: -Math.PI / 2} : {})}, () => {
    painter.text(title, 0, 0, {font: {family: "mono", size, weight: 600}, color: selected ? "#e0f2fe" : BOX_TEXT, align: "center", baseline: "middle"});
  });
}

// Its body's edge, for its shadow and its outline while it's selected.
function edgeOf(chip: SavedIc, socket = false) {
  const board = isBoard(chip), {x, y, w, h} = board ? uprightBody(chip) : dipOutline(chip, socket);
  const r = board ? BOARD_CORNER : DIP_CORNER, corner = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx * r} ${dy * r}`;
  const outline = `M${x + r} ${y}h${w - 2 * r}${corner(1, 1)}v${h - 2 * r}${corner(-1, 1)}h${2 * r - w}${corner(-1, -1)}v${2 * r - h}${corner(1, -1)}Z`;
  return {...chipFrame(chip), outline, scale: 1};
}

export const icArtist: PartArtist<SavedIc> = {
  layer: "under-board",

  drawSymbol(painter, chip, look) {
    const box = chipBox(chip);
    const paint = symbolPaint(look);
    withGhost(painter, look, () => {
      drawBox(painter, [], box, paint, 6);
      if (!isBoard(chip)) drawNotch(painter, box, chip.rotation, paint.edge);
      if (!look.glass) drawChipName(painter, box, look.showRef && chip.ref ? `${chip.ref} ${chip.name}` : chip.name, !!look.selected);
    });
  },

  // Its pins' names are in the overlay.
  drawGlassText(painter, chip) {
    drawGlassName(painter, [chip.ref, chip.name].filter(Boolean).join(" "), chipBox(chip),
      icPins(chip).map(({at}) => ({x: gridToPx(at[0]), y: gridToPx(at[1])})));
  },

  drawOutline(painter, chip, stroke) {
    const {x, y, w, h} = chipBox(chip);
    painter.rect(x, y, w, h, {stroke}, 6);
  },

  // The package round its pins: past both ends of its rows, and a board's USB socket further still.
  extent: chip => chipBody(chip, true),

  drawShadow(painter, chip) {
    drawShadow(painter, {...edgeOf(chip), height: isBoard(chip) ? BOARD_HEIGHT : DIP_HEIGHT});
  },

  draw(painter, chip, look) {
    // Chips and boards print their name on the package itself, with the ref when labels are on.
    const title = look.glass ? "" : look.showRef && chip.ref ? `${chip.ref} ${chip.name}` : chip.name;
    painter.group(look.ghost ? {opacity: GHOST_OPACITY, isolate: true} : {}, () => {
      if (look.selected) drawSelectedEdge(painter, edgeOf(chip, look.socket));
      if (isBoard(chip)) drawModule(painter, {chip, title});
      else drawDip(painter, {chip, title, socket: look.socket});
    });
  },

  drawOverHoles(painter, chip) {
    if (!isBoard(chip)) drawDipLegs(painter, chip);
  },

  drawOverlay(painter, chip, look) {
    // A board shows its pins itself, unless it's seen through.
    if (!look.pinsMarked && (!isBoard(chip) || look.glass)) {
      for (const {at} of icPins(chip)) {
        painter.circle(gridToPx(at[0]), gridToPx(at[1]), PIN_RING_RADIUS, {stroke: {paint: SELECTION_COLOR, width: 1.5}});
      }
    }
    drawPinLabels(painter, chip, look);
  },
};
