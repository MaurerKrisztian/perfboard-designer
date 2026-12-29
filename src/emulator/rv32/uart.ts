import {HIGH, LOW, PULLED_UP} from "../pin";
import {Engine, type Rv32Board} from "./engine";
import type {Gpio, PinOwner} from "./gpio";

// How many bytes wait at most, to go out and to be read.
const ROOM = 256;
// How many go to the serial monitor at once.
const CHUNK = 32;

/** A serial port. What it sends goes onto its pin bit by bit, if anything is joined to that, and as whole
 *  bytes to the serial monitor from the one that's on its USB plug: that one may have no pins at all. */
export class Uart extends Engine implements PinOwner {
  private on = false;
  private rx = -1;
  private tx = -1;
  // How long a bit takes, in cycles, how many there are in a byte, whether a bit follows that says if they're
  // odd (1) or even (2), and how many it rests for at its end.
  private bit = 0;
  private bits = 8;
  private parity = 0;
  private stops = 1;
  private readonly queue: number[] = [];
  private readonly received: number[] = [];
  private readonly typed: number[] = [];
  // The levels still to send of the byte going out, the last first; or the bytes on their way to the monitor.
  private levels: boolean[] = [];
  private going: number[] = [];
  // The bits so far of the byte coming in.
  private heard: boolean[] = [];
  private hearing = false;
  private sendAt = Infinity;
  private sampleAt = Infinity;
  private typeAt = Infinity;

  // `line`: what the serial monitor gets.
  constructor(board: Rv32Board, private readonly line?: (bytes: number[], baud: number) => void) {
    super(board);
  }

  // --- What the program does with it ---

  /** `shape`: how many bits a byte has, 16 for each kind of parity and 64 for a second stop bit. */
  begin(baud: number, shape: number, rx: number, tx: number) {
    this.end();
    const {board} = this;
    Object.assign(this, {on: true, rx, tx, bit: board.hertz / Math.max(1, baud), bits: shape & 15 || 8, parity: shape >> 4 & 3, stops: shape & 64 ? 2 : 1});
    this.take();
    this.typeNext();
  }

  end() {
    this.on = false;
    this.queue.length = this.received.length = this.levels.length = this.going.length = 0;
    this.hearing = false;
    this.sendAt = this.sampleAt = this.typeAt = Infinity;
    for (const number of [this.rx, this.tx]) this.board.gpio(number)?.release(this);
    this.board.gpio(this.rx)?.ears.delete(this.hear);
    this.rx = this.tx = -1;
    this.next();
  }

  get room(): number {
    return this.on ? ROOM - this.queue.length : 0;
  }

  /** Whether everything has gone out. */
  get flushed(): boolean {
    return !this.on || (!this.queue.length && this.sendAt === Infinity);
  }

  /** Bytes to send: returns how many there was room for. */
  write(bytes: Uint8Array): number {
    const count = Math.min(bytes.length, this.room);
    for (let i = 0; i < count; i++) this.queue.push(bytes[i]);
    if (this.sendAt === Infinity) this.send(this.board.cpu.cycles);
    this.next();
    return count;
  }

  get available(): number {
    return this.received.length;
  }

  peek(): number {
    return this.received[0] ?? -1;
  }

  read(): number {
    return this.received.shift() ?? -1;
  }

  /** Bytes typed into the serial monitor: they come in one after another, as fast as it goes. */
  type(bytes: Iterable<number>) {
    this.typed.push(...bytes);
    this.typeNext();
    this.next();
  }

  // --- Its pins ---

  private take() {
    const {rx, tx, board} = this;
    board.gpio(tx)?.give(this, HIGH, "line");
    const input = board.gpio(rx);
    input?.give(this, PULLED_UP, "line");
    input?.ears.add(this.hear);
  }

  lost(gpio: Gpio) {
    if (gpio.number === this.rx) {
      gpio.ears.delete(this.hear);
      this.rx = -1;
    }
    if (gpio.number === this.tx) this.tx = -1;
  }

  private readonly hear = (high: boolean) => {
    if (high || this.hearing || !this.on) return;
    // A start bit: each bit is looked at in its middle.
    this.hearing = true;
    this.heard.length = 0;
    this.sampleAt = this.board.cpu.cycles + this.bit / 2;
    this.next();
  };

  // --- As time goes on ---

  tick(cycle: number) {
    if (this.sendAt <= cycle) this.send(cycle);
    if (this.sampleAt <= cycle) this.sample(cycle);
    if (this.typeAt <= cycle) {
      this.typeAt = Infinity;
      const byte = this.typed.shift();
      if (byte !== undefined) this.receive(byte);
      this.typeNext();
    }
    this.next();
  }

  private next() {
    const due = Math.min(this.sendAt, this.sampleAt, this.typeAt);
    if (due !== this.due) this.plan(due);
  }

  // The next bit onto the pin, or as far on as nothing changes; or the next byte.
  private send(cycle: number) {
    const {levels, queue, going, bit, board} = this;
    const pin = board.gpio(this.tx);
    if (going.length) this.line?.(going.splice(0), board.hertz / bit);
    if (!levels.length) {
      // Someone waits for there to be room, or for all of it to be gone.
      board.cpu.wake();
      if (!queue.length) {
        this.sendAt = Infinity;
        return;
      }
      if (!pin?.heard) {
        const chunk = queue.splice(0, CHUNK);
        if (this.line) going.push(...chunk);
        this.sendAt = cycle + chunk.length * this.frame * bit;
        return;
      }
      const byte = queue.shift() as number;
      if (this.line) going.push(byte);
      const bits = Array.from({length: this.bits}, (_, i) => (byte >> i & 1) === 1);
      const odd = bits.filter(Boolean).length % 2 === 1;
      levels.push(...[false, ...bits, ...(this.parity ? [this.parity === 1 ? !odd : odd] : []), ...Array.from({length: this.stops}, () => true)].reverse());
    }
    const level = levels[levels.length - 1];
    let count = 0;
    while (levels.length && levels[levels.length - 1] === level) {
      levels.pop();
      count++;
    }
    pin?.drive(this, level ? HIGH : LOW);
    this.sendAt = cycle + count * bit;
  }

  // How many bits' time a byte takes.
  private get frame(): number {
    return 1 + this.bits + (this.parity ? 1 : 0) + this.stops;
  }

  private sample(cycle: number) {
    const {heard, bits, bit, parity} = this;
    const high = this.board.gpio(this.rx)?.high ?? true;
    this.sampleAt = Infinity;
    // Too short for a start bit: it was nothing.
    if (!heard.length && high) {
      this.hearing = false;
      return;
    }
    heard.push(high);
    if (heard.length < 2 + bits + (parity ? 1 : 0)) {
      this.sampleAt = cycle + bit;
      return;
    }
    this.hearing = false;
    // It doesn't rest as it should at its end: that wasn't a byte.
    if (high) this.receive(heard.slice(1, 1 + bits).reduce((sum, one, i) => sum | (one ? 1 << i : 0), 0));
  }

  private receive(byte: number) {
    if (this.received.length < ROOM) this.received.push(byte);
  }

  private typeNext() {
    const {typed, on, bit, board: {cpu}} = this;
    if (typed.length && on && this.typeAt === Infinity) this.typeAt = cpu.cycles + this.frame * bit;
  }

  reset() {
    this.end();
    this.typed.length = 0;
    super.reset();
  }

  restored() {
    if (this.on) this.take();
    // Whatever was half said is lost.
    this.levels.length = 0;
    this.hearing = false;
    this.sampleAt = Infinity;
    if (this.queue.length || this.going.length) this.sendAt = this.board.cpu.cycles;
  }
}
