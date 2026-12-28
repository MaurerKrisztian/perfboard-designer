import {RATE, type Result} from "./render";

export interface Clip {
  name: string;
  samples: Float32Array;
}

const TAU = Math.PI * 2;

// A repeatable broadband source makes the difference between circuits easy to
// hear without supplying a recording. Short, decaying notes with bright attacks.
export function testClip(kind: string): Clip {
  const notes = [110, 165, 220, 330, 440, 554.37, 659.26, 880, 659.26, 330];
  const samples = new Float32Array(5 * RATE);
  for (let i = 0; i < samples.length; i++) {
    const time = i / RATE;
    if (kind === "Sweep") {
      const rate = Math.log(1000) / 5;
      samples[i] = 0.9 * Math.sin(TAU * 20 * Math.expm1(rate * time) / rate);
    } else if (kind === "Sine") {
      samples[i] = 0.9 * Math.sin(TAU * 440 * time);
    } else {
      const t = time % 0.5;
      const phase = TAU * notes[Math.floor(2 * time)] * t;
      const envelope = Math.min(1, t * 250, (0.5 - t) * 50) * Math.exp(-4 * t);
      samples[i] = 0.95 * envelope * (0.65 * Math.sin(phase) + 0.3 * Math.sin(phase * 2)
        + Math.exp(-7 * t) * (0.24 * Math.sin(phase * 5) + 0.16 * Math.sin(phase * 9)));
    }
  }
  return {name: kind, samples};
}

// decodeAudioData decodes a whole file. Check both file size and duration first,
// even if only five seconds of the recording are selected for the solver.
async function checkDuration(file: File, signal: AbortSignal) {
  const audio = new Audio();
  const url = URL.createObjectURL(file);
  const unsupported = new Error("Cannot read this recording. Try a WAV or MP3 file.");
  let timer: number | undefined;
  try {
    await new Promise<void>((resolve, reject) => {
      timer = window.setTimeout(() => reject(unsupported), 10000);
      audio.preload = "metadata";
      audio.onloadedmetadata = () => resolve();
      audio.onerror = () => reject(unsupported);
      signal.onabort = () => reject(unsupported);
      audio.src = url;
    });
    if (!(audio.duration > 0 && audio.duration <= 120)) throw new Error("Choose a recording up to two minutes long.");
  } finally {
    clearTimeout(timer);
    signal.onabort = null;
    audio.removeAttribute("src");
    audio.load();
    URL.revokeObjectURL(url);
  }
}

export async function decode(file: File, signal: AbortSignal): Promise<Clip> {
  if (!file.size || file.size > 16 * 1024 * 1024) throw new Error("Choose a non-empty audio file under 16 MB.");
  await checkDuration(file, signal);
  const bytes = await file.arrayBuffer();
  signal.throwIfAborted();
  const context = new OfflineAudioContext(1, 1, RATE);
  const audio = await context.decodeAudioData(bytes);
  signal.throwIfAborted();
  if (audio.length > RATE * 120 || audio.length < RATE / 20) throw new Error("Choose a recording between 0.05 and 120 seconds.");
  const samples = new Float32Array(audio.length);
  for (let c = 0; c < audio.numberOfChannels; c++) {
    const channel = audio.getChannelData(c);
    for (let i = 0; i < samples.length; i++) samples[i] += channel[i] / audio.numberOfChannels;
  }
  return {name: file.name, samples};
}

export function preview(samples: Float32Array, gain = 1): Float32Array {
  // A 4 ms fade at the edges of a cut avoids clicks. Bound playback and WAV
  // samples identically, preserving the raw voltage measurements separately.
  const fade = Math.round(RATE * 0.004);
  return samples.map((value, i) => Math.max(-1, Math.min(1, value * gain))
    * Math.min(1, i / fade, (samples.length - i - 1) / fade));
}

export function processed(result: Result, normalize: boolean): Float32Array {
  return preview(result.samples, normalize && result.peak >= 1e-6 ? 0.9 / result.peak : 1);
}

export function wav(samples: Float32Array): ArrayBuffer {
  const bytes = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(bytes);
  const text = (offset: number, tag: string) => {
    for (let i = 0; i < tag.length; i++) view.setUint8(offset + i, tag.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, bytes.byteLength - 8, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) view.setInt16(44 + i * 2, Math.round(samples[i] * 32767), true);
  return bytes;
}
