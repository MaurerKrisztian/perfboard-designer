import {Painter, PathData, Point} from "../painter/painter";
import {SELECTION_COLOR} from "../palette";
import {black} from "./shading";

// What sets a part off from what it stands on: the shadow it throws, and the outline round it while
// it's selected. Both follow the body's own edge.

export interface Silhouette {
  // The body's edge as path data, in its own frame.
  outline: PathData;
  // Where that frame is on the board: its origin (drawing px), its turn (radians) and how many px one
  // of its units is.
  at: Point;
  angle: number;
  scale: number;
  // How far the body stands off the board, in mm.
  height: number;
}

// The copies a shadow's soft edge is made of, each a step further from the light, and how dark each is.
const STEPS = 4;
const STEP_DARKNESS = 0.11;
// How far a shadow reaches from under a body `height` mm tall, in drawing px: a low part's barely
// shows, and a tall one's stops short of hiding its neighbours' holes.
const reachOf = (height: number) => Math.min(12, 3 + height * 0.62);

/** The shadow a body throws, away from the light (shading.ts) whichever way it's turned. Painted from a
 *  few see-through copies of its edge: a blur would have to be done again at every redraw. */
export function drawShadow(painter: Painter, {outline, at, angle, scale, height}: Silhouette) {
  const reach = reachOf(height);
  for (let i = 1; i <= STEPS; i++) {
    const along = reach * i / STEPS;
    painter.group({translate: [at.x + along * 0.5, at.y + along * 0.86], rotate: angle, scale}, () => {
      painter.path(outline, {fill: black(STEP_DARKNESS)});
    });
  }
}

// How far a selected part's outline stands out from its edge, and the glow round that, in drawing px.
const SELECTED_EDGE = 3;
const SELECTED_GLOW = 8;

/** Behind a selected part's body: a blue edge all round it, and a glow. Only as wide as it takes to see,
 *  so on a crowded board what's round the part stays readable. */
export function drawSelectedEdge(painter: Painter, {outline, at, angle, scale}: Omit<Silhouette, "height">) {
  painter.group({translate: [at.x, at.y], rotate: angle, scale}, () => {
    painter.path(outline, {stroke: {paint: "rgba(56,189,248,0.32)", width: 2 * SELECTED_GLOW / scale, join: "round"}});
    painter.path(outline, {stroke: {paint: SELECTION_COLOR, width: 2 * SELECTED_EDGE / scale, join: "round"}});
  });
}
