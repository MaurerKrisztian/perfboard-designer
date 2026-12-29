import type {ByteCarrier} from "../machine";
import {type Drive, FLOATING, LOW, PULLED_UP} from "../pin";
import {Interrupt} from "./calls";
import {Engine, type Rv32Board} from "./engine";
import type {Gpio, PinOwner} from "./gpio";

const enum Phase { Rest, Start, Again, Byte, Stop }
const enum Role { None, Address, Receive, Send }
/** How it went, as Wire.endTransmission() says it. */
export const enum WireResult { Done = 0, NoAnswer = 2, Refused = 3, Failed = 4, TimedOut = 5 }

// How many halves of its clock's period a byte takes, with its answer.
const BYTE = 17.5;
// How long it waits for the bus to be free, or for a chip that holds the clock, in s.
const PATIENCE = 0.05;
const ROOM = 256;

/** An I2C port: bit by bit on its two pins, which it only ever pulls down. As master it does what the program
 *  asks for all at once, a start, an address, its bytes and a stop; as slave it keeps what comes in for the
 *  program, and has the master wait while the program thinks of an answer. */
export class TwoWire extends Engine implements PinOwner {
  result = 0;
  count = 0;
  private carrier?: ByteCarrier;
  private sda = -1;
  private scl = -1;
  // Half of the clock's period, in cycles.
  private half = 0;

  // As master: what it's doing, how many steps of that are done, whether it has the bus, and whether it
  // waits for the clock to go high, which a slave may hold low.
  private phase: Phase = Phase.Rest;
  private step = 0;
  private holds = false;
  private waiting = false;
  private deadline = Infinity;
  // The address with what to do there, and the bytes: where in its memory, how many, and which one it is at
  // (the address is before the first).
  private address = 0;
  private at = 0;
  private length = 0;
  private index = 0;
  private stops = true;
  // The byte on its way: what it puts on the line for each of its nine bits, what was there, and whether it
  // goes whole.
  private puts = 0;
  private got = 0;
  private whole = false;

  // As a slave: its own address, what it's in the middle of, how many bits of a byte have been, and which.
  private own = -1;
  private role: Role = Role.None;
  private bit = 0;
  private shift = 0;
  private answered = false;
  // Holding the clock low until the program has given what it's asked for.
  private holding = false;
  private inbox: number[] = [];
  private outbox: number[] = [];

  // `held`: whether the chip's own resistors pull the lines up.
  constructor(board: Rv32Board, private readonly number: number, private readonly held: boolean) {
    super(board);
  }

  // --- What the program does with it ---

  begin(sda: number, scl: number, hertz: number) {
    this.end();
    Object.assign(this, {sda, scl});
    this.speed(hertz);
    this.take();
  }

  speed(hertz: number) {
    this.half = this.board.hertz / Math.max(1000, hertz) / 2;
  }

  end() {
    for (const number of [this.sda, this.scl]) this.board.gpio(number)?.release(this);
    this.board.gpio(this.sda)?.ears.delete(this.hearData);
    this.board.gpio(this.scl)?.ears.delete(this.hearClock);
    this.sda = this.scl = this.own = -1;
    this.carrier = undefined;
    this.rest();
    if (this.busy) this.done();
  }

  /** Is that slave from now on. */
  listen(address: number) {
    this.own = address;
  }

  /** Sends `length` bytes from its memory, or gets as many, and lets go of the bus after it or not. */
  go(address: number, reads: boolean, at: number, length: number, stops: boolean) {
    const {cpu, hertz} = this.board;
    this.count = 0;
    if (!this.on) {
      this.result = WireResult.Failed;
      return;
    }
    Object.assign(this, {address: address << 1 | (reads ? 1 : 0), at, length, index: -1, stops, result: WireResult.Done, busy: true, step: 0, deadline: cpu.cycles + PATIENCE * hertz});
    this.phase = this.holds ? Phase.Again : Phase.Start;
    this.role = Role.None;
    this.plan(cpu.cycles + 1);
  }

  /** What came in as a slave, for the program. */
  taken(): number[] {
    return this.inbox.splice(0);
  }

  /** What it answers as a slave. */
  gives(bytes: ArrayLike<number>) {
    this.outbox = Array.from(bytes);
    if (!this.holding) return;
    this.holding = false;
    this.offer();
    this.pull(this.scl, false);
  }

  private get on(): boolean {
    return this.board.gpio(this.sda) !== undefined && this.board.gpio(this.scl) !== undefined;
  }

  // --- Its pins ---

  private get free(): Drive {
    return this.held ? PULLED_UP : FLOATING;
  }

  private take() {
    const {board} = this, data = board.gpio(this.sda), clock = board.gpio(this.scl);
    if (!data || !clock) return;
    data.give(this, this.free, "line");
    clock.give(this, this.holds ? LOW : this.free, "line");
    data.ears.add(this.hearData);
    clock.ears.add(this.hearClock);
    this.carrier = board.carriers?.twoWire(clock.pin, data.pin);
  }

  lost(gpio: Gpio) {
    gpio.ears.delete(this.hearData);
    gpio.ears.delete(this.hearClock);
    if (gpio.number === this.sda) this.sda = -1;
    if (gpio.number === this.scl) this.scl = -1;
    this.carrier = undefined;
  }

  private pull(number: number, down: boolean) {
    this.board.gpio(number)?.drive(this, down ? LOW : this.free);
  }

  private isHigh(number: number): boolean {
    return this.board.gpio(number)?.high ?? false;
  }

  // --- As master ---

  tick(cycle: number) {
    if (this.phase === Phase.Rest) return this.plan(Infinity);
    if (this.whole) return this.land(cycle);
    if (this.waiting && !this.isHigh(this.scl)) return cycle >= this.deadline ? this.fail(WireResult.TimedOut) : this.plan(this.deadline);
    this.waiting = false;
    const wait = this.goStep(cycle);
    // The clock let go of: the rest waits until it's high.
    if (this.waiting && !this.isHigh(this.scl)) return this.plan(this.deadline);
    this.waiting = false;
    if (this.busy) this.plan(cycle + wait);
  }

  // Does the next step: returns how long until the one after it.
  private goStep(cycle: number): number {
    const {half} = this, step = this.step++;
    switch (this.phase) {
    case Phase.Start:
      if (step === 0) {
        // Someone else has the bus: it tries again a little later.
        if (!this.isHigh(this.sda) || !this.isHigh(this.scl)) {
          this.step = 0;
          if (cycle >= this.deadline) this.fail(WireResult.TimedOut);
          return half;
        }
        this.holds = true;
        this.pull(this.sda, true);
        return half;
      }
      this.pull(this.scl, true);
      return this.nextByte();
    case Phase.Again:
      if (step === 0) this.pull(this.sda, false);
      else if (step === 1) return this.clockUp(cycle);
      else if (step === 2) {
        this.pull(this.sda, true);
        return half;
      } else {
        this.pull(this.scl, true);
        return this.nextByte();
      }
      return half / 2;
    case Phase.Byte: {
      // A bit: the data line is set while the clock is low, and looked at while it's high.
      const bit = Math.floor(step / 3), part = step % 3;
      if (part === 0) this.pull(this.sda, !(this.puts >> 8 - bit & 1));
      else if (part === 1) return this.clockUp(cycle);
      else {
        const high = this.isHigh(this.sda);
        this.got = this.got << 1 | (high ? 1 : 0);
        this.pull(this.scl, true);
        if (bit === 8) return this.finish(high);
      }
      return half / 2;
    }
    case Phase.Stop:
      if (step === 0) this.pull(this.sda, true);
      else if (step === 1) return this.clockUp(cycle);
      else if (step === 2) {
        this.pull(this.sda, false);
        return half;
      } else {
        this.holds = false;
        this.over();
      }
      return half / 2;
    default: return half;
    }
  }

  // Lets the clock go high, for half its period from when it is.
  private clockUp(cycle: number): number {
    this.waiting = true;
    this.deadline = cycle + PATIENCE * this.board.hertz;
    this.pull(this.scl, false);
    return this.half;
  }

  // The next byte sets off: returns how long until its first step, or until it's there if it goes whole.
  private nextByte(): number {
    const {board, half, address, index, length, at} = this;
    const reads = (address & 1) === 1 && index >= 0;
    this.phase = Phase.Byte;
    this.step = this.got = 0;
    this.puts = index < 0 ? address << 1 | 1 : reads ? 0x1fe | (index === length - 1 ? 1 : 0) : board.cpu.bytes[at + index] << 1 | 1;
    this.whole = this.carrier?.begins(this.puts, half / board.hertz, this.held) ?? false;
    return this.whole ? BYTE * half : half / 2;
  }

  // A byte that went whole is there: what's on the line by now is its last bit.
  private land(cycle: number) {
    this.whole = false;
    this.got = this.carrier?.arrives() ?? 0x1ff;
    this.pull(this.sda, !(this.puts & 1));
    const wait = this.finish((this.got & 1) === 1);
    if (this.busy) this.plan(cycle + wait);
    this.board.cpu.halt();
  }

  // The last bit has been, which is the answer to a byte it sent.
  private finish(high: boolean): number {
    const {address, at, half} = this;
    if (this.index < 0 || !(address & 1)) {
      if (high) {
        this.result = this.index < 0 ? WireResult.NoAnswer : WireResult.Refused;
        return this.stop();
      }
      if (this.index >= 0) this.count++;
    } else {
      this.board.cpu.bytes[at + this.index] = this.got >> 1 & 255;
      this.count++;
    }
    this.index++;
    if (this.index < this.length) return this.nextByte();
    if (this.stops) return this.stop();
    this.over();
    return half;
  }

  private stop(): number {
    this.phase = Phase.Stop;
    this.step = 0;
    return this.half / 2;
  }

  // The program has what it asked for.
  private over() {
    this.phase = Phase.Rest;
    this.done();
  }

  private fail(result: WireResult) {
    this.result = result;
    this.rest();
    this.pull(this.sda, false);
    this.pull(this.scl, false);
    this.done();
  }

  private rest() {
    this.phase = Phase.Rest;
    this.holds = this.waiting = this.whole = this.holding = false;
    this.role = Role.None;
    this.inbox.length = this.outbox.length = 0;
  }

  // --- As a slave ---

  private readonly hearData = (high: boolean) => {
    if (this.own < 0 || this.holds || !this.isHigh(this.scl)) return;
    // The data line moving while the clock is high: a start or a stop. Either ends what was coming in.
    if (this.role === Role.Receive && this.inbox.length) this.board.cpu.raise(Interrupt.WireReceived + this.number);
    this.role = high ? Role.None : Role.Address;
    this.bit = this.shift = 0;
  };

  private readonly hearClock = (high: boolean) => {
    if (this.holds) {
      if (!high || !this.waiting || !this.busy) return;
      this.waiting = false;
      this.plan(this.board.cpu.cycles + this.half);
    } else if (this.role === Role.None || this.holding) return;
    else if (high) {
      if (this.role !== Role.Send && this.bit < 8) this.shift = (this.shift << 1 | (this.isHigh(this.sda) ? 1 : 0)) & 255;
      // The master's answer to a byte it was sent.
      if (this.role === Role.Send && this.bit === 8) this.answered = !this.isHigh(this.sda);
      this.bit++;
    } else if (this.bit === 8) this.answer();
    else if (this.bit === 9) this.byteOver();
    else if (this.role === Role.Send) this.offer();
  };

  // The clock is low after a byte's last bit: it says whether it has got it.
  private answer() {
    if (this.role === Role.Send) return this.pull(this.sda, false);
    const mine = this.role === Role.Receive ? this.inbox.length < ROOM : this.shift >> 1 === this.own;
    if (mine) this.pull(this.sda, true);
    else this.role = Role.None;
  }

  private byteOver() {
    const {cpu} = this.board;
    this.bit = 0;
    if (this.role === Role.Send) {
      this.outbox.shift();
      if (this.answered) this.offer();
      else this.role = Role.None;
      return;
    }
    this.pull(this.sda, false);
    if (this.role === Role.Receive) this.inbox.push(this.shift);
    else if (!(this.shift & 1)) this.role = Role.Receive;
    else {
      this.role = Role.Send;
      this.holding = true;
      this.pull(this.scl, true);
      cpu.raise(Interrupt.WireRequested + this.number);
    }
  }

  // The next bit of its answer: past its end the line is left alone.
  private offer() {
    this.pull(this.sda, !((this.outbox[0] ?? 255) >> 7 - this.bit & 1));
  }

  // --- Going on ---

  reset() {
    this.end();
    this.result = this.count = 0;
    super.reset();
  }

  /** What it was in the middle of can't be, and is said to have failed. */
  restored() {
    const cut = this.busy, {own} = this;
    this.rest();
    this.own = own;
    this.take();
    if (cut) {
      this.result = WireResult.Failed;
      this.done();
    }
  }
}
