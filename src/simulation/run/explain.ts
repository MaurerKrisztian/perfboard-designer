import type {MachineNotice} from "../../emulator";
import {quantity} from "../models/values";
import type {SimulationCircuit, SimulationFrame} from "./simulation";

// What a running circuit says for itself, in plain words: what's too much for a part, what has no
// supply, what was taken for granted. Each says what's wrong as someone who has built a circuit or
// two would, with the numbers, and what to do about it where that's known. The editor's panel and the
// agents' tool show the same ones.

export interface SimulationNotice {
  // What kind it is, for a program: one kind keeps its name.
  kind: "no-supply" | "short" | "overload" | "backwards" | "unpowered" | "low-supply" | "ground-apart" | "program" | "floating" | "not-simulated" | "assumed";
  // "error": it wouldn't work, or not for long. "warning": likely a mistake. "note": worth knowing.
  level: "error" | "warning" | "note";
  // What it's about: places in the circuit's lists.
  part?: number;
  supply?: number;
  pin?: number;
  text: string;
  advice?: string;
}

const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

/** The usual value at or above a resistance. */
export function nextResistor(ohms: number): number {
  const decade = 10 ** Math.floor(Math.log10(Math.max(1, ohms)));
  return (E12.find(value => value * decade >= ohms * 0.999) ?? 10) * decade;
}

const LEVELS = {error: 0, warning: 1, note: 2};

/** What there is to say about a circuit as it was in a frame, the worst first. */
export function explain(circuit: SimulationCircuit, frame: SimulationFrame): SimulationNotice[] {
  const notices = [...supplyNotices(circuit, frame), ...limitNotices(circuit, frame), ...chipNotices(circuit, frame), ...programNotices(circuit, frame), ...restNotices(circuit)];
  return notices.sort((a, b) => LEVELS[a.level] - LEVELS[b.level]);
}

function supplyNotices(circuit: SimulationCircuit, frame: SimulationFrame): SimulationNotice[] {
  const {supplies, parts} = circuit;
  if (!parts.length) return [];
  if (!supplies.length) {
    return [{
      kind: "no-supply", level: "error", text: "Nothing here supplies the circuit, so nothing happens.",
      advice: "Put in a battery or a connector, or write “+9V” and “GND” by the holes its supply comes in at",
    }];
  }
  return supplies.flatMap((supply, i): SimulationNotice[] => {
    const limit = circuit.limits.findIndex(item => item.supply === i);
    // A signal generator doesn't mind being shorted.
    if (!supply.on || supply.wave || !(frame.strain[limit] > 1)) return [];
    const amps = frame.strain[limit] * supply.fair;
    const left = frame.volts[supply.plus.net] - frame.volts[supply.minus.net];
    // It gives all it can and has next to nothing left across it.
    if (left < 0.35 * supply.volts) {
      return [{
        kind: "short", level: "error", supply: i, text: `${supply.name} is shorted: it gives ${quantity(amps, "A", 2)} and only ${quantity(Math.abs(left) < 1e-3 ? 0 : left, "V", 2)} is left of its ${quantity(supply.volts, "V")}.`,
        advice: "Look for a wire, a strip or a part turned on that joins + straight to −",
      }];
    }
    return [{
      kind: "overload", level: "warning", supply: i, text: `${supply.name} gives ${quantity(amps, "A", 2)}, more than the ${quantity(supply.fair, "A", 2)} it can for long.`,
    }];
  });
}

const UNITS = {current: "A", power: "W", "output-power": "W", voltage: "V", reverse: "V", input: "V", blown: "A"};
// Where a coil's kick lands on a transistor.
const KICKED = /collector|drain/;
// What nobody puts a heat sink on.
const NO_SINK = /speaker|buzzer|relay|motor|potentiometer|trimmer|thermistor|ldr|inductor|diode/;

function limitNotices(circuit: SimulationCircuit, frame: SimulationFrame): SimulationNotice[] {
  const {limits, parts} = circuit;
  // The worst of each part's, and what a coil's kick does to a transistor beside it, as that has a cure
  // of its own.
  const worst = new Map<string, number>();
  limits.forEach(({part, kind, where = ""}, i) => {
    if (part === undefined || !(frame.strain[i] > 1.02)) return;
    const about = kind === "voltage" && KICKED.test(where) ? `${part} kicked` : `${part}`;
    const other = worst.get(about);
    // Backwards says why the rest is.
    const rank = (at: number) => frame.strain[at] * (limits[at].kind === "reverse" ? 100 : 1);
    if (other === undefined || rank(i) > rank(other)) worst.set(about, i);
  });
  return [...worst.values()].map((i): SimulationNotice => {
    const {kind, most, where, over, led} = limits[i];
    const part = limits[i].part as number;
    const {ref, definitionId = "", value} = parts[part];
    const amount = quantity(frame.strain[i] * most, UNITS[kind], 2), allowed = quantity(most, UNITS[kind], 2);
    const at = where ? ` (${where})` : "";
    // What breaks a part at once is worse than what it takes for a while.
    const far = frame.strain[i] > (kind === "voltage" && !over ? 1.35 : 1.5);
    const level = far || kind === "reverse" || kind === "blown" ? "error" : "warning";
    const say = (text: string, advice?: string): SimulationNotice => ({kind: kind === "reverse" ? "backwards" : "overload", level, part, text, ...(advice ? {advice} : {})});
    if (kind === "reverse") {
      return /capacitor/.test(definitionId) ? say(`${ref} is in backwards: it has ${amount} across it the wrong way round.`, "Turn it round: its longer lead goes to the more positive side")
        : say(`${ref}${at} has ${amount} across it the wrong way round, more than the ${allowed} it holds back.`, "Check which way round it is");
    }
    if (kind === "blown") return say(`${ref} has blown: ${amount} went through it, and it's made for ${allowed}.`, "Find what took so much, then put in a new one");
    if (kind === "input") return say(`${ref}'s ${where} is ${amount} above its own supply.`, "Run the two from the same voltage, or put a divider in between");
    if (led) return say(`${ref}${at} gets ${amount}: over ${allowed} it burns out.`, ledAdvice(circuit, frame, part));
    if (kind === "current") return say(`${ref} carries ${amount}${where ? ` in ${where}` : ""}, more than the ${allowed} it's made for.`);
    if (kind === "output-power") return say(`${ref} delivers ${amount}, above its continuous output rating of ${allowed}.`);
    if (kind === "power") {
      return /resistor/.test(definitionId) ? say(`${ref} turns ${amount} into heat, more than its ${allowed}: it would scorch.`, `Use one made for ${frame.strain[i] * most > 0.9 ? "more heat" : "1 W"}, or a higher value than ${value ?? "1 kΩ"}`)
        : say(`${ref} gets too hot: it turns ${amount} into heat${at}, and about ${allowed} is what it takes${NO_SINK.test(definitionId) ? "" : " without a heat sink"}.`);
    }
    if (KICKED.test(where ?? "")) {
      return say(`${ref} gets ${amount} across ${where}, more than its ${allowed}.`, "If it switches a relay, a motor or a coil, put a diode (1N4007) across that, its band to the +");
    }
    return say(`${ref} gets ${amount}${where ? ` across ${where}` : ""}, more than the ${allowed} it takes.`);
  });
}

// The resistor an LED needs, from what's across it and the supply.
function ledAdvice(circuit: SimulationCircuit, frame: SimulationFrame, part: number): string {
  const {supplies, parts} = circuit;
  const pins = parts[part].pins;
  const volts = Math.max(...supplies.filter(supply => supply.on).map(supply => supply.volts), 0);
  // With nothing to hold its current back it has more across it than it would.
  const across = pins.length === 2 ? Math.min(3.3, 0.7 * volts, Math.abs(frame.volts[pins[0].net] - frame.volts[pins[1].net])) : 2;
  const wanted = nextResistor((volts - across) / 0.015);
  const beside = pins.length === 2 && pins.flatMap(pin => circuit.nets[pin.net].pins.length === 2 ? circuit.nets[pin.net].pins : [])
    .map(([other]) => parts[other]).find(other => other.definitionId === "resistor");
  return beside ? `Make ${beside.ref} ${quantity(wanted, "Ω", 2)} or more` : `Put a resistor of ${quantity(wanted, "Ω", 2)} or more in series with it`;
}

const pinText = (circuit: SimulationCircuit, part: number, number: number | undefined) => {
  const pin = circuit.parts[part].pins.find(item => item.pin === number);
  const name = pin?.mark ?? pin?.label;
  return pin ? name ? `${name} pin (${pin.pin})` : `pin ${pin.pin}` : "supply pin";
};

function chipNotices(circuit: SimulationCircuit, frame: SimulationFrame): SimulationNotice[] {
  const {needs, parts, supplies, floating} = circuit;
  const notices: SimulationNotice[] = [];
  const told = new Set<number>();
  needs.forEach(({part, least, plus, minus, fed, grounded}, i) => {
    const {ref} = parts[part];
    if (!supplies.some(supply => supply.on) || told.has(part)) return;
    if (!fed) {
      notices.push({kind: "unpowered", level: "error", part, text: `${ref} has no supply: its ${pinText(circuit, part, plus)} isn't joined to one.`});
    } else if (!grounded) {
      notices.push({kind: "ground-apart", level: "error", part, text: `${ref}'s ${pinText(circuit, part, minus)} isn't joined to the supply's 0 V, so no current can come back.`});
    } else if (!frame.powered[i]) {
      notices.push({kind: "low-supply", level: "error", part, text: `${ref} gets ${quantity(frame.supplied[i], "V", 2)} and needs ${quantity(least, "V", 2)} to work.`});
    } else return;
    told.add(part);
  });
  // Which of its inputs: one notice for each chip.
  const open = new Map<number, number[]>();
  for (const {part, pin} of floating) if (!told.has(part)) open.set(part, [...(open.get(part) ?? []), pin]);
  for (const [part, pins] of open) {
    notices.push({
      kind: "floating", level: "note", part, pin: pins[0],
      text: `${parts[part].ref}'s ${pins.map(pin => pinText(circuit, part, pin)).join(", ")} ${pins.length > 1 ? "are inputs" : "is an input"} joined to nothing: a real one picks up whatever is near.`,
      advice: parts[part].definitionId ? "Join it to what works it" : "Join each unused input to + or 0 V",
    });
  }
  return notices;
}

// What a program did wrong as it ran: what its chip does then, and what's mostly behind it.
const FAULTS: Record<MachineNotice, [level: SimulationNotice["level"], text: string, advice: string]> = {
  stack: ["error", "program ran out of memory, so what it does from there on can't be trusted.", "Use fewer or smaller arrays and Strings, and keep texts out of memory with F(\"…\")"],
  crash: ["error", "program ran off into nowhere.", "Look for something written past the end of an array, or a function that calls itself without end"],
  fault: [
    "error", "program did something its chip can't, so it stopped and started again.",
    "Its Serial Monitor says where. Look for something written past the end of an array, a pointer that points to nothing, or a library used before its begin()",
  ],
  internet: ["note", "program looks for something on the internet, and there's none in the simulation: it's as if nobody answers.", "Its own web pages work: open them in its Web page tab"],
  watchdog: ["warning", "program was started again by its watchdog, as it didn't call wdt_reset() in time.", "Call wdt_reset() more often, or give it longer"],
};

function programNotices({parts}: SimulationCircuit, {faults}: SimulationFrame): SimulationNotice[] {
  return [
    ...parts.flatMap(({ref, program}, part): SimulationNotice[] => program === "mistakes" ? [{
      kind: "program", level: "error", part, text: `${ref}'s program has mistakes, so it isn't running.`, advice: "Open its program to see them",
    }] : program === "failed" ? [{kind: "program", level: "error", part, text: `${ref}'s program couldn't be compiled, so it isn't running.`}] : []),
    ...faults.map(({part, kind}): SimulationNotice => {
      const [level, text, advice] = FAULTS[kind];
      return {kind: "program", level, part, text: `${parts[part].ref}'s ${text}`, advice};
    }),
  ];
}

function restNotices({parts, supplies}: SimulationCircuit): SimulationNotice[] {
  return [
    ...parts.flatMap(({ref, name, simulated, assumptions}, part): SimulationNotice[] => [
      ...(simulated ? [] : [{kind: "not-simulated", level: "note", part, text: `${ref} (${name}) isn't simulated: the circuit runs as if it weren't there.`} as const]),
      ...assumptions.map(text => ({kind: "assumed", level: "note", part, text: `${ref} ${text}.`} as const)),
    ]),
    ...supplies.flatMap(({name, why, assumed, on}, supply): SimulationNotice[] => assumed && on ? [{kind: "assumed", level: "note", supply, text: `${why.startsWith(name) ? "" : `${name}: `}${why}.`}] : []),
  ];
}
