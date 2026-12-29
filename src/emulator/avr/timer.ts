import type {Peripheral} from "../processor";
import type {AvrCpu} from "./cpu";
import type {Flags} from "./flags";
import type {PortPin} from "./port";

// The timers: counters that go up with the clock, or up and down, and do something as they get to certain
// numbers. A pin goes high or low there (PWM), a flag is set, an interrupt asked for. Nothing is done for
// each count: where a counter is follows from the time, so it's only worked out when the program looks,
// and only what something waits for (an interrupt, a pin that's wired) gets a moment of its own.
//
// Where it is in its round is `place`: the count itself for one that only goes up, and for one that goes
// up and down how far along that it is, from 0 up to twice its top.

export const NOTHING = 0, TOGGLE = 1, CLEAR = 2, SET = 3;

/** What a timer's output does as the count goes past its number: on the way up, on the way down, and as
 *  the count starts again. */
export interface OutputActions {
  up: number;
  down: number;
  bottom: number;
}
export const NO_OUTPUT: OutputActions = {up: NOTHING, down: NOTHING, bottom: NOTHING};

class Channel {
  // The number it goes by, and the one written that takes over at the round's next turn.
  compare = 0;
  written = 0;
  actions = NO_OUTPUT;
  level = false;

  constructor(readonly flag: number, readonly output?: PortPin, readonly inverse?: PortPin) {}

  get connected(): boolean {
    return this.actions !== NO_OUTPUT;
  }

  /** Whether anything is joined to the pin it drives, or anyone looks at it. */
  get heard(): boolean {
    const {output, inverse} = this;
    return this.connected && !!(output?.pin.outside || output?.pin.shown || inverse?.pin.outside || inverse?.pin.shown);
  }

  act(action: number) {
    if (action === NOTHING) return;
    this.level = action === TOGGLE ? !this.level : action === SET;
    this.show();
  }

  show() {
    const {output, inverse, level, connected} = this;
    output?.port.take(output.bit, connected ? level : undefined);
    inverse?.port.take(inverse.bit, connected ? !level : undefined);
  }
}

export interface ChannelSpec {
  // The bit of the flags' register it sets.
  flag: number;
  output?: PortPin;
  inverse?: PortPin;
}

export class Counter implements Peripheral {
  due = Infinity;
  readonly channels: Channel[];
  // How many cycles a count takes, 0 while it stands still; how high it goes; whether it comes back down.
  divisor = 0;
  top: number;
  dual = false;
  // When a number written takes over: at once, as the count is at its top, or at its bottom.
  loads: "now" | "top" | "bottom" = "now";
  // Whether the first channel's number is its top.
  topped = false;
  /** Told of what an analog-to-digital conversion may wait for. */
  onRaise?: (flag: number) => void;
  private place = 0;
  // The cycle `place` is for, and the one the prescaler counts from.
  private at = 0;
  private phase = 0;
  private paused = false;

  constructor(private readonly cpu: AvrCpu, private readonly flags: Flags, private readonly overflow: number, public max: number, channels: ChannelSpec[]) {
    this.top = max;
    this.channels = channels.map(({flag, output, inverse}) => new Channel(flag, output, inverse));
    cpu.add(this);
    flags.follow(() => this.sync(), () => this.plan());
  }

  get count(): number {
    this.sync();
    return this.dual && this.place > this.top ? 2 * this.top - this.place : this.place;
  }

  set count(count: number) {
    this.sync();
    this.place = this.dual ? Math.min(count, this.top) : count;
    this.plan();
  }

  /** Brings it up to now, for something about it to be changed: then plan() says what's next. */
  sync() {
    this.go(this.cpu.cycles);
  }

  /** Stands still, and goes on again from where it was. */
  pause() {
    this.sync();
    this.paused = true;
    this.plan();
  }

  resume() {
    if (!this.paused) return;
    const slept = this.cpu.cycles - this.at;
    this.paused = false;
    this.at += slept;
    this.phase += slept;
    this.plan();
  }

  /** Starts the prescaler's count again. */
  resetPrescaler() {
    this.sync();
    this.phase = this.cpu.cycles;
    this.plan();
  }

  reset() {
    this.divisor = 0;
    this.dual = false;
    this.top = this.max;
    this.loads = "now";
    this.topped = this.paused = false;
    this.place = 0;
    for (const channel of this.channels) {
      channel.compare = channel.written = 0;
      channel.actions = NO_OUTPUT;
      channel.level = false;
    }
    this.plan();
  }

  tick(cycle: number) {
    this.go(cycle);
    this.plan();
  }

  /** Counts one by hand, for one clocked by a pin. */
  step() {
    this.move(1);
    this.plan();
  }

  /** Writes a channel's number. */
  write(index: number, value: number) {
    const channel = this.channels[index];
    channel.written = value;
    if (this.loads === "now") channel.compare = value;
  }

  private ticksAt(cycle: number): number {
    return Math.floor((cycle - this.phase) / this.divisor);
  }

  private go(cycle: number) {
    if (cycle <= this.at || this.paused) return;
    const ticks = this.divisor ? this.ticksAt(cycle) - this.ticksAt(this.at) : 0;
    this.at = cycle;
    if (ticks <= 0) return;
    // An instruction that looks at it can end a little after something was due: that still happened then.
    const {cpu} = this, moment = cpu.eventAt;
    if (this.due < cycle) cpu.eventAt = this.due;
    this.move(ticks);
    cpu.eventAt = moment;
  }

  // Where its round ends: one whose count is already past a top that was lowered goes on to its maximum.
  private get end(): number {
    return this.dual ? 2 * this.top : (this.place > this.top ? this.max : this.top) + 1;
  }

  // The places something happens to a channel: past its number on the way up, and on the way down.
  // A number above the top is never reached.
  private upAt({compare}: Channel): number {
    return this.dual && compare > this.top ? Infinity : compare + 1;
  }

  private downAt({compare}: Channel): number {
    return this.dual && compare <= this.top ? 2 * this.top - compare + 1 : Infinity;
  }

  private move(ticks: number) {
    let left = ticks;
    while (left > 0) {
      const end = this.end;
      let next = end;
      for (const channel of this.channels) {
        const up = this.upAt(channel), down = this.downAt(channel);
        if (up > this.place && up < next) next = up;
        if (down > this.place && down < next) next = down;
      }
      if (this.dual && this.loads === "top" && this.place < this.top && this.top < next) next = this.top;
      if (next - this.place > left) {
        this.place += left;
        return;
      }
      left -= next - this.place;
      this.place = next;
      // Many rounds with nothing changing between them: only the last counts.
      if (next === end && left > 4 * end && !this.channels.some(channel => channel.heard || channel.written !== channel.compare)) left %= 2 * end;
      for (const channel of this.channels) this.pass(channel, next);
      if (this.dual && next === this.top && this.loads === "top") this.load();
      if (next === end) {
        this.place = 0;
        for (const channel of this.channels) channel.act(channel.actions.bottom);
        // Counting up to a top set by the program isn't running over.
        if (this.dual || this.loads === "bottom" || end > this.max) this.raise(this.overflow);
        if (this.loads === "bottom") this.load();
      }
    }
  }

  private pass(channel: Channel, place: number) {
    const {compare, actions} = channel;
    const up = this.upAt(channel) === place, down = this.downAt(channel) === place;
    if (!up && !down) return;
    this.raise(channel.flag);
    if (!this.dual || actions.down === NOTHING) return channel.act(up ? actions.up : NOTHING);
    // At either end of the count it's always off, or always on.
    if (compare === 0) channel.act(actions.up);
    else channel.act(compare === this.top || down ? actions.down : actions.up);
  }

  private load() {
    for (const channel of this.channels) channel.compare = channel.written;
    if (!this.topped) return;
    const top = Math.max(this.dual ? 1 : 0, this.channels[0].compare);
    // Turning back at its old top, it's as far from the bottom as it was.
    if (this.dual && this.place === this.top) this.place = Math.max(top, 2 * top - this.top);
    this.top = top;
  }

  private raise(flag: number) {
    this.flags.raise(flag);
    this.onRaise?.(flag);
  }

  /** Works out when it has to do something next: no later than the end of this round, if it has to do
   *  anything at all. */
  plan() {
    let ticks = Infinity;
    if (this.divisor && !this.paused) {
      const {place, end, flags} = this;
      const last = end - place;
      if (this.onRaise || flags.awaited(this.overflow)) ticks = last;
      for (const channel of this.channels) {
        const {heard} = channel;
        if (!heard && !this.onRaise && channel.written === channel.compare && !flags.awaited(channel.flag)) continue;
        ticks = Math.min(ticks, last);
        for (const at of [this.upAt(channel), this.downAt(channel)]) if (at > place) ticks = Math.min(ticks, at - place);
        if (this.dual && this.loads === "top" && this.top > place) ticks = Math.min(ticks, this.top - place);
      }
    }
    const due = ticks === Infinity ? Infinity : (this.ticksAt(this.at) + ticks) * this.divisor + this.phase;
    if (due !== this.due) this.cpu.plan(this, due);
  }
}

// What an output does for its two bits of the control register, by how its timer counts.
const COUNTING: OutputActions[] = [NO_OUTPUT, ...[TOGGLE, CLEAR, SET].map(act => ({up: act, down: NOTHING, bottom: NOTHING}))];
const FAST: OutputActions[] = [NO_OUTPUT, COUNTING[1], {up: CLEAR, down: NOTHING, bottom: SET}, {up: SET, down: NOTHING, bottom: CLEAR}];
const PHASE: OutputActions[] = [NO_OUTPUT, COUNTING[1], {up: CLEAR, down: SET, bottom: NOTHING}, {up: SET, down: CLEAR, bottom: NOTHING}];
export const actionsFor = (dual: boolean, pwm: boolean, bits: number) => (pwm ? dual ? PHASE : FAST : COUNTING)[bits];

// How each mode counts: its top (a number, or the register that holds it), and when numbers load.
type Mode = {top: number | "compare" | "capture"; dual?: boolean; pwm?: boolean; loads: Counter["loads"]};
const phase = (top: Mode["top"], loads: Mode["loads"] = "top"): Mode => ({top, dual: true, pwm: true, loads});
const fast = (top: Mode["top"]): Mode => ({top, pwm: true, loads: "bottom"});
const plain = (top: Mode["top"]): Mode => ({top, loads: "now"});
const MODES_8: Mode[] = [plain(255), phase(255), plain("compare"), fast(255), plain(255), phase("compare"), plain(255), fast("compare")];
const MODES_16: Mode[] = [
  plain(65535), phase(255), phase(511), phase(1023), plain("compare"), fast(255), fast(511), fast(1023),
  phase("capture", "bottom"), phase("compare", "bottom"), phase("capture"), phase("compare"), plain("capture"), plain(65535), fast("capture"), fast("compare"),
];

// What each setting of the clock bits divides the clock by; below 0: a pin's falling (-1) or rising edges.
const USUAL_CLOCKS = [0, 1, 8, 64, 256, 1024, -1, -2];
const TIMER2_CLOCKS = [0, 1, 8, 32, 64, 128, 256, 1024];

export interface TimerSpec {
  // Its registers: control A and B, the count, each channel's number and, for a 16-bit one, its capture.
  control: [number, number];
  count: number;
  compare: number[];
  capture?: number;
  // The flags' register, with the bits of its overflow, its channels and its capture.
  flags: Flags;
  overflow: number;
  channels: ChannelSpec[];
  captureFlag?: number;
  clockPin?: PortPin;
  capturePin?: PortPin;
  // One that counts through its own prescaler, as timer 2 does.
  own?: boolean;
}

/** Timers 0 and 2, of 8 bits, and 1, 3, 4 and 5, of 16. */
export class Timer {
  readonly counter: Counter;
  private readonly wide: boolean;
  private capture = 0;

  // `temp` holds a 16-bit number's other byte while it's read or written, one for all the chip's timers.
  constructor(private readonly cpu: AvrCpu, private readonly spec: TimerSpec, private readonly temp: {byte: number}) {
    const {control: [a, b], count, compare, capture, flags, overflow, channels, clockPin, capturePin, captureFlag} = spec;
    this.wide = capture !== undefined;
    const counter = this.counter = new Counter(cpu, flags, overflow, this.wide ? 65535 : 255, channels);
    for (const at of [a, b]) {
      cpu.writers[at] = (value, mask) => {
        counter.sync();
        cpu.data[at] = (cpu.data[at] & ~mask) | (value & mask);
        // A compare forced by hand.
        if (at === b && !this.wide) this.forceCompare(value);
        this.change();
      };
    }
    this.register(count, () => counter.count, value => { counter.count = value; });
    compare.forEach((at, i) => this.register(at, () => counter.channels[i].written, value => {
      counter.sync();
      counter.write(i, value);
      this.change();
    }, false));
    if (capture !== undefined) {
      this.register(capture, () => this.capture, value => {
        counter.sync();
        this.capture = value;
        this.change();
      });
    }
    clockPin?.pin.listen(high => {
      const clock = this.clocks[cpu.data[b] & 7];
      if (clock === (high ? -2 : -1)) counter.step();
    });
    capturePin?.pin.listen(high => {
      if (captureFlag === undefined || high !== ((cpu.data[b] & 0x40) !== 0)) return;
      const mode = this.mode;
      if (mode.top === "capture") return;
      this.capture = counter.count;
      flags.raise(captureFlag);
    });
  }

  private get clocks(): number[] {
    return this.spec.own ? TIMER2_CLOCKS : USUAL_CLOCKS;
  }

  private get mode(): Mode {
    const [a, b] = this.spec.control.map(at => this.cpu.data[at]);
    return this.wide ? MODES_16[a & 3 | b >> 1 & 12] : MODES_8[a & 3 | b >> 1 & 4];
  }

  // A register of one byte, or of two that go through `temp`: written high byte first, read low first.
  private register(at: number, read: () => number, write: (value: number) => void, latched = true) {
    const {cpu, temp} = this;
    if (!this.wide) {
      cpu.readers[at] = read;
      cpu.writers[at] = write;
      return;
    }
    cpu.readers[at] = () => {
      const value = read();
      if (latched) temp.byte = value >> 8;
      return value & 255;
    };
    cpu.readers[at + 1] = () => latched ? temp.byte : read() >> 8;
    cpu.writers[at + 1] = value => { temp.byte = value; };
    cpu.writers[at] = value => write(temp.byte << 8 | value);
  }

  private forceCompare(value: number) {
    if (this.mode.pwm) return;
    this.counter.channels.forEach((channel, i) => {
      if (value & 0x80 >> i) channel.act(channel.actions.up);
    });
  }

  // Its control registers or what sets its top have changed.
  private change() {
    const {cpu, counter, spec: {control: [a, b]}, mode} = this;
    const {channels} = counter;
    const place = counter.count;
    const from = counter.dual;
    counter.divisor = Math.max(0, this.clocks[cpu.data[b] & 7]);
    counter.dual = !!mode.dual;
    counter.loads = mode.loads;
    counter.topped = mode.top === "compare";
    // Numbers written are waiting only in the modes that hold them back.
    if (mode.loads === "now") for (const channel of channels) channel.compare = channel.written;
    counter.top = Math.max(mode.dual ? 1 : 0, mode.top === "compare" ? channels[0].compare : mode.top === "capture" ? this.capture : mode.top);
    if (from !== counter.dual) counter.count = place;
    channels.forEach((channel, i) => {
      const bits = cpu.data[a] >> 6 - 2 * i & 3;
      // Turning round at its number is only for the first output, and only where that sets the top.
      const free = !mode.pwm || bits !== 1 || (i === 0 && mode.top !== 255 && mode.top !== 511 && mode.top !== 1023);
      const actions = free ? actionsFor(counter.dual, !!mode.pwm, bits) : NO_OUTPUT;
      if (actions === channel.actions) return;
      channel.actions = actions;
      channel.show();
    });
    counter.plan();
  }

  /** Its registers and its count were put back as they were: its mode and its pins follow from them. */
  restored() {
    const {cpu, spec: {control}} = this;
    this.change();
    cpu.writers[control[0]]?.(cpu.data[control[0]], 0);
  }

  reset() {
    this.capture = 0;
    this.counter.reset();
    for (const channel of this.counter.channels) channel.show();
  }
}
