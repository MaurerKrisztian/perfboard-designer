// What can be read off a recorded voltage or current: the numbers an oscilloscope writes beside its
// picture, and the columns its picture is drawn from. The samples are as far apart as the solver's
// steps were (hundreds in an edge, one in a long calm), so nothing here goes by how many there are: a
// trace is a line from each to the next, two at one time are a jump, and everything counts for as
// long as it lasted.

/** Something recorded: its value at each time, the times never going back. Between two it goes in a
 *  line; two at one time are a jump. */
export interface Trace {
  times: ArrayLike<number>;
  values: ArrayLike<number>;
}

/** What a trace did over a span of it, in its own unit and in s. */
export interface Measurement {
  // Where the span starts and how long it is: no time at all when nothing was recorded in it, and then
  // the values are NaN.
  from: number;
  seconds: number;
  // On average, and what would heat a resistor as much: over whole cycles, for one that repeats.
  mean: number;
  rms: number;
  least: number;
  most: number;
  // From the least to the most: peak to peak.
  swing: number;
  // The two levels it goes between: where it rests at either end, spikes and overshoot left out; as
  // far as it goes, for one that rests nowhere.
  low: number;
  high: number;
  // What it starts and ends at.
  first: number;
  last: number;
  // For one that goes up and down again and again: how many times a second, how long a cycle takes, and
  // the share of it that it's up. Over how many whole cycles that is, and whether they're all about as
  // long: when not, it's how often on average.
  hertz?: number;
  period?: number;
  duty?: number;
  cycles: number;
  regular: boolean;
  // For one that comes in bursts, as the bits on a data line do, and is calm most of the time: how long the
  // longest of them takes, and what's longer than any wait within one.
  bursts?: {seconds: number; calm: number};
  // How long it takes from a tenth of the way up to nine tenths, and down again.
  rise?: number;
  fall?: number;
  // For one that comes to rest: where, and when it got there to stay (within 2 % of how far it went).
  settled?: {value: number; at: number};
  // For one that goes up, or down, once and comes back: when, and for how long.
  pulse?: {from: number; seconds: number; up: boolean};
  // The first times it went from one of its levels to the other, up or down.
  flips: {at: number; up: boolean}[];
}

// Spikes that last less than this share of the time aren't a level it goes between.
const SPIKE = 1e-3;
const BINS = 256;
// How far past the middle, as a share of its swing, counts as having crossed it.
const PAST = 0.15;
// How near to where it ends counts as there, as a share of how far it went.
const NEAR = 0.02;
// Smaller than this beside its value, it's the solver's own rounding rather than anything it does.
const STILL = 2e-5;
// Smaller than this, it has to be as regular as a clock to be taken for a wave.
const FAINT = 1e-3;
// A wait of so many cycles is a calm between two bursts, if that's how it is for this much of the time.
const CALM = 8;
const MOSTLY = 0.6;
// How many of its flips are worth listing, one by one.
const FLIPS = 8;

/** Everything there is to say of a trace, or of the part of it between two times. A jump right at
 *  either end isn't in it: what counts is what comes after the first and before the last. */
export function measure(trace: Trace, from = -Infinity, to = Infinity): Measurement {
  const {times} = trace;
  const start = Math.max(from, times.length ? times[0] : NaN), end = Math.min(to, times.length ? times[times.length - 1] : NaN);
  const all = sum(trace, start, end);
  const {least, most, first, last} = all;
  const swing = most - least;
  const none: Measurement = {
    from: start, seconds: Math.max(0, end - start) || 0, ...averages(all), least, most, swing, low: least, high: most, first, last, cycles: 0, regular: false, flips: [],
  };
  if (!(none.seconds > 0)) return none;
  const size = Math.max(Math.abs(least), Math.abs(most));
  if (swing <= STILL * size + 1e-12) return {...none, settled: {value: none.mean, at: start}};

  const [low, high] = levels(trace, start, end, least, most);
  const {rises, falls, up, down} = edges(trace, start, end, low, high);
  const beat = rhythm(rises, falls);
  const isWave = beat && (swing > FAINT * size || (beat.regular && beat.cycles > 2));
  const wave = isWave ? beat : undefined;
  // Part of a cycle more or less would show in the average of a few.
  const whole = wave && wave.to - wave.from > none.seconds / 2 ? averages(sum(trace, wave.from, wave.to)) : {};
  const settled = rest(trace, start, end, swing, last, wave?.longest);
  const once = !wave && rises.length === 1 && falls.length === 1;
  const [rise, fall] = [median(up), median(down)];
  const flips = [...rises.slice(0, FLIPS).map(at => ({at, up: true})), ...falls.slice(0, FLIPS).map(at => ({at, up: false}))]
    .sort((a, b) => a.at - b.at).slice(0, FLIPS);
  return {
    ...none, ...whole, low, high, flips,
    ...(wave ? {hertz: 1 / wave.period, period: wave.period, duty: wave.duty, cycles: wave.cycles, regular: wave.regular, ...(wave.bursts ? {bursts: wave.bursts} : {})} : {}),
    ...(rise !== undefined ? {rise} : {}), ...(fall !== undefined ? {fall} : {}),
    ...(settled ? {settled} : {}),
    ...(once ? {pulse: {from: Math.min(rises[0], falls[0]), seconds: Math.abs(falls[0] - rises[0]), up: rises[0] < falls[0]}} : {}),
  };
}

/** The least and the most it was in each of `count` equal columns between two times, NaN where nothing
 *  was recorded: drawn as a bar from the one to the other in each, a slow curve is a line and a fast
 *  wave a band, and no spike is lost. */
export function columns(trace: Trace, from: number, to: number, count: number): {least: Float64Array; most: Float64Array} {
  const least = new Float64Array(count).fill(NaN), most = new Float64Array(count).fill(NaN);
  if (!(to > from) || !trace.times.length) return {least, most};
  const width = (to - from) / count;
  const put = (column: number, value: number) => {
    if (!(least[column] <= value)) least[column] = value;
    if (!(most[column] >= value)) most[column] = value;
  };
  const columnAt = (time: number) => Math.max(0, Math.min(count - 1, Math.floor((time - from) / width)));
  walk(trace, from, to, (t0, v0, t1, v1) => {
    const a = columnAt(t0), b = columnAt(t1);
    put(a, v0);
    // Where it goes from one column into the next, it's in both.
    for (let i = a + 1; i <= b; i++) {
      const value = v0 + (v1 - v0) * Math.max(0, Math.min(1, (from + i * width - t0) / (t1 - t0)));
      put(i - 1, value);
      put(i, value);
    }
    put(b, v1);
  });
  return {least, most};
}

/** What it was at a time: after the jump, if there's one right then; NaN outside what was recorded. */
export function valueAt({times, values}: Trace, time: number): number {
  const next = firstAfter(times, time);
  if (next === 0 || !(time <= times[times.length - 1])) return NaN;
  return next === times.length ? values[next - 1] : between(times[next - 1], values[next - 1], times[next], values[next], time);
}

/** The part of a trace that's a sine of so many hertz, whatever else is in it: how far it goes either
 *  way, and where in its turn it is at time 0, in turns (a quarter for a cosine). Over as many whole
 *  cycles as there are before the end. `rest`: the RMS of all else but its average (hum, other tones,
 *  what clipping adds), beside the sine's own. Undefined with less than one cycle. */
export function sineIn(trace: Trace, hertz: number, from = -Infinity, to = Infinity): {volts: number; turn: number; mean: number; rest: number} | undefined {
  const {times} = trace;
  if (!times.length || !(hertz > 0)) return undefined;
  const start = Math.max(from, times[0]), end = Math.min(to, times[times.length - 1]);
  const cycles = Math.floor((end - start) * hertz + 1e-6);
  if (cycles < 1) return undefined;
  const span = cycles / hertz, begin = Math.max(start, end - span);
  const omega = 2 * Math.PI * hertz;
  let sines = 0, cosines = 0;
  walk(trace, begin, end, (t0, v0, t1, v1) => {
    const seconds = t1 - t0;
    // Taken from the start of the span, so the angles stay small and exact.
    const a = omega * (t0 - begin), b = omega * (t1 - begin);
    if (b - a < 0.05) {
      // Simpson's rule: right to the last digits for so small a turn.
      const middle = (a + b) / 2, value = 2 * (v0 + v1);
      sines += seconds / 6 * (v0 * Math.sin(a) + value * Math.sin(middle) + v1 * Math.sin(b));
      cosines += seconds / 6 * (v0 * Math.cos(a) + value * Math.cos(middle) + v1 * Math.cos(b));
    } else {
      // A line times a sine, integrated exactly.
      const slope = (v1 - v0) / (b - a);
      sines += (v0 * Math.cos(a) - v1 * Math.cos(b) + slope * (Math.sin(b) - Math.sin(a))) / omega;
      cosines += (v1 * Math.sin(b) - v0 * Math.sin(a) + slope * (Math.cos(b) - Math.cos(a))) / omega;
    }
  });
  const x = 2 * sines / span, y = 2 * cosines / span;
  const {mean, rms} = averages(sum(trace, begin, end));
  const volts = Math.hypot(x, y);
  // As sin(omega (t - begin) + angle), so at time 0 it was that much further back.
  const turn = Math.atan2(y, x) / (2 * Math.PI) - begin * hertz;
  const others = Math.max(0, rms * rms - mean * mean - volts * volts / 2);
  return {volts, turn: turn - Math.floor(turn), mean, rest: volts > 0 ? Math.sqrt(2 * others) / volts : Infinity};
}

// --- Going through a trace ---

const between = (t0: number, v0: number, t1: number, v1: number, time: number) =>
  t1 > t0 ? v0 + (v1 - v0) * ((time - t0) / (t1 - t0)) : v1;

// The place of the first sample after a time.
function firstAfter(times: ArrayLike<number>, time: number): number {
  let low = 0, high = times.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (times[middle] <= time) low = middle + 1;
    else high = middle;
  }
  return low;
}

// Every line of a trace between two times, those at the ends cut off there: `line` is told where each
// starts and ends. A jump is one that takes no time.
function walk({times, values}: Trace, from: number, to: number, line: (t0: number, v0: number, t1: number, v1: number) => void) {
  const count = times.length;
  let i = firstAfter(times, from);
  let time: number, value: number;
  if (i === 0) {
    // Nothing before it: from the first sample, after any jump there.
    if (!count || times[0] > to) return;
    i = firstAfter(times, times[0]);
    [time, value] = [times[i - 1], values[i - 1]];
  } else {
    if (i === count && times[count - 1] < from) return;
    [time, value] = [from, i === count ? values[count - 1] : between(times[i - 1], values[i - 1], times[i], values[i], from)];
  }
  for (; i < count; i++) {
    if (times[i] >= to) {
      if (to > time) line(time, value, to, between(time, value, times[i], values[i], to));
      return;
    }
    line(time, value, times[i], values[i]);
    [time, value] = [times[i], values[i]];
  }
}

interface Sums {
  seconds: number;
  area: number;
  squares: number;
  least: number;
  most: number;
  first: number;
  last: number;
}

function sum(trace: Trace, from: number, to: number): Sums {
  const at = valueAt(trace, from);
  const sums: Sums = {seconds: 0, area: 0, squares: 0, least: at, most: at, first: at, last: at};
  walk(trace, from, to, (t0, v0, t1, v1) => {
    const seconds = t1 - t0;
    sums.seconds += seconds;
    sums.area += (v0 + v1) / 2 * seconds;
    sums.squares += (v0 * v0 + v0 * v1 + v1 * v1) / 3 * seconds;
    if (v1 < sums.least) sums.least = v1;
    if (v1 > sums.most) sums.most = v1;
    sums.last = v1;
  });
  return sums;
}

const averages = ({seconds, area, squares, first}: Sums) =>
  seconds > 0 ? {mean: area / seconds, rms: Math.sqrt(squares / seconds)} : {mean: first, rms: Math.abs(first)};

const median = (values: number[]): number | undefined => {
  if (!values.length) return undefined;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

// --- Its levels ---

// The two levels it goes between: where it rests, high and low, else as far as it goes. From how long
// it is at each voltage, so a spike on an edge doesn't move them.
function levels(trace: Trace, from: number, to: number, least: number, most: number): [number, number] {
  // How long it was in each, and what it added up to there.
  const lasted = new Float64Array(BINS), areas = new Float64Array(BINS);
  const scale = BINS / (most - least);
  const binAt = (value: number) => Math.max(0, Math.min(BINS - 1, Math.floor((value - least) * scale)));
  let total = 0;
  walk(trace, from, to, (t0, v0, t1, v1) => {
    const seconds = t1 - t0;
    if (seconds <= 0) return;
    total += seconds;
    const [a, b] = v0 < v1 ? [v0, v1] : [v1, v0];
    const start = binAt(a), end = binAt(b);
    if (start === end) {
      lasted[start] += seconds;
      areas[start] += seconds * (a + b) / 2;
      return;
    }
    // On its way it's as long in each as it crosses of it.
    const rate = seconds / (b - a);
    for (let i = start; i <= end; i++) {
      const low = Math.max(a, least + i / scale), high = Math.min(b, least + (i + 1) / scale);
      if (!(high > low)) continue;
      lasted[i] += rate * (high - low);
      areas[i] += rate * (high - low) * (high + low) / 2;
    }
  });
  let low = 0, high = BINS - 1;
  for (let past = lasted[0]; past < SPIKE * total && low < high; past += lasted[low]) low++;
  for (let past = lasted[high]; past < SPIKE * total && high > low; past += lasted[high]) high--;
  // It's hardly ever anywhere else: what goes that far is all there is to it.
  if (high - low < BINS / 20) [low, high] = [0, BINS - 1];
  const middle = (low + high + 1) >> 1;
  const resting = (start: number, end: number) => {
    let time = 0, longest = start;
    for (let i = start; i < end; i++) {
      time += lasted[i];
      if (lasted[i] > lasted[longest]) longest = i;
    }
    // Not much longer there than anywhere: it only passes through.
    if (lasted[longest] * (end - start) < 4 * time) return undefined;
    let weight = 0, area = 0;
    for (let i = Math.max(start, longest - 1); i <= Math.min(end - 1, longest + 1); i++) {
      weight += lasted[i];
      area += areas[i];
    }
    return area / weight;
  };
  return [resting(low, middle) ?? least + low / scale, resting(middle, high + 1) ?? least + (high + 1) / scale];
}

// --- Its edges ---

// When it goes up and down through the middle, all the way past it; and how long each takes from a
// tenth of the way to nine tenths.
function edges(trace: Trace, from: number, to: number, low: number, high: number) {
  const rises: number[] = [], falls: number[] = [], up: number[] = [], down: number[] = [];
  const far = high - low, middle = (low + high) / 2;
  const [above, below] = [middle + PAST * far, middle - PAST * far];
  const [tenth, most] = [low + far / 10, high - far / 10];
  let isUp: boolean | undefined;
  let crossed = NaN, leftLow = NaN, leftHigh = NaN;
  let started = false;
  walk(trace, from, to, (t0, v0, t1, v1) => {
    if (!started) {
      started = true;
      isUp = v0 >= above ? true : v0 <= below ? false : undefined;
    }
    const at = (value: number) => t0 + (t1 - t0) * ((value - v0) / (v1 - v0));
    if (v1 > v0) {
      if (v0 <= tenth && v1 > tenth) leftLow = at(tenth);
      if (v0 < middle && v1 >= middle) crossed = at(middle);
      if (v1 >= above && isUp !== true) {
        if (isUp === false) rises.push(crossed);
        isUp = true;
      }
      if (v0 < most && v1 >= most) {
        if (!Number.isNaN(leftLow)) up.push(at(most) - leftLow);
        leftLow = NaN;
      }
    } else if (v1 < v0) {
      if (v0 >= most && v1 < most) leftHigh = at(most);
      if (v0 > middle && v1 <= middle) crossed = at(middle);
      if (v1 <= below && isUp !== false) {
        if (isUp === true) falls.push(crossed);
        isUp = false;
      }
      if (v0 > tenth && v1 <= tenth) {
        if (!Number.isNaN(leftHigh)) down.push(at(tenth) - leftHigh);
        leftHigh = NaN;
      }
    }
  });
  return {rises, falls, up, down};
}

// How often it repeats, from one rise to the next, or one fall to the next when there are more of
// those. Cycles unlike the rest (the first, while a capacitor charges from nothing) don't count when
// the others are alike.
function rhythm(rises: number[], falls: number[]) {
  const byRise = rises.length >= falls.length;
  const [starts, turns] = byRise ? [rises, falls] : [falls, rises];
  if (starts.length < 2) return undefined;
  const periods = starts.slice(1).map((time, i) => time - starts[i]);
  // Between one start and the next it turns once: first of all of those after the first start.
  const skip = turns.findIndex(time => time >= starts[0]);
  const typical = median(periods) as number;
  const alike = periods.map(period => Math.abs(period - typical) <= 0.05 * typical);
  const kept = alike.filter(Boolean).length;
  const regular = kept >= 0.75 * periods.length || (periods.length > 1 && kept >= periods.length - 1);
  let time = 0, first = 0, count = 0, longest = 0;
  periods.forEach((period, i) => {
    longest = Math.max(longest, period);
    if (regular && !alike[i]) return;
    time += period;
    first += turns[skip + i] - starts[i];
    count++;
  });
  return {
    period: time / count, duty: (byRise ? first : time - first) / time, cycles: count, regular: regular && periods.length > 1, longest,
    from: starts[0], to: starts[starts.length - 1], bursts: burstsOf(periods, typical),
  };
}

// The bursts its cycles come in, if they do.
function burstsOf(periods: number[], typical: number): Measurement["bursts"] {
  const calm = CALM * typical;
  let seconds = 0, own = typical, calms = 0, all = 0;
  for (const period of periods) {
    all += period;
    if (period > calm) {
      calms += period;
      own = typical;
    } else {
      own += period;
    }
    seconds = Math.max(seconds, own);
  }
  return calms > MOSTLY * all && periods.length > 3 ? {seconds, calm} : undefined;
}

// --- Coming to rest ---

// Where it came to rest, and when: near where it ends for a tenth of the time or more, much longer
// than any cycle it went through before, and no longer on its way.
function rest(trace: Trace, from: number, to: number, swing: number, last: number, cycle = 0): {value: number; at: number} | undefined {
  const near = NEAR * swing;
  const seconds = to - from;
  let at = from;
  walk(trace, from, to, (t0, v0, t1, v1) => {
    if (Math.abs(v1 - last) > near) {
      at = t1;
    } else if (Math.abs(v0 - last) > near) {
      // Where it comes within reach.
      const edge = last + Math.sign(v0 - last) * near;
      at = t0 + (t1 - t0) * ((edge - v0) / (v1 - v0));
    }
  });
  const calm = to - at;
  if (calm < seconds / 10 || calm < 2 * cycle) return undefined;
  // Creeping up on a value it hasn't got to (a big capacitor charging): how far it still has to go, from
  // how much slower it got.
  const step = Math.min(calm, seconds / 5) / 2;
  const [a, b] = [valueAt(trace, to - 2 * step), valueAt(trace, to - step)];
  const before = b - a, after = last - b;
  if (Math.abs(after) > near / 10 && before * after > 0) {
    const left = Math.abs(before) > Math.abs(after) ? after * after / (before - after) : Infinity;
    if (Math.abs(left) > near) return undefined;
  }
  return {value: averages(sum(trace, to - step, to)).mean, at};
}
