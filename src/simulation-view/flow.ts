import {currentIn} from "../simulation";
import type {SimulationScene} from "./scene";

// How far the current's dots have moved along each chain of metal. A dot goes the way the current is
// said to, from + to −, and the more current the faster: far from in proportion, or a circuit's
// microamps would stand still beside its milliamps, but always faster for more.

// How many px a second at 1 mA, and by how much more for ten times that.
const SPEED = 46;
const POWER = 0.38;
const FASTEST = 620;
// Below this there's nothing to see.
const LEAST = 1e-6;

/** How fast its dots go, in px a second, and how plain they are, from 0 to 1. */
export function dotSpeed(amps: number): number {
  const size = Math.abs(amps);
  if (size < LEAST) return 0;
  return Math.sign(amps) * Math.min(FASTEST, SPEED * (size / 1e-3) ** POWER);
}

export function dotStrength(amps: number): number {
  const size = Math.abs(amps);
  return size < LEAST ? 0 : Math.min(1, 0.25 + 0.75 * Math.log10(size / LEAST) / 2.5);
}

export class Flow {
  // Of each chain: how far its dots have come, in px, and its current now.
  readonly travelled: Float64Array;
  readonly amps: Float64Array;

  constructor(private readonly scene: SimulationScene) {
    this.travelled = new Float64Array(scene.chains.length);
    this.amps = new Float64Array(scene.chains.length);
  }

  /** Moves the dots on by a moment on the screen, with the currents of a frame. */
  step(amps: ArrayLike<number>, seconds: number, spacing: number) {
    this.scene.chains.forEach((conductor, chain) => {
      if (!conductor) return;
      const now = currentIn(conductor, amps);
      this.amps[chain] = now;
      // A dot may not get near the one before it, or they'd seem to stand still or go back.
      const by = dotSpeed(now) * seconds;
      this.travelled[chain] = (this.travelled[chain] + Math.max(-spacing * 0.45, Math.min(spacing * 0.45, by))) % spacing;
    });
  }

  /** Carries on from another circuit's dots, where a chain runs from the same place to the same. */
  continueFrom(before: Flow) {
    const keyOf = ({points}: {points: {x: number; y: number}[]}) => `${points[0].x},${points[0].y},${points[points.length - 1].x},${points[points.length - 1].y}`;
    const travelled = new Map<string, number>();
    before.scene.chains.forEach((conductor, i) => conductor && travelled.set(keyOf(conductor), before.travelled[i]));
    this.scene.chains.forEach((conductor, i) => { if (conductor) this.travelled[i] = travelled.get(keyOf(conductor)) ?? 0; });
  }
}
