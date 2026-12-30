// A pin of a microcontroller, between what its program does and the circuit it's in. The program sets what
// the pin drives; the circuit says whether it's high, and how high.

/** What a pin does to what's joined to it. */
export type Drive = 0 | 1 | 2 | 3 | 4 | 5;
export const FLOATING: Drive = 0;
export const PULLED_UP: Drive = 1;
export const LOW: Drive = 2;
export const HIGH: Drive = 3;
export const PULLED_DOWN: Drive = 4;
/** Held somewhere between its ground and its supply, as a DAC does: `share` says where. */
export const BETWEEN: Drive = 5;

export class McuPin {
  drive: Drive = FLOATING;
  /** How far up it's held, of its supply, while it drives BETWEEN. */
  share = 0;
  // Whether it reads as high.
  high = false;
  /** The circuit it's in: told as soon as the pin drives something else. Without one, a pin nothing is
   *  joined to, it reads as what it drives. */
  outside?: (drive: Drive) => void;
  /** The same for someone who only looks: nothing answers, so the program goes straight on. */
  shown?: (drive: Drive) => void;
  /** How many volts are on it now, against the chip's ground, for what measures it. */
  volts?: () => number;
  /** What the chip has it for besides reading it as high or low and driving it: a bus or a serial line has
   *  it, or the program measures its voltage. */
  use?: "line" | "voltage";
  private readonly listeners: ((high: boolean) => void)[] = [];

  // `halt` stops the program where it is, for the circuit to answer before it goes on.
  constructor(readonly name: string, private readonly halt: () => void) {}

  /** The program has it do something else. */
  set(drive: Drive, share = 0) {
    if (drive === this.drive && share === this.share) return;
    this.drive = drive;
    this.share = share;
    if (this.outside) {
      this.outside(drive);
      this.halt();
      return;
    }
    if (drive !== FLOATING) this.hear(drive === HIGH || drive === PULLED_UP || share > 0.5);
    this.shown?.(drive);
  }

  /** The circuit says it's gone high or low. */
  hear(high: boolean) {
    if (high === this.high) return;
    this.high = high;
    for (const listener of this.listeners) listener(high);
  }

  /** Tells `listener` whenever it goes high or low. */
  listen(listener: (high: boolean) => void) {
    this.listeners.push(listener);
  }
}
