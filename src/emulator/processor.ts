// What every processor here has in common, whatever its instructions are: the time in cycles, what's due
// when, and when to stop for what's outside.
//
// The loop that runs instructions (execute()) goes no further than `limit`, the cycle the next thing
// outside the program is due at: a timer overflows, a byte has been sent. What an instruction sets off that
// changes what's due, asks for an interrupt or changes a pin brings `limit` forward, so the loop comes out
// right after that instruction.

/** Something of a chip that does things by itself as time goes on: a timer, a byte being sent. */
export interface Peripheral {
  // The cycle it has something to do at next, or Infinity.
  due: number;
  // Does what was due at that cycle.
  tick(cycle: number): void;
}

export abstract class Processor {
  // The time, in cycles since it was switched on.
  cycles = 0;
  // Waiting for an interrupt, or for something it asked for.
  asleep = false;
  // The cycle its next peripheral is due at.
  nextEvent = Infinity;
  // Set by what has to be looked at from outside before it goes on: run() then returns. And the cycle
  // that happened at: a timer's is due in the middle of an instruction.
  halted = false;
  haltedAt = 0;
  // The loop runs no further than this cycle.
  limit = 0;
  // The cycle of the event being dealt with, when one is.
  eventAt = -1;
  /** Asked when it has stopped for what's outside, whether that has been seen to already, so it may go on. */
  answered?: () => boolean;

  private readonly peripherals: Peripheral[] = [];
  // When each of them is due, in the same order.
  private readonly dues: number[] = [];
  private ticking = false;

  // --- What its peripherals need ---

  /** Adds something that does things by itself. */
  add(peripheral: Peripheral) {
    this.peripherals.push(peripheral);
    this.dues.push(peripheral.due);
  }

  /** What's due has changed, for any of them. */
  schedule() {
    this.peripherals.forEach(({due}, i) => { this.dues[i] = due; });
    this.lookAhead();
  }

  /** One of them has something due at that cycle, or nothing (Infinity). */
  plan(item: Peripheral, due: number) {
    item.due = due;
    this.dues[this.peripherals.indexOf(item)] = due;
    this.lookAhead();
  }

  private lookAhead() {
    // It's looked at anyway once what's due now is done.
    if (this.ticking) return;
    const {dues} = this;
    let next = Infinity;
    for (let i = 0; i < dues.length; i++) if (dues[i] < next) next = dues[i];
    this.nextEvent = next;
    if (next < this.limit) this.limit = next;
  }

  /** Stops it for a moment, before its next instruction, for what's outside to see what it changed. */
  halt() {
    this.halted = true;
    this.haltedAt = this.eventAt >= 0 ? this.eventAt : this.cycles;
    this.limit = 0;
  }

  /** Lets some cycles go by in which it does nothing. */
  wait(cycles: number) {
    this.cycles += cycles;
  }

  // --- Running ---

  /** Takes the next interrupt there is, if it takes any now. */
  protected abstract interrupt(): void;
  /** Runs instructions until `limit`. */
  protected abstract execute(): void;

  /** How far it has got: all that was due before that has been. An instruction may end past what's still
   *  to come of its peripherals. */
  get reached(): number {
    return Math.min(this.halted ? this.haltedAt : this.cycles, this.cycles, this.nextEvent);
  }

  /** Runs until that cycle, or until it halts. An instruction isn't cut short, but what its peripherals do
   *  from that cycle on waits. */
  run(until: number) {
    this.halted = false;
    while (this.cycles < until || this.nextEvent < until) {
      if (this.nextEvent <= this.cycles) this.tick(until);
      if (this.halted) {
        if (!this.goesOn()) return;
        continue;
      }
      if (this.cycles >= until) return;
      this.interrupt();
      if (this.asleep) {
        this.cycles = Math.max(this.cycles, Math.min(until, this.nextEvent));
        continue;
      }
      this.limit = Math.min(until, this.nextEvent);
      this.execute();
      if (this.halted && !this.goesOn()) return;
    }
  }

  private goesOn(): boolean {
    if (!this.answered?.()) return false;
    this.halted = false;
    return true;
  }

  // Everything that's due by now and before `until`, the earliest first.
  private tick(until: number) {
    while (this.nextEvent <= this.cycles && this.nextEvent < until && !this.halted) {
      const at = this.eventAt = this.nextEvent;
      this.ticking = true;
      for (let i = 0; i < this.dues.length; i++) if (this.dues[i] <= at) this.peripherals[i].tick(at);
      this.ticking = false;
      this.eventAt = -1;
      this.lookAhead();
    }
  }
}
