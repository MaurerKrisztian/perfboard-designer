import {ComponentDefinition, getComponentBodyAcross, getComponentBodySize} from "../../parts/component-definitions";
import {Point} from "../painter/painter";

// Where a flexible-lead part's artwork is, in its own frame: rotated so the span runs along +x
// from its first lead (origin) to its second. Shared by the drawing and the editor's hit test
// (PlacedStandardComponent.containsPoint), so they always agree on where the part is.
//
// The body's box is a fixed square (or one squashed across the leads, bodyAcrossSize) whatever the
// hole-to-hole distance, and the leads stretch to fill the rest; but a part lying along its leads
// (a resistor, a diode) is drawn up to its longest where there's room, since its real body is longer
// still. Bodies are deliberately larger than one grid step, so on short spans they cover the holes
// they sit between and no lead is drawn at all.
export interface StandardPartSpan {
  length: number;
  angle: number;
  // The body's box along the leads, and across them: the same, but for one squashed to the part's
  // thickness (bodyAcrossSize).
  bodySize: number;
  bodyAcross: number;
  bodyStart: number;
  bodyEnd: number;
}

// An axial part's longest body, and the least lead it leaves showing at each end. Where it's longest
// (from holes three apart on) it covers the same holes as at its shortest.
const AXIAL_LONGEST = 88;
const AXIAL_LEAD = 30;

function bodySizeOver(length: number, def: ComponentDefinition): number {
  const size = getComponentBodySize(def);
  return def.bodySize === undefined ? Math.max(size, Math.min(AXIAL_LONGEST, length - 2 * AXIAL_LEAD)) : size;
}

export function standardPartSpan(from: Point, to: Point, def: ComponentDefinition): StandardPartSpan {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);
  const bodySize = bodySizeOver(length, def);
  const bodyStart = (length - bodySize) / 2;
  return {length, angle, bodySize, bodyAcross: getComponentBodyAcross(def) * bodySize / getComponentBodySize(def), bodyStart, bodyEnd: bodyStart + bodySize};
}
