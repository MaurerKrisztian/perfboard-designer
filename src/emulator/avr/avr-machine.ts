import {fromBase64, toBase64} from "../bytes";
import type {Carriers, Firmware, Machine, MachineEvents, MachineState} from "../machine";
import {McuPin} from "../pin";
import {plainFields, takeFields} from "../state";
import {Adc, BAND_GAP} from "./adc";
import {AVR_CHIPS, type AvrChip} from "./chips";
import {AvrCpu} from "./cpu";
import {mega32u4Timer4, tiny85Timer1} from "./fast-timers";
import {Flags} from "./flags";
import {Port, type PortPin} from "./port";
import {Spi} from "./spi";
import {Eeprom, listenForChanges, listenForEdges, Watchdog} from "./system";
import {Counter, Timer} from "./timer";
import {Twi} from "./twi";
import {Usart} from "./usart";

// What the core made for the simulator asks of it with a BREAK and a MOV of a register to itself:
// nothing to do for that many microseconds; and, on a chip whose serial port is its USB plug, to send a
// byte, how many have come in, and the next of them.
const IDLE = 0, USB_WRITE = 1, USB_AVAILABLE = 2, USB_READ = 3;

const RESTARTED_BY = {supply: 1, pin: 2, watchdog: 8};

/** An AVR chip, whole: its processor with everything round it, running a program. */
export class AvrMachine implements Machine {
  readonly cpu: AvrCpu;
  readonly pins = new Map<string, McuPin>();
  supply: () => number = () => 5;
  private readonly chip: AvrChip;
  private readonly ports: Record<string, Port> = {};
  private readonly timers: Timer[] = [];
  private readonly counters: Counter[] = [];
  private readonly usarts: Usart[];
  private readonly spi?: Spi;
  private readonly twi?: Twi;
  private readonly adc?: Adc;
  private readonly eeprom: Eeprom;
  private readonly watchdog: Watchdog;
  // Bytes typed into the serial monitor of a chip with a USB plug of its own.
  private typed: number[] = [];
  // How the time follows from the cycles: from when, and how many a second.
  private from = {time: 0, cycles: 0};
  private hertz: number;
  // Where its variables end: its stack going below that writes over them.
  private readonly ramEnd: number;
  private warned = false;
  private paused = false;

  constructor(firmware: Firmware, private readonly events: MachineEvents = {}) {
    const chip = this.chip = AVR_CHIPS[firmware.target];
    this.hertz = firmware.hertz;
    this.ramEnd = chip.memory.ramStart + (firmware.ram ?? 0);
    const cpu = this.cpu = new AvrCpu(chip.memory, fromBase64(firmware.image));
    const hertz = () => this.hertz;
    for (const [letter, at] of Object.entries(chip.ports)) {
      const port = this.ports[letter] = new Port(cpu, letter, at);
      for (const pin of port.pins) this.pins.set(pin.name, pin);
    }
    const flagged = new Map<number, Flags>();
    const flags = (at: number, mask: number) => {
      const known = flagged.get(at) ?? new Flags(cpu, at, mask);
      flagged.set(at, known);
      return known;
    };
    const temp = {byte: 0};
    for (const place of chip.timers) {
      const {vectors, bits} = place;
      const own = flags(place.flags, place.mask);
      own.line(bits.overflow, vectors.overflow);
      bits.compare.forEach((bit, i) => own.line(bit, vectors.compare[i]));
      if (bits.capture !== undefined && vectors.capture !== undefined) own.line(bits.capture, vectors.capture);
      const timer = new Timer(cpu, {
        control: [place.a, place.b], count: place.count, compare: place.compare, capture: place.capture, flags: own, overflow: bits.overflow,
        channels: bits.compare.map((flag, i) => ({flag, output: this.at(place.outputs[i])})), captureFlag: bits.capture,
        clockPin: place.clock ? this.at(place.clock) : undefined, capturePin: place.input ? this.at(place.input) : undefined, own: place.own,
      }, temp);
      this.timers.push(timer);
      this.counters.push(timer.counter);
    }
    if (chip.tiny1) {
      const own = flags(0x58, 0x59), {a, b, overflow} = chip.tiny1.vectors;
      own.line(6, a);
      own.line(5, b);
      own.line(2, overflow);
      this.counters.push(tiny85Timer1(cpu, own, [this.at("PB1"), this.at("PB0")], [this.at("PB4"), this.at("PB3")], hertz));
    }
    if (chip.fast4) {
      const own = flags(0x39, 0x72), {a, b, d, overflow} = chip.fast4.vectors;
      own.line(6, a);
      own.line(5, b);
      own.line(7, d);
      own.line(2, overflow);
      const outputs = [["PC7", "PC6"], ["PB6", "PB5"], ["PD7", "PD6"]].map(pair => pair.map(name => this.at(name)) as [PortPin, PortPin]);
      this.counters.push(mega32u4Timer4(cpu, own, outputs as [[PortPin, PortPin], [PortPin, PortPin], [PortPin, PortPin]], hertz));
    }
    this.usarts = chip.usarts.map(place => new Usart(cpu, {
      ...place, vectors: {receive: place.receive, empty: place.empty, transmit: place.transmit}, rx: this.at(place.rx), tx: this.at(place.tx),
    }, hertz));
    // The first is the one the USB plug is on, where that isn't the chip's own.
    if (this.usarts[0] && !chip.fast4) this.usarts[0].line = {sent: (byte, baud) => this.events.serial?.([byte], baud)};
    if (chip.spi) {
      const [ss, sck, mosi, miso] = chip.spi.pins.map(name => this.at(name));
      this.spi = new Spi(cpu, {at: chip.spi.at, vector: chip.spi.vector, ss, sck, mosi, miso}, hertz);
    }
    if (chip.twi) this.twi = new Twi(cpu, {...chip.twi, sda: this.at(chip.twi.sda), scl: this.at(chip.twi.scl)}, hertz);
    if (chip.adc) {
      const {inputs, references, aref, ...place} = chip.adc;
      for (const name of [...Object.values(inputs), aref]) if (typeof name === "string" && !this.pins.has(name)) this.pins.set(name, new McuPin(name, () => cpu.halt()));
      const mega = chip.memory.ramStart > 0x60;
      this.adc = new Adc(cpu, {
        ...place,
        input: (select, b) => {
          // Its switch's sixth setting is in another register of the larger chips.
          const at = mega ? select & (chip.usarts.length === 1 && !chip.fast4 ? 15 : 31) | (chip.fast4 || chip.usarts.length > 1 ? (b & (chip.fast4 ? 0x20 : 8) ? 32 : 0) : 0) : select & (chip.ports.A ? 63 : 15);
          const input = inputs[at];
          return typeof input === "string" ? this.pins.get(input) : input === -1 ? "band gap" : input === -3 ? "temperature" : "ground";
        },
        reference: select => references[select >> 6 | (references.length > 4 ? select >> 2 & 4 : 0)],
      }, () => this.supply(), () => aref ? this.pins.get(aref)?.volts?.() : undefined);
    }
    this.eeprom = new Eeprom(cpu, chip.eepromAt, chip.eeprom, chip.eepromVector, hertz);
    this.watchdog = new Watchdog(cpu, chip.watchdog.at, chip.watchdog.vector, hertz, () => {
      this.events.notice?.("watchdog");
      this.start(RESTARTED_BY.watchdog);
    });
    const {edges, changes} = chip;
    const outside = flags(edges.flags, edges.mask);
    for (const {bit, vector} of edges.pins) outside.line(bit, vector);
    listenForEdges(cpu, outside, edges.pins.map(({pin, bit, sense, shift}) => ({pin: this.pin(pin), flag: bit, sense, shift})));
    const changed = flags(changes.flags, changes.mask);
    for (const {bit, vector} of changes.groups) changed.line(bit, vector);
    listenForChanges(cpu, changed, changes.groups.map(({pins, mask, bit}) => ({pins: pins.map(name => this.pins.get(name)), mask, flag: bit})));
    this.clockAndSleep();
    this.start(RESTARTED_BY.supply);
  }

  private pin(name: string): McuPin {
    return this.pins.get(name) as McuPin;
  }

  private at(name: string): PortPin {
    const bit = Number(name[2]);
    return {port: this.ports[name[1]], bit, pin: this.pin(name)};
  }

  // The clock's divider, sleep, the comparator and what the core made for the simulator asks for.
  private clockAndSleep() {
    const {cpu, chip} = this;
    const base = this.hertz;
    cpu.writers[chip.clock] = value => {
      if (value & 0x80) return;
      cpu.data[chip.clock] = value & 15;
      this.from = {time: this.timeAt(cpu.cycles), cycles: cpu.cycles};
      this.hertz = base / 2 ** (value & 15);
      // Whoever waits on it does so by the time as it is now.
      cpu.halt();
    };
    const {at, enable, mode, shift, deep} = chip.sleep;
    cpu.canSleep = () => {
      if (!(cpu.data[at] & enable)) return false;
      if (deep.includes(cpu.data[at] >> shift & mode)) this.pause();
      return true;
    };
    const {comparator} = chip;
    cpu.readers[comparator.at] = () => {
      const plus = cpu.data[comparator.at] & 0x40 ? BAND_GAP : this.pins.get(comparator.plus)?.volts?.() ?? 0;
      const minus = this.pins.get(comparator.minus)?.volts?.() ?? 0;
      return (cpu.data[comparator.at] & ~0x20) | (plus > minus ? 0x20 : 0);
    };
    cpu.onBreak = (call, value) => {
      switch (call) {
      case IDLE:
        cpu.cycles = Math.max(cpu.cycles, Math.min(cpu.limit, cpu.cycles + Math.floor(value * this.hertz / 1e6)));
        return undefined;
      case USB_WRITE: return void this.events.serial?.([value & 255], 0);
      case USB_AVAILABLE: return Math.min(63, this.typed.length);
      case USB_READ: return this.typed.shift() ?? 0xffff;
      default: return undefined;
      }
    };
  }

  // Deep asleep, its counters stand still until something from outside wakes it.
  private pause() {
    this.paused = true;
    for (const counter of this.counters) counter.pause();
  }

  private timeAt(cycles: number): number {
    return this.from.time + (cycles - this.from.cycles) / this.hertz;
  }

  // --- What it is to its circuit ---

  get time(): number {
    const {cpu} = this;
    return this.timeAt(cpu.reached);
  }

  get sleeping(): boolean {
    return this.cpu.asleep && this.paused;
  }

  run(time: number) {
    const {cpu} = this;
    const until = () => this.from.cycles + (time - this.from.time) * this.hertz;
    cpu.run(until());
    if (this.paused && !cpu.asleep) {
      this.paused = false;
      for (const counter of this.counters) counter.resume();
    }
    if (this.warned) return;
    if (cpu.strayed || cpu.lowestStack < this.ramEnd - 1) {
      this.warned = true;
      this.events.notice?.(cpu.lowestStack < this.ramEnd - 1 ? "stack" : "crash");
    }
  }

  set answered(answered: (() => boolean) | undefined) {
    this.cpu.answered = answered;
  }

  set carriers(carriers: Carriers | undefined) {
    const {spi, twi} = this;
    if (spi) spi.carrier = carriers?.spi(spi.spec.sck.pin, spi.spec.mosi.pin, spi.spec.miso.pin);
    if (twi) twi.carrier = carriers?.twoWire(twi.spec.scl.pin, twi.spec.sda.pin);
  }

  wake(time: number) {
    this.from = {time, cycles: this.cpu.cycles};
  }

  reset(unsupplied = false) {
    this.start(unsupplied ? RESTARTED_BY.supply : RESTARTED_BY.pin);
  }

  private start(cause: number) {
    const {cpu, chip} = this;
    // Why it was started before stays there until the program clears it.
    const before = cause === RESTARTED_BY.supply ? 0 : cpu.data[chip.cause];
    cpu.reset();
    cpu.data[chip.cause] = before | cause;
    for (const port of Object.values(this.ports)) port.reset();
    for (const timer of this.timers) timer.reset();
    for (const counter of this.counters) counter.reset();
    for (const item of [...this.usarts, this.spi, this.twi, this.adc, this.eeprom, this.watchdog]) item?.reset();
    if (chip.tiny1) cpu.data[0x4d] = 255;
    this.paused = false;
    cpu.lowestStack = cpu.sp;
    cpu.strayed = false;
    this.typed = [];
    cpu.halt();
  }

  type(bytes: Iterable<number>) {
    // Where the monitor isn't on its serial port, its core asks for what's typed itself.
    if (this.usarts[0] && !this.chip.fast4) this.usarts[0].type(bytes);
    else this.typed.push(...bytes);
  }

  // --- Going on in another circuit ---

  // What of it is plain numbers, in an order that stays the same.
  private get keepers(): object[] {
    const {cpu, ports, counters, usarts, spi, twi, adc, watchdog} = this;
    return [
      cpu, ...Object.values(ports), ...counters.flatMap(counter => [counter, ...counter.channels]),
      ...usarts, ...[spi, twi, adc, watchdog].filter(item => item !== undefined),
      ...usarts.flatMap(port => port.peripherals), this.eeprom,
    ];
  }

  save(): MachineState {
    const {cpu, chip: {memory}} = this;
    return {
      parts: this.keepers.map(plainFields), data: toBase64(cpu.data.subarray(0, memory.ramStart + memory.ram)), eeprom: toBase64(this.eeprom.bytes),
      from: this.from, hertz: this.hertz, typed: [...this.typed], paused: this.paused,
    };
  }

  restore(state: MachineState) {
    const {cpu, chip} = this;
    const {parts, data, eeprom, from, hertz, typed, paused} = state as {
      parts: Record<string, unknown>[]; data: string; eeprom: string; from: {time: number; cycles: number}; hertz: number; typed: number[]; paused: boolean;
    };
    cpu.data.set(fromBase64(data));
    this.keepers.forEach((item, i) => takeFields(item, parts[i] ?? {}));
    this.eeprom.bytes.set(fromBase64(eeprom));
    Object.assign(this, {from, hertz, typed: [...typed], paused});
    for (const port of Object.values(this.ports)) port.restored();
    for (const timer of this.timers) timer.restored();
    for (const one of [this.twi, this.spi, ...this.usarts]) one?.restored();
    // Writing again what it writes anyway puts the rest back: the timers made another way, their pins.
    if (chip.tiny1) for (const at of [0x50]) cpu.writers[at]?.(cpu.data[at], 255);
    if (chip.fast4) for (const at of [0xc0, 0xc2]) cpu.writers[at]?.(cpu.data[at], 255);
    cpu.schedule();
  }

  inherit({eeprom}: MachineState) {
    const kept = typeof eeprom === "string" ? fromBase64(eeprom) : undefined;
    if (kept?.length === this.eeprom.bytes.length) this.eeprom.bytes.set(kept);
  }
}
