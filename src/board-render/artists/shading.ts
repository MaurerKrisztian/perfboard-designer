import {LinearGradient, Point, RadialGradient} from "../painter/painter";

// Light on the parts the board draws in code: every one lit from the board's top left, whichever way
// it's turned, by see-through white and black laid over its own colours. So any colour a file gives a
// part is shaded right, without working out lighter and darker ones.

export const white = (opacity: number) => `rgba(255,255,255,${opacity})`;
export const black = (opacity: number) => `rgba(0,0,0,${opacity})`;

// The way to the light on the board, one long.
const LIGHT: Point = {x: -0.45, y: -0.893};

/** The way to the light in the frame of something turned by `angle` (radians). */
export function lightFor(angle: number): Point {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return {x: LIGHT.x * cos + LIGHT.y * sin, y: LIGHT.y * cos - LIGHT.x * sin};
}

/** Over a round body lying along x, `half` from its middle to its edge: a bright line along its lit
 *  side, `shine` strong, its edges falling away. */
export function acrossLight(half: number, light: Point, shine: number): LinearGradient {
  const crest = (light.y * 0.46 + 1) / 2;
  const edge = (side: 1 | -1) => black(0.36 - 0.24 * light.y * side);
  return {kind: "linear", x1: 0, y1: -half, x2: 0, y2: half, stops: [
    {offset: 0, color: edge(-1)},
    {offset: crest * 0.42, color: black(0)}, {offset: crest * 0.42, color: white(0)},
    {offset: crest, color: white(shine)},
    {offset: crest + (1 - crest) * 0.22, color: white(shine * 0.3)},
    {offset: crest + (1 - crest) * 0.42, color: white(0)}, {offset: crest + (1 - crest) * 0.42, color: black(0)},
    {offset: 1, color: edge(1)},
  ]};
}

/** Over a flat round top (or the rolled edge round it): bright on its lit side, dark on the other. */
export function sheen(r: number, light: Point, bright: number, dark: number): LinearGradient {
  return {kind: "linear", x1: light.x * r, y1: light.y * r, x2: -light.x * r, y2: -light.y * r, stops: [
    {offset: 0, color: white(bright)}, {offset: 0.48, color: white(0)}, {offset: 0.48, color: black(0)}, {offset: 1, color: black(dark)},
  ]};
}

/** Over a dome: brightest `toward` its lit side (in shares of its radius), dark round its edge. */
export function dome(r: number, toward: Point, bright: number, dark: number): RadialGradient {
  return {kind: "radial", cx: toward.x * r, cy: toward.y * r, r: r * 1.35, stops: [
    {offset: 0, color: white(bright)}, {offset: 0.4, color: white(0)}, {offset: 0.4, color: black(0)}, {offset: 1, color: black(dark)},
  ]};
}
