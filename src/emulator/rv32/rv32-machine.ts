import {fromBase64, toBase64} from "../bytes";
import type {Carriers, Firmware, Machine, MachineEvents, MachineState} from "../machine";
import {BETWEEN, FLOATING, HIGH, LOW, type McuPin} from "../pin";
import {plainFields, takeFields} from "../state";
import {Call, Cause, Job} from "./calls";
import {RV32_CHIPS, type Rv32Chip} from "./chips";
import {type Fault, FLASH, RAM, Rv32Cpu} from "./cpu";
import {Dac} from "./dac";
import type {Engine, Rv32Board} from "./engine";
import {Gpio, type PinMode, type Watch} from "./gpio";
import {Net} from "./net";
import {Pulse} from "./pulse";
import {Pwm} from "./pwm";
import {PinRegisters} from "./registers";
import {Spi} from "./spi";
import {Alarm, Timers} from "./timers";
import {TwoWire} from "./two-wire";
import {Uart} from "./uart";
import {Wave} from "./wave";

const PINS = 64, SERIAL_PORTS = 8;
// What it keeps without a supply, in bytes, and how its memory is kept from one circuit to the next.
const STORE = 0x10000, PAGE = 0x1000;
// How long a look at the clock takes, a look at a pin, and one round of loop() besides what's in it, in s: a
// program that does nothing but look would otherwise keep whoever runs it as busy as the board.
const CLOCK = 0.5e-6, LOOK = 0.15e-6, ROUND = 4e-6;
// How long one that crashed takes to start again, and one a pin wakes from a deep sleep, in s.
const REBOOT = 0.4, AWAKE = 1e-3;

const CRASHES: Record<Fault["kind"], [esp32: string, esp8266: number]> = {
  read: ["LoadProhibited", 28], write: ["StoreProhibited", 29], jump: ["InstrFetchProhibited", 20], instruction: ["IllegalInstruction", 0], abort: ["abort", 0],
};

/** A 32-bit board's chip: the processor, with everything round it a sketch asks for through its core. */
export class Rv32Machine implements Machine, Rv32Board {
  readonly cpu: Rv32Cpu;
  readonly pins = new Map<string, McuPin>();
  readonly hertz: number;
  carriers?: Carriers;
  supply: () => number = () => 3.3;
  private readonly chip: Rv32Chip;
  private readonly gpios: Gpio[];
  private readonly uarts: Uart[];
  private readonly wires: TwoWire[];
  private readonly spis: Spi[];
  private readonly pwm: Pwm;
  private readonly dac: Dac;
  private readonly wave: Wave;
  private readonly pulse: Pulse;
  private readonly timers: Timers;
  private readonly alarm: Alarm;
  readonly network: Net;
  private readonly store = new Uint8Array(STORE).fill(255);
  // How the time follows from the cycles, and the cycle its program started at, which that counts from.
  private from = {time: 0, cycles: 0};
  private started = 0;
  private cause: Cause = Cause.Supply;
  private asleep = false;
  // Which pins wake it from a deep sleep, and at which level, and which of them did.
  private wakers = {pins: [0, 0], high: false};
  private woken = [0, 0];
  // The time of day it was at time 0, in ms since 1970.
  private born = Date.now();
  // What a pin nothing is joined to seems to be at: it wanders.
  private stray = 0.35;
  private noise = 1;

  constructor(firmware: Firmware, private readonly events: MachineEvents = {}) {
    const chip = this.chip = RV32_CHIPS[firmware.target];
    this.hertz = firmware.hertz;
    const cpu = this.cpu = new Rv32Cpu(fromBase64(firmware.image), chip.ram, chip.speed);
    this.gpios = Array.from({length: PINS}, (_, number) => new Gpio(cpu, number));
    for (const {pin} of this.gpios) this.pins.set(pin.name, pin);
    this.uarts = Array.from({length: SERIAL_PORTS}, (_, i) => new Uart(this, i ? undefined : (bytes, baud) => this.events.serial?.(bytes, baud)));
    this.wires = [0, 1].map(number => new TwoWire(this, number, !!chip.pullsUp));
    this.spis = [0, 1].map(() => new Spi(this));
    this.pwm = new Pwm(this);
    this.dac = new Dac(this);
    this.wave = new Wave(this);
    this.pulse = new Pulse(this);
    this.timers = new Timers(this);
    this.alarm = new Alarm(this, () => this.start(this.asleep ? Cause.Sleep : Cause.Crash));
    this.network = new Net(event => this.events.network?.(event));
    if (chip.pins) {
      const registers = new PinRegisters(this.gpios, chip.pins);
      cpu.registers = {
        read: address => {
          if (registers.isInput(address)) this.idle(LOOK);
          return registers.read(address);
        },
        write: (address, bits) => registers.write(address, bits),
      };
    }
    cpu.onCall = () => this.call();
    cpu.onFault = fault => this.crash(fault);
    cpu.onStack = () => this.events.notice?.("stack");
    this.start(Cause.Supply);
  }

  gpio(number: number): Gpio | undefined {
    return this.gpios[number];
  }

  private get engines(): Engine[] {
    return [...this.uarts, ...this.wires, ...this.spis, this.pwm, this.dac, this.wave, this.pulse, this.timers, this.alarm];
  }

  // --- What the program asks for ---

  private call() {
    const {cpu, cpu: {x, doubles}} = this;
    const which: Call = x[17], p = x[10], q = x[11], r = x[12];
    switch (which) {
    case Call.PinWrite: return this.gpios[p]?.write(q !== 0);
    case Call.PinRead:
      this.idle(LOOK);
      x[10] = this.gpios[p]?.high ? 1 : 0;
      return undefined;
    case Call.Micros: return this.count(this.elapsed);
    case Call.SleepUntil: return this.sleepUntil(whole(p, q));
    case Call.Round: return this.idle(ROUND);
    case Call.Wait: return this.wait(p);
    case Call.Date: return this.count(this.born + this.timeAt(cpu.cycles) * 1000);

    case Call.Interrupts:
      x[10] = cpu.interruptible ? 1 : 0;
      cpu.interruptible = p !== 0;
      cpu.limit = 0;
      return undefined;
    case Call.Handler:
      cpu.handler = p;
      return undefined;
    case Call.Raise: return cpu.raise(p & 127);
    case Call.Heap:
      if (q) cpu.floorAfter = p;
      else cpu.floor = p;
      return undefined;
    case Call.Restart: return this.start(p === Cause.Watchdog ? Cause.Watchdog : Cause.Program);
    case Call.Cause:
      // Or which pins woke it.
      if (p) [x[10], x[11]] = this.woken;
      else x[10] = this.cause;
      return undefined;
    case Call.Stop: return cpu.fault("abort", 0);
    case Call.DeepSleep: return this.sleepDeep(whole(p, q), [r, x[13]], x[14] !== 0);
    case Call.Unique:
      x[10] = Math.floor(this.random() * 0x100000000);
      return undefined;

    case Call.PinMode: return this.gpios[p]?.setMode(q as PinMode);
    case Call.PinWatch: {
      const gpio = this.gpios[p];
      if (gpio) gpio.watch = q as Watch;
      if (!q) cpu.forget(p & 63);
      return undefined;
    }
    case Call.Pwm: {
      const gpio = this.gpios[p];
      if (gpio) this.pwm.set(gpio, doubles[10], q / Math.max(1, r), doubles[11] || Infinity);
      return undefined;
    }
    case Call.PwmStop: {
      const gpio = this.gpios[p];
      return gpio?.owned(this.pwm) ? this.pwm.stop(gpio) : undefined;
    }
    case Call.Pulse: {
      const gpio = this.gpios[p];
      return gpio && this.pulse.measure(gpio, q !== 0, (r >>> 0) * this.hertz / 1e6);
    }
    case Call.PulseLength: return this.count(this.pulse.length / this.hertz * 1e6);
    case Call.Analog: return this.measure(p);
    case Call.Dac: {
      const gpio = this.gpios[p];
      return gpio && this.dac.hold(gpio, Math.max(0, Math.min(1, q / Math.max(1, r))));
    }
    case Call.Wave: {
      const gpio = this.gpios[p], bytes = this.memory(q, r);
      return gpio && bytes && this.wave.send(gpio, bytes, x[13], x[14], x[15]);
    }
    default: return which >= Call.NetOn ? this.talk(which) : which >= Call.Timer ? this.keep(which) : which >= Call.WireBegin ? this.bus(which) : which >= Call.SerialBegin ? this.serial(which) : undefined;
    }
  }

  private serial(which: Call) {
    const {cpu: {x}} = this, port = this.uarts[x[10]], q = x[11], r = x[12];
    if (!port) return;
    switch (which) {
    case Call.SerialBegin: return port.begin(q >>> 0, r, x[13], x[14]);
    case Call.SerialEnd: return port.end();
    case Call.SerialWrite: {
      const bytes = this.memory(q, r);
      x[10] = bytes ? port.write(bytes) : 0;
      return;
    }
    case Call.SerialRoom: x[10] = port.room; return;
    case Call.SerialAvailable:
      this.idle(LOOK);
      x[10] = port.available;
      return;
    case Call.SerialRead: x[10] = port.read(); return;
    case Call.SerialPeek: x[10] = port.peek(); return;
    default:
    }
  }

  private bus(which: Call) {
    const {cpu: {x}} = this, number = x[10], q = x[11], r = x[12];
    const wire = this.wires[number], spi = this.spis[number];
    if (!wire || !spi) return;
    switch (which) {
    case Call.WireBegin: return wire.begin(q, r, x[13] >>> 0);
    case Call.WireEnd: return wire.end();
    case Call.WireSpeed: return wire.speed(q >>> 0);
    case Call.WireGo: return this.memory(x[13], x[14]) && wire.go(q, r !== 0, x[13], x[14], x[15] !== 0);
    case Call.WireResult:
      x[10] = wire.result;
      x[11] = wire.count;
      return;
    case Call.WireListen: return wire.listen(q);
    case Call.WireTake: {
      const bytes = wire.taken().slice(0, r);
      this.memory(q, bytes.length)?.set(bytes);
      x[10] = bytes.length;
      return;
    }
    case Call.WireGive: return wire.gives(this.memory(q, r) ?? []);
    case Call.SpiBegin: return spi.begin(q, r, x[13]);
    case Call.SpiEnd: return spi.end();
    case Call.SpiMode: return spi.mode(q >>> 0, r, x[13] !== 0);
    case Call.SpiGo: return (!q || this.memory(q, x[13])) && (!r || this.memory(r, x[13])) ? spi.go(q, r, x[13]) : undefined;
    default:
    }
  }

  private keep(which: Call) {
    const {cpu: {x, doubles}, hertz, store} = this, p = x[10], q = x[11], r = x[12];
    switch (which) {
    case Call.Timer: return q ? this.timers.set(p, doubles[10] * hertz / 1e6, doubles[11] * hertz / 1e6) : this.timers.stop(p);
    case Call.StoreRead: return void this.memory(q, r)?.set(store.subarray(p, p + r));
    case Call.StoreWrite: {
      const bytes = this.memory(q, r);
      if (bytes && p >= 0 && p + r <= STORE) store.set(bytes, p);
      return;
    }
    default:
    }
  }

  private talk(which: Call) {
    const {cpu: {x}} = this, p = x[10], q = x[11], r = x[12];
    if (which === Call.NetOut) return this.events.notice?.("internet");
    const about = which === Call.NetOn || which === Call.NetRead || which === Call.NetWrite;
    const bytes = this.memory(q, about ? r : 0);
    if (bytes) x[10] = this.network.call(which, p, which === Call.NetRead ? x[13] : q, bytes);
  }

  // A piece of its memory: a pointer that isn't into it is as wrong here as anywhere.
  private memory(at: number, length: number): Uint8Array | undefined {
    const {cpu, chip: {ram}} = this;
    if (length > 0 && (at < FLASH || at + length > RAM + ram)) {
      cpu.fault("read", at);
      return undefined;
    }
    return cpu.bytes.subarray(at, at + Math.max(0, length));
  }

  // A number of up to 64 bits, in two registers.
  private count(value: number) {
    const {x} = this.cpu, number = Math.floor(value + 1e-6);
    x[10] = number;
    x[11] = number / 0x100000000;
  }

  // --- Time ---

  // How long its program has run, in microseconds.
  private get elapsed(): number {
    this.idle(CLOCK);
    return (this.cpu.cycles - this.started) / this.hertz * 1e6;
  }

  // Lets that long go by, unless something is due before.
  private idle(seconds: number) {
    const {cpu} = this;
    cpu.cycles = Math.max(cpu.cycles, Math.min(cpu.limit, cpu.cycles + seconds * this.hertz));
  }

  private sleepUntil(micros: number) {
    const {cpu} = this, cycle = this.started + micros * this.hertz / 1e6;
    if (cycle <= cpu.cycles) return;
    this.alarm.at(cycle);
    cpu.sleep();
  }

  // Until something it told the chip to do is done, or an interrupt has been: x10 says whether it is.
  private wait(job: number) {
    const {cpu} = this;
    const done = job >= Job.Serial + SERIAL_PORTS ? this.uarts[job - Job.Serial - SERIAL_PORTS]?.flushed : job >= Job.Serial ? this.uarts[job - Job.Serial].room > 0
      : !(job >= Job.Spi ? this.spis[job - Job.Spi] : job >= Job.Wire ? this.wires[job - Job.Wire] : job === Job.Wave ? this.wave : this.pulse)?.busy;
    cpu.x[10] = done === false ? 0 : 1;
    if (done === false) cpu.sleep();
  }

  // --- Its voltages ---

  // Noise that's the same each time it's run.
  private random(): number {
    this.noise = this.noise * 48271 % 0x7fffffff;
    return this.noise / 0x7fffffff;
  }

  // How high a pin is: as a share of what it measures up to, in 65536ths, and in millivolts.
  private measure(number: number) {
    const {cpu, chip, hertz} = this, {x} = cpu, gpio = this.gpios[number];
    const supply = this.supply(), reference = Math.max(0.1, chip.reference ?? supply);
    const volts = gpio ? this.volts(gpio.pin, supply) : 0;
    x[10] = Math.max(0, Math.min(65535, Math.floor(65536 * volts / reference)));
    x[11] = Math.round(1000 * Math.max(0, Math.min(reference, volts)));
    cpu.wait(chip.sample * hertz);
  }

  private volts(pin: McuPin, supply: number): number {
    pin.use = "voltage";
    if (pin.volts) return pin.volts();
    if (pin.drive === LOW) return 0;
    if (pin.drive === HIGH) return supply;
    if (pin.drive === BETWEEN) return supply * pin.share;
    if (pin.drive !== FLOATING) return pin.high ? supply * 0.98 : 0;
    this.stray = Math.max(0.05, Math.min(0.9, this.stray + (this.random() - 0.5) * 0.08));
    return supply * this.stray;
  }

  // --- Starting, stopping and crashing ---

  private start(cause: Cause) {
    const {cpu, chip} = this;
    this.cause = cause;
    this.asleep = false;
    if (cause !== Cause.Sleep) this.woken = [0, 0];
    for (const engine of this.engines) engine.reset();
    this.network.reset();
    for (const gpio of this.gpios) gpio.reset();
    cpu.reset();
    cpu.bytes.fill(0, RAM, RAM + chip.ram);
    cpu.x[2] = RAM + chip.ram;
    this.started = cpu.cycles;
    cpu.halt();
  }

  private sleepDeep(micros: number, pins: number[], high: boolean) {
    const {cpu} = this;
    this.wakers = {pins, high};
    this.woken = [0, 0];
    for (const engine of this.engines) engine.reset();
    this.network.reset();
    for (const {number} of this.gpios) this.gpios[number].reset(!!(pins[number >> 5] >>> (number & 31) & 1));
    this.asleep = true;
    cpu.dead = true;
    cpu.sleep();
    if (micros > 0) this.alarm.startAt(cpu.cycles + micros * this.hertz / 1e6);
    this.hearWakers();
  }

  // One of the pins it sleeps until may be at its level already, or gets there later.
  private hearWakers() {
    const {wakers: {pins, high}, gpios, cpu, hertz, woken} = this;
    for (const gpio of gpios) {
      const [word, bit] = [gpio.number >> 5, 1 << (gpio.number & 31)];
      if (!(pins[word] & bit)) continue;
      const hear = (now: boolean) => {
        if (!this.asleep || now !== high) return;
        // Only the first of them.
        if (!woken[0] && !woken[1]) this.alarm.startAt(cpu.cycles + AWAKE * hertz);
        woken[word] |= bit;
      };
      gpio.ears.add(hear);
      hear(gpio.high);
    }
  }

  private crash({kind, address, pc}: Fault) {
    const {chip: {restarts}, cpu, hertz} = this;
    this.events.notice?.("fault");
    if (!restarts) return;
    const [name, number] = CRASHES[kind], hex = (value: number) => `0x${value.toString(16).padStart(8, "0")}`;
    const text = restarts === "esp32"
      ? kind === "abort" ? `\r\nabort() was called at PC ${hex(pc)}\r\n\r\nRebooting...\r\n`
        : `\r\nGuru Meditation Error: Core  1 panic'ed (${name}). Exception was unhandled.\r\nPC: ${hex(pc)}  EXCVADDR: ${hex(address)}\r\n\r\nRebooting...\r\n`
      : `\r\nException (${number}):\r\nepc1=${hex(pc)} excvaddr=${hex(address)}\r\n`;
    this.events.serial?.([...text].map(letter => letter.charCodeAt(0)), 115200);
    for (const engine of this.engines) engine.reset();
    this.alarm.startAt(cpu.cycles + REBOOT * hertz);
  }

  // --- What it is to its circuit ---

  private timeAt(cycles: number): number {
    return this.from.time + (cycles - this.from.cycles) / this.hertz;
  }

  get time(): number {
    return this.timeAt(this.cpu.reached);
  }

  get sleeping(): boolean {
    return this.asleep;
  }

  run(time: number) {
    this.cpu.run(this.from.cycles + (time - this.from.time) * this.hertz);
  }

  set answered(answered: (() => boolean) | undefined) {
    this.cpu.answered = answered;
  }

  wake(time: number) {
    this.from = {time, cycles: this.cpu.cycles};
  }

  reset(unsupplied = false) {
    this.start(unsupplied ? Cause.Supply : Cause.Pin);
  }

  type(bytes: Iterable<number>) {
    this.uarts[0].type(bytes);
  }

  // --- Going on in another circuit ---

  save(): MachineState {
    const {cpu, chip: {ram}, from, started, cause, asleep, stray, noise, wakers, woken, born} = this;
    const memory: Record<number, string> = {};
    for (let at = RAM; at < RAM + ram; at += PAGE) {
      const page = cpu.bytes.subarray(at, at + PAGE);
      if (page.some(byte => byte !== 0)) memory[at] = toBase64(page);
    }
    return {
      memory, x: [...cpu.x], bits: [...cpu.bits], waiting: [...cpu.waiting], cpu: plainFields(cpu), gpios: this.gpios.map(plainFields), engines: this.engines.map(plainFields),
      beats: this.pwm.kept, net: this.network.kept, store: toBase64(this.store), from, started, cause, asleep, stray, noise, wakers, woken, born,
    };
  }

  restore(state: MachineState) {
    const {cpu, chip: {ram}} = this;
    const {memory, x, bits, waiting, gpios, engines, beats, net, store, from, started, cause, asleep, stray, noise, wakers, woken, born} = state as {
      memory: Record<number, string>; gpios: Record<string, unknown>[]; engines: Record<string, unknown>[]; beats: Record<string, unknown>[]; net: object; store: string; from: Rv32Machine["from"]; wakers: Rv32Machine["wakers"]; woken: number[];
    } & Record<"x" | "bits" | "waiting", number[]> & Record<"started" | "cause" | "stray" | "noise" | "born", number> & {asleep: boolean};
    cpu.bytes.fill(0, RAM, RAM + ram);
    for (const [at, page] of Object.entries(memory)) cpu.bytes.set(fromBase64(page), Number(at));
    takeFields(cpu, state.cpu as Record<string, unknown>);
    cpu.x.set(x);
    cpu.bits.set(bits);
    cpu.waiting.set(waiting);
    this.gpios.forEach((gpio, i) => takeFields(gpio, gpios[i] ?? {}));
    this.engines.forEach((engine, i) => takeFields(engine, engines[i] ?? {}));
    this.store.set(fromBase64(store));
    Object.assign(this, {from, started, cause, asleep, stray, noise, wakers, woken: [...woken], born});
    cpu.schedule();
    for (const gpio of this.gpios) gpio.restored();
    for (const engine of this.engines) engine.restored();
    this.pwm.kept = beats;
    this.network.kept = net;
    if (asleep) this.hearWakers();
  }

  inherit({store}: MachineState) {
    if (typeof store === "string" && fromBase64(store).length === STORE) this.store.set(fromBase64(store));
  }
}

const whole = (low: number, high: number) => (low >>> 0) + (high >>> 0) * 0x100000000;
