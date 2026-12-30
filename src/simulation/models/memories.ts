import {spi, twoWire, type TwoWireDevice} from "./buses";
import type {LogicChip} from "./logic";
import {busTrouble, fromBcd, highOf, lowOf, type ModuleWork, onTwoWires, toBcd} from "./module-work";
import {SdCard} from "./sd-card";
import {quantity} from "./values";

// Chips that keep something for a program: bytes that stay without a supply, a card with files on it, and
// what time it is.

const bytes = (count: number) => `${count} byte${count === 1 ? "" : "s"}`;

// --- Memories that keep their bytes without a supply (24LC256) ---

// How long one takes to store what it was told, in s: it doesn't answer meanwhile.
const STORES = 3.5e-3;

/** `size`: how many bytes it has, `page`: how many it stores at once, going round within those; `long`:
 *  where in it is said with two bytes. */
function eeprom(chip: LogicChip, name: string, {size, page, long, answers, locked}: {
  size: number; page: number; long: boolean; answers(address: number): boolean; locked?: () => boolean;
}): TwoWireDevice & {readonly held: number} {
  const {b: {circuit}} = chip;
  // Only what was ever written, by its place: a new one is all 0xFF.
  const stored = chip.keep({[name]: {} as Record<number, number>}) as Record<string, Record<number, number>>;
  const memory = chip.remember({[`${name} at`]: {at: 0, told: 0, high: 0, busyTo: -1, page: {} as Record<number, number>}}) as Record<string, {
    at: number; told: number; high: number; busyTo: number; page: Record<number, number>;
  }>;
  const own = () => memory[`${name} at`];
  return {
    answers: address => circuit.time >= own().busyTo && answers(address),
    begins(read, address) {
      // Small ones take the top of the place from the address they're called by.
      if (!read) Object.assign(own(), {told: 0, high: long ? 0 : (address & 7) << 8 & size - 1, page: {}});
    },
    takes(byte) {
      const now = own();
      const {told} = now;
      now.told++;
      if (long && !told) now.high = byte << 8;
      else if (told === (long ? 1 : 0)) now.at = (now.high | byte) & size - 1;
      // Locked, it takes what it's told and stores nothing.
      else if (!locked?.()) {
        now.page[now.at] = byte;
        now.at = now.at & ~(page - 1) | now.at + 1 & page - 1;
      }
    },
    gives() {
      const now = own();
      const value = stored[name][now.at] ?? 0xff;
      now.at = now.at + 1 & size - 1;
      return value;
    },
    ends() {
      const now = own();
      if (!Object.keys(now.page).length) return;
      Object.assign(stored[name], now.page);
      Object.assign(now, {page: {}, busyTo: circuit.time + STORES});
    },
    get held() { return Object.keys(stored[name]).length; },
  };
}

export const eepromChip: ModuleWork = (chip, pin) => {
  // Its name says how big it is, in thousands of bits: a 24LC256 has 32 KB.
  const kilobits = Number(/24(?:LC|AA|FC|C)(\d+)/i.exec(chip.b.part.name)?.[1] ?? 256);
  const size = 2 ** Math.round(Math.log2(Math.max(1, kilobits) * 128));
  const long = size > 2048;
  const [a0, a1, a2, lock] = ["A0", "A1", "A2", "WP"].map(name => chip.input(pin(name)));
  const own = () => 0x50 | (a0.high ? 1 : 0) | (a1.high ? 2 : 0) | (a2.high ? 4 : 0);
  const blocks = long ? 0 : Math.max(0, size / 256 - 1);
  const store = eeprom(chip, "stored", {
    size, page: size > 32768 ? 128 : size > 8192 ? 64 : size > 2048 ? 32 : size > 256 ? 16 : 8, long,
    answers: address => (address & ~blocks) === (own() & ~blocks), locked: () => lock.high,
  });
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [store]);
  return () => busTrouble(bus, own())
    ?? (store.held ? `holds ${bytes(store.held)} a program wrote${lock.high ? ", and takes no more: its WP pin is high" : ""}` : bus.heard ? "holds nothing yet" : undefined);
};

// --- Clocks ---

// The registers a clock has its time in, from the seconds to the year's last two digits.
const [SECONDS, MINUTES, HOURS, DAY, DATE, MONTH, YEAR] = [0, 1, 2, 3, 4, 5, 6];
const TWELVE = 0x40, AFTERNOON = 0x20;

type Fields = number[];
const fieldsOf = (seconds: number): Fields => {
  const at = new Date(Math.floor(seconds) * 1000);
  return [at.getUTCSeconds(), at.getUTCMinutes(), at.getUTCHours(), at.getUTCDay() || 7, at.getUTCDate(), at.getUTCMonth() + 1, at.getUTCFullYear() - 2000];
};
const secondsOf = (fields: Fields) => Date.UTC(2000 + fields[YEAR], fields[MONTH] - 1, fields[DATE], fields[HOURS], fields[MINUTES], fields[SECONDS]) / 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const inWords = (fields: Fields) =>
  `${fields[DATE]} ${MONTHS[fields[MONTH] - 1]} ${2000 + fields[YEAR]}, ${[HOURS, MINUTES, SECONDS].map(at => String(fields[at]).padStart(2, "0")).join(":")}`;

interface Clock {
  /** What it says now, in seconds since 1970. */
  now(): number;
  fields(): Fields;
  read(at: number): number;
  write(at: number, value: number): void;
  /** All that's read from here on is of one moment, and what's written belongs together. */
  latch(): void;
  settled(): void;
  /** It runs on, or stands still where it is. */
  run(on: boolean): void;
  readonly runs: boolean;
}

/** `ticks`: told as each second begins. */
function clockOf(chip: LogicChip, starts: {ahead: number; runs: boolean}, ticks: (fields: Fields) => void): Clock {
  const {b: {circuit}} = chip;
  // How far it's ahead of the clock on the wall, or where it stands, and by how many days its weekday is off.
  const stored = chip.keep({clock: {ahead: starts.ahead, stands: starts.runs ? -1 : 0, shift: 0, twelve: false}});
  const memory = chip.remember({latched: [] as Fields, writes: [] as Fields});
  const wall = () => circuit.began + circuit.time;
  const now = () => stored.clock.stands >= 0 ? stored.clock.stands : wall() + stored.clock.ahead;
  const fields = () => {
    const all = fieldsOf(now());
    all[DAY] = (all[DAY] - 1 + stored.clock.shift) % 7 + 1;
    return all;
  };
  let count = 0;
  const wait = () => {
    const mine = ++count;
    if (stored.clock.stands >= 0) return;
    // A hair late, so it's surely the next one by then.
    circuit.after(1 - now() % 1 + 1e-6, () => {
      if (mine !== count) return;
      if (chip.powered) ticks(fields());
      wait();
    });
  };
  wait();
  return {
    now, fields,
    get runs() { return stored.clock.stands < 0; },
    run(on) {
      const {clock} = stored;
      if (on === clock.stands < 0) return;
      if (on) Object.assign(clock, {ahead: clock.stands - wall(), stands: -1});
      else clock.stands = now();
      wait();
    },
    latch() { memory.latched = fields(); },
    read(at) {
      const value = (memory.latched.length ? memory.latched : fields())[at];
      if (at !== HOURS || !stored.clock.twelve) return toBcd(value);
      return TWELVE | (value > 11 ? AFTERNOON : 0) | toBcd(value % 12 || 12);
    },
    write(at, value) {
      const {clock} = stored;
      const held = memory.writes.length ? memory.writes : fields();
      if (at === HOURS) clock.twelve = (value & TWELVE) > 0;
      held[at] = at === HOURS && clock.twelve ? fromBcd(value & 0x1f) % 12 + (value & AFTERNOON ? 12 : 0)
        : at === MONTH ? Math.max(1, fromBcd(value & 0x1f)) : at === DATE || at === DAY ? Math.max(1, fromBcd(value & 0x3f)) : fromBcd(at === YEAR ? value : value & 0x7f);
      memory.writes = held;
    },
    settled() {
      const {clock} = stored;
      memory.latched = [];
      if (!memory.writes.length) return;
      const said = secondsOf(memory.writes);
      const day = memory.writes[DAY];
      memory.writes = [];
      // A second begins as it's set.
      if (clock.stands >= 0) clock.stands = said;
      else clock.ahead = said - wall();
      clock.shift = (day - fieldsOf(said)[DAY] + 7) % 7;
      wait();
    },
  };
}

/** A pin that goes up and down so many times a second, or stays as it's put. */
function beats(chip: LogicChip, pin: number): (hertz: number | undefined, level?: boolean) => void {
  const {b: {circuit}} = chip;
  const out = chip.output(pin, {opens: true, ohms: 60, amps: 0.01});
  let now: number | undefined, count = 0;
  const show = (hertz: number | undefined, level = true) => {
    if (hertz && hertz === now) return;
    now = hertz;
    const mine = ++count;
    if (!hertz) return out.drive(level);
    const flip = (high: boolean) => {
      if (mine !== count) return;
      out.drive(high);
      circuit.after(0.5 / hertz, () => flip(!high));
    };
    flip(false);
  };
  chip.starts(() => { now = undefined; });
  return (hertz, level) => {
    // Nobody hears one nothing is on.
    if (chip.b.used(pin)) show(hertz, level);
  };
}

// --- DS3231, on a board with a battery and a small memory ---

const DS3231 = {control: 0x0e, status: 0x0f, warm: 0x11, last: 0x12, address: 0x68, memory: 0x57};
// In its control register: the alarms' own bits, and that its pin tells of them; in its status register,
// that its clock stopped, and that its 32K pin beats.
const ALARMS_TELL = 4, STOPPED = 0x80, BEATS = 8;
const WAVES = [1, 1024, 4096, 8192];

/** Whether an alarm is for now: what it says of the seconds, minutes, hours and day that it's to go by. */
function rings(registers: number[], fields: Fields): boolean {
  const [day] = registers.slice(-1);
  const goes = registers.map(value => !(value & 0x80));
  const hour = registers[registers.length - 2];
  const at = (value: number) => value & TWELVE ? fromBcd(value & 0x1f) % 12 + (value & AFTERNOON ? 12 : 0) : fromBcd(value & 0x3f);
  const times = registers.length === 4 ? [fromBcd(registers[0] & 0x7f), fromBcd(registers[1] & 0x7f)] : [0, fromBcd(registers[0] & 0x7f)];
  const [seconds, minutes] = registers.length === 4 ? goes : [true, goes[0]];
  return (!seconds || times[0] === fields[SECONDS]) && (!minutes || times[1] === fields[MINUTES])
    && (!goes[goes.length - 2] || at(hour) === fields[HOURS])
    && (!goes[goes.length - 1] || (day & 0x40 ? (day & 0x0f) === fields[DAY] : fromBcd(day & 0x3f) === fields[DATE]));
}

export const ds3231: ModuleWork = (chip, pin) => {
  const {b} = chip;
  let celsius = b.control({id: "temperature", kind: "slider", label: "Temperature", value: 22, min: -40, max: 85, unit: "°C"}, value => { celsius = value; });
  // Its battery keeps all of it, whether the board has a supply or not.
  const stored = chip.keep({settings: {registers: Array.from({length: 0x13}, (_, i): number => i === DS3231.control ? 0x1c : i === DS3231.status ? BEATS : 0)}});
  const registers = () => stored.settings.registers;
  const wave = beats(chip, pin("SQW")), steady = beats(chip, pin("32K"));
  const show = () => {
    const [control, status] = [registers()[DS3231.control], registers()[DS3231.status]];
    if (control & ALARMS_TELL) wave(undefined, !(control & status & 3));
    else wave(WAVES[control >> 3 & 3]);
    steady(status & BEATS ? 32768 : undefined);
  };
  const clock = clockOf(chip, {ahead: 0, runs: true}, fields => {
    const all = registers();
    if (rings(all.slice(7, 11), fields)) all[DS3231.status] |= 1;
    if (fields[SECONDS] === 0 && rings(all.slice(11, 14), fields)) all[DS3231.status] |= 2;
    show();
  });
  chip.starts(show);
  if (chip.powered) show();
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [
    onTwoWires(chip, "time at", address => address === DS3231.address, {
      after: at => at >= DS3231.last ? 0 : at + 1,
      begins: () => clock.latch(),
      ends: () => clock.settled(),
      read(at) {
        if (at <= YEAR) return clock.read(at);
        const quarters = Math.round(celsius * 4) * 64;
        return at === DS3231.warm ? highOf(quarters) : at === DS3231.last ? lowOf(quarters) : registers()[at] ?? 0;
      },
      write(at, value) {
        const all = registers();
        if (at <= YEAR) clock.write(at, value);
        // What it tells of can only be taken back.
        else if (at === DS3231.status) all[at] = value & BEATS | all[at] & value & (STOPPED | 3);
        else if (at < DS3231.warm) all[at] = at === DS3231.control ? value & 0xdf : value;
        show();
      },
    }),
    eeprom(chip, "stored", {size: 4096, page: 32, long: true, answers: address => address === DS3231.memory}),
  ]);
  return () => busTrouble(bus, DS3231.address) ?? inWords(clock.fields());
};

// --- DS1307, a bare chip that wants a crystal, and a battery to go on without its supply ---

const DS1307 = {control: 7, last: 0x3f, address: 0x68, battery: 2};
const DS1307_WAVES = [1, 4096, 8192, 32768];
const HALTED = 0x80;

export const ds1307: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const battery = b.pin(pin("VBAT"));
  // There's nothing to go by without one on the two.
  const crystal = b.used(pin("X1")) && b.used(pin("X2"));
  const stored = chip.keep({settings: {registers: {} as Record<number, number>, halted: true}});
  const wave = beats(chip, pin("SQW"));
  const show = () => {
    const control = stored.settings.registers[DS1307.control] ?? 0;
    if (control & 0x10 && clock.runs) wave(DS1307_WAVES[control & 3]);
    else wave(undefined, (control & HALTED) > 0);
  };
  const clock = clockOf(chip, {ahead: 0, runs: false}, show);
  const goes = () => {
    clock.run(crystal && !stored.settings.halted);
    show();
  };
  chip.starts(() => b.circuit.after(50e-6, () => {
    // Without its battery it starts from nothing; with one it kept on while its supply was away.
    if (chip.voltsOn(battery) < DS1307.battery) {
      stored.settings = {registers: {}, halted: true};
      clock.run(false);
      for (const [at, value] of [0, 0, 0, 1, 1, 1, 0].entries()) clock.write(at, value);
      clock.settled();
    }
    goes();
  }));
  if (chip.powered) show();
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [onTwoWires(chip, "time at", address => address === DS1307.address, {
    after: at => at >= DS1307.last ? 0 : at + 1,
    begins: () => clock.latch(),
    ends() {
      clock.settled();
      goes();
    },
    read: at => at <= YEAR ? clock.read(at) | (at === SECONDS && stored.settings.halted ? HALTED : 0) : stored.settings.registers[at] ?? 0,
    write(at, value) {
      if (at === SECONDS) stored.settings.halted = (value & HALTED) > 0;
      if (at <= YEAR) clock.write(at, value);
      else stored.settings.registers[at] = value;
    },
  })]);
  return () => busTrouble(bus, DS1307.address)
    ?? (stored.settings.halted ? (bus.heard ? "stands still: the program hasn't set its time" : undefined)
      : crystal ? inWords(clock.fields()) : "stands still: it needs a 32.768 kHz crystal between X1 and X2");
};

// --- A card with files on it ---

/** `clock` and the rest: what its reader calls its pins. */
export const sdCard = (clock: string): ModuleWork => (chip, pin) => {
  const {b: {circuit}} = chip;
  // Its blocks stay without a supply; what it's in the middle of doesn't.
  const stored = chip.keep({card: {blocks: {} as Record<number, string>}});
  const card = new SdCard(stored.card.blocks, chip.remember({talks: SdCard.begins()}), () => circuit.time);
  spi(chip, {clock: pin(clock), into: pin("MOSI"), select: pin("CS"), out: pin("MISO")}, {
    begins: () => card.gives(),
    takes: byte => card.takes(byte),
  });
  return () => {
    if (!card.asked) return undefined;
    const files = card.files();
    if (!files.length) return "its card is empty";
    const [names, more] = [files.slice(0, 3).map(({name, size}) => `${name} (${size < 2000 ? bytes(size) : quantity(size, "B")})`), files.length - 3];
    return `its card holds ${names.join(", ")}${more > 0 ? ` and ${more} more` : ""}`;
  };
};
