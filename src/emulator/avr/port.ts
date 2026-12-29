import {FLOATING, HIGH, LOW, McuPin, PULLED_UP} from "../pin";
import type {AvrCpu} from "./cpu";

/** A port: eight pins with the registers that say what they do (PIN, DDR and PORT, one after another).
 *  A peripheral that has a pin for itself (a timer's output, a serial port's) takes it from the program. */
export class Port {
  readonly pins: McuPin[];
  private direction = 0;
  private latch = 0;
  // The pins a peripheral puts its own level on, and those levels.
  private taken = 0;
  private levels = 0;
  // The pins a peripheral makes an output, or an input, whatever the program says.
  private outputs = 0;
  private inputs = 0;
  // The pins a peripheral only ever pulls down, and those it's pulling.
  private open = 0;
  private pulled = 0;

  constructor(private readonly cpu: AvrCpu, readonly letter: string, private readonly at: number) {
    this.pins = Array.from({length: 8}, (_, bit) => {
      const pin = new McuPin(`P${letter}${bit}`, () => cpu.halt());
      pin.listen(high => { cpu.data[at] = high ? cpu.data[at] | 1 << bit : cpu.data[at] & ~(1 << bit); });
      return pin;
    });
    // Writing to PIN turns those pins round.
    cpu.writers[at] = (value, mask) => this.write(this.latch ^ (value & mask));
    cpu.writers[at + 1] = (value, mask) => {
      const next = (this.direction & ~mask) | (value & mask);
      const changed = next ^ this.direction;
      this.direction = cpu.data[at + 1] = next;
      this.show(changed);
    };
    cpu.writers[at + 2] = (value, mask) => this.write((this.latch & ~mask) | (value & mask));
  }

  private write(next: number) {
    const changed = next ^ this.latch;
    this.latch = this.cpu.data[this.at + 2] = next;
    this.show(changed);
  }

  /** Whether the program made that pin an output. */
  isOutput(bit: number): boolean {
    return (this.direction & 1 << bit) !== 0;
  }

  /** Whether that pin's own resistor pulls it up when it's let go of. */
  isHeldUp(bit: number): boolean {
    return (this.latch & 1 << bit) !== 0;
  }

  reset() {
    this.direction = this.latch = this.taken = this.outputs = this.inputs = this.open = this.pulled = 0;
    this.pins.forEach((pin, bit) => {
      this.cpu.data[this.at] |= pin.high ? 1 << bit : 0;
      pin.use = undefined;
    });
    this.show(255);
  }

  /** Its registers were put back as they were: so are its pins. */
  restored() {
    this.show(255);
  }

  /** Gives a pin to a peripheral, at a level, or back to the program. */
  take(bit: number, level: boolean | undefined) {
    const mask = 1 << bit;
    this.taken = level === undefined ? this.taken & ~mask : this.taken | mask;
    this.levels = level ? this.levels | mask : this.levels & ~mask;
    this.show(mask);
  }

  /** Makes a pin an output (true) or an input (false) for a peripheral, or leaves it to the program. */
  force(bit: number, output: boolean | undefined) {
    const mask = 1 << bit;
    this.outputs = output === true ? this.outputs | mask : this.outputs & ~mask;
    this.inputs = output === false ? this.inputs | mask : this.inputs & ~mask;
    this.show(mask);
  }

  /** Has a pin pulled down (true) or let go of (false) by a peripheral that does no more than that, as a
   *  bus that several share needs; or leaves it to the program. */
  pull(bit: number, down: boolean | undefined) {
    const mask = 1 << bit;
    this.open = down === undefined ? this.open & ~mask : this.open | mask;
    this.pulled = down ? this.pulled | mask : this.pulled & ~mask;
    this.show(mask);
  }

  private show(bits: number) {
    for (let bit = 0; bits >> bit; bit++) {
      const mask = 1 << bit;
      if (!(bits & mask)) continue;
      const released = this.latch & mask ? PULLED_UP : FLOATING;
      let drive = released;
      if (this.open & mask) drive = this.pulled & mask ? LOW : released;
      else if (this.outputs & mask || (this.direction & mask && !(this.inputs & mask))) {
        drive = (this.taken & mask ? this.levels : this.latch) & mask ? HIGH : LOW;
      }
      this.pins[bit].set(drive);
    }
  }
}

/** One of a port's pins, for a peripheral that uses it. */
export interface PortPin {
  port: Port;
  bit: number;
  pin: McuPin;
}
