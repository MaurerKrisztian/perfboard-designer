import {GRID_PITCH_PX, gridToPx} from "../../project-file/grid";
import {Painter, Point} from "../painter/painter";
import {LABEL_HALO} from "../palette";
import {Rect} from "./advanced-geometry";

// How near a pin's row the name may come: its pin's own name is printed there.
const PIN_CLEAR = 40;

// A see-through part's name on its body: in the lowest gap between two rows of holes that's inside it,
// so it hides none of them, and clear of its pins' names, or just inside the edge of a body too thin
// to have one.
export function drawGlassName(painter: Painter, name: string, body: Rect, pins: Point[]) {
  if (!name) return;
  // Use more of the gap on large modules, which are often viewed zoomed out.
  const size = Math.min(body.w, body.h) >= 5 * GRID_PITCH_PX ? 16 : 12;
  const fromEdge = size / 2 + 3;
  const font = {family: "sans", size, weight: 700} as const;
  const maxWidth = Math.max(10, body.w - 12);
  const x = body.x + body.w / 2;
  const half = Math.min(painter.measureText(name, font), maxWidth) / 2 + 12;
  const lowest = body.y + body.h - fromEdge;
  const firstGap = gridToPx(0) + GRID_PITCH_PX / 2;
  const isFree = (y: number) => pins.every(pin => Math.abs(pin.y - y) > PIN_CLEAR || Math.abs(pin.x - x) > half);
  const gaps: number[] = [];
  for (let gap = firstGap + Math.floor((lowest - firstGap) / GRID_PITCH_PX) * GRID_PITCH_PX; gap >= body.y + fromEdge; gap -= GRID_PITCH_PX) gaps.push(gap);
  painter.text(name, x, gaps.find(isFree) ?? gaps[0] ?? lowest, {
    font, color: "#e2e8f0", align: "center", baseline: "middle", halo: LABEL_HALO, maxWidth,
  });
}
