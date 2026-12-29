import type {Gpio} from "./gpio";

// The registers of an ESP32's pins, 32 pins to each, as places in its memory: libraries write to them for
// speed, where a sketch has digitalWrite(). All the chip's other registers are there to be written, to no
// effect, and are 0: a sketch that switches off the brown-out detector goes on.

/** Where the registers begin that aren't memory. */
export const REGISTERS = 0x3ff00000;

// Each from where the pins' registers start: for the first 32 pins, and 0xc or 4 further on for the others.
const enum At {Out = 0x04, Set = 0x08, Clear = 0x0c, Enable = 0x20, EnableSet = 0x24, EnableClear = 0x28, In = 0x3c}
const WHERE = new Map<number, [which: At, from: number]>([At.Out, At.Set, At.Clear, At.Enable, At.EnableSet, At.EnableClear, At.In].flatMap(
  (at): [number, [At, number]][] => [[at, [at, 0]], [at + (at === At.In ? 4 : 0xc), [at, 32]]],
));

export class PinRegisters {
  /** `start`: where they are in the chip's memory. */
  constructor(private readonly gpios: readonly Gpio[], private readonly start: number) {}

  /** What a register says, by the address of its word. */
  read(address: number): number {
    const [which, from] = WHERE.get(address - this.start) ?? [];
    if (from === undefined || which === At.Set || which === At.Clear || which === At.EnableSet || which === At.EnableClear) return 0;
    let bits = 0;
    for (let i = 0; i < 32; i++) {
      const gpio = this.gpios[from + i];
      if (which === At.In ? gpio?.high : which === At.Out ? gpio?.latched : gpio?.isOutput) bits |= 1 << i;
    }
    return bits;
  }

  /** Whether that register is what the pins are at, which takes a look at them. */
  isInput(address: number): boolean {
    return WHERE.get(address - this.start)?.[0] === At.In;
  }

  write(address: number, bits: number) {
    const [which, from] = WHERE.get(address - this.start) ?? [];
    if (from === undefined || which === At.In) return;
    const all = which === At.Out || which === At.Enable;
    for (let i = 0; i < 32; i++) {
      const gpio = this.gpios[from + i], on = !!(bits >> i & 1);
      if (!gpio || !on && !all) continue;
      if (which === At.Out) {
        if (gpio.latched !== on) gpio.write(on);
      } else if (which === At.Set || which === At.Clear) gpio.write(which === At.Set);
      else gpio.setOutput(all ? on : which === At.EnableSet);
    }
  }
}
