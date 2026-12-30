import type {McuPin} from "./pin";

// What every microcontroller here is to the circuit it's in, whichever processor is inside: something
// that runs up to a moment, pins, and a serial port someone may be reading.

/** A program as the compiler made it, ready to run: plain data, to send to a worker or keep. */
export interface Firmware {
  // What it's for: "atmega328p", or "rv32" for the 32-bit boards.
  target: string;
  // The program's bytes, as base64.
  image: string;
  // How fast it was told its chip runs, in Hz.
  hertz: number;
  // How much memory its variables take, and where they end, in bytes.
  ram?: number;
}

export interface MachineEvents {
  /** Text or bytes the program sent to the serial monitor. */
  serial?(bytes: number[], baud: number): void;
  /** Something about the program worth saying: it started again by itself, it ran out of memory. */
  notice?(kind: MachineNotice): void;
  /** What it does on its network: a machine that has WiFi. */
  network?(event: NetworkEvent): void;
}
export type MachineNotice = "watchdog" | "stack" | "crash" | "fault" | "internet";

/** Something a program did on its network: it got an address there, or lost it, or listens at other ports; or
 *  it sent something over a connection someone opened to it, or closed that. */
export type NetworkEvent =
  | {kind: "on"; address?: string; name?: string; ports: number[]}
  | {kind: "data"; id: number; bytes: Uint8Array}
  | {kind: "closed"; id: number};

/** What someone on that network does, as something to be sent. */
export type NetworkAsk =
  | {kind: "open"; id: number; port: number}
  | {kind: "data"; id: number; bytes: Uint8Array}
  | {kind: "close"; id: number};

/** What someone on that network does: the connection's number is their own to choose. */
export interface Network {
  open(id: number, port: number): void;
  send(id: number, bytes: Iterable<number>): void;
  close(id: number): void;
}

/** Takes the bytes of one of a machine's buses to what's on its wires, where nobody needs to see their every
 *  edge. The circuit gives it, and says for each byte whether that's so. */
export interface ByteCarrier {
  /** A byte sets off: the bits that are put on the line, the highest first, nine on two wires. `half`: how
   *  long half a beat of the clock is, in s; `up`: whether a pin that's let go of is pulled up by its own
   *  resistor. False if it has to go edge by edge. */
  begins(bits: number, half: number, up?: boolean): boolean;
  /** It's there, and what it's for is told of it: the bits that were on the line back, if anyone said any. */
  arrives(): number | undefined;
}

/** Where a machine gets those, for the pins it has a bus on. */
export interface Carriers {
  /** An SPI port that gives the clock itself, low in between and high for each bit to be read. */
  spi(clock: McuPin, out: McuPin, into: McuPin): ByteCarrier;
  twoWire(clock: McuPin, data: McuPin): ByteCarrier;
}

export interface Machine {
  readonly pins: ReadonlyMap<string, McuPin>;
  /** The time it has run for, in s. */
  readonly time: number;
  /** How many volts it runs on now, for what it measures against them. */
  supply: () => number;
  /** Runs until `time`, or only until it changes a pin the circuit has to answer: `time` says when. */
  run(time: number): void;
  /** Asked right then, in the middle of a run, whether the circuit has answered already: it goes on if so. */
  answered?: () => boolean;
  /** What may take the bytes on its buses whole: without, they go edge by edge. */
  carriers?: Carriers;
  /** Goes on from now: until then its time stood still. */
  wake(time: number): void;
  /** Back to its start, its EEPROM as it was: its reset pin was pulled, or its supply went (`unsupplied`). */
  reset(unsupplied?: boolean): void;
  /** Something typed into the serial monitor. */
  type(bytes: Iterable<number>): void;
  /** The network it's on, for whoever wants something of it there: none for a chip without WiFi. */
  readonly network?: Network;
  /** Whether it's asleep, taking next to nothing from its supply. */
  readonly sleeping: boolean;
  /** Everything it would need to go on from here, as plain data. */
  save(): MachineState;
  /** Goes on from there. */
  restore(state: MachineState): void;
  /** Has another program than the one that state is of, in the same chip: only its EEPROM is as it was. */
  inherit(state: MachineState): void;
}

/** A machine's memory between two circuits, as plain data. */
export type MachineState = Record<string, unknown>;
