import {HIGH, LOW} from "../pin";
import type {Gpio, PinOwner} from "./gpio";
import {Engine} from "./engine";

// One pin's beat, in cycles: how long each is, for how much of it the pin is high, and from when.
interface Beat {
  pin: number;
  period: number;
  on: number;
  // For how long from the next beat.
  next: number;
  start: number;
  // When it's over by itself, as a tone may be.
  until: number;
  high: boolean;
  due: number;
}

/** Pins that go on and off by themselves: those the program dims, a servo's, a tone's. Those that beat as
 *  fast as each other do so together, as if one timer did them. */
export class Pwm extends Engine implements PinOwner {
  readonly yields = true;
  private readonly beats = new Map<number, Beat>();

  /** Has a pin high for `share` of each beat, of which there are `hertz` a second, for `seconds` or until
   *  it's told something else. */
  set(gpio: Gpio, hertz: number, share: number, seconds = Infinity) {
    const {board: {cpu}, beats} = this, now = cpu.cycles, {number: pin} = gpio;
    if (!(hertz > 0)) return this.stop(gpio);
    const period = Math.max(2, this.board.hertz / hertz), on = period * Math.max(0, Math.min(1, share)), until = now + seconds * this.board.hertz;
    const before = beats.get(pin);
    if (before && gpio.owned(this) && before.period === period) {
      // From its next beat on: at once, if it only ever was on or off.
      Object.assign(before, {next: on, until});
      if (before.due === Infinity) this.go(before, this.align(before, now));
    } else {
      const other = [...beats.values()].find(beat => beat.period === period && beat.pin !== pin);
      const start = other ? other.start + Math.ceil((now - other.start) / period) * period : now;
      const beat = {pin, period, on, next: on, start, until, high: false, due: start};
      beats.set(pin, beat);
      gpio.give(this, LOW);
      if (start <= now) this.turn(beat);
    }
    this.next();
  }

  stop(gpio: Gpio) {
    gpio.release(this);
    this.lost(gpio);
  }

  lost({number}: Gpio) {
    this.beats.delete(number);
    this.next();
  }

  // When the beat after now starts.
  private align({start, period}: Beat, now: number): number {
    return start + Math.max(0, Math.ceil((now - start) / period)) * period;
  }

  // Waits for a beat that starts then.
  private go(beat: Beat, start: number) {
    beat.start = start;
    beat.due = start;
    if (start <= this.board.cpu.cycles) this.turn(beat);
  }

  // A beat starts: it's high for its share of it, then low.
  private turn(beat: Beat) {
    const {period, start} = beat;
    beat.on = beat.next;
    this.level(beat, beat.on > 0);
    // One that's always on or off has nothing to do.
    beat.due = beat.on <= 0 || beat.on >= period ? Infinity : start + beat.on;
  }

  private level(beat: Beat, high: boolean) {
    beat.high = high;
    this.board.gpio(beat.pin)?.drive(this, high ? HIGH : LOW);
  }

  tick(cycle: number) {
    for (const beat of [...this.beats.values()]) {
      const gpio = this.board.gpio(beat.pin) as Gpio;
      if (beat.until <= cycle) this.stop(gpio);
      else if (beat.due > cycle) continue;
      else if (!gpio.heard) this.skip(beat, cycle);
      else if (beat.high && beat.on < beat.period) {
        this.level(beat, false);
        beat.due = beat.start += beat.period;
      } else this.turn(beat);
    }
    this.next();
  }

  // Nobody sees it: where it is in its beat is worked out when somebody does.
  private skip(beat: Beat, cycle: number) {
    beat.start = this.align(beat, cycle);
    beat.on = beat.next;
    beat.due = Infinity;
  }

  private next() {
    let due = Infinity;
    for (const beat of this.beats.values()) due = Math.min(due, beat.due, beat.until);
    if (due !== this.due) this.plan(due);
  }

  reset() {
    this.beats.clear();
    super.reset();
  }

  // --- Going on in another circuit ---

  get kept(): Record<string, unknown>[] {
    return [...this.beats.values()].map(beat => ({...beat, until: beat.until === Infinity ? null : beat.until, due: beat.due === Infinity ? null : beat.due}));
  }

  set kept(kept: Record<string, unknown>[]) {
    this.beats.clear();
    for (const saved of kept) {
      const beat = {...saved, until: saved.until ?? Infinity, due: saved.due ?? Infinity} as unknown as Beat;
      const gpio = this.board.gpio(beat.pin);
      if (!gpio) continue;
      this.beats.set(beat.pin, beat);
      gpio.give(this, beat.high ? HIGH : LOW);
      if (beat.due === Infinity && beat.next > 0 && beat.next < beat.period) beat.due = beat.start = this.align(beat, this.board.cpu.cycles);
    }
    this.next();
  }
}
