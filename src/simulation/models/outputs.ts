import {Diode} from "../engine/devices";
import type {Terminal} from "../engine/circuit";
import {type PartBuilder, type PartModel, pinNamed} from "./part-builder";
import {ohmsOf, unread, voltsOf, wattsOf} from "./values";

// What a circuit is made to work: motors, relays, buzzers, speakers, servos.

const polar = (b: PartBuilder) => [b.pin(pinNamed(b.part, "+") ?? 1), b.pin(pinNamed(b.part, "-") ?? 2)];

// --- Motors ---

const TURN = 2 * Math.PI;

// A small DC motor (a toy's "130"): its winding, and the voltage it makes as it turns, which leaves
// less of the supply the faster it goes. What turns is a weight with friction, and a motor's voltage
// is to its speed as its torque is to its current: so a capacitor (the weight) beside a resistor (the
// friction and what it drives) behaves just as it does, and the voltage on it is the speed.
const MOTOR = {ohms: 2.2, henries: 1e-3, voltsPerTurn: 2.1e-3 * TURN, farads: 0.055, friction: 27, volts: 6, amps: 0.6};

function motor(b: PartBuilder) {
  const [plus, minus] = [b.pin(1), b.pin(2)];
  // One for more volts has more turns of thinner wire: the same motor, seen through a transformer.
  const rated = voltsOf(b.part.value) ?? 0;
  const turnsRatio = rated > MOTOR.volts ? rated / MOTOR.volts : 1;
  const square = turnsRatio ** 2;
  const spinning = b.inside();
  const winding = b.inductor(plus, spinning, MOTOR.henries * square, MOTOR.ohms * square);
  const weight = b.capacitor(spinning, minus, MOTOR.farads / square);
  const drag = b.resistor(spinning, minus, MOTOR.friction * square);
  // From running free to held still.
  const load = (value: number) => drag.adjust((1 / MOTOR.friction + (value >= 1 ? 2000 : value / (1 - value) / 4)) / square);
  load(b.control({id: "load", kind: "slider", label: "Load", value: 0, min: 0, max: 1}, load));
  // Its winding's turns next to each other, and what its iron loses, which keeps what's switched fast
  // from ringing on.
  b.stray(plus, minus, 1e-9);
  b.resistor(plus, minus, 1e3 * square);
  const turns = () => weight.volts / MOTOR.voltsPerTurn / turnsRatio;
  b.action("spin", turns);
  b.limit("voltage", MOTOR.volts * turnsRatio, volts => Math.abs(volts[plus.node] - volts[minus.node]), {over: 1});
  b.limit("current", MOTOR.amps / turnsRatio, () => Math.abs(winding.amps), {over: 3});
  b.status(() => Math.abs(turns()) < 0.5 ? "still" : `turning ${Math.round(Math.abs(turns()) * 60).toLocaleString("en")} times a minute${turns() < 0 ? ", backwards" : ""}`);
}

// Four coils with a common, a step for each change of which are on.
function stepper(b: PartBuilder) {
  const names = ["BLU", "PNK", "YEL", "ORG"];
  const common = b.pin(pinNamed(b.part, "+5V") ?? 5);
  const coils = names.map((name, i) => b.inductor(common, b.pin(pinNamed(b.part, name) ?? i + 1), 15e-3, 50));
  const memory = b.remember({at: 0, phase: 0});
  // Where the coils on pull its rotor, in eighths of a turn of the field.
  const pulled = () => {
    const on = coils.map(coil => coil.amps > 0.03);
    const x = Number(on[0]) - Number(on[2]), y = Number(on[1]) - Number(on[3]);
    return x || y ? (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8 : undefined;
  };
  const follow = () => {
    const phase = pulled();
    if (phase === undefined) return;
    const by = (phase - memory.phase + 12) % 8 - 4;
    if (by > -4) memory.at += by;
    memory.phase = phase;
  };
  coils.forEach(coil => b.watch(() => coil.amps - 0.03, follow, 1e-3));
  // 4096 half steps to a turn, through its gears.
  b.action("angle", () => memory.at * 360 / 4096);
  b.limit("current", 0.2, () => Math.max(...coils.map(coil => Math.abs(coil.amps))), {over: 2});
  b.status(() => `at ${Math.round(memory.at * 360 / 4096)}°`);
}

/** SG90 calibration in seconds, shared with the manual pin control. A sketch's servo library
 *  may use a different pulse range. The motor always follows the signal reaching its pin. */
export const SERVO_PULSES = {from: 0.5e-3, to: 2.5e-3};

// A servo turns to where the length of its pulses says.
function servo(b: PartBuilder) {
  const pin = (name: string, usual: number) => b.pin(pinNamed(b.part, name) ?? usual);
  const gnd = pin("GND", 1), vcc = pin("VCC", 2), signal = b.input(pinNamed(b.part, "PWM") ?? 3);
  const memory = b.remember({angle: 90, wanted: 90});
  const supply = b.supply(vcc, gnd, {least: 4, most: 6.5});
  b.resistor(vcc, gnd, 700);
  b.resistor(signal, gnd, 100e3);
  // What its motor takes while it turns.
  const turning = b.contact(vcc, gnd, false, 30);
  let moves = 0;
  let rose = NaN, last = b.circuit.time;
  // 60 degrees in 0.12 s, whenever it's asked.
  const move = () => {
    const most = (b.circuit.time - last) * 500;
    last = b.circuit.time;
    if (supply.powered) memory.angle += Math.max(-most, Math.min(most, memory.wanted - memory.angle));
    return memory.angle;
  };
  b.watch(volts => volts[signal.node] - volts[gnd.node] - 1.5, high => {
    const {time} = b.circuit;
    if (high) {
      rose = time;
      return;
    }
    const pulse = time - rose;
    if (!(pulse > 0.3e-3 && pulse < 3e-3)) return;
    move();
    memory.wanted = Math.max(0, Math.min(180, (pulse - SERVO_PULSES.from) / (SERVO_PULSES.to - SERVO_PULSES.from) * 180));
    const left = Math.abs(memory.wanted - memory.angle);
    if (left < 2) return;
    const count = ++moves;
    turning.set(true);
    b.circuit.after(left / 500, () => {
      if (count === moves) turning.set(false);
    });
  });
  b.action("angle", move);
  b.status(() => supply.powered ? `at ${Math.round(memory.angle)}°` : "no supply");
}

// --- What sounds ---

// An active buzzer has its oscillator inside: it only needs its voltage. A passive one sounds what it's
// sent: a coil that moves a disc (the catalog's, a CEM-1206S), or a piezo disc.
interface BuzzerType {
  volts: number;
  amps: number;
  most: number;
}

function activeBuzzer(value = ""): BuzzerType | undefined {
  // One for any voltage in a range has a piezo disc, which takes little.
  const range = /(\d+(?:\.\d+)?)\s*V?\s*(?:-|–|to|\.\.+)\s*(\d+(?:\.\d+)?)\s*V/i.exec(value);
  if (range) return {volts: Math.sqrt(Number(range[1]) * Number(range[2])), amps: 0.01, most: Number(range[2]) * 1.1};
  const volts = voltsOf(value) ?? (Number(/TMB\d\d[A-Z](\d\d)/i.exec(value)?.[1]) || undefined);
  return volts ? {volts, amps: 0.025, most: volts * 1.5} : undefined;
}

function buzzer(b: PartBuilder) {
  const [plus, minus] = polar(b);
  const {value = ""} = b.part;
  const across = (now: Float64Array) => now[plus.node] - now[minus.node];
  if (/piezo|disc/i.test(value)) {
    b.resistor(plus, minus, 100e3);
    b.capacitor(plus, minus, 20e-9, 50);
    b.sound(across, {full: 4});
    return;
  }
  if (/passive|magnetic|transducer|CEM-?12|\b42\s*(R|Ω|ohm)/i.test(value)) {
    const coil = b.inductor(plus, minus, 4e-3, 42);
    b.stray(plus, minus, 200e-12);
    b.sound(() => coil.amps, {full: 0.04});
    b.limit("power", 0.3, () => coil.amps * coil.amps * 42, {over: 1});
    return;
  }
  const known = activeBuzzer(value);
  if (!known) b.assume(`is taken as an active one for 3 to 24 V, which sounds by itself, ${unread(b.part.value)}. For one that needs a signal, write “passive” as its value`);
  const {volts, amps, most} = known ?? activeBuzzer("3-24V") as BuzzerType;
  // Nothing below a third of its voltage or so.
  const item = b.device(new Diode(plus, minus, {volts: 0.3 * volts, amps: 1e-3, n: 4, ohms: 0.55 * volts / amps}));
  b.capacitor(plus, minus, 1e-9);
  b.sound(now => Math.max(0, item.current(0, now)), {full: amps * (amps < 0.02 ? 0.5 : 1), tone: 2400});
  b.limit("voltage", most, across, {over: 0.5});
  b.limit("reverse", 1, now => -across(now), {over: 0.05});
  b.status(now => item.current(0, now) > 0.15 * amps ? "sounding" : "silent");
}

function speaker(b: PartBuilder) {
  const [plus, minus] = polar(b);
  const ohms = ohmsOf(b.part.value) || 8;
  const coil = b.inductor(plus, minus, 0.35e-3 * ohms / 8, ohms * 0.9);
  // What it does above its coil's reach.
  b.resistor(plus, minus, ohms * 40);
  b.sound(() => coil.amps, {full: Math.sqrt(0.5 / ohms)});
  b.limit("power", wattsOf(b.part.value) ?? 0.5, () => coil.amps * coil.amps * ohms, {over: 1});
}

// --- Relays ---

interface RelayType {
  volts: number;
  ohms: number;
}

// A relay's coil by its value, as makers and shops write them: "5V", "G5V-2 12VDC", "DC5V",
// "SRD-05VDC-SL-C", "HFD27/005-S". What its contacts take isn't its coil's: "10A 250VAC".
function relayType(value: string | undefined): RelayType | undefined {
  const said = (value ?? "").replace(/G\d[A-Z]{1,3}-?\w*/i, " ").replace(/[\d.]+\s*(VAC|A\b)/gi, " ");
  const volts = voltsOf(said) ?? (Number((/DC\s*-?0*(\d+)|(\d+)\s*DC/i.exec(said) ?? /(?:^|[^\d.])0*(3|5|6|9|12|24|48)(?!\d)/.exec(said))?.slice(1).find(Boolean)) || undefined);
  if (!volts) return undefined;
  // The catalog's (a G5V-2) takes half a watt; the blue cubes on relay boards 0.36 W.
  return {volts, ohms: volts * volts / (/SRD|SLA|JQC/i.test(value ?? "") ? 0.36 : 0.5)};
}

// A coil that pulls its contacts over at three quarters of its voltage and lets go at a third.
function relayCoil(b: PartBuilder, a: Terminal, c: Terminal, type: RelayType, move: (on: boolean) => void) {
  const coil = b.inductor(a, c, type.ohms * 2e-3, type.ohms);
  // The turns next to each other: with no diode across it, what they do when it's switched off.
  b.capacitor(a, c, 200e-12, 100);
  const memory = b.remember({on: false});
  const pullsIn = 0.72 * type.volts / type.ohms, letsGo = 0.3 * type.volts / type.ohms;
  b.watch(() => Math.abs(coil.amps) - (memory.on ? letsGo : pullsIn), moves(b, memory, move, 6e-3, 4e-3), 1e-5);
  b.action("contact", () => Number(memory.on));
  b.limit("power", 1.8 * type.volts * type.volts / type.ohms, () => coil.amps * coil.amps * type.ohms, {over: 3, where: "its coil"});
  return memory;
}

// What moves a relay's contacts a moment after its coil says so, if it hasn't changed its mind by
// then. One that was on when the circuit was changed lets go unless its coil is still on.
function moves(b: PartBuilder, memory: {on: boolean}, move: (on: boolean) => void, onAfter: number, offAfter: number) {
  let count = 0;
  const follow = (on: boolean) => {
    const change = ++count;
    b.circuit.after(on ? onAfter : offAfter, () => {
      if (change !== count) return;
      memory.on = on;
      move(on);
    });
  };
  move(memory.on);
  if (memory.on) follow(false);
  return follow;
}

function relay(b: PartBuilder, songle = false) {
  const known = songle ? {volts: 5, ohms: 25 / 0.36} : relayType(b.part.value);
  if (!known) b.assume(`is taken as one with a 5 V coil, ${unread(b.part.value)}`);
  // COM, NC, NO for each pole.
  const poles = songle ? [[1, 4, 3]] : [[2, 3, 4], [7, 6, 5]];
  const contacts = poles.map(([common, closed, open]) => ({
    nc: b.contact(b.pin(common), b.pin(closed), true), no: b.contact(b.pin(common), b.pin(open), false),
  }));
  for (const {nc, no} of contacts) {
    b.limit("current", songle ? 10 : 2, volts => Math.max(Math.abs(nc.amps(volts)), Math.abs(no.amps(volts))), {where: "its contacts"});
  }
  const memory = relayCoil(b, b.pin(songle ? 2 : 1), b.pin(songle ? 5 : 8), known ?? {volts: 5, ohms: 50}, on => contacts.forEach(({nc, no}) => {
    (on ? nc : no).set(false);
    (on ? no : nc).set(true);
  }));
  b.status(() => memory.on ? "pulled in: COM joined to NO" : "at rest: COM joined to NC");
}

// A relay on a board of its own, with what drives it: IN pulled low turns it on.
function relayModule(b: PartBuilder) {
  const pin = (name: string, usual: number) => b.pin(pinNamed(b.part, name) ?? usual);
  const vcc = pin("VCC", 1), gnd = pin("GND", 2), input = b.input(pinNamed(b.part, "IN") ?? 3);
  b.assume("is turned on by a low IN, as most relay boards are");
  b.supply(vcc, gnd, {least: 4, most: 6});
  // Its input lights an optocoupler's LED from VCC.
  const lamp = b.inside();
  b.device(new Diode(vcc, lamp, {volts: 1.1, amps: 1e-3, n: 1.6, ohms: 5}));
  const drive = b.resistor(lamp, input, 1000);
  const coil = b.contact(vcc, gnd, false, 70);
  const memory = b.remember({on: false});
  b.watch(volts => drive.current(volts) - 1e-3, moves(b, memory, on => coil.set(on), 6e-3, 4e-3), 1e-5);
  b.action("contact", () => Number(memory.on));
  b.light("relay", "#ff3b30", () => memory.on ? 0.01 : 0, 0.01);
  b.status(() => memory.on ? "relay on" : "relay off");
}

export const OUTPUTS: Record<string, PartModel> = {
  "dc-motor-130": {build: motor},
  "stepper-28byj48": {build: stepper},
  "servo-sg90": {build: servo, power: part => ({takes: [{plus: pinNamed(part, "VCC") ?? 2, minus: pinNamed(part, "GND") ?? 1, volts: 5, least: 4, most: 6.5}]})},
  "buzzer": {build: buzzer},
  "speaker-28": {build: speaker},
  "speaker-40": {build: speaker},
  "songle-srd-05vdc-sl-c": {build: b => relay(b, true)},
  "relay-dpdt": {build: relay},
  "relay-module": {build: relayModule, power: part => ({takes: [{plus: pinNamed(part, "VCC") ?? 1, minus: pinNamed(part, "GND") ?? 2, volts: 5, least: 4, most: 6}]})},
};
