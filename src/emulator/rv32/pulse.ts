import {Engine} from "./engine";
import type {Gpio} from "./gpio";

/** How long a pin is high or low, measured for pulseIn(): the program has nothing to do meanwhile. */
export class Pulse extends Engine {
  /** How long the last one was, in cycles: 0 if none came in time. */
  length = 0;
  private pin = -1;
  private level = false;
  // Whether one that had begun already is still going on, and since when the one measured is.
  private passing = false;
  private since = -1;

  measure(gpio: Gpio, level: boolean, cycles: number) {
    this.forget();
    Object.assign(this, {pin: gpio.number, level, passing: gpio.high === level, since: -1, length: 0});
    this.busy = true;
    gpio.ears.add(this.hear);
    this.plan(this.board.cpu.cycles + cycles);
  }

  private readonly hear = (high: boolean) => {
    if (!this.busy) return;
    const now = this.board.cpu.cycles;
    if (high === this.level) this.since = now;
    else if (this.passing) this.passing = false;
    else if (this.since >= 0) {
      this.length = now - this.since;
      this.end();
    }
  };

  tick() {
    this.end();
  }

  private end() {
    this.forget();
    this.done();
  }

  private forget() {
    this.board.gpio(this.pin)?.ears.delete(this.hear);
  }

  restored() {
    if (this.busy) this.board.gpio(this.pin)?.ears.add(this.hear);
  }
}
