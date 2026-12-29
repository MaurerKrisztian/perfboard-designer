import {Processor} from "../processor";
import {REGISTERS} from "./registers";

// Experimental processor for 32-bit boards. It runs RV32IMFD code with each board's timing
// and peripherals (chips.ts). The Arduino core and editor integration are still pending.
//
// It runs the way the AVR one does (avr/cpu.ts): the program is taken apart once, and one loop runs it. It
// has no I/O registers. What a program wants of its chip, it asks for with an ECALL: the machine does it
// (machine.ts), and the numbers are in the registers a function's are.
//
// Memory is one piece: nothing in the first page, so a pointer to nowhere is found out; the program from
// FLASH, which can only be read; the variables, the heap and the stack from RAM.

const enum Op {
  // What isn't an instruction, and the end of an interrupt.
  Bad, Leave, Li, Jal, Jump, Jalr, Jr, Beq, Bne, Blt, Bge, Bltu, Bgeu, Lb, Lh, Lw, Lbu, Lhu, Sb, Sh, Sw,
  Addi, Stack, Slti, Sltiu, Xori, Ori, Andi, Slli, Srli, Srai, Add, Sub, Sll, Slt, Sltu, Xor, Srl, Sra, Or, And,
  Mul, Mulh, Mulhsu, Mulhu, Div, Divu, Rem, Remu, Nop, Ecall, Ebreak, Clock, ClockHigh,
  Flw, Fsw, Fld, Fsd, MaddS, MsubS, NmsubS, NmaddS, MaddD, MsubD, NmsubD, NmaddD,
  AddS, SubS, MulS, DivS, SqrtS, SignS, SignNotS, SignXorS, MinS, MaxS, ToWordS, ToUnsignedS, MoveToX, ClassS, EqS, LtS, LeS, FromWordS, FromUnsignedS, MoveFromX, CopyS, NegS, AbsS,
  AddD, SubD, MulD, DivD, SqrtD, SignD, SignNotD, SignXorD, MinD, MaxD, ToWordD, ToUnsignedD, ClassD, EqD, LtD, LeD, FromWordD, FromUnsignedD, CopyD, NegD, AbsD, SFromD, DFromS,
}

/** Where a program is, and where what it can write to starts. */
export const FLASH = 0x1000;
export const RAM = 0x200000;
// Where an interrupt's function returns to: nothing is there, but going there is how it says it's done.
const LEAVE = 4;
// What an interrupt leaves on the stack: every register, and where the program was.
const FRAME = 400;
// How much longer it takes to get to one of the chip's registers than to its memory, in cycles.
const REACH = 10;

/** How many of its board's cycles things take. */
export interface Rv32Speed {
  // An instruction; and how many more a whole division, and one with a number of 32 or 64 bits that has a
  // point in it, takes.
  step: number;
  divide: number;
  single: number;
  double: number;
}

/** What went wrong, where it can't go on: what it was doing, and the address that was about. */
export type Fault = {kind: "read" | "write" | "jump" | "instruction" | "abort"; address: number; pc: number};

// The top half of the product of two whole numbers without a sign.
function highProduct(p: number, q: number): number {
  const pl = p & 0xffff, ph = p >>> 16, ql = q & 0xffff, qh = q >>> 16;
  const cross = ph * ql, other = pl * qh;
  const middle = (pl * ql >>> 16) + (cross & 0xffff) + (other & 0xffff);
  return ph * qh + (cross >>> 16) + (other >>> 16) + (middle >>> 16) | 0;
}

// To a whole number, the way an instruction says: to the nearest, an even one between two, toward zero,
// down, up, or to the nearest away from zero.
function round(value: number, way: number): number {
  switch (way) {
  case 1: return Math.trunc(value);
  case 2: return Math.floor(value);
  case 3: return Math.ceil(value);
  case 4: return Math.sign(value) * Math.floor(Math.abs(value) + 0.5);
  default: return Math.abs(value % 1) === 0.5 ? 2 * Math.round(value / 2) : Math.round(value);
  }
}
const toWord = (value: number, way: number) => value !== value ? 0 : Math.max(-0x80000000, Math.min(0x7fffffff, round(value, way)));
const toUnsigned = (value: number, way: number) => value !== value ? 0 : Math.max(0, Math.min(0xffffffff, round(value, way)));
const smaller = (p: number, q: number) => p !== p ? q : q !== q ? p : Math.min(p, q);
const larger = (p: number, q: number) => p !== p ? q : q !== q ? p : Math.max(p, q);
function classOf(value: number, least: number): number {
  if (value !== value) return 1 << 9;
  if (value === 0) return Object.is(value, -0) ? 1 << 3 : 1 << 4;
  const size = Math.abs(value) === Infinity ? 0 : Math.abs(value) >= least ? 1 : 2;
  return value < 0 ? 1 << size : 1 << 7 - size;
}

export class Rv32Cpu extends Processor {
  // The registers; the one after the last takes what's written to x0.
  readonly x = new Int32Array(33);
  // Those for numbers with a point in them, of 64 bits, or 32 in their lower half: each as the bits it is.
  readonly doubles = new Float64Array(32);
  readonly singles = new Float32Array(this.doubles.buffer);
  readonly bits = new Int32Array(this.doubles.buffer);
  // All of its memory, by the byte, the half word and the word.
  readonly bytes: Uint8Array;
  readonly halves: Uint16Array;
  readonly words: Int32Array;
  // Its program counter, in words.
  pc = FLASH >> 2;
  // How low the stack may go: below that is the heap. It's told once when it does.
  floor = RAM;
  /** The same for who goes on once the interrupt that's being seen to is left: it's on a stack of its own. */
  floorAfter = 0;
  onStack?: () => void;
  /** What an ECALL asks for: which is in x17, and what about in x10 and on, where the answer goes. */
  onCall: () => void = () => undefined;
  /** What's at the addresses of the chip's registers, a word each. None: nothing is. */
  registers?: {read(address: number): number; write(address: number, value: number): void};
  /** It can't go on: it's stopped, unless this starts it again. */
  onFault?: (fault: Fault) => void;
  // It has come to a stop.
  dead = false;
  // Whether interrupts are taken, the function that's called for each, and which are waiting.
  interruptible = false;
  handler = 0;
  readonly waiting = new Uint32Array(4);

  // The program taken apart, two numbers for each word of it: what it does with which registers, a byte
  // each, and the number that's in it.
  private readonly code: Int32Array;

  constructor(program: Uint8Array, readonly ram: number, readonly speed: Rv32Speed) {
    super();
    const buffer = new ArrayBuffer(RAM + ram);
    this.bytes = new Uint8Array(buffer);
    this.halves = new Uint16Array(buffer);
    this.words = new Int32Array(buffer);
    this.bytes.set(program.subarray(0, RAM - FLASH), FLASH);
    const count = (FLASH + program.length + 3 >> 2) + 1;
    this.code = new Int32Array(2 * count);
    this.code[LEAVE >> 1] = Op.Leave;
    for (let at = FLASH >> 2; at < count - 1; at++) this.decode(at, this.words[at]);
  }

  reset() {
    this.x.fill(0);
    this.doubles.fill(0);
    this.waiting.fill(0);
    this.pc = FLASH >> 2;
    this.asleep = this.dead = this.interruptible = false;
    this.handler = 0;
    this.floor = RAM;
    this.floorAfter = 0;
  }

  // --- Interrupts ---

  /** Asks for an interrupt, by its number up to 127, the lowest first. It waits until it's taken. */
  raise(number: number) {
    this.waiting[number >> 5] |= 1 << (number & 31);
    this.limit = 0;
  }

  /** Takes back one that waits. */
  forget(number: number) {
    this.waiting[number >> 5] &= ~(1 << (number & 31));
  }

  /** Stops until something wakes it: what it waits for, or an interrupt. */
  sleep() {
    this.asleep = true;
    this.limit = 0;
  }

  wake() {
    if (!this.dead) this.asleep = false;
  }

  protected interrupt() {
    const {waiting, x, words, bits} = this;
    if (!(waiting[0] || waiting[1] || waiting[2] || waiting[3]) || !this.interruptible || !this.handler || this.dead) return;
    this.asleep = false;
    const word = waiting.findIndex(Boolean), bit = 31 - Math.clz32(waiting[word] & -waiting[word]);
    waiting[word] &= ~(1 << bit);
    const sp = (x[2] & ~15) - FRAME;
    if (sp < RAM || sp + FRAME > RAM + this.ram) return this.fault("write", sp);
    const at = sp >> 2;
    words[at] = this.pc << 2;
    for (let i = 1; i < 32; i++) words[at + i] = x[i];
    for (let i = 0; i < 64; i++) words[at + 32 + i] = bits[i];
    x[1] = LEAVE;
    x[2] = sp;
    // Its function gets the number and where all that is, and says from where to go on: another task's, as
    // it may be, is on that one's stack.
    x[10] = word << 5 | bit;
    x[11] = sp;
    this.interruptible = false;
    this.pc = this.handler >> 2;
    this.cycles += 16 + 8 * this.speed.step;
    this.checkStack();
  }

  // Goes on from where the interrupt's function says.
  private leave() {
    const {x, words, bits} = this;
    const sp = x[10], at = sp >> 2;
    if (sp & 15 || sp < RAM || sp + FRAME > RAM + this.ram) return this.fault("read", sp);
    this.pc = words[at] >>> 2;
    for (let i = 1; i < 32; i++) x[i] = words[at + i];
    for (let i = 0; i < 64; i++) bits[i] = words[at + 32 + i];
    if (this.floorAfter) this.floor = this.floorAfter;
    this.floorAfter = 0;
    this.interruptible = true;
    this.cycles += 16 + 8 * this.speed.step;
    this.limit = 0;
  }

  // --- When something is wrong ---

  fault(kind: Fault["kind"], address: number) {
    this.limit = 0;
    this.dead = this.asleep = true;
    this.onFault?.({kind, address: address >>> 0, pc: this.pc - 1 << 2});
  }

  private checkStack() {
    if (this.x[2] >= this.floor) return;
    this.floor = -Infinity;
    this.onStack?.();
  }

  // An address that isn't a multiple of what's read there, that's one of the chip's registers, or that isn't in
  // its memory.
  private load(at: number, size: number): number {
    if (this.registers && at >= REGISTERS) {
      this.cycles += REACH;
      return this.registers.read(at & ~3) >>> 8 * (at & 3);
    }
    if (at < FLASH || at + size > RAM + this.ram) {
      this.fault("read", at);
      return 0;
    }
    let value = 0;
    for (let i = 0; i < size; i++) value |= this.bytes[at + i] << 8 * i;
    return value;
  }

  private store(at: number, size: number, value: number) {
    if (this.registers && at >= REGISTERS) {
      this.cycles += REACH;
      return this.registers.write(at & ~3, value << 8 * (at & 3));
    }
    if (at < RAM || at + size > RAM + this.ram) return this.fault("write", at);
    for (let i = 0; i < size; i++) this.bytes[at + i] = value >> 8 * i;
  }

  // --- Running ---

  protected execute() {
    const {code, x, doubles, singles, bits, bytes, halves, words, ram, speed: {step, divide, single, double}} = this;
    const readable = RAM + ram - FLASH, count = code.length / 2;
    let {pc, cycles, limit} = this;
    while (cycles < limit) {
      const word = code[2 * pc], m = code[2 * pc + 1];
      const op = word & 255, a = word >> 8 & 63, b = word >> 16 & 63, c = word >>> 24;
      pc++;
      cycles += step;
      switch (op) {
      case Op.Li: x[a] = m; break;
      case Op.Addi: x[a] = x[b] + m | 0; break;
      case Op.Stack:
        x[2] = x[2] + m | 0;
        if (x[2] < this.floor) {
          this.pc = pc;
          this.checkStack();
        }
        break;
      case Op.Slti: x[a] = x[b] < m ? 1 : 0; break;
      case Op.Sltiu: x[a] = x[b] >>> 0 < m >>> 0 ? 1 : 0; break;
      case Op.Xori: x[a] = x[b] ^ m; break;
      case Op.Ori: x[a] = x[b] | m; break;
      case Op.Andi: x[a] = x[b] & m; break;
      case Op.Slli: x[a] = x[b] << m; break;
      case Op.Srli: x[a] = x[b] >>> m; break;
      case Op.Srai: x[a] = x[b] >> m; break;
      case Op.Add: x[a] = x[b] + x[c] | 0; break;
      case Op.Sub: x[a] = x[b] - x[c] | 0; break;
      case Op.Sll: x[a] = x[b] << x[c]; break;
      case Op.Slt: x[a] = x[b] < x[c] ? 1 : 0; break;
      case Op.Sltu: x[a] = x[b] >>> 0 < x[c] >>> 0 ? 1 : 0; break;
      case Op.Xor: x[a] = x[b] ^ x[c]; break;
      case Op.Srl: x[a] = x[b] >>> x[c]; break;
      case Op.Sra: x[a] = x[b] >> x[c]; break;
      case Op.Or: x[a] = x[b] | x[c]; break;
      case Op.And: x[a] = x[b] & x[c]; break;

      // --- Going elsewhere ---
      case Op.Beq: if (x[b] === x[c]) pc = m; break;
      case Op.Bne: if (x[b] !== x[c]) pc = m; break;
      case Op.Blt: if (x[b] < x[c]) pc = m; break;
      case Op.Bge: if (x[b] >= x[c]) pc = m; break;
      case Op.Bltu: if (x[b] >>> 0 < x[c] >>> 0) pc = m; break;
      case Op.Bgeu: if (x[b] >>> 0 >= x[c] >>> 0) pc = m; break;
      case Op.Jump: pc = m; break;
      case Op.Jal:
        x[a] = pc << 2;
        pc = m;
        break;
      case Op.Jalr: case Op.Jr: {
        const to = x[b] + m >>> 2;
        if (op === Op.Jalr) x[a] = pc << 2;
        if (to >= count) {
          this.pc = pc;
          this.fault("jump", to << 2);
          limit = 0;
        } else pc = to;
        break;
      }

      // --- Memory ---
      case Op.Lw: {
        const at = x[b] + m | 0;
        if ((at & 3) === 0 && at - FLASH >>> 0 < readable) x[a] = words[at >> 2];
        else {
          this.pc = pc;
          this.cycles = cycles;
          x[a] = this.load(at >>> 0, 4);
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.Lbu: case Op.Lb: {
        const at = x[b] + m | 0;
        if (at - FLASH >>> 0 < readable) x[a] = op === Op.Lbu ? bytes[at] : bytes[at] << 24 >> 24;
        else {
          this.pc = pc;
          this.cycles = cycles;
          const value = this.load(at >>> 0, 1);
          x[a] = op === Op.Lbu ? value & 255 : value << 24 >> 24;
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.Lhu: case Op.Lh: {
        const at = x[b] + m | 0;
        let value = 0;
        if ((at & 1) === 0 && at - FLASH >>> 0 < readable) value = halves[at >> 1];
        else {
          this.pc = pc;
          this.cycles = cycles;
          value = this.load(at >>> 0, 2) & 0xffff;
          ({cycles, limit} = this);
        }
        x[a] = op === Op.Lhu ? value : value << 16 >> 16;
        break;
      }
      case Op.Sw: {
        const at = x[b] + m | 0;
        if ((at & 3) === 0 && at - RAM >>> 0 < ram) words[at >> 2] = x[c];
        else {
          this.pc = pc;
          this.cycles = cycles;
          this.store(at >>> 0, 4, x[c]);
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.Sb: {
        const at = x[b] + m | 0;
        if (at - RAM >>> 0 < ram) bytes[at] = x[c];
        else {
          this.pc = pc;
          this.cycles = cycles;
          this.store(at >>> 0, 1, x[c] & 255);
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.Sh: {
        const at = x[b] + m | 0;
        if ((at & 1) === 0 && at - RAM >>> 0 < ram) halves[at >> 1] = x[c];
        else {
          this.pc = pc;
          this.cycles = cycles;
          this.store(at >>> 0, 2, x[c] & 0xffff);
          ({cycles, limit} = this);
        }
        break;
      }

      // --- Products and divisions: by nothing it's nothing, as the chips have it ---
      case Op.Mul: x[a] = Math.imul(x[b], x[c]); break;
      case Op.Mulhu: x[a] = highProduct(x[b], x[c]); break;
      case Op.Mulh: {
        const p = x[b], q = x[c];
        x[a] = highProduct(p, q) - (p < 0 ? q : 0) - (q < 0 ? p : 0) | 0;
        break;
      }
      case Op.Mulhsu: {
        const p = x[b], q = x[c];
        x[a] = highProduct(p, q) - (p < 0 ? q : 0) | 0;
        break;
      }
      case Op.Div: x[a] = x[c] === 0 ? 0 : x[b] / x[c] | 0; cycles += divide; break;
      case Op.Divu: x[a] = x[c] === 0 ? 0 : (x[b] >>> 0) / (x[c] >>> 0) | 0; cycles += divide; break;
      case Op.Rem: x[a] = x[c] === 0 ? x[b] : x[b] % x[c] | 0; cycles += divide; break;
      case Op.Remu: x[a] = x[c] === 0 ? x[b] : (x[b] >>> 0) % (x[c] >>> 0) | 0; cycles += divide; break;

      // --- What only the machine can do ---
      case Op.Nop: break;
      case Op.Ecall:
        this.pc = pc;
        this.cycles = cycles;
        this.onCall();
        ({pc, cycles, limit} = this);
        break;
      case Op.Leave:
        this.cycles = cycles;
        this.pc = pc;
        this.leave();
        ({pc, cycles, limit} = this);
        break;
      case Op.Ebreak:
        this.pc = pc;
        this.fault("abort", pc - 1 << 2);
        limit = 0;
        break;
      case Op.Clock: x[a] = cycles; break;
      case Op.ClockHigh: x[a] = cycles / 0x100000000; break;

      // --- Numbers with a point in them ---
      case Op.Flw: {
        const at = x[b] + m | 0;
        if ((at & 3) === 0 && at - FLASH >>> 0 < readable) bits[a] = words[at >> 2];
        else {
          this.pc = pc;
          this.cycles = cycles;
          bits[a] = this.load(at >>> 0, 4);
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.Fsw: {
        const at = x[b] + m | 0;
        if ((at & 3) === 0 && at - RAM >>> 0 < ram) words[at >> 2] = bits[c];
        else {
          this.pc = pc;
          this.cycles = cycles;
          this.store(at >>> 0, 4, bits[c]);
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.Fld: {
        const at = x[b] + m | 0, to = a << 1;
        if ((at & 3) === 0 && at - FLASH >>> 0 < readable - 4) {
          bits[to] = words[at >> 2];
          bits[to + 1] = words[(at >> 2) + 1];
        } else {
          this.pc = pc;
          this.cycles = cycles;
          bits[to] = this.load(at >>> 0, 4);
          bits[to + 1] = this.load((at >>> 0) + 4, 4);
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.Fsd: {
        const at = x[b] + m | 0, from = c << 1;
        if ((at & 3) === 0 && at - RAM >>> 0 < ram - 4) {
          words[at >> 2] = bits[from];
          words[(at >> 2) + 1] = bits[from + 1];
        } else {
          this.pc = pc;
          this.cycles = cycles;
          this.store(at >>> 0, 4, bits[from]);
          this.store((at >>> 0) + 4, 4, bits[from + 1]);
          ({cycles, limit} = this);
        }
        break;
      }
      case Op.AddS: singles[a] = singles[b] + singles[c]; cycles += single; break;
      case Op.SubS: singles[a] = singles[b] - singles[c]; cycles += single; break;
      case Op.MulS: singles[a] = singles[b] * singles[c]; cycles += single; break;
      case Op.DivS: singles[a] = singles[b] / singles[c]; cycles += 2 * single + 6; break;
      case Op.SqrtS: singles[a] = Math.sqrt(singles[b]); cycles += 2 * single + 6; break;
      case Op.MaddS: singles[a] = singles[b] * singles[c] + singles[m]; cycles += 2 * single; break;
      case Op.MsubS: singles[a] = singles[b] * singles[c] - singles[m]; cycles += 2 * single; break;
      case Op.NmsubS: singles[a] = singles[m] - singles[b] * singles[c]; cycles += 2 * single; break;
      case Op.NmaddS: singles[a] = -(singles[b] * singles[c]) - singles[m]; cycles += 2 * single; break;
      case Op.CopyS: bits[a] = bits[b]; break;
      case Op.NegS: bits[a] = bits[b] ^ 0x80000000; break;
      case Op.AbsS: bits[a] = bits[b] & 0x7fffffff; break;
      case Op.SignS: bits[a] = bits[b] & 0x7fffffff | bits[c] & 0x80000000; break;
      case Op.SignNotS: bits[a] = bits[b] & 0x7fffffff | ~bits[c] & 0x80000000; break;
      case Op.SignXorS: bits[a] = bits[b] ^ bits[c] & 0x80000000; break;
      case Op.MinS: singles[a] = smaller(singles[b], singles[c]); cycles += single; break;
      case Op.MaxS: singles[a] = larger(singles[b], singles[c]); cycles += single; break;
      case Op.EqS: x[a] = singles[b] === singles[c] ? 1 : 0; cycles += single; break;
      case Op.LtS: x[a] = singles[b] < singles[c] ? 1 : 0; cycles += single; break;
      case Op.LeS: x[a] = singles[b] <= singles[c] ? 1 : 0; cycles += single; break;
      case Op.ToWordS: x[a] = toWord(singles[b], m); cycles += single; break;
      case Op.ToUnsignedS: x[a] = toUnsigned(singles[b], m); cycles += single; break;
      case Op.FromWordS: singles[a] = x[b]; cycles += single; break;
      case Op.FromUnsignedS: singles[a] = x[b] >>> 0; cycles += single; break;
      case Op.MoveToX: x[a] = bits[b]; break;
      case Op.MoveFromX: bits[a] = x[b]; break;
      case Op.ClassS: x[a] = classOf(singles[b], 1.1754943508222875e-38); break;
      case Op.SFromD: singles[a] = doubles[b]; cycles += single; break;
      case Op.DFromS: doubles[a] = singles[b]; cycles += single; break;

      case Op.AddD: doubles[a] = doubles[b] + doubles[c]; cycles += double; break;
      case Op.SubD: doubles[a] = doubles[b] - doubles[c]; cycles += double; break;
      case Op.MulD: doubles[a] = doubles[b] * doubles[c]; cycles += double; break;
      case Op.DivD: doubles[a] = doubles[b] / doubles[c]; cycles += 3 * double + 12; break;
      case Op.SqrtD: doubles[a] = Math.sqrt(doubles[b]); cycles += 3 * double + 12; break;
      case Op.MaddD: doubles[a] = doubles[b] * doubles[c] + doubles[m]; cycles += 2 * double; break;
      case Op.MsubD: doubles[a] = doubles[b] * doubles[c] - doubles[m]; cycles += 2 * double; break;
      case Op.NmsubD: doubles[a] = doubles[m] - doubles[b] * doubles[c]; cycles += 2 * double; break;
      case Op.NmaddD: doubles[a] = -(doubles[b] * doubles[c]) - doubles[m]; cycles += 2 * double; break;
      case Op.CopyD: case Op.NegD: case Op.AbsD: {
        const to = a << 1, from = b << 1, high = bits[from + 1];
        bits[to] = bits[from];
        bits[to + 1] = op === Op.CopyD ? high : op === Op.NegD ? high ^ 0x80000000 : high & 0x7fffffff;
        break;
      }
      case Op.SignD: case Op.SignNotD: case Op.SignXorD: {
        const to = a << 1, from = b << 1, sign = bits[(c << 1) + 1] & 0x80000000, high = bits[from + 1];
        bits[to] = bits[from];
        bits[to + 1] = op === Op.SignXorD ? high ^ sign : high & 0x7fffffff | (op === Op.SignD ? sign : ~sign & 0x80000000);
        break;
      }
      case Op.MinD: doubles[a] = smaller(doubles[b], doubles[c]); cycles += double; break;
      case Op.MaxD: doubles[a] = larger(doubles[b], doubles[c]); cycles += double; break;
      case Op.EqD: x[a] = doubles[b] === doubles[c] ? 1 : 0; cycles += double; break;
      case Op.LtD: x[a] = doubles[b] < doubles[c] ? 1 : 0; cycles += double; break;
      case Op.LeD: x[a] = doubles[b] <= doubles[c] ? 1 : 0; cycles += double; break;
      case Op.ToWordD: x[a] = toWord(doubles[b], m); cycles += double; break;
      case Op.ToUnsignedD: x[a] = toUnsigned(doubles[b], m); cycles += double; break;
      case Op.FromWordD: doubles[a] = x[b]; cycles += double; break;
      case Op.FromUnsignedD: doubles[a] = x[b] >>> 0; cycles += double; break;
      case Op.ClassD: x[a] = classOf(doubles[b], 2.2250738585072014e-308); break;

      default:
        this.pc = pc;
        this.fault(pc <= FLASH >> 2 ? "jump" : "instruction", pc - 1 << 2);
        limit = 0;
      }
    }
    this.pc = pc;
    this.cycles = cycles;
  }

  // --- Taking the program apart ---

  private decode(at: number, word: number) {
    const rd = word >> 7 & 31, kind = word >> 12 & 7, rs1 = word >> 15 & 31, rs2 = word >> 20 & 31, top = word >>> 25;
    const immediate = word >> 20, link = rd || 32;
    const set = (op: Op, a = 0, b = 0, c = 0, m = 0) => {
      this.code[2 * at] = op | a << 8 | b << 16 | c << 24;
      this.code[2 * at + 1] = m;
    };
    switch (word & 127) {
    case 0x37: return set(Op.Li, link, 0, 0, word & 0xfffff000);
    case 0x17: return set(Op.Li, link, 0, 0, (at << 2) + (word & 0xfffff000));
    case 0x6f: {
      const offset = word >> 31 << 20 | word & 0xff000 | (word >> 20 & 1) << 11 | (word >> 21 & 0x3ff) << 1;
      return set(rd ? Op.Jal : Op.Jump, link, 0, 0, at + (offset >> 2));
    }
    case 0x67: return set(rd ? Op.Jalr : Op.Jr, link, rs1, 0, immediate);
    case 0x63: {
      const offset = word >> 31 << 12 | (word >> 7 & 1) << 11 | (word >> 25 & 63) << 5 | (word >> 8 & 15) << 1;
      const op = [Op.Beq, Op.Bne, Op.Bad, Op.Bad, Op.Blt, Op.Bge, Op.Bltu, Op.Bgeu][kind];
      return set(op, 0, rs1, rs2, at + (offset >> 2));
    }
    case 0x03: return set([Op.Lb, Op.Lh, Op.Lw, Op.Bad, Op.Lbu, Op.Lhu, Op.Bad, Op.Bad][kind], link, rs1, 0, immediate);
    case 0x23: return set([Op.Sb, Op.Sh, Op.Sw][kind] ?? Op.Bad, 0, rs1, rs2, word >> 25 << 5 | rd);
    case 0x13: {
      if (!rd) return set(Op.Nop);
      if (kind === 1) return set(Op.Slli, rd, rs1, 0, rs2);
      if (kind === 5) return set(top & 32 ? Op.Srai : Op.Srli, rd, rs1, 0, rs2);
      if (kind === 0 && !rs1) return set(Op.Li, rd, 0, 0, immediate);
      if (kind === 0 && rd === 2 && rs1 === 2) return set(Op.Stack, 2, 2, 0, immediate);
      return set([Op.Addi, Op.Bad, Op.Slti, Op.Sltiu, Op.Xori, Op.Bad, Op.Ori, Op.Andi][kind], rd, rs1, 0, immediate);
    }
    case 0x33: {
      const op = top === 1 ? [Op.Mul, Op.Mulh, Op.Mulhsu, Op.Mulhu, Op.Div, Op.Divu, Op.Rem, Op.Remu][kind]
        : top === 32 ? kind === 0 ? Op.Sub : kind === 5 ? Op.Sra : Op.Bad
          : top === 0 ? [Op.Add, Op.Sll, Op.Slt, Op.Sltu, Op.Xor, Op.Srl, Op.Or, Op.And][kind] : Op.Bad;
      return set(op, link, rs1, rs2);
    }
    case 0x0f: return set(Op.Nop);
    case 0x73: {
      if (kind === 0) return set(immediate === 0 ? Op.Ecall : immediate === 1 ? Op.Ebreak : immediate === 0x105 ? Op.Nop : Op.Bad);
      // How long it has run, in cycles; and what the last operations were like, which it doesn't keep.
      const register = immediate & 0xfff;
      if (register === 0xc00 || register === 0xc01 || register === 0xc02) return set(Op.Clock, link);
      if (register === 0xc80 || register === 0xc81 || register === 0xc82) return set(Op.ClockHigh, link);
      return register >= 1 && register <= 3 ? set(Op.Li, link) : set(Op.Bad);
    }
    case 0x07: return kind === 2 ? set(Op.Flw, 2 * rd, rs1, 0, immediate) : set(kind === 3 ? Op.Fld : Op.Bad, rd, rs1, 0, immediate);
    case 0x27: return kind === 2 ? set(Op.Fsw, 0, rs1, 2 * rs2, word >> 25 << 5 | rd) : set(kind === 3 ? Op.Fsd : Op.Bad, 0, rs1, rs2, word >> 25 << 5 | rd);
    case 0x43: case 0x47: case 0x4b: case 0x4f: {
      const which = (word & 127) - 0x43 >> 2, wide = top & 3, rs3 = word >>> 27;
      return wide === 0 ? set([Op.MaddS, Op.MsubS, Op.NmsubS, Op.NmaddS][which], 2 * rd, 2 * rs1, 2 * rs2, 2 * rs3)
        : set(wide === 1 ? [Op.MaddD, Op.MsubD, Op.NmsubD, Op.NmaddD][which] : Op.Bad, rd, rs1, rs2, rs3);
    }
    case 0x53: return top & 2 ? set(Op.Bad) : top & 1 ? this.decodeDouble(set, top, rd, kind, rs1, rs2) : this.decodeSingle(set, top, rd, kind, rs1, rs2);
    default: return set(Op.Bad);
    }
  }

  private decodeSingle(set: (op: Op, a?: number, b?: number, c?: number, m?: number) => void, top: number, rd: number, kind: number, rs1: number, rs2: number) {
    const link = rd || 32, [a, b, c] = [2 * rd, 2 * rs1, 2 * rs2];
    switch (top) {
    case 0x00: return set(Op.AddS, a, b, c);
    case 0x04: return set(Op.SubS, a, b, c);
    case 0x08: return set(Op.MulS, a, b, c);
    case 0x0c: return set(Op.DivS, a, b, c);
    case 0x2c: return set(Op.SqrtS, a, b);
    case 0x10: return set((rs1 === rs2 ? [Op.CopyS, Op.NegS, Op.AbsS] : [Op.SignS, Op.SignNotS, Op.SignXorS])[kind] ?? Op.Bad, a, b, c);
    case 0x14: return set(kind ? Op.MaxS : Op.MinS, a, b, c);
    case 0x20: return set(Op.SFromD, a, rs1);
    case 0x60: return set(rs2 ? Op.ToUnsignedS : Op.ToWordS, link, b, 0, kind);
    case 0x70: return set(kind ? Op.ClassS : Op.MoveToX, link, b);
    case 0x50: return set([Op.LeS, Op.LtS, Op.EqS][kind] ?? Op.Bad, link, b, c);
    case 0x68: return set(rs2 ? Op.FromUnsignedS : Op.FromWordS, a, rs1);
    case 0x78: return set(Op.MoveFromX, a, rs1);
    default: return set(Op.Bad);
    }
  }

  private decodeDouble(set: (op: Op, a?: number, b?: number, c?: number, m?: number) => void, top: number, rd: number, kind: number, rs1: number, rs2: number) {
    const link = rd || 32;
    switch (top) {
    case 0x01: return set(Op.AddD, rd, rs1, rs2);
    case 0x05: return set(Op.SubD, rd, rs1, rs2);
    case 0x09: return set(Op.MulD, rd, rs1, rs2);
    case 0x0d: return set(Op.DivD, rd, rs1, rs2);
    case 0x2d: return set(Op.SqrtD, rd, rs1);
    case 0x11: return set((rs1 === rs2 ? [Op.CopyD, Op.NegD, Op.AbsD] : [Op.SignD, Op.SignNotD, Op.SignXorD])[kind] ?? Op.Bad, rd, rs1, rs2);
    case 0x15: return set(kind ? Op.MaxD : Op.MinD, rd, rs1, rs2);
    case 0x21: return set(Op.DFromS, rd, 2 * rs1);
    case 0x61: return set(rs2 ? Op.ToUnsignedD : Op.ToWordD, link, rs1, 0, kind);
    case 0x71: return set(kind ? Op.ClassD : Op.Bad, link, rs1);
    case 0x51: return set([Op.LeD, Op.LtD, Op.EqD][kind] ?? Op.Bad, link, rs1, rs2);
    case 0x69: return set(rs2 ? Op.FromUnsignedD : Op.FromWordD, rd, rs1);
    default: return set(Op.Bad);
    }
  }
}
