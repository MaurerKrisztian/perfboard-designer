import type {Circuit, Conductance} from "../engine/circuit";
import type {Device} from "../engine/devices";
import type {QuickGroup, QuickGroups, QuickListener, QuickState} from "../engine/quick";
import type {BarePin, BuiltPart} from "../models/part-builder";
import type {SimulationCircuit, SimulationFrame} from "./simulation";

// Measurements between frames. Ordinary nodes are sampled at each solver step. For a group of
// fast digital pins, weight each state by its duration so even a short pulse counts.
export type Read = (volts: Float64Array) => number;

// How bright a light looks beside what it's made for: an eye sees a tenth of the light as about a
// third of it.
export const seenBrightness = (share: number) => share <= 0 ? 0 : share ** 0.45;

// The lowest pitch that's heard as one, in Hz.
const HEARD_FROM = 20;
// How many of its waves a sound misses before it's another one that starts.
const SILENCE = 4;
// Less than this and it's a pin's own capacitance settling after an edge: nothing to read or show.
export const BRIEF = 1e-8;

// What of a circuit is added up step by step: all of it, but for what programs change at once.
interface Followed {
  nets: number[];
  wires: Conductance[];
  devices: Device[];
  lights: number[];
  limits: number[];
}

// What a group that programs change at once has: read once for each of its states, it's added up by how
// long the group was in each. Its pins, by which each reading is of.
interface Told extends Followed {
  pins: number[];
}

// Adds up, step by step, what everything does between one frame and the next.
export class Meter implements Pick<QuickListener, "found" | "changed" | "passed"> {
  // How much of each limit is used, carried on from frame to frame.
  readonly strain: Float64Array;
  private readonly netSum: Float64Array;
  private readonly low: Float64Array;
  private readonly high: Float64Array;
  private readonly amps: Float64Array;
  private readonly before: Float64Array;
  private readonly now: Float64Array;
  private readonly lightSum: Float64Array;
  private readonly peak: Float64Array;
  private readonly sounds: Sound[];
  private readonly rhythms: Rhythm[];
  private readonly lightReads: Read[];
  private followed: Followed;
  private readonly told = new Map<QuickGroup, Told>();
  // Each net's voltage when its group last changed; and for one nothing is wired to, when that was.
  private readonly last: Float64Array;
  private readonly since: Float64Array;
  private seconds = 0;
  private started: number;

  constructor(
    private readonly circuit: SimulationCircuit, private readonly wiring: Circuit, private readonly nodes: number[], private readonly bare: ReadonlyMap<number, BarePin>,
    private readonly built: BuiltPart[], private readonly limitReads: Read[], strain: number[], time: number,
  ) {
    const {nets, lights, limits, ampsCount} = circuit;
    this.strain = Float64Array.from(strain);
    this.netSum = new Float64Array(nets.length);
    this.low = new Float64Array(nets.length).fill(Infinity);
    this.high = new Float64Array(nets.length).fill(-Infinity);
    this.amps = new Float64Array(ampsCount);
    this.before = new Float64Array(ampsCount);
    this.now = new Float64Array(ampsCount);
    this.lightSum = new Float64Array(lights.length);
    this.peak = new Float64Array(limits.length);
    this.lightReads = built.flatMap(part => part.lights.map(light => light.amps));
    this.sounds = built.flatMap(part => part.actions.filter(({spec}) => spec.kind === "sound").map(({read, spec}) => new Sound(read, spec.full ?? 1, spec.tone)));
    this.rhythms = nets.map(({pins}) => new Rhythm(pins.some(([part]) => built[part].program)));
    this.last = new Float64Array(nets.length);
    this.since = new Float64Array(nets.length).fill(time);
    this.followed = {
      nets: nets.map((_, i) => i).filter(i => !bare.has(i)), wires: wiring.conductances.filter(onPins), devices: wiring.devices, lights: lights.map((_, i) => i), limits: limits.map((_, i) => i),
    };
    this.started = time;
  }

  // --- What programs change at once ---

  /** The nodes that what sounds is heard of: every swing of them counts. */
  heard(volts: Float64Array): Set<number> {
    const nodes = new Set<number>();
    const listening = new Proxy(volts, {
      get(target, name) {
        nodes.add(Number(name));
        return target[Number(name)];
      },
    });
    for (const {actions} of this.built) for (const {spec, read} of actions) if (spec.kind === "sound") read(listening);
    return nodes;
  }

  /** Has what the groups do added up by their states, and the rest step by step. */
  divide(groups: readonly QuickGroup[], quick: QuickGroups, volts: Float64Array) {
    const {circuit: {nets, lights, limits}, wiring, nodes, lightReads, limitReads, told} = this;
    told.clear();
    const slow: Followed = {
      nets: [], wires: wiring.conductances.filter(item => !item.group && onPins(item)), devices: wiring.devices.filter(item => !item.group), lights: [], limits: [],
    };
    for (const group of groups) {
      const wires = group.conductances.filter(onPins);
      const devices = group.devices.filter(({terminals}) => terminals.some(({pin}) => pin >= 0));
      const pins = new Set([...wires.flatMap(({a, b}) => [a.pin, b.pin]), ...devices.flatMap(({terminals}) => terminals.map(({pin}) => pin))]);
      pins.delete(-1);
      told.set(group, {nets: [], wires, devices, lights: [], limits: [], pins: [...pins]});
    }
    const ofGroup = (read: Read) => {
      const {groups: of, others} = quick.groupsRead(read, volts);
      return of.size === 1 && !others ? told.get([...of][0]) : undefined;
    };
    nets.forEach((_, i) => {
      if (this.bare.has(i)) return;
      const group = quick.groupOf(nodes[i]);
      ((group && told.get(group)) ?? slow).nets.push(i);
      this.last[i] = volts[nodes[i]];
    });
    lights.forEach((_, i) => (ofGroup(lightReads[i]) ?? slow).lights.push(i));
    limits.forEach((_, i) => (ofGroup(limitReads[i]) ?? slow).limits.push(i));
    this.followed = slow;
  }

  found(group: QuickGroup, state: QuickState, volts: Float64Array) {
    const {nodes, lightReads, limitReads, circuit: {limits}} = this;
    const told = this.told.get(group);
    if (!told) return;
    const {nets, wires, devices, lights, limits: held, pins} = told;
    const amps = new Map<number, number>();
    const put = (pin: number, more: number) => amps.set(pin, (amps.get(pin) ?? 0) + more);
    for (const item of wires) {
      const through = item.current(volts);
      put(item.a.pin, through);
      put(item.b.pin, -through);
    }
    for (const device of devices) device.terminals.forEach(({pin}, k) => put(pin, device.current(k, volts)));
    state.readings = Float64Array.from([
      ...nets.map(i => volts[nodes[i]]), ...pins.map(pin => amps.get(pin) ?? 0), ...lights.map(i => lightReads[i](volts)),
      ...held.map(i => Math.max(0, limitReads[i](volts)) / limits[i].most),
    ]);
  }

  changed(group: QuickGroup, volts: Float64Array, time: number) {
    const {nodes, last, rhythms} = this;
    for (const i of this.told.get(group)?.nets ?? []) {
      const value = volts[nodes[i]];
      if (Math.abs(value - last[i]) < 0.01) continue;
      rhythms[i].jump(last[i], value, time);
      last[i] = value;
    }
  }

  /** A group went through some of its states, one from each of these times on. */
  passed(group: QuickGroup, states: readonly QuickState[], times: Float64Array, count: number) {
    const {last, rhythms} = this;
    const nets = this.told.get(group)?.nets ?? [];
    for (let k = 0; k < nets.length; k++) {
      const i = nets[k], rhythm = rhythms[i];
      let was = last[i];
      for (let n = 0; n < count; n++) {
        // Its nets come first of what was read.
        const value = states[n].readings?.[k] ?? was;
        if (Math.abs(value - was) < 0.01) continue;
        rhythm.jump(was, value, times[n]);
        was = value;
      }
      last[i] = was;
    }
  }

  /** Adds up what the groups did since they were last asked. */
  fold() {
    const {netSum, low, high, amps, lightSum, strain, peak, circuit} = this;
    for (const [{visited}, {nets, pins, lights, limits}] of this.told) {
      const shares = new Float64Array(limits.length);
      let all = 0;
      for (const state of visited) {
        const {readings, seconds} = state;
        state.seconds = 0;
        if (!readings) continue;
        all += seconds;
        const brief = seconds < BRIEF;
        let at = 0;
        for (const i of nets) {
          const value = readings[at++];
          netSum[i] += value * seconds;
          if (brief) continue;
          if (value < low[i]) low[i] = value;
          if (value > high[i]) high[i] = value;
        }
        for (const pin of pins) amps[pin] += readings[at++] * seconds;
        for (const i of lights) lightSum[i] += readings[at++] * seconds;
        limits.forEach((i, k) => {
          const share = readings[at++];
          shares[k] += share * seconds;
          if (share > peak[i] && !brief) peak[i] = share;
        });
      }
      visited.length = 0;
      if (all > 0) limits.forEach((i, k) => {
        const {over} = circuit.limits[i];
        if (over > 0) strain[i] += (shares[k] / all - strain[i]) * (1 - Math.exp(-all / over));
      });
    }
  }

  // --- Pins nothing is wired to ---

  /** What's on one has changed, or is asked for: it was what it was until now. */
  bared(net: number, {read}: BarePin, volts: Float64Array, time: number) {
    const {netSum, low, high, last, since, rhythms} = this;
    const was = last[net], value = read(volts), seconds = time - since[net];
    netSum[net] += was * seconds;
    if (seconds >= BRIEF) {
      low[net] = Math.min(low[net], was);
      high[net] = Math.max(high[net], was);
    }
    rhythms[net].add(was, time);
    if (value !== was) rhythms[net].add(value, time);
    last[net] = value;
    since[net] = time;
  }

  // --- Step by step ---

  // What goes into each pin right now, into `now`; a stray capacitance's is left out.
  private measure(volts: Float64Array) {
    const {now, wiring, followed: {wires, devices}} = this;
    now.fill(0);
    const put = (pin: number, amps: number) => {
      if (pin >= 0) now[pin] += amps;
    };
    for (const item of wires) {
      const amps = item.current(volts);
      put(item.a.pin, amps);
      put(item.b.pin, -amps);
    }
    for (const item of wiring.capacitors) {
      if (item.care === "minor") continue;
      put(item.a.pin, item.current);
      put(item.b.pin, -item.current);
    }
    for (const item of wiring.inductors) {
      put(item.a.pin, item.amps);
      put(item.b.pin, -item.amps);
    }
    for (const device of devices) {
      const {terminals} = device;
      for (let k = 0; k < terminals.length; k++) if (terminals[k].pin >= 0) now[terminals[k].pin] += device.current(k, volts);
    }
  }

  // After a step: everything went on from where it was to where it is, more or less in a line.
  add(volts: Float64Array, seconds: number) {
    const {nodes, netSum, low, high, amps, before, now, lightSum, strain, peak, lightReads, limitReads, followed} = this;
    this.seconds += seconds;
    const brief = seconds < BRIEF;
    for (const i of followed.nets) {
      const value = volts[nodes[i]];
      netSum[i] += value * seconds;
      if (brief) continue;
      if (value < low[i]) low[i] = value;
      if (value > high[i]) high[i] = value;
      this.rhythms[i].add(value, this.wiring.time);
    }
    this.measure(volts);
    const half = seconds / 2;
    for (let i = 0; i < now.length; i++) {
      amps[i] += (before[i] + now[i]) * half;
      before[i] = now[i];
    }
    for (const i of followed.lights) lightSum[i] += lightReads[i](volts) * seconds;
    const {limits} = this.circuit;
    for (const i of followed.limits) {
      const {most, over} = limits[i];
      const share = Math.max(0, limitReads[i](volts)) / most;
      if (over <= 0) {
        if (share > peak[i] && !brief) peak[i] = share;
      } else {
        strain[i] += (share - strain[i]) * (seconds < over / 20 ? seconds / over : 1 - Math.exp(-seconds / over));
      }
    }
    for (const sound of this.sounds) sound.add(volts, this.wiring.time);
  }

  // Right after a jump: what comes next starts from here.
  restart(volts: Float64Array) {
    this.measure(volts);
    this.before.set(this.now);
  }

  take(volts: Float64Array, time: number, controls: Float64Array): SimulationFrame {
    this.fold();
    for (const [net, item] of this.bare) this.bared(net, item, volts, time);
    const {circuit, nodes, seconds, strain, peak, bare} = this;
    const still = seconds <= 0;
    const share = still ? 0 : 1 / seconds;
    circuit.limits.forEach(({over}, i) => {
      if (over <= 0 && !still) strain[i] = peak[i];
    });
    const now = (i: number) => bare.get(i)?.read(volts) ?? volts[nodes[i]];
    let sound = 0;
    const heard = circuit.actions.map(({kind}) => kind === "sound" ? this.sounds[sound++].take(time) : undefined);
    const reads = this.built.flatMap(part => part.actions.map(action => action.read));
    const frame: SimulationFrame = {
      time, seconds: time - this.started,
      volts: this.netSum.map((sum, i) => still ? now(i) : sum * share),
      low: this.low.map((value, i) => Number.isFinite(value) ? value : now(i)),
      high: this.high.map((value, i) => Number.isFinite(value) ? value : now(i)),
      amps: this.amps.map((sum, i) => still ? this.before[i] : sum * share),
      lights: this.lightSum.map((sum, i) => seenBrightness((still ? this.lightReads[i](volts) : sum * share) / circuit.lights[i].nominal)),
      actions: Float64Array.from(heard, (item, i) => item ? item.loud : reads[i](volts)),
      pitches: Float64Array.from(heard, item => item?.pitch ?? 0),
      // Each its own, as a display draws on the same one all along.
      screens: this.built.flatMap(part => part.screens.map(({read}) => ({dots: read(volts).dots.slice()}))),
      strain: strain.slice(),
      hertz: Float64Array.from(this.rhythms, rhythm => rhythm.hertz(time)),
      duty: Float64Array.from(this.rhythms, rhythm => rhythm.hertz(time) ? rhythm.duty : 0),
      supplied: Float64Array.from(this.built.flatMap(part => part.supplies.map(supply => supply.read(volts)))),
      powered: this.built.flatMap(part => part.supplies.map(supply => supply.powered)),
      controls: controls.slice(),
      faults: this.built.flatMap(({program}, part) => program ? Array.from(program.notices, kind => ({part, kind})) : []),
    };
    this.seconds = 0;
    this.started = time;
    for (const list of [this.netSum, this.amps, this.lightSum, this.peak]) list.fill(0);
    this.low.fill(Infinity);
    this.high.fill(-Infinity);
    return frame;
  }
}

const onPins = ({a, b}: Conductance) => a.pin >= 0 || b.pin >= 0;

// How long a net's turns count for whether they're even, in s.
const LATELY = 0.3;

// How often a voltage goes up and down, and for how much of the time it's up: from one rise through
// the middle of its last peak and dip to the next, so whatever its swing and however that changes.
class Rhythm {
  duty = 0;
  // Its last peak and dip, and as far as it has gone since the last of them.
  private peak = NaN;
  private dip = NaN;
  private furthest = NaN;
  private rising = true;
  private swing = 0;
  private middle = NaN;
  private isUp = false;
  // When it last rose through its middle, some of the last times, in turn.
  private readonly rises = new Float64Array(12);
  private count = 0;
  private upFor = 0;
  private last = 0;
  private lastTime = 0;
  // How long its turns took lately, and how much of that those did that were as long as the one before.
  private turned = 0;
  private evenly = 0;

  /** `program`: a program's pin is on it, so it may be bits that go up and down on it. */
  constructor(private readonly program: boolean) {}

  add(value: number, time: number) {
    if (Number.isNaN(this.furthest)) this.furthest = value;
    if (this.rising ? value > this.furthest : value < this.furthest) {
      this.furthest = value;
    } else if (Math.abs(value - this.furthest) > Math.max(0.02, 0.25 * this.swing)) {
      // It has turned.
      if (this.rising) this.peak = this.furthest;
      else this.dip = this.furthest;
      this.rising = !this.rising;
      this.furthest = value;
      this.swing = Math.max(0, this.peak - this.dip) || 0;
      this.middle = (this.peak + this.dip) / 2;
    } else {
      // Little by little, a smaller swing than its last will do.
      this.swing *= 0.99;
    }
    const isUp = value > this.middle;
    if (isUp !== this.isUp && !Number.isNaN(this.middle)) {
      this.isUp = isUp;
      const at = this.when(value, time);
      const rose = this.count ? this.rises[(this.count - 1) % this.rises.length] : NaN;
      if (isUp) {
        if (at > rose) this.duty = this.upFor / (at - rose);
        if (this.program && this.count > 1) {
          const own = at - rose, before = rose - this.rises[(this.count - 2) % this.rises.length];
          const kept = LATELY / (LATELY + own);
          this.turned = this.turned * kept + own;
          this.evenly = this.evenly * kept + (Math.abs(own - before) < 0.1 * before ? own : 0);
        }
        this.rises[this.count++ % this.rises.length] = at;
      } else {
        this.upFor = at - rose;
      }
    }
    this.last = value;
    this.lastTime = time;
  }

  /** It was at one value until then, and goes to another at once. */
  jump(from: number, to: number, time: number) {
    if (from === this.last) {
      // It has only kept still since.
      this.swing *= 0.99;
      this.lastTime = time;
    } else {
      this.add(from, time);
    }
    this.add(to, time);
  }

  // When it was at its middle, between the step before and this one.
  private when(value: number, time: number): number {
    const share = (this.middle - this.last) / (value - this.last);
    return share > 0 && share < 1 ? this.lastTime + share * (time - this.lastTime) : time;
  }

  /** How many times a second, over its last few; nothing once it has kept still for much longer than
   *  it used to, nor for the bits a program sends, which come as they come. */
  hertz(time: number): number {
    const {rises, count} = this;
    const kept = Math.min(count, rises.length);
    if (kept < 2 || (this.program && this.evenly < 0.5 * this.turned)) return 0;
    const last = rises[(count - 1) % rises.length];
    const one = last - rises[(count - 2) % rises.length];
    if (time - last > 3 * one + 0.05) return 0;
    // As far back as they were about as long.
    let first = count - 2;
    while (first > count - kept && Math.abs(rises[first % rises.length] - rises[(first - 1) % rises.length] - one) < 0.1 * one) first--;
    return (count - 1 - first) / (last - rises[first % rises.length]);
  }
}

// How loud something is and at what pitch, from how it swings about its middle.
class Sound {
  private low = Infinity;
  private high = -Infinity;
  private middle = 0;
  private above = false;
  private sum = 0;
  private count = 0;
  // When it last rose through its middle, some of the last times.
  private readonly rises: number[] = [];
  private starting = true;
  private rising = false;
  private last = 0;

  constructor(private readonly read: Read, private readonly full: number, private readonly tone?: number) {}

  add(volts: Float64Array, time: number) {
    const value = this.read(volts);
    if (value < this.low) this.low = value;
    if (value > this.high) this.high = value;
    this.sum += value;
    this.count++;
    const above = value > this.middle;
    if (above && !this.above) {
      const {rises} = this, last = rises[rises.length - 1];
      // After a silence it's another note, whose pitch the one before says nothing of.
      if (rises.length > 1 && time - last > SILENCE * (last - rises[rises.length - 2])) {
        rises.length = 0;
        this.starting = true;
      }
      rises.push(time);
      // Its first wave starts from rest, and so isn't as long as the rest of them.
      if (this.starting && rises.length === 3) {
        const one = rises[2] - rises[1];
        if (Math.abs(rises[1] - rises[0] - one) > 0.1 * one) rises.shift();
        this.starting = false;
      }
      if (rises.length > 64) rises.shift();
    }
    this.above = above;
    if (value !== this.last) this.rising = value > this.last;
    this.last = value;
  }

  take(time: number): {loud: number; pitch: number} {
    const {low, high, tone, full, rises} = this;
    const swing = high > low ? high - low : 0;
    // Its own pitch, for as much of the time as it's on.
    const mean = this.count ? this.sum / this.count : this.last;
    const middle = swing > full * 0.01 ? (low + high) / 2 : this.middle;
    // What rose through another middle says nothing of its pitch: as it starts, that's not known yet.
    if (Math.abs(middle - this.middle) > 0.2 * swing) {
      rises.length = 0;
      this.starting = true;
    }
    this.middle = middle;
    // The middle may have moved past where the wave is, on its way up: its rise is just now, or is still to come.
    const above = this.last > middle;
    if (above !== this.above && this.rising) {
      if (above) rises.push(time);
      else rises.pop();
    }
    this.above = above;
    while (rises.length && rises[0] < time - 0.25) rises.shift();
    const pitch = rises.length > 2 ? (rises.length - 1) / (rises[rises.length - 1] - rises[0]) : 0;
    this.low = Infinity;
    this.high = -Infinity;
    this.sum = this.count = 0;
    if (tone && !(pitch >= HEARD_FROM)) return {loud: Math.min(1, Math.max(0, mean) / full), pitch: tone};
    return {loud: Math.min(1, swing / (2 * full)), pitch: pitch >= HEARD_FROM ? pitch : 0};
  }
}
