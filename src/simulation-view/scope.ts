import {columns, quantity, type Trace, valueAt} from "../simulation";
import {css, type Rgb, rgbOf} from "./colors";

// Draws the scope: traces of voltages and currents over time, on one scale together or each on a lane
// of its own, with lines to read them by and what's under the pointer. Given a canvas and what was
// recorded, it knows of no page.

export interface ScopeTrace {
  trace: Trace;
  color: string;
  unit: "V" | "A";
}

export interface ScopeView {
  // The span of the circuit's time it shows, in s.
  from: number;
  to: number;
  // What its time is counted from: a moment the picture stands still about, else its right edge, now.
  zero?: number;
  // Each trace on a lane of its own, or all on one scale: as they need it, unless it's said.
  apart?: boolean;
  // A time to read them off at, and two to measure between.
  cursor?: number;
  marks?: readonly [number, number];
}

export interface ScopeSize {
  width: number;
  height: number;
  // How many of its pixels make one of the page's.
  ratio: number;
}

/** A strip of the scope with a scale of its own. */
interface Lane {
  traces: number[];
  unit: "V" | "A";
  low: number;
  high: number;
  step: number;
}

// The room for the scale's figures at the left and the time's along the foot, in the page's px.
const GUTTER = 40;
const FOOT = 17;
const TOP = 6;
const RIGHT = 6;
const FONT = "500 10px Barlow, system-ui, sans-serif";
const GRID: Rgb = [165, 180, 171];
const PALE: Rgb = [237, 242, 236];
const INK: Rgb = [8, 14, 12];

// How far apart lines are at the least, across and up.
const COLUMN = 52;
const ROW = 26;
// Traces this much bigger than others can't share a scale with them.
const TOO_FAR_APART = 8;

/** The round number (1, 2 or 5 and noughts) at or above a value. */
export function roundUp(value: number): number {
  const decade = 10 ** Math.floor(Math.log10(value));
  const digit = value / decade;
  return (digit <= 1.0001 ? 1 : digit <= 2.0001 ? 2 : digit <= 5.0001 ? 5 : 10) * decade;
}

/** The last time before `before` that a trace rose past `level`, having been under it by `past`; or, with a
 *  `calm`, that it did so first after that long without moving through it: where a burst starts. */
export function lastRise({times, values}: Trace, level: number, past: number, before: number, calm = 0): number | undefined {
  let i = times.length - 1;
  while (i > 0 && times[i] > before) i--;
  let crossed: number | undefined;
  if (calm) {
    // The last time it moved through it, either way, going back.
    let moved: number | undefined;
    for (; i > 0; i--) {
      if ((values[i] >= level) === (values[i - 1] >= level)) continue;
      if (moved !== undefined && moved - times[i] > calm) return moved;
      moved = times[i - 1];
    }
    return undefined;
  }
  for (; i > 0; i--) {
    if (values[i] >= level && values[i - 1] < level) {
      const share = (level - values[i - 1]) / (values[i] - values[i - 1]);
      crossed = times[i - 1] + share * (times[i] - times[i - 1]);
    }
    if (crossed !== undefined && values[i - 1] <= level - past) return crossed;
    // It only touched the level and went on above it.
    if (values[i - 1] >= level + past) crossed = undefined;
  }
  return undefined;
}

export class ScopePicture {
  private lanes: Lane[] = [];

  /** Where in time a place across the picture is, in the page's px, and the other way round. */
  static timeAt(view: Pick<ScopeView, "from" | "to">, width: number, x: number): number {
    const across = Math.max(1, width - GUTTER - RIGHT);
    return view.from + Math.max(0, Math.min(1, (x - GUTTER) / across)) * (view.to - view.from);
  }

  paint(ctx: CanvasRenderingContext2D, {width, height, ratio}: ScopeSize, traces: ScopeTrace[], view: ScopeView) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = scaled(FONT, ratio);
    ctx.lineJoin = "round";
    const left = Math.round(GUTTER * ratio), top = TOP * ratio;
    const across = Math.max(1, Math.round(width - left - RIGHT * ratio)), down = Math.max(1, height - top - FOOT * ratio);
    const columnsOf = traces.map(({trace}) => columns(trace, view.from, view.to, across));
    const ranges = columnsOf.map(({least, most}) => ends(least, most));
    this.lanes = this.laid(traces, ranges, view.apart, down / ratio);
    const gap = 8 * ratio;
    const each = (down - gap * (this.lanes.length - 1)) / Math.max(1, this.lanes.length);

    this.times(ctx, view, {left, top, across, down, ratio});
    this.lanes.forEach((lane, i) => {
      const box = {left, top: top + i * (each + gap), across, down: each, ratio};
      this.scale(ctx, lane, box);
      const y = (value: number) => box.top + box.down * (1 - (value - lane.low) / (lane.high - lane.low));
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, box.top - 2 * ratio, across, each + 4 * ratio);
      ctx.clip();
      // The first on top: it's the one the picture keeps still by.
      for (const index of [...lane.traces].reverse()) line(ctx, columnsOf[index], left, y, rgbOf(traces[index].color), ratio);
      ctx.restore();
      if (view.cursor !== undefined) this.readings(ctx, lane, traces, view, view.cursor, box, y);
    });
    this.marked(ctx, view, {left, top, across, down, ratio});
  }

  // --- What's on which lane, and its scale ---

  private laid(traces: ScopeTrace[], ranges: ([number, number] | undefined)[], apart: boolean | undefined, down: number): Lane[] {
    const swings = ranges.flatMap(range => range ? [Math.max(1e-9, Math.max(range[1], 0) - Math.min(range[0], 0))] : []);
    const tooFarApart = swings.length > 1 && Math.max(...swings) > TOO_FAR_APART * Math.min(...swings);
    const units = Array.from(new Set(traces.map(({unit}) => unit)));
    const groups = !traces.length ? [[]] : apart ?? tooFarApart ? traces.map((_, i) => [i]) : units.map(unit => traces.flatMap((trace, i) => trace.unit === unit ? [i] : []));
    const each = down / groups.length;
    return groups.map((group, i) => {
      const unit = group.length ? traces[group[0]].unit : "V";
      const inIt = group.flatMap(index => ranges[index] ? [ranges[index] as [number, number]] : []);
      const least = Math.min(0, ...inIt.map(([low]) => low)), most = Math.max(0, ...inIt.map(([, high]) => high));
      const before = this.lanes[i];
      // A scale that still fits stays, or the picture would jump about.
      if (before && this.lanes.length === groups.length && before.unit === unit && least >= before.low && most <= before.high && most - least > 0.36 * (before.high - before.low)) {
        return {...before, traces: group};
      }
      return {traces: group, unit, ...rounded(least, most, unit, Math.max(1, Math.min(5, Math.floor(each / ROW))))};
    });
  }

  // --- Lines and figures ---

  private times(ctx: CanvasRenderingContext2D, {from, to, zero}: ScopeView, {left, top, across, down, ratio}: Box) {
    const span = to - from;
    if (!(span > 0)) return;
    const step = roundUp(span / Math.max(2, Math.floor(across / ratio / COLUMN)));
    const origin = zero ?? to;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineWidth = Math.max(1, Math.round(ratio * 0.75));
    for (let n = Math.ceil((from - origin) / step - 1e-6); origin + n * step <= to + step * 1e-6; n++) {
      const x = left + (origin + n * step - from) / span * across;
      ctx.strokeStyle = css(GRID, n === 0 && zero !== undefined ? 0.34 : 0.12);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + down);
      ctx.stroke();
      const text = n === 0 ? zero === undefined ? "now" : "0" : `${n < 0 ? "−" : ""}${quantity(Math.abs(n) * step, "s", 2)}`;
      const half = ctx.measureText(text).width / 2;
      ctx.fillStyle = css(GRID, 0.62);
      ctx.fillText(text, Math.max(half, Math.min(left + across + RIGHT * ratio - half, x)), top + down + 12.5 * ratio);
    }
  }

  private scale(ctx: CanvasRenderingContext2D, {low, high, step, unit}: Lane, {left, top, across, down, ratio}: Box) {
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(1, Math.round(ratio * 0.75));
    const count = Math.round((high - low) / step);
    const everyOther = down / ratio / Math.max(1, count) < 15 ? 2 : 1;
    for (let n = 0; n <= count; n++) {
      const value = low + n * step;
      const isZero = Math.abs(value) < step * 1e-6;
      const y = Math.round(top + down * (1 - n / count)) + 0.5;
      ctx.strokeStyle = css(GRID, isZero ? 0.34 : 0.12);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + across, y);
      ctx.stroke();
      if (n % everyOther && !isZero) continue;
      ctx.fillStyle = css(GRID, isZero ? 0.85 : 0.62);
      ctx.fillText(isZero ? `0 ${unit}` : quantity(value, unit, 3).replace("-", "−"), left - 5 * ratio, Math.max(top + 4 * ratio, Math.min(top + down - 1 * ratio, y)));
    }
  }

  // --- Reading it off ---

  private readings(ctx: CanvasRenderingContext2D, lane: Lane, traces: ScopeTrace[], view: ScopeView, time: number, box: Box, y: (value: number) => number) {
    const {left, top, across, down, ratio} = box;
    const x = left + (time - view.from) / (view.to - view.from) * across;
    if (x < left - 1 || x > left + across + 1) return;
    ctx.strokeStyle = css(PALE, 0.5);
    ctx.lineWidth = ratio;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, top + down);
    ctx.stroke();
    ctx.textBaseline = "middle";
    ctx.font = scaled("600 10.5px Barlow, system-ui, sans-serif", ratio);
    const nothing = 5e-4 * (lane.high - lane.low);
    const tags = lane.traces.flatMap(index => {
      const {trace, color, unit} = traces[index];
      const value = valueAt(trace, time);
      return Number.isFinite(value) ? [{color: rgbOf(color), text: quantity(Math.abs(value) < nothing ? 0 : value, unit).replace("-", "−"), at: y(value), y: y(value)}] : [];
    }).sort((a, b) => a.y - b.y);
    // Its figures keep off each other, and inside the lane.
    const high = 15 * ratio;
    for (let i = 1; i < tags.length; i++) tags[i].y = Math.max(tags[i].y, tags[i - 1].y + high);
    const over = (tags[tags.length - 1]?.y ?? 0) + high / 2 - (top + down);
    if (over > 0) for (let i = tags.length - 1, limit = top + down - high / 2; i >= 0; i--, limit -= high) tags[i].y = Math.min(tags[i].y, limit);
    for (const {color, text, at, y: middle} of tags) {
      const w = ctx.measureText(text).width + 9 * ratio;
      const onLeft = x + w + 8 * ratio > left + across;
      const from = onLeft ? x - w - 7 * ratio : x + 7 * ratio;
      ctx.beginPath();
      ctx.arc(x, at, 3 * ratio, 0, 2 * Math.PI);
      ctx.fillStyle = css(color);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(from, Math.max(top, middle - high / 2), w, high - ratio, 4 * ratio);
      ctx.fillStyle = css(INK, 0.86);
      ctx.fill();
      ctx.fillStyle = css(color);
      ctx.textAlign = "left";
      ctx.fillText(text, from + 4.5 * ratio, Math.max(top, middle - high / 2) + high / 2);
    }
    ctx.font = scaled(FONT, ratio);
  }

  private marked(ctx: CanvasRenderingContext2D, {marks, from, to}: ScopeView, {left, top, across, down, ratio}: Box) {
    if (!marks) return;
    const [a, b] = [...marks].sort((one, other) => one - other).map(time => left + Math.max(0, Math.min(1, (time - from) / (to - from))) * across);
    ctx.fillStyle = css(PALE, 0.09);
    ctx.fillRect(a, top, b - a, down);
    ctx.strokeStyle = css(PALE, 0.55);
    ctx.lineWidth = ratio;
    ctx.setLineDash([4 * ratio, 3 * ratio]);
    ctx.beginPath();
    for (const x of [a, b]) {
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + down);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

interface Box {
  left: number;
  top: number;
  across: number;
  down: number;
  ratio: number;
}

const scaled = (font: string, ratio: number) => font.replace(/([\d.]+)px/, (_, size: string) => `${Number(size) * ratio}px`);

function ends(least: Float64Array, most: Float64Array): [number, number] | undefined {
  let low = Infinity, high = -Infinity;
  for (let i = 0; i < least.length; i++) {
    if (least[i] < low) low = least[i];
    if (most[i] > high) high = most[i];
  }
  return low <= high ? [low, high] : undefined;
}

// A scale from a round number to a round number, `rows` lines or fewer.
function rounded(least: number, most: number, unit: "V" | "A", rows: number): Pick<Lane, "low" | "high" | "step"> {
  // One that's next to nothing all along is a line at 0, not what's left over in the sums drawn large.
  const nothing = unit === "V" ? 1e-3 : 1e-7;
  const span = most - least < nothing ? unit === "V" ? 1 : 1e-3 : (most - least) * 1.04;
  let step = roundUp(span / rows);
  for (;;) {
    const low = Math.floor(least / step + 0.02) * step, high = Math.max(low + step, Math.ceil(most / step - 0.02) * step);
    if (Math.round((high - low) / step) <= rows + 1) return {low, high, step};
    step = roundUp(step * 1.5);
  }
}

// A trace, from the least to the most it was in each column: a slow one is a line, a fast one a band.
function line(ctx: CanvasRenderingContext2D, {least, most}: {least: Float64Array; most: Float64Array}, left: number, y: (value: number) => number, color: Rgb, ratio: number) {
  ctx.beginPath();
  let drawing = false;
  for (let i = 0; i < least.length; i++) {
    if (!(least[i] <= most[i])) {
      drawing = false;
      continue;
    }
    const x = left + i + 0.5, low = y(least[i]), high = y(most[i]);
    if (!drawing) ctx.moveTo(x, low);
    drawing = true;
    ctx.lineTo(x, low);
    if (low - high > 0.4) ctx.lineTo(x, high);
  }
  ctx.strokeStyle = css(color, 0.22);
  ctx.lineWidth = 5 * ratio;
  ctx.stroke();
  ctx.strokeStyle = css(color);
  ctx.lineWidth = 1.6 * ratio;
  ctx.stroke();
}
