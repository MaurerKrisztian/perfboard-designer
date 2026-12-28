import {type Ref, useCallback, useEffect, useImperativeHandle, useRef, useState} from "react";
import {Icon} from "../../components/Icon";
import {RATE} from "./render";
import {wav} from "./clips";

function Wave({samples, color}: {samples?: Float32Array; color: string}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const {width, height} = canvas;
    ctx.clearRect(0, 0, width, height);
    if (!samples) return;
    ctx.fillStyle = color;
    for (let x = 0, i = 0; x < width; x++) {
      let low = 0, high = 0;
      const end = Math.floor(samples.length * (x + 1) / width);
      for (; i < end; i++) {
        low = Math.min(low, samples[i]);
        high = Math.max(high, samples[i]);
      }
      ctx.fillRect(x, (1 - high) * height / 2, 1, Math.max(2, (high - low) * height / 2));
    }
  }, [samples, color]);
  return <canvas aria-hidden="true" ref={ref} width={1600} height={132}/>;
}

export function saveWav(samples: Float32Array) {
  const url = URL.createObjectURL(new Blob([wav(samples)], {type: "audio/wav"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "processed.wav";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Start both buffers at the same instant, then crossfade between them without
// moving the playhead. Monitor volume doesn't affect the downloaded waveform.
export function Player({original, output, ref}: {original: Float32Array; output?: Float32Array; ref: Ref<(listen: boolean) => void>}) {
  const context = useRef<AudioContext | null>(null);
  const playOnReady = useRef(false);
  const voices = useRef<{source: AudioBufferSourceNode; gain: GainNode}[]>([]);
  // Seeking creates fresh one-shot nodes, but reuses the potentially large clips.
  const buffers = useRef(new WeakMap<Float32Array, AudioBuffer>());
  const clock = useRef(0);
  const [offset, setOffset] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wet, setWet] = useState(false);
  const [volume, setVolume] = useState(15);
  const [error, setError] = useState(false);
  const duration = original.length / RATE;

  function stop() {
    cancelAnimationFrame(clock.current);
    for (const {source} of voices.current) {
      source.onended = null;
      source.stop();
      source.disconnect();
    }
    voices.current = [];
  }

  useEffect(() => () => {
    stop();
    void context.current?.close();
  }, []);

  // Browsers need the user's click to enable playback, before the worker starts.
  useImperativeHandle(ref, () => (listen: boolean) => {
    stop();
    setPlaying(false);
    setOffset(0);
    playOnReady.current = listen;
    if (!listen) return;
    try {
      const ctx = context.current ??= new AudioContext();
      void ctx.resume().catch(() => setError(true));
    } catch {
      playOnReady.current = false;
      setError(true);
    }
  });

  useEffect(() => {
    stop();
    setPlaying(false);
    setOffset(0);
    setWet(!!output);
  }, [original, output]);

  useEffect(() => {
    for (const [i, {gain}] of voices.current.entries()) {
      gain.gain.setTargetAtTime(i === Number(wet) ? volume / 100 : 0, gain.context.currentTime, 0.006);
    }
  }, [wet, volume]);

  const play = useCallback((from: number, processed = wet) => {
    stop();
    setError(false);
    const failed = () => {
      stop();
      setPlaying(false);
      setError(true);
    };
    try {
      const ctx = context.current ??= new AudioContext();
      void ctx.resume().catch(failed);
      const start = from >= duration ? 0 : from;
      for (const samples of output ? [original, output] : [original]) {
        const source = ctx.createBufferSource(), gain = ctx.createGain();
        let buffer = buffers.current.get(samples);
        if (!buffer) {
          buffer = ctx.createBuffer(1, samples.length, RATE);
          buffer.getChannelData(0).set(samples);
          buffers.current.set(samples, buffer);
        }
        source.buffer = buffer;
        gain.gain.value = (samples === output) === processed ? volume / 100 : 0;
        source.connect(gain).connect(ctx.destination);
        voices.current.push({source, gain});
      }
      const when = ctx.currentTime + 0.01;
      for (const {source} of voices.current) source.start(when, start);
      voices.current[0].source.onended = () => {
        stop();
        setPlaying(false);
        setOffset(0);
      };
      setPlaying(true);
      const tick = () => {
        setOffset(Math.min(duration, start + Math.max(0, ctx.currentTime - when)));
        clock.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      failed();
    }
  }, [original, output, wet, volume, duration]);

  useEffect(() => {
    if (!output || !playOnReady.current) return;
    playOnReady.current = false;
    if (!document.hidden) play(0, true);
  }, [output, play]);

  return (
    <section className="audio-monitor" aria-label="Compare audio">
      <div className="audio-tracks">
        <Wave samples={original} color="#62d8b0"/>
        {output && <Wave samples={output} color="#eaa96a"/>}
        <i style={{left: `${100 * offset / duration}%`}}/>
        <input aria-label="Playback position" type="range" min="0" max={duration} step="any" value={offset}
          onChange={event => {
            const next = event.target.valueAsNumber;
            setOffset(next);
            if (playing) play(next);
          }}/>
      </div>
      <div className="audio-transport">
        <button className={output ? "btn-accent" : ""} type="button" aria-label={playing ? "Pause audio" : output ? "Play audio" : "Play original"}
          onClick={() => {
            if (playing) {
              stop();
              setPlaying(false);
            } else play(offset);
          }}><Icon name={playing ? "pause" : "play"}/>{!output && (playing ? "Pause" : "Play original")}</button>
        {output && <div className="board-switch">
          <button type="button" aria-pressed={!wet} onClick={() => setWet(false)}>Original</button>
          <button type="button" aria-pressed={wet} onClick={() => setWet(true)}>Processed</button>
        </div>}
        <span>{offset.toFixed(2)} / {duration.toFixed(2)} s</span>
        <label><Icon name={volume ? "sound" : "sound-off"}/>
          <input type="range" aria-label="Playback volume" min="0" max="100" value={volume} onChange={e => setVolume(e.target.valueAsNumber)}/>
        </label>
      </div>
      {error && <p role="alert">Playback is unavailable in this browser. You can still save the WAV.</p>}
    </section>
  );
}
