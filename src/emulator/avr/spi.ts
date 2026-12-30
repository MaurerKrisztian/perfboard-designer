import type {ByteCarrier} from "../machine";
import type {Peripheral} from "../processor";
import type {AvrCpu} from "./cpu";
import type {PortPin} from "./port";

export interface SpiSpec {
  // SPCR; SPSR and SPDR follow it.
  at: number;
  vector: number;
  ss: PortPin;
  sck: PortPin;
  mosi: PortPin;
  miso: PortPin;
}

const SPIE = 0x80, SPE = 0x40, DORD = 0x20, MSTR = 0x10, CPOL = 0x08, CPHA = 0x04;

/** The SPI port: a byte goes out on one pin as another comes in on the next, a bit for each beat of the
 *  clock, which it gives itself or, as a slave, listens to. */
export class Spi implements Peripheral {
  due = Infinity;
  /** What takes its bytes whole, when it can. */
  carrier?: ByteCarrier;
  private out = 0;
  private into = 0;
  private received = 0;
  // How many of the 16 edges of a byte's clock have been.
  private edge = 0;
  private read = false;
  // The byte on its way goes whole.
  private whole = false;

  constructor(private readonly cpu: AvrCpu, readonly spec: SpiSpec, hertz: () => number) {
    const {at, vector, sck, ss} = spec;
    const [control, status, data] = [at, at + 1, at + 2];
    cpu.add(this);
    cpu.onInterrupt(vector, () => {
      cpu.data[status] &= 0x7f;
      this.ask();
    });
    cpu.writers[control] = (value, mask) => {
      cpu.data[control] = (cpu.data[control] & ~mask) | (value & mask);
      this.takePins();
      this.ask();
    };
    cpu.writers[status] = (value, mask) => { cpu.data[status] = (cpu.data[status] & ~(1 & mask)) | (value & mask & 1); };
    cpu.readers[status] = () => {
      this.read = true;
      return cpu.data[status];
    };
    cpu.readers[data] = () => {
      this.clear();
      return this.received;
    };
    cpu.writers[data] = value => {
      this.clear();
      if (!(cpu.data[control] & SPE)) return;
      if (this.due !== Infinity) {
        cpu.data[status] |= 0x40;
        return;
      }
      this.out = value;
      if (!(cpu.data[control] & MSTR)) return this.offer();
      this.into = this.edge = 0;
      const {wired, half} = this;
      this.whole = wired && !(cpu.data[control] & (DORD | CPOL | CPHA)) && (this.carrier?.begins(value, half / hertz()) ?? false);
      if (!wired || this.whole) return this.plan(cpu.cycles + 16 * half);
      if (!(cpu.data[control] & CPHA)) this.offer();
      this.plan(cpu.cycles + half);
    };
    sck.pin.listen(high => {
      const mode = cpu.data[control];
      if ((mode & (SPE | MSTR)) !== SPE || ss.pin.high) return;
      this.beat(high !== ((mode & CPOL) !== 0));
    });
    ss.pin.listen(high => {
      if ((cpu.data[control] & (SPE | MSTR)) !== SPE) return;
      this.edge = this.into = 0;
      this.takePins();
      if (!high && !(cpu.data[control] & CPHA)) this.offer();
    });
  }

  // How long half a beat of its clock is, in cycles.
  private get half(): number {
    const {data} = this.cpu;
    return [2, 8, 32, 64][data[this.spec.at] & 3] / (data[this.spec.at + 1] & 1 ? 2 : 1);
  }

  private get wired(): boolean {
    const {sck, mosi, miso} = this.spec;
    return !!(sck.pin.outside || mosi.pin.outside || miso.pin.outside);
  }

  private plan(due: number) {
    this.cpu.plan(this, due);
  }

  private clear() {
    if (!this.read) return;
    this.read = false;
    this.cpu.data[this.spec.at + 1] &= 0x3f;
    this.ask();
  }

  private ask() {
    const {cpu, spec: {at, vector}} = this;
    cpu.ask(vector, (cpu.data[at] & SPIE && cpu.data[at + 1] & 0x80) !== 0);
  }

  private takePins() {
    const {cpu, spec: {at, sck, mosi, miso, ss}} = this;
    const mode = cpu.data[at];
    const master = (mode & (SPE | MSTR)) === (SPE | MSTR), slave = (mode & (SPE | MSTR)) === SPE;
    miso.port.force(miso.bit, master ? false : undefined);
    mosi.port.force(mosi.bit, slave ? false : undefined);
    sck.port.force(sck.bit, slave ? false : undefined);
    mosi.port.take(mosi.bit, master ? this.first(this.out) : undefined);
    sck.port.take(sck.bit, master ? (mode & CPOL) !== 0 : undefined);
    miso.port.take(miso.bit, slave && !ss.pin.high ? this.first(this.out) : undefined);
    this.claim();
  }

  // Says whether its pins are its own.
  private claim() {
    const {cpu, spec: {at, sck, mosi, miso}} = this;
    for (const {pin} of [sck, mosi, miso]) pin.use = cpu.data[at] & SPE ? "line" : undefined;
  }

  restored() {
    this.claim();
  }

  // The next bit to go out.
  private first(byte: number): boolean {
    return (byte & (this.cpu.data[this.spec.at] & DORD ? 1 : 0x80)) !== 0;
  }

  private offer() {
    const {cpu, spec: {at, mosi, miso}} = this;
    const pin = cpu.data[at] & MSTR ? mosi : miso;
    pin.port.take(pin.bit, this.first(this.out));
  }

  tick(cycle: number) {
    const {cpu, spec: {at, sck, mosi, miso}} = this;
    if (this.whole || !this.wired) {
      this.into = (this.whole ? this.carrier?.arrives() : undefined) ?? (miso.pin.high ? 255 : 0);
      if (this.whole) {
        // Its last bit stays on the line.
        mosi.port.take(mosi.bit, (this.out & 1) !== 0);
        cpu.halt();
      }
      this.whole = false;
      return this.done();
    }
    const leading = this.edge % 2 === 0;
    sck.port.take(sck.bit, leading !== ((cpu.data[at] & CPOL) !== 0));
    this.beat(leading);
    if (this.due !== Infinity) this.plan(cycle + this.half);
  }

  // One edge of the clock: on one of each two a bit is read, on the other the next is put out.
  private beat(leading: boolean) {
    const {cpu, spec: {at, mosi, miso}} = this;
    const mode = cpu.data[at];
    this.edge++;
    if (leading !== ((mode & CPHA) !== 0)) {
      const bit = (mode & MSTR ? miso : mosi).pin.high ? 1 : 0;
      this.into = mode & DORD ? this.into >> 1 | bit << 7 : (this.into << 1 | bit) & 255;
      this.out = mode & DORD ? this.out >> 1 : this.out << 1 & 255;
      if (mode & CPHA && this.edge >= 16) this.done();
    } else {
      if (this.edge < 16) this.offer();
      if (!(mode & CPHA) && this.edge >= 16) this.done();
    }
  }

  private done() {
    const {cpu, spec: {at}} = this;
    this.received = this.out = this.into;
    this.edge = 0;
    cpu.data[at + 1] |= 0x80;
    this.plan(Infinity);
    this.ask();
  }

  reset() {
    this.out = this.into = this.received = this.edge = 0;
    this.read = this.whole = false;
    this.takePins();
    this.plan(Infinity);
  }
}
