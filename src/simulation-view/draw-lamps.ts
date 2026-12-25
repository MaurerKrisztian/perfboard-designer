import {css, mix, type Rgb} from "./colors";
import type {SceneLamp} from "./places";
import type {Surface} from "./surface";

// The lights: an LED's lens lit from inside and its light on what's round it, a digit's segments.

const WHITE: Rgb = [255, 255, 255];
const UNLIT: Rgb = [58, 32, 36];
const DARK: Rgb = [6, 10, 12];

/** How bright a lamp is, and its colour: its lights', mixed. */
export function shineOf(lamp: SceneLamp, colors: Rgb[], lights: ArrayLike<number>): {level: number; color: Rgb} {
  let level = 0;
  let r = 0, g = 0, b = 0;
  for (const i of lamp.lights) {
    const bright = Math.max(0, lights[i]);
    level = Math.max(level, bright);
    r += colors[i][0] * bright;
    g += colors[i][1] * bright;
    b += colors[i][2] * bright;
  }
  const most = Math.max(r, g, b);
  if (most <= 0) return {level: 0, color: colors[lamp.lights[0]]};
  const full = Math.max(...lamp.lights.map(i => Math.max(...colors[i])));
  return {level: Math.min(1.3, level), color: [r * full / most, g * full / most, b * full / most]};
}

/** `drawn`: the picture shows them lit already, as a display's segments are, so an unlit one is covered. */
export function drawLamps(surface: Surface, lamps: SceneLamp[], colors: Rgb[], lights: ArrayLike<number>, paper: boolean) {
  const {marks, light} = surface.canvases;
  light.globalCompositeOperation = "lighter";
  for (const lamp of lamps) {
    const {at, radius, bar} = lamp;
    if (!surface.shows({x: at.x, y: at.y, w: 0, h: 0}, radius * 6)) continue;
    const {level, color} = shineOf(lamp, colors, lights);
    const lit = Math.min(1, level);
    if (bar) {
      marks.beginPath();
      marks.moveTo(bar.from.x, bar.from.y);
      marks.lineTo(bar.to.x, bar.to.y);
      marks.strokeStyle = css(UNLIT);
      marks.lineWidth = bar.width + 3;
      marks.stroke();
      if (lit > 0.01) {
        marks.strokeStyle = css(color, lit);
        marks.lineWidth = bar.width;
        marks.stroke();
        marks.strokeStyle = css(mix(color, WHITE, 0.65), lit * 0.8);
        marks.lineWidth = bar.width * 0.4;
        marks.stroke();
      }
    } else {
      // Unlit, a lens looks dark beside one that isn't.
      marks.beginPath();
      marks.arc(at.x, at.y, radius, 0, 2 * Math.PI);
      marks.fillStyle = css(DARK, 0.38 * (1 - lit));
      marks.fill();
      if (lit > 0.01) {
        const glass = marks.createRadialGradient(at.x, at.y, 0, at.x, at.y, radius);
        glass.addColorStop(0, css(mix(color, WHITE, 0.55 + 0.4 * lit), Math.min(1, 0.35 + lit)));
        glass.addColorStop(0.42, css(mix(color, WHITE, 0.28 * lit), Math.min(1, 0.2 + 0.85 * lit)));
        glass.addColorStop(1, css(color, 0.75 * lit));
        marks.fillStyle = glass;
        marks.fill();
      }
    }
    if (level <= 0.01) continue;
    const reach = radius * (bar ? 2 : 2.6 + 2.8 * level);
    const glow = light.createRadialGradient(at.x, at.y, 0, at.x, at.y, reach);
    const strong = (bar ? 0.45 : 0.95) * Math.min(1, level) * (paper ? 0.5 : 1);
    glow.addColorStop(0, css(color, strong));
    glow.addColorStop(0.22, css(color, strong * 0.62));
    glow.addColorStop(0.5, css(color, strong * 0.22));
    glow.addColorStop(0.75, css(color, strong * 0.06));
    glow.addColorStop(1, css(color, 0));
    light.fillStyle = glow;
    light.fillRect(at.x - reach, at.y - reach, 2 * reach, 2 * reach);
  }
  light.globalCompositeOperation = "source-over";
}
