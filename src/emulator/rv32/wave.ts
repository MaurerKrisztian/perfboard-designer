import {HIGH, LOW} from "../pin";
import {Engine} from "./engine";
import type {Gpio, PinOwner} from "./gpio";

/** Bits on a pin that differ by how long it's high for each, the highest first: what lights with a chip in
 *  them (WS2812, "NeoPixels") go by. */
export class Wave extends Engine implements PinOwner {
  readonly yields = true;
  private pin = -1;
  private data: number[] = [];
  // How long the pin is high for a 0 and for a 1, and how long each is, in cycles.
  private zero = 0;
  private one = 0;
  private bit = 0;
  private at = 0;
  private start = 0;
  private high = false;

  /** Sends bytes: the times are in ns. */
  send(gpio: Gpio, bytes: ArrayLike<number>, zero: number, one: number, bit: number) {
    const {hertz, cpu} = this.board, beat = hertz / 1e9;
    Object.assign(this, {pin: gpio.number, data: Array.from(bytes), zero: zero * beat, one: one * beat, bit: bit * beat, at: 0, start: cpu.cycles, high: false});
    if (!bytes.length) return;
    this.busy = true;
    if (!gpio.heard) return this.plan(cpu.cycles + bytes.length * 8 * this.bit);
    gpio.give(this, LOW);
    this.step();
  }

  tick() {
    const gpio = this.board.gpio(this.pin);
    if (gpio?.heard && this.at < this.data.length * 8) this.step();
    else {
      gpio?.release(this);
      this.done();
    }
  }

  // Its next edge: up for a bit, or down again.
  private step() {
    const {data, at, start, bit} = this;
    this.high = !this.high;
    this.board.gpio(this.pin)?.drive(this, this.high ? HIGH : LOW);
    if (this.high) return this.plan(start + at * bit + (data[at >> 3] >> 7 - (at & 7) & 1 ? this.one : this.zero));
    this.at++;
    this.plan(start + this.at * bit);
  }

  restored() {
    // Half of it went to the circuit there was: the rest isn't sent.
    if (this.busy) this.at = Infinity;
  }
}
