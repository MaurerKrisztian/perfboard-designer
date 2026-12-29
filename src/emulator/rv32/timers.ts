import {Interrupt} from "./calls";
import {Engine} from "./engine";

const NEVER = Number.MAX_VALUE;
const COUNT = 32;

/** The program's timers: each asks for an interrupt of its own, once or again and again. */
export class Timers extends Engine {
  private dues = Array<number>(COUNT).fill(NEVER);
  private periods = Array<number>(COUNT).fill(0);

  /** In how many cycles, and how many from one time to the next: 0 for once. */
  set(index: number, first: number, period: number) {
    if (index < 0 || index >= COUNT) return;
    this.dues[index] = this.board.cpu.cycles + Math.max(1, first);
    this.periods[index] = period;
    this.next();
  }

  stop(index: number) {
    if (index < 0 || index >= COUNT) return;
    this.dues[index] = NEVER;
    this.board.cpu.forget(Interrupt.Timer + index);
    this.next();
  }

  tick(cycle: number) {
    this.dues.forEach((due, i) => {
      if (due > cycle) return;
      this.board.cpu.raise(Interrupt.Timer + i);
      // One that's faster than it can be seen to doesn't pile up.
      this.dues[i] = this.periods[i] > 0 ? due + this.periods[i] * Math.max(1, Math.ceil((cycle - due + 1) / this.periods[i])) : NEVER;
    });
    this.next();
  }

  private next() {
    const due = Math.min(...this.dues);
    this.plan(due === NEVER ? Infinity : due);
  }

  reset() {
    this.dues.fill(NEVER);
    super.reset();
  }
}

/** Wakes the program at a time it said, or starts it again. */
export class Alarm extends Engine {
  private restarts = false;

  constructor(board: Engine["board"], private readonly restart: () => void) {
    super(board);
  }

  at(cycle: number) {
    this.restarts = false;
    this.plan(cycle);
  }

  /** Has it start again then. */
  startAt(cycle: number) {
    this.restarts = true;
    this.plan(cycle);
  }

  tick() {
    this.plan(Infinity);
    if (this.restarts) this.restart();
    else this.board.cpu.wake();
  }

  reset() {
    this.restarts = false;
    super.reset();
  }
}
