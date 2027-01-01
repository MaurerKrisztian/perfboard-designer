import type {ByteCarrier} from "../../emulator";
import type {Circuit, Processor, Watch} from "../engine/circuit";
import {type Driver, SwitchedDevice} from "../engine/devices";
import type {QuickGroup, QuickGroups, QuickState} from "../engine/quick";

// Most of what a program does to its pins is a bus's clock: 16 edges for each byte to a display or from a
// card, and the bits on the lines beside it. Nobody needs those one by one, as long as all that hears them
// are chips that go by whole bytes (buses.ts) and nobody looks at the wires (the scope).
//
// So as a byte sets off, a program's bus asks here whether it can go whole. If it can, nothing changes on
// the wires until it has got there: their groups (engine/quick.ts) are said to be in each state for as long
// as they would have been, then the chips are told the byte and the program gets what they sent. That takes
// a tenth of the time, and comes to the same.
//
// In any other case each edge goes its own way as ever: with another program on the wires or something else
// that listens there, with a level that isn't read as it was meant, and until each state the wires are in on
// the way has been worked out once.

/** What works a program's pin: what tells it the pin's level, and what sets that. */
export interface JoinedPin {
  watch: Watch;
  driver?: Driver;
}

/** A chip on a bus, as whole bytes get to it. */
interface BusEnd {
  // What hears the clock and the data line, and what it sends with.
  readonly clock: Watch;
  readonly data: Watch;
  readonly out?: Driver;
  /** What's on the wires is for it to hear. */
  readonly on: boolean;
  /** How many bits of a byte it has had already. */
  readonly had: number;
}

export interface SpiEnd extends BusEnd {
  /** The byte it sends while it's told the next. */
  readonly sends: number;
  takes(byte: number): void;
}

export interface TwoWireEnd extends BusEnd {
  readonly out: Driver;
  /** The byte it sends, if it has been asked for one. */
  readonly sends: number | undefined;
  /** Whether it will answer that byte, as far as can be told before. */
  expects(byte: number): boolean;
  /** It's told a byte: whether it answers. */
  takes(byte: number): boolean;
  /** The answer has been too: whether anyone gave one. */
  goesOn(answered: boolean): void;
}

interface Ends {
  spi: SpiEnd[];
  twoWire: TwoWireEnd[];
  // Serial lines, which no byte goes whole on: only some are let go of, for another bus on the same pins.
  serial: BusEnd[];
}

/** The chips on the buses of a circuit. */
export function endsOf(circuit: Circuit): Ends {
  const ends = known.get(circuit) ?? {spi: [], twoWire: [], serial: []};
  known.set(circuit, ends);
  return ends;
}
const known = new WeakMap<Circuit, Ends>();

// Which way a driver is: let go of, down, up.
const FREE = 0, LOW = 1, HIGH = 2;

// A chip on the wires, and where among those who listen there its two inputs are.
interface Heard<End extends BusEnd> {
  end: End;
  clock: number;
  data: number;
}

// Takes a program's bytes to the chips on its bus.
abstract class Carrier<End extends BusEnd> implements ByteCarrier {
  // The wires, and the chips on them.
  protected clock?: QuickGroup;
  protected data?: QuickGroup;
  protected back?: QuickGroup;
  protected heard: readonly Heard<End>[] = [];
  protected joined: readonly (JoinedPin | undefined)[] = [];
  // The chips a byte on its way is for: none is, without any.
  protected readonly told: End[] = [];
  protected going = false;
  // Which groups were looked at last, and whether bytes can go whole on those.
  private version = -1;
  private fits = false;
  // Chips on the same wires that know another kind of bus too.
  private others: readonly BusEnd[] = [];
  // What a wire goes through, one state from each time on.
  private readonly states: QuickState[] = [];
  private readonly times = new Float64Array(24);
  private count = 0;

  // `pins`: its clock's, its data line's, and the line back if that's another one.
  protected constructor(private readonly circuit: Circuit, private readonly program: Processor, private readonly pins: () => readonly (JoinedPin | undefined)[]) {}

  protected abstract mine(ends: Ends): readonly End[];
  protected abstract theirs(ends: Ends): readonly BusEnd[];
  abstract begins(bits: number, half: number, up?: boolean): boolean;
  abstract arrives(): number | undefined;

  /** What's worked out by itself, if a byte could go whole on it now. */
  protected ready(): QuickGroups | undefined {
    const {circuit: {quick}} = this;
    if (!quick) return undefined;
    if (this.version !== quick.version) {
      this.version = quick.version;
      this.fits = this.find(quick);
    }
    if (!this.fits || !quick.calm) return undefined;
    for (const {on} of this.others) if (on) return undefined;
    quick.reach(this.program);
    return quick;
  }

  // Finds what's on its wires: whether that's only what whole bytes will do for.
  private find(quick: QuickGroups): boolean {
    const pins = this.joined = this.pins();
    const [clock, data, back] = pins.map(pin => pin?.driver?.group);
    Object.assign(this, {clock, data, back});
    if (!clock || !data || clock === data || back === clock || back === data || (pins[2] && !back)) return false;
    const all = endsOf(this.circuit), mine = this.mine(all);
    this.heard = mine.filter(end => clock.watches.includes(end.clock)).map(end => ({end, clock: clock.watches.indexOf(end.clock), data: data.watches.indexOf(end.data)}));
    this.others = this.theirs(all).filter(end => clock.watches.includes(end.clock));
    const ends = [...this.heard.map(({end}) => end), ...this.others];
    const listeners = new Set([...pins.map(pin => pin?.watch), ...ends.flatMap(end => [end.clock, end.data])]);
    const drivers = new Set<unknown>([...pins.map(pin => pin?.driver), ...ends.map(end => end.out)]);
    return [clock, data, ...(back ? [back] : [])].every(group =>
      group.watches.every(watch => listeners.has(watch)) && group.devices.every(device => !(device instanceof SwitchedDevice) || drivers.has(device)) && !quick.listener?.follows(group));
  }

  // --- What a wire goes through ---

  protected goes(state: QuickState, time: number) {
    if (this.count && this.states[this.count - 1] === state) return;
    this.states[this.count] = state;
    this.times[this.count++] = time;
  }

  protected went(quick: QuickGroups, group: QuickGroup, end: number) {
    quick.pass(group, this.states, this.times, this.count, end);
    this.count = 0;
  }

  /** A byte is there: from now on it's as late as that. Returns whether there was one. */
  protected lands(): boolean {
    const {going, program, circuit: {quick}} = this;
    this.going = false;
    if (going) quick?.reach(program);
    return going;
  }
}

/** Has a program's SPI bytes go whole: those of one that gives the clock itself, which is low in between and
 *  goes high for each bit to be read, the highest first. */
export class SpiCarrier extends Carrier<SpiEnd> {
  private byte = 0;
  private reply?: number;

  constructor(circuit: Circuit, program: Processor, pins: () => readonly (JoinedPin | undefined)[]) {
    super(circuit, program, pins);
  }

  protected mine({spi}: Ends) { return spi; }
  protected theirs({twoWire, serial}: Ends) { return [...twoWire, ...serial]; }

  begins(byte: number, half: number): boolean {
    const quick = this.ready(), {clock, data, back, heard, told, joined: [clockPin, dataPin, backPin]} = this;
    if (!quick || !clock?.state || !data?.state || !clockPin?.driver || !dataPin?.driver) return false;
    const {driver} = dataPin;
    const low = quick.leads(clock, clock.state, clockPin.driver, clockPin.driver.way, LOW), high = low && quick.leads(clock, low, clockPin.driver, LOW, HIGH);
    if (!high || low !== clock.state) return false;
    const zero = quick.leads(data, data.state, driver, driver.way, LOW), one = quick.leads(data, data.state, driver, driver.way, HIGH);
    if ((!zero && byte < 255) || (!one && byte > 0)) return false;

    told.length = 0;
    let sender: SpiEnd | undefined;
    for (const {end, clock: k, data: d} of heard) {
      if (!end.on) continue;
      if (end.had || d < 0 || low.heard?.[k] || !high.heard?.[k] || (one && !one.heard?.[d]) || (zero && zero.heard?.[d])) return false;
      told.push(end);
      // Two that send at once, or one that does somewhere else where it's heard, aren't as they should be.
      if (!end.out?.group?.watches.length) continue;
      if (sender || end.out.group !== back) return false;
      sender = end;
    }
    this.reply = sender?.sends;
    let backZero: QuickState | undefined, backOne: QuickState | undefined;
    if (sender?.out && back?.state && backPin) {
      const {out, sends} = sender, at = back.watches.indexOf(backPin.watch);
      backZero = quick.leads(back, back.state, out, out.way, LOW);
      backOne = quick.leads(back, back.state, out, out.way, HIGH);
      if ((sends < 255 && (!backZero || backZero.heard?.[at])) || (sends > 0 && !backOne?.heard?.[at])) return false;
    }

    const from = quick.now, end = from + 16 * half;
    for (let i = 0; i < 8; i++) {
      this.goes(low, from + 2 * i * half);
      this.goes(high, from + (2 * i + 1) * half);
    }
    this.goes(low, end);
    this.went(quick, clock, end);
    this.send(quick, data, byte, zero, one, half);
    if (back && sender) this.send(quick, back, sender.sends, backZero, backOne, half);
    this.byte = byte;
    this.going = true;
    return true;
  }

  private send(quick: QuickGroups, group: QuickGroup, byte: number, zero: QuickState | undefined, one: QuickState | undefined, half: number) {
    const from = quick.now;
    for (let i = 0; i < 8; i++) {
      const state = byte >> 7 - i & 1 ? one : zero;
      if (state) this.goes(state, from + 2 * i * half);
    }
    this.went(quick, group, from + 16 * half);
  }

  arrives(): number | undefined {
    if (!this.lands()) return undefined;
    for (const end of this.told) if (end.on && !end.had) end.takes(this.byte);
    return this.reply;
  }
}

/** The same for two wires (I2C): nine bits, the last of which is the answer to the others. */
export class TwoWireCarrier extends Carrier<TwoWireEnd> {
  private bits = 0;

  // `pins`: its clock's and its data line's.
  constructor(circuit: Circuit, program: Processor, pins: () => readonly (JoinedPin | undefined)[]) {
    super(circuit, program, pins);
  }

  protected mine({twoWire}: Ends) { return twoWire; }
  protected theirs({spi, serial}: Ends) { return [...spi, ...serial]; }

  begins(bits: number, half: number, up = false): boolean {
    const quick = this.ready(), {clock, data, heard, told, joined: [clockPin, dataPin]} = this;
    if (!quick || !clock?.state || !data?.state || !clockPin?.driver || !dataPin?.driver) return false;
    const {driver} = dataPin, free = driver.wayFor(undefined, up), byte = bits >> 1;
    const low = clock.state, high = quick.leads(clock, low, clockPin.driver, LOW, clockPin.driver.wayFor(undefined, up));
    if (clockPin.driver.way !== LOW || !low.heard || !high?.heard?.[clock.watches.indexOf(clockPin.watch)]) return false;

    told.length = 0;
    let sender: TwoWireEnd | undefined, answers: TwoWireEnd | undefined;
    for (const {end, clock: k, data: d} of heard) {
      if (!end.on) continue;
      if (end.had || d < 0 || low.heard[k] || !high.heard[k]) return false;
      told.push(end);
      if (end.sends !== undefined) {
        if (sender) return false;
        sender = end;
      } else {
        if (end.out.way !== FREE) return false;
        if (end.expects(byte)) answers ??= end;
      }
    }
    // Everyone has let go of the data line; the program holds it down; a chip does.
    let open = quick.leads(data, data.state, driver, driver.way, free);
    if (sender && open) open = quick.leads(data, open, sender.out, sender.out.way, FREE);
    const own = open && quick.leads(data, open, driver, free, LOW);
    const chip = sender ?? answers, theirs = open && chip && quick.leads(data, open, chip.out, FREE, LOW);
    const at = data.watches.indexOf(dataPin.watch), all = sender ? 0x1ff : bits;
    if (!open?.heard?.[at] || (!own && (all & bits) < 0x1ff) || (chip && (!theirs || theirs.heard?.[at]))) return false;
    for (const {end, data: d} of heard) if (end.on && (!open.heard[d] || own?.heard?.[d])) return false;

    const from = quick.now, end = from + 17.5 * half;
    this.goes(low, from);
    for (let i = 0; i < 9; i++) {
      this.goes(high, from + (2 * i + 0.5) * half);
      this.goes(low, from + (2 * i + 1.5) * half);
    }
    this.went(quick, clock, end);
    // The program changes the line half a beat after the clock went down, a chip right then.
    for (let i = 0; i < 8; i++) {
      if (sender) this.goes((sender.sends ?? 0) >> 7 - i & 1 ? open : theirs ?? open, from + Math.max(0, 2 * i - 0.5) * half);
      else this.goes(byte >> 7 - i & 1 ? open : own ?? open, from + 2 * i * half);
    }
    if (sender) this.goes(open, from + 15.5 * half);
    else if (answers) this.goes(theirs ?? open, from + 15.5 * half);
    if (!answers) this.goes(bits & 1 ? open : own ?? open, from + 16 * half);
    this.went(quick, data, end);
    this.bits = bits;
    this.going = true;
    return true;
  }

  arrives(): number | undefined {
    if (!this.lands()) return undefined;
    const {told} = this;
    // What's on the line is what none of them holds down.
    let line = this.bits;
    for (const {on, sends} of told) if (on && sends !== undefined) line &= sends << 1 | 1;
    for (const end of told) if (end.on && end.sends === undefined && end.takes(line >> 1)) line &= 0x1fe;
    for (const end of told) if (end.on) end.goesOn(!(line & 1));
    return line;
  }
}
