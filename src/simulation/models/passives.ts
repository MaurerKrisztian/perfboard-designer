import type {PartBuilder, PartModel} from "./part-builder";
import type {Conductance, Terminal} from "../engine/circuit";
import {ampsOf, faradsOf, henriesOf, ohmsOf, quantity, unread, voltsOf, wattsOf} from "./values";

// Parts with no gain of their own: resistors and what varies like one (a pot, a light sensor, a
// thermistor), capacitors, coils, a fuse.

const RESISTOR_WATTS = 0.25;

// The power two terminals' resistance turns to heat.
const heat = (item: Conductance) => (volts: Float64Array) => {
  const amps = item.current(volts);
  return amps * amps / item.siemens;
};

function resistor(b: PartBuilder, watts = RESISTOR_WATTS) {
  const ohms = ohmsOf(b.part.value);
  if (ohms === undefined) b.assume(`is taken as 1 kΩ, ${unread(b.part.value)}`);
  const item = b.resistor(b.pin(1), b.pin(2), ohms ?? 1000);
  b.limit("power", wattsOf(b.part.value) ?? watts, heat(item), {over: 1});
}

// --- Capacitors ---

// A capacitor's leads and plates have resistance too, an electrolytic's more the smaller it is.
const seriesOhms = (farads: number, polarized: boolean) => polarized ? Math.min(5, Math.max(0.02, 3e-5 / farads)) : 0.02;

function capacitor(b: PartBuilder, polarized: boolean, positivePin = 2, fallback = 10e-6) {
  const {part} = b;
  const known = faradsOf(part.value, polarized);
  const farads = known || (polarized ? fallback : 100e-9);
  if (!known) b.assume(`is taken as ${quantity(farads, "F")}, ${unread(part.value)}`);
  // The tantalum footprint has its positive lead first, unlike the electrolytics.
  const [plus, minus] = polarized ? [b.pin(positivePin), b.pin(3 - positivePin)] : [b.pin(1), b.pin(2)];
  const item = b.capacitor(plus, minus, farads, seriesOhms(farads, polarized));
  const rated = voltsOf(part.value);
  if (rated) b.limit("voltage", rated, () => Math.abs(item.volts));
  if (polarized) b.limit("reverse", 1, () => -item.volts, {over: 0.05});
}

const polarized: PartModel = {build: b => capacitor(b, true)};

function inductor(b: PartBuilder) {
  const known = henriesOf(b.part.value);
  const henries = known || 100e-6;
  if (!known) b.assume(`is taken as ${quantity(henries, "H")}, ${unread(b.part.value)}`);
  // A small coil's winding: about an ohm for 100 µH, going up as its wire gets longer.
  b.inductor(b.pin(1), b.pin(2), henries, Math.min(500, Math.sqrt(henries / 100e-6)));
}

// --- What's turned, lit or warmed ---

// How much of its track is between the wiper and pin 1's end at a turn: the same for a linear one (a B
// in its value); for a volume control's (an A, "log") little at first, a tenth of it at the middle; for
// a C the other way round.
function taperOf(value = ""): (turn: number) => number {
  const audio = (turn: number) => (81 ** turn - 1) / 80;
  if (/(^|[^a-z])C\s?\d|\d\s?[kM]?C(?![a-z])|anti|rev/i.test(value)) return turn => 1 - audio(1 - turn);
  return /(^|[^a-z])A\s?\d|\d\s?[kM]?A(?![a-z])|log|audio/i.test(value) ? audio : turn => turn;
}

// A track with a wiper on it, of a potentiometer that takes `watts` in all.
function track(b: PartBuilder, first: Terminal, wiper: Terminal, last: Terminal, ohms: number, watts: number) {
  const share = taperOf(b.part.value);
  // Its ends never quite reach the metal.
  const below = (turn: number) => 1 / Math.max(1, ohms * share(turn) + 1);
  const above = (turn: number) => 1 / Math.max(1, ohms * (1 - share(turn)) + 1);
  const lower = b.circuit.conductance(first, wiper, 1);
  const upper = b.circuit.conductance(wiper, last, 1);
  const heats = [heat(lower), heat(upper)];
  b.limit("power", wattsOf(b.part.value) ?? watts, volts => heats[0](volts) + heats[1](volts), {over: 1, where: "its track"});
  // Turned to an end there's no track left to warm: it's the wiper that burns.
  b.limit("current", 0.1, volts => Math.max(Math.abs(lower.current(volts)), Math.abs(upper.current(volts))), {where: "its wiper"});
  return (turn: number) => {
    lower.adjust(below(turn));
    upper.adjust(above(turn));
  };
}

function potentiometer(b: PartBuilder, label: string, watts: number) {
  const known = ohmsOf(b.part.value, true);
  if (known === undefined) b.assume(`is taken as 10 kΩ, ${unread(b.part.value)}`);
  const turnTo = track(b, b.pin(1), b.pin(2), b.pin(3), known ?? 10e3, watts);
  turnTo(b.control({id: "turn", kind: "slider", label, value: 0.5, min: 0, max: 1}, turnTo));
}

function dualPotentiometer(b: PartBuilder) {
  const known = ohmsOf(b.part.value, true);
  if (known === undefined) b.assume(`is taken as 2 × 10 kΩ, ${unread(b.part.value)}`);
  const tracks = [[1, 2, 3], [4, 5, 6]].map(([first, wiper, last]) => track(b, b.pin(first), b.pin(wiper), b.pin(last), known ?? 10e3, 0.05));
  const turnTo = (turn: number) => tracks.forEach(set => set(turn));
  turnTo(b.control({id: "turn", kind: "slider", label: "Knob", value: 0.5, min: 0, max: 1}, turnTo));
}

// The resistance at 10 lux (a dim room) of the usual light sensors, by the end of their type's name.
const LIGHT_SENSORS: [RegExp, number][] = [[/5506/, 3.5e3], [/5516/, 7.5e3], [/5528/, 15e3], [/5537/, 30e3], [/5539/, 75e3], [/5549/, 150e3], [/P8103/i, 24e3]];

// A light sensor's resistance falls as the light on it grows: 10 kΩ or so in a dim room, a few hundred
// ohms in daylight.
function photoresistor(b: PartBuilder) {
  const {value = ""} = b.part;
  const at10 = LIGHT_SENSORS.find(([name]) => name.test(value))?.[1] ?? ohmsOf(value) ?? 10e3;
  const item = b.circuit.conductance(b.pin(1), b.pin(2), 1);
  const lit = (lux: number) => item.adjust(1 / Math.min(1e6, at10 * (lux / 10) ** -0.7));
  lit(b.control({id: "light", kind: "slider", label: "Light", value: 200, min: 0.1, max: 10000, unit: "lux", log: true}, lit));
  b.limit("power", 0.1, heat(item));
}

// How many times its resistance at 25 °C a thermistor has at a temperature, by the formula of the maker
// of the catalog's (Vishay's NTCLE100E3, the 10 kΩ one): it falls by about 4 % a degree.
const thermistorShare = (celsius: number) => {
  const kelvin = celsius + 273.15;
  return Math.exp(-14.6337 + 4791.842 / kelvin - 115334 / kelvin ** 2 - 3.730535e6 / kelvin ** 3);
};

function thermistor(b: PartBuilder, positive = false) {
  if (positive) b.assume("uses a positive temperature coefficient of 0.8 % per °C at 25 °C");
  const at25 = ohmsOf(b.part.value, true);
  if (at25 === undefined) b.assume(`is taken as 10 kΩ at 25 °C, ${unread(b.part.value)}`);
  const item = b.circuit.conductance(b.pin(1), b.pin(2), 1);
  const warm = (celsius: number) => item.adjust(1 / ((at25 ?? 10e3) * (positive ? 1 + 0.008 * (celsius - 25) : thermistorShare(celsius))));
  warm(b.control({id: "temperature", kind: "slider", label: "Temperature", value: 25, min: -20, max: 120, unit: "°C"}, warm));
  b.limit("power", 0.1, heat(item));
}

// A fuse blows by the heat of the current over what it's made for: in a second or so at twice that, in
// hundredths of one when something is shorted, and not at all at a little more. Blown, it stays so
// until a new one is put in, and goes on saying what blew it.
const BLOWS_AT = 2.5;

function fuse(b: PartBuilder) {
  const known = ampsOf(b.part.value);
  const rated = known || 1;
  if (!known) b.assume(`is taken as a 1 A fuse, ${unread(b.part.value)}`);
  const memory = b.remember({blown: 0});
  const whole = rated / 0.1;
  const item = b.circuit.conductance(b.pin(1), b.pin(2), memory.blown ? 0 : whole);
  // How many times its rating goes through it, and how warm that has made it.
  let times = 0, warmth = 0, over = false;
  const warm = (seconds: number) => {
    b.circuit.after(seconds, () => {
      if (!over) return;
      const rate = Math.max(0.25, times ** 2 - 2);
      warmth += rate * seconds;
      if (warmth >= BLOWS_AT * 0.999) {
        memory.blown = times * rated;
        item.set(0);
      } else {
        warm(Math.min(0.02, (BLOWS_AT - warmth) / rate));
      }
    });
  };
  b.watch(volts => (times = Math.abs(item.current(volts)) / rated) - 1.5, more => {
    over = more;
    warmth = 0;
    if (more) warm(1e-3);
  });
  b.control({id: "replace", kind: "button", label: "New fuse", value: 0}, pressed => {
    if (!pressed) return;
    memory.blown = 0;
    item.set(whole);
  });
  b.limit("current", rated, volts => Math.abs(item.current(volts)));
  b.limit("blown", rated, () => memory.blown);
  b.status(() => memory.blown ? `blown by ${quantity(memory.blown, "A", 2)}` : "whole");
}

// Two mains windings on one core.
function transformer(b: PartBuilder) {
  b.assume("is not driven: a transformer needs the mains, which isn't simulated, so its windings are just wire");
  b.inductor(b.pin(1), b.pin(2), 10, 400);
  b.inductor(b.pin(3), b.pin(4), 0.05, 2);
}

const passesBothWays = () => ({passes: [[1, 2]] as [number, number][]});

function network(b: PartBuilder) {
  const ohms = ohmsOf(b.part.value);
  if (ohms === undefined) b.assume("uses seven 10 kΩ resistors with a common pin");
  for (let pin = 2; pin <= 8; pin++) {
    const branch = b.resistor(b.pin(1), b.pin(pin), ohms ?? 10000);
    b.limit("power", 0.125, heat(branch), {where: `R${pin - 1}`});
  }
}

// A polymer fuse stays hot across a fault and cools after power is removed.
function resettableFuse(b: PartBuilder) {
  const hold = ampsOf(b.part.value) || 0.5;
  b.assume(`holds ${quantity(hold, "A")}, trips at twice that and resets after a second without power`);
  const state = b.remember({hot: false});
  const cold = 10 * hold;
  const fuse = b.circuit.conductance(b.pin(1), b.pin(2), state.hot ? 0.001 : cold);
  let generation = 0;
  b.watch(v => state.hot ? 0.5 - Math.abs(v[fuse.a.node] - v[fuse.b.node]) : Math.abs(fuse.current(v)) / hold - 2, change => {
    const ticket = ++generation;
    if (change) b.circuit.after(state.hot ? 1 : 0.1, () => {
      if (ticket !== generation) return;
      state.hot = !state.hot;
      fuse.set(state.hot ? 0.001 : cold);
    });
  });
  b.status(() => state.hot ? "tripped" : "conducting");
}

const resistorPower: PartModel["power"] = part => (ohmsOf(part.value) ?? 1000) <= 50 ? passesBothWays() : {};

export const PASSIVES: Record<string, PartModel> = {
  "resistor": {
    build: resistor,
    // A supply gets through a small one (a fuse's, a filter's), not through a pull-up.
    power: resistorPower,
  },
  "cement-resistor-5w": {build: b => resistor(b, 5), power: resistorPower},
  "cement-resistor-10w": {build: b => resistor(b, 10), power: resistorPower},
  "sip-network": {build: network},
  "pptc": {build: resettableFuse, power: passesBothWays},
  "ptc-thermistor": {build: b => thermistor(b, true)},
  "horizontal-trimmer": {build: b => potentiometer(b, "Trimmer", 0.5)},
  "tantalum-capacitor": {build: b => capacitor(b, true, 1)},
  "supercapacitor": {build: b => capacitor(b, true, 2, 1)},
  "ferrite-bead": {
    build(b) {
      b.assume("uses a 1 µH coil with 0.1 Ω DC resistance. RF losses are omitted");
      b.inductor(b.pin(1), b.pin(2), 1e-6, 0.1);
    },
    power: passesBothWays,
  },
  "ceramic-capacitor": {build: b => capacitor(b, false)},
  "film-capacitor": {build: b => capacitor(b, false)},
  ...Object.fromEntries(["", "-6.3mm", "-8mm", "-10mm", "-12.5mm", "-16mm"].map(size => [`electrolytic-capacitor${size}`, polarized])),
  ...Object.fromEntries(["inductor", "drum-inductor", "air-core-inductor", "toroidal-inductor", "toroidal-inductor-upright"]
    .map(id => [id, {build: inductor, power: passesBothWays}])),
  "potentiometer": {build: b => potentiometer(b, "Knob", 0.2)},
  "trimmer": {build: b => potentiometer(b, "Trimmer", 0.5)},
  "potentiometer-dual": {build: dualPotentiometer},
  "ldr": {build: photoresistor},
  "thermistor": {build: thermistor},
  "fuse-holder": {build: fuse, power: passesBothWays},
  "jumper-cap": {build: b => { b.contact(b.pin(1), b.pin(2), true); }, power: passesBothWays},
  "transformer-ei30": {build: transformer},
};
