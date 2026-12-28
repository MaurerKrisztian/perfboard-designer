import type {SimulationCircuit, SimulationFrame} from "../simulation";

// What the circuit's buzzers and speakers sound like: a tone of its own for each, as high and as loud as
// the circuit drives it.

// How loud the loudest is, of what the machine can give: a buzzer shouldn't make anyone jump.
const LOUDEST = 0.09;
// How quickly a tone follows what it's told, in s: at once to an ear, with no click.
const FOLLOWS = 0.012;

interface Voice {
  tone: OscillatorNode;
  volume: GainNode;
}

export class SimulationSound {
  private context?: AudioContext;
  private voices: Voice[] = [];

  /** Sounds what a frame has sounding, or nothing while it's `off`. */
  play({actions}: SimulationCircuit, frame: SimulationFrame, off: boolean) {
    let sound = 0;
    actions.forEach(({kind, tone}, i) => {
      if (kind !== "sound") return;
      const loud = off ? 0 : Math.min(1, frame.actions[i]);
      const pitch = frame.pitches[i];
      const index = sound++;
      // No sound is asked of the browser before there's one to make.
      if (!this.voices[index] && !(loud > 0.01 && pitch > 0)) return;
      const voice = this.voices[index] ??= this.voice(tone !== undefined);
      const now = voice.tone.context.currentTime;
      if (pitch > 0) voice.tone.frequency.setTargetAtTime(Math.max(20, Math.min(12_000, pitch)), now, FOLLOWS);
      voice.volume.gain.setTargetAtTime(pitch > 0 ? LOUDEST * loud : 0, now, FOLLOWS);
    });
    this.hush(sound);
  }

  private voice(buzzes: boolean): Voice {
    const context = this.context ??= new AudioContext();
    if (context.state === "suspended") void context.resume();
    const tone = context.createOscillator();
    tone.type = buzzes ? "square" : "triangle";
    const softer = context.createBiquadFilter();
    softer.type = "lowpass";
    softer.frequency.value = 5000;
    const volume = context.createGain();
    volume.gain.value = 0;
    tone.connect(softer).connect(volume).connect(context.destination);
    tone.start();
    return {tone, volume};
  }

  /** Lets it be heard, once the page has been clicked: a browser keeps one quiet until then. */
  wake() {
    if (this.context?.state === "suspended") void this.context.resume();
  }

  /** Quiets those from this one on. */
  hush(from = 0) {
    for (const {tone, volume} of this.voices.slice(from)) volume.gain.setTargetAtTime(0, tone.context.currentTime, FOLLOWS);
  }

  close() {
    void this.context?.close();
    this.context = undefined;
    this.voices = [];
  }
}
