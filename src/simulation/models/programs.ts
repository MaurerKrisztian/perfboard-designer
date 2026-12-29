import {BETWEEN, type Drive, type Firmware, FLOATING, HIGH, LOW, type Machine, type MachineNotice, type MachineState, type McuPin, type NetworkAsk, type NetworkEvent, PULLED_DOWN, PULLED_UP, startMachine} from "../../emulator";
import type {Circuit, Processor, Terminal, Watch} from "../engine/circuit";
import type {Driver} from "../engine/devices";
import {type SerialOutput, SerialText} from "./serial-text";
import {type JoinedPin, SpiCarrier, TwoWireCarrier} from "./whole-bytes";

// A program running in a part: between the machine that runs it (src/emulator/) and the pins of its part
// in the circuit. A pin the program sets is an output of the part, or its pull-up; a pin's voltage is
// what the program reads there. What the part's pins are like is the part's model to say (boards.ts).

/** Why a part that has a program isn't running it: it's still being compiled, it has mistakes, or it
 *  couldn't be compiled at all (there's no connection to get the compiler). */
export type NoFirmware = "compiling" | "mistakes" | "failed";

/** What was made of the program in each part that has one, by the part's id. */
export type SimulationPrograms = Record<string, Firmware | NoFirmware>;

/** What a program was doing, for the same one to go on from in a circuit a little different. */
export interface ProgramMemory {
  // Which program it was.
  of: string;
  state: MachineState;
}

/** A pin of a part, for a program to work. */
export interface ProgramPin {
  terminal: Terminal;
  /** Drives it high or low, or lets go of it but for a resistor up or down. None for one that only listens. */
  driver?: Driver;
  /** Tells `hear` when it goes high or low: `isHigh` says which it was last. */
  listen(isHigh: () => boolean, hear: (high: boolean) => void): Watch;
}

export class RunningProgram implements Processor {
  /** Whether it has a supply and isn't held in reset. */
  running = false;
  /** Things about it worth saying, each once. */
  readonly notices = new Set<MachineNotice>();
  /** When it last sent something over its serial port, and when it last was sent something. */
  readonly talked = {tx: -Infinity, rx: -Infinity};
  private readonly machine: Machine;
  private readonly name: string;
  private readonly text = new SerialText();
  private readonly joined = new Map<McuPin, JoinedPin>();

  static start(firmware: Firmware, circuit: Circuit, supply: {rail: Terminal; ground: Terminal}, before?: ProgramMemory): RunningProgram | undefined {
    const program: {current?: RunningProgram} = {};
    const network: NetworkEvent[] = [];
    const machine = startMachine(firmware, {
      network: event => network.push(event),
      serial: bytes => program.current?.send(bytes),
      notice: kind => program.current?.notices.add(kind),
    });
    return machine && (program.current = new RunningProgram(firmware, machine, network, circuit, supply, before));
  }

  private constructor(
    firmware: Firmware, machine: Machine, private readonly network: NetworkEvent[], private readonly circuit: Circuit, private readonly supply: {rail: Terminal; ground: Terminal}, before?: ProgramMemory,
  ) {
    this.machine = machine;
    this.name = nameOf(firmware);
    machine.supply = () => this.voltsOn(supply.rail);
    const pins = (...all: McuPin[]) => () => all.map(pin => this.joined.get(pin));
    machine.carriers = {
      spi: (clock, out, into) => new SpiCarrier(circuit, this, pins(clock, out, into)),
      twoWire: (clock, data) => new TwoWireCarrier(circuit, this, pins(clock, data)),
    };
    if (before?.of === this.name) machine.restore(before.state);
    else if (before) machine.inherit(before.state);
    circuit.processor(this);
  }

  get time(): number {
    return this.machine.time;
  }

  run(time: number) {
    this.machine.run(time);
  }

  set answered(answered: (() => boolean) | undefined) {
    this.machine.answered = answered;
  }

  // How far a terminal is above its part's ground, where the program has got to.
  private voltsOn({node}: Terminal): number {
    const {circuit, machine, supply: {ground}} = this;
    return circuit.voltsAt(node, machine.time) - circuit.voltsAt(ground.node, machine.time);
  }

  /** Has the program work a pin of its part, by the chip's name for it. */
  join(name: string, {terminal, driver, listen}: ProgramPin): McuPin | undefined {
    const pin = this.machine.pins.get(name);
    if (!pin) return undefined;
    pin.volts = () => this.voltsOn(terminal);
    const {circuit} = this;
    const watch = listen(() => pin.high, high => circuit.tells ? circuit.tells(this, () => pin.hear(high)) : pin.hear(high));
    this.joined.set(pin, {watch, driver});
    const show = (now: Drive) => {
      if (now === BETWEEN) driver?.hold(pin.share);
      else driver?.drive(now === HIGH ? true : now === LOW ? false : undefined, now === PULLED_UP ? true : now === PULLED_DOWN ? false : undefined);
    };
    pin.outside = show;
    // One that goes on from before has it set already.
    if (pin.drive !== FLOATING) show(pin.drive);
    return pin;
  }

  /** Whether its chip has a pin of that name that a program can do something with. */
  has(name: string): boolean {
    return this.machine.pins.has(name);
  }

  /** Something of the board's own holds a pin high or low that nothing is wired to. */
  hold(name: string, high: boolean) {
    this.machine.pins.get(name)?.hear(high);
  }

  /** Tells what the program does with a pin that nothing is wired to, now and each time it's something else. */
  show(name: string, hear: (drive: Drive, time: number) => void) {
    const pin = this.machine.pins.get(name);
    if (!pin) return;
    const {shown} = pin;
    pin.shown = drive => {
      shown?.(drive);
      hear(drive, this.machine.time);
    };
    hear(pin.drive, this.circuit.time);
  }

  /** Its supply is there and its reset pin let go of, or no longer: `supplied` says which of them it was. */
  turn(running: boolean, supplied: boolean) {
    if (running === this.running) return;
    this.running = running;
    if (running) this.machine.wake(this.circuit.time);
    else this.machine.reset(!supplied);
  }

  // --- Its serial port ---

  private send(bytes: number[]) {
    this.talked.tx = this.machine.time;
    this.text.add(bytes, this.machine.time);
  }

  /** What it sent since this was last asked. */
  takeSerial(): SerialOutput[] {
    return this.text.take();
  }

  /** Something typed into the serial monitor. */
  type(bytes: Iterable<number>) {
    if (!this.running) return;
    this.talked.rx = this.machine.time;
    this.machine.type(bytes);
  }

  // --- Its network, for a chip that has WiFi ---

  /** What it did there since this was last asked. */
  takeNetwork(): NetworkEvent[] {
    return this.network.splice(0);
  }

  /** Someone there connects to it, sends it something or hangs up. */
  net(ask: NetworkAsk) {
    const {network} = this.machine;
    if (ask.kind === "open") network?.open(ask.id, ask.port);
    else if (ask.kind === "data") network?.send(ask.id, ask.bytes);
    else network?.close(ask.id);
  }

  get sleeping(): boolean {
    return this.machine.sleeping;
  }

  // --- Going on in another circuit ---

  save(): ProgramMemory {
    return {of: this.name, state: this.machine.save()};
  }
}

// A program's own name: another one for any other.
function nameOf({target, image, hertz}: Firmware): string {
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < image.length; i++) {
    const code = image.charCodeAt(i);
    a = Math.imul(a ^ code, 0x01000193);
    b = Math.imul(b, 33) ^ code;
  }
  return `${target} ${hertz} ${image.length} ${a >>> 0} ${b >>> 0}`;
}
