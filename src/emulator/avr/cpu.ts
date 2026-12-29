import {Processor} from "../processor";

// Atmel's AVR processor, the one in an Arduino Uno, Nano or Micro and in ATtiny and ATmega chips: it runs
// a compiled program just as the chip does, instruction by instruction and cycle by cycle.
//
// What makes it quick: the program is taken apart once, when it's loaded, into an operation and its
// operands for each word, and one loop runs those with the cycle count, the status register and the
// program counter in local variables. Everything else about the chip hangs off that loop: reading or
// writing an I/O register that does something calls the hook its peripheral has there. When the loop
// comes out for the rest is in processor.ts.
//
// Addresses are the data space's: the 32 registers, the I/O registers from 0x20, the memory after them.

const enum Op {
  Nop, Wrap, Movw, Muls, Mulsu, Fmul, Fmuls, Fmulsu, Cpc, Sbc, Add, Cpse, Cp, Sub, Adc, And, Eor, Or, Mov,
  Cpi, Sbci, Subi, Ori, Andi, LddZ, LddY, StdZ, StdY, Lds, Sts, LdZinc, LdZdec, LdYinc, LdYdec, LdX, LdXinc, LdXdec,
  StZinc, StZdec, StYinc, StYdec, StX, StXinc, StXdec, Lpm, LpmInc, Elpm, ElpmInc, Push, Pop,
  Com, Neg, Swap, Inc, Asr, Lsr, Ror, Dec, Bset, Bclr, Sei, Ret, Reti, Sleep, Break, Wdr, Ijmp, Eijmp, Icall, Eicall,
  Jmp, Here, Call, Rjmp, Rcall, Adiw, Sbiw, Cbi, Sbi, Sbic, Sbis, Mul, In, InSreg, InSpl, InSph, Out, OutSreg, OutSpl, OutSph,
  Ldi, Brbs, Brbc, Bld, Bst, Sbrc, Sbrs,
}

const C = 1, Z = 2, N = 4, V = 8, S = 16, H = 32, T = 64, I = 128;

const SPL = 0x5d, SPH = 0x5e, SREG = 0x5f;

// The flags after a logic operation, by its result: Z, N, and S as N, with V off.
const LOGIC = Uint8Array.from({length: 256}, (_, r) => (r === 0 ? Z : 0) | (r & 128 ? N | S : 0));
// After counting up and down by one, which goes over at 0x80 and at 0x7f.
const INCREMENT = LOGIC.map((flags, r) => r === 0x80 ? N | V : flags);
const DECREMENT = LOGIC.map((flags, r) => r === 0x7f ? V | S : flags);

/** Reads an I/O register that isn't just a place in memory. */
export type Reader = () => number;
/** Writes one: `mask` says which bits, as an instruction that sets one bit touches no other. */
export type Writer = (value: number, mask: number) => void;

export interface AvrMemory {
  // How much program it holds, in bytes: a power of two.
  flash: number;
  // Where its memory starts and how much there is.
  ramStart: number;
  ram: number;
  // How many words each interrupt vector takes: 1 in chips with up to 8 KB, 2 in the rest.
  vectorWords: 1 | 2;
}

export class AvrCpu extends Processor {
  // Registers, I/O and memory: as long as an address can say, so none is out of bounds.
  readonly data = new Uint8Array(0x10000);
  readonly flash: Uint8Array;
  // The program counter, in words.
  pc = 0;
  sreg = 0;
  sp: number;
  // It ran on past the end of its program, all the way round to the start.
  strayed = false;
  // The lowest its stack has reached.
  lowestStack: number;

  readonly readers: (Reader | undefined)[] = [];
  readonly writers: (Writer | undefined)[] = [];
  /** What a BREAK instruction does: `call` is the register the MOV after it names, which is how the
   *  Arduino core made for the simulator says things to it (src/arduino/README.md), with a number in R24
   *  and R25, where it finds the answer. A chip takes both for doing nothing. */
  onBreak?: (call: number, value: number) => number | void;
  onWatchdogReset?: () => void;

  private readonly ops: Uint8Array;
  private readonly a: Uint8Array;
  private readonly b: Int32Array;
  // The interrupts asked for, a bit each by vector number, and what tells their peripheral it's been taken.
  private readonly asked = new Uint32Array(2);
  private readonly taken: (((vector: number) => void) | undefined)[] = [];
  // Whether a return address takes three bytes: in chips with more than 128 KB.
  private readonly wide: boolean;

  constructor(readonly memory: AvrMemory, program: Uint8Array) {
    super();
    const words = memory.flash >> 1;
    this.wide = words > 0x10000;
    this.flash = new Uint8Array(memory.flash).fill(0xff);
    this.flash.set(program.subarray(0, memory.flash));
    this.ops = new Uint8Array(words + 1);
    this.a = new Uint8Array(words + 1);
    this.b = new Int32Array(words + 1);
    for (let at = 0; at < words; at++) this.decode(at, words - 1);
    // Past the last word it goes on from the first.
    this.ops[words] = Op.Wrap;
    this.sp = this.lowestStack = memory.ramStart + memory.ram - 1;
    this.readers[SPL] = () => this.sp & 255;
    this.readers[SPH] = () => this.sp >> 8;
    this.readers[SREG] = () => this.sreg;
    this.writers[SPL] = value => { this.sp = (this.sp & 0xff00) | value; };
    this.writers[SPH] = value => { this.sp = (this.sp & 0xff) | value << 8; };
    this.writers[SREG] = (value, mask) => {
      this.sreg = (this.sreg & ~mask) | (value & mask);
      this.limit = Math.min(this.limit, this.cycles + 1);
    };
  }

  // --- What its peripherals need ---

  /** Says what to do when an interrupt is taken: most clear the flag that asked for it. */
  onInterrupt(vector: number, taken: (vector: number) => void) {
    this.taken[vector] = taken;
  }

  /** Asks for an interrupt, or no longer does. */
  ask(vector: number, on: boolean) {
    const word = vector >> 5, bit = 1 << (vector & 31);
    if (on) {
      this.asked[word] |= bit;
      this.limit = 0;
    } else this.asked[word] &= ~bit;
  }

  // --- Running ---

  reset() {
    this.data.fill(0, 0, this.memory.ramStart);
    this.pc = 0;
    this.sreg = 0;
    this.sp = this.memory.ramStart + this.memory.ram - 1;
    this.asleep = false;
    this.asked.fill(0);
  }

  protected interrupt() {
    const [low, high] = this.asked;
    if (!(low || high) || !(this.sreg & I || this.asleep)) return;
    this.asleep = false;
    if (!(this.sreg & I)) return;
    const vector = low ? 31 - Math.clz32(low & -low) : 63 - Math.clz32(high & -high);
    this.pushPc(this.pc);
    this.sreg &= ~I;
    this.pc = vector * this.memory.vectorWords;
    this.cycles += this.wide ? 5 : 4;
    const taken = this.taken[vector];
    if (taken) taken(vector);
    else this.ask(vector, false);
  }

  private pushPc(pc: number) {
    const {data} = this;
    data[this.sp--] = pc & 255;
    data[this.sp--] = pc >> 8 & 255;
    if (this.wide) data[this.sp--] = pc >> 16;
    this.sp &= 0xffff;
  }

  // Reads or writes below its memory: a register, or an I/O register that may do something.
  private read(address: number): number {
    const reader = this.readers[address];
    return reader ? reader() : this.data[address];
  }

  private write(address: number, value: number, mask = 255) {
    const writer = this.writers[address];
    if (writer) writer(value, mask);
    else this.data[address] = (this.data[address] & ~mask) | (value & mask);
  }

  protected execute() {
    const {ops, a, b, data, flash, wide, memory: {ramStart}} = this;
    const pcMask = (flash.length >> 1) - 1;
    const extra = wide ? 1 : 0;
    let {pc, sreg, cycles, sp, limit} = this;
    while (cycles < limit) {
      const x = a[pc], y = b[pc];
      switch (ops[pc++]) {
      case Op.Nop: cycles++; break;
      case Op.Wrap:
        pc = 0;
        this.strayed = true;
        break;

      // --- Between registers ---
      case Op.Movw:
        data[x] = data[y];
        data[x + 1] = data[y + 1];
        cycles++;
        break;
      case Op.Mov: data[x] = data[y]; cycles++; break;
      case Op.Ldi: data[x] = y; cycles++; break;
      case Op.Add: case Op.Adc: {
        const d = data[x], s = data[y];
        const sum = d + s + (ops[pc - 1] === Op.Adc ? sreg & C : 0);
        const r = sum & 255, n = r >> 7, v = ((d ^ r) & (s ^ r)) >> 7;
        data[x] = r;
        sreg = (sreg & (T | I)) | sum >> 8 | (r === 0 ? Z : 0) | n << 2 | v << 3 | (n ^ v) << 4 | (((d & s) | ((d | s) & ~r)) & 8) << 2;
        cycles++;
        break;
      }
      case Op.Sub: case Op.Subi: case Op.Cp: case Op.Cpi: {
        const op = ops[pc - 1];
        const d = data[x], s = op === Op.Sub || op === Op.Cp ? data[y] : y;
        const rest = d - s, r = rest & 255, n = r >> 7, v = ((d ^ s) & (d ^ r)) >> 7;
        if (op === Op.Sub || op === Op.Subi) data[x] = r;
        sreg = (sreg & (T | I)) | (rest >> 8 & 1) | (r === 0 ? Z : 0) | n << 2 | v << 3 | (n ^ v) << 4 | (((~d & s) | (s & r) | (r & ~d)) & 8) << 2;
        cycles++;
        break;
      }
      case Op.Sbc: case Op.Sbci: case Op.Cpc: {
        const op = ops[pc - 1];
        const d = data[x], s = op === Op.Sbci ? y : data[y];
        const rest = d - s - (sreg & C), r = rest & 255, n = r >> 7, v = ((d ^ s) & (d ^ r)) >> 7;
        if (op !== Op.Cpc) data[x] = r;
        // Zero only if it was so far too: these go on from the bytes below.
        sreg = (sreg & (T | I)) | (rest >> 8 & 1) | (r === 0 ? sreg & Z : 0) | n << 2 | v << 3 | (n ^ v) << 4 | (((~d & s) | (s & r) | (r & ~d)) & 8) << 2;
        cycles++;
        break;
      }
      case Op.And: sreg = (sreg & (T | I | H | C)) | LOGIC[data[x] &= data[y]]; cycles++; break;
      case Op.Andi: sreg = (sreg & (T | I | H | C)) | LOGIC[data[x] &= y]; cycles++; break;
      case Op.Or: sreg = (sreg & (T | I | H | C)) | LOGIC[data[x] |= data[y]]; cycles++; break;
      case Op.Ori: sreg = (sreg & (T | I | H | C)) | LOGIC[data[x] |= y]; cycles++; break;
      case Op.Eor: sreg = (sreg & (T | I | H | C)) | LOGIC[data[x] ^= data[y]]; cycles++; break;
      case Op.Com: sreg = (sreg & (T | I | H)) | C | LOGIC[data[x] ^= 255]; cycles++; break;
      case Op.Neg: {
        const d = data[x], r = -d & 255;
        data[x] = r;
        sreg = (sreg & (T | I)) | (r === 0 ? Z : C) | (r & 128 ? r === 128 ? N | V : N | S : 0) | ((r | d) & 8) << 2;
        cycles++;
        break;
      }
      case Op.Inc: sreg = (sreg & (T | I | H | C)) | INCREMENT[++data[x] & 255]; cycles++; break;
      case Op.Dec: sreg = (sreg & (T | I | H | C)) | DECREMENT[--data[x] & 255]; cycles++; break;
      case Op.Swap: data[x] = data[x] << 4 | data[x] >> 4; cycles++; break;
      case Op.Asr: case Op.Lsr: case Op.Ror: {
        const d = data[x], c = d & 1, op = ops[pc - 1];
        const r = d >> 1 | (op === Op.Asr ? d & 128 : op === Op.Ror ? (sreg & C) << 7 : 0);
        const n = r >> 7;
        data[x] = r;
        sreg = (sreg & (T | I | H)) | c | (r === 0 ? Z : 0) | n << 2 | (n ^ c) << 3 | c << 4;
        cycles++;
        break;
      }
      case Op.Adiw: {
        const d = data[x] | data[x + 1] << 8, r = (d + y) & 0xffff;
        data[x] = r;
        data[x + 1] = r >> 8;
        const n = r >> 15, v = (~d & r) >> 15 & 1;
        sreg = (sreg & (T | I | H)) | (d & ~r) >> 15 & 1 | (r === 0 ? Z : 0) | n << 2 | v << 3 | (n ^ v) << 4;
        cycles += 2;
        break;
      }
      case Op.Sbiw: {
        const d = data[x] | data[x + 1] << 8, r = (d - y) & 0xffff;
        data[x] = r;
        data[x + 1] = r >> 8;
        const n = r >> 15, v = (d & ~r) >> 15 & 1;
        sreg = (sreg & (T | I | H)) | (~d & r) >> 15 & 1 | (r === 0 ? Z : 0) | n << 2 | v << 3 | (n ^ v) << 4;
        cycles += 2;
        break;
      }
      case Op.Mul: case Op.Muls: case Op.Mulsu: case Op.Fmul: case Op.Fmuls: case Op.Fmulsu: {
        const op = ops[pc - 1];
        const d = op === Op.Mul || op === Op.Fmul ? data[x] : data[x] << 24 >> 24;
        const s = op === Op.Muls || op === Op.Fmuls ? data[y] << 24 >> 24 : data[y];
        const whole = d * s & 0xffff;
        const r = op === Op.Fmul || op === Op.Fmuls || op === Op.Fmulsu ? whole << 1 & 0xffff : whole;
        data[0] = r;
        data[1] = r >> 8;
        sreg = (sreg & ~(C | Z)) | whole >> 15 | (r === 0 ? Z : 0);
        cycles += 2;
        break;
      }

      // --- Bits ---
      case Op.Bset: sreg |= x; cycles++; break;
      case Op.Bclr: sreg &= ~x; cycles++; break;
      case Op.Sei:
        // The instruction after it runs before any interrupt does.
        if (!(sreg & I)) limit = Math.min(limit, cycles + 2);
        sreg |= I;
        cycles++;
        break;
      case Op.Bst: sreg = data[x] & y ? sreg | T : sreg & ~T; cycles++; break;
      case Op.Bld: data[x] = sreg & T ? data[x] | y : data[x] & ~y; cycles++; break;

      // --- Going elsewhere ---
      case Op.Rjmp: pc = y; cycles += 2; break;
      // One that jumps to itself: a program that has nothing left to do but wait.
      case Op.Here:
        pc = y;
        cycles += 2 * Math.ceil((limit - cycles) / 2);
        break;
      case Op.Jmp: pc = y; cycles += 3; break;
      case Op.Ijmp: pc = (data[30] | data[31] << 8) & pcMask; cycles += 2; break;
      case Op.Eijmp: pc = (data[30] | data[31] << 8 | data[0x5c] << 16) & pcMask; cycles += 2; break;
      case Op.Rcall: case Op.Call: case Op.Icall: case Op.Eicall: {
        const op = ops[pc - 1];
        const back = op === Op.Call ? pc + 1 : pc;
        data[sp] = back;
        data[sp - 1] = back >> 8;
        if (wide) data[sp - 2] = back >> 16;
        sp = sp - 2 - extra & 0xffff;
        pc = op === Op.Rcall || op === Op.Call ? y : (data[30] | data[31] << 8 | (op === Op.Eicall ? data[0x5c] << 16 : 0)) & pcMask;
        cycles += (op === Op.Call ? 4 : 3) + extra;
        break;
      }
      case Op.Ret: case Op.Reti:
        if (wide) {
          pc = (data[sp + 1] << 16 | data[sp + 2] << 8 | data[sp + 3]) & pcMask;
          sp = sp + 3 & 0xffff;
        } else {
          pc = (data[sp + 1] << 8 | data[sp + 2]) & pcMask;
          sp = sp + 2 & 0xffff;
        }
        // Back from an interrupt: they're let in again, after one more instruction.
        if (y) {
          sreg |= I;
          limit = Math.min(limit, cycles + 5 + extra);
        }
        cycles += 4 + extra;
        break;
      case Op.Brbs:
        if (sreg & x) {
          pc = y;
          cycles++;
        }
        cycles++;
        break;
      case Op.Brbc:
        if (!(sreg & x)) {
          pc = y;
          cycles++;
        }
        cycles++;
        break;
      // Those that skip the next instruction: `skip` words of it.
      case Op.Cpse:
        if (data[x] === data[y & 31]) {
          pc += y >> 8;
          cycles += y >> 8;
        }
        cycles++;
        break;
      case Op.Sbrc:
        if (!(data[x] & y)) {
          pc += y >> 8;
          cycles += y >> 8;
        }
        cycles++;
        break;
      case Op.Sbrs:
        if (data[x] & y & 255) {
          pc += y >> 8;
          cycles += y >> 8;
        }
        cycles++;
        break;
      case Op.Sbic: case Op.Sbis: {
        const wanted = ops[pc - 1] === Op.Sbis;
        this.cycles = cycles;
        this.limit = limit;
        const set = (this.read(y >> 8) & x) !== 0;
        ({cycles, limit} = this);
        if (set === wanted) {
          pc += y & 3;
          cycles += y & 3;
        }
        cycles++;
        break;
      }

      // --- Memory ---
      case Op.LddZ: case Op.LddY: case Op.LdX: case Op.LdZinc: case Op.LdYinc: case Op.LdXinc: case Op.LdZdec: case Op.LdYdec: case Op.LdXdec: case Op.Lds: {
        let address: number;
        switch (ops[pc - 1]) {
        case Op.LddZ: address = (data[30] | data[31] << 8) + y & 0xffff; break;
        case Op.LddY: address = (data[28] | data[29] << 8) + y & 0xffff; break;
        case Op.Lds: address = y; pc++; break;
        case Op.LdX: address = data[26] | data[27] << 8; break;
        default: {
          // Moved on by one after it (y is 1), or back by one before it (y is -1).
          const low = ops[pc - 1] === Op.LdZinc || ops[pc - 1] === Op.LdZdec ? 30 : ops[pc - 1] === Op.LdYinc || ops[pc - 1] === Op.LdYdec ? 28 : 26;
          address = data[low] | data[low + 1] << 8;
          const next = address + y & 0xffff;
          if (y < 0) address = next;
          data[low] = next;
          data[low + 1] = next >> 8;
        }
        }
        cycles += 2;
        if (address >= ramStart) data[x] = data[address];
        else {
          this.cycles = cycles;
          this.sreg = sreg;
          this.sp = sp;
          data[x] = this.read(address);
          cycles = this.cycles;
          limit = Math.min(limit, this.limit);
        }
        break;
      }
      case Op.StdZ: case Op.StdY: case Op.StX: case Op.StZinc: case Op.StYinc: case Op.StXinc: case Op.StZdec: case Op.StYdec: case Op.StXdec: case Op.Sts: {
        let address: number;
        const value = data[x];
        switch (ops[pc - 1]) {
        case Op.StdZ: address = (data[30] | data[31] << 8) + y & 0xffff; break;
        case Op.StdY: address = (data[28] | data[29] << 8) + y & 0xffff; break;
        case Op.Sts: address = y; pc++; break;
        case Op.StX: address = data[26] | data[27] << 8; break;
        default: {
          const low = ops[pc - 1] === Op.StZinc || ops[pc - 1] === Op.StZdec ? 30 : ops[pc - 1] === Op.StYinc || ops[pc - 1] === Op.StYdec ? 28 : 26;
          address = data[low] | data[low + 1] << 8;
          const next = address + y & 0xffff;
          if (y < 0) address = next;
          data[low] = next;
          data[low + 1] = next >> 8;
        }
        }
        cycles += 2;
        if (address >= ramStart) data[address] = value;
        else {
          this.cycles = cycles;
          this.sreg = sreg;
          this.sp = sp;
          this.limit = limit;
          this.write(address, value);
          ({cycles, sreg, sp, limit} = this);
        }
        break;
      }
      case Op.Push: data[sp] = data[x]; sp = sp - 1 & 0xffff; cycles += 2; break;
      case Op.Pop: sp = sp + 1 & 0xffff; data[x] = data[sp]; cycles += 2; break;
      case Op.Lpm: data[x] = flash[data[30] | data[31] << 8]; cycles += 3; break;
      case Op.LpmInc: {
        const address = data[30] | data[31] << 8;
        data[x] = flash[address];
        data[30] = address + 1;
        data[31] = address + 1 >> 8;
        cycles += 3;
        break;
      }
      case Op.Elpm: case Op.ElpmInc: {
        const address = data[30] | data[31] << 8 | data[0x5b] << 16;
        data[x] = flash[address & flash.length - 1];
        if (ops[pc - 1] === Op.ElpmInc) {
          data[30] = address + 1;
          data[31] = address + 1 >> 8;
          data[0x5b] = address + 1 >> 16;
        }
        cycles += 3;
        break;
      }

      // --- I/O registers ---
      case Op.In: {
        const reader = this.readers[y];
        if (reader) {
          this.cycles = cycles;
          this.limit = limit;
          data[x] = reader();
          ({cycles, limit} = this);
        } else data[x] = data[y];
        cycles++;
        break;
      }
      case Op.InSreg: data[x] = sreg; cycles++; break;
      case Op.InSpl: data[x] = sp; cycles++; break;
      case Op.InSph: data[x] = sp >> 8; cycles++; break;
      case Op.OutSreg:
        // As with SEI, one more instruction runs before an interrupt it lets in.
        if (~sreg & data[x] & I) limit = Math.min(limit, cycles + 2);
        sreg = data[x];
        cycles++;
        break;
      case Op.OutSpl: sp = sp & 0xff00 | data[x]; cycles++; break;
      case Op.OutSph: sp = sp & 0xff | data[x] << 8; cycles++; break;
      case Op.Out: {
        cycles++;
        const writer = this.writers[y];
        if (writer) {
          this.cycles = cycles;
          this.limit = limit;
          writer(data[x], 255);
          ({cycles, limit} = this);
        } else data[y] = data[x];
        break;
      }
      case Op.Sbi: case Op.Cbi:
        cycles += 2;
        this.cycles = cycles;
        this.limit = limit;
        this.write(y, ops[pc - 1] === Op.Sbi ? x : 0, x);
        ({cycles, limit} = this);
        break;

      // --- The chip itself ---
      case Op.Sleep:
        cycles++;
        // Only when SE is set, which sleep modes' peripheral says by its hook.
        if (this.canSleep()) {
          this.asleep = true;
          limit = 0;
        }
        break;
      case Op.Wdr:
        cycles++;
        this.cycles = cycles;
        this.limit = limit;
        this.onWatchdogReset?.();
        limit = this.limit;
        break;
      case Op.Break:
        cycles++;
        if (this.onBreak && y >= 0) {
          this.cycles = cycles;
          this.sreg = sreg;
          this.sp = sp;
          this.limit = limit;
          const answer = this.onBreak(y, data[24] | data[25] << 8);
          if (answer !== undefined) {
            data[24] = answer;
            data[25] = answer >> 8;
          }
          ({cycles, limit} = this);
        }
        break;
      }
    }
    this.pc = pc;
    this.sreg = sreg;
    this.cycles = cycles;
    this.sp = sp;
  }

  /** Whether a SLEEP instruction does anything now: only once the program has allowed it. */
  canSleep: () => boolean = () => false;

  // --- Taking the program apart ---

  private word(at: number): number {
    return this.flash[2 * at] | this.flash[2 * at + 1] << 8;
  }

  // Whether the instruction at a word takes two: LDS, STS, JMP and CALL do.
  private isLong(word: number): boolean {
    return (word & 0xfc0f) === 0x9000 || (word & 0xfe0c) === 0x940c;
  }

  private decode(at: number, last: number) {
    const w = this.word(at);
    const {ops, a, b} = this;
    const set = (op: Op, x = 0, y = 0) => {
      ops[at] = op;
      a[at] = x;
      b[at] = y;
    };
    const d5 = w >> 4 & 31, r5 = w & 15 | w >> 5 & 16;
    const d4 = 16 + (w >> 4 & 15), k8 = w & 15 | w >> 4 & 0xf0;
    const target = (offset: number) => at + 1 + offset & last;
    const skip = () => this.isLong(this.word(at + 1 & last)) ? 2 : 1;
    switch (w >> 12) {
    case 0x0:
      if (w >> 10 === 0) {
        const kind = w >> 8 & 3;
        if (kind === 0) return set(Op.Nop);
        if (kind === 1) return set(Op.Movw, (w >> 4 & 15) * 2, (w & 15) * 2);
        if (kind === 2) return set(Op.Muls, d4, 16 + (w & 15));
        const op = w & 0x80 ? w & 8 ? Op.Fmulsu : Op.Fmuls : w & 8 ? Op.Fmul : Op.Mulsu;
        return set(op, 16 + (w >> 4 & 7), 16 + (w & 7));
      }
      return set([Op.Nop, Op.Cpc, Op.Sbc, Op.Add][w >> 10 & 3], d5, r5);
    case 0x1:
      if ((w >> 10 & 3) === 0) return set(Op.Cpse, d5, r5 | skip() << 8);
      return set([Op.Nop, Op.Cp, Op.Sub, Op.Adc][w >> 10 & 3], d5, r5);
    case 0x2: return set([Op.And, Op.Eor, Op.Or, Op.Mov][w >> 10 & 3], d5, r5);
    case 0x3: return set(Op.Cpi, d4, k8);
    case 0x4: return set(Op.Sbci, d4, k8);
    case 0x5: return set(Op.Subi, d4, k8);
    case 0x6: return set(Op.Ori, d4, k8);
    case 0x7: return set(Op.Andi, d4, k8);
    case 0x8: case 0xa: {
      const q = w & 7 | w >> 7 & 0x18 | w >> 8 & 0x20;
      return set(w & 0x200 ? w & 8 ? Op.StdY : Op.StdZ : w & 8 ? Op.LddY : Op.LddZ, d5, q);
    }
    case 0x9: return this.decodeNine(at, last, w, set, d5, skip);
    case 0xb: {
      const io = (w & 15 | w >> 5 & 0x30) + 0x20;
      if (w & 0x800) return set(io === SREG ? Op.OutSreg : io === SPL ? Op.OutSpl : io === SPH ? Op.OutSph : Op.Out, d5, io);
      return set(io === SREG ? Op.InSreg : io === SPL ? Op.InSpl : io === SPH ? Op.InSph : Op.In, d5, io);
    }
    case 0xc: case 0xd: {
      const to = target((w & 0xfff) << 20 >> 20);
      return set(w >> 12 === 0xd ? Op.Rcall : to === at ? Op.Here : Op.Rjmp, 0, to);
    }
    case 0xe: return set(Op.Ldi, d4, k8);
    default: {
      const bit = 1 << (w & 7);
      if (!(w & 0x800)) return set(w & 0x400 ? Op.Brbc : Op.Brbs, bit, target((w >> 3 & 127) << 25 >> 25));
      // Empty memory, or nothing the chip knows: it goes on past it.
      if (w & 8) return set(Op.Nop);
      const kind = w >> 9 & 3;
      if (kind === 0) return set(Op.Bld, d5, bit);
      if (kind === 1) return set(Op.Bst, d5, bit);
      return set(kind === 2 ? Op.Sbrc : Op.Sbrs, d5, bit | skip() << 8);
    }
    }
  }

  private decodeNine(at: number, last: number, w: number, set: (op: Op, x?: number, y?: number) => void, d5: number, skip: () => number) {
    const second = () => this.word(at + 1 & last);
    switch (w >> 9 & 7) {
    case 0: {
      const op = [Op.Lds, Op.LdZinc, Op.LdZdec, Op.Nop, Op.Lpm, Op.LpmInc, Op.Elpm, Op.ElpmInc, Op.Nop, Op.LdYinc, Op.LdYdec, Op.Nop, Op.LdX, Op.LdXinc, Op.LdXdec, Op.Pop][w & 15];
      return set(op, d5, (w & 15) === 0 ? second() : step(w));
    }
    case 1: {
      const op = [Op.Sts, Op.StZinc, Op.StZdec, Op.Nop, Op.Nop, Op.Nop, Op.Nop, Op.Nop, Op.Nop, Op.StYinc, Op.StYdec, Op.Nop, Op.StX, Op.StXinc, Op.StXdec, Op.Push][w & 15];
      return set(op, d5, (w & 15) === 0 ? second() : step(w));
    }
    case 2: {
      const low = w & 15;
      if (low >= 12) return set(low & 2 ? Op.Call : Op.Jmp, 0, ((w >> 3 & 0x3e | w & 1) << 16 | second()) & last);
      if (low === 8) return this.decodeAlone(at, last, w, set);
      if (low === 9) {
        const calls = w & 0x100;
        return set(w & 16 ? calls ? Op.Eicall : Op.Eijmp : calls ? Op.Icall : Op.Ijmp);
      }
      return set([Op.Com, Op.Neg, Op.Swap, Op.Inc, Op.Nop, Op.Asr, Op.Lsr, Op.Ror, Op.Nop, Op.Nop, Op.Dec, Op.Nop][low], d5);
    }
    case 3: return set(w & 0x100 ? Op.Sbiw : Op.Adiw, 24 + (w >> 4 & 3) * 2, w & 15 | w >> 2 & 0x30);
    case 4: case 5: {
      const io = (w >> 3 & 31) + 0x20, bit = 1 << (w & 7);
      const kind = w >> 8 & 3;
      if (kind === 0) return set(Op.Cbi, bit, io);
      if (kind === 2) return set(Op.Sbi, bit, io);
      return set(kind === 1 ? Op.Sbic : Op.Sbis, bit, io << 8 | skip());
    }
    default: return set(Op.Mul, d5, w & 15 | w >> 5 & 16);
    }
  }

  // The instructions without operands, and those that set or clear a flag.
  private decodeAlone(at: number, last: number, w: number, set: (op: Op, x?: number, y?: number) => void) {
    if (!(w & 0x100)) {
      const bit = 1 << (w >> 4 & 7);
      return set(w & 0x80 ? Op.Bclr : bit === I ? Op.Sei : Op.Bset, bit);
    }
    switch (w >> 4 & 15) {
    case 0: return set(Op.Ret);
    case 1: return set(Op.Reti, 0, 1);
    case 8: return set(Op.Sleep);
    case 9: {
      // The simulator's own calls: a MOV of a register to itself comes after it.
      const next = this.word(at + 1 & last);
      const d = next >> 4 & 31, r = next & 15 | next >> 5 & 16;
      return set(Op.Break, 0, (next & 0xfc00) === 0x2c00 && d === r ? d : -1);
    }
    case 10: return set(Op.Wdr);
    case 12: return set(Op.Lpm, 0);
    case 13: return set(Op.Elpm, 0);
    default: return set(Op.Nop);
    }
  }
}

// Whether a load or store moves its pointer on after (1) or back before (-1).
const step = (w: number) => (w & 3) === 1 ? 1 : (w & 3) === 2 ? -1 : 0;
