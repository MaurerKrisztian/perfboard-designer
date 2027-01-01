import {serialLine, spi, twoWire} from "./buses";
import type {LogicChip} from "./logic";
import {busTrouble, type ModuleWork, onTwoWiresFrames} from "./module-work";

// Both readers simulate a MIFARE Classic 1K card and a key fob. The RC522 exposes registers and
// raw radio frames. The PN532 handles the radio protocol and accepts higher-level commands.

// --- What takes one a while ---

/** Keep one pending operation per name across circuit edits. Starting a new one cancels its predecessor. */
function atWork<Work extends object>(chip: LogicChip, name: string, done: (work: Work) => void) {
  const {circuit} = chip.b;
  const memory = chip.remember({[name]: {now: null as Work | null, until: 0}});
  const waits = () => {
    const {now, until} = memory[name];
    if (!now) return;
    circuit.at(Math.max(circuit.time, until), () => {
      if (memory[name].now !== now || !chip.powered) return;
      memory[name].now = null;
      done(now);
    });
  };
  if (chip.powered) waits();
  return {
    starts(now: Work, seconds: number) {
      Object.assign(memory[name], {now, until: circuit.time + seconds});
      waits();
    },
    stops() { memory[name].now = null; },
  };
}

// --- What's held to it ---

const KINDS = [{name: "card", uid: [0x3a, 0x7f, 0x12, 0xc4]}, {name: "key fob", uid: [0xb6, 0x05, 0x9e, 0x2d]}];
// How it says what it is as it's found, and as it's picked.
const ATQA = [0x04, 0x00], SAK = 0x08;
const BLOCKS = 64, BLOCK = 16, SECTOR = 4;
const KEY = 6;
// A sector's last block holds its two keys and who may do what, as it comes from the factory.
const TRAILER = [...Array<number>(KEY).fill(0xff), 0xff, 0x07, 0x80, 0x69, ...Array<number>(KEY).fill(0xff)];
// What it answers in half a byte: done, or not.
const DONE = 0xa, REFUSED = 0x4;
// What's done to a block: it's written, or the number in it is taken as it is or counted down or up. What that
// comes to is only in a block once it's put there.
const WRITES = 0xa0, PUTS = 0xb0;
const COUNTS: Record<number, number> = {0xc0: -1, 0xc1: 1, 0xc2: 0};

const checkOf = (uid: readonly number[]) => uid.reduce((sum, byte) => sum ^ byte, 0);
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((byte, i) => byte === b[i]);
const inLetters = (bytes: readonly number[]) => bytes.map(byte => byte.toString(16).toUpperCase().padStart(2, "0")).join(" ");
const bytesIn = (letters: string) => (letters.match(/../g) ?? []).map(two => parseInt(two, 16));

/** The two bytes that check what goes through the air, the lower first. */
export function airCheck(bytes: readonly number[]): [number, number] {
  let crc = 0x6363;
  for (const byte of bytes) {
    let mixed = (byte ^ crc) & 255;
    mixed = (mixed ^ mixed << 4) & 255;
    crc = (crc >> 8 ^ mixed << 8 ^ mixed << 3 ^ mixed >> 4) & 0xffff;
  }
  return [crc & 255, crc >> 8];
}

/** A number of four bytes, the lowest first. */
const numberIn = (bytes: readonly number[]) => bytes[0] | bytes[1] << 8 | bytes[2] << 16 | bytes[3] << 24;
/** A block that holds a number: that, its opposite and that again, then a place of its own the same way, twice. */
const withNumber = (value: number, place: number): number[] => {
  const bytes = [0, 8, 16, 24].map(by => value >> by & 255);
  return [...bytes, ...bytes.map(byte => byte ^ 255), ...bytes, place, place ^ 255, place, place ^ 255];
};

interface Answer {
  bytes: readonly number[];
  // How many bits of its last byte count, if not all.
  bits?: number;
  // Only a completed write has a block number. The first acknowledgement just requests data.
  wrote?: number;
}

// Where a card is with its reader, as long as that holds its field.
interface Held {
  // How far it's been picked out, and the sector it's been opened for.
  state: "idle" | "ready" | "active" | "halted";
  sector: number;
  // What it's to do with what it's told next, and with which block, and what the last number came to, as a block.
  next: number;
  block: number;
  sum: readonly number[];
}
const LOST: Held = {state: "idle", sector: -1, next: 0, block: 0, sum: []};

/** A card, or a fob, as one reader meets it: nothing is there until someone holds it there. */
class HeldCard {
  // Which one is there, from 1.
  private there = 0;
  // What's been written to each, which stays on it, and how far its reader is with the one that's there.
  private readonly own: {cards: Record<string, number[]>[]};
  private readonly memory: {held: Held};

  /** `moved`: one has been put there, or taken away. */
  constructor(chip: LogicChip, moved: () => void) {
    this.own = chip.keep({cards: KINDS.map(() => ({}))});
    this.memory = chip.remember({held: LOST});
    this.there = chip.b.control({id: "card", kind: "switch", label: "Held to it", value: 0, positions: ["Nothing", "Card", "Key fob"]}, value => {
      this.there = value;
      this.loses();
      moved();
    });
  }

  get name(): string | undefined {
    return KINDS[this.there - 1]?.name;
  }

  get uid(): readonly number[] {
    return KINDS[this.there - 1]?.uid ?? [];
  }

  /** The reader's field is off: it starts over. */
  loses() {
    Object.assign(this.memory.held, LOST);
  }

  /** What it says to what reaches it, `bits` of its last byte if that isn't whole. `coded`: it's in the code
   *  of an opened sector, which whoever isn't at it takes for noise. */
  hears(told: readonly number[], bits = 0, coded = false): Answer | undefined {
    if (!this.there) return undefined;
    const {held} = this.memory, {state} = held;
    if (coded !== (held.sector >= 0)) return this.ignores();
    if (bits === 7 && told.length === 1) {
      const wakes = told[0] === 0x52 || (told[0] === 0x26 && state !== "halted");
      if (!wakes || state === "ready" || state === "active") return this.ignores();
      held.state = "ready";
      return {bytes: ATQA};
    }
    if (bits) return this.ignores();
    const {uid} = this;
    if (state === "ready" && same(told, [0x93, 0x20])) return {bytes: [...uid, checkOf(uid)]};
    const say = told.slice(0, -2);
    if (told.length < 3 || !same(airCheck(say), told.slice(-2))) return this.ignores();
    if (state === "ready" && same(say, [0x93, 0x70, ...uid, checkOf(uid)])) {
      held.state = "active";
      return {bytes: withCheck([SAK])};
    }
    if (state !== "active") return this.ignores();
    const done = {bytes: [DONE], bits: 4};
    if (held.next) {
      const {next, block} = held;
      held.next = 0;
      if (!this.changes(next, block, say)) return this.refuses();
      // That it has counted it doesn't say: only that it hasn't.
      return next === WRITES ? {...done, wrote: block} : undefined;
    }
    const [command, block] = say;
    if (command === 0x50) {
      this.loses();
      held.state = "halted";
      return undefined;
    }
    if (command === 0x30) {
      const bytes = this.read(block);
      return bytes ? {bytes: withCheck(bytes)} : this.refuses();
    }
    if (command === PUTS) return this.changes(PUTS, block) ? {...done, wrote: block} : this.refuses();
    if (command === WRITES ? !this.opened(block) : !(command in COUNTS) || !this.counts(block)) return this.refuses();
    Object.assign(held, {next: command, block});
    return done;
  }

  private ignores(): undefined {
    if (this.memory.held.state !== "halted") this.loses();
    return undefined;
  }

  private refuses(): Answer {
    this.loses();
    return {bytes: [REFUSED], bits: 4};
  }

  /** Finds and picks it in one go, as a reader that does that by itself: whether there's one. */
  picked(): boolean {
    this.loses();
    if (!this.there) return false;
    this.memory.held.state = "active";
    return true;
  }

  /** Opens the sector a block is in with one of its keys: whether that's right. */
  opens(second: boolean, block: number, key: readonly number[], uid: readonly number[]): boolean {
    const {held} = this.memory;
    if (!this.there || held.state !== "active" || block >= BLOCKS || !same(uid, this.uid)) return false;
    const keys = this.holds(block | SECTOR - 1);
    if (same(key, second ? keys.slice(-KEY) : keys.slice(0, KEY))) {
      held.sector = Math.floor(block / SECTOR);
      return true;
    }
    this.loses();
    return false;
  }

  private opened(block: number): boolean {
    const {sector} = this.memory.held;
    return sector >= 0 && Math.floor(block / SECTOR) === sector;
  }

  /** Whether a block of the opened sector holds a number. */
  private counts(block: number): boolean {
    const bytes = this.opened(block) ? this.holds(block) : [];
    return same(bytes, withNumber(numberIn(bytes), bytes[BLOCK - 4]));
  }

  private holds(block: number): number[] {
    const {uid} = this;
    const written = this.own.cards[this.there - 1][block];
    if (written) return written;
    if (!block) return [...uid, checkOf(uid), SAK, ...ATQA, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    return block % SECTOR === SECTOR - 1 ? TRAILER : Array<number>(BLOCK).fill(0);
  }

  /** A block of the opened sector. Nobody gets to read a first key. */
  read(block: number): number[] | undefined {
    if (!this.opened(block)) return undefined;
    const bytes = this.holds(block);
    return block % SECTOR === SECTOR - 1 ? [...Array<number>(KEY).fill(0), ...bytes.slice(KEY)] : [...bytes];
  }

  /** Does something to a block of the opened sector, with what it's told for that: whether it would. The very
   *  first is the maker's. */
  changes(command: number, block: number, data: readonly number[] = []): boolean {
    const {held} = this.memory;
    if (command in COUNTS) {
      if (!this.counts(block) || data.length !== 4) return false;
      const bytes = this.holds(block);
      held.sum = withNumber(numberIn(bytes) + COUNTS[command] * numberIn(data) | 0, bytes[BLOCK - 4]);
      return true;
    }
    // A sector's keys aren't a place for a number.
    const bytes = command === WRITES ? data : command === PUTS && block % SECTOR < SECTOR - 1 ? held.sum : [];
    if (!block || !this.opened(block) || bytes.length !== BLOCK) return false;
    this.own.cards[this.there - 1][block] = [...bytes];
    return true;
  }
}

const withCheck = (bytes: readonly number[]) => [...bytes, ...airCheck(bytes)];

// --- RC522 ---

const RC = {
  command: 0x01, tells: 0x02, tellsToo: 0x03, news: 0x04, newsToo: 0x05, errors: 0x06, state: 0x08, queue: 0x09, queued: 0x0a, control: 0x0c, framing: 0x0d,
  sending: 0x12, hearing: 0x13, antenna: 0x14, checkHigh: 0x21, checkLow: 0x22, timer: 0x2a, slows: 0x2b, countHigh: 0x2c, countLow: 0x2d, tests: 0x36, version: 0x37,
};
const SENT = 0x40, CAME = 0x20, IDLE = 0x10, TIMED_OUT = 0x01, CHECKED = 0x04;
const CODED = 0x08, CHECKS = 0x80, STARTS = 0x80, EMPTIES = 0x80, ANTENNA_ON = 3, ASLEEP = 0x10, PUSHES = 0x80, TESTS = 9;
const QUEUE = 64;
const CLOCK = 13.56e6;
// A bit's time in the air, and how long a card takes to answer, in s.
const BIT = 128 / CLOCK, THINKS = 90e-6;
// What they hold as it starts, those that aren't 0.
const FRESH: Record<number, number> = {
  [RC.command]: 0x20, [RC.tells]: 0x80, [RC.news]: 0x14, 0x07: 0x21, 0x0b: 0x08, [RC.control]: 0x10, 0x0e: 0x80, 0x11: 0x3f, [RC.antenna]: 0x80, 0x16: 0x10, 0x17: 0x84,
  0x18: 0x84, 0x19: 0x4d, 0x1c: 0x62, 0x1f: 0xeb, [RC.checkHigh]: 0xff, [RC.checkLow]: 0xff, 0x24: 0x26, 0x26: 0x48, 0x27: 0x88, 0x28: 0x20, 0x29: 0x20,
  0x33: 0x80, [RC.tests]: 0x40, [RC.version]: 0x92,
};
// What a good one of that version comes to when it tests itself, as its maker gives it.
const TESTED = "00EB66BA57BF2395D0E30D3D27895CDE9D3BA700215B8982513AEB020CA500497C844DB3CCD21B815D4876D5716121A986968338CF9D5B6DDC15BA3E7D953B2F";

// What it's in the middle of: bytes are on their way to a card or back, or it opens a sector with them.
interface Sending {
  does: "sends" | "hears" | "opens";
  bytes: readonly number[];
  // How many bits of the last one count, if not all.
  bits: number;
}

export const rc522: ModuleWork = (chip, pin) => {
  // `to`: the register it's told to write, once it's been told which, by the `first` byte since it was selected.
  const memory = chip.remember({reader: {registers: FRESH, queue: [] as number[], to: -1, first: true, told: false, found: "", did: ""}});
  const register = (at: number) => memory.reader.registers[at] ?? 0;
  const set = (at: number, bits: number, on = true) => { memory.reader.registers[at] = on ? register(at) | bits : register(at) & ~bits; };
  const card = new HeldCard(chip, () => Object.assign(memory.reader, {found: "", did: ""}));

  const irq = chip.output(pin("IRQ"), {ohms: 100, amps: 0.01});
  const tell = () => {
    const wanted = (register(RC.news) & register(RC.tells) & 0x7f) | (register(RC.newsToo) & register(RC.tellsToo) & 0x14);
    const high = (wanted > 0) !== ((register(RC.tells) & 0x80) > 0);
    // It only pulls its line down, which wants a resistor up then, until it's told to push it up too.
    irq.drive(high && !(register(RC.tellsToo) & PUSHES) ? undefined : high);
  };
  const happens = (bits: number) => {
    set(RC.news, bits);
    tell();
  };
  const timer = atWork(chip, "timer", () => happens(TIMED_OUT));
  const count = () => {
    const slows = (register(RC.timer) & 15) << 8 | register(RC.slows), ticks = register(RC.countHigh) << 8 | register(RC.countLow);
    timer.starts({}, (slows * 2 + 1) * (ticks + 1) / CLOCK);
  };
  const work = atWork<Sending>(chip, "sending", ({does, bytes, bits}) => {
    if (does === "sends") sent(bytes, bits);
    else if (does === "hears") came(bytes, bits);
    else if (register(RC.antenna) & ANTENNA_ON) opened(bytes);
  });
  const reset = () => {
    work.stops();
    timer.stops();
    Object.assign(memory.reader, {registers: {...FRESH}, queue: [], found: "", did: ""});
    card.loses();
    tell();
  };
  const running = chip.input(pin("RST"), high => { if (!high) reset(); });
  chip.starts(tell);
  tell();

  // Sends what's queued, and queues what comes back.
  const takes = (count: number, last: number) => (count * 9 - (last ? 9 - last : 0) + 2) * BIT;
  const send = () => {
    const bits = register(RC.framing) & 7;
    const told = memory.reader.queue.splice(0);
    const bytes = register(RC.sending) & CHECKS ? withCheck(told) : told;
    work.starts({does: "sends", bytes, bits}, takes(bytes.length, bits));
  };
  const sent = (bytes: readonly number[], bits: number) => {
    const {reader} = memory;
    happens(SENT);
    if (register(RC.timer) & 0x80) count();
    const on = (register(RC.antenna) & ANTENNA_ON) > 0;
    const answer = on ? card.hears(bytes, bits, (register(RC.state) & CODED) > 0) : undefined;
    if (!answer) return;
    const [command, block] = bytes;
    if (bits) reader.found = inLetters(card.uid);
    else if (command === 0x30 && answer.bytes.length > 1) reader.did = `read block ${block}`;
    else if (answer.wrote !== undefined) reader.did = `wrote block ${answer.wrote}`;
    const last = answer.bits ?? 0;
    work.starts({does: "hears", bytes: answer.bytes, bits: last}, THINKS + takes(answer.bytes.length, last));
  };
  const came = (bytes: readonly number[], bits: number) => {
    const {reader} = memory;
    timer.stops();
    reader.queue.push(...register(RC.hearing) & CHECKS && !bits ? bytes.slice(0, -2) : bytes);
    reader.registers[RC.control] = (register(RC.control) & ~7) | bits;
    happens(CAME);
  };
  const open = () => {
    const bytes = memory.reader.queue.splice(0);
    if (register(RC.timer) & 0x80) count();
    work.starts({does: "opens", bytes, bits: 0}, 3e-3);
  };
  const opened = ([kind, block, ...rest]: readonly number[]) => {
    const right = card.opens(kind === 0x61, block, rest.slice(0, KEY), rest.slice(KEY));
    if (!right) {
      // Whoever has the wrong key gets no answer at all.
      if (card.name) memory.reader.did = `wrong key for block ${block}`;
      return;
    }
    timer.stops();
    set(RC.state, CODED);
    set(RC.command, 15, false);
    happens(IDLE);
  };
  const command = (what: number) => {
    const {reader} = memory;
    if (what === 0x0f) return reset();
    if (what === 0x0e) return open();
    if (what === 0x0c) return;
    work.stops();
    // What it's told to keep for a test of itself.
    if (what === 0x01) reader.queue.splice(0, 25);
    if (what !== 0x03) return;
    if ((register(RC.tests) & 15) === TESTS) reader.queue = bytesIn(TESTED);
    else [reader.registers[RC.checkLow], reader.registers[RC.checkHigh]] = airCheck(reader.queue.splice(0));
    set(RC.newsToo, CHECKED);
    tell();
  };

  const read = (at: number) => {
    const {queue} = memory.reader;
    if (at === RC.queue) return queue.shift() ?? 0;
    return at === RC.queued ? queue.length : register(at);
  };
  const write = (at: number, byte: number) => {
    const {reader} = memory;
    reader.told = true;
    if (at === RC.queue) {
      if (reader.queue.length < QUEUE) reader.queue.push(byte);
      return;
    }
    if (at === RC.queued) {
      if (byte & EMPTIES) reader.queue = [];
      return;
    }
    // Its news are marked as come or as read, as its highest bit says.
    if (at === RC.news || at === RC.newsToo) {
      set(at, byte & 0x7f, byte >= 0x80);
      return tell();
    }
    if (at === RC.errors || at === RC.version || at === RC.checkHigh || at === RC.checkLow) return;
    reader.registers[at] = byte;
    if (at === RC.command) command(byte & 15);
    else if (at === RC.framing && byte & STARTS && (register(RC.command) & 15) === 0x0c) send();
    else if (at === RC.control && byte & 0x40) count();
    else if (at === RC.control && byte & 0x80) timer.stops();
    else if (at === RC.antenna && !(byte & ANTENNA_ON)) card.loses();
    else if (at === RC.tells || at === RC.tellsToo) tell();
  };
  spi(chip, {clock: pin("SCK"), into: pin("MOSI"), select: pin("SDA"), out: pin("MISO")}, {
    begins() { Object.assign(memory.reader, {to: -1, first: true}); },
    takes(byte) {
      const {reader} = memory, {to, first} = reader;
      if (!running.high) return 0;
      if (!first && to >= 0) return void write(to, byte);
      const at = byte >> 1 & 63;
      if (first && !(byte & 0x80)) reader.to = at;
      reader.first = false;
      return byte & 0x80 ? read(at) : 0;
    },
  });

  return () => {
    const {told, found, did} = memory.reader;
    if (!running.high) return "held in reset: RST is low";
    if (!told) return undefined;
    if (register(RC.command) & ASLEEP) return "asleep";
    if (!(register(RC.antenna) & ANTENNA_ON)) return "its antenna is off: the program hasn't switched it on";
    if (!card.name) return "looks for a card: none is held to it";
    return found ? `sees a ${card.name}, ${found}${did && `: ${did}`}` : `a ${card.name} is held to it, but the program hasn't looked`;
  };
};

// --- PN532 ---

const ADDRESS = 0x24, BAUD = 115200;
// Its two switches say how it's talked to.
const WAYS = ["HSU", "I2C", "SPI"];
const [HSU, I2C, SPI] = [0, 1, 2];
const TO_IT = 0xd4, FROM_IT = 0xd5;
const TAKEN = [0, 0, 0xff, 0, 0xff, 0], WRONG = [0, 0, 0xff, 1, 0xff, 0x7f, 0x81, 0];
// How long it takes to say it has understood, to do what it's told, and to look for a card once, in s.
const UNDERSTANDS = 0.3e-3, DOES = 1e-3, LOOKS = 5e-3;
const FOREVER = 0xff;

const framed = (bytes: readonly number[]) => {
  const sum = bytes.reduce((total, byte) => total + byte, 0);
  return [0, 0, 0xff, bytes.length, -bytes.length & 255, ...bytes, -sum & 255, 0];
};
// On SPI it takes each byte's smallest bit first.
const turned = (byte: number) => Array.from({length: 8}, (_, i) => (byte >> i & 1) << 7 - i).reduce((sum, bit) => sum | bit, 0);

// What it's in the middle of: it takes in a command, works on it, or looks for a card, which it has done some times.
interface Working {
  does: "takes" | "works" | "looks";
  bytes?: readonly number[];
  times?: number;
}

export const pn532: ModuleWork = (chip, pin) => {
  const {b} = chip;
  // `answers`: what nobody has read yet, and `last` what was read last. `reads`: someone reads the first of them
  // now. `tries`: how often it looks for a card before it says there's none. `seeks`: it looks for one like
  // those there are here, or for one of another kind. `asked`: what it's asked for on SPI, and how much of that it
  // has `given`.
  const memory = chip.remember({nfc: {
    heard: [] as number[], answers: [] as number[][], last: [] as number[], reads: false, asked: 0, given: 0,
    tries: FOREVER, seeks: "" as "" | "these" | "others", told: false, found: "", did: "",
  }});
  const card = new HeldCard(chip, () => {
    Object.assign(memory.nfc, {found: "", did: ""});
    if (memory.nfc.seeks && memory.nfc.tries === FOREVER) look();
  });
  // Until someone sets them, its switches are as its wires want them.
  const spiWired = b.used(pin("SCK")) || b.used(pin("MOSI"));
  let way = b.control({id: "switches", kind: "switch", label: "Its switches", value: spiWired ? SPI : I2C, positions: ["HSU (0 0)", "I2C (1 0)", "SPI (0 1)"]}, value => {
    way = value;
    starts();
  });

  const irq = chip.output(pin("IRQ"), {ohms: 100, amps: 0.01});
  chip.output(pin("RSTO"), {ohms: 5e3, amps: 0.01}).drive(true);
  const shows = () => irq.drive(!memory.nfc.answers.length);
  const says = (bytes: readonly number[]) => {
    const {nfc} = memory;
    if (way === HSU) {
      nfc.last = [...bytes];
      return line.send(bytes);
    }
    nfc.answers.push([...bytes]);
    shows();
  };
  // A status poll alone leaves the response queued. A response arriving mid-read waits for the next poll.
  const reading = {
    begins(): boolean { return memory.nfc.reads = memory.nfc.answers.length > 0; },
    gives(at: number): number { return memory.nfc.reads ? memory.nfc.answers[0]?.[at] ?? 0 : 0; },
    ends(read: boolean) {
      const {nfc} = memory;
      if (nfc.reads && read) nfc.last = nfc.answers.shift() ?? [];
      nfc.reads = false;
      shows();
    },
  };
  const work = atWork<Working>(chip, "working", ({does, bytes = [], times = 0}) => {
    if (does === "takes") {
      says(TAKEN);
      work.starts({does: "works", bytes}, DOES);
    } else if (does === "works") works(bytes);
    else looked(times);
  });
  const look = (times = 1) => work.starts({does: "looks", times}, LOOKS);
  const looked = (times: number) => {
    const {nfc} = memory;
    if (nfc.seeks === "these" && card.picked()) {
      const {uid} = card;
      nfc.seeks = "";
      nfc.found = inLetters(uid);
      return says(framed([FROM_IT, 0x4b, 1, 1, ...[...ATQA].reverse(), SAK, uid.length, ...uid]));
    }
    // It goes on once one is held to it.
    if (nfc.tries === FOREVER) return;
    if (times <= nfc.tries) return look(times + 1);
    nfc.seeks = "";
    says(framed([FROM_IT, 0x4b, 0]));
  };
  const exchange = ([, command, block = 0, ...rest]: readonly number[]): number[] => {
    const {nfc} = memory;
    if (!card.name) return [0x01];
    if (command === 0x60 || command === 0x61) {
      if (card.opens(command === 0x61, block, rest.slice(0, KEY), rest.slice(KEY))) return [0];
      nfc.did = `wrong key for block ${block}`;
      return [0x14];
    }
    const bytes = command === 0x30 ? card.read(block) : undefined;
    if (!bytes && !card.changes(command, block, rest)) return [0x13];
    if (bytes || !(command in COUNTS)) nfc.did = `${bytes ? "read" : "wrote"} block ${block}`;
    return [0, ...bytes ?? []];
  };
  // What it answers to a command, nothing if that's for later, or false if it doesn't know it.
  const does = (command: number, rest: readonly number[]): readonly number[] | undefined | false => {
    const {nfc} = memory;
    switch (command) {
      case 0x02: return [0x32, 1, 6, 7];
      case 0x04: return [0, 1, card.name ? 1 : 0];
      case 0x06: return Array<number>(rest.length >> 1).fill(0);
      case 0x0c: return [0x3f, 0x06, 0x03];
      case 0x32:
        if (rest[0] === 5) nfc.tries = rest[3] ?? FOREVER;
        if (rest[0] === 1 && !(rest[1] & 1)) card.loses();
        return [];
      case 0x08: case 0x0e: case 0x12: case 0x14: return [];
      case 0x16: case 0x44: case 0x52: case 0x54: return [0];
      case 0x40: return exchange(rest);
      case 0x4a:
        Object.assign(nfc, {seeks: rest[1] ? "others" : "these", found: "", did: ""});
        look();
        return undefined;
      default: return false;
    }
  };
  const works = ([to, command, ...rest]: readonly number[]) => {
    const answer = to === TO_IT && does(command, rest);
    if (answer) says(framed([FROM_IT, command + 1, ...answer]));
    else if (answer === false) says(WRONG);
  };
  // It drops what it was at, and what nobody has read of it.
  const drops = () => {
    work.stops();
    Object.assign(memory.nfc, {seeks: "", answers: [], last: []});
    shows();
  };
  // Puts what it's told a byte at a time together to a command, whatever comes before one.
  const hears = (byte: number) => {
    const {heard} = memory.nfc;
    heard.push(byte);
    while (heard.length > 1 && (heard[0] !== 0 || heard[1] !== 0xff)) heard.shift();
    const [, , length, check] = heard;
    if (heard.length < 4) return;
    if ((length + check & 255) !== 0 || !length) {
      heard.splice(0, 2);
      // Without a command there are two: one that stops it, and one that has it say again what it said last.
      if (!length && check === 0xff) drops();
      else if (length === 0xff && !check) again();
      return;
    }
    if (heard.length < length + 5) return;
    const bytes = heard.slice(4, 4 + length);
    const sum = heard.slice(4, 5 + length).reduce((total, one) => total + one, 0);
    heard.length = 0;
    if (sum & 255) return;
    drops();
    memory.nfc.told = true;
    work.starts({does: "takes", bytes}, UNDERSTANDS);
  };
  const again = () => {
    const {last, answers} = memory.nfc;
    if (last.length && !answers.length) says(last);
  };

  const line = serialLine(chip, {rx: pin("SCL"), tx: pin("SDA")}, () => BAUD, hears);
  // Each thing asked of it on two wires starts with whether it has an answer yet.
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [onTwoWiresFrames(chip, "frames", address => address === ADDRESS, {
    takes: hears, gives: at => at ? reading.gives(at - 1) : reading.begins() ? 1 : 0, ends: given => reading.ends(given > 1),
  })]);
  const spiBus = spi(chip, {clock: pin("SCK"), into: pin("MOSI"), select: pin("SS"), out: pin("MISO")}, {
    begins() { Object.assign(memory.nfc, {asked: 0, given: 0}); },
    takes(byte) {
      const {nfc} = memory;
      if (nfc.asked === 1) hears(turned(byte));
      else if (!nfc.asked) {
        nfc.asked = turned(byte);
        if (nfc.asked === 3) reading.begins();
      }
      if (nfc.asked === 2) return turned(nfc.answers.length ? 1 : 0);
      return nfc.asked === 3 ? turned(reading.gives(nfc.given++)) : 0;
    },
    ends() {
      const {asked, given} = memory.nfc;
      if (asked === 3) reading.ends(given > 1);
    },
  });

  const selectInterface = () => {
    line.holds(way === HSU);
    bus.holds(way === I2C);
    spiBus.holds(way === SPI);
  };
  const starts = () => {
    drops();
    Object.assign(memory.nfc, {heard: [], tries: FOREVER, reads: false, told: false, found: "", did: ""});
    card.loses();
    selectInterface();
  };
  chip.starts(starts);
  selectInterface();
  shows();

  return () => {
    const {told, found, did, seeks} = memory.nfc;
    const set = `set to ${WAYS[way]}`;
    if (!told) {
      const trouble = way === I2C && busTrouble(bus, ADDRESS);
      if (trouble) return trouble;
      return `${set}, as its switches say: needs a program to look for cards`;
    }
    if (found) return `sees a ${card.name}, ${found}${did && `: ${did}`}`;
    if (!seeks) return `${set}, ready to look for cards`;
    if (!card.name) return "looks for a card: none is held to it";
    return seeks === "these" ? "looks for a card" : `looks for another kind of card than the ${card.name} held to it`;
  };
};
