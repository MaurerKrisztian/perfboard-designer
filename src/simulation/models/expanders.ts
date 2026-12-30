import type {Terminal} from "../engine/circuit";
import {twoWire} from "./buses";
import {type LogicInput, numberOf} from "./logic";
import {busTrouble, type ModuleWork, onTwoWires} from "./module-work";

// Chips that give a program more pins than its own: those it sets and reads over a bus (PCF8574, MCP23017),
// and those it reads volts on (MCP3008).

const names = (count: number, name: (i: number) => string) => Array.from({length: count}, (_, i) => name(i));

/** Which of its outputs are high, in words: "P0 and P3 high", "all low". */
function highOnes(outputs: {name: string; high: boolean}[]): string {
  const high = outputs.filter(item => item.high).map(({name}) => name);
  if (!high.length) return "all low";
  if (high.length === outputs.length) return "all high";
  if (high.length > 5) return `${high.length} of ${outputs.length} high`;
  return `${high.length > 1 ? `${high.slice(0, -1).join(", ")} and ${high[high.length - 1]}` : high[0]} high`;
}

// --- PCF8574: eight pins that pull down hard and up weakly ---

// Told to be high, a pin is only held up by a weak current (modules.ts has its resistor), so whatever is on
// it can pull it down: that's how it's read.
export const pcf8574: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const base = /8574A/i.test(`${b.part.name} ${b.part.value ?? ""}`) ? 0x38 : 0x20;
  const address = ["A0", "A1", "A2"].map(name => chip.input(pin(name)));
  const own = () => base | numberOf(address);
  const port = names(8, i => `P${i}`);
  const memory = chip.remember({port: {latch: 0xff, seen: 0xff, told: false}});
  const outputs = port.map(name => chip.output(pin(name), {opens: true, ohms: 25, amps: 0.025, delay: 0.5e-6}));
  const inputs = port.map(name => chip.input(pin(name)));
  // Low from when a pin that's read isn't as it was last, until it's read again. Its own pins changing as the
  // program sets them isn't news.
  const tells = chip.output(pin("/INT"), {opens: true, ohms: 60, amps: 0.02});
  let setting = false;
  const look = () => tells.drive(setting || !((numberOf(inputs) ^ memory.port.seen) & memory.port.latch));
  chip.works(() => {
    outputs.forEach((output, i) => output.drive((memory.port.latch >> i & 1) === 1));
    look();
  });
  const seen = () => {
    setting = false;
    memory.port.seen = numberOf(inputs);
    look();
    return memory.port.seen;
  };
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [{
    answers: called => called === own(),
    takes(byte) {
      setting = true;
      Object.assign(memory.port, {latch: byte, told: true});
      outputs.forEach((output, i) => output.drive((byte >> i & 1) === 1));
      b.circuit.after(8e-6, seen);
    },
    gives: seen,
  }]);
  return () => busTrouble(bus, own())
    ?? (memory.port.told ? `the program set ${highOnes(port.map((name, i) => ({name, high: (memory.port.latch >> i & 1) === 1})))}` : bus.heard ? "the program reads its pins" : undefined);
};

// --- MCP23017: sixteen pins, each an output or an input with or without a resistor up ---

// Its registers, two of each: port A's and port B's.
const MCP = {inputs: 0, upside: 1, wants: 2, against: 3, compares: 4, settings: 5, ups: 6, flags: 7, caught: 8, port: 9, latch: 10};
const SPLIT = 0x80, MIRROR = 0x40, STAYS = 0x20, OPENS = 4, HIGH_TELLS = 2;
const PULL_UP = 1 / 100e3;

export const mcp23017: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const address = ["A0", "A1", "A2"].map(name => chip.input(pin(name)));
  const own = () => 0x20 | numberOf(address);
  const fresh = () => names(11, () => "").map((_, i) => i === MCP.inputs ? [0xff, 0xff] : [0, 0]);
  const memory = chip.remember({ports: {registers: fresh(), seen: [0, 0]}});
  const vdd = b.pin(pin("VDD"));
  const ports = ["GPA", "GPB"].map(port => names(8, i => `${port}${i}`).map(name => {
    const number = pin(name);
    const pin_: Terminal = b.pin(number);
    return {
      name, output: chip.output(number, {ohms: 40, amps: 0.025}), input: chip.input(number, () => changed(port === "GPA" ? 0 : 1)),
      up: b.used(number) ? b.source(vdd, pin_, 0, 1e12) : undefined,
    };
  }));
  const tells = ["INTA", "INTB"].map(name => chip.output(pin(name), {ohms: 60, amps: 0.02}));
  const register = (which: number, port: number) => memory.ports.registers[which][port];
  const read = (port: number) => numberOf(ports[port].map(({input}): LogicInput => input));

  const tell = () => {
    const settings = register(MCP.settings, 0);
    const news = [0, 1].map(port => register(MCP.flags, port) > 0);
    tells.forEach((output, port) => {
      const active = settings & MIRROR ? news[0] || news[1] : news[port];
      output.drive(settings & OPENS ? active ? false : undefined : active === (settings & HIGH_TELLS) > 0);
    });
  };
  // A pin that's to be told of has changed, or isn't what it's compared with: what the port was then is kept
  // until it's read.
  function changed(port: number) {
    const now = read(port);
    const {ports: {seen, registers}} = memory;
    const against = register(MCP.compares, port);
    const news = register(MCP.wants, port) & ((now ^ seen[port]) & ~against | (now ^ register(MCP.against, port)) & against);
    seen[port] = now;
    if (!news || registers[MCP.flags][port]) return;
    registers[MCP.flags][port] = news;
    registers[MCP.caught][port] = now ^ register(MCP.upside, port);
    tell();
  }
  const heard = (port: number) => {
    memory.ports.registers[MCP.flags][port] = 0;
    memory.ports.seen[port] = read(port);
    tell();
  };
  const show = () => {
    ports.forEach((pins, port) => pins.forEach(({output, up}, i) => {
      const bit = (which: number) => (register(which, port) >> i & 1) === 1;
      output.drive(bit(MCP.inputs) ? undefined : bit(MCP.latch));
      up?.set(chip.powered && bit(MCP.ups) ? PULL_UP : 1e-12);
    }));
    tell();
  };
  const reset = chip.input(pin("/RST"), high => {
    if (!high) Object.assign(memory.ports, {registers: fresh(), seen: [0, 0]});
    show();
  });
  chip.starts(show);
  if (chip.powered) show();

  // Its registers are in pairs, or one port's after the other's.
  const placed = (at: number): [number, number] => register(MCP.settings, 0) & SPLIT ? [at & 15, at >> 4 & 1] : [at >> 1, at & 1];
  const bus = twoWire(chip, {sda: pin("SDA"), scl: pin("SCL")}, [onTwoWires(chip, "port at", called => reset.high && called === own(), {
    after(at) {
      const settings = register(MCP.settings, 0);
      if (settings & STAYS) return settings & SPLIT ? at : at ^ 1;
      return settings & SPLIT ? (at & 15) === MCP.latch ? at & 16 ^ 16 : at + 1 : at >= 2 * MCP.latch + 1 ? 0 : at + 1;
    },
    read(at) {
      const [which, port] = placed(at);
      if (which === MCP.port) {
        const now = read(port) ^ register(MCP.upside, port);
        heard(port);
        return now;
      }
      if (which === MCP.caught) {
        const then = register(which, port);
        heard(port);
        return then;
      }
      return memory.ports.registers[which]?.[port] ?? 0;
    },
    write(at, value) {
      const [which, port] = placed(at);
      const {registers} = memory.ports;
      if (which === MCP.settings) registers[which] = [value & 0x7e | value & SPLIT, value & 0x7e | value & SPLIT];
      else if (which === MCP.port || which === MCP.latch) registers[MCP.latch][port] = value;
      else if (which < MCP.flags) registers[which][port] = value;
      if (which === MCP.wants) memory.ports.seen[port] = read(port);
      show();
    },
  })]);
  return () => {
    if (!reset.high) return "held in reset: its /RST pin is low";
    const outputs = ports.flatMap((pins, port) => pins.flatMap(({name}, i) => register(MCP.inputs, port) >> i & 1 ? [] : [{name, high: (register(MCP.latch, port) >> i & 1) === 1}]));
    return busTrouble(bus, own()) ?? (!bus.heard ? undefined : outputs.length ? `${outputs.length} output${outputs.length > 1 ? "s" : ""}, ${highOnes(outputs)}` : "all its pins are inputs");
  };
};

// --- MCP3008: volts on eight pins, as a number from 0 to 1023 ---

const MOST = 1023;

/** It's told and answers a bit at a time, wherever in a byte a program begins: a 1 to start, whether it's one
 *  pin or two against each other, which, and from then on what it read, the highest bit first. */
export const mcp3008: ModuleWork = (chip, pin) => {
  const channels = names(8, i => `CH${i}`).map(name => chip.b.pin(pin(name)));
  const top = chip.b.pin(pin("VREF"));
  // `bits`: what it was told since the start bit, or -1 before that. `shown`: how many bits it has let out.
  const memory = chip.remember({adc: {on: false, bits: -1, told: 0, value: 0, shown: 0, asked: false}});
  const out = chip.output(pin("DOUT"), {ohms: 60, amps: 0.02, delay: 60e-9});
  const into = chip.input(pin("DIN"));
  const measure = () => {
    const {told} = memory.adc;
    const channel = told & 7;
    const [plus, minus] = told & 8 ? [channels[channel], undefined] : [channels[channel], channels[channel ^ 1]];
    const volts = chip.voltsOn(plus) - (minus ? chip.voltsOn(minus) : 0);
    return Math.max(0, Math.min(MOST, Math.floor(volts / Math.max(0.1, chip.voltsOn(top)) * (MOST + 1))));
  };
  chip.input(pin("CLK"), high => {
    const {adc} = memory;
    if (!adc.on) return;
    if (high) {
      if (adc.bits >= 4) return;
      if (adc.bits < 0) {
        if (into.high) Object.assign(adc, {bits: 0, told: 0, shown: 0});
        return;
      }
      adc.told = adc.told << 1 | (into.high ? 1 : 0);
      if (++adc.bits === 4) Object.assign(adc, {value: measure(), asked: true});
    } else if (adc.bits >= 4) {
      // Nothing for a clock, a 0, then its ten bits, and those again the other way round.
      const at = ++adc.shown - 3;
      if (at === -1) out.drive(false);
      else if (at >= 0) out.drive((adc.value >> (at < 10 ? 9 - at : at - 9) & 1) === 1 && at < 19);
    }
  });
  const select = chip.input(pin("/CS"), high => {
    Object.assign(memory.adc, {on: !high, bits: -1, shown: 0});
    if (high) out.drive(undefined);
  });
  return () => !select.high && !memory.adc.asked ? "its /CS pin stays low: a program lets go of it between readings" : memory.adc.asked ? "a program reads it" : undefined;
};
