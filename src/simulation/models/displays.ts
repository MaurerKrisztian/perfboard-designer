import {Diode} from "../engine/devices";
import {spi, twoWire} from "./buses";
import {letterRows, letterText} from "./lcd-letters";
import {LogicChip} from "./logic";
import {busTrouble, MODULE_CHIP, type ModuleWork} from "./module-work";
import type {PartModel} from "./part-builder";

// Displays, as a program finds them: what it sends goes into the memory of the display's own chip, by that
// chip's commands, and the glass shows what's there. Nothing is known here of the libraries that send it.
// One sent wrongly, or never told to come on, stays as dark as a real one.

type Volts = Float64Array;

// --- An OLED of 128 × 64 dots, by its chip: the SSD1306 ---

const COLUMNS = 128, ROWS = 64;
const OLED_ADDRESS = 0x3c;
// How often it goes over its glass in a second, and how many times it does for a step of its scrolling, by
// the number a program gives for that.
const REFRESHES = 107;
const SCROLL_STEPS = [5, 64, 128, 256, 3, 4, 25, 2];
// How many numbers come after a command, for those that have any.
const FOLLOWING: Record<number, number> = {
  0x20: 1, 0x21: 2, 0x22: 2, 0x23: 1, 0x26: 6, 0x27: 6, 0x29: 5, 0x2a: 5, 0x81: 1, 0x8d: 1, 0xa3: 2, 0xa8: 1, 0xd3: 1, 0xd5: 1, 0xd6: 1, 0xd9: 1, 0xda: 1, 0xdb: 1,
};

// How it's set as it comes on, or is reset. `mode`: whether what's drawn goes on along a row (0), down a
// column (1), or stays in its row of eight dots (2).
const SET = {
  mode: 2, column: 0, page: 0, columns: [0, COLUMNS - 1], pages: [0, 7], first: 0, contrast: 0x7f, mirrored: false, upward: false, last: ROWS - 1, offset: 0,
  striped: false, inverse: false, all: false, on: false, pump: false,
  // What it scrolls by itself: which rows of eight, which way, and how many rows up at each step.
  moves: undefined as {from: number; to: number; right: boolean; up: number; every: number} | undefined, moving: false, area: [0, ROWS], lifted: 0,
};

class Oled {
  private readonly memory;
  private readonly dots = new Uint8Array(COLUMNS * ROWS);
  private stale = true;
  private scrolling = 0;

  constructor(private readonly chip: LogicChip) {
    const {b} = chip;
    // What its memory comes on with is chance: a real one shows specks until it's drawn on.
    let seed = Math.floor((b.spread() + 1) * 0x3fffffff);
    const specks = Array.from({length: COLUMNS * ROWS / 8}, () => {
      seed = Math.imul(seed, 1103515245) + 12345 | 0;
      return seed >>> 16 & seed >>> 20 & 0xff;
    });
    this.memory = chip.remember({glass: {...SET, ram: specks, drawn: false, told: false, command: [] as number[]}});
    chip.starts(() => {
      this.stale = true;
      this.scrolling++;
    });
    if (this.memory.glass.moving) this.scroll();
    b.screen("glass", COLUMNS, ROWS, () => ({dots: this.picture()}));
  }

  get on(): boolean {
    return this.memory.glass.on;
  }

  reset() {
    Object.assign(this.memory.glass, structuredClone(SET), {command: []});
    this.scrolling++;
    this.stale = true;
  }

  /** It's sent eight dots, one under the other. */
  draw(byte: number) {
    const {glass} = this.memory;
    const {mode, columns: [left, right], pages: [top, bottom]} = glass;
    glass.ram[glass.page * COLUMNS + (glass.mirrored ? COLUMNS - 1 - glass.column : glass.column)] = byte;
    glass.drawn = this.stale = true;
    if (mode === 2) {
      glass.column = glass.column + 1 & COLUMNS - 1;
    } else if (mode === 1) {
      if (glass.page++ !== bottom) return void (glass.page &= 7);
      glass.page = top;
      glass.column = glass.column === right ? left : glass.column + 1 & COLUMNS - 1;
    } else {
      if (glass.column++ !== right) return void (glass.column &= COLUMNS - 1);
      glass.column = left;
      glass.page = glass.page === bottom ? top : glass.page + 1 & 7;
    }
  }

  /** It's sent a command, or a number that belongs to one. */
  tell(byte: number) {
    const {glass} = this.memory;
    glass.told = this.stale = true;
    glass.command.push(byte);
    const [command, ...numbers] = glass.command;
    if (numbers.length < (FOLLOWING[command] ?? 0)) return;
    glass.command = [];
    const [a, b, c, d, e] = numbers;
    if (command < 0x10) glass.column = glass.column & 0x70 | command;
    else if (command < 0x20) glass.column = (command & 7) << 4 | glass.column & 15;
    else if (command >= 0x40 && command < 0x80) glass.first = command & 63;
    else if (command >= 0xb0 && command < 0xb8) glass.page = command & 7;
    else switch (command) {
      case 0x20: glass.mode = Math.min(2, a & 3); break;
      case 0x21: glass.columns = [a & 127, b & 127]; glass.column = a & 127; break;
      case 0x22: glass.pages = [a & 7, b & 7]; glass.page = a & 7; break;
      case 0x26: case 0x27: glass.moves = {from: b & 7, to: d & 7, right: command === 0x26, up: 0, every: c & 7}; break;
      case 0x29: case 0x2a: glass.moves = {from: b & 7, to: d & 7, right: command === 0x29, up: e & 63, every: c & 7}; break;
      case 0x2e: glass.moving = false; this.scrolling++; break;
      case 0x2f: glass.moving = glass.moves !== undefined; this.scroll(); break;
      case 0x81: glass.contrast = a; break;
      case 0x8d: glass.pump = (a & 4) > 0; break;
      case 0xa0: case 0xa1: glass.mirrored = command === 0xa1; break;
      case 0xa3: glass.area = [a & 63, b & 127]; break;
      case 0xa4: case 0xa5: glass.all = command === 0xa5; break;
      case 0xa6: case 0xa7: glass.inverse = command === 0xa7; break;
      case 0xa8: glass.last = Math.max(15, a & 63); break;
      case 0xae: case 0xaf: glass.on = command === 0xaf; break;
      case 0xc0: case 0xc8: glass.upward = command === 0xc8; break;
      case 0xd3: glass.offset = a & 63; break;
      // A glass of 32 rows is wired another way: told it's one, this one leaves every other row dark.
      case 0xda: glass.striped = !(a & 16); break;
    }
  }

  // It moves what's in its memory a step along, again and again, by itself.
  private scroll() {
    const {chip, chip: {b: {circuit}}} = this;
    const mine = ++this.scrolling;
    const step = () => {
      const {glass} = this.memory;
      if (mine !== this.scrolling || !chip.powered || !glass.moving || !glass.moves) return;
      const {from, to, right, up, every} = glass.moves;
      for (let page = from; page <= to; page++) {
        const row = glass.ram.slice(page * COLUMNS, (page + 1) * COLUMNS);
        for (let i = 0; i < COLUMNS; i++) glass.ram[page * COLUMNS + i] = row[i + (right ? 1 : COLUMNS - 1) & COLUMNS - 1];
      }
      if (up) glass.lifted = (glass.lifted + up) % Math.max(1, glass.area[1]);
      this.stale = true;
      circuit.after(SCROLL_STEPS[every] / REFRESHES, step);
    };
    step();
  }

  private picture(): Uint8Array {
    const {chip, dots, memory: {glass}} = this;
    const lit = chip.powered && glass.on && glass.pump;
    if (!lit) return dots.fill(0);
    if (!this.stale) return dots;
    this.stale = false;
    const {ram, first, last, offset, upward, striped, inverse, all, contrast, area: [top, height], lifted} = glass;
    const bright = Math.round(255 * (0.35 + 0.65 * contrast / 255));
    dots.fill(0);
    for (let line = 0; line < ROWS; line++) {
      let row = (upward ? last - line : line) + offset & ROWS - 1;
      if (row > last) continue;
      if (lifted && row >= top && row < top + height) row = top + (row - top + lifted) % height;
      const from = row + first & ROWS - 1;
      const y = ROWS - 1 - (!striped ? line : line < 32 ? 2 * line : 2 * line - ROWS + 1);
      for (let x = 0; x < COLUMNS; x++) {
        const dot = (ram[(from >> 3) * COLUMNS + COLUMNS - 1 - x] >> (from & 7) & 1) === 1;
        if (all || dot !== inverse) dots[y * COLUMNS + x] = bright;
      }
    }
    return dots;
  }

  says(): string | undefined {
    const {glass} = this.memory;
    if (!glass.told) return undefined;
    if (!glass.on) return "turned off by its program";
    if (!glass.pump) return "dark: its program hasn't turned on the pump that makes its 7 V (0x8D, then 0x14)";
    if (!glass.drawn) return "on, with the specks its memory came up with: nothing has been drawn on it yet";
    const lit = this.picture().reduce((sum, dot) => sum + (dot ? 1 : 0), 0);
    return lit ? `on: ${lit.toLocaleString("en-US")} of its dots are lit` : "on, with nothing drawn on it";
  }
}

export const oledOnTwoWires: ModuleWork = (chip, pin) => {
  const glass = new Oled(chip);
  // Each byte that says what comes next, command or drawing, and whether that's one byte or all the rest.
  const memory = chip.remember({talk: {next: 0, says: true}});
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [{
    answers: address => address === OLED_ADDRESS,
    begins() { memory.talk = {next: 0, says: true}; },
    takes(byte) {
      const {talk} = memory;
      if (talk.says) {
        talk.next = byte;
        talk.says = false;
        return;
      }
      if (talk.next & 0x40) glass.draw(byte);
      else glass.tell(byte);
      if (talk.next & 0x80) talk.says = true;
    },
    gives: () => glass.on ? 0x03 : 0x43,
  }]);
  return () => busTrouble(bus, OLED_ADDRESS) ?? glass.says();
};

export const oledOnSpi: ModuleWork = (chip, pin) => {
  const glass = new Oled(chip);
  const drawing = chip.input(pin("DC"));
  const runs = chip.input(pin("RES"), high => { if (!high) glass.reset(); });
  spi(chip, {clock: pin("D0"), into: pin("D1"), select: pin("CS")}, {
    takes(byte) {
      if (!runs.high) return;
      if (drawing.high) glass.draw(byte);
      else glass.tell(byte);
    },
  });
  return () => runs.high ? glass.says() : "held in reset: its RES pin is low";
};

// --- Two lines of 16 letters, by their chip: the HD44780 ---

const LCD = {vss: 1, vdd: 2, vo: 3, rs: 4, rw: 5, e: 6, data: [7, 8, 9, 10, 11, 12, 13, 14], a: 15, k: 16, least: 4.5, most: 5.5};
const LETTERS = 16, LINES = 2, ACROSS = 5, DOWN = 8;
// How long it's at work on what it's told, in s, and doesn't listen: most things, and clearing itself. And
// as it comes on, until it has.
const BUSY = 37e-6, CLEARING = 1.52e-3, WAKING = 10e-3;
const BLINK = 0.41;

const softly = (value: number, from: number, to: number) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** How strongly a dot of its glass shows, by what its chip lets on it: it goes over one line, or two, a dot
 *  row at a time, so a dot that isn't meant gets some too. With one line to do, that's enough to show. */
function strengthOf(volts: number, lines: number, meant: boolean): number {
  const rows = lines * DOWN;
  return softly(Math.max(0, volts) * Math.sqrt((meant ? 1 : 0.36) / rows + 0.04 * (1 - 1 / rows)), 1.05, 1.5);
}

const inVolts = (volts: number) => `${Number(volts.toFixed(2))} V`;

export const characterLcd: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const {circuit} = b;
    const vss = b.pin(LCD.vss), vdd = b.pin(LCD.vdd), vo = b.pin(LCD.vo), anode = b.pin(LCD.a);
    const chip = new LogicChip(b, LCD.vdd, LCD.vss, {...MODULE_CHIP, least: LCD.least, most: LCD.most, rises: 0.45, falls: 0.3, delay: 0.2e-6}, {idleAmps: 1.5e-3});
    // The resistors its glass gets its steps from, the lowest of which ends at VO.
    b.resistor(vdd, vo, 11e3);

    // `letters`: 40 for each line, of which the glass shows 16 from `shift` on. `half`: the first four bits
    // of a byte sent in two halves.
    const memory = chip.remember({glass: {
      letters: Array.from({length: 80}, () => 32), own: Array.from({length: 64}, () => 0), at: 0, drawing: false, wide: true, lines: 1, on: false, line: false, blink: false,
      forward: true, follows: false, shift: 0, half: -1, until: 0, told: false,
    }});
    const {time} = circuit;
    if (!chip.powered) memory.glass.until = time + WAKING;
    chip.starts(() => { memory.glass.until = circuit.time + WAKING; });

    // The letter at an address: the second line starts at 64.
    const place = (at: number) => memory.glass.lines === 1 ? at % 80 : (at >= 64 ? 40 : 0) + (at & 63) % 40;
    const step = (by: number) => {
      const {glass} = memory;
      if (glass.drawing) glass.at = glass.at + by & 63;
      else if (glass.lines === 1) glass.at = (glass.at + by + 80) % 80;
      else {
        const next = (place(glass.at) + by + 80) % 80;
        glass.at = next < 40 ? next : next + 24;
      }
    };
    const move = (right: boolean) => { memory.glass.shift = (memory.glass.shift + (right ? 39 : 1)) % 40; };
    const works = (seconds: number) => { memory.glass.until = circuit.time + seconds; };

    const obey = (byte: number) => {
      const {glass} = memory;
      glass.told = true;
      works(byte < 4 ? CLEARING : BUSY);
      if (byte & 0x80) Object.assign(glass, {at: byte & 127, drawing: false});
      else if (byte & 0x40) Object.assign(glass, {at: byte & 63, drawing: true});
      else if (byte & 0x20) Object.assign(glass, {wide: (byte & 16) > 0, lines: byte & 8 ? 2 : 1, half: -1});
      else if (byte & 0x10) {
        if (byte & 8) move((byte & 4) > 0);
        else step(byte & 4 ? 1 : -1);
      } else if (byte & 8) Object.assign(glass, {on: (byte & 4) > 0, line: (byte & 2) > 0, blink: (byte & 1) > 0});
      else if (byte & 4) Object.assign(glass, {forward: (byte & 2) > 0, follows: (byte & 1) > 0});
      else if (byte) {
        Object.assign(glass, {at: 0, shift: 0, drawing: false});
        if (byte === 1) {
          glass.letters.fill(32);
          glass.forward = true;
        }
      }
    };
    const write = (byte: number) => {
      const {glass} = memory;
      works(BUSY);
      if (glass.drawing) glass.own[glass.at] = byte & 31;
      else {
        glass.letters[place(glass.at)] = byte;
        if (glass.follows) move(!glass.forward);
      }
      step(glass.forward ? 1 : -1);
    };
    const read = (letter: boolean): number => {
      const {glass} = memory;
      if (!letter) return (circuit.time < glass.until ? 0x80 : 0) | glass.at;
      const byte = glass.drawing ? glass.own[glass.at] : glass.letters[place(glass.at)];
      step(glass.forward ? 1 : -1);
      return byte;
    };

    // Each of these but E is held high inside, weakly: left open, RS says letter and RW says read.
    const held = (pin: number) => {
      b.resistor(b.pin(pin), vdd, 40e3);
      return pin;
    };
    const letter = chip.input(held(LCD.rs)), asks = chip.input(held(LCD.rw));
    const data = LCD.data.map(pin => chip.input(held(pin)));
    const outs = b.used(LCD.rw) ? LCD.data.map(pin => chip.output(pin, {ohms: 400, amps: 5e-3, delay: 0.16e-6})) : [];
    const show = (byte?: number) => outs.forEach((out, i) => out.drive(byte === undefined ? undefined : (byte >> i & 1) === 1));
    chip.input(LCD.e, high => {
      const {glass} = memory;
      if (asks.high) {
        if (!high) return show();
        // The first half of what's asked for, then the second.
        if (glass.wide) return show(read(letter.high));
        if (glass.half < 0) {
          const byte = read(letter.high);
          glass.half = byte & 15;
          return show(byte);
        }
        show(glass.half << 4);
        glass.half = -1;
        return;
      }
      if (high) return;
      let byte = data.reduce((sum, bit, i) => sum | (bit.high ? 1 << i : 0), 0);
      if (!glass.wide) {
        if (glass.half < 0) {
          glass.half = byte & 0xf0;
          return;
        }
        byte = glass.half | byte >> 4;
        glass.half = -1;
      }
      if (circuit.time < glass.until) return;
      if (letter.high) write(byte);
      else obey(byte);
    });

    const across = (volts: Volts) => chip.powered ? volts[vdd.node] - volts[vo.node] : 0;
    // The letter it shows at a place of its glass.
    const shown = (line: number, i: number) => memory.glass.letters[line * 40 + (i + memory.glass.shift) % 40];
    const dots = new Uint8Array(LETTERS * ACROSS * LINES * DOWN);
    b.screen("glass", LETTERS * ACROSS, LINES * DOWN, volts => {
      const {glass} = memory;
      const [meant, not] = [true, false].map(one => Math.round(255 * strengthOf(across(volts), glass.lines, one)));
      const dark = glass.blink && circuit.time % (2 * BLINK) > BLINK;
      dots.fill(0);
      for (let line = 0; line < glass.lines; line++) for (let i = 0; i < LETTERS; i++) {
        const code = shown(line, i);
        const rows = code < 16 ? glass.own.slice((code & 7) * DOWN, (code & 7) * DOWN + DOWN) : letterRows(code);
        const here = !glass.drawing && place(glass.at) === line * 40 + (i + glass.shift) % 40;
        for (let row = 0; row < DOWN; row++) {
          const bits = !glass.on ? 0 : here && (dark || (glass.line && row === DOWN - 1)) ? 31 : rows[row];
          for (let dot = 0; dot < ACROSS; dot++) dots[(line * DOWN + row) * LETTERS * ACROSS + i * ACROSS + dot] = bits >> 4 - dot & 1 ? meant : not;
        }
      }
      return {dots};
    }, "backlight");

    // The light behind the glass has two pins of its own, and most have a resistor on their back, for 5 V.
    const behind = b.inside();
    b.resistor(anode, behind, 100);
    const lamp = b.device(new Diode(behind, b.pin(LCD.k), {volts: 2.65, amps: 1e-3, n: 3, ohms: 6}));
    const amps = (volts: Volts) => lamp.current(0, volts);
    b.light("backlight", "#9fd0ff", amps, 0.018);
    b.limit("current", 0.04, amps, {where: "its backlight"});

    b.status(volts => {
      if (!chip.powered) return "no supply";
      const {glass} = memory;
      if (strengthOf(across(volts), 2, true) < 0.12) {
        return `too pale to read: its VO pin is at ${inVolts(volts[vo.node] - volts[vss.node])}, and about ${inVolts(Math.max(0, volts[vdd.node] - volts[vss.node] - 4.5))} is right`;
      }
      if (asks.high && !b.used(LCD.rw)) return "only reads, as nothing is on its RW pin: join that to GND";
      if (!glass.told || glass.lines === 1 && !glass.on) return "its top line shows blocks: needs a program to write on it";
      if (!glass.on) return "turned off by its program";
      const lines = Array.from({length: glass.lines}, (_, line) => Array.from({length: LETTERS}, (_, i) => letterText(shown(line, i))).join("").trimEnd());
      if (!lines.some(Boolean)) return "on, with nothing written on it";
      return `shows ${lines.map(line => `"${line}"`).join(" and ")}`;
    });
  },
  power: () => ({takes: [{plus: LCD.vdd, minus: LCD.vss, volts: 5, least: LCD.least, most: LCD.most}]}),
};
