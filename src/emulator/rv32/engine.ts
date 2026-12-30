import type {Carriers} from "../machine";
import type {Peripheral} from "../processor";
import type {Rv32Cpu} from "./cpu";
import type {Gpio} from "./gpio";

/** What everything round the processor goes by. */
export interface Rv32Board {
  readonly cpu: Rv32Cpu;
  // How many cycles a second.
  readonly hertz: number;
  /** A pin by its number: none for a number there's no pin of. */
  gpio(number: number): Gpio | undefined;
  carriers?: Carriers;
}

/** Something of the chip that goes on by itself while the program does something else, or waits for it. */
export abstract class Engine implements Peripheral {
  due = Infinity;
  // Whether it's in the middle of what the program told it to do.
  busy = false;

  constructor(protected readonly board: Rv32Board) {
    board.cpu.add(this);
  }

  abstract tick(cycle: number): void;

  protected plan(due: number) {
    this.board.cpu.plan(this, due);
  }

  /** The program can go on, if it waited for this. */
  protected done() {
    this.busy = false;
    this.plan(Infinity);
    this.board.cpu.wake();
  }

  /** The chip starts again. */
  reset() {
    this.busy = false;
    this.plan(Infinity);
  }

  /** Goes on in another circuit, its fields put back as they were. */
  restored() {
    // Most have nothing to put right.
  }
}
