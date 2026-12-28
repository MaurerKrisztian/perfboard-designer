import {COMPONENT_DEFINITIONS, ComponentDefinition, getComponentBodySize, getIconFile} from "../../parts/component-definitions";
import {SMD_PACKAGES, SmdPackageId} from "../../parts/smd-packages";
import {GRID_PITCH_PX, gridToPx} from "../../project-file/grid";
import {SvgPainter} from "../painter/svg-painter";
import {PX_PER_MM} from "../palette";
import {drawSmdChip} from "./smd-chip";
import {lightFor} from "./shading";
import {standardArtist} from "./standard-artist";
import {standardPartSpan} from "./standard-geometry";

// The catalog's pictures of the two-lead and surface-mount parts, drawn by the board's own drawing of them,
// so the parts list and the board show the same part. Written to assets/icons/components/ by
// `npm run part-art` (tools/part-art/make.mjs): the board itself needs none of them.

// What each shows for itself: a resistor its bands, a disc its code, an LED its colour.
function example(def: ComponentDefinition): {value?: string; color?: string} {
  if (def.led) return {value: "red", color: "red"};
  if (def.symbol === "resistor") return {value: "4.7k"};
  if (def.symbol === "capacitor") return {value: "100n"};
  return {};
}

// Room round a surface-mount part, in px, and how much of a two-lead one's leads shows, in shares of its body.
const MARGIN = 5;
const LEADS_SHOWN = 0.17;

function iconSvg(def: ComponentDefinition): string {
  const painter = new SvgPainter();
  const entry = {ref: "", definitionId: def.id, from: [0, 0] as [number, number], ...example(def)};
  if (def.smd) {
    const pkg = SMD_PACKAGES[def.smd as SmdPackageId], long = pkg.length * PX_PER_MM, side = long + 2 * MARGIN;
    drawSmdChip(painter, {...entry, to: [1, 0]}, def, pkg, long, {light: lightFor(0)});
    return painter.toSvg(side, side, 1, -MARGIN, -side / 2);
  }
  const holes = Math.ceil(getComponentBodySize(def) / GRID_PITCH_PX) + 1, from = {x: gridToPx(0), y: gridToPx(0)}, to = {x: gridToPx(holes), y: from.y};
  const side = standardPartSpan(from, to, def).bodySize * (1 + 2 * LEADS_SHOWN);
  standardArtist.draw(painter, {...entry, to: [holes, 0]}, {});
  return painter.toSvg(side, side, 1, (from.x + to.x - side) / 2, from.y - side / 2);
}

/** Every one's picture, by the file the catalog shows it from. */
export function leadPartIcons(): Record<string, string> {
  const icons: Record<string, string> = {};
  for (const def of COMPONENT_DEFINITIONS) icons[getIconFile(def)] ??= iconSvg(def);
  return icons;
}
