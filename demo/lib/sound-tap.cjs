// Records what the page itself plays (the simulator's buzzers, the audio preview) while a scene is filmed:
// the recorder films pictures only. Every AudioContext's way out is tapped with a worklet, which hands over
// the samples as they're played, and each is written as a WAV with the moment it starts, on the director's
// clock, so make.cjs lays it in the video where it was heard (the narrator's `sounds`).
const fs = require("fs");
const path = require("path");
const { writeWav } = require("./wav.cjs");

const BUILD = process.env.DEMO_BUILD_DIR || path.join(__dirname, "..", "build");
// rollCamera()'s mark shows this long, and the video starts as it goes (tools/demo-video/director.cjs).
const ROLL_MARK_MS = 100;

function tapPage() {
  const taps = (window.__soundTaps = []);
  const worklet = URL.createObjectURL(
    new Blob(
      [
        `registerProcessor("tap", class extends AudioWorkletProcessor {
          process([input]) {
            if (input[0]) this.port.postMessage({frame: currentFrame, samples: input[0].slice()});
            return true;
          }
        });`,
      ],
      { type: "text/javascript" }
    )
  );
  const connect = AudioNode.prototype.connect;
  const tapOf = (context) => {
    let tap = taps.find((t) => t.context === context);
    if (tap) return tap.gain;
    const gain = context.createGain();
    tap = { context, gain, rate: context.sampleRate, chunks: [], offsets: [] };
    taps.push(tap);
    connect.call(gain, context.destination);
    context.audioWorklet.addModule(worklet).then(() => {
      const node = new AudioWorkletNode(context, "tap", { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 1, channelCountMode: "explicit" });
      node.port.onmessage = ({ data }) => {
        tap.chunks.push(data);
        // When the context's own time 0 was, on the wall clock: the messages come late, never early.
        tap.offsets.push(Date.now() - (data.frame / context.sampleRate) * 1000);
      };
      connect.call(gain, node);
    });
    return gain;
  };
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to instanceof AudioDestinationNode && !taps.some((t) => t.gain === this)) return connect.call(this, tapOf(this.context), ...rest);
    return connect.call(this, to, ...rest);
  };
}

/** Taps every page opened from here on: call it before the scene's first d.open(). */
const tapSound = (d) => d.page.addInitScript(tapPage);

/**
 * What the page played since the camera rolled, written to build/sounds/<name>-<n>.wav: [{file, at}], `at` in
 * the director's ms. Call it at the scene's end, before the page closes.
 */
async function collectSound(d, name) {
  const rolled = Date.now() - d.elapsed();
  const taps = await d.page.evaluate(() =>
    window.__soundTaps.map(({ rate, chunks, offsets }) => {
      if (!chunks.length) return undefined;
      const first = chunks[0].frame;
      const last = chunks[chunks.length - 1];
      const all = new Float32Array(last.frame + last.samples.length - first);
      for (const { frame, samples } of chunks) all.set(samples, frame - first);
      const early = [...offsets].sort((a, b) => a - b)[Math.floor(offsets.length * 0.05)];
      let text = "";
      const bytes = new Uint8Array(all.buffer);
      for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
      return { rate, startedAt: early + (first / rate) * 1000, samples: btoa(text) };
    })
  );
  const dir = path.join(BUILD, "sounds");
  fs.mkdirSync(dir, { recursive: true });
  return taps.flatMap((tap, i) => {
    if (!tap) return [];
    const bytes = Buffer.from(tap.samples, "base64");
    let samples = new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
    let at = tap.startedAt - rolled - ROLL_MARK_MS;
    // What was played before the camera rolled isn't in the video.
    const skip = Math.max(0, Math.round((-at / 1000) * tap.rate));
    samples = samples.subarray(skip);
    at = Math.max(0, at);
    if (!samples.some((v) => Math.abs(v) > 1e-4)) return [];
    const file = path.join(dir, `${name}-${i}.wav`);
    writeWav(file, { rate: tap.rate, channels: 1, samples });
    return [{ file: path.basename(file), at: Math.round(at) }];
  });
}

module.exports = { tapSound, collectSound };
