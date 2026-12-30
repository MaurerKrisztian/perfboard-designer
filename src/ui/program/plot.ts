import {plottedIn, type SerialLine, type SerialLog} from "../../features/simulation/simulation-programs";

// The plotter's curves (SerialPlotter.tsx puts them on the page): the numbers in the lines a program
// prints, each name a curve against the circuit's own time.

/** The curves' colors, in the order their names first come. They're told apart by people who see colors
 *  differently too, on the plot's own dark background: check any other set for both before it goes in. */
export const PLOT_COLORS = ["#d58a2f", "#3f97e8", "#d9558f", "#5f9e1c", "#9a7cf0", "#1aa58f"] as const;

// As many as the monitor keeps lines.
const MOST = 3000;

export interface Curve {
  name: string;
  color: string;
  // A value for each time, nothing where a line said none for it.
  values: (number | undefined)[];
}

export class PlotData {
  readonly times: number[] = [];
  readonly curves: Curve[] = [];
  /** Names there's no color left for: they aren't drawn. */
  readonly others = new Set<string>();
  // The next line to read, by its number since the program was loaded.
  private next = 0;
  private log?: SerialLog;
  private generation?: number;

  /** Reads what's been printed since it last did. */
  read(log: SerialLog | undefined) {
    if (log !== this.log || log?.generation !== this.generation) {
      this.log = log;
      this.generation = log?.generation;
      this.next = 0;
      this.clear();
    }
    if (!log) return;
    // The last line may go on yet.
    const end = log.gone + log.lines.length - (log.ended ? 0 : 1);
    for (let at = Math.max(this.next, log.gone); at < end; at++) this.add(log.lines[at - log.gone]);
    this.next = Math.max(this.next, end);
    const over = this.times.length - MOST;
    if (over <= 0) return;
    this.times.splice(0, over);
    for (const {values} of this.curves) values.splice(0, over);
  }

  private clear() {
    this.times.length = this.curves.length = 0;
    this.others.clear();
  }

  private add({time, text}: SerialLine) {
    const found = plottedIn(text);
    if (!found.length) return;
    // The circuit started again: what's there is of another run.
    if (time < this.times[this.times.length - 1]) this.clear();
    const at = this.times.push(time) - 1;
    for (const {values} of this.curves) values.push(undefined);
    found.forEach(({name, value}, i) => {
      const curve = this.curveOf(name ?? (found.length > 1 ? `value ${i + 1}` : "value"));
      if (curve) curve.values[at] = value;
    });
  }

  private curveOf(name: string): Curve | undefined {
    const known = this.curves.find(curve => curve.name === name);
    if (known) return known;
    if (this.curves.length === PLOT_COLORS.length) {
      this.others.add(name);
      return undefined;
    }
    const curve = {name, color: PLOT_COLORS[this.curves.length], values: new Array<undefined>(this.times.length).fill(undefined)};
    this.curves.push(curve);
    return curve;
  }

  /** The place of the time nearest to one, or nothing when there's none. */
  nearest(time: number): number | undefined {
    const {times} = this;
    if (!times.length) return undefined;
    let low = 0, high = times.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (times[middle] < time) low = middle + 1;
      else high = middle;
    }
    return low > 0 && time - times[low - 1] < times[low] - time ? low - 1 : low;
  }

  /** What a curve said last, at that place or before it. */
  valueAt({values}: Curve, at: number): number | undefined {
    for (let i = at; i >= 0; i--) if (values[i] !== undefined) return values[i];
    return undefined;
  }

  asCsv(): string {
    const quoted = (text: string) => /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    const rows = this.times.map((time, i) => [time.toFixed(4), ...this.curves.map(({values}) => values[i] ?? "")].join(","));
    return [["time (s)", ...this.curves.map(({name}) => quoted(name))].join(","), ...rows].join("\n") + "\n";
  }
}

// --- What's seen of them ---

export interface PlotView {
  from: number;
  to: number;
  low: number;
  high: number;
}

/** The next round number up from one: 1, 2 or 5 of some ten. */
function round(value: number): number {
  const ten = 10 ** Math.floor(Math.log10(value));
  return ten * ([1, 2, 5].find(step => step * ten >= value * 0.999) ?? 10);
}

const ticksOf = (low: number, high: number, about: number): number[] => {
  const step = round((high - low) / about);
  const first = Math.ceil(low / step - 1e-6);
  return Array.from({length: Math.max(0, Math.floor(high / step + 1e-6) - first + 1)}, (_, i) => (first + i) * step);
};

/** What to show: the last `seconds` up to `held` or the newest, and values that hold all that's there.
 *  They grow at once and shrink only when much of the room is left, so that they aren't always moving. */
export function viewOf(data: PlotData, hidden: ReadonlySet<string>, seconds: number, held: number | undefined, before: PlotView | undefined): PlotView | undefined {
  const {times, curves} = data;
  if (!times.length) return undefined;
  const to = Math.max(held ?? times[times.length - 1], times[0] + seconds);
  const from = Math.max(times[0], to - seconds);
  let least = Infinity, most = -Infinity;
  for (const {name, values} of curves) {
    if (hidden.has(name)) continue;
    for (let i = times.length - 1; i >= 0 && times[i] >= from; i--) {
      const value = values[i];
      if (value === undefined || times[i] > to) continue;
      if (value < least) least = value;
      if (value > most) most = value;
    }
  }
  if (least > most) return {from, to, low: before?.low ?? 0, high: before?.high ?? 1};
  if (before && least >= before.low && most <= before.high && most - least >= 0.4 * (before.high - before.low)) return {from, to, low: before.low, high: before.high};
  const span = most - least || Math.max(1, Math.abs(most) * 0.1);
  const step = round(span / 4);
  let low = Math.floor(least / step) * step, high = Math.ceil(most / step) * step;
  if (low === high) [low, high] = [low - step, high + step];
  return {from, to, low, high};
}

const MARGIN = {left: 48, right: 14, top: 10, bottom: 22};

export interface PlotLook {
  grid: string;
  zero: string;
  text: string;
  back: string;
  font: string;
}

/** Where a time is on a plot that wide, and which time is at a place. */
export const xOf = ({from, to}: PlotView, width: number, time: number) => MARGIN.left + (time - from) / (to - from) * (width - MARGIN.left - MARGIN.right);
export const timeAt = ({from, to}: PlotView, width: number, x: number) => from + (x - MARGIN.left) / (width - MARGIN.left - MARGIN.right) * (to - from);

/** A value in as few digits as say it. */
export function valueSaid(value: number): string {
  if (Number.isInteger(value) && Math.abs(value) < 1e7) return String(value);
  const size = Math.abs(value);
  return size >= 1e7 || (size < 1e-3 && size > 0) ? value.toExponential(2) : String(Number(value.toPrecision(5)));
}

/** Draws the curves on a canvas of `width` by `height` px, `at` the place of the times pointed at. */
export function drawPlot(ctx: CanvasRenderingContext2D, width: number, height: number, data: PlotData, hidden: ReadonlySet<string>, view: PlotView, look: PlotLook, at: number | undefined) {
  const {times, curves} = data;
  const {low, high, from, to} = view;
  const bottom = height - MARGIN.bottom, right = width - MARGIN.right;
  const y = (value: number) => bottom - (value - low) / (high - low) * (bottom - MARGIN.top);
  ctx.clearRect(0, 0, width, height);
  ctx.font = look.font;
  ctx.lineWidth = 1;
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  for (const value of ticksOf(low, high, Math.max(2, Math.min(5, (bottom - MARGIN.top) / 32)))) {
    const line = Math.round(y(value)) + 0.5;
    ctx.strokeStyle = Math.abs(value) < 1e-12 ? look.zero : look.grid;
    ctx.beginPath();
    ctx.moveTo(MARGIN.left, line);
    ctx.lineTo(right, line);
    ctx.stroke();
    ctx.fillStyle = look.text;
    ctx.fillText(valueSaid(Number(value.toPrecision(10))), MARGIN.left - 8, line);
  }
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  for (const time of ticksOf(from, to, Math.max(2, width / 110))) {
    const x = xOf(view, width, time);
    // Not over the values' own words, or past the edge.
    if (x < MARGIN.left + 8 || x > right - 4) continue;
    ctx.fillText(`${valueSaid(Number(time.toPrecision(10)))} s`, x, height - 6);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(MARGIN.left, 0, right - MARGIN.left + 8, bottom + 2);
  ctx.clip();
  ctx.lineWidth = 2;
  ctx.lineJoin = ctx.lineCap = "round";
  const first = Math.max(0, (data.nearest(from) ?? 0) - 1);
  const seen = curves.filter(({name}) => !hidden.has(name));
  for (const {color, values} of seen) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    let begun = false;
    for (let i = first; i < times.length && times[i] <= to; i++) {
      const value = values[i];
      if (value === undefined) continue;
      if (begun) ctx.lineTo(xOf(view, width, times[i]), y(value));
      else ctx.moveTo(xOf(view, width, times[i]), y(value));
      begun = true;
    }
    ctx.stroke();
  }
  // Where each is now, or where it's pointed at.
  const mark = at ?? data.nearest(to);
  if (mark !== undefined) {
    if (at !== undefined) {
      const x = Math.round(xOf(view, width, times[at])) + 0.5;
      ctx.strokeStyle = look.zero;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, MARGIN.top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }
    for (const curve of seen) {
      const value = data.valueAt(curve, mark);
      if (value === undefined) continue;
      ctx.beginPath();
      ctx.arc(xOf(view, width, times[mark]), y(value), 4, 0, 2 * Math.PI);
      ctx.fillStyle = curve.color;
      ctx.strokeStyle = look.back;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fill();
    }
  }
  ctx.restore();
}
