import {quantity, type SimulationCircuit, type SimulationFrame} from "../simulation";
import {netTitle} from "../simulation-view";
import {channelNet, type Lookout, type ScopeChannel} from "./channels";

// How fast a circuit runs beside the real thing, and what to suggest while it does: another speed, when
// what it does is too fast or too slow to see, or more than there's time to work out.

export const SPEEDS = [1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 0.1, 0.5, 1, 2, 5, 10] as const;

export interface SpeedAdvice {
  text: string;
  speed: number;
}

// Faster than this on the screen, in turns a second, it's a blur; slower, it seems to stand still.
const BLUR = 12;
const CRAWLS = 0.07;
// What it's brought to: a turn in half a second or so.
const PLEASANT = 1.6;
// Running at less than this share of the speed it's set to can be told.
const LAGS = 0.8;
// Below this a net doesn't really move, in V.
const MOVES = 0.05;

export function speedText(speed: number): string {
  if (speed === 1) return "Real time";
  return speed < 1 ? `${Math.round(1 / speed).toLocaleString("en")}× slower` : `${speed}× faster`;
}

/** The circuit's own time, with as many figures as change at the speed it runs at. */
export function circuitTime(seconds: number, speed: number): string {
  const decimals = Math.max(1, Math.min(9, Math.ceil(1 - Math.log10(speed))));
  if (seconds < 60) return `${seconds.toFixed(decimals)} s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds - 60 * minutes).toFixed(decimals).padStart(decimals + 3, "0")}`;
}

const slowEnough = (wanted: number) => [...SPEEDS].reverse().find(speed => speed <= wanted * 1.05) ?? SPEEDS[0];

/** `pace`: how much of what it's asked it gets done. */
export function speedAdvice(circuit: SimulationCircuit, frame: SimulationFrame, lookout: Lookout, channels: ScopeChannel[], speed: number, pace: number): SpeedAdvice | undefined {
  const fastest = fastestNet(circuit, frame, lookout, channels);
  const seen = fastest ? fastest.hertz * speed : 0;
  if (fastest && seen > BLUR) {
    const slower = slowEnough(PLEASANT / fastest.hertz);
    if (slower < speed) return {text: `${netTitle(circuit, fastest.net)} goes up and down ${quantity(fastest.hertz, "", 2).trim()} times a second, too fast to see.`, speed: slower};
  }
  if (lookout.ranFor > 1.5 && pace < LAGS) {
    const slower = slowEnough(speed * pace * 0.8);
    if (slower < speed) return {text: `There's a lot going on in here: it runs at ${Math.max(1, Math.round(pace * 100))} % of the speed it's set to.`, speed: slower};
  }
  // Slowed down for something that isn't there any more, or was never fast.
  if (speed < 1 && lookout.ranFor > 2.5 && seen < CRAWLS) {
    const faster = fastest ? slowEnough(PLEASANT / fastest.hertz) : 1;
    if (faster > speed) return {text: fastest ? "At this speed it takes long to do anything." : "Nothing here is fast.", speed: Math.min(1, faster)};
  }
  return undefined;
}

// The net that goes round the fastest of those the scope is on, else of all. What a program does fast is
// meant to be, so its nets count only when they were picked to be looked at.
function fastestNet(circuit: SimulationCircuit, frame: SimulationFrame, {ranges}: Lookout, channels: ScopeChannel[]): {net: number; hertz: number} | undefined {
  const moves = (net: number) => frame.hertz[net] > 0 && (frame.high[net] - frame.low[net] > MOVES || ranges.high[net] - ranges.low[net] > MOVES);
  const programs = (net: number) => circuit.nets[net].pins.some(([part]) => circuit.parts[part].program === "runs");
  const onScope = channels.flatMap(channel => {
    const net = channelNet(circuit, channel);
    return net === undefined || (channel.auto && programs(net)) ? [] : [net];
  });
  const nets = onScope.some(moves) ? onScope : circuit.nets.flatMap((_, i) => programs(i) ? [] : [i]);
  return nets.filter(moves).map(net => ({net, hertz: frame.hertz[net]})).sort((a, b) => b.hertz - a.hertz)[0];
}
