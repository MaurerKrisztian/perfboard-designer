import type {AvrCpu} from "./cpu";
import type {Flags} from "./flags";
import type {PortPin} from "./port";
import {actionsFor, Counter, NO_OUTPUT} from "./timer";

// Two timers made another way than the rest: timer 1 of the ATtiny85 and timer 4 of the ATmega32U4. Both
// can run faster than the chip, count to a number of their own (OCRnC) and drive two pins for each
// output, one the other's opposite.

type Output = [pin: PortPin, inverse: PortPin];

// What an output's two bits say in PWM: the first setting of them drives its opposite too.
function connect(channel: Counter["channels"][number], dual: boolean, pwm: boolean, bits: number) {
  const actions = bits === 0 ? NO_OUTPUT : actionsFor(dual, pwm, pwm && bits === 1 ? 2 : bits);
  if (actions === channel.actions) return;
  channel.actions = actions;
  channel.show();
}

/** Timer 1 of an ATtiny25, 45 or 85. */
export function tiny85Timer1(cpu: AvrCpu, flags: Flags, a: Output, b: Output, hertz: () => number): Counter {
  const TCCR1 = 0x50, TCNT1 = 0x4f, OCR1A = 0x4e, OCR1C = 0x4d, GTCCR = 0x4c, OCR1B = 0x4b, PLLCSR = 0x47;
  const counter = new Counter(cpu, flags, 2, 255, [{flag: 6, output: a[0], inverse: a[1]}, {flag: 5, output: b[0], inverse: b[1]}]);
  const change = () => {
    const control = cpu.data[TCCR1], other = cpu.data[GTCCR];
    const pwm = [(control & 0x40) !== 0, (other & 0x40) !== 0];
    const speed = control & 15;
    // From its own fast clock, 64 MHz, or the chip's.
    const step = cpu.data[PLLCSR] & 4 ? hertz() / 64e6 : 1;
    counter.divisor = speed ? step * 2 ** (speed - 1) : 0;
    counter.loads = pwm[0] || pwm[1] ? "bottom" : "now";
    counter.top = pwm[0] || pwm[1] || control & 0x80 ? cpu.data[OCR1C] : 255;
    connect(counter.channels[0], false, pwm[0], control >> 4 & 3);
    connect(counter.channels[1], false, pwm[1], other >> 4 & 3);
    counter.plan();
  };
  const settle = (at: number, write?: (value: number) => void) => {
    cpu.writers[at] = (value, mask) => {
      counter.sync();
      cpu.data[at] = (cpu.data[at] & ~mask) | (value & mask);
      write?.(value);
      change();
    };
  };
  for (const at of [TCCR1, OCR1C]) settle(at);
  settle(PLLCSR, value => { cpu.data[PLLCSR] = value & 2 ? value | 1 : value & ~1; });
  settle(GTCCR, value => {
    cpu.data[GTCCR] &= 0xf0;
    if (value & 2) counter.resetPrescaler();
  });
  settle(OCR1A, value => counter.write(0, value));
  settle(OCR1B, value => counter.write(1, value));
  cpu.readers[TCNT1] = () => counter.count;
  cpu.writers[TCNT1] = value => { counter.count = value; };
  return counter;
}

/** Timer 4 of an ATmega32U4, of 10 bits. */
export function mega32u4Timer4(cpu: AvrCpu, flags: Flags, outputs: [a: Output, b: Output, d: Output], hertz: () => number): Counter {
  const TCNT4 = 0xbe, TC4H = 0xbf, TCCR4A = 0xc0, TCCR4B = 0xc1, TCCR4C = 0xc2, TCCR4D = 0xc3, OCR4A = 0xcf, OCR4B = 0xd0, OCR4C = 0xd1, OCR4D = 0xd2, PLLFRQ = 0x52;
  const counter = new Counter(cpu, flags, 2, 1023, outputs.map(([output, inverse], i) => ({flag: [6, 5, 7][i], output, inverse})));
  let top = 255;
  const change = () => {
    const {data} = cpu;
    const [a, b, c, d] = [data[TCCR4A], data[TCCR4B], data[TCCR4C], data[TCCR4D]];
    const pwm = [(a & 2) !== 0, (a & 1) !== 0, (c & 1) !== 0];
    const any = pwm.some(Boolean);
    const speed = b & 15;
    const fast = [0, 1, 1.5, 2][data[PLLFRQ] >> 4 & 3];
    const place = counter.count;
    counter.divisor = speed ? (fast ? hertz() * fast / 96e6 : 1) * 2 ** (speed - 1) : 0;
    counter.dual = any && (d & 3) === 1;
    counter.loads = any ? "bottom" : "now";
    counter.top = Math.max(1, top);
    counter.count = place;
    [a >> 6, a >> 4, c >> 2].forEach((bits, i) => connect(counter.channels[i], counter.dual, pwm[i], bits & 3));
    counter.plan();
  };
  for (const at of [TCCR4A, TCCR4B, TCCR4C, TCCR4D, PLLFRQ]) {
    cpu.writers[at] = (value, mask) => {
      counter.sync();
      cpu.data[at] = (cpu.data[at] & ~mask) | (value & mask);
      // The first output's bits are also in the third register.
      if (at === TCCR4C) cpu.data[TCCR4A] = (cpu.data[TCCR4A] & 0x0f) | (value & 0xf0);
      if (at === TCCR4A) cpu.data[TCCR4C] = (cpu.data[TCCR4C] & 0x0f) | (value & 0xf0);
      change();
    };
  }
  const whole = (value: number) => (cpu.data[TC4H] & 3) << 8 | value;
  [OCR4A, OCR4B, OCR4D].forEach((at, i) => {
    cpu.readers[at] = () => {
      cpu.data[TC4H] = counter.channels[i].written >> 8;
      return counter.channels[i].written & 255;
    };
    cpu.writers[at] = value => {
      counter.sync();
      counter.write(i, whole(value));
      change();
    };
  });
  cpu.writers[OCR4C] = value => {
    counter.sync();
    cpu.data[OCR4C] = value;
    top = whole(value);
    change();
  };
  cpu.readers[TCNT4] = () => {
    const {count} = counter;
    cpu.data[TC4H] = count >> 8;
    return count & 255;
  };
  cpu.writers[TCNT4] = value => { counter.count = whole(value); };
  return counter;
}
