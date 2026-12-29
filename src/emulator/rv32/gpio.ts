import {type Drive, FLOATING, HIGH, LOW, McuPin, PULLED_DOWN, PULLED_UP} from "../pin";
import type {Rv32Cpu} from "./cpu";

/** What a program makes a pin with pinMode(), by its number. */
export const enum PinMode { Input = 0, Output, PullUp, PullDown, OpenDrain, OpenDrainPullUp }

/** Which of a pin's changes ask for an interrupt. */
export const enum Watch { Nothing = 0, Rising = 1, Falling = 2, Change = 3 }

/** Something of the chip a pin can be given to, in the program's place. */
export interface PinOwner {
  /** The program has taken it back. */
  lost?(pin: Gpio): void;
  // Whether writing to the pin takes it back, as it does from a PWM; making it an input or an output always does.
  yields?: boolean;
}

/** A pin of a 32-bit board: the program's, or for as long as it says so a bus's, a serial port's or a PWM's. */
export class Gpio {
  readonly pin: McuPin;
  /** Whoever of the chip listens to it now. */
  readonly ears = new Set<(high: boolean) => void>();
  watch: Watch = Watch.Nothing;
  private mode: PinMode = PinMode.Input;
  private latch = false;
  private owner?: PinOwner;
  // What its owner has it drive.
  private given: Drive = FLOATING;
  private share = 0;

  constructor(cpu: Rv32Cpu, readonly number: number) {
    this.pin = new McuPin(String(number), () => cpu.halt());
    this.pin.listen(high => {
      if (this.watch & (high ? Watch.Rising : Watch.Falling)) cpu.raise(number);
      for (const hear of this.ears) hear(high);
    });
  }

  get high(): boolean {
    return this.pin.high;
  }

  /** Whether anything is joined to it, or anyone looks at it, the program itself too. */
  get heard(): boolean {
    return !!(this.pin.outside || this.pin.shown || this.watch || this.ears.size);
  }

  setMode(mode: PinMode) {
    this.free();
    this.mode = mode;
    this.pin.use = undefined;
    this.show();
  }

  /** What the program last wrote to it, and whether it's made an output. */
  get latched(): boolean {
    return this.latch;
  }

  get isOutput(): boolean {
    return this.mode === PinMode.Output || this.mode === PinMode.OpenDrain || this.mode === PinMode.OpenDrainPullUp;
  }

  /** Makes it an output or an input and leaves its resistors as they are, as the chip's registers do. */
  setOutput(output: boolean) {
    if (output !== this.isOutput) this.setMode(output ? PinMode.Output : this.mode === PinMode.OpenDrainPullUp ? PinMode.PullUp : PinMode.Input);
  }

  write(high: boolean) {
    if (this.owner?.yields) this.free();
    this.latch = high;
    this.show();
  }

  /** Gives it to `owner`, which has it drive something from now on. */
  give(owner: PinOwner, drive: Drive, use?: McuPin["use"], share = 0) {
    if (this.owner !== owner) this.free();
    this.owner = owner;
    this.given = drive;
    this.share = share;
    this.pin.use = use;
    this.show();
  }

  /** Its owner has it drive something else. */
  drive(owner: PinOwner, drive: Drive) {
    if (this.owner !== owner) return;
    this.given = drive;
    this.pin.set(drive);
  }

  /** Its owner is done with it. */
  release(owner: PinOwner) {
    if (this.owner !== owner) return;
    this.owner = undefined;
    this.pin.use = undefined;
    this.show();
  }

  owned(owner: PinOwner): boolean {
    return this.owner === owner;
  }

  private free() {
    const {owner} = this;
    this.owner = undefined;
    owner?.lost?.(this);
  }

  private show() {
    const {mode, latch, owner, given, share, pin} = this;
    const pulled = mode === PinMode.PullUp || mode === PinMode.OpenDrainPullUp ? PULLED_UP : mode === PinMode.PullDown ? PULLED_DOWN : FLOATING;
    if (owner) pin.set(given, share);
    else if (mode === PinMode.Output) pin.set(latch ? HIGH : LOW);
    else if (mode === PinMode.OpenDrain || mode === PinMode.OpenDrainPullUp) pin.set(latch ? pulled : LOW);
    else pin.set(pulled);
  }

  /** The chip starts again, or sleeps. `pulled`: it's asleep and this pin is to wake it, so the resistor
   *  that holds it stays. */
  reset(pulled = false) {
    if (pulled) {
      this.free();
      this.watch = Watch.Nothing;
      this.ears.clear();
      this.pin.use = undefined;
      this.show();
      return;
    }
    this.owner = undefined;
    this.mode = PinMode.Input;
    this.latch = false;
    this.watch = Watch.Nothing;
    this.ears.clear();
    this.pin.use = undefined;
    this.show();
  }

  /** Its fields were put back as they were. */
  restored() {
    this.show();
  }
}
