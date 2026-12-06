// WAV files in and out, as plain sample arrays: 16-, 24- or 32-bit PCM or 32-bit float in, mixed down
// to mono (or kept as interleaved stereo with `keepChannels`); 32-bit float out.
const fs = require("fs");

/** Reads a WAV: {rate, channels, samples} (Float32Array, -1..1; interleaved if channels > 1). */
function readWav(file, { keepChannels = false } = {}) {
  const buf = fs.readFileSync(file);
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") throw new Error(`${file} isn't a WAV file`);
  let fmt;
  let data;
  for (let at = 12; at + 8 <= buf.length; ) {
    const id = buf.toString("ascii", at, at + 4);
    const size = buf.readUInt32LE(at + 4);
    if (id === "fmt ") {
      let format = buf.readUInt16LE(at + 8);
      // WAVE_FORMAT_EXTENSIBLE: the real format is the first two bytes of its sub-format GUID.
      if (format === 0xfffe) format = buf.readUInt16LE(at + 8 + 24);
      fmt = { format, channels: buf.readUInt16LE(at + 10), rate: buf.readUInt32LE(at + 12), bits: buf.readUInt16LE(at + 22) };
    } else if (id === "data") data = buf.subarray(at + 8, at + 8 + size);
    at += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error(`${file}: no fmt or data chunk`);
  const { format, channels, rate, bits } = fmt;
  const bytes = bits / 8;
  const frames = Math.floor(data.length / (bytes * channels));
  const read =
    format === 3 && bits === 32
      ? (o) => data.readFloatLE(o)
      : format === 1 && bits === 16
      ? (o) => data.readInt16LE(o) / 32768
      : format === 1 && bits === 24
      ? (o) => data.readIntLE(o, 3) / 8388608
      : format === 1 && bits === 32
      ? (o) => data.readInt32LE(o) / 2147483648
      : null;
  if (!read) throw new Error(`${file}: WAV format ${format}, ${bits}-bit, isn't read here`);
  if (keepChannels) {
    const samples = new Float32Array(frames * channels);
    for (let i = 0; i < samples.length; i++) samples[i] = read(i * bytes);
    return { rate, channels, samples };
  }
  const samples = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let c = 0; c < channels; c++) sum += read((f * channels + c) * bytes);
    samples[f] = sum / channels;
  }
  return { rate, channels: 1, samples };
}

/** Writes {rate, channels, samples} as a 32-bit float WAV. */
function writeWav(file, { rate, channels = 1, samples }) {
  const header = Buffer.alloc(44);
  const dataBytes = samples.length * 4;
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + dataBytes, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(3, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * channels * 4, 28);
  header.writeUInt16LE(channels * 4, 32);
  header.writeUInt16LE(32, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(dataBytes, 40);
  const body = Buffer.from(samples.buffer, samples.byteOffset, dataBytes);
  fs.writeFileSync(file, Buffer.concat([header, body]));
}

/**
 * A mono WAV without the quiet before its first sound and after its last (below -45 dBFS, in 10 ms
 * windows), keeping `lead` s before and `tail` s after, faded in and out over 5 ms.
 */
function trimSilence({ rate, samples }, { threshold = 0.0056, lead = 0.04, tail = 0.12 } = {}) {
  const win = Math.round(rate * 0.01);
  const loud = (i) => {
    let peak = 0;
    for (let j = i; j < Math.min(i + win, samples.length); j++) peak = Math.max(peak, Math.abs(samples[j]));
    return peak > threshold;
  };
  let first = 0;
  while (first < samples.length && !loud(first)) first += win;
  let last = samples.length - win;
  while (last > first && !loud(last)) last -= win;
  const from = Math.max(0, first - Math.round(lead * rate));
  const to = Math.min(samples.length, last + win + Math.round(tail * rate));
  const out = samples.slice(from, Math.max(from, to));
  const fade = Math.min(Math.round(rate * 0.005), Math.floor(out.length / 2));
  for (let i = 0; i < fade; i++) {
    out[i] *= i / fade;
    out[out.length - 1 - i] *= i / fade;
  }
  return { rate, channels: 1, samples: out };
}

/**
 * Brings speech to `targetDb` (dBFS RMS over its voiced 50 ms windows, those above -40 dBFS), so every
 * line sounds as loud as the others, keeping its peaks under -1 dBFS.
 */
function levelSpeech(samples, rate, targetDb = -20) {
  const win = Math.round(rate * 0.05);
  let power = 0;
  let windows = 0;
  let peak = 0;
  for (let i = 0; i + win <= samples.length; i += win) {
    let sum = 0;
    for (let j = i; j < i + win; j++) sum += samples[j] * samples[j];
    if (sum / win > 1e-4) {
      power += sum / win;
      windows++;
    }
  }
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  if (!windows || !peak) return samples;
  const gain = Math.min(10 ** (targetDb / 20) / Math.sqrt(power / windows), 0.89 / peak);
  return samples.map((s) => s * gain);
}

module.exports = { readWav, writeWav, trimSilence, levelSpeech };
