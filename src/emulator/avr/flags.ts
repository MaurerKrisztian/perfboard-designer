import type {AvrCpu} from "./cpu";

/** A register of flags that ask for interrupts, and the one that says which may: TIFR0 and TIMSK0, EIFR
 *  and EIMSK. A flag goes as its interrupt is taken, or as the program writes a one to it. */
export class Flags {
  private readonly vectors: number[] = [];
  // What to bring up to date before the flags are read, and what to tell when which are set or let
  // through has changed.
  private readonly before: (() => void)[] = [];
  private readonly after: (() => void)[] = [];

  constructor(private readonly cpu: AvrCpu, private readonly at: number, private readonly maskAt: number) {
    cpu.readers[at] = () => {
      for (const update of this.before) update();
      return cpu.data[at];
    };
    cpu.writers[at] = (value, mask) => {
      for (const update of this.before) update();
      this.clear(value & mask);
    };
    cpu.writers[maskAt] = (value, mask) => {
      for (const update of this.before) update();
      cpu.data[maskAt] = (cpu.data[maskAt] & ~mask) | (value & mask);
      this.vectors.forEach((vector, bit) => cpu.ask(vector, (cpu.data[at] & cpu.data[maskAt] & 1 << bit) !== 0));
      for (const tell of this.after) tell();
    };
  }

  /** Says which interrupt a flag asks for. */
  line(bit: number, vector: number) {
    this.vectors[bit] = vector;
    this.cpu.onInterrupt(vector, () => this.clear(1 << bit));
  }

  follow(before: () => void, after: () => void) {
    this.before.push(before);
    this.after.push(after);
  }

  /** Whether something waits for this flag to be set: its interrupt is let through and it isn't yet. */
  awaited(bit: number): boolean {
    const {data} = this.cpu;
    return (data[this.maskAt] & ~data[this.at] & 1 << bit) !== 0;
  }

  raise(bit: number) {
    const {cpu, at} = this;
    cpu.data[at] |= 1 << bit;
    if (cpu.data[this.maskAt] & 1 << bit && this.vectors[bit] !== undefined) cpu.ask(this.vectors[bit], true);
  }

  clear(bits: number) {
    const {cpu} = this;
    cpu.data[this.at] &= ~bits;
    this.vectors.forEach((vector, bit) => {
      if (bits & 1 << bit) cpu.ask(vector, false);
    });
    for (const tell of this.after) tell();
  }
}
