import {GRID_PITCH_PX, gridToPx} from "../../project-file/grid";
import {isModulePart} from "../../parts/ic-package";
import {icPins} from "../../parts/part-geometry";
import {SavedIc} from "../../project-file/project-file";
import {Painter, TextStyle} from "../painter/painter";
import {LABEL_HALO, SELECTION_COLOR} from "../palette";
import {DIP_INSET, DIP_OVERHANG, drawDip} from "./ic-package/dip-shape";
import {drawModule, MODULE_EDGE, MODULE_END, USB_OVERHANG} from "./ic-package/module-shape";
import {PartArtist, PartLook} from "./part-artist";
import {drawGlassName} from "./glass-name";
import {boundingRect, Rect} from "./advanced-geometry";
import {drawBox} from "./symbols/part-box";
import {BOX_TEXT, symbolPaint, withGhost} from "./symbols/symbol-style";

// Dual-row parts: DIP chips, and dev boards (Modules › Dev Boards), which get a board's look. The
// package lies flat under the holes; a ring on every pin and the pin numbers with their names
// ("1:GND") go on top of everything, so they read over wires and parts.

const PIN_RING_RADIUS = 5;
const PIN_LABEL = {font: {family: "mono", size: 9, weight: 600}, color: "#cbd5e1", baseline: "alphabetic"} as const;
const GHOST_OPACITY = 0.65;

const isModule = (chip: SavedIc) => isModulePart(chip.category, chip.name);

function drawPinLabels(painter: Painter, chip: SavedIc, look: PartLook) {
  const module = isModule(chip);
  const left = gridToPx(chip.at[0]), top = gridToPx(chip.at[1]);
  const right = left + GRID_PITCH_PX * (chip.widthPin - 1);
  const bottom = top + GRID_PITCH_PX * (chip.heightPin - 1);
  // How far labels sit inside the pin rows: a DIP's body starts DIP_INSET inside them.
  const sideInset = module ? 10 : DIP_INSET + 4;
  const topInset = module ? 16 : DIP_INSET + 11;
  const bottomInset = module ? 10 : DIP_INSET + 2;
  // Keep each side's labels on its half of the body, clear of the name printed down the middle.
  const sideMax = module ? undefined : Math.max(20, (GRID_PITCH_PX * (chip.widthPin - 1)) / 2 - sideInset - 12);
  const endMax = module ? undefined : 46;
  const label = (pin: number, nameFirst: boolean) => {
    const name = chip.pinDescription[pin];
    if (!name) return `${pin}`;
    return nameFirst ? `${name}:${pin}` : `${pin}:${name}`;
  };
  const text = (content: string, x: number, y: number, style: Pick<TextStyle, "align" | "maxWidth">) =>
    painter.text(content, x, y, {...PIN_LABEL, ...style, ...(look.glass ? {halo: LABEL_HALO} : {})});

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

function chipBox(chip: SavedIc): Rect {
  const pins = boundingRect(icPins(chip).map(({at}) => ({x: gridToPx(at[0]), y: gridToPx(at[1])})));
  const along = isModule(chip) ? MODULE_END : DIP_OVERHANG;
  const across = isModule(chip) ? MODULE_EDGE : 0;
  const [padX, padY] = chip.rotation === 90 || chip.rotation === 270 ? [along, across] : [across, along];
  return {x: pins.x - padX, y: pins.y - padY, w: pins.w + 2 * padX, h: pins.h + 2 * padY};
}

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

export const icArtist: PartArtist<SavedIc> = {
  layer: "under-board",

  drawSymbol(painter, chip, look) {
    const box = chipBox(chip);
    const paint = symbolPaint(look);
    withGhost(painter, look, () => {
      drawBox(painter, [], box, paint, 6);
      if (!isModule(chip)) drawNotch(painter, box, chip.rotation, paint.edge);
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
  extent(chip) {
    const left = gridToPx(chip.at[0]), top = gridToPx(chip.at[1]);
    const right = left + GRID_PITCH_PX * (chip.widthPin - 1), bottom = top + GRID_PITCH_PX * (chip.heightPin - 1);
    const across = isModule(chip) ? MODULE_EDGE : 0;
    const along = isModule(chip) ? MODULE_END + USB_OVERHANG : DIP_OVERHANG;
    const [padX, padY] = chip.rotation === 0 || chip.rotation === 180 ? [across, along] : [along, across];
    return {x: left - padX, y: top - padY, w: right - left + 2 * padX, h: bottom - top + 2 * padY};
  },

  draw(painter, chip, look) {
    const paint = {
      x: gridToPx(chip.at[0]),
      y: gridToPx(chip.at[1]),
      widthPin: chip.widthPin,
      heightPin: chip.heightPin,
      rotation: chip.rotation,
      selected: !!look.selected,
      // Chips and boards print their name on the package itself, with the ref when labels are on.
      title: look.glass ? "" : look.showRef && chip.ref ? `${chip.ref} ${chip.name}` : chip.name,
      socket: !!look.socket,
    };
    painter.group(look.ghost ? {opacity: GHOST_OPACITY} : {}, () => {
      if (isModule(chip)) drawModule(painter, paint);
      else drawDip(painter, paint);
    });
  },

  drawOverlay(painter, chip, look) {
    if (!look.pinsMarked) {
      for (const {at} of icPins(chip)) {
        painter.circle(gridToPx(at[0]), gridToPx(at[1]), PIN_RING_RADIUS, {stroke: {paint: SELECTION_COLOR, width: 1.5}});
      }
    }
    drawPinLabels(painter, chip, look);
  },
};
