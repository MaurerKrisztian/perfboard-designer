import {explain, Simulation} from "../../../simulation";
import {netAt, patchInput, type Route, type Snapshot} from "./routing";

export const RATE = 44100;
export const MAX_SECONDS = 30;

export interface Job extends Snapshot {
  route: Route;
  samples: Float32Array;
  volts: number;
}

export interface Result {
  samples: Float32Array;
  warnings: string[];
  peak: number;
  clipped: number;
  dc: number;
}

export type Reply = {progress: number} | {error: string} | {result: Result};

// Run only in a dedicated worker. Use instantaneous differential voltage, never
// the time-averaged display frames or the speaker's synthesized pitch.
export function render(job: Job, progress: (fraction: number) => void): Result {
  const {samples, volts, route} = job;
  if (!samples.length || samples.length > RATE * MAX_SECONDS || !(volts > 0 && volts <= 10)) {
    throw new Error("Choose up to 30 seconds and a positive input level up to 10 V.");
  }
  const {settings, id} = patchInput(job, route);
  const sim = new Simulation(job.project, job.source, settings);
  const {circuit} = sim;
  const source = circuit.supplies.findIndex(item => item.id === id);
  if (source < 0) throw new Error("Could not connect the audio source.");
  const {plus, minus} = circuit.supplies[source];
  if (circuit.supplies.some(item => item.on && !item.wave &&
    ((item.plus.net === plus.net && item.minus.net === minus.net) ||
     (item.plus.net === minus.net && item.minus.net === plus.net)))) {
    throw new Error("A DC supply is driving this input. Choose a signal net or turn that supply off first.");
  }
  const out = netAt(circuit, route.output), ref = netAt(circuit, route.reference);
  const output = new Float32Array(samples.length);
  const level = {volts: 0};
  let sum = 0;
  // Let bias and coupling capacitors settle before recording the first sample.
  sim.advance(0.1);
  sim.frame();
  for (let i = 0; i < samples.length; i++) {
    level.volts = samples[i] * volts;
    sim.setSupply(source, level);
    sim.advance(1 / RATE);
    const signal = sim.voltsAt(out) - sim.voltsAt(ref);
    if (!Number.isFinite(signal) || Math.abs(signal) > 1e6) throw new Error("The output became unstable. Check the circuit or reduce the input level.");
    output[i] = signal;
    sum += signal;
    if (i % 1024 === 0) progress(i / samples.length);
  }
  if (sim.effort.troubles) throw new Error("The solver could not follow this circuit reliably. Check its wiring and input level.");
  const warnings = explain(circuit, sim.frame()).map(notice => notice.text);
  const dc = sum / output.length;
  let peak = 0, clipped = 0;
  for (let i = 0; i < output.length; i++) {
    const ac = output[i] - dc;
    peak = Math.max(peak, Math.abs(ac));
    if (Math.abs(ac) > 1) clipped++;
    output[i] = ac;
  }
  if (peak < 1e-6) {
    output.fill(0);
    warnings.unshift("No audible variation at the output. Check the signal path, power and selected pins.");
  }
  return {samples: output, warnings, peak, clipped, dc};
}
