import type {Watch} from "../engine/circuit";
import type {LogicChip} from "./logic";
import {endsOf} from "./whole-bytes";

// What a program and the chips round it talk over, as such a chip hears and answers it on its own pins,
// a bit at a time: the two-wire bus (I2C), SPI, a line of one wire (1-Wire), and a serial line. What a
// chip does with the bytes is its own to say (displays.ts, data-sensors.ts, memories.ts, radios.ts).
//
// Nothing goes from a program to a chip any other way. So what goes wrong on a real board does here:
// a bus without its resistors, two wires swapped, two parts with one address, a clock that's too quick.
// Where nothing of that can, a byte may come whole (whole-bytes.ts).

// --- Two wires: a clock and a line for data, which any number of chips are on ---

/** What a chip does on a two-wire bus. */
export interface TwoWireDevice {
  /** Whether this address (of 7 bits) is its own. */
  answers(address: number): boolean;
  /** It's called: to be told something, or to be asked (`read`). */
  begins?(read: boolean, address: number): void;
  /** It's told a byte: false if it doesn't take it. */
  takes(byte: number): boolean | void;
  /** The next byte it's asked for. */
  gives(): number;
  /** Whoever called it has done. */
  ends?(): void;
}

/** What went on on the bus, for a chip's status. */
export interface TwoWireBus {
  /** Release SDA and ignore the bus when the module switches to another interface. */
  holds(on: boolean): void;
  /** It has been called by its address. */
  readonly heard: boolean;
  /** The last address nobody answered, if it never was called itself: a program that means it may have
   *  the wrong one. */
  readonly missed: number | undefined;
  /** Its two wires do what the other should. */
  readonly crossed: boolean;
}

type Phase = "idle" | "address" | "told" | "asked";

export function twoWire(chip: LogicChip, {sda, scl}: {sda: number; scl: number}, devices: readonly TwoWireDevice[]): TwoWireBus {
  // `count`: how often the clock has gone high since the byte began. `low`: it holds the data line down.
  // `odd`: how often it was let go of before anything was said, as a clock on the data line looks.
  const memory = chip.remember({bus: {phase: "idle" as Phase, count: 0, byte: 0, to: -1, low: false, answered: false, heard: false, missed: -1, odd: 0}});
  const out = chip.output(sda, {opens: true, ohms: 40, amps: 0.02, delay: 0.1e-6});
  // Whether what's on the bus now came whole.
  let whole = false, holding = true;
  const pull = (down: boolean) => {
    memory.bus.low = down;
    if (whole) out.put(!down);
    else out.drive(!down);
  };
  const send = (byte: number) => {
    memory.bus.byte = byte & 255;
    pull(!(byte & 0x80));
  };
  // A byte has come: whether it answers that.
  const told = (): boolean => {
    const {bus} = memory;
    if (bus.phase === "told") return devices[bus.to].takes(bus.byte) !== false;
    bus.to = devices.findIndex(item => item.answers(bus.byte >> 1));
    return bus.to >= 0;
  };
  // Its answer has been too: on to the next.
  const goesOn = () => {
    const {bus} = memory;
    pull(false);
    bus.count = 0;
    if (bus.phase === "told") return;
    const read = (bus.byte & 1) === 1, device = devices[bus.to];
    bus.heard = true;
    bus.phase = read ? "asked" : "told";
    device.begins?.(read, bus.byte >> 1);
    if (read) send(device.gives());
  };
  // Nobody answered to that address.
  const missed = () => { memory.bus.missed = memory.bus.byte >> 1; };
  const rises = () => {
    const {bus} = memory;
    if (bus.phase === "idle") return;
    if (bus.count < 8) {
      if (bus.phase !== "asked") bus.byte = (bus.byte << 1 | (data.high ? 1 : 0)) & 255;
    } else if (bus.phase === "asked") {
      bus.answered = !data.high;
    } else if (bus.phase === "address" && bus.to < 0) {
      if (data.high) missed();
      bus.phase = "idle";
    }
    bus.count++;
  };
  // The data line only changes while the clock is low.
  const falls = () => {
    const {bus} = memory;
    if (bus.phase === "idle" || !bus.count) return;
    if (bus.phase === "asked") {
      if (bus.count < 8) pull(!(bus.byte >> 7 - bus.count & 1));
      else if (bus.count === 8) pull(false);
      else if (bus.answered) {
        bus.count = 0;
        send(devices[bus.to].gives());
      } else bus.phase = "idle";
    } else if (bus.count === 8) pull(told());
    else if (bus.count === 9) goesOn();
  };
  // While the clock is high, the data line going low is a start, and going high a stop.
  const data = chip.input(sda, high => {
    if (!holding || !clock.high) return;
    const {bus} = memory;
    const {to} = bus;
    if (bus.low) pull(false);
    if (high && bus.phase === "address" && !bus.count) bus.odd++;
    bus.count = bus.byte = 0;
    bus.phase = high ? "idle" : "address";
    if (!high) return;
    bus.to = -1;
    devices[to]?.ends?.();
  });
  const clock = chip.input(scl, high => high ? rises() : falls());
  if (chip.powered && memory.bus.low) pull(true);
  endsOf(chip.b.circuit).twoWire.push({
    clock: clock.watch, data: data.watch, out: out.driver,
    get on() { return chip.hears && memory.bus.phase !== "idle"; },
    get had() { return memory.bus.count; },
    get sends() { return memory.bus.phase === "asked" ? memory.bus.byte : undefined; },
    expects: byte => memory.bus.phase === "told" || devices.some(item => item.answers(byte >> 1)),
    takes(byte) {
      memory.bus.byte = byte;
      return told();
    },
    goesOn(answered) {
      const {bus} = memory;
      whole = true;
      if (bus.phase === "asked" && answered) send(devices[bus.to].gives());
      else if (bus.phase !== "asked" && bus.to >= 0) goesOn();
      else {
        if (bus.phase === "address" && !answered) missed();
        bus.phase = "idle";
        pull(false);
      }
      whole = false;
      chip.follow();
    },
  });
  return {
    holds(on) {
      holding = on;
      if (on) return;
      Object.assign(memory.bus, {phase: "idle", count: 0, to: -1, heard: false, missed: -1, odd: 0});
      pull(false);
    },
    get heard() { return memory.bus.heard; },
    get missed() { return memory.bus.heard || memory.bus.missed < 0 ? undefined : memory.bus.missed; },
    get crossed() { return !memory.bus.heard && memory.bus.odd > 5; },
  };
}

// --- SPI: a clock, a line in, one out, and one that says which chip is meant ---

/** What a chip does on SPI, a byte at a time. */
export interface SpiDevice {
  /** It's selected: gives the byte it sends while it's told its first. */
  begins?(): number | void;
  /** It has been told a byte: gives the one it sends while it's told the next. */
  takes(byte: number): number | void;
  /** It's let go of. */
  ends?(): void;
}

/** Bits are read as the clock goes high and put out as it goes low, as the ways most chips take (modes 0
 *  and 3) both have it. */
export function spi(chip: LogicChip, pins: {clock: number; into: number; select: number; out?: number}, device: SpiDevice) {
  const memory = chip.remember({spi: {on: false, count: 0, byte: 0, sends: 0}});
  let holding = true;
  // Whoever reads what it sends does so half a beat later: that it takes it some 20 ns doesn't show.
  const out = pins.out === undefined ? undefined : chip.output(pins.out, {ohms: 60, amps: 0.02});
  const into = chip.input(pins.into);
  const show = () => out?.put((memory.spi.sends >> 7 - memory.spi.count & 1) === 1);
  const clock = chip.input(pins.clock, high => {
    const {spi} = memory;
    if (!spi.on) return;
    if (!high) return show();
    spi.byte = (spi.byte << 1 | (into.high ? 1 : 0)) & 255;
    if (++spi.count < 8) return;
    spi.count = 0;
    spi.sends = device.takes(spi.byte) ?? 0;
  });
  const select = chip.input(pins.select, high => choose(holding && !high));
  const choose = (on: boolean) => {
    const {spi} = memory;
    if (on === spi.on) return;
    spi.on = on;
    if (on) {
      spi.count = spi.byte = 0;
      spi.sends = device.begins?.() ?? 0;
      return show();
    }
    out?.put(undefined);
    device.ends?.();
  };
  endsOf(chip.b.circuit).spi.push({
    clock: clock.watch, data: into.watch, out: out?.driver,
    get on() { return chip.hears && memory.spi.on; },
    get had() { return memory.spi.count; },
    get sends() { return memory.spi.sends; },
    takes(byte) {
      memory.spi.byte = byte;
      memory.spi.sends = device.takes(byte) ?? 0;
      show();
      chip.follow();
    },
  });
  // A select line tied low never goes down: it's selected from the start.
  chip.starts(() => chip.b.circuit.after(SELECTED_AFTER, () => { if (holding && chip.powered && !select.high) choose(true); }));
  return {
    // Releasing MISO also ends a transfer with select still low.
    holds(on: boolean) {
      holding = on;
      if (!on || chip.hears) choose(on && !select.high);
    },
  };
}
const SELECTED_AFTER = 50e-6;

// --- One wire, which the chip and the program both pull down ---

/** What a chip on a 1-Wire line does once it has been picked out from the others there. */
export interface OneWireDevice {
  // Its own number, unlike any other's: eight bytes, the last of which checks the rest.
  readonly rom: readonly number[];
  /** It's told a byte: a command, or what one needs. */
  takes(byte: number): void;
  /** The next bit it's asked for. */
  gives(): 0 | 1;
  /** Everyone on the line starts over. */
  resets?(): void;
}

// What it's in the middle of: being told a command for everyone, matched or searched for by its number,
// picked out, or left out until the next start.
type Turn = "command" | "match" | "search" | "chosen" | "out";

// Down for this long and it's everyone's start; what a bit is shows a while after its fall. In s.
const RESET = 400e-6;
const LOOKS = 28e-6;
const HOLDS = 32e-6;

export function oneWire(chip: LogicChip, pin: number, device: OneWireDevice) {
  const {b: {circuit}} = chip;
  const memory = chip.remember({line: {turn: "out" as Turn, bits: 0, byte: 0, sends: false, step: 0}});
  const out = chip.output(pin, {opens: true, ohms: 40, amps: 0.02, delay: 0.1e-6});
  // When the line went down, whether it's this chip that holds it there, and which bit it is.
  let fell = Infinity, own = false, slot = 0;
  const romBit = (at: number) => (device.rom[at >> 3] >> (at & 7) & 1) as 0 | 1;

  // The bit it answers with, if it's its turn to.
  const answer = (): 0 | 1 | undefined => {
    const {turn, step, bits, sends} = memory.line;
    if (turn === "search" && step < 2) return step ? romBit(bits) ? 0 : 1 : romBit(bits);
    if (!sends) return undefined;
    return turn === "chosen" ? device.gives() : romBit(bits);
  };
  const choose = () => Object.assign(memory.line, {turn: "chosen", bits: 0, byte: 0, sends: false});
  const heard = (bit: number) => {
    const {line} = memory;
    if (line.turn === "search") {
      // Asked for a bit and its opposite, then told which of the two goes on.
      line.step = (line.step + 1) % 3;
      if (line.step) return;
      if (bit !== romBit(line.bits)) line.turn = "out";
      else if (++line.bits === 64) choose();
      return;
    }
    if (line.sends) {
      if (line.turn !== "chosen" && ++line.bits === 64) choose();
      return;
    }
    line.byte |= bit << (line.bits & 7);
    if (++line.bits & 7) return;
    const {byte} = line;
    line.byte = 0;
    if (line.turn === "command") {
      line.bits = 0;
      if (byte === 0xcc) choose();
      else if (byte === 0x33) line.sends = true;
      else line.turn = byte === 0x55 ? "match" : byte === 0xf0 ? "search" : "out";
    } else if (line.turn === "match") {
      if (byte !== device.rom[(line.bits >> 3) - 1]) line.turn = "out";
      else if (line.bits === 64) choose();
    } else if (line.turn === "chosen") device.takes(byte);
  };
  const hold = (seconds: number) => {
    own = true;
    out.drive(false);
    circuit.after(seconds, () => {
      out.drive(true);
      // The line takes a moment to rise.
      circuit.after(5e-6, () => { own = false; });
    });
  };
  const wire = chip.input(pin, high => {
    if (own) return;
    const {time} = circuit;
    if (high) {
      const long = time - fell >= RESET;
      fell = Infinity;
      if (!long) return;
      slot++;
      Object.assign(memory.line, {turn: "command", bits: 0, byte: 0, sends: false, step: 0});
      device.resets?.();
      // It says it's there.
      circuit.after(30e-6, () => hold(120e-6));
      return;
    }
    fell = time;
    const mine = ++slot;
    if (memory.line.turn === "out") return;
    const bit = answer();
    if (bit === 0) hold(HOLDS);
    circuit.after(LOOKS, () => {
      if (mine === slot) heard(bit ?? (wire.high ? 1 : 0));
    });
  });
  return {
    /** From here on it's asked, not told. */
    sends() { memory.line.sends = true; },
  };
}

/** The check on the end of what a 1-Wire chip sends. */
export function crc8(bytes: readonly number[]): number {
  let crc = 0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = crc & 1 ? crc >> 1 ^ 0x8c : crc >> 1;
  }
  return crc;
}

// --- A serial line: a wire each way, each byte between a low bit and a high one ---

export interface SerialLine {
  /** Sends bytes, after those still on their way. */
  send(bytes: Iterable<number>): void;
  /** How many of them are still to go. */
  readonly waiting: number;
  /** Takes its two lines, as it does from the start, or lets go of them, where those pins may be for something
   *  else: it neither hears nor says anything then. */
  holds(on: boolean): void;
}

/** `baud`: how many bits a second it goes by now, or 0 as long as it doesn't know: then the first byte it
 *  hears tells it, if that starts with a 1 as an "A" does, and `found` is told. */
export function serialLine(
  chip: LogicChip, {rx, tx}: {rx?: number; tx?: number}, baud: () => number, hears: (byte: number) => void, found?: (baud: number) => void,
): SerialLine {
  const {b: {circuit}} = chip;
  let holding = true, busy = false, generation = 0;
  let heard: Watch | undefined;
  if (rx !== undefined) {
    let started = 0, bit = 0, byte = 0;
    // Each bit is what the line was in its middle.
    const fill = (until: number, high: boolean) => {
      for (const rate = baud(); bit < 8 && started + (1.5 + bit) / rate <= until; bit++) if (high) byte |= 1 << bit;
    };
    const ends = () => {
      const current = generation;
      circuit.at(started + 9.5 / baud(), now => {
        if (current !== generation) return;
        fill(now, line.high);
        busy = false;
        // Without its last bit high it wasn't one at all.
        if (line.high && chip.powered) hears(byte);
      });
    };
    const line = chip.input(rx, high => {
      if (!holding) return;
      const {time} = circuit;
      if (busy) {
        if (baud()) return fill(time, !high);
        // Its first bit is only as long as one.
        const long = time - started;
        found?.(BAUDS.reduce((best, one) => Math.abs(one * long - 1) < Math.abs(best * long - 1) ? one : best));
        fill(time, false);
        return ends();
      }
      if (high) return;
      busy = true;
      started = time;
      bit = byte = 0;
      if (baud()) ends();
    });
    heard = line.watch;
  }
  const out = tx === undefined ? undefined : chip.output(tx, {ohms: 100, amps: 0.02});
  if (heard) endsOf(circuit).serial.push({clock: heard, data: heard, out: out?.driver, get on() { return holding; }, had: 0});
  const queue: number[] = [];
  let sending = false;
  const next = () => {
    const byte = queue.shift();
    sending = byte !== undefined;
    if (byte === undefined || !out) return;
    // A low bit, the byte's own from the smallest up, and a high one. What's alike goes in one.
    const frame = byte << 1 | 0x200, current = generation;
    const send = (from: number) => {
      if (current !== generation) return;
      if (from > 9) return next();
      const high = (frame >> from & 1) === 1;
      let to = from + 1;
      while (to < 10 && (frame >> to & 1) === (high ? 1 : 0)) to++;
      out.drive(high);
      circuit.after((to - from) / (baud() || BAUDS[3]), () => send(to));
    };
    send(0);
  };
  // A cable or interface change cancels the bits already scheduled in both directions.
  const reset = () => {
    generation++;
    busy = sending = false;
    queue.length = 0;
    out?.drive(holding ? true : undefined);
  };
  out?.drive(true);
  chip.starts(reset);
  return {
    holds(on) {
      holding = on;
      reset();
    },
    send(bytes) {
      if (!holding) return;
      queue.push(...bytes);
      if (!sending) next();
    },
    get waiting() { return queue.length + (sending ? 1 : 0); },
  };
}
const BAUDS = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];

/** A text as the bytes it's sent as. */
export const bytesOf = (text: string): number[] => Array.from(new TextEncoder().encode(text));
