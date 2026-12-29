import {BETWEEN} from "../pin";
import {Engine} from "./engine";
import type {Gpio, PinOwner} from "./gpio";

const PINS = 64;

/** Pins held at a voltage of the program's own, somewhere between its ground and its supply. */
export class Dac extends Engine implements PinOwner {
  // How far up each is held, of the supply: -1 for one that isn't.
  private shares = Array<number>(PINS).fill(-1);

  hold(gpio: Gpio, share: number) {
    this.shares[gpio.number] = share;
    gpio.give(this, BETWEEN, undefined, share);
  }

  lost({number}: Gpio) {
    this.shares[number] = -1;
  }

  tick() {
    // It has nothing to do by itself.
    this.plan(Infinity);
  }

  reset() {
    this.shares.fill(-1);
    super.reset();
  }

  restored() {
    this.shares.forEach((share, number) => {
      const gpio = this.board.gpio(number);
      if (share >= 0 && gpio) this.hold(gpio, share);
    });
  }
}
