import type {McuPin} from "../pin";
import type {Peripheral} from "../processor";
import type {AvrCpu} from "./cpu";
import type {Flags} from "./flags";

// What else a chip has besides its ports: memory that outlasts its supply, a watchdog, and pins that
// interrupt it.

/** The EEPROM: what a program saves there is still there the next time it starts. */
export class Eeprom implements Peripheral {
  due = Infinity;
  readonly bytes: Uint8Array;
  private armed = -1;
  // A write can be in flight when the circuit is rebuilt. Keep it in the plain snapshot.
  private pending: [address: number, byte: number] | undefined;

  // `at`: EECR; EEDR and the address, two bytes, follow it.
  constructor(private readonly cpu: AvrCpu, private readonly at: number, size: number, private readonly vector: number, private readonly hertz: () => number) {
    this.bytes = new Uint8Array(size).fill(0xff);
    cpu.add(this);
    cpu.onInterrupt(vector, () => undefined);
    cpu.writers[at] = (value, mask) => {
      const next = (cpu.data[at] & ~mask) | (value & mask);
      const address = (cpu.data[at + 2] | cpu.data[at + 3] << 8) & size - 1;
      if (next & 1 && !this.pending) {
        cpu.data[at + 1] = this.bytes[address];
        cpu.wait(4);
      }
      if (next & 2 && !this.pending && cpu.cycles <= this.armed) {
        const [erase, write] = [(next & 0x30) !== 0x20, (next & 0x30) !== 0x10];
        this.pending = [address, (erase ? 0xff : this.bytes[address]) & (write ? cpu.data[at + 1] : 0xff)];
        cpu.plan(this, cpu.cycles + (erase && write ? 3.4e-3 : 1.8e-3) * this.hertz());
        cpu.wait(2);
      }
      // It may only be written right after being told that it will be.
      this.armed = next & 4 ? cpu.cycles + 6 : -1;
      cpu.data[at] = (next & 0x38) | (this.pending ? 2 : 0) | (next & 4);
      this.ask();
    };
  }

  private ask() {
    this.cpu.ask(this.vector, (this.cpu.data[this.at] & 0x0a) === 0x08);
  }

  tick() {
    if (this.pending) {
      const [address, byte] = this.pending;
      this.bytes[address] = byte;
    }
    this.pending = undefined;
    this.cpu.data[this.at] &= ~6;
    this.cpu.plan(this, Infinity);
    this.ask();
  }

  reset() {
    this.pending = undefined;
    this.cpu.plan(this, Infinity);
  }
}

/** The watchdog: starts the chip again, or interrupts it, unless the program says in time that all is well. */
export class Watchdog implements Peripheral {
  due = Infinity;

  constructor(
    private readonly cpu: AvrCpu, private readonly at: number, private readonly vector: number, private readonly hertz: () => number, private readonly restart: () => void,
  ) {
    cpu.add(this);
    cpu.onWatchdogReset = () => this.wind();
    cpu.onInterrupt(vector, () => {
      cpu.data[at] &= 0x7f;
      cpu.ask(vector, false);
    });
    cpu.writers[at] = value => {
      // The first of two writes only opens it for the second.
      if (value & 0x10) cpu.data[at] |= value & 8;
      else {
        cpu.data[at] = value & 0x6f | (value & 0x80 ? 0 : cpu.data[at] & 0x80);
        this.wind();
      }
      cpu.ask(vector, (cpu.data[at] & 0xc0) === 0xc0);
    };
  }

  private wind() {
    const {cpu, at} = this;
    const value = cpu.data[at];
    const seconds = 0.016 * 2 ** Math.min(9, value & 7 | value >> 2 & 8);
    cpu.plan(this, value & 0x48 ? cpu.cycles + seconds * this.hertz() : Infinity);
  }

  tick() {
    const {cpu, at} = this;
    const value = cpu.data[at];
    if (!(value & 0x40)) return this.restart();
    cpu.data[at] = value | 0x80;
    cpu.ask(this.vector, true);
    // With both on, it interrupts once and then starts the chip again.
    if (value & 8) cpu.data[at] &= ~0x40;
    this.wind();
  }

  reset() {
    this.cpu.plan(this, Infinity);
  }
}

export interface EdgePin {
  pin: McuPin;
  // The bit of its flag, and of the one that lets it through.
  flag: number;
  // The register that says which edges, and how far up its two bits are.
  sense: number;
  shift: number;
}

/** The pins that interrupt it as they go up or down, or while they're low. */
export function listenForEdges(cpu: AvrCpu, flags: Flags, pins: EdgePin[]) {
  for (const {pin, flag, sense, shift} of pins) {
    const kind = () => cpu.data[sense] >> shift & 3;
    pin.listen(high => {
      const wanted = kind();
      if (wanted) {
        if (wanted === 1 || (wanted === 3) === high) flags.raise(flag);
      } else if (high) {
        // Only while it's low: nothing is kept of it for later.
        flags.clear(1 << flag);
      } else if (flags.awaited(flag)) {
        flags.raise(flag);
      }
    });
    flags.follow(() => undefined, () => {
      if (kind() === 0 && !pin.high && flags.awaited(flag)) flags.raise(flag);
    });
  }
}

/** Groups of eight pins that share an interrupt: any that the mask lets through asks for it as it changes. */
export function listenForChanges(cpu: AvrCpu, flags: Flags, groups: {pins: (McuPin | undefined)[]; mask: number; flag: number}[]) {
  for (const {pins, mask, flag} of groups) {
    pins.forEach((pin, bit) => pin?.listen(() => {
      if (cpu.data[mask] & 1 << bit) flags.raise(flag);
    }));
  }
}
