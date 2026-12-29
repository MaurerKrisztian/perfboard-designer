import type {Circuit} from "../engine/circuit";
import {spi} from "./buses";
import {inHex, type ModuleWork} from "./module-work";

// Radios that send each other small packets through the air, which all of a circuit's share: what one
// sends the others hear, if they listen on its channel, at its speed and for its address. Two that send
// at once on one channel spoil each other's.

// --- The air ---

interface Packet {
  channel: number;
  // How fast it goes, in bits a second, and how many bytes check the rest.
  rate: number;
  checks: number;
  address: readonly number[];
  bytes: readonly number[];
  // Whether it says how long it is, and whether it's of the kind that's answered at all.
  sized: boolean;
  answered: boolean;
  // Told from the last one of the same sender by this.
  turn: number;
  // Nobody need answer it; or it's an answer itself.
  quiet?: boolean;
  answer?: boolean;
  // When it began.
  began: number;
}

interface Listener {
  hears(packet: Packet): void;
  /** Something is on the air on that channel. */
  notices(channel: number): void;
}

class Air {
  private readonly radios = new Set<Listener>();
  private readonly sending = new Set<{channel: number; spoilt: boolean}>();

  constructor(private readonly circuit: Circuit) {}

  add(radio: Listener) {
    this.radios.add(radio);
  }

  send(from: Listener, packet: Packet, seconds: number) {
    const {circuit, sending, radios} = this;
    const own = {channel: packet.channel, spoilt: false};
    for (const other of sending) if (other.channel === own.channel) other.spoilt = own.spoilt = true;
    sending.add(own);
    for (const radio of radios) if (radio !== from) radio.notices(own.channel);
    circuit.after(seconds, () => {
      sending.delete(own);
      if (!own.spoilt) for (const radio of radios) if (radio !== from) radio.hears(packet);
    });
  }
}

const airs = new WeakMap<Circuit, Air>();
function airOf(circuit: Circuit): Air {
  const air = airs.get(circuit) ?? new Air(circuit);
  airs.set(circuit, air);
  return air;
}

// --- nRF24L01 ---

// Its registers, those that hold an address, and what the bits of the others mean.
const NRF = {
  config: 0x00, answers: 0x01, pipes: 0x02, width: 0x03, retries: 0x04, channel: 0x05, setup: 0x06, status: 0x07, lost: 0x08, carrier: 0x09,
  pipe0: 0x0a, pipe5: 0x0f, target: 0x10, sizes: 0x11, queues: 0x17, sized: 0x1c, features: 0x1d,
};
const LISTENS = 1, ON = 2, TWO_CHECKS = 4, CHECKS = 8;
const HEARD = 0x40, SENT = 0x20, GAVE_UP = 0x10, NEWS = HEARD | SENT | GAVE_UP;
const SLOW = 0x20, FAST = 0x08;
const ANSWERS_CARRY = 2, SIZED = 4;
const PIPES = 6, DEEP = 3, MOST_BYTES = 32;
// How long it takes to turn from standing by to sending or listening, or from one to the other, in s.
const TURNS = 130e-6;
// What its registers hold as its supply comes on.
const FRESH: Record<number, number> = {
  [NRF.config]: CHECKS, [NRF.answers]: 0x3f, [NRF.pipes]: 3, [NRF.width]: 3, [NRF.retries]: 3, [NRF.channel]: 2, [NRF.setup]: 0x0e, 0x0c: 0xc3, 0x0d: 0xc4, 0x0e: 0xc5, 0x0f: 0xc6,
};

interface Sending {
  bytes: number[];
  quiet?: boolean;
  // For the answer to what comes in on that pipe.
  pipe?: number;
}

interface RadioMemory {
  registers: Record<number, number>;
  // The addresses of its first two pipes and the one it sends to, the lowest byte first.
  addresses: Record<number, number[]>;
  heard: {pipe: number; bytes: number[]}[];
  sends: Sending[];
  news: number;
  turn: number;
  // What it heard last, to know it from the same sent again.
  last?: {pipe: number; turn: number; bytes: number[]; answer?: number[]};
  // For what it says of itself.
  told: boolean;
  spoke?: {text: string; end: "sent" | "answered" | "unanswered"};
  caught?: string;
  dice: number;
}

/** Bytes as a person reads them: words if that's what they are, otherwise the first of them as numbers. */
export function readable(bytes: readonly number[]): string {
  const end = bytes.indexOf(0);
  const text = end < 0 ? bytes : bytes.slice(0, end);
  // What's after the end of a text may be anything. A letter or two may well be a number.
  const words = text.length > 2 || (text.length > 0 && bytes.slice(text.length).every(byte => !byte));
  if (words && text.every(byte => byte >= 32 && byte < 127)) return `"${String.fromCharCode(...text)}"`;
  return `${bytes.slice(0, 8).map(byte => inHex(byte).slice(2)).join(" ")}${bytes.length > 8 ? "…" : ""}`;
}

export const nrf24: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  const fresh: RadioMemory = {
    registers: FRESH, addresses: {[NRF.pipe0]: Array(5).fill(0xe7), [NRF.pipe0 + 1]: Array(5).fill(0xc2), [NRF.target]: Array(5).fill(0xe7)},
    heard: [], sends: [], news: 0, turn: 0, told: false, dice: 1,
  };
  const memory = chip.remember({radio: fresh});
  const register = (at: number) => memory.radio.registers[at] ?? 0;
  let misses = 0;
  b.control({id: "lost", kind: "slider", label: "Lost on the way", value: 0, min: 0, max: 100, unit: "%", fine: true}, value => { misses = value; });

  // --- What its registers say ---
  const width = () => (register(NRF.width) & 3) + 2;
  const checks = () => register(NRF.answers) || register(NRF.config) & CHECKS ? register(NRF.config) & TWO_CHECKS ? 2 : 1 : 0;
  const rate = () => register(NRF.setup) & SLOW ? 250e3 : register(NRF.setup) & FAST ? 2e6 : 1e6;
  const addressOf = (pipe: number) => {
    const {addresses} = memory.radio;
    const own = pipe < 2 ? addresses[NRF.pipe0 + pipe] : [register(NRF.pipe0 + pipe), ...addresses[NRF.pipe0 + 1].slice(1)];
    return own.slice(0, width());
  };
  const answersOn = (pipe: number) => (register(NRF.answers) >> pipe & 1) === 1;
  const sizedOn = (pipe: number) => (register(NRF.features) & SIZED) > 0 && (register(NRF.sized) >> pipe & 1) === 1;
  // Its address, what says what kind it is, what it carries and what checks it, a bit at a time.
  const takes = (count: number, answered: boolean) => (8 * (1 + width() + count + checks()) + (answered ? 9 : 0)) / rate();

  const irq = chip.output(pin("IRQ"), {ohms: 60, amps: 0.02});
  const tell = (more = 0) => {
    memory.radio.news |= more;
    // The bits that keep one of them quiet are in the same places.
    irq.drive(!(memory.radio.news & ~register(NRF.config)));
  };
  const status = () => {
    const {news, heard, sends} = memory.radio;
    return news | (heard.length ? heard[0].pipe : 7) << 1 | (sends.length >= DEEP ? 1 : 0);
  };

  // --- On the air ---
  const ce = chip.input(pin("CE"), high => {
    since = circuit.time;
    if (high) go();
  });
  const isOn = (listens: boolean) => chip.powered && (register(NRF.config) & (ON | LISTENS)) === (listens ? ON | LISTENS : ON) && ce.high;
  // Since when it's been let do what it's set to. `busy`: it's sending, or waits for an answer.
  let since = 0, busy = 0, count = 0;
  let waiting: {turn: number; got: (bytes: readonly number[]) => void} | undefined;

  const lost = () => {
    const {radio} = memory;
    radio.dice = Math.imul(radio.dice, 48271) % 0x7fffffff;
    return Math.abs(radio.dice) % 100 < misses;
  };

  const radio: Listener = {
    notices(channel) {
      if (isOn(true) && channel === register(NRF.channel)) memory.radio.registers[NRF.carrier] = 1;
    },
    hears(packet) {
      if (!chip.powered || packet.channel !== register(NRF.channel) || packet.rate !== rate() || packet.checks !== checks() || lost()) return;
      if (packet.answer) {
        if (waiting?.turn === packet.turn && register(NRF.pipes) & 1 && same(packet.address, addressOf(0))) waiting.got(packet.bytes);
        return;
      }
      if (busy || !isOn(true) || since + TURNS > packet.began) return;
      const pipe = Array.from({length: PIPES}, (_, i) => i).find(i => register(NRF.pipes) >> i & 1 && same(addressOf(i), packet.address)) ?? -1;
      if (pipe < 0 || packet.answered !== answersOn(pipe) || (sizedOn(pipe) ? !packet.sized : packet.bytes.length !== register(NRF.sizes + pipe))) return;
      const {last, heard, sends} = memory.radio;
      const again = packet.answered && last?.pipe === pipe && last.turn === packet.turn && same(last.bytes, packet.bytes);
      if (!again) {
        // With no room left it's as if it never came.
        if (heard.length >= DEEP) return;
        const bytes = [...packet.bytes];
        const own = register(NRF.features) & ANSWERS_CARRY && sizedOn(pipe) ? sends.findIndex(item => item.pipe === pipe) : -1;
        const answer = own < 0 ? undefined : sends.splice(own, 1)[0].bytes;
        heard.push({pipe, bytes});
        Object.assign(memory.radio, {last: {pipe, turn: packet.turn, bytes, answer}, caught: readable(bytes)});
        tell(HEARD);
      }
      if (packet.answered && !packet.quiet) reply(packet, memory.radio.last?.answer ?? []);
    },
  };
  const air = airOf(circuit);
  air.add(radio);

  const reply = (packet: Packet, bytes: readonly number[]) => {
    const mine = busy = ++count;
    circuit.after(TURNS, () => {
      if (mine !== busy) return;
      const seconds = takes(bytes.length, true);
      air.send(radio, {...packet, bytes, sized: true, answer: true, began: circuit.time}, seconds);
      circuit.after(seconds, () => {
        if (mine !== busy) return;
        busy = 0;
        // It takes as long again to listen.
        since = circuit.time;
      });
    });
  };

  // Sends the first of what waits, if it's told to send and there's nothing in the way.
  const go = () => {
    const {sends, news} = memory.radio;
    const at = sends.findIndex(item => item.pipe === undefined);
    if (busy || at < 0 || news & GAVE_UP || !isOn(false)) return;
    const {bytes, quiet} = sends[at];
    const {addresses} = memory.radio;
    const mine = busy = ++count;
    const turn = memory.radio.turn = memory.radio.turn + 1 & 3;
    const answered = answersOn(0);
    const text = readable(bytes);
    const most = register(NRF.retries) & 15, pause = ((register(NRF.retries) >> 4) + 1) * 250e-6;
    const done = (end: "sent" | "answered" | "unanswered", answer: readonly number[] = []) => {
      const {radio} = memory;
      waiting = undefined;
      busy = 0;
      radio.spoke = {text, end};
      // What nobody answered stays, for the program to say what's to come of it.
      const own = radio.sends.findIndex(item => item.pipe === undefined);
      if (end !== "unanswered" && own >= 0) radio.sends.splice(own, 1);
      if (end === "unanswered") radio.registers[NRF.lost] = Math.min(15, (register(NRF.lost) >> 4) + 1) << 4 | register(NRF.lost) & 15;
      if (answer.length && radio.heard.length < DEEP) radio.heard.push({pipe: 0, bytes: [...answer]});
      tell((end === "unanswered" ? GAVE_UP : SENT) | (answer.length ? HEARD : 0));
      go();
    };
    const send = (tries: number) => {
      if (mine !== busy) return;
      memory.radio.registers[NRF.lost] = register(NRF.lost) & 0xf0 | tries;
      const seconds = takes(bytes.length, answered);
      air.send(radio, {
        channel: register(NRF.channel), rate: rate(), checks: checks(), address: addresses[NRF.target].slice(0, width()), bytes, sized: sizedOn(0), answered, turn, quiet, began: circuit.time,
      }, seconds);
      circuit.after(seconds, () => {
        if (mine !== busy) return;
        if (!answered || quiet) return done("sent");
        // All of the answer has to be there in time.
        waiting = {turn, got: answer => done("answered", answer)};
        circuit.after(pause, () => {
          if (mine !== busy || !waiting) return;
          waiting = undefined;
          if (tries >= most) done("unanswered");
          else send(tries + 1);
        });
      });
    };
    circuit.after(TURNS, () => send(0));
  };
  chip.starts(() => {
    busy = 0;
    waiting = undefined;
    tell();
  });

  // --- As it's told and asked ---
  const read = (at: number, i: number) => {
    const {addresses, heard, sends} = memory.radio;
    if (addresses[at]) return addresses[at][i] ?? 0;
    if (at === NRF.status) return status();
    if (at === NRF.queues) return (sends.length >= DEEP ? 0x20 : 0) | (sends.length ? 0 : 0x10) | (heard.length >= DEEP ? 2 : 0) | (heard.length ? 0 : 1);
    return register(at);
  };
  const write = (at: number, i: number, byte: number) => {
    const {radio} = memory;
    if (radio.addresses[at]) {
      if (i < 5) radio.addresses[at][i] = byte;
      return;
    }
    if (i) return;
    if (at === NRF.status) {
      radio.news &= ~(byte & NEWS);
      tell();
      return go();
    }
    if (at === NRF.lost || at === NRF.carrier || at === NRF.queues) return;
    const before = register(at);
    radio.registers[at] = byte;
    if (at === NRF.channel) radio.registers[NRF.lost] = 0;
    if (at !== NRF.config) return;
    radio.told = true;
    if ((before ^ byte) & (LISTENS | ON)) {
      // What it was in the middle of is off.
      busy = 0;
      waiting = undefined;
      since = circuit.time;
      if (byte & LISTENS) radio.registers[NRF.carrier] = 0;
    }
    tell();
    go();
  };
  // The command it was given, how many bytes went after it, and those meant to be sent.
  let command = -1, at = 0, bytes: number[] = [];
  const gives = () => {
    const {heard} = memory.radio;
    if (command < 0x20) return read(command & 31, at);
    if (command === 0x61) return heard[0]?.bytes[at] ?? 0;
    return command === 0x60 ? heard[0]?.bytes.length ?? 0 : 0;
  };
  spi(chip, {clock: pin("SCK"), into: pin("MOSI"), select: pin("CSN"), out: pin("MISO")}, {
    begins() {
      command = -1;
      at = 0;
      bytes = [];
      return status();
    },
    takes(byte) {
      if (command < 0) {
        command = byte;
        const {radio} = memory;
        if (byte === 0xe1) radio.sends = [];
        if (byte === 0xe2) radio.heard = [];
        return gives();
      }
      if (command >= 0x20 && command < 0x40) write(command & 31, at, byte);
      else if (command >= 0xa0 && command < 0xc0 && bytes.length < MOST_BYTES) bytes.push(byte);
      at++;
      return gives();
    },
    ends() {
      const {heard, sends} = memory.radio;
      if (command === 0x61 && at) heard.shift();
      if (bytes.length && sends.length < DEEP) {
        if (command === 0xa0 || command === 0xb0) sends.push({bytes, ...(command === 0xb0 ? {quiet: true} : {})});
        else if (command >= 0xa8 && command < 0xa8 + PIPES) sends.push({bytes, pipe: command - 0xa8});
      }
      command = -1;
      go();
    },
  });

  return () => {
    const {told, spoke, caught, news} = memory.radio;
    if (!told) return undefined;
    if (!(register(NRF.config) & ON)) return "asleep: the program hasn't switched it on";
    const on = `channel ${register(NRF.channel)}`;
    const heard = caught && `heard ${caught}`;
    if (isOn(true)) return `listens on ${on}: ${heard ?? "nothing yet"}`;
    if (!spoke) return heard ?? `ready to send on ${on}`;
    const end = {sent: "", answered: ": it got there", unanswered: `: ${news & GAVE_UP ? "nobody answers" : "nobody answered"}`}[spoke.end];
    return `sent ${spoke.text}${end}${heard ? `; ${heard}` : ""}`;
  };
};

const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((byte, i) => byte === b[i]);
