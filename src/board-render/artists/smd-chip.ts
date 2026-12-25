import {ComponentDefinition, ledPaint} from "../../parts/component-definitions";
import {parseComponentValue} from "../../parts/component-value";
import {getSmdResistorCode} from "../../parts/component-value-codes";
import {SmdPackage} from "../../parts/smd-packages";
import {SavedStandardComponent} from "../../project-file/project-file";
import {Painter, Point} from "../painter/painter";
import {GHOST_DASH, PX_PER_MM, SELECTION_COLOR} from "../palette";
import {Rect} from "./advanced-geometry";
import {acrossLight, black, white} from "./shading";

// A surface-mount part (src/parts/smd-packages.ts) as it looks, at its package's real size, in the
// part's own frame (standard-geometry.ts: its first pad at the origin, its second along +x at
// `length`): a chip's body between its two tinned caps, or a moulded body with a flat lead out of each
// end. What it is shows as on a real one: a resistor's printed code, a capacitor's bare ceramic, an
// LED's lens with its cathode's end marked green, a diode's band at its cathode.

const TIN = "#c9cfd6";
const TIN_EDGE = "#59636e";
const EDGE = "rgba(8,12,18,0.8)";
const BODIES = {resistor: "#23272c", capacitor: "#b98a55", led: "#eceee8", diode: "#2c3035", plain: "#3a4046"};
const CODE_COLOR = "#eef2f6";
const BAND_COLOR = "#dfe4ea";
const CATHODE_MARK = "#22c55e";
const CLEAR_LENS = "#e3ebf2";
const RGB_STRIPES = ["#ef4444", "#22c55e", "#3b82f6"];

type ChipKind = keyof typeof BODIES;

function chipKind(def: ComponentDefinition): ChipKind {
  if (def.led) return "led";
  if (def.symbol === "resistor") return "resistor";
  if (def.symbol === "capacitor") return "capacitor";
  return def.leadLabels?.includes("K") ? "diode" : "plain";
}

export interface SmdChipLook {
  light: Point;
  ghost?: boolean;
  selected?: boolean;
  // Seen from the solder side, mirrored: no printing, which the mirror would turn round.
  fromBelow?: boolean;
  // Turned so its printing would read upside down: turned back round.
  upsideDown?: boolean;
}

export function drawSmdChip(painter: Painter, part: SavedStandardComponent, def: ComponentDefinition, pkg: SmdPackage, length: number, look: SmdChipLook) {
  const {light} = look;
  const long = pkg.length * PX_PER_MM, wide = pkg.width * PX_PER_MM;
  const left = (length - long) / 2, top = -wide / 2;
  const cap = pkg.terminal * PX_PER_MM;
  const bodyLeft = left + cap, bodyLong = long - 2 * cap;
  const kind = chipKind(def);
  const lit = (half: number, shine: number) => acrossLight(half, light, shine);
  const edge = {paint: look.ghost ? "#e2e8f0" : EDGE, width: look.ghost ? 1.5 : 1, ...(look.ghost ? {dash: GHOST_DASH} : {})};
  if (look.selected) {
    painter.rect(left, top, long, wide, {stroke: {paint: "rgba(56,189,248,0.32)", width: 14, join: "round"}}, 3);
    painter.rect(left, top, long, wide, {stroke: {paint: SELECTION_COLOR, width: 5, join: "round"}}, 3);
  }

  // Its two ends, tinned: caps over a chip's, flat leads out from under a moulded one's.
  const tinWide = pkg.shape === "sod" ? pkg.terminalWidth * PX_PER_MM : wide;
  painter.rect(left, -tinWide / 2, long, tinWide, {fill: TIN, stroke: {paint: TIN_EDGE, width: 1}}, 2.5);
  painter.rect(left, -tinWide / 2, long, tinWide, {fill: lit(tinWide / 2, 0.85)}, 2.5);

  const corner = pkg.shape === "sod" ? 3 : 0;
  painter.rect(bodyLeft, top, bodyLong, wide, {fill: BODIES[kind], stroke: edge}, corner);
  // Which end its cathode is at: pin 1's (`from`, the origin) or pin 2's.
  const cathodeFirst = def.leadLabels?.[0] === "K";
  if (kind === "led") drawChipLed(painter, part.color, {x: bodyLeft, y: top, w: bodyLong, h: wide}, cathodeFirst, light);
  if (kind === "diode") {
    const bandWide = bodyLong * 0.15;
    painter.rect(cathodeFirst ? bodyLeft + bodyLong * 0.08 : bodyLeft + bodyLong * 0.92 - bandWide, top, bandWide, wide, {fill: BAND_COLOR});
  }
  // The body's top, its long edges turned away from the light.
  if (kind !== "led") {
    painter.rect(bodyLeft, top, bodyLong, wide, {fill: lit(wide / 2, kind === "capacitor" ? 0.34 : 0.16)}, corner);
    painter.rect(bodyLeft + 2, top + 2, bodyLong - 4, wide - 4, {stroke: {paint: white(0.16), width: 1}}, 1.5);
  }
  if (kind === "resistor" && !look.fromBelow) {
    const ohms = part.value ? parseComponentValue(part.value, "Ω") : undefined;
    const code = ohms !== undefined ? getSmdResistorCode(ohms) : undefined;
    if (!code) return;
    painter.group({translate: [bodyLeft + bodyLong / 2, 0], ...(look.upsideDown ? {rotate: Math.PI} : {})}, () => {
      painter.text(code, 0, 0.5, {
        font: {family: "sans", size: Math.round(wide * 0.5), weight: 700}, color: CODE_COLOR, align: "center", baseline: "middle",
        maxWidth: bodyLong * 0.9,
      });
    });
  }
}

// An LED's pale block: the lens over its die, and the green mark at its cathode's end.
function drawChipLed(painter: Painter, color: string | undefined, {x, y, w, h}: Rect, cathodeFirst: boolean, light: Point) {
  const lens = {x: x + w * 0.24, y: y + h * 0.12, w: w * 0.52, h: h * 0.76};
  const r = Math.min(lens.w, lens.h) * 0.3;
  if (color === "rgb") {
    const stripe = lens.w / 3;
    RGB_STRIPES.forEach((paint, i) => painter.rect(lens.x + i * stripe, lens.y, stripe, lens.h, {fill: paint}));
  } else painter.rect(lens.x, lens.y, lens.w, lens.h, {fill: color ? ledPaint(color) ?? color : CLEAR_LENS}, r);
  const cx = x + w / 2, cy = y + h / 2;
  painter.rect(lens.x, lens.y, lens.w, lens.h, {
    fill: {kind: "radial", cx, cy, r: lens.w * 0.75, stops: [{offset: 0, color: white(0.8)}, {offset: 0.5, color: white(0.06)}, {offset: 1, color: black(0.16)}]},
    stroke: {paint: black(0.4), width: 0.8},
  }, color === "rgb" ? 0 : r);
  painter.circle(cx + light.x * lens.w * 0.24, cy + light.y * lens.h * 0.3, h * 0.07, {fill: white(0.95)});
  const markWide = w * 0.1;
  painter.rect(cathodeFirst ? x + w * 0.05 : x + w * 0.95 - markWide, y + h * 0.1, markWide, h * 0.8, {fill: CATHODE_MARK}, 1);
}
