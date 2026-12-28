#!/usr/bin/env node
// The demo's music, made here from nothing (no samples, nothing downloaded): an upbeat bed in D major at
// 112 BPM (D, A, Bm, G, a bar each) of warm pads, a plucked arpeggio with a ping-pong delay, a bass and
// light drums, with a little reverb. Its parts follow the video: pads and the arpeggio under the intro,
// the beat dropping in on the first chapter, a swell into every chapter after it, quieter under each
// line of narration, and the drums out again for the outro.
//
//   node demo/music.cjs cues.json music.wav
//
// cues.json (make.cjs writes it): {"seconds": 240, "speech": [[start, end], ...], "chapters": [{title, at}]},
// in seconds of the video. The first chapter after the intro is where the beat drops, one called
// "Outro" is where it stops. Optional, for a video with a mood of its own (its narration.json's `music`):
// "bpm", "chords" (as CHORDS below), "level", "duck" and "drums" (the drums and bass against the rest) in dB,
// "toTheEnd" (the last chord ends with the video, not three bars into the outro), and "silent": [[start, end], ...], where the
// video plays a sound of its own and the music stops for it.
const fs = require("fs");
const { writeWav } = require("./lib/wav.cjs");

const [cuesFile, outFile] = process.argv.slice(2);
if (!cuesFile || !outFile) {
  console.error("Usage: music.cjs cues.json music.wav");
  process.exit(1);
}
const cues = JSON.parse(fs.readFileSync(cuesFile, "utf8"));
const SR = 44100;
const BPM = cues.bpm ?? 112;
const BEAT = 60 / BPM;
const BAR = 4 * BEAT;
const DUCK_DB = cues.duck ?? -10; // under the narration
const DRUMS = Math.pow(10, (cues.drums ?? 0) / 20);
const LEVEL_DB = cues.level ?? -21; // the bed's loudness (RMS) between lines

const seconds = cues.seconds;
const N = Math.ceil(seconds * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const reverbIn = new Float32Array(N);

const chapters = (cues.chapters ?? []).map((c) => (typeof c === "number" ? { at: c } : c));
const outro = chapters.find((c) => /outro/i.test(c.title ?? ""))?.at ?? seconds - 8;
const dropAt = chapters.find((c) => c.at > 1 && c.at < outro)?.at ?? Math.min(8, seconds / 4);
// The bars line up so one starts right where the beat drops; the outro starts on the bar nearest it.
const origin = dropAt - Math.ceil(dropAt / BAR) * BAR;
const barAt = (i) => origin + i * BAR;
const bars = Math.ceil((seconds - origin) / BAR) + 1;
const outroBar = Math.round((outro - origin) / BAR);
const lastBar = cues.toTheEnd ? Math.max(outroBar + 1, Math.floor((seconds - origin) / BAR) - 2) : outroBar + 2;
const dropBar = Math.round((dropAt - origin) / BAR);

// ---- Sound sources ----------------------------------------------------------------------------------

const TABLE = 4096;
function table(harmonics) {
  const t = new Float32Array(TABLE + 1);
  for (let i = 0; i <= TABLE; i++) {
    let v = 0;
    for (const [n, a] of harmonics) v += a * Math.sin((2 * Math.PI * n * i) / TABLE);
    t[i] = v;
  }
  let peak = 0;
  for (const v of t) peak = Math.max(peak, Math.abs(v));
  return t.map((v) => v / peak);
}
// A warm, band-limited saw (no aliasing below the 16th harmonic), and a soft hollow tone for the bass.
const WARM = table(Array.from({ length: 16 }, (_, k) => [k + 1, Math.exp(-(k + 1) / 6) / (k + 1)]));
const ROUND = table([[1, 1], [2, 0.18], [3, 0.08]]);
const read = (tab, phase) => {
  const x = (phase - Math.floor(phase)) * TABLE;
  const i = Math.floor(x);
  return tab[i] + (tab[i + 1] - tab[i]) * (x - i);
};
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// A deterministic noise (the same music every time).
let seed = 12345;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
};

// A biquad filter (RBJ cookbook), one sample at a time.
function biquad(type, freq, q) {
  let b0, b1, b2, a1, a2;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const set = (f) => {
    const w = (2 * Math.PI * Math.min(f, SR * 0.45)) / SR;
    const cos = Math.cos(w);
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    if (type === "lp") [b0, b1, b2] = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
    else if (type === "hp") [b0, b1, b2] = [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2];
    else [b0, b1, b2] = [alpha, 0, -alpha];
    [b0, b1, b2] = [b0 / a0, b1 / a0, b2 / a0];
    a1 = (-2 * cos) / a0;
    a2 = (1 - alpha) / a0;
  };
  set(freq);
  const f = (x) => {
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
  f.set = set;
  return f;
}

const add = (i, l, r, send = 0) => {
  if (i < 0 || i >= N) return;
  L[i] += l;
  R[i] += r;
  reverbIn[i] += (l + r) * 0.5 * send;
};

// The kicks' times, for the pads and bass to dip under each one (the "pump").
const kicks = [];
function pump(t) {
  // Binary search for the last kick at or before t.
  let lo = 0, hi = kicks.length - 1, k = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (kicks[mid] <= t) {
      k = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  if (k < 0) return 1;
  return 1 - 0.45 * Math.exp(-(t - kicks[k]) / 0.11);
}

// ---- The song -----------------------------------------------------------------------------------------

// D, A, Bm, G: the pads' voicings (close, moving little), the arpeggio's notes, the bass's root.
const CHORDS = cues.chords ?? [
  { pad: [50, 57, 62, 66], arp: [74, 78, 81, 86, 90], bass: 38 },
  { pad: [49, 57, 61, 64], arp: [73, 76, 81, 85, 88], bass: 33 },
  { pad: [50, 54, 59, 62], arp: [71, 74, 78, 83, 86], bass: 35 },
  { pad: [50, 55, 59, 62], arp: [71, 74, 79, 83, 86], bass: 31 },
];
const chordOf = (bar) => CHORDS[((bar % 4) + 4) % 4];
const drumsIn = (bar) => bar >= dropBar && bar < outroBar;

function kick(t0, vel = 1) {
  const len = Math.round(0.45 * SR);
  const start = Math.round(t0 * SR);
  let phase = 0;
  for (let j = 0; j < len; j++) {
    const t = j / SR;
    phase += (52 + 90 * Math.exp(-t / 0.03)) / SR;
    const click = j < 90 ? noise() * 0.25 * (1 - j / 90) : 0;
    const v = (Math.sin(2 * Math.PI * phase) * Math.exp(-t / 0.15) + click) * 0.55 * vel;
    add(start + j, v, v);
  }
}

function clap(t0, vel = 1) {
  const bp = biquad("bp", 1400, 0.9);
  const len = Math.round(0.35 * SR);
  const start = Math.round(t0 * SR);
  for (let j = 0; j < len; j++) {
    const t = j / SR;
    // Three quick bursts, then the tail.
    const burst = t < 0.03 ? Math.exp(-((t % 0.01) / 0.003)) : 0;
    const env = Math.max(burst, Math.exp(-(t - 0.02) / 0.07) * (t > 0.02 ? 1 : 0));
    const v = bp(noise()) * env * 0.5 * vel;
    add(start + j, v * 0.9, v, 0.5);
  }
}

function hat(t0, open = false, vel = 1) {
  const hp = biquad("hp", 7500, 0.7);
  const len = Math.round((open ? 0.3 : 0.07) * SR);
  const start = Math.round(t0 * SR);
  const tau = open ? 0.11 : 0.022;
  for (let j = 0; j < len; j++) {
    const v = hp(noise()) * Math.exp(-j / SR / tau) * 0.16 * vel;
    add(start + j, v * 0.8, v * 1.1, 0.1);
  }
}

// A chord of pad notes from t0 for `dur` s, the attack and release soft.
function pad(t0, dur, notes, level) {
  const start = Math.round(t0 * SR);
  const attack = 0.4;
  const release = 0.9;
  const len = Math.round((dur + release) * SR);
  const lp = [biquad("lp", 1800, 0.6), biquad("lp", 1800, 0.6)];
  const phases = notes.flatMap(() => [noise(), noise()]);
  for (let j = 0; j < len; j++) {
    const t = j / SR;
    const env = Math.min(1, t / attack) * (t > dur ? Math.exp(-(t - dur) / (release / 3)) : 1);
    if (j % 64 === 0) {
      // The filter opens and closes slowly, a little breath in the sound.
      const f = 1500 + 900 * Math.sin(2 * Math.PI * (t0 + t) * 0.11);
      lp[0].set(f);
      lp[1].set(f * 1.05);
    }
    let l = 0;
    let r = 0;
    notes.forEach((m, k) => {
      const f = hz(m);
      phases[2 * k] += (f * Math.pow(2, 7 / 1200)) / SR;
      phases[2 * k + 1] += (f * Math.pow(2, -7 / 1200)) / SR;
      l += read(WARM, phases[2 * k]);
      r += read(WARM, phases[2 * k + 1]);
    });
    const g = env * level * pump(t0 + t);
    add(start + j, lp[0](l) * g, lp[1](r) * g, 0.55);
  }
}

// One plucked note: a sine with a touch of overtone, a fast attack and a quick decay.
function pluck(t0, midi, vel, pan, out) {
  const start = Math.round(t0 * SR);
  const len = Math.round(0.6 * SR);
  const f = hz(midi);
  for (let j = 0; j < len; j++) {
    const t = j / SR;
    const env = Math.min(1, t / 0.003) * Math.exp(-t / 0.11);
    const v = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / 0.04)) * env * vel;
    const i = start + j;
    if (i >= 0 && i < N) {
      out[0][i] += v * (1 - pan);
      out[1][i] += v * (1 + pan);
    }
  }
}

function bassNote(t0, dur, midi, vel) {
  const start = Math.round(t0 * SR);
  const len = Math.round((dur + 0.05) * SR);
  const f = hz(midi);
  const lp = biquad("lp", 700, 0.8);
  let phase = 0;
  for (let j = 0; j < len; j++) {
    const t = j / SR;
    phase += f / SR;
    const env = Math.min(1, t / 0.006) * (0.65 + 0.35 * Math.exp(-t / 0.08)) * (t > dur ? Math.exp(-(t - dur) / 0.015) : 1);
    const v = lp(read(ROUND, phase) + 0.35 * read(WARM, phase)) * env * vel * pump(t0 + t);
    add(start + j, v, v);
  }
}

// A swell into a chapter: noise rising through a sweeping band-pass, ending on it with a soft low thud.
function swell(at) {
  const len = 1.7;
  const start = Math.round((at - len) * SR);
  const bpL = biquad("bp", 400, 2.5);
  const bpR = biquad("bp", 420, 2.5);
  for (let j = 0; j < len * SR; j++) {
    const x = j / (len * SR);
    if (j % 32 === 0) {
      const f = 300 * Math.pow(25, x);
      bpL.set(f);
      bpR.set(f * 1.04);
    }
    const env = x * x * 0.32;
    add(start + j, bpL(noise()) * env, bpR(noise()) * env, 0.6);
  }
  const hit = Math.round(at * SR);
  let phase = 0;
  for (let j = 0; j < 1.2 * SR; j++) {
    const t = j / SR;
    phase += (38 + 30 * Math.exp(-t / 0.08)) / SR;
    const v = Math.sin(2 * Math.PI * phase) * Math.exp(-t / 0.35) * 0.5;
    add(hit + j, v, v, 0.3);
  }
}

// The kicks first, so the pads and bass of each bar dip under its kicks.
const breathBar = (b) => (b - dropBar) % 8 === 7;
for (let b = dropBar; b < Math.min(bars, outroBar); b++)
  for (let q = 0; q < 4; q++) if (!(breathBar(b) && q === 3)) kicks.push(barAt(b) + q * BEAT);

// Everything, bar by bar.
const arpL = new Float32Array(N);
const arpR = new Float32Array(N);
const ARP = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 1, 3, 2, 4, 3, 1];
for (let b = 0; b < bars; b++) {
  const t = barAt(b);
  if (t > seconds) break;
  if (t + BAR < 0) continue;
  const chord = chordOf(b);
  const ending = b >= outroBar;
  const last = ending && b === lastBar;
  if (b > lastBar) continue;
  // The pads, all the way through, the last chord held.
  pad(t, last ? 4 * BAR : BAR, chord.pad, 0.05);
  // The arpeggio: sixteenths, softer before the drop and while it ends.
  const soft = b < dropBar || ending ? 0.8 : 1;
  if (!last)
    for (let s = 0; s < 16; s++) {
      const accent = s % 4 === 0 ? 1 : s % 2 === 0 ? 0.75 : 0.6;
      pluck(t + s * (BEAT / 4), chord.arp[ARP[s]], 0.13 * accent * soft, s % 2 ? 0.35 : -0.35, [arpL, arpR]);
    }
  // A soft pulse of hats before the drop, from the second bar of the intro.
  if (b < dropBar && b >= dropBar - 4)
    for (let e = 0; e < 4; e++) hat(t + e * BEAT + BEAT / 2, false, 0.6);
  if (drumsIn(b)) {
    // Every 8th bar a lighter one, the kick out on its last beat, for a breath.
    const breath = breathBar(b);
    for (let q = 0; q < 4; q++) if (!(breath && q === 3)) kick(t + q * BEAT, (q === 0 ? 1 : 0.9) * DRUMS);
    clap(t + BEAT, 0.8 * DRUMS);
    clap(t + 3 * BEAT, 0.8 * DRUMS);
    for (let e = 0; e < 4; e++) hat(t + e * BEAT + BEAT / 2, breath && e === 3, 0.9 * DRUMS);
    for (let e = 0; e < 8; e++) {
      const note = chord.bass + (e === 6 ? 12 : 0);
      bassNote(t + e * (BEAT / 2), BEAT / 2 * 0.8, note, 0.22 * DRUMS);
    }
  }
}
for (const c of chapters) if (c.at > dropAt + 1 && c.at < outro + 0.5) swell(c.at);

// The arpeggio's ping-pong delay (a dotted eighth), then into the mix with a little reverb.
{
  const d = Math.round(BEAT * 0.75 * SR);
  const fb = 0.32;
  const wet = 0.3;
  const dl = new Float32Array(N);
  const dr = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const inL = arpL[i];
    const inR = arpR[i];
    const pl = i >= d ? dr[i - d] : 0;
    const pr = i >= d ? dl[i - d] : 0;
    dl[i] = inL * 0.6 + pl * fb;
    dr[i] = inR * 0.6 + pr * fb;
    L[i] += inL + dl[i] * wet;
    R[i] += inR + dr[i] * wet;
    reverbIn[i] += (inL + inR) * 0.2;
  }
}

// Freeverb: eight damped combs and four all-passes a side.
{
  const COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const ALLPASSES = [556, 441, 341, 225];
  const room = 0.82;
  const damp = 0.25;
  const wet = 0.2;
  for (const [out, spread] of [[L, 0], [R, 23]]) {
    const combs = COMBS.map((n) => ({ buf: new Float32Array(n + spread), i: 0, store: 0 }));
    const aps = ALLPASSES.map((n) => ({ buf: new Float32Array(n + spread), i: 0 }));
    for (let s = 0; s < N; s++) {
      const x = reverbIn[s] * 0.015;
      let y = 0;
      for (const c of combs) {
        const o = c.buf[c.i];
        c.store = o * (1 - damp) + c.store * damp;
        c.buf[c.i] = x + c.store * room;
        c.i = (c.i + 1) % c.buf.length;
        y += o;
      }
      for (const a of aps) {
        const o = a.buf[a.i];
        a.buf[a.i] = y + o * 0.5;
        a.i = (a.i + 1) % a.buf.length;
        y = o - y;
      }
      out[s] += y * wet * 3;
    }
  }
}

// ---- Level, ducking, fades ------------------------------------------------------------------------

let sum = 0;
for (let i = 0; i < N; i++) sum += L[i] * L[i] + R[i] * R[i];
const rms = Math.sqrt(sum / (2 * N));
const gain = Math.pow(10, LEVEL_DB / 20) / rms;

// Quieter under each line of narration: down over 0.25 s before it, back up over 0.6 s after.
const duck = Math.pow(10, DUCK_DB / 20);
const speech = (cues.speech ?? []).map(([a, b]) => [a - 0.25, b + 0.15]).sort((x, y) => x[0] - y[0]);
const merged = [];
for (const s of speech) {
  const last = merged[merged.length - 1];
  if (last && s[0] <= last[1] + 0.6) last[1] = Math.max(last[1], s[1]);
  else merged.push([...s]);
}
const duckAt = (t) => {
  let g = 1;
  for (const [a, b] of merged) {
    if (t < a - 0.25 || t > b + 0.6) continue;
    const into = t < a ? (t - (a - 0.25)) / 0.25 : t > b ? 1 - (t - b) / 0.6 : 1;
    const shaped = 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, into)));
    g = Math.min(g, 1 - (1 - duck) * shaped);
  }
  return g;
};
// Gone over 0.7 s before each silence, back over 0.9 s after it.
const silent = cues.silent ?? [];
const heardAt = (t) =>
  silent.reduce((g, [a, b]) => Math.min(g, t < a ? Math.min(1, (a - t) / 0.7) : t > b ? Math.min(1, (t - b) / 0.9) : 0), 1);
const fadeIn = 1.2;
const fadeOut = Math.min(4, seconds / 4);
const out = new Float32Array(2 * N);
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  let g = gain * duckAt(t) * heardAt(t);
  if (t < fadeIn) g *= t / fadeIn;
  if (t > seconds - fadeOut) g *= Math.max(0, (seconds - t) / fadeOut);
  // A gentle saturation instead of a hard clip.
  const l = Math.tanh(L[i] * g * 1.4) / 1.4;
  const r = Math.tanh(R[i] * g * 1.4) / 1.4;
  out[2 * i] = l;
  out[2 * i + 1] = r;
  peak = Math.max(peak, Math.abs(l), Math.abs(r));
}
writeWav(outFile, { rate: SR, channels: 2, samples: out });
console.log(
  `Music: ${seconds.toFixed(1)} s, beat drops at ${dropAt.toFixed(1)} s, outro at ${outro.toFixed(1)} s, ` +
    `${chapters.length} chapters, ducked under ${merged.length} stretches of narration, peak ${peak.toFixed(2)}`
);
