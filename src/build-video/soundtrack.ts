import {FRAMES_PER_SECOND} from "./picture";
import type {Storyboard, videoTiming} from "./storyboard";
import type {Take} from "./take";

// What a build video sounds like, all made here: a click as each part lands, a soft zip as a wire's run, the
// drill in a cut, a rising tone as the power comes on, then the circuit's own buzzers and speakers as
// high and as loud as the simulator has them, which is how they sound in the editor
// (src/simulation-player/sound.ts).

export const SAMPLE_RATE = 48_000;

// How loud each is, of what there is to give. Many clicks close together are each a little softer.
const CLICK = 0.5;
const ZIP = 0.12;
const DRILL = 0.14;
const POWER = 0.16;
const CIRCUIT = 0.16;
// How quickly a tone follows what it's told, in s: at once to an ear, with no click.
const FOLLOWS = 0.012;
// How long the circuit takes to go quiet as the end card comes, in s.
const FADES = 1.2;

/** `chimes`: as the end card comes. */
export async function soundtrack(plan: Storyboard, take: Take | undefined, chimes: boolean, {intro, duration, seconds}: ReturnType<typeof videoTiming>): Promise<AudioBuffer> {
  const {arrivals} = plan;
  const on = plan.on + intro, card = plan.card + intro;
  const context = new OfflineAudioContext(2, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE);
  // Holds it under full however much sounds at once.
  const out = context.createDynamicsCompressor();
  out.threshold.value = -9;
  out.ratio.value = 6;
  out.connect(context.destination);

  const hiss = context.createBuffer(1, SAMPLE_RATE, SAMPLE_RATE);
  hiss.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });

  /** A swell that's at its loudest after `rise` s and gone after `lasts`. */
  const swell = (at: number, loud: number, rise: number, lasts: number, pan = 0) => {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(loud, at + rise);
    gain.gain.exponentialRampToValueAtTime(1e-4, at + lasts);
    gain.connect(new StereoPannerNode(context, {pan})).connect(out);
    return gain;
  };
  const noise = (at: number, lasts: number, type: BiquadFilterType, from: number, to: number, into: AudioNode, sharp = 1) => {
    const source = new AudioBufferSourceNode(context, {buffer: hiss, loop: true});
    const band = new BiquadFilterNode(context, {type, frequency: from, Q: sharp});
    band.frequency.setValueAtTime(from, at);
    band.frequency.exponentialRampToValueAtTime(to, at + lasts);
    source.connect(band).connect(into);
    source.start(at, Math.random());
    source.stop(at + lasts);
  };
  const tone = (at: number, lasts: number, type: OscillatorType, from: number, to: number, into: AudioNode) => {
    const source = new OscillatorNode(context, {type, frequency: from});
    source.frequency.setValueAtTime(from, at);
    source.frequency.exponentialRampToValueAtTime(to, at + lasts);
    source.connect(into);
    source.start(at);
    source.stop(at + lasts);
  };
  const click = (at: number, loud: number, pitch: number, pan = 0) => {
    noise(at, 0.03, "bandpass", 2600 * pitch, 1500 * pitch, swell(at, loud, 0.001, 0.03, pan), 0.9);
    tone(at, 0.07, "sine", 300 * pitch, 140 * pitch, swell(at, loud * 0.7, 0.002, 0.07, pan));
  };

  const crowded = Math.min(1, Math.max(0.45, 5 / Math.max(1, arrivals.length / Math.max(1, plan.on - 1.4))));
  arrivals.forEach(({item, from: start, lands: end}, i) => {
    const from = start + intro, lands = end + intro;
    // No two the same, and each from a place of its own.
    const other = Math.sin(i * 12.9) , pan = 0.35 * Math.sin(i * 4.1);
    if (item.kind === "part") click(lands, CLICK * crowded, 1 + 0.16 * other, pan);
    else if (item.kind === "chip") {
      click(lands, CLICK, 0.72, pan);
      click(lands + 0.055, CLICK * 0.8, 0.9, pan);
    } else if (item.kind === "wire") {
      noise(from, lands - from, "bandpass", 900, 2600 + 500 * other, swell(from, ZIP * crowded, (lands - from) * 0.6, lands - from, pan), 2.5);
      click(lands, CLICK * 0.3 * crowded, 1.5 + 0.2 * other, pan);
    } else {
      tone(lands - 0.24, 0.24, "sawtooth", 130, 95, swell(lands - 0.24, DRILL * 0.5, 0.05, 0.24, pan));
      noise(lands - 0.24, 0.24, "bandpass", 1800, 1100, swell(lands - 0.24, DRILL, 0.06, 0.24, pan), 1.5);
    }
  });

  if (take) {
    click(on, CLICK, 0.8);
    for (const [after, pitch] of [[0, 440], [0.09, 660]]) tone(on + after, 0.7, "sine", pitch, pitch, swell(on + after, POWER, 0.03, 0.7));
    circuitOf(context, out, take, {on, card, seconds});
    for (const {at} of take.touches) click(on + at, CLICK * 0.7, 1.25);
  }
  if (chimes) for (const [after, pitch] of [[0.15, 523.25], [0.27, 659.25], [0.39, 783.99]]) {
    tone(plan.card + duration + after, 1.4, "sine", pitch, pitch, swell(card + after, POWER * 0.55, 0.02, 1.4));
  }
  return context.startRendering();
}

// Its buzzers and speakers, and its relays' clicks.
function circuitOf(context: OfflineAudioContext, out: AudioNode, {circuit, frames}: Take, {on, card, seconds}: Pick<Storyboard, "on" | "card" | "seconds">) {
  const master = context.createGain();
  master.gain.setValueAtTime(1, card);
  master.gain.linearRampToValueAtTime(0, Math.min(seconds, card + FADES));
  master.connect(out);
  circuit.actions.forEach(({kind, tone}, i) => {
    if (kind !== "sound" || !frames.some(({actions, pitches}) => actions[i] > 0.01 && pitches[i] > 0)) return;
    const source = new OscillatorNode(context, {type: tone !== undefined ? "square" : "triangle"});
    const volume = new GainNode(context, {gain: 0});
    source.connect(new BiquadFilterNode(context, {type: "lowpass", frequency: 5000})).connect(volume).connect(master);
    frames.forEach(({actions, pitches}, frame) => {
      const at = on + frame / FRAMES_PER_SECOND, pitch = pitches[i];
      if (pitch > 0) source.frequency.setTargetAtTime(Math.max(20, Math.min(12_000, pitch)), at, FOLLOWS);
      volume.gain.setTargetAtTime(pitch > 0 ? CIRCUIT * Math.min(1, actions[i]) : 0, at, FOLLOWS);
    });
    source.start(on);
  });
}
