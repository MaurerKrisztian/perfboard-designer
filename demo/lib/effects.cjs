// The quiet sounds of things moving in a case video's 3D shots, made here from nothing: a scene notes them in its
// timeline (`effects`: [{sound, at}]), and make.cjs puts them under the voice.
const RATE = 48000;

// The same noise every time, so a cut made again sounds the same.
function noise(seed) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff) - 1;
}
const ring = (t, hz, decay) => Math.sin(2 * Math.PI * hz * t) * Math.exp(-t / decay);

// Each a length in seconds, how loud (peak, before `level`), and its sample at t.
const SOUNDS = {
  // A plastic hook finding its window: a snap, and the lid seating a moment later.
  click: [0.16, 1, (n) => (t) => {
    const second = t - 0.028;
    return 0.55 * n() * Math.exp(-t / 0.0022) + 0.4 * ring(t, 2350, 0.006) + 0.25 * ring(t, 980, 0.013)
      + (second > 0 ? 0.35 * n() * Math.exp(-second / 0.003) + 0.5 * ring(second, 420, 0.018) : 0);
  }],
  // Something light set down.
  tap: [0.2, 0.7, (n) => (t) => 0.22 * n() * Math.exp(-t / 0.004) + 0.7 * ring(t, 210, 0.03) + 0.2 * ring(t, 640, 0.012)],
  tick: [0.05, 0.3, (n) => (t) => 0.5 * ring(t, 1900, 0.005) + 0.3 * n() * Math.exp(-t / 0.0015)],
  // The camera on its way.
  whoosh: [0.9, 0.35, (n) => {
    let a = 0, b = 0;
    return (t) => {
      const swell = Math.sin((Math.PI * t) / 0.9) ** 2;
      const k = 0.03 + 0.07 * swell;
      a += k * (n() - a);
      b += k * (a - b);
      return b * swell * 5;
    };
  }],
};

/** Every effect as one mono track of `seconds`, the loudest of them `level` dB (peak). */
function effectsTrack(effects, seconds, level = -21) {
  const samples = new Float32Array(Math.ceil(seconds * RATE));
  effects.forEach(({ sound, at }, i) => {
    if (!SOUNDS[sound]) throw new Error(`No sound "${sound}"`);
    const [length, loud, make] = SOUNDS[sound];
    const wave = make(noise(i + 7));
    const raw = Float32Array.from({ length: Math.round(length * RATE) }, (_, k) => wave(k / RATE));
    const peak = raw.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    const gain = (loud * 10 ** (level / 20)) / peak;
    const from = Math.round(at * RATE);
    raw.forEach((v, k) => { if (from + k >= 0 && from + k < samples.length) samples[from + k] += v * gain; });
  });
  return { rate: RATE, channels: 1, samples };
}

module.exports = { effectsTrack };
