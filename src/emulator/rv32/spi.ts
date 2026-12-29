import type {ByteCarrier} from "../machine";
import {HIGH, LOW, PULLED_UP} from "../pin";
import {Engine} from "./engine";
import type {Gpio, PinOwner} from "./gpio";

/** An SPI port that gives the clock itself: bytes from the program's memory go out on one pin as others come
 *  in on the next. */
export class Spi extends Engine implements PinOwner {
  private carrier?: ByteCarrier;
  private sck = -1;
  private miso = -1;
  private mosi = -1;
  // Half a beat of its clock, in cycles; whether the clock rests high, whether bits are read on its second
  // edge, and whether the lowest goes first.
  private half = 1;
  private restsHigh = false;
  private second = false;
  private lowest = false;
  // Where in its memory the bytes come from and go to (0: nowhere), how many, and which one it is at.
  private from = 0;
  private to = 0;
  private count = 0;
  private index = 0;
  // The byte on its way: how many of the 16 edges of its clock have been, whether anything is joined to its
  // pins, and whether it goes whole.
  private edge = 0;
  private out = 0;
  private into = 0;
  private wired = false;
  private whole = false;

  begin(sck: number, miso: number, mosi: number) {
    this.end();
    Object.assign(this, {sck, miso, mosi});
    this.take();
  }

  end() {
    for (const number of [this.sck, this.miso, this.mosi]) this.board.gpio(number)?.release(this);
    this.sck = this.miso = this.mosi = -1;
    this.carrier = undefined;
    if (this.busy) this.done();
  }

  mode(hertz: number, mode: number, lowest: boolean) {
    Object.assign(this, {half: Math.max(1, this.board.hertz / Math.max(1, hertz) / 2), restsHigh: (mode & 2) !== 0, second: (mode & 1) !== 0, lowest});
    this.board.gpio(this.sck)?.drive(this, this.restsHigh ? HIGH : LOW);
  }

  go(from: number, to: number, count: number) {
    Object.assign(this, {from, to, count, index: 0});
    if (count <= 0) return;
    this.busy = true;
    this.start(this.board.cpu.cycles);
  }

  private take() {
    const {board, sck, miso, mosi} = this;
    const [clock, input, output] = [sck, miso, mosi].map(number => board.gpio(number));
    clock?.give(this, this.restsHigh ? HIGH : LOW, "line");
    input?.give(this, PULLED_UP, "line");
    output?.give(this, LOW, "line");
    this.carrier = clock && input && output ? board.carriers?.spi(clock.pin, output.pin, input.pin) : undefined;
  }

  lost(gpio: Gpio) {
    for (const name of ["sck", "miso", "mosi"] as const) if (this[name] === gpio.number) this[name] = -1;
    this.carrier = undefined;
  }

  private start(cycle: number) {
    const {board, from, index, half, sck, mosi, miso} = this;
    const byte = from ? board.cpu.bytes[from + index] : 255;
    this.out = byte;
    this.edge = this.into = 0;
    const wired = this.wired = [sck, mosi, miso].some(number => board.gpio(number)?.heard);
    this.whole = wired && !this.lowest && !this.restsHigh && !this.second && (this.carrier?.begins(byte, half / board.hertz) ?? false);
    if (!wired || this.whole) return this.plan(cycle + 16 * half);
    if (!this.second) this.offer();
    this.plan(cycle + half);
  }

  // The next bit to go out.
  private offer() {
    this.board.gpio(this.mosi)?.drive(this, this.out & (this.lowest ? 1 : 0x80) ? HIGH : LOW);
  }

  private get reads(): number {
    return this.board.gpio(this.miso)?.high ?? true ? 1 : 0;
  }

  tick(cycle: number) {
    const {board, whole, lowest, second} = this;
    if (whole || !this.wired) {
      this.into = (whole ? this.carrier?.arrives() : undefined) ?? (this.reads ? 255 : 0);
      this.whole = false;
      if (whole) {
        // Its last bit stays on the line.
        board.gpio(this.mosi)?.drive(this, this.out & 1 ? HIGH : LOW);
        board.cpu.halt();
      }
      return this.over(cycle);
    }
    const leading = this.edge % 2 === 0;
    board.gpio(this.sck)?.drive(this, leading !== this.restsHigh ? HIGH : LOW);
    this.edge++;
    // On one of each two edges a bit is read, on the other the next is put out.
    if (leading !== second) {
      const bit = this.reads;
      this.into = lowest ? this.into >> 1 | bit << 7 : (this.into << 1 | bit) & 255;
      this.out = lowest ? this.out >> 1 : this.out << 1 & 255;
    } else if (this.edge < 16) this.offer();
    if (this.edge < 16) this.plan(cycle + this.half);
    else this.over(cycle);
  }

  private over(cycle: number) {
    if (this.to) this.board.cpu.bytes[this.to + this.index] = this.into;
    this.index++;
    if (this.index < this.count) this.start(cycle);
    else this.done();
  }

  reset() {
    this.end();
    Object.assign(this, {half: this.board.hertz / 8e6, restsHigh: false, second: false, lowest: false});
    super.reset();
  }

  /** The byte that was on its way starts again. */
  restored() {
    this.take();
    this.whole = false;
    if (this.busy) this.start(this.board.cpu.cycles);
  }
}
