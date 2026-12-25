import {CERAMIC_DISC, ComponentDefinition, getComponentBodyAcross, getComponentBodySize, ledPaint} from "../../parts/component-definitions";
import {parseComponentValue} from "../../parts/component-value";
import {getCeramicCapacitorCode, getResistorBandColors} from "../../parts/component-value-codes";
import {isGlassDiode} from "../../parts/diode-packages";
import {Painter, PathData, Point} from "../painter/painter";
import {acrossLight, black, dome, sheen, white} from "./shading";

// What each flexible-lead part's body looks like from above, drawn from what's set on it: a resistor's
// bands from its value, a ceramic disc's printed code, an LED in its colour. Each is drawn in the
// part's own frame, its leads along x, from its body's middle and in hundredths of its body's length
// (standard-geometry.ts), so one drawing does every size. `light` is the way to the light in that
// frame: parts lie every way round on a board, all lit from the same corner of it (shading.ts).
//
// The catalog's pictures of these parts are drawn by this code too (lead-part-icons.ts, written to
// assets/icons/components/ by tools/part-art).

export interface LeadPartLook {
  light: Point;
  // Turned so far that print on it would read upside down: turned back round.
  upsideDown?: boolean;
}

export interface LeadPart {
  // The body's edge from above.
  outline: PathData;
  // How far it stands off the board, in mm: how long a shadow it throws.
  height: number;
  draw(painter: Painter, part: {value?: string; color?: string}, look: LeadPartLook): void;
}

// Print on a body, the right way up for whoever reads the board.
function print(painter: Painter, look: LeadPartLook, draw: () => void) {
  painter.group(look.upsideDown ? {rotate: Math.PI} : {}, draw);
}

// --- Resistor: a carbon film one's dog-bone, its value in bands ---

const RESISTOR_OUTLINE = "M-46 0C-46 -11 -43 -17 -34 -17C-26 -17 -25 -13.6 -18 -13.6L18 -13.6C25 -13.6 26 -17 34 -17C43 -17 46 -11 46 0"
  + "C46 11 43 17 34 17C26 17 25 13.6 18 13.6L-18 13.6C-25 13.6 -26 17 -34 17C-43 17 -46 11 -46 0Z";
const RESISTOR_LACQUER = "#dcb57c";
// Its bands' middles, digit 1 nearest the start dot (the 3D resistor's are in the same places).
const RESISTOR_BANDS = [-28.5, -13, 2, 29];
const RESISTOR_BAND_WIDTH = 7;
// Without a value there's no code to show.
const RESISTOR_PLAIN_BAND = "#8c6d45";

const resistor: LeadPart = {
  outline: RESISTOR_OUTLINE,
  height: 2.6,
  draw(painter, part, {light}) {
    const ohms = part.value ? parseComponentValue(part.value, "Ω") : undefined;
    const code = ohms !== undefined && ohms > 0 ? getResistorBandColors(ohms) : undefined;
    const bands = code ? [code.digit1, code.digit2, code.multiplier, code.tolerance] : RESISTOR_BANDS.map(() => RESISTOR_PLAIN_BAND);
    painter.path(RESISTOR_OUTLINE, {fill: RESISTOR_LACQUER});
    painter.group({clip: RESISTOR_OUTLINE}, () => {
      RESISTOR_BANDS.forEach((x, i) => {
        painter.rect(x - RESISTOR_BAND_WIDTH / 2, -18, RESISTOR_BAND_WIDTH, 36, {fill: bands[i]});
        painter.rect(x + RESISTOR_BAND_WIDTH / 2, -18, 1, 36, {fill: black(0.16)});
      });
      // Its ends turn away from the light too.
      painter.rect(-47, -18, 94, 36, {fill: {
        kind: "linear", x1: -46, y1: 0, x2: 46, y2: 0,
        stops: [{offset: 0, color: black(0.34)}, {offset: 0.12, color: black(0)}, {offset: 0.88, color: black(0)}, {offset: 1, color: black(0.34)}],
      }});
    });
    painter.path(RESISTOR_OUTLINE, {fill: acrossLight(17, light, 0.62), stroke: {paint: "rgba(58,34,10,0.75)", width: 1.6}});
    const y = 8.2 * light.y;
    painter.line([{x: -38, y: y * 1.3}, {x: -30, y: y * 1.3}], {paint: white(0.62), width: 2.4, cap: "round"});
    painter.line([{x: 30, y: y * 1.3}, {x: 38, y: y * 1.3}], {paint: white(0.62), width: 2.4, cap: "round"});
  },
};

// --- Ceramic disc: standing on edge, so seen as thick as it is ---

const CERAMIC_CODE_COLOR = "#3f240c";

function ceramicDisc(def: ComponentDefinition): LeadPart {
  const rx = 46, ry = 37.5 * getComponentBodyAcross(def) / getComponentBodySize(def);
  const outline = `M${-rx} 0A${rx} ${ry} 0 1 1 ${rx} 0A${rx} ${ry} 0 1 1 ${-rx} 0Z`;
  return {
    outline,
    height: 2.2 + CERAMIC_DISC.diameter,
    draw(painter, part, look) {
      const {light} = look;
      painter.path(outline, {fill: "#d98f3d", stroke: {paint: "#7a4413", width: 1.5}});
      painter.group({clip: outline}, () => {
        // Squashed with the disc: its light is a dome's, seen in the disc's own proportions.
        painter.path(outline, {fill: acrossLight(ry, light, 0.4)});
        painter.path(outline, {fill: dome(rx * 1.02, {x: light.x * 0.5, y: light.y * 0.25}, 0.24, 0.42)});
        // The crest its epoxy runs up to, over the disc's edge.
        const y = ry * 0.52 * light.y;
        painter.path(`M-27 ${y}Q0 ${y * 1.5} 27 ${y}Q0 ${y * 0.98} -27 ${y}Z`, {fill: white(0.55)});
      });
      const farads = part.value ? parseComponentValue(part.value, "F") : undefined;
      if (!part.value || farads === undefined || farads <= 0) return;
      const code = getCeramicCapacitorCode(farads) ?? part.value;
      print(painter, look, () => painter.text(code, 0, ry * 0.16, {
        font: {family: "sans", size: ry * 1.06, weight: 700}, color: CERAMIC_CODE_COLOR, align: "center", baseline: "middle", maxWidth: 66,
      }));
    },
  };
}

// --- Electrolytic can: bare aluminium in a printed sleeve, scored on top to vent ---

const SLEEVE = "#2b62a3", SLEEVE_PRINT = "#e6ecf3";
const CAN_RADIUS = 44, CAN_TOP = 33.5;
const at = (r: number, degrees: number): Point => ({x: r * Math.cos(degrees * Math.PI / 180), y: r * Math.sin(degrees * Math.PI / 180)});
const xy = ({x, y}: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const circlePath = (r: number, cx = 0) => `M${cx - r} 0A${r} ${r} 0 1 1 ${cx + r} 0A${r} ${r} 0 1 1 ${cx - r} 0Z`;
const wedge = (r: number, from: number, to: number) => `M0 0L${xy(at(r, from))}A${r} ${r} 0 0 1 ${xy(at(r, to))}Z`;
// The stripe down its negative lead's side (the start dot's), as far as it shows folded over the top.
const STRIPE = `M${xy(at(CAN_RADIUS, 146))}A${CAN_RADIUS} ${CAN_RADIUS} 0 0 1 ${xy(at(CAN_RADIUS, 214))}L${xy(at(CAN_TOP, 214))}A${CAN_TOP} ${CAN_TOP} 0 0 0 ${xy(at(CAN_TOP, 146))}Z`;
const VENT = [-90, 30, 150].map(degrees => `M0 0L${xy(at(24, degrees))}`).join("");

const electrolyticCan = (height: number): LeadPart => ({
  outline: circlePath(CAN_RADIUS),
  height,
  draw(painter, _part, {light}) {
    painter.circle(0, 0, CAN_RADIUS, {fill: SLEEVE});
    painter.path(STRIPE, {fill: SLEEVE_PRINT});
    painter.rect(-42.4, -1.7, 7.4, 3.4, {fill: "#1c3f6c"}, 0.6);
    painter.circle(0, 0, CAN_RADIUS, {fill: sheen(CAN_RADIUS, light, 0.5, 0.5), stroke: {paint: "#0f2747", width: 1.4}});
    // The can's top, faced on a lathe: light and dark fans about its middle.
    painter.circle(0, 0, CAN_TOP, {fill: "#c3cad1"});
    painter.circle(0, 0, CAN_TOP, {fill: sheen(CAN_TOP, light, 0.6, 0.3), stroke: {paint: "rgba(20,38,62,0.75)", width: 1.2}});
    const turn = Math.atan2(light.y, light.x) * 180 / Math.PI;
    for (const side of [0, 180]) {
      painter.path(wedge(CAN_TOP - 1.6, turn + side - 27, turn + side + 27), {fill: white(0.3)});
      painter.path(wedge(CAN_TOP - 1.6, turn + side - 13, turn + side + 13), {fill: white(0.42)});
      painter.path(wedge(CAN_TOP - 1.6, turn + side + 62, turn + side + 104), {fill: black(0.12)});
    }
    painter.circle(0, 0, CAN_TOP - 1.6, {stroke: {paint: white(0.55), width: 1}});
    // The vent's scores, a lit edge along each.
    painter.group({translate: [-light.x * 1.1, -light.y * 1.1]}, () => painter.path(VENT, {stroke: {paint: white(0.85), width: 2.2, cap: "round"}}));
    painter.path(VENT, {stroke: {paint: "rgba(62,71,82,0.8)", width: 1.9, cap: "round"}});
  },
});

// --- Diodes: a moulded DO-41, or the glass DO-35 small signal diodes and zeners come in ---

const MOULDED_OUTLINE = "M-41 -18L41 -18Q46 -18 46 -13L46 13Q46 18 41 18L-41 18Q-46 18 -46 13L-46 -13Q-46 -18 -41 -18Z";
const GLASS_OUTLINE = "M-34 -14.5L34 -14.5C42 -14.5 46 -8 46 0C46 8 42 14.5 34 14.5L-34 14.5C-42 14.5 -46 8 -46 0C-46 -8 -42 -14.5 -34 -14.5Z";

const mouldedDiode: LeadPart = {
  outline: MOULDED_OUTLINE,
  height: 2.7,
  draw(painter, _part, {light}) {
    painter.path(MOULDED_OUTLINE, {fill: "#2c3035"});
    // The band at its cathode, the end dot's lead.
    painter.rect(24, -18, 11, 36, {fill: "#d5dadf"});
    painter.path(MOULDED_OUTLINE, {fill: acrossLight(18, light, 0.38), stroke: {paint: "#0b0d0f", width: 1.6}});
    const y = 10.5 * light.y;
    painter.line([{x: -38, y}, {x: 20, y}], {paint: white(0.2), width: 2, cap: "round"});
  },
};

const glassDiode: LeadPart = {
  outline: GLASS_OUTLINE,
  height: 2.2,
  draw(painter, _part, {light}) {
    painter.path(GLASS_OUTLINE, {fill: "#d8733a"});
    painter.group({clip: GLASS_OUTLINE}, () => {
      // The slugs its leads are welded to, and the die between them, through the glass.
      painter.rect(-46, -8.5, 40, 17, {fill: "#b98d78"}, 3);
      painter.rect(6, -8.5, 40, 17, {fill: "#b98d78"}, 3);
      painter.rect(-6, -7, 12, 14, {fill: "#5b2411"});
      painter.rect(24, -15, 11, 30, {fill: "#17191c"});
    });
    painter.path(GLASS_OUTLINE, {fill: acrossLight(14.5, light, 0.72), stroke: {paint: "#6b2a10", width: 1.5}});
    const y = 7.6 * light.y;
    painter.line([{x: -35, y}, {x: 34, y}], {paint: white(0.78), width: 2.6, cap: "round"});
  },
};

// --- Inductor: enamelled wire wound on a ferrite bobbin ---

const BOBBIN_OUTLINE = "M-43 -17L-31 -17Q-29 -17 -29 -14.5L29 -14.5Q29 -17 31 -17L43 -17Q46 -17 46 -13L46 13Q46 17 43 17L31 17Q29 17 29 14.5"
  + "L-29 14.5Q-29 17 -31 17L-43 17Q-46 17 -46 13L-46 -13Q-46 -17 -43 -17Z";
const TURNS = 10;

const inductor: LeadPart = {
  outline: BOBBIN_OUTLINE,
  height: 3.2,
  draw(painter, _part, {light}) {
    painter.path(BOBBIN_OUTLINE, {fill: "#3a3733"});
    const pitch = 58 / TURNS;
    painter.rect(-29, -14.5, 58, 29, {fill: "#5e2a10"});
    for (let i = 0; i < TURNS; i++) {
      const x = -29 + (i + 0.5) * pitch;
      painter.line([{x: x - 0.9, y: 13}, {x: x + 0.9, y: -13}], {paint: "#c9692f", width: pitch - 1.1, cap: "round"});
      painter.line([{x: x - 1.9, y: 12}, {x: x - 0.1, y: -12}], {paint: "rgba(255,206,160,0.75)", width: 1.1, cap: "round"});
    }
    painter.path(BOBBIN_OUTLINE, {fill: acrossLight(17, light, 0.5), stroke: {paint: "#12100e", width: 1.6}});
    painter.rect(-29.8, -15, 1.6, 30, {fill: black(0.5)});
    painter.rect(28.2, -15, 1.6, 30, {fill: black(0.5)});
  },
};

// --- LED: a lens of tinted epoxy on its flange, cut flat at the cathode, the frame showing through ---

const LED_OUTLINE = "M-44 -26.53A48 48 0 1 1 -44 26.53Z";
// Light along the flange's edge, round to where it's cut.
const LED_RIM = "M-37 -25.6A45.4 45.4 0 1 1 -37 25.6";
const LENS_X = -4, LENS_RADIUS = 39.5;
const CLEAR_EPOXY = "#dbe5ee";
const RGB_LIGHTS = [["239,68,68", -90], ["34,197,94", 30], ["59,130,246", 150]] as const;

const led: LeadPart = {
  outline: LED_OUTLINE,
  height: 8.6,
  draw(painter, {color}, {light}) {
    const rgb = color === "rgb";
    const tint = !color || rgb ? CLEAR_EPOXY : ledPaint(color) ?? color;
    painter.path(LED_OUTLINE, {fill: tint});
    painter.path(LED_OUTLINE, {fill: black(0.2), stroke: {paint: black(0.55), width: 1.4}});
    painter.group({translate: [LENS_X, 0]}, () => {
      painter.path(LED_RIM, {stroke: {paint: white(0.34), width: 1.4}});
      painter.circle(0, 0, LENS_RADIUS, {fill: tint, stroke: {paint: black(0.34), width: 1.4}});
      if (rgb) {
        for (const [glow, degrees] of RGB_LIGHTS) {
          const {x, y} = at(17, degrees);
          painter.circle(x, y, 22, {fill: {kind: "radial", cx: x, cy: y, r: 22, stops: [
            {offset: 0, color: `rgba(${glow},0.95)`}, {offset: 0.45, color: `rgba(${glow},0.6)`}, {offset: 1, color: `rgba(${glow},0)`},
          ]}});
        }
      }
      // The anvil holding the die in its cup (the cathode's) and the post beside it, deep in the epoxy.
      painter.path("M-27 -8L-14 -12L9 -11Q13 0 9 11L-14 12L-27 8Z", {fill: black(0.2)});
      painter.path("M16 -7L27 -7L27 7L16 7Z", {fill: black(0.2)});
      painter.circle(-2, 0, 10.5, {fill: black(0.12), stroke: {paint: white(0.35), width: 1.2}});
      painter.line([{x: -2, y: 0}, {x: 21, y: -1.5}], {paint: white(0.5), width: 1});
      // Light gathers in the lens and falls away round its edge.
      painter.circle(0, 0, LENS_RADIUS, {fill: {kind: "radial", cx: 0, cy: 0, r: LENS_RADIUS, stops: [
        {offset: 0, color: white(0.6)}, {offset: 0.22, color: white(0.3)}, {offset: 0.6, color: white(0.02)}, {offset: 0.62, color: black(0)}, {offset: 1, color: black(0.34)},
      ]}});
      painter.circle(-2, 0, 3.4, {fill: white(0.9)});
      // The window it's lit by, on its dome, and the light that went through it at the far side.
      painter.group({rotate: Math.atan2(light.y, light.x) + Math.PI / 2}, () => {
        painter.path("M-19 -21A28.5 28.5 0 0 1 19 -21A40 40 0 0 0 -19 -21Z", {fill: white(0.35)});
        painter.path("M-15 -20.5C-9 -29.5 9 -29.5 15 -20.5C8 -24 -8 -24 -15 -20.5Z", {fill: white(0.92)});
        painter.path("M-20 27A33.6 33.6 0 0 0 20 27A46 46 0 0 1 -20 27Z", {fill: white(0.42)});
      });
    });
  },
};

// --- Which part looks like what ---

export function leadPartFor(def: ComponentDefinition, value?: string): LeadPart | undefined {
  if (def.can) return electrolyticCan(def.can.height);
  if (def.led) return led;
  switch (def.symbol) {
    case "resistor": return resistor;
    case "capacitor": return ceramicDisc(def);
    case "inductor": return inductor;
    case "diode": return isGlassDiode(value) ? glassDiode : mouldedDiode;
    default: return undefined;
  }
}
