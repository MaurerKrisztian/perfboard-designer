import {
  AudioBufferSource, BufferTarget, canEncodeAudio, canEncodeVideo, CanvasSource, Mp4OutputFormat, Output, type VideoCodec, WebMOutputFormat,
} from "mediabunny";
import {FRAMES_PER_SECOND, type Picture, SHORT_SIDE} from "./picture";
import {SAMPLE_RATE} from "./soundtrack";

// The video file, encoded by the browser itself (WebCodecs) and put together here by mediabunny: an MP4 with
// H.264, which is what the apps for short videos take, or where the browser can't make that, a WebM. Its
// sound is AAC, by an encoder that's fetched only for a browser without one of its own.

// For an upright or a wide one. A square one has fewer px.
const BITS_PER_SECOND = {full: 10_000_000, small: 5_000_000};
const SOUND_BITS_PER_SECOND = 160_000;
// A picture that needs no other to be drawn this often, in s: what a jump in the video lands on.
const KEY_FRAME_EVERY = 2;

interface Encoding {
  file: "mp4" | "webm";
  codec: VideoCodec;
  /** The picture's short side, in px. */
  side: number;
  bitrate: number;
}

export interface Kind extends Encoding {
  width: number;
  height: number;
}

// The best first.
const ENCODINGS: Encoding[] = [
  {file: "mp4", codec: "avc", side: 1080, bitrate: BITS_PER_SECOND.full},
  {file: "mp4", codec: "avc", side: 720, bitrate: BITS_PER_SECOND.small},
  {file: "webm", codec: "vp9", side: 1080, bitrate: BITS_PER_SECOND.full},
  {file: "webm", codec: "vp8", side: 1080, bitrate: BITS_PER_SECOND.full},
  {file: "webm", codec: "vp9", side: 720, bitrate: BITS_PER_SECOND.small},
  {file: "webm", codec: "vp8", side: 720, bitrate: BITS_PER_SECOND.small},
];

/** What this browser can make of `picture`, the best of it; nothing where it can't make any video. `side`: its
 *  short side is no more than this many px. */
export async function recordable(picture: Picture, side: number): Promise<Kind | undefined> {
  if (typeof VideoEncoder === "undefined") return undefined;
  // Smaller than any that's offered, for a quick look at one.
  const smaller = side < 720 ? ENCODINGS.filter(each => each.side === 720).map(each => ({...each, side, bitrate: 1_500_000})) : [];
  for (const encoding of [...smaller, ...ENCODINGS.filter(each => each.side <= side)]) {
    const by = encoding.side / SHORT_SIDE, width = picture.width * by, height = picture.height * by;
    const bitrate = Math.round(encoding.bitrate * Math.min(1, 0.6 * picture.width * picture.height / SHORT_SIDE ** 2));
    if (await canEncodeVideo(encoding.codec, {width, height, bitrate, frameRate: FRAMES_PER_SECOND})) return {...encoding, bitrate, width, height};
  }
  return undefined;
}

const SOUND = {numberOfChannels: 2, sampleRate: SAMPLE_RATE, bitrate: SOUND_BITS_PER_SECOND};

async function soundCodecFor(file: Encoding["file"]): Promise<"aac" | "opus" | undefined> {
  if (file === "webm") return await canEncodeAudio("opus", SOUND) ? "opus" : undefined;
  if (await canEncodeAudio("aac", SOUND)) return "aac";
  const {registerAacEncoder} = await import("@mediabunny/aac-encoder");
  registerAacEncoder();
  return await canEncodeAudio("aac", SOUND) ? "aac" : undefined;
}

export class Recorder {
  private frames = 0;

  private constructor(
    private readonly output: Output, private readonly target: BufferTarget, private readonly video: CanvasSource, private readonly audio: AudioBufferSource | undefined,
    readonly file: Encoding["file"],
  ) {}

  /** Records what's on `canvas`. `sound`: it's to have a sound too, which it hasn't where the browser can't
   *  make any. */
  static async start(canvas: HTMLCanvasElement, {file, codec, bitrate}: Kind, sound: boolean): Promise<Recorder> {
    const target = new BufferTarget();
    const output = new Output({format: file === "mp4" ? new Mp4OutputFormat({fastStart: "in-memory"}) : new WebMOutputFormat(), target});
    const video = new CanvasSource(canvas, {codec, bitrate, keyFrameInterval: KEY_FRAME_EVERY});
    output.addVideoTrack(video, {frameRate: FRAMES_PER_SECOND});
    // Without its encoder, which may not come, a video is still a video.
    const soundCodec = sound && typeof OfflineAudioContext !== "undefined" ? await soundCodecFor(file).catch(() => undefined) : undefined;
    const audio = soundCodec && new AudioBufferSource({codec: soundCodec, bitrate: SOUND_BITS_PER_SECOND});
    if (audio) output.addAudioTrack(audio);
    await output.start();
    return new Recorder(output, target, video, audio, file);
  }

  get hasSound() {
    return !!this.audio;
  }

  /** Takes what's on the canvas as the next frame, once the encoder has room for it. */
  async frame() {
    await this.video.add(this.frames++ / FRAMES_PER_SECOND, 1 / FRAMES_PER_SECOND);
  }

  async sound(buffer: AudioBuffer) {
    await this.audio?.add(buffer);
  }

  async finish(): Promise<Blob> {
    await this.output.finalize();
    if (!this.target.buffer) throw new Error("The video couldn't be put together.");
    return new Blob([this.target.buffer], {type: `video/${this.file}`});
  }

  async cancel() {
    if (this.output.state !== "finalized") await this.output.cancel();
  }
}
