import {ComponentDefinition, ledPaint} from "../../parts/component-definitions";
import {parseComponentValue} from "../../parts/component-value";
import {getSmdResistorCode} from "../../parts/component-value-codes";
import {SmdPackage} from "../../parts/smd-packages";
import {SavedStandardComponent} from "../../project-file/project-file";
import {Painter} from "../painter/painter";
import {GHOST_DASH} from "../palette";

// A surface-mount part (src/parts/smd-packages.ts) as it looks, at its package's real size, in the
// part's own frame (standard-geometry.ts: its first pad at the origin, its second along +x at
// `length`): a chip's body between its two tinned caps, or a moulded body with a flat lead out of each
// end. What it is shows as on a real one: a resistor's printed code, a capacitor's bare ceramic, an
// LED's lens with its cathode's end marked green, a diode's band at its cathode.

// One grid step (50px) is 2.54 mm.
const PX_PER_MM = 50 / 2.54;
const TIN = "#c4cad2";
const TIN_EDGE = "#7f8994";
const EDGE = "rgba(15, 23, 42, 0.55)";
const BODIES = {resistor: "#25292f", capacitor: "#b88a55", led: "#eef0ea", diode: "#2f353b", plain: "#3a4046"};
const CODE_COLOR = "#eef2f6";
const BAND_COLOR = "#dfe4ea";
const CATHODE_MARK = "#22c55e";
const CLEAR_LENS = "rgba(248, 250, 252, 0.7)";
const RGB_STRIPES = ["#ef4444", "#22c55e", "#3b82f6"];

type ChipKind = keyof typeof BODIES;

function chipKind(def: ComponentDefinition): ChipKind {
  if (def.led) return "led";
  if (def.symbol === "resistor") return "resistor";
  if (def.symbol === "capacitor") return "capacitor";
  return def.leadLabels?.includes("K") ? "diode" : "plain";
}

export interface SmdChipLook {
  ghost?: boolean;
  // Seen from the solder side, mirrored: no printing, which the mirror would turn round.
  fromBelow?: boolean;
  // Turned so its printing would read upside down: turned back round.
  upsideDown?: boolean;
}

export function drawSmdChip(painter: Painter, part: SavedStandardComponent, def: ComponentDefinition, pkg: SmdPackage, length: number, look: SmdChipLook) {
  const long = pkg.length * PX_PER_MM, wide = pkg.width * PX_PER_MM;
  const left = (length - long) / 2, top = -wide / 2;
  const cap = pkg.terminal * PX_PER_MM;
  const kind = chipKind(def);
  const outline = look.ghost ? {stroke: {paint: "#e2e8f0", width: 1.5, dash: GHOST_DASH}} : {stroke: {paint: EDGE, width: 1}};
  if (pkg.shape === "sod") {
    // The flat leads under the body, out of each end.
    const leadWide = pkg.terminalWidth * PX_PER_MM;
    painter.rect(left, -leadWide / 2, long, leadWide, {fill: TIN, stroke: {paint: TIN_EDGE, width: 1}}, 1.5);
    painter.rect(left + cap, top, long - 2 * cap, wide, {fill: BODIES[kind], ...outline}, 3);
  } else {
    painter.rect(left, top, long, wide, {fill: TIN, stroke: {paint: TIN_EDGE, width: 1}}, 2.5);
    painter.rect(left + cap, top, long - 2 * cap, wide, {fill: BODIES[kind], ...outline});
  }
  const bodyLeft = left + cap, bodyLong = long - 2 * cap;
  // Which end its cathode is at: pin 1's (`from`, the origin) or pin 2's.
  const cathodeFirst = def.leadLabels?.[0] === "K";

  if (kind === "led") {
    const lens = {x: bodyLeft + bodyLong * 0.24, y: top + wide * 0.14, w: bodyLong * 0.52, h: wide * 0.72};
    if (part.color === "rgb") {
      const stripe = lens.w / 3;
      RGB_STRIPES.forEach((color, i) => painter.rect(lens.x + i * stripe, lens.y, stripe, lens.h, {fill: color}));
    } else {
      const tint = part.color ? ledPaint(part.color) ?? part.color : undefined;
      painter.rect(lens.x, lens.y, lens.w, lens.h, {fill: tint ?? CLEAR_LENS}, Math.min(lens.w, lens.h) * 0.3);
    }
    const markWide = bodyLong * 0.1;
    const markX = cathodeFirst ? bodyLeft + bodyLong * 0.05 : bodyLeft + bodyLong * 0.95 - markWide;
    painter.rect(markX, top + wide * 0.1, markWide, wide * 0.8, {fill: CATHODE_MARK});
  } else if (kind === "diode") {
    const bandWide = bodyLong * 0.13;
    const bandX = cathodeFirst ? bodyLeft + bodyLong * 0.08 : bodyLeft + bodyLong * 0.92 - bandWide;
    painter.rect(bandX, top, bandWide, wide, {fill: BAND_COLOR});
  } else if (kind === "resistor" && !look.fromBelow) {
    const ohms = part.value ? parseComponentValue(part.value, "Ω") : undefined;
    const code = ohms !== undefined ? getSmdResistorCode(ohms) : undefined;
    if (code) {
      const cx = bodyLeft + bodyLong / 2;
      painter.group(look.upsideDown ? {translate: [2 * cx, 0], rotate: Math.PI} : {}, () => {
        painter.text(code, cx, 0.5, {
          font: {family: "sans", size: Math.round(wide * 0.5), weight: 700}, color: CODE_COLOR, align: "center", baseline: "middle",
          maxWidth: bodyLong * 0.9,
        });
      });
    }
  }
}
