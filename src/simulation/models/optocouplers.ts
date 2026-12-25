import type {Terminal} from "../engine/circuit";
import {Bjt, Diode, Follower, Pull} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {type PartBuilder, type PartModel, pinsBy} from "./part-builder";
import {quantity} from "./values";

// An LED and what its light turns on, in one case: nothing but light goes from one side to the other,
// so a circuit can work something on a supply it has no wire to. How strong the one side is follows
// how much current the other gets, so an LED resistor that's too high leaves it half on.

type Volts = Float64Array;

// The infrared LED: 1.2 V at 20 mA. Its current is read across a small resistor behind it.
const SENSE_OHMS = 1;

function addSender(b: PartBuilder, anode: Terminal, cathode: Terminal, {volts, most, reverse}: {volts: number; most: number; reverse: number}) {
  const behind = b.inside();
  const led = b.device(new Diode(anode, behind, {volts, amps: 1e-3, n: 1.4, ohms: 2 * SENSE_OHMS}));
  b.resistor(behind, cathode, SENSE_OHMS);
  b.stray(anode, cathode, 30e-12);
  b.limit("current", most, now => led.current(0, now), {where: "its LED"});
  b.limit("reverse", reverse, now => now[cathode.node] - now[anode.node], {where: "its LED"});
  return {behind, amps: (now: Volts) => led.current(0, now)};
}

// --- With a transistor ---

interface Coupler {
  pins: {a: number; k: number; e: number; c: number; base?: number};
  // How much of the LED's current its transistor lets through, at 5 to 10 mA.
  ratio: (name: string) => number;
  gain: number;
  // The most its LED and its transistor take.
  led: number;
  reverse: number;
  volts: number;
  amps: number;
  watts: number;
}

// A PC817's last letter says how strong it is: A from 80 %, B from 130 %, C from 200 %, D from 300 %.
const RANKS: Record<string, number> = {A: 1.2, B: 1.9, C: 3, D: 4.5};
const PC817: Coupler = {
  pins: {a: 1, k: 2, e: 3, c: 4}, ratio: name => RANKS[/817-?([A-D])(?![A-Z])/i.exec(name)?.[1].toUpperCase() ?? ""] ?? 1.3,
  gain: 300, led: 0.05, reverse: 6, volts: 35, amps: 0.05, watts: 0.15,
};
// With its transistor's base on a pin, which is mostly left open.
const FOUR_N35: Coupler = {
  pins: {a: 1, k: 2, e: 4, c: 5, base: 6}, ratio: name => /4N2[5-8]|MCT2/i.test(name) ? 0.5 : 1.2,
  gain: 250, led: 0.06, reverse: 6, volts: 30, amps: 0.05, watts: 0.15,
};

const coupler = (type: Coupler): PartModel => ({
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const {pins, gain} = type;
    const anode = b.pin(pins.a), cathode = b.pin(pins.k), emitter = b.pin(pins.e), collector = b.pin(pins.c);
    const base = pins.base ? b.pin(pins.base) : b.inside();
    const led = addSender(b, anode, cathode, {volts: 1.05, most: type.led, reverse: type.reverse});
    const transistor = b.device(new Bjt(collector, base, emitter, {gain, saturation: 5e-14, early: 80, knee: 0.05}));
    // The light makes a small current in the transistor's base, which it makes many times bigger.
    const perAmp = type.ratio(b.part.name) / gain;
    const ohms = 1e6;
    b.device(new Follower(base, emitter, ohms, [[led.behind, perAmp * ohms / SENSE_OHMS], [cathode, -perAmp * ohms / SENSE_OHMS]]));
    // A big base catches the light, and makes it slow: some microseconds each way.
    b.stray(base, emitter, 200e-12);
    b.stray(base, collector, 8e-12);
    b.stray(collector, emitter, 6e-12);
    const across = (now: Volts) => now[collector.node] - now[emitter.node];
    const amps = (now: Volts) => transistor.current(0, now);
    b.limit("current", type.amps, amps, {where: "its transistor"});
    b.limit("voltage", type.volts, across, {where: "its transistor"});
    b.limit("reverse", 6, now => -across(now), {where: "its transistor"});
    b.limit("power", type.watts, now => Math.max(0, across(now) * amps(now)));
    b.status(now => {
      const lit = led.amps(now), through = amps(now);
      if (lit < 5e-5) return "off: no current through its LED";
      return `${across(now) < 0.4 ? "on" : "not fully on"}: ${quantity(lit, "A")} through its LED, ${quantity(Math.max(0, through), "A")} through its transistor`;
    });
  },
});

// --- With a fast logic output ---

// A 6N137's output, which needs a supply of its own, pulls low once its LED gets enough: about 3 mA for
// a usual one, and 5 mA for the least of them.
const ENOUGH = 3e-3;
const SURE = 5e-3;
const FAST_VOLTS = {least: 4.5, most: 5.5};
const fastPins = (part: SimPart) => pinsBy(part, {a: [2, "A"], k: [3, "K"], gnd: [5, "GND"], vo: [6, "VO"], ve: [7, "VE"], vcc: [8, "VCC"]});

const fast: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const at = fastPins(b.part);
    const vcc = b.pin(at.vcc), gnd = b.pin(at.gnd), output = b.pin(at.vo), enable = b.pin(at.ve);
    const led = addSender(b, b.pin(at.a), b.pin(at.k), {volts: 1.3, most: 0.02, reverse: 5});
    b.resistor(vcc, gnd, 5 / 7e-3);
    b.stray(output, gnd, 10e-12);
    const low = b.device(new Pull(output, gnd, 27, 0.06, 0, false));
    let lit = false, enabled = false;
    let count = 0;
    const show = () => {
      const on = supply.powered && enabled && lit, mine = ++count;
      b.circuit.after(50e-9, () => {
        if (mine !== count || low.on === on) return;
        low.on = on;
        b.circuit.jumped = true;
      });
    };
    const supply = b.supply(vcc, gnd, FAST_VOLTS, show);
    // Left open, its enable pin is high.
    b.resistor(enable, vcc, 5e3);
    b.watch(now => now[enable.node] - now[gnd.node] - (enabled ? 1.3 : 1.5), high => {
      enabled = high;
      show();
    });
    b.watch(now => (led.amps(now) - ENOUGH * (lit ? 0.9 : 1)) * 1e3, on => {
      lit = on;
      show();
    });
    b.limit("current", 0.05, now => low.current(0, now), {where: "its output"});
    b.limit("voltage", 7, now => now[output.node] - now[gnd.node], {where: "its output"});
    b.status(now => {
      if (!supply.powered) return "no supply";
      if (!enabled) return "off: its VE pin is low";
      const amps = led.amps(now), said = `${quantity(Math.max(0, amps), "A")} through its LED`;
      return lit ? `VO low: ${said}${amps < SURE ? ", and only 5 mA is sure to be enough" : ""}` : `VO open: ${said}`;
    });
  },
  power: part => {
    const at = fastPins(part);
    return {takes: [{plus: at.vcc, minus: at.gnd, volts: 5, ...FAST_VOLTS}]};
  },
};

// With how many pins a part of that name has: a module with four of them on it is another thing.
export const OPTOCOUPLERS: [RegExp, PartModel, number][] = [
  [/(PC|LTV|EL)-?817|TLP-?[56]21/i, coupler(PC817), 4],
  [/4N(2[5-8]|3[5-7])|MCT2|H11A1/i, coupler(FOUR_N35), 6],
  [/6N137|HCPL-?2601/i, fast, 8],
];
