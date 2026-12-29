import type {SimulationFrame} from "../simulation";
import {css, type Rgb, type VoltageScale, voltageColor} from "./colors";
import {dotStrength, type Flow} from "./flow";
import type {SceneConductor, SimulationScene} from "./scene";
import type {Surface} from "./surface";

// The metal: each net in its voltage's colour, and the current in it as dots on their way.

const HALO = 11;

function trace(ctx: CanvasRenderingContext2D, {points}: SceneConductor) {
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
}

// Every net's stretches of one width, that show.
function byNet(scene: SimulationScene, surface: Surface, takes: (conductor: SceneConductor) => boolean): Map<string, SceneConductor[]> {
  const groups = new Map<string, SceneConductor[]>();
  for (const conductor of scene.conductors) {
    if (!takes(conductor) || !surface.shows(conductor.box, conductor.width + HALO)) continue;
    const key = `${conductor.net}:${conductor.width}`;
    const group = groups.get(key);
    if (group) group.push(conductor);
    else groups.set(key, [conductor]);
  }
  return groups;
}

/** Each net in its voltage's colour. `lit`: one to show brighter than the rest. */
export function drawVoltages(surface: Surface, scene: SimulationScene, frame: SimulationFrame, scale: VoltageScale, lit?: number) {
  const {marks} = surface.canvases;
  const colorOf = (net: number) => voltageColor(frame.volts[net], scale);
  if (scene.source === "schematic") {
    for (const [, group] of byNet(scene, surface, ({kind}) => kind === "wire")) {
      const {net} = group[0];
      marks.beginPath();
      for (const conductor of group) trace(marks, conductor);
      marks.strokeStyle = css(colorOf(net), net === lit ? 0.5 : 0.2);
      marks.lineWidth = net === lit ? 11 : 7;
      marks.stroke();
      marks.strokeStyle = css(colorOf(net));
      marks.lineWidth = 2.6;
      marks.stroke();
    }
    return;
  }
  // Strips are part of the board: tinted, not outlined.
  for (const [, group] of byNet(scene, surface, ({kind}) => kind === "strip")) {
    const {net, width} = group[0];
    marks.beginPath();
    for (const conductor of group) trace(marks, conductor);
    marks.strokeStyle = css(colorOf(net), net === lit ? 0.6 : 0.34);
    marks.lineWidth = width;
    marks.stroke();
  }
  // Wires glow round their edges, and keep their own colours: what's dimmed is taken off them again.
  const wires = byNet(scene, surface, ({kind}) => kind === "wire" || kind === "solder");
  for (const [, group] of wires) {
    const {net, width} = group[0];
    marks.beginPath();
    for (const conductor of group) trace(marks, conductor);
    marks.strokeStyle = css(colorOf(net), net === lit ? 0.45 : 0.26);
    marks.lineWidth = width + (net === lit ? 22 : HALO + 6);
    marks.stroke();
    marks.strokeStyle = css(colorOf(net), 0.9);
    marks.lineWidth = width + 7;
    marks.stroke();
  }
  marks.globalCompositeOperation = "destination-out";
  marks.strokeStyle = "#000";
  for (const [, group] of wires) {
    marks.beginPath();
    for (const conductor of group) trace(marks, conductor);
    marks.lineWidth = group[0].width;
    marks.stroke();
  }
  marks.globalCompositeOperation = "source-over";
}

/** A ring in its voltage's colour round every pin that's on a net (below 0: there's nothing on it). */
export function drawPins(surface: Surface, scene: SimulationScene, nets: number[][], frame: SimulationFrame, scale: VoltageScale) {
  if (scene.source === "schematic") return;
  const {marks} = surface.canvases;
  const paths = new Map<number, {x: number; y: number}[]>();
  scene.parts.forEach(({pins}, i) => pins.forEach((pin, k) => {
    const net = nets[i][k];
    if (net < 0 || !surface.shows({x: pin.x, y: pin.y, w: 0, h: 0}, 20)) return;
    const list = paths.get(net);
    if (list) list.push(pin);
    else paths.set(net, [pin]);
  }));
  marks.lineWidth = 3.5;
  for (const [net, pins] of paths) {
    marks.beginPath();
    for (const {x, y} of pins) {
      marks.moveTo(x + 9.5, y);
      marks.arc(x, y, 9.5, 0, 2 * Math.PI);
    }
    marks.strokeStyle = css(voltageColor(frame.volts[net], scale), 0.95);
    marks.stroke();
  }
}

// --- The dots ---

export interface DotStyle {
  color: Rgb;
  edge: Rgb;
  size: number;
}

/** How far apart the dots of a picture are, in its px. */
export const dotSpacing = (scene: SimulationScene) => scene.source === "schematic" ? 20 : 25;

const LEVELS = 4;

export function drawDots(surface: Surface, scene: SimulationScene, flow: Flow, {color, edge, size}: DotStyle) {
  const {marks} = surface.canvases;
  const spacing = dotSpacing(scene);
  // Every dot as plain as its current is strong, a few strengths each drawn at once.
  const places: number[][] = Array.from({length: LEVELS}, () => []);
  const inside: number[][] = Array.from({length: LEVELS}, () => []);
  for (const conductor of scene.conductors) {
    const strength = dotStrength(flow.amps[conductor.chain]);
    if (!strength || !surface.shows(conductor.box, 10)) continue;
    const level = Math.min(LEVELS - 1, Math.floor(strength * LEVELS));
    // Through a part, under its body's skin: fainter.
    walk(conductor, flow.travelled[conductor.chain], spacing, conductor.kind === "part" ? inside[level] : places[level]);
  }
  // Never smaller than can be seen, however far out it's zoomed.
  const least = 1.5 / surface.zoom;
  const paint = (levels: number[][], share: number) => levels.forEach((list, level) => {
    if (!list.length) return;
    const strength = (level + 1) / LEVELS;
    const radius = Math.max(least, size * (0.72 + 0.4 * strength));
    for (const [grow, rgb, alpha] of [[1.5, edge, 0.5], [0, color, 1]] as const) {
      marks.beginPath();
      for (let i = 0; i < list.length; i += 2) {
        marks.moveTo(list[i] + radius + grow, list[i + 1]);
        marks.arc(list[i], list[i + 1], radius + grow, 0, 2 * Math.PI);
      }
      marks.fillStyle = css(rgb, alpha * (0.35 + 0.65 * strength) * share);
      marks.fill();
    }
  });
  paint(places, 1);
  paint(inside, 0.5);
}

// The dots on one stretch: where its chain's row of them, moved so far on, falls on it.
function walk({points, lengths, length, along}: SceneConductor, travelled: number, spacing: number, into: number[]) {
  let at = (((travelled - along) % spacing) + spacing) % spacing;
  for (let i = 1; i < points.length && at < length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const leg = lengths[i] - lengths[i - 1];
    for (; at < lengths[i]; at += spacing) {
      const share = (at - lengths[i - 1]) / leg;
      into.push(a.x + (b.x - a.x) * share, a.y + (b.y - a.y) * share);
    }
  }
}
