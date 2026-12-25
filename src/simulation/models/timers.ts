import {Pull, Regulator} from "../engine/devices";
import type {SimPart} from "../netlist/netlist";
import {SETTLING} from "./logic";
import {type PartBuilder, type PartModel, pinsBy} from "./part-builder";

// The 555 and its twin, built as their data sheet draws them: three equal resistors that make 1/3 and
// 2/3 of the supply, two comparators, a latch, an output and a discharge transistor. So what's put on
// its CTRL pin, or a TRIG held low too long, does here what it does on a real one.

interface TimerType {
  least: number;
  most: number;
  // Each of its three resistors, and what it runs on beside them.
  divider: number;
  idleOhms: number;
  cmos: boolean;
}

const BIPOLAR: TimerType = {least: 4.5, most: 16, divider: 5000, idleOhms: 1700, cmos: false};
const CMOS: TimerType = {least: 2, most: 15, divider: 100e3, idleOhms: 60e3, cmos: true};

interface TimerPins {
  gnd: number;
  trig: number;
  out: number;
  reset: number;
  ctrl: number;
  thresh: number;
  disch: number;
  vcc: number;
}

const COMPARATOR_DELAY = 100e-9;

// Whether it had its supply, and what its latch held.
interface TimerMemory {
  on: boolean;
  high: boolean;
}

function timer(b: PartBuilder, type: TimerType, pins: TimerPins, own: TimerMemory, where: string) {
  const gnd = b.pin(pins.gnd), vcc = b.pin(pins.vcc), ctrl = b.pin(pins.ctrl), out = b.pin(pins.out), disch = b.pin(pins.disch);
  const trig = b.pin(pins.trig), thresh = b.pin(pins.thresh), reset = b.pin(pins.reset);
  const third = b.inside();
  b.resistor(vcc, ctrl, type.divider);
  b.resistor(ctrl, third, type.divider);
  b.resistor(third, gnd, type.divider);
  b.resistor(vcc, gnd, type.idleOhms);
  // Left open, a bipolar one's RESET reads high.
  if (!type.cmos) b.resistor(vcc, reset, 100e3);

  // High is two junctions below the supply on a bipolar one, and nearly all of it on a CMOS one.
  const up = b.device(type.cmos
    ? new Pull(out, vcc, 200, 0.03, 0, false)
    : new Regulator(vcc, gnd, out, {volts: 1000, dropout: 1.25, ohms: 4.5, limit: 0.25}, false, false));
  const down = b.device(new Pull(out, gnd, type.cmos ? 25 : 8, type.cmos ? 0.15 : 0.25, 0, false));
  const dump = b.device(new Pull(disch, gnd, type.cmos ? 20 : 14, 0.2, 0, false));

  // One that was running when the circuit was changed holds its output as it was until that has
  // settled, and only then looks at its pins.
  let holding = own.on;
  // One that has just got its supply waits as long with its output low: a TRIG on its way up to the
  // supply starts nothing.
  let ready = own.on;
  let powered = own.on, low = false, over = false, awake = own.on;
  const show = () => {
    up.on = powered && own.high;
    down.on = powered && !own.high;
    dump.on = powered && !own.high;
    b.circuit.jumped = true;
  };
  let changes = 0;
  const decide = () => {
    if (holding) return;
    // RESET beats TRIG, and TRIG beats THRESH; with none of them it stays as it is.
    const next = !powered || !awake || !ready ? false : low ? true : over ? false : own.high;
    if (next === own.high) return;
    own.high = next;
    const change = ++changes;
    b.circuit.after(COMPARATOR_DELAY, () => {
      if (change === changes) show();
    });
  };
  const at = (terminal: {node: number}) => (volts: Float64Array) => volts[terminal.node];
  const [vGnd, vCtrl, vThird, vTrig, vThresh, vReset, vOut] = [gnd, ctrl, third, trig, thresh, reset, out].map(at);
  const settled = (then: () => void) => b.circuit.after(SETTLING, then);
  const power = (on: boolean) => {
    if (holding) return;
    if (on && !own.on) {
      ready = false;
      settled(() => {
        ready = true;
        decide();
      });
    }
    powered = own.on = on;
    decide();
    show();
  };
  const supplied = b.supply(vcc, gnd, type, power);
  if (holding) {
    show();
    settled(() => {
      holding = false;
      power(supplied.powered);
    });
  }
  b.circuit.watch({value: volts => vReset(volts) - vGnd(volts) - 0.7, positive: awake, slack: 1e-3, changed: value => { awake = value; decide(); }});
  b.watch(volts => vThird(volts) - vTrig(volts), value => { low = value; decide(); });
  b.watch(volts => vThresh(volts) - vCtrl(volts), value => { over = value; decide(); });

  b.limit("current", type.cmos ? 0.1 : 0.2, volts => Math.abs(up.on ? up.current(type.cmos ? 0 : 2, volts) : down.on ? down.current(0, volts) : 0), {where});
  b.limit("power", 0.6, volts => {
    if (up.on) return Math.abs(up.current(type.cmos ? 0 : 2, volts)) * Math.max(0, volts[vcc.node] - vOut(volts));
    return down.on ? down.current(0, volts) * (vOut(volts) - vGnd(volts)) + dump.current(0, volts) * (volts[disch.node] - vGnd(volts)) : 0;
  }, {over: 1, where});
  return () => !powered ? "no supply" : !awake ? "held in reset" : own.high ? "output high" : "output low";
}

const isCmos = (part: SimPart) => /TLC555|LMC555|ICM75|7555|7556|TLC556|TS555|CMOS/i.test(part.name);

const NE555_PINS = {
  gnd: [1, "GND"], trig: [2, "TRIG", "TRIGGER", "TR"], out: [3, "OUT", "OUTPUT", "Q"], reset: [4, "RESET", "RST", "/RESET", "R"],
  ctrl: [5, "CTRL", "CONT", "CV", "CONTROL"], thresh: [6, "THRESH", "THRES", "THR", "THRESHOLD"], disch: [7, "DISCH", "DIS", "DISCHARGE"], vcc: [8, "VCC", "VDD", "V+"],
} satisfies Record<keyof TimerPins, [number, ...string[]]>;

export const NE555: PartModel = {
  build(b) {
    const type = isCmos(b.part) ? CMOS : BIPOLAR;
    const own = b.remember<TimerMemory>({on: false, high: false});
    b.status(timer(b, type, pinsBy(b.part, NE555_PINS), own, "its output"));
  },
  power: part => {
    const {vcc, gnd} = pinsBy(part, NE555_PINS);
    const {least, most} = isCmos(part) ? CMOS : BIPOLAR;
    return {takes: [{plus: vcc, minus: gnd, volts: 9, least, most}]};
  },
};

export const NE556: PartModel = {
  build(b) {
    const type = isCmos(b.part) ? CMOS : BIPOLAR;
    const memory = b.remember<Record<"first" | "second", TimerMemory>>({first: {on: false, high: false}, second: {on: false, high: false}});
    const [one, two] = [
      timer(b, type, {disch: 1, thresh: 2, ctrl: 3, reset: 4, out: 5, trig: 6, gnd: 7, vcc: 14}, memory.first, "output 1"),
      timer(b, type, {disch: 13, thresh: 12, ctrl: 11, reset: 10, out: 9, trig: 8, gnd: 7, vcc: 14}, memory.second, "output 2"),
    ];
    b.status(() => `1: ${one()}, 2: ${two()}`);
  },
  power: () => ({takes: [{plus: 14, minus: 7, volts: 9, least: 4.5, most: 16}]}),
};
