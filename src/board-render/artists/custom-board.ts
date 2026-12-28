import {CUSTOM_PART_ID, CustomPartSpec, newFootprint} from "../../parts/custom-parts";
import {Painter, Point} from "../painter/painter";
import {SvgPainter} from "../painter/svg-painter";
import {PX_PER_MM} from "../palette";
import {AdvancedGeometry, advancedPartGeometry} from "./advanced-geometry";
import {drawBoardJoint} from "./board-joint";
import {black, lightFor, sheen, white} from "./shading";

// A module of the user's own (src/parts/custom-parts.ts), which has no picture: a circuit board in its
// colour, every pin soldered into it. Drawn from its spec alone, for the board and for the parts list.

const PLAIN_COLOR = "#24303d";

export function drawCustomBoard(painter: Painter, g: Pick<AdvancedGeometry, "def" | "bodyRect" | "pins">, light: Point) {
  const {w, h, x, y} = g.bodyRect;
  painter.group({translate: [x + w / 2, y + h / 2], scale: PX_PER_MM, artwork: true}, () => {
    const [mw, mh] = [w / PX_PER_MM, h / PX_PER_MM];
    painter.rect(-mw / 2, -mh / 2, mw, mh, {fill: g.def.bodyColor ?? PLAIN_COLOR, stroke: {paint: black(0.62), width: 0.13}}, 0.6);
    painter.rect(-mw / 2, -mh / 2, mw, mh, {fill: sheen(Math.hypot(mw, mh) / 2, light, 0.24, 0.26)}, 0.6);
    painter.rect(-mw / 2 + 0.2, -mh / 2 + 0.2, mw - 0.4, mh - 0.4, {stroke: {paint: white(0.26), width: 0.12}}, 0.45);
    g.pins.forEach((pin, i) => drawBoardJoint(painter, (pin.x - x - w / 2) / PX_PER_MM, (pin.y - y - h / 2) / PX_PER_MM, i === 0, light));
  });
}

/** A small picture of one, for the parts list. */
export function customPartIconSvg(spec: CustomPartSpec): string {
  const g = advancedPartGeometry({definitionId: CUSTOM_PART_ID, custom: spec, at: [0, 0], rotation: 0, rows: 1, cols: 1, ...newFootprint({definitionId: CUSTOM_PART_ID, custom: spec})});
  const painter = new SvgPainter();
  if (!g) return painter.toSvg(1, 1);
  drawCustomBoard(painter, g, lightFor(0));
  const {x, y, w, h} = g.bodyRect, room = 3;
  return painter.toSvg(w + 2 * room, h + 2 * room, 1, x - room, y - room);
}
