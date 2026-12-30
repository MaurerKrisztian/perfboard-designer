import {FLOATING, HIGH, LOW, type McuPin} from "../pin";
import type {Peripheral} from "../processor";
import type {AvrCpu} from "./cpu";

/** What a setting of the ADC's switch joins it to: a pin, or something inside the chip. */
export type AdcInput = McuPin | "band gap" | "ground" | "temperature";

export interface AdcSpec {
  // ADCL (ADCH is after it), ADCSRA, ADCSRB and ADMUX.
  data: number;
  a: number;
  b: number;
  select: number;
  vector: number;
  input(select: number, b: number): AdcInput | undefined;
  /** What it measures against, in V: 0 for its supply, -1 for its AREF pin. */
  reference(select: number): number;
  // The bit that puts the result against the top of its two bytes: ADMUX's 0x20 but in a few chips.
  leftIn?: "a" | "b";
}

const ADEN = 0x80, ADSC = 0x40, ADATE = 0x20, ADIF = 0x10, ADIE = 0x08;
export const BAND_GAP = 1.1;

/** The analog-to-digital converter: how high a pin is, in 1024 steps of its reference. */
export class Adc implements Peripheral {
  due = Infinity;
  private result = 0;
  private sampled = false;
  private first = true;
  private started = 0;
  // What a pin nothing is joined to seems to be at: it wanders.
  private stray = 0.35;
  private noise = 1;

  constructor(private readonly cpu: AvrCpu, private readonly spec: AdcSpec, private readonly supply: () => number, private readonly aref: () => number | undefined) {
    const {data, a, vector} = spec;
    cpu.add(this);
    cpu.onInterrupt(vector, () => {
      cpu.data[a] &= ~ADIF;
      this.ask();
    });
    cpu.writers[a] = (value, mask) => {
      const before = cpu.data[a];
      const next = (before & ~mask) | (value & mask);
      // The start bit can't be taken back, and the flag goes as a one is written to it.
      cpu.data[a] = (next & ~(ADIF | ADSC)) | (value & mask & ADIF ? 0 : before & ADIF) | (before & ADSC);
      if (!(next & ADEN)) {
        cpu.data[a] &= ~ADSC;
        this.first = true;
        this.plan(Infinity);
      } else if (next & ADSC && !(before & ADSC)) this.start(cpu.cycles);
      this.ask();
    };
    cpu.readers[data] = () => this.shown & 255;
    cpu.readers[data + 1] = () => this.shown >> 8;
  }

  private get shown(): number {
    const {cpu, spec: {select, b, leftIn}} = this;
    return (leftIn === "b" ? cpu.data[b] & 0x10 : cpu.data[select] & 0x20) ? this.result << 6 : this.result;
  }

  private ask() {
    const {cpu, spec: {a, vector}} = this;
    cpu.ask(vector, (cpu.data[a] & (ADIF | ADIE)) === (ADIF | ADIE));
  }

  private plan(due: number) {
    this.cpu.plan(this, due);
  }

  // One of its own clock's beats, in cycles.
  private get beat(): number {
    return Math.max(2, 1 << (this.cpu.data[this.spec.a] & 7));
  }

  private start(cycle: number) {
    const {cpu, beat, spec: {a}} = this;
    cpu.data[a] |= ADSC;
    this.sampled = false;
    // From the next beat of its clock.
    this.started = Math.ceil(cycle / beat) * beat;
    this.plan(this.started + (this.first ? 13.5 : 1.5) * beat);
  }

  tick() {
    const {cpu, beat, spec: {a, b}} = this;
    if (!this.sampled) {
      this.sampled = true;
      this.result = this.measure();
      return this.plan(this.started + (this.first ? 25 : 13) * beat);
    }
    this.first = false;
    cpu.data[a] = (cpu.data[a] | ADIF) & ~ADSC;
    this.plan(Infinity);
    this.ask();
    // On and on by itself.
    if (cpu.data[a] & ADATE && (cpu.data[b] & 7) === 0) this.start(cpu.cycles);
  }

  // Noise that's the same each time it's run.
  private random(): number {
    this.noise = this.noise * 48271 % 0x7fffffff;
    return this.noise / 0x7fffffff;
  }

  private measure(): number {
    const {cpu, spec} = this;
    const supply = this.supply();
    const against = spec.reference(cpu.data[spec.select]);
    const reference = against > 0 ? against : against < 0 ? this.aref() ?? supply : supply;
    const input = spec.input(cpu.data[spec.select], cpu.data[spec.b]);
    const volts = input === undefined || input === "ground" ? 0 : input === "band gap" ? BAND_GAP : input === "temperature" ? 0.314 : this.volts(input, supply);
    return Math.max(0, Math.min(1023, Math.floor(1024 * volts / Math.max(0.1, reference))));
  }

  private volts(pin: McuPin, supply: number): number {
    pin.use = "voltage";
    if (pin.volts) return pin.volts();
    if (pin.drive === LOW) return 0;
    if (pin.drive === HIGH) return supply;
    if (pin.drive !== FLOATING) return supply * 0.98;
    this.stray = Math.max(0.05, Math.min(0.9, this.stray + (this.random() - 0.5) * 0.08));
    return supply * this.stray;
  }

  reset() {
    this.result = 0;
    this.first = true;
    this.sampled = false;
    this.cpu.plan(this, Infinity);
  }
}
