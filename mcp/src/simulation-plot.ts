import {columns, measure, PlanError, type PlotTrace, type TestRun} from "./editor";
import {amount, done, time} from "./simulation-words";

// A chart of what a simulated circuit did over time, for an agent or its user to look at: volts, amps
// and watts each on scales of their own, one strip under the other over the same time, in the site's
// colours. Plain SVG, which board-png.ts makes a picture of.

export interface PlotAsked {
  of: string[];
  // Between which times, in s. Left out: the whole run, or the last few cycles of a fast one.
  from?: number;
  to?: number;
  format?: "png" | "svg";
}

export interface Chart {
  svg: string;
  // What it shows, in a line.
  caption: string;
}

// The site's own (src/style.css): the bench, a hairline, text and text that stays quiet.
const INK = "#0b1411", LINE = "#1f3029", AXIS = "#2c4038", SILK = "#edf2ec", QUIET = "#a5b4ab";
// The lines': copper first, then two that any eye tells from it and from each other. So no strip has
// more than these.
const COLORS = ["#d08c4c", "#338ced", "#e24d8b"];
const FONT = 'font-family="Barlow, Noto Sans, sans-serif" font-size="13"';

// In px: the whole width, what's left of the strips and right of them, over each and under them all.
const WIDTH = 900, LEFT = 74, RIGHT = 22, NAMES = 30, FOOT = 48, EDGE = 14;
const HEIGHTS = {least: 96, most: 280, all: 640};
// Traces whose swings are further apart than this can't share a scale.
const TOO_FAR_APART = 8;
// More cycles than this are a blur: the last few show what each is like.
const MANY_CYCLES = 14;
const FEW_CYCLES = 5;
// What goes this much further than all but a hundredth of the rest is a spike (what charges a capacitor
// as it's switched on), which would leave nothing to see of what comes after it: it runs off the scale.
const SPIKE = 3;
// A text takes about so much of the width a letter.
const LETTER = 7.4;

interface Line {
  name: string;
  trace: PlotTrace["trace"];
}

interface Strip {
  unit: PlotTrace["unit"];
  lines: Line[];
  low: number;
  high: number;
}

/** What was recorded of one run, or of two beside each other: `on` says which each was. */
export function chartOf(runs: {run: TestRun; on?: string}[], {from, to}: Pick<PlotAsked, "from" | "to">): Chart {
  const [{run: first}] = runs;
  const end = Math.max(...runs.map(({run: {report}}) => report.seconds));
  const span = spanOf(runs.flatMap(({run}) => run.traces), first, end, from, to);
  const strips = stripsOf(runs, span);
  const height = Math.max(HEIGHTS.least, Math.min(HEIGHTS.most, HEIGHTS.all / strips.length));
  const events = first.report.stages.slice(1).filter(({at}) => at > span[0] && at < span[1]).map(({at, did}) => ({at, text: did.map(item => done(item, item.kind)).join(", ")}));
  const top = EDGE + (events.length ? 20 : 0);
  const right = WIDTH - RIGHT, bottom = top + strips.length * (NAMES + height);
  const x = (at: number) => LEFT + (at - span[0]) / (span[1] - span[0]) * (right - LEFT);

  // Far into a long run, times are counted from where the chart begins.
  const zero = span[0] > 5 * (span[1] - span[0]) ? span[0] : 0;
  const times = ticksOf(span[0] - zero, span[1] - zero, 8);
  const parts = [`<rect width="${WIDTH}" height="${round(bottom + FOOT)}" fill="${INK}"/>`];
  strips.forEach((strip, i) => {
    const y0 = top + i * (NAMES + height) + NAMES;
    parts.push(...drawn(strip, {y0, height, x, right, span, times: times.map(({value}) => x(value + zero))}));
  });
  for (const {value, text} of times) parts.push(words(x(value + zero), bottom + 20, text, "middle", QUIET));
  parts.push(words((LEFT + right) / 2, bottom + 40, zero ? `time from ${time(zero)} on` : "time since it was switched on", "middle", QUIET));
  // What was done to it, where that's in the picture; its words where there's room for them.
  let taken = -Infinity;
  for (const {at, text} of events) {
    parts.push(`<path d="M${round(x(at))} ${top + 4}V${round(bottom)}" fill="none" stroke="${QUIET}" stroke-width="1.5" stroke-dasharray="6 4"/>`);
    const half = text.length * LETTER / 2, middle = Math.min(right - half, Math.max(LEFT + half, x(at)));
    if (middle - half < taken + 10) continue;
    parts.push(words(middle, top - 3, text, "middle", SILK));
    taken = middle + half;
  }
  const isWhole = span[0] === 0 && span[1] === end;
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${round(bottom + FOOT)}" width="${WIDTH}" height="${round(bottom + FOOT)}" ${FONT}>${parts.join("")}</svg>`,
    caption: `The chart shows ${strips.flatMap(({lines}) => lines.map(({name}) => name)).join("; ")}, ${isWhole ? "over the whole run" : `from ${time(span[0])} to ${time(span[1])}`}.`,
  };
}

function spanOf(traces: PlotTrace[], {report}: TestRun, end: number, from?: number, to?: number): [number, number] {
  if (from !== undefined || to !== undefined) {
    const [start, stop] = [from ?? 0, Math.min(to ?? end, end)];
    if (!(stop > start)) throw new PlanError(`\`plot\` is to be drawn from ${time(start)} to ${time(to ?? end)}, and the circuit ran for ${time(end)}: ask for a time within that, or for more \`seconds\`.`);
    return [start, stop];
  }
  if (report.stages.length > 1 || report.steady !== "repeats") return [0, end];
  // Of the slowest that goes up and down again and again, a few cycles.
  const rhythms = traces.flatMap(({trace}) => {
    const {hertz, cycles} = measure(trace, report.from, report.seconds);
    return hertz && cycles > 1 ? [hertz] : [];
  });
  const slowest = Math.min(...rhythms);
  return rhythms.length && end * slowest > MANY_CYCLES ? [end - FEW_CYCLES / slowest, end] : [0, end];
}

// --- What goes on which strip ---

function stripsOf(runs: {run: TestRun; on?: string}[], span: [number, number]): Strip[] {
  const strips: Strip[] = [];
  runs[0].run.traces.forEach(({name, unit}, i) => {
    // The same thing on two of the circuit's pictures is what they're drawn together for.
    const lines = runs.map(({run, on}): Line => ({name: `${unit === "A" && !/^I\(/i.test(name) ? `${name}'s current` : name}${on ? ` on the ${on}` : ""}`, trace: run.traces[i].trace}));
    const ends = lines.flatMap(line => {
      const {least, most} = columns(line.trace, span[0], span[1], 400);
      const [lows, highs] = [least, most].map(values => [...values].filter(value => Number.isFinite(value)).sort((a, b) => a - b));
      if (!lows.length) return [];
      const few = Math.floor(lows.length / 100);
      const [low, high, lowest, highest] = [lows[few], highs[highs.length - 1 - few], lows[0], highs[highs.length - 1]];
      const reach = Math.max(high, 0) - Math.min(low, 0) || 1e-9;
      const isUp = highest > high + SPIKE * reach, isDown = lowest < low - SPIKE * reach;
      if (isUp || isDown) line.name += ` (goes to ${[...(isDown ? [lowest] : []), ...(isUp ? [highest] : [])].map(value => amount(value, unit)).join(" and ")}, off the scale)`;
      return [isDown ? low - 0.2 * reach : lowest, isUp ? high + 0.2 * reach : highest];
    });
    if (!ends.length) return;
    const low = Math.min(...ends), high = Math.max(...ends);
    const reach = (strip: Strip) => Math.max(strip.high, 0) - Math.min(strip.low, 0);
    const own = {unit, lines, low, high};
    const room = strips.find(strip => {
      const ratio = reach(strip) / (reach(own) || 1e-12);
      return strip.unit === unit && strip.lines.length + lines.length <= COLORS.length && runs.length === 1 && ratio < TOO_FAR_APART && ratio > 1 / TOO_FAR_APART;
    });
    if (!room) {
      strips.push(own);
      return;
    }
    room.lines.push(...lines);
    room.low = Math.min(room.low, low);
    room.high = Math.max(room.high, high);
  });
  return strips;
}

// --- Drawing one ---

interface Place {
  y0: number;
  height: number;
  x: (at: number) => number;
  right: number;
  span: [number, number];
  // Where the lines for the times go.
  times: number[];
}

function drawn({unit, lines, low, high}: Strip, {y0, height, x, right, span, times}: Place): string[] {
  // From 0 on, but where what it does would hardly show beside that.
  const share = (high - low) / (Math.max(Math.abs(high), Math.abs(low)) || 1);
  const isFar = share > 1e-3 && share < 0.15;
  const [least, most] = isFar ? [low, high] : [Math.min(0, low), Math.max(0, high)];
  const reach = most - least || NOTHING[unit];
  const bottom = isFar || least < 0 ? least - 0.05 * reach : 0, top = least + 1.05 * reach;
  const y = (value: number) => y0 + height * (1 - (value - bottom) / (top - bottom));
  const ticks = ticksOf(bottom, top, Math.max(2, Math.min(6, Math.floor(height / 34))), unit);
  const parts = [
    ...times.map(at => `<path d="M${round(at)} ${round(y0)}v${round(height)}" stroke="${LINE}"/>`),
    ...ticks.flatMap(({value, text}) => [
      `<path d="M${LEFT} ${round(y(value))}H${right}" stroke="${value === 0 ? AXIS : LINE}"/>`, words(LEFT - 8, y(value) + 4.5, text, "end", QUIET),
    ]),
  ];
  // The first of them on top.
  const within = (value: number) => Math.max(y0 - 3, Math.min(y0 + height + 3, y(value)));
  lines.map((line, i) => ({line, color: COLORS[i]})).reverse().forEach(({line, color}) => {
    parts.push(`<path d="${pathOf(line.trace, span, x, within, right)}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
  });
  let at = LEFT;
  lines.forEach(({name}, i) => {
    parts.push(`<path d="M${round(at)} ${round(y0 - 13)}h16" stroke="${COLORS[i]}" stroke-width="3" stroke-linecap="round"/>`, words(at + 23, y0 - 8.5, name, "start", SILK));
    at += 23 + name.length * LETTER + 22;
  });
  return parts;
}

// Across each column of the picture from the least to the most it was in it, or the other way, so no
// spike is lost, in as few points as make the same line.
function pathOf(trace: Line["trace"], span: [number, number], x: Place["x"], y: (value: number) => number, right: number): string {
  const {least, most} = columns(trace, span[0], span[1], right - LEFT);
  const points: [number, number][] = [];
  least.forEach((value, i) => {
    if (!Number.isFinite(value)) return;
    const at = (share: number) => x(span[0] + (i + share) / least.length * (span[1] - span[0]));
    const [a, b] = [y(value), y(most[i])];
    const last = points[points.length - 1]?.[1] ?? a;
    const ends = Math.abs(a - last) <= Math.abs(b - last) ? [a, b] : [b, a];
    points.push([at(0), ends[0]], [at(1), ends[1]]);
  });
  if (!points.length) return "";
  return simpler(points, 0, points.length - 1, [points[0]]).map(([px, py], i) => `${i ? "L" : "M"}${round(px)} ${round(py)}`).join("");
}

// The points of a line that it can't do without, to a third of a px.
function simpler(points: [number, number][], from: number, to: number, kept: [number, number][]): [number, number][] {
  const [[x0, y0], [x1, y1]] = [points[from], points[to]];
  const long = Math.hypot(x1 - x0, y1 - y0) || 1;
  let far = 0, place = -1;
  for (let i = from + 1; i < to; i++) {
    const [px, py] = points[i];
    const off = Math.abs((x1 - x0) * (y0 - py) - (x0 - px) * (y1 - y0)) / long;
    if (off > far) [far, place] = [off, i];
  }
  if (far > 0.34 && place > 0) {
    simpler(points, from, place, kept);
    simpler(points, place, to, kept);
  } else kept.push(points[to]);
  return kept;
}

// --- Scales ---

// How far a scale goes for what stays at nothing.
const NOTHING: Record<string, number> = {V: 1, A: 1e-3, W: 1e-3};
const PREFIXES: [number, string][] = [[1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];

/** Round numbers from one to another, about so many, each with its unit, the same for all of them. */
function ticksOf(low: number, high: number, about: number, unit = "s"): {value: number; text: string}[] {
  const raw = (high - low) / about;
  const decade = 10 ** Math.floor(Math.log10(raw));
  const step = decade * ([1, 2, 5, 10].find(digit => digit * decade >= raw * 0.999) ?? 10);
  const largest = Math.max(Math.abs(low), Math.abs(high));
  // "1.5 V" and not "1500 mV", but "500 mA": nobody writes 0.5 A.
  const [size, prefix] = PREFIXES.find(([factor]) => largest >= factor * 0.9999 && (unit !== "s" || factor <= 1)) ?? PREFIXES[PREFIXES.length - 1];
  const from = Math.ceil(low / step - 1e-6), to = Math.floor(high / step + 1e-6);
  return Array.from({length: Math.max(1, to - from + 1)}, (_, i) => {
    const value = (from + i) * step;
    return {value, text: `${Number((value / size).toPrecision(6))} ${prefix}${unit}`};
  });
}

// --- Bits ---

const round = (value: number) => Number(value.toFixed(1));
const escaped = (text: string) => text.replace(/[&<>"]/g, character => `&#${character.charCodeAt(0)};`);
const words = (x: number, y: number, text: string, anchor: "start" | "middle" | "end", color: string) =>
  `<text x="${round(x)}" y="${round(y)}" text-anchor="${anchor}" fill="${color}">${escaped(text)}</text>`;
