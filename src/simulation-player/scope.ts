import {measure, type Measurement, quantity, type SimulationCircuit, type Trace, valueAt} from "../simulation";
import {figure, lastRise, roundUp, ScopePicture, type ScopeTrace, type ScopeView, shortHertz} from "../simulation-view";
import {channelName, type ScopeChannel, type TraceBuffer} from "./channels";

// The scope at work: what its channels recorded, over a span of time it picks itself (a few turns of
// whatever goes round, or the last few seconds) until it's set by hand. Something slow runs across it as
// on a strip of paper; something faster than the eye stands still about one of its rises, as on a
// bench scope. The pointer on it reads the traces off at a time, a drag measures between two.

/** What it's on, and how that runs. */
export interface ScopeSubject {
  channels: ScopeChannel[];
  // What each has recorded, by its id: another map means another circuit.
  traces: Map<string, TraceBuffer>;
  // The circuit's own time now, in s.
  now: number;
  speed: number;
  paused: boolean;
}

/** How it's set by hand: unset, it sets itself. */
export interface ScopeSettings {
  // How much of the circuit's time it shows, in s.
  seconds?: number;
  // Each trace on a lane of its own, or all on one scale.
  apart?: boolean;
}

export interface ScopeRow {
  channel: ScopeChannel;
  name: string;
  measured?: Measurement;
  // What it is at the pointer, and between the marks.
  at?: number;
  between?: Measurement;
}

export interface ScopeReading {
  rows: ScopeRow[];
  // How much time it shows, whether that's set by hand, and whether it's held still.
  seconds: number;
  byHand: boolean;
  held: boolean;
  // How long it is between the marks.
  marked?: number;
}

// How long a strip of something that goes nowhere is, in s of the screen's time.
const STRIP = 5;
// How many turns of a wave it shows: rounding the span up makes it up to two and a half times this.
const TURNS = 3;
const FEWEST_TURNS = 1.7;
const MOST_TURNS = 9;
// The same for a burst of bits, of which it shows one.
const BURST = 1.5;
const LEAST_BURST = 1.05;
const MOST_BURST = 6;
// Something irregular fits one time and doesn't the next: it's shown another span once it hasn't fitted
// this many times in a row.
const PATIENCE = 4;
// A picture that would take longer than this to run across moves; one that takes less stands still.
const STANDS_STILL = 0.7;
// How far from the left edge the rise it stands still about is.
const RISE_AT = 0.08;
// How often it's measured again, in ms, and over how many samples at the most.
const MEASURE_EVERY = 180;
const MEASURES = 24_000;
const SHORTEST = 1e-7;
const LONGEST = 600;

interface Screen {
  canvas: HTMLCanvasElement;
  picture: ScopePicture;
}

export class Scope {
  settings: ScopeSettings = {};
  private span = STRIP;
  private misfits = 0;
  private view: ScopeView = {from: 0, to: 0};
  private measuredAt = -Infinity;
  private measured = new Map<string, Measurement>();
  // The pointer's time, and the two times marked, in the circuit's time; while it's marked or paused the
  // picture stays, `heldAt` its right edge.
  private cursor?: number;
  private marks?: [number, number];
  private heldAt?: number;
  private of?: ScopeSubject;
  private readonly screens = new Set<Screen>();

  /** `changed`: there's something else to say of it. */
  constructor(private readonly changed: () => void) {}

  /** Hands over a canvas to show it on, kept the size of its box. Returns a function that lets it go
   *  again. */
  attach(canvas: HTMLCanvasElement): () => void {
    const screen: Screen = {canvas, picture: new ScopePicture()};
    this.screens.add(screen);
    const timeOf = (e: MouseEvent) => {
      const {left, width} = canvas.getBoundingClientRect();
      return ScopePicture.timeAt(this.view, width, e.clientX - left);
    };
    let from: number | undefined;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      from = this.cursor = timeOf(e);
      this.marks = undefined;
      // What's being measured doesn't run away.
      this.heldAt ??= this.view.to;
      this.changed();
    };
    const move = (e: PointerEvent) => {
      const cursor = this.cursor = timeOf(e);
      if (from !== undefined && Math.abs(cursor - from) > (this.view.to - this.view.from) * 0.01) this.marks = [from, cursor];
      this.changed();
    };
    const up = () => {
      from = undefined;
      if (!this.marks) this.heldAt = undefined;
      this.changed();
    };
    const leave = () => {
      if (from === undefined) this.cursor = undefined;
      this.changed();
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const seconds = this.view.to - this.view.from;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) this.pan((e.deltaX || e.deltaY) / canvas.clientWidth * seconds);
      else if (e.deltaY) this.zoom(e.deltaY > 0 ? 1 : -1, timeOf(e));
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("wheel", wheel, {passive: false});
    return () => {
      this.screens.delete(screen);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("wheel", wheel);
      this.cursor = undefined;
    };
  }

  // --- Each frame of the screen ---

  /** Paints what it's on now, `at` this time of the screen's, in ms. */
  paint(subject: ScopeSubject | undefined, at: number) {
    if (subject?.traces !== this.of?.traces) {
      this.marks = this.heldAt = undefined;
      this.measuredAt = -Infinity;
    }
    this.of = subject;
    if (!subject) return;
    if (at - this.measuredAt >= MEASURE_EVERY) {
      this.measuredAt = at;
      this.follow(subject);
    }
    this.view = this.windowOf(subject);
    const shown: ScopeTrace[] = tracesOf(subject).map(({channel: {color, what}, trace}) => ({trace, color, unit: what === "volts" ? "V" : "A"}));
    const {cursor, marks, settings: {apart}} = this;
    for (const {canvas, picture} of this.screens) {
      const ctx = canvas.getContext("2d");
      if (!ctx || !canvas.clientWidth) continue;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      picture.paint(ctx, {width, height, ratio}, shown, {
        ...this.view, ...(apart !== undefined ? {apart} : {}), ...(cursor !== undefined ? {cursor} : {}), ...(marks ? {marks} : {}),
      });
    }
  }

  // Measures what's on it, and fits its span to that.
  private follow(subject: ScopeSubject) {
    const {now, speed} = subject;
    this.measured = new Map(tracesOf(subject).map(({channel, trace}) => {
      const {times} = trace;
      const from = Math.max(now - 4 * this.span, times[Math.max(0, times.length - MEASURES)]);
      return [channel.id, measure(trace, from, now)];
    }));
    if (this.settings.seconds) return;
    const {span} = this;
    const strip = STRIP * speed;
    const wave = [...this.measured.values()].find(({period}) => period);
    if (wave?.period) {
      const {bursts, period, regular} = wave;
      const [one, wanted, fewest, most] = bursts ? [bursts.seconds, BURST, LEAST_BURST, MOST_BURST] : [period, TURNS, FEWEST_TURNS, MOST_TURNS];
      const fits = span / one >= fewest && span / one <= most;
      this.misfits = fits ? 0 : this.misfits + 1;
      if (!fits && (this.misfits >= PATIENCE || (regular && !bursts) || span >= strip)) this.span = roundUp(wanted * one);
    } else {
      // Nothing goes round in what it has seen: it looks further back, a step at a time.
      const recorded = tracesOf(subject).some(({trace: {times}}) => now - times[0] > 3 * span);
      if (span > strip || !recorded) this.span = roundUp(Math.max(SHORTEST, span > strip ? strip : span));
      else if (span < strip * 0.99) this.span = Math.min(roundUp(span * 1.9), roundUp(strip));
    }
  }

  private windowOf(subject: ScopeSubject): ScopeView {
    const {now, speed} = subject;
    const {seconds, heldAt, view} = this;
    if (heldAt !== undefined) return {from: heldAt - seconds, to: heldAt, ...(view.zero !== undefined ? {zero: view.zero} : {})};
    const still = seconds / speed < STANDS_STILL;
    if (still) {
      for (const {channel, trace} of tracesOf(subject)) {
        const {period, low, high, bursts} = this.measured.get(channel.id) ?? {};
        if (!period || low === undefined || high === undefined) continue;
        const zero = lastRise(trace, (low + high) / 2, 0.15 * (high - low), now - (1 - RISE_AT) * seconds, bursts?.calm);
        if (zero !== undefined) return {from: zero - RISE_AT * seconds, to: zero + (1 - RISE_AT) * seconds, zero};
        break;
      }
    }
    return {from: now - seconds, to: now};
  }

  // --- Setting it by hand ---

  /** Shows more or less of the time, a step at a time, keeping a time where it is if it's held. */
  zoom(steps: number, about?: number) {
    const before = this.seconds;
    let seconds = before;
    for (let i = 0; i < Math.abs(steps); i++) seconds = steps > 0 ? roundUp(seconds * 1.6) : roundUp(seconds / 2.6);
    seconds = Math.max(SHORTEST, Math.min(LONGEST, seconds));
    this.settings = {...this.settings, seconds};
    if (this.heldAt !== undefined && about !== undefined) this.heldAt = about + (this.heldAt - about) * seconds / before;
    this.changed();
  }

  /** Looks further back or forward, once it's held. */
  pan(seconds: number) {
    const {now = 0, paused} = this.of ?? {};
    this.heldAt = Math.min(now, (this.heldAt ?? this.view.to) + seconds);
    if (this.heldAt >= now && !paused && !this.marks) this.heldAt = undefined;
    this.changed();
  }

  /** Lets it set itself again, and follow what's happening now. */
  reset() {
    this.settings = {};
    this.marks = this.heldAt = undefined;
    this.measuredAt = -Infinity;
    this.changed();
  }

  set(change: ScopeSettings) {
    this.settings = {...this.settings, ...change};
    this.changed();
  }

  /** Takes the marks off, and goes on. */
  letGo() {
    this.marks = this.heldAt = undefined;
    this.changed();
  }

  /** How much of the circuit's time it shows, in s. */
  get seconds(): number {
    return this.settings.seconds ?? this.span;
  }

  // --- What it says ---

  /** The figures beside it. */
  reading(circuit: SimulationCircuit, channels: ScopeChannel[]): ScopeReading {
    const {cursor, marks, measured, of} = this;
    const [a, b] = marks ? [...marks].sort((one, other) => one - other) : [0, 0];
    return {
      seconds: this.seconds, byHand: this.settings.seconds !== undefined, held: this.heldAt !== undefined, ...(marks ? {marked: b - a} : {}),
      rows: channels.map(channel => {
        const trace = of?.traces.get(channel.id);
        const at = cursor !== undefined && trace ? valueAt(trace, cursor) : NaN;
        return {
          channel, name: channelName(circuit, channel), ...(measured.has(channel.id) ? {measured: measured.get(channel.id)} : {}),
          ...(Number.isFinite(at) ? {at} : {}), ...(marks && trace ? {between: measure(trace, a, b)} : {}),
        };
      }),
    };
  }

  /** What it shows now, as a table for a spreadsheet. */
  csv(circuit: SimulationCircuit, most = 4000): string {
    const all = this.of ? tracesOf(this.of) : [];
    const names = all.map(({channel}) => `${channelName(circuit, channel)} (${channel.what === "volts" ? "V" : "A"})`);
    const {from, to} = this.view;
    // The times of all its traces, thinned out to what a spreadsheet can plot.
    const times = Array.from(new Set(all.flatMap(({trace}) => Array.from(trace.times).filter(time => time >= from && time <= to)))).sort((a, b) => a - b);
    const every = Math.max(1, Math.ceil(times.length / most));
    const rows = times.filter((_, i) => i % every === 0)
      .map(time => [time, ...all.map(({trace}) => valueAt(trace, time))].map(value => Number.isFinite(value) ? Number(value.toPrecision(7)) : "").join(","));
    return [["Time (s)", ...names].map(name => `"${name.replace(/"/g, "\"\"")}"`).join(","), ...rows].join("\r\n");
  }
}

function tracesOf({channels, traces}: ScopeSubject): {channel: ScopeChannel; trace: Trace}[] {
  return channels.flatMap(channel => {
    const trace = traces.get(channel.id);
    return trace?.times.length ? [{channel, trace}] : [];
  });
}

/** A span of time in words: "5 s", "200 µs". */
export const spanText = (seconds: number) => quantity(seconds, "s", 3);

/** The most a trace is from 0, to give all its figures as many decimals. */
export const largest = ({least, most}: Measurement) => Math.max(Math.abs(least), Math.abs(most));

/** What there is to say of a channel: between the marks, at the pointer, or as it is. */
export function channelText({channel: {what}, measured, at, between}: ScopeRow): {main: string; rest?: string} {
  const unit = what === "volts" ? "V" : "A";
  if (between && Number.isFinite(between.mean)) {
    const change = between.last - between.first, most = largest(between);
    const text = figure(change, unit, most);
    return {
      main: `${change > 0 && !/^0\s/.test(text) ? "+" : ""}${text}`,
      rest: `${figure(between.mean, unit, most)} on average, ${figure(between.least, unit, most)} to ${figure(between.most, unit, most)}`,
    };
  }
  const among = measured ? largest(measured) : 0;
  if (at !== undefined) return {main: figure(at, unit, among), rest: "at the pointer"};
  if (!measured || !Number.isFinite(measured.mean)) return {main: "…"};
  const {hertz, duty, low, high, last, swing, least, most, bursts} = measured;
  if (bursts) return {main: figure(last, unit, among), rest: `${figure(low, unit, among)} to ${figure(high, unit, among)}, in bursts`};
  if (hertz) return {main: shortHertz(hertz), rest: `${figure(low, unit, among)} to ${figure(high, unit, among)}${duty !== undefined ? `, up ${Math.round(duty * 100)} %` : ""}`};
  const still = swing < 0.004 * Math.max(among, 1e-9);
  return {main: figure(last, unit, among), rest: still ? "steady" : `${figure(least, unit, among)} to ${figure(most, unit, among)}`};
}
