import type {ByteCarrier} from "../machine";
import type {Peripheral} from "../processor";
import type {AvrCpu} from "./cpu";
import type {PortPin} from "./port";

export interface TwiSpec {
  // TWBR; TWSR, TWAR, TWDR, TWCR and TWAMR follow it.
  at: number;
  vector: number;
  sda: PortPin;
  scl: PortPin;
}

type Task = "nothing" | "start" | "start again" | "stop" | "send" | "receive";
// How many halves of its clock's period a byte takes, with its answer.
const BYTE = 17.5;

const TWINT = 0x80, TWEA = 0x40, TWSTA = 0x20, TWSTO = 0x10, TWEN = 0x04, TWIE = 0x01;

// What it says it has just done, as the data sheet's tables number it.
const STARTED = 0x08, STARTED_AGAIN = 0x10, LOST = 0x38, NOTHING_SAID = 0xf8;

/** The two-wire port (I2C): bit by bit on its two pins, which it only ever pulls down, as master and as
 *  slave. What answers on the other end, another chip or another microcontroller, does so on the wires. */
export class Twi implements Peripheral {
  due = Infinity;
  /** What takes its bytes whole, when it can. */
  carrier?: ByteCarrier;
  // What it's doing as master, how many steps of that are done, whether that's a byte that goes whole, and
  // whether it has the bus.
  private task: Task = "nothing";
  private step = 0;
  private whole = false;
  private mastering = false;
  // Waiting for the clock to go high, which a slave may hold low.
  private held = false;
  // The byte it sends or gets as master: what it puts on the line for each of its nine bits, and what was there.
  private puts = 0;
  private got = 0;
  // Once it has let go of the bus, it asks for it again.
  private restarts = false;
  private shift = 0;
  private status = NOTHING_SAID;

  // As a slave: what it's in the middle of, and how many bits of a byte have been.
  private slave: "address" | "receive" | "send" | undefined;
  private count = 0;
  private answered = false;
  // Holding the clock low until the program has said what's next.
  private holding = false;

  constructor(private readonly cpu: AvrCpu, readonly spec: TwiSpec, private readonly hertz: () => number) {
    const {at, vector, sda, scl} = spec;
    cpu.add(this);
    // The flag stays until the program clears it, which is what sets off the next thing it does.
    cpu.onInterrupt(vector, () => undefined);
    cpu.readers[at + 1] = () => this.status | (cpu.data[at + 1] & 3);
    cpu.writers[at + 1] = value => { cpu.data[at + 1] = value & 3; };
    cpu.writers[at + 4] = value => this.control(value);
    sda.pin.listen(high => {
      if (!scl.pin.high || this.mastering || !this.on) return;
      // The data line moving while the clock is high: a start or a stop.
      if (!high) {
        this.slave = "address";
        this.count = this.shift = 0;
      } else {
        const addressed = this.slave === "receive";
        this.slave = undefined;
        if (addressed) this.say(0xa0);
      }
    });
    scl.pin.listen(high => {
      if (this.mastering) {
        if (high && this.held) {
          this.held = false;
          this.plan(cpu.cycles + this.half);
        }
      } else if (this.slave && this.on) {
        if (high) this.hearBit();
        else this.answerBit();
      }
    });
  }

  private get on(): boolean {
    return (this.cpu.data[this.spec.at + 4] & TWEN) !== 0;
  }

  // Half of the clock's period, in cycles.
  private get half(): number {
    const {data} = this.cpu, {at} = this.spec;
    return 8 + data[at] * 4 ** (data[at + 1] & 3);
  }

  private plan(due: number) {
    this.cpu.plan(this, due);
  }

  private pull(pin: PortPin, down: boolean) {
    pin.port.pull(pin.bit, down);
  }

  private ask() {
    const {cpu, spec: {at, vector}} = this;
    const control = cpu.data[at + 4];
    cpu.ask(vector, (control & TWINT) !== 0 && (control & TWIE) !== 0);
  }

  // Something is done, for the program to say what's next.
  private say(status: number) {
    this.status = status;
    this.cpu.data[this.spec.at + 4] |= TWINT;
    this.ask();
  }

  private control(value: number) {
    const {cpu, spec: {at, sda, scl}} = this;
    const before = cpu.data[at + 4];
    // Writing a one to the flag clears it.
    const flag = value & TWINT ? 0 : before & TWINT;
    cpu.data[at + 4] = (value & (TWEA | TWSTA | TWSTO | TWEN | TWIE)) | flag;
    this.ask();
    this.claim();
    if (!(value & TWEN)) {
      this.task = "nothing";
      this.mastering = this.held = this.holding = this.whole = false;
      this.slave = undefined;
      sda.port.pull(sda.bit, undefined);
      scl.port.pull(scl.bit, undefined);
      return this.plan(Infinity);
    }
    if (!(before & TWEN)) {
      this.pull(sda, false);
      this.pull(scl, false);
    }
    if (!(value & TWINT) && !(value & TWSTA)) return;
    if (this.task !== "nothing") return;
    if (value & TWSTO) {
      this.restarts = (value & TWSTA) !== 0;
      if (this.mastering) this.play("stop");
      else this.free();
    } else if (value & TWSTA) this.start();
    else if (this.mastering) this.goOn();
    else if (this.holding) this.goOnAsSlave();
  }

  // --- As master ---

  private play(task: Task) {
    this.task = task;
    this.step = 0;
    this.plan(this.cpu.cycles + 1);
  }

  tick(cycle: number) {
    if (this.task === "nothing") return this.plan(Infinity);
    if (this.whole) return this.land();
    const wait = this.goStep();
    // The clock let go of: the rest waits until it's high.
    if (this.held && !this.spec.scl.pin.high) return this.plan(Infinity);
    this.held = false;
    this.plan(wait === undefined ? Infinity : cycle + wait);
  }

  // Does a step of its task: returns how long until the next one, or nothing after the last.
  private goStep(): number | undefined {
    const {half, spec: {sda}} = this;
    const step = this.step++;
    switch (this.task) {
    case "start again":
      if (step === 0) {
        this.pull(sda, false);
        return half / 2;
      }
      if (step === 1) return this.clockUp(half);
      return this.begin(step - 2, true);
    case "start": return this.begin(step, false);
    case "stop":
      if (step === 0) this.pull(sda, true);
      else if (step === 1) return this.clockUp(half);
      else if (step === 2) this.pull(sda, false);
      else return this.free();
      return step ? half : half / 2;
    case "send": case "receive": {
      // A bit: the data line is set while the clock is low, and looked at while it's high.
      const bit = Math.floor(step / 3), part = step % 3;
      if (part === 0) this.pull(sda, !(this.puts >> 8 - bit & 1));
      else if (part === 1) return this.clockUp(half);
      else return this.look(bit);
      return half / 2;
    }
    default: return undefined;
    }
  }

  // Lets the clock go high, for half its period from when it is.
  private clockUp(half: number): number {
    this.held = true;
    this.pull(this.spec.scl, false);
    return half;
  }

  private start() {
    this.slave = undefined;
    this.play(this.mastering ? "start again" : "start");
  }

  private begin(step: number, again: boolean): number | undefined {
    const {half, spec: {sda, scl}} = this;
    if (step === 0) {
      // Someone else has the bus: it tries again a little later.
      if (!sda.pin.high && !again) this.step--;
      else {
        this.mastering = true;
        this.pull(sda, true);
      }
      return half;
    }
    this.pull(scl, true);
    this.task = "nothing";
    this.say(again ? STARTED_AGAIN : STARTED);
    return undefined;
  }

  // It has let go of the bus.
  private free(): undefined {
    this.cpu.data[this.spec.at + 4] &= ~TWSTO;
    this.mastering = false;
    this.status = NOTHING_SAID;
    this.task = "nothing";
    if (this.restarts) this.start();
    return undefined;
  }

  private look(bit: number): number | undefined {
    const {half, puts, task, spec: {sda, scl}} = this;
    const {high} = sda.pin;
    this.got = this.got << 1 | (high ? 1 : 0);
    this.pull(scl, true);
    if (bit < 8) {
      // It let the line go and it's low: someone else is sending.
      if (task === "receive" || high || !(puts >> 8 - bit & 1)) return half / 2;
      this.task = "nothing";
      this.mastering = false;
      this.pull(sda, false);
      this.pull(scl, false);
      this.say(LOST);
      return undefined;
    }
    this.finish(high);
    return undefined;
  }

  // A byte that went whole is there: what's on the line by now is its last bit.
  private land() {
    const {carrier, cpu, puts, spec: {sda}} = this;
    this.whole = false;
    this.plan(Infinity);
    this.got = carrier?.arrives() ?? 0x1ff;
    this.pull(sda, !(puts & 1));
    this.finish((this.got & 1) === 1);
    cpu.halt();
  }

  // The last bit has been, which is the answer to a byte it sent.
  private finish(high: boolean) {
    const {status, cpu, puts, task, spec: {at}} = this;
    this.task = "nothing";
    if (task === "receive") {
      cpu.data[at + 3] = this.got >> 1 & 255;
      this.say(puts & 1 ? 0x58 : 0x50);
    } else {
      const addressing = status === STARTED || status === STARTED_AGAIN;
      this.say(addressing ? (puts & 2 ? 0x40 : 0x18) + (high ? 8 : 0) : high ? 0x30 : 0x28);
    }
  }

  // A byte: its eight bits, and the other end's answer or its own.
  private goOn() {
    const {status, half, hertz, cpu, cpu: {data}, spec: {at, sda}} = this;
    const reads = status === 0x40 || status === 0x50;
    this.got = 0;
    this.puts = reads ? 0x1fe | (data[at + 4] & TWEA ? 0 : 1) : data[at + 3] << 1 | 1;
    this.whole = this.carrier?.begins(this.puts, half / hertz(), sda.port.isHeldUp(sda.bit)) ?? false;
    this.play(reads ? "receive" : "send");
    if (this.whole) this.plan(cpu.cycles + BYTE * half);
  }

  // --- As slave ---

  private hearBit() {
    const {spec: {sda}} = this;
    if (this.count < 8 && this.slave !== "send") this.shift = (this.shift << 1 | (sda.pin.high ? 1 : 0)) & 255;
    // The master's answer to a byte it was sent.
    if (this.count === 8 && this.slave === "send") this.answered = !sda.pin.high;
    this.count++;
  }

  // The clock has gone low: its turn to change the data line.
  private answerBit() {
    const {cpu, spec: {at, sda}} = this;
    const willing = (cpu.data[at + 4] & TWEA) !== 0;
    if (this.slave === "send") {
      if (this.count < 8) this.pull(sda, !(cpu.data[at + 3] >> 7 - this.count & 1));
      else if (this.count === 8) this.pull(sda, false);
      else {
        this.count = 0;
        this.hold();
        this.say(this.answered ? 0xb8 : 0xc0);
        if (!this.answered) this.slave = undefined;
      }
      return;
    }
    if (this.count === 8) {
      const own = cpu.data[at + 2], ignored = cpu.data[at + 5] >> 1;
      const mine = this.slave === "receive" || ((this.shift >> 1 ^ own >> 1) & ~ignored) === 0 && own >> 1 !== 0 || (this.shift === 0 && (own & 1) === 1);
      this.answered = mine && willing;
      if (this.answered) this.pull(sda, true);
      else if (this.slave === "address") this.slave = undefined;
    } else if (this.count === 9) {
      this.pull(sda, false);
      this.count = 0;
      this.hold();
      if (this.slave === "address") {
        this.slave = this.shift & 1 ? "send" : "receive";
        this.say(this.shift & 1 ? 0xa8 : this.shift === 0 ? 0x70 : 0x60);
      } else {
        cpu.data[at + 3] = this.shift;
        this.say(this.answered ? 0x80 : 0x88);
        if (!this.answered) this.slave = undefined;
      }
    }
  }

  private hold() {
    this.holding = true;
    this.pull(this.spec.scl, true);
  }

  private goOnAsSlave() {
    const {cpu, spec: {at, sda, scl}} = this;
    this.holding = false;
    if (this.slave === "send" && this.count === 0) this.pull(sda, !(cpu.data[at + 3] & 0x80));
    this.pull(scl, false);
  }

  // Says whether its pins are its own.
  private claim() {
    const {cpu, spec: {at, sda, scl}} = this;
    sda.pin.use = scl.pin.use = cpu.data[at + 4] & TWEN ? "line" : undefined;
  }

  /** Going on in another circuit: what it was in the middle of can't be, and is said to have failed. */
  restored() {
    this.claim();
    const cut = this.due !== Infinity || this.held;
    this.plan(Infinity);
    this.task = "nothing";
    this.held = this.whole = false;
    if (cut) this.say(this.mastering ? 0x30 : 0);
  }

  reset() {
    this.task = "nothing";
    this.mastering = this.held = this.holding = this.whole = false;
    this.slave = undefined;
    this.status = NOTHING_SAID;
    const {cpu, spec: {at}} = this;
    cpu.data[at + 2] = 0xfe;
    cpu.data[at + 3] = 0xff;
    this.plan(Infinity);
  }
}
