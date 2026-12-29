import {blockAt, dotAt, type ScreenLook} from "../parts/screens";
import type {ScreenPicture} from "../simulation";
import {css, mix, type Rgb, rgbOf} from "./colors";
import type {SceneScreen} from "./places";
import type {Surface} from "./surface";

// What the displays show, dot by dot on their glass, over what their picture has on it.

/** How big a display is, in dots. */
export interface ScreenSize {
  columns: number;
  rows: number;
}

// Less than this many px apart, and dots side by side are drawn as one.
const APART = 2.6;

/** Draws a display's glass and what's on it, on a canvas that's in mm from the glass's corner. `light`: how
 *  bright it is behind it, from 0 to 1; `scale`: how many of the canvas's own px a mm takes. */
export function drawScreen(ctx: CanvasRenderingContext2D, look: ScreenLook, {columns, rows}: ScreenSize, dots: ArrayLike<number>, light: number, scale: number) {
  const {width, height, step, size, block, unlit} = look;
  const shade = (color: string, without?: string): Rgb => without ? mix(rgbOf(without), rgbOf(color), Math.min(1, light)) : rgbOf(color);
  ctx.fillStyle = css(shade(look.glass, unlit?.glass));
  ctx.fillRect(0, 0, width, height);
  if (block) {
    ctx.fillStyle = css(shade(block.color, unlit?.block));
    for (let row = 0; row < rows / block.rows; row++) for (let column = 0; column < columns / block.columns; column++) ctx.fillRect(...blockAt(look, column, row));
  }
  const apart = step * scale >= APART;
  look.dots.forEach(({from, color}, i) => {
    const to = Math.min(rows, look.dots[i + 1]?.from ?? rows);
    const levels = new Set<number>();
    for (let at = from * columns; at < to * columns; at++) levels.add(dots[at]);
    for (const level of levels) {
      if (!level) continue;
      ctx.beginPath();
      for (let row = from; row < to; row++) {
        for (let column = 0; column < columns; column++) {
          if (dots[row * columns + column] !== level) continue;
          const start = column;
          if (!apart) while (column + 1 < columns && (!block || (column + 1) % block.columns) && dots[row * columns + column + 1] === level) column++;
          const [x, y] = dotAt(look, start, row);
          ctx.rect(x, y, apart ? size : (column - start + 1) * step, apart ? size : step);
        }
      }
      ctx.fillStyle = css(shade(color, unlit?.dots), level / 255);
      ctx.fill();
    }
  });
}

/** How much of a display's light there is, from 0 to 1, and its colour: what falls on what's round it. */
function glowOf({glass, dots: colors, unlit}: ScreenLook, {columns, rows}: ScreenSize, dots: ArrayLike<number>, light: number): {level: number; color: Rgb} {
  if (unlit) return {level: 0.8 * light, color: rgbOf(glass)};
  let sum = 0, r = 0, g = 0, b = 0;
  colors.forEach(({from, color}, i) => {
    const own = rgbOf(color), to = Math.min(rows, colors[i + 1]?.from ?? rows) * columns;
    let lit = 0;
    for (let at = from * columns; at < to; at++) lit += dots[at];
    sum += lit;
    r += own[0] * lit;
    g += own[1] * lit;
    b += own[2] * lit;
  });
  return {level: Math.min(1, (sum / 255 / columns / rows) ** 0.5), color: sum ? [r / sum, g / sum, b / sum] : [0, 0, 0]};
}

export function drawScreens(surface: Surface, screens: SceneScreen[], sizes: readonly ScreenSize[], pictures: readonly ScreenPicture[], lights: ArrayLike<number>) {
  const {canvases: {marks, light}, view} = surface;
  for (const {screen, look, at, angle, scale, behind} of screens) {
    const [width, height] = [look.width * scale, look.height * scale];
    const middle = {x: at.x + (width * Math.cos(angle) - height * Math.sin(angle)) / 2, y: at.y + (width * Math.sin(angle) + height * Math.cos(angle)) / 2};
    if (!surface.shows({...middle, w: 0, h: 0}, width)) continue;
    const {dots} = pictures[screen], bright = behind === undefined ? 1 : lights[behind];
    marks.save();
    marks.translate(at.x, at.y);
    marks.rotate(angle);
    marks.scale(scale, scale);
    drawScreen(marks, look, sizes[screen], dots, bright, scale * view.scale);
    marks.restore();
    const {level, color} = glowOf(look, sizes[screen], dots, bright);
    if (level < 0.02) continue;
    // Its light falls a little way round it, and lies over the glass as a haze.
    const reach = height * 1.1;
    light.save();
    light.globalCompositeOperation = "lighter";
    light.translate(middle.x, middle.y);
    light.rotate(angle);
    light.scale(width / height, 1);
    const glow = light.createRadialGradient(0, 0, height * 0.2, 0, 0, reach);
    glow.addColorStop(0, css(color, 0.2 * level));
    glow.addColorStop(0.45, css(color, 0.16 * level));
    glow.addColorStop(1, css(color, 0));
    light.fillStyle = glow;
    light.fillRect(-reach, -reach, 2 * reach, 2 * reach);
    light.restore();
  }
}
