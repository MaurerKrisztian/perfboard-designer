import type {Peripheral} from "../processor";
import type {AvrCpu} from "./cpu";
import type {PortPin} from "./port";

/** What comes out of a serial port and goes into it on the other side: the serial monitor's end of the USB
 *  cable. */
export interface SerialLine {
  /** A byte the program sent, and how fast it sends them, in bits a second. */
  sent(byte: number, baud: number): void;
}

const RXC = 0x80, TXC = 0x40, UDRE = 0x20, FE = 0x10, DOR = 0x08, U2X = 0x02;
const RXCIE = 0x80, TXCIE = 0x40, UDRIE = 0x20, RXEN = 0x10, TXEN = 0x08;

export interface UsartSpec {
  // UCSRnA (B and C follow it, but in a few small chips), UBRRn's low byte (its high one after it) and UDRn.
  a: number;
  b: number;
  c: number;
  rate: number;
  rateHigh: number;
  data: number;
  vectors: {receive: number; empty: number; transmit: number};
  rx: PortPin;
  tx: PortPin;
}

/** A serial port. What it sends goes to whoever listens (the serial monitor) as whole bytes, and onto its
 *  pin bit by bit if anything is joined to that; what it receives comes from either. */
export class Usart {
  line?: SerialLine;
  private readonly sender: Peripheral = {due: Infinity, tick: cycle => this.sendNext(cycle)};
  private readonly receiver: Peripheral = {due: Infinity, tick: cycle => this.sample(cycle)};
  private readonly typed: Peripheral = {due: Infinity, tick: cycle => this.type(cycle)};
  // Each line has its own pending event. Save their deadlines along with the queues.
  readonly peripherals = [this.sender, this.receiver, this.typed] as const;
  // The levels still to send of the byte going out, the last first, and the byte.
  private sending: boolean[] = [];
  private current = 0;
  private waiting: number | undefined;
  // What came in and wasn't read yet: two bytes at most, as in the chip.
  private received: [byte: number, wrong: boolean][] = [];
  // The bits so far of the byte coming in on the pin.
  private bits: boolean[] | undefined;
  // Bytes typed into the serial monitor, on their way.
  private readonly queue: number[] = [];

  constructor(private readonly cpu: AvrCpu, private readonly spec: UsartSpec, private readonly hertz: () => number) {
    const {a, b, data, vectors, rx} = spec;
    for (const item of this.peripherals) cpu.add(item);
    cpu.writers[a] = (value, mask) => {
      // Its flags but one can't be written; that one goes as a one is written to it.
      const settable = 0x03 & mask;
      cpu.data[a] = (cpu.data[a] & ~settable & ~(value & mask & TXC)) | (value & settable);
      this.ask();
    };
    cpu.writers[b] = (value, mask) => {
      cpu.data[b] = (cpu.data[b] & ~mask) | (value & mask);
      const {tx} = spec;
      const on = (cpu.data[b] & TXEN) !== 0;
      // Its pins are the port's own while it's on, resting high.
      if (on) tx.port.take(tx.bit, this.sending.length ? tx.pin.high : true);
      tx.port.force(tx.bit, on ? true : undefined);
      if (!on) tx.port.take(tx.bit, undefined);
      rx.port.force(rx.bit, cpu.data[b] & RXEN ? false : undefined);
      this.claim();
      if (cpu.data[b] & RXEN) this.typeNext();
      else {
        this.received = [];
        this.bits = undefined;
        this.plan(this.receiver, Infinity);
        cpu.data[a] &= ~(RXC | FE | DOR);
      }
      this.ask();
    };
    cpu.readers[data] = () => {
      const byte = this.received.shift()?.[0] ?? 0;
      this.showReceived();
      return byte;
    };
    cpu.writers[data] = value => this.send(value);
    // A byte's flag goes as it's read; that there's room for another, once it's written; that all is
    // sent, as its interrupt is taken.
    cpu.onInterrupt(vectors.receive, () => undefined);
    cpu.onInterrupt(vectors.empty, () => undefined);
    cpu.onInterrupt(vectors.transmit, () => {
      cpu.data[a] &= ~TXC;
      this.ask();
    });
    rx.pin.listen(high => {
      if (high || this.bits || !(cpu.data[b] & RXEN)) return;
      // A start bit: each bit is looked at in its middle.
      this.bits = [];
      this.plan(this.receiver, cpu.cycles + this.bitTime / 2);
    });
  }

  private get bitTime(): number {
    const {data} = this.cpu;
    return (data[this.spec.a] & U2X ? 8 : 16) * ((data[this.spec.rate] | (data[this.spec.rateHigh] & 15) << 8) + 1);
  }

  /** How fast it sends and receives now, in bits a second. */
  get baud(): number {
    return this.hertz() / this.bitTime;
  }

  // Whether a frame ends in a parity bit (and which), and how many stop bits it has.
  private get frame(): {parity: number; stops: number} {
    const c = this.cpu.data[this.spec.c];
    return {parity: c >> 4 & 3, stops: c & 8 ? 2 : 1};
  }

  private ask() {
    const {cpu, spec: {a, b, vectors}} = this;
    const flags = cpu.data[a], wanted = cpu.data[b];
    cpu.ask(vectors.receive, (flags & wanted & RXC & RXCIE) !== 0);
    cpu.ask(vectors.transmit, (flags & wanted & TXC & TXCIE) !== 0);
    cpu.ask(vectors.empty, (flags & wanted & UDRE & UDRIE) !== 0);
  }

  private plan(item: Peripheral, due: number) {
    this.cpu.plan(item, due);
  }

  // --- Sending ---

  private send(byte: number) {
    const {cpu, spec: {a, b}} = this;
    if (!(cpu.data[b] & TXEN)) return;
    if (this.sender.due === Infinity) this.start(byte, cpu.cycles);
    else if (this.waiting === undefined) {
      this.waiting = byte;
      cpu.data[a] &= ~UDRE;
    }
    this.ask();
  }

  private start(byte: number, cycle: number) {
    const {parity, stops} = this.frame;
    const bits = Array.from({length: 8}, (_, i) => (byte >> i & 1) === 1);
    const odd = bits.filter(Boolean).length % 2 === 1;
    this.current = byte;
    this.sending = [false, ...bits, ...(parity >= 2 ? [parity === 2 ? odd : !odd] : []), ...Array.from({length: stops}, () => true)].reverse();
    this.sendNext(cycle);
  }

  // The next bit onto the pin, or as far on as nothing changes; or the byte is out.
  private sendNext(cycle: number) {
    const {cpu, sending, spec: {a, tx}} = this;
    if (!sending.length) {
      this.plan(this.sender, Infinity);
      this.line?.sent(this.current, this.baud);
      const next = this.waiting;
      this.waiting = undefined;
      cpu.data[a] |= UDRE;
      if (next !== undefined) this.start(next, cycle);
      else cpu.data[a] |= TXC;
      return this.ask();
    }
    const level = sending[sending.length - 1];
    if (!tx.pin.outside) sending.length = 0;
    let count = tx.pin.outside ? 0 : 10;
    while (sending.length && sending[sending.length - 1] === level) {
      sending.pop();
      count++;
    }
    tx.port.take(tx.bit, tx.pin.outside ? level : true);
    this.plan(this.sender, cycle + count * this.bitTime);
  }

  // --- Receiving ---

  /** Bytes typed on the other side: they come in one after another, as fast as the port takes them. */
  type(input: number | Iterable<number>) {
    if (typeof input !== "number") {
      this.queue.push(...input);
      return this.typeNext();
    }
    const byte = this.queue.shift();
    this.plan(this.typed, Infinity);
    if (byte !== undefined) this.receive(byte, false);
    this.typeNext();
  }

  private typeNext() {
    const {cpu, queue, typed, spec: {b}} = this;
    if (queue.length && typed.due === Infinity && cpu.data[b] & RXEN) this.plan(typed, cpu.cycles + 10 * this.bitTime);
  }

  private sample(cycle: number) {
    const {spec: {rx}} = this;
    const bits = this.bits;
    if (!bits) return this.plan(this.receiver, Infinity);
    const high = rx.pin.high;
    // Too short for a start bit: it was nothing.
    if (!bits.length && high) {
      this.bits = undefined;
      return this.plan(this.receiver, Infinity);
    }
    bits.push(high);
    const {parity} = this.frame;
    if (bits.length < (parity >= 2 ? 11 : 10)) return this.plan(this.receiver, cycle + this.bitTime);
    this.bits = undefined;
    this.plan(this.receiver, Infinity);
    const byte = bits.slice(1, 9).reduce((sum, bit, i) => sum | (bit ? 1 << i : 0), 0);
    this.receive(byte, !high);
  }

  private receive(byte: number, wrong: boolean) {
    const {cpu, spec: {a}} = this;
    if (this.received.length >= 2) cpu.data[a] |= DOR;
    else this.received.push([byte, wrong]);
    this.showReceived();
  }

  private showReceived() {
    const {cpu, received, spec: {a}} = this;
    cpu.data[a] = (cpu.data[a] & ~(RXC | FE)) | (received.length ? RXC : 0) | (received[0]?.[1] ? FE : 0);
    if (!received.length) cpu.data[a] &= ~DOR;
    this.ask();
  }

  // Says whether its pins are its own.
  private claim() {
    const {cpu, spec: {b, tx, rx}} = this;
    tx.pin.use = cpu.data[b] & TXEN ? "line" : undefined;
    rx.pin.use = cpu.data[b] & RXEN ? "line" : undefined;
  }

  restored() {
    this.claim();
  }

  reset() {
    const {cpu, spec: {a, c}} = this;
    this.sending = [];
    this.received = [];
    this.waiting = this.bits = undefined;
    this.queue.length = 0;
    for (const item of this.peripherals) this.plan(item, Infinity);
    cpu.data[a] = UDRE;
    cpu.data[c] = 0x06;
  }
}
