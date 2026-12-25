import {
  type Behaviour, type CheckResult, type Done, isAlike, listed, type NetReading, QUANTITIES, type Quantity, quantity, type Reading,
  type RunNotice, type SimulationCircuit, type SupplyReading, type TestReport, type TestStage, type Trial,
} from "./editor";

// What a simulated circuit did, in words an agent can go by without seeing it: "D1 blinks 1.04 times a
// second, lit 50 % of the time, at 10.9 mA". The facts are the simulator's (src/simulation/); only how
// each is said is here, and simulation-replies.ts puts them together into the simulate tool's reply.

// --- Amounts ---

// Less than this is what's left over from the arithmetic: nothing.
const NOTHING: Record<string, number> = {V: 5e-4, A: 5e-9, W: 5e-9};

export function amount(value: number, unit: string): string {
  // "0.9 Hz", as nobody says 900 mHz.
  if (unit === "Hz" && value < 1) return `${figures(value)} Hz`;
  return quantity(Math.abs(value) < (NOTHING[unit] ?? 0) ? 0 : value, unit);
}
export const percent = (share: number) => `${Math.round(share * 100)} %`;
export const time = (seconds: number) => amount(seconds, "s");
const figures = (value: number, digits = 3) => Number(value.toPrecision(digits)).toLocaleString("en", {maximumFractionDigits: 6});
const plural = (count: number, one: string, many: string) => count === 1 ? one : many;
export const sentence = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}${/[.!?]$/.test(text) ? "" : "."}`;

// How often something happens that's slow enough to watch.
function often(hertz: number): string {
  if (hertz >= 0.995 && hertz < 1.005) return "once a second";
  return hertz >= 1 ? `${figures(hertz)} times a second` : `once every ${time(1 / hertz)}`;
}

/** An amount of something that can be expected, in its unit. */
export function amountOf(value: number, what: Quantity): string {
  const unit = QUANTITIES[what];
  if (unit === "°") return `${figures(value)}°`;
  return /^(V|A|W|Hz)$/.test(unit) ? amount(value, unit) : `${figures(value)}${unit ? ` ${unit}` : ""}`;
}

// --- What something does ---

// Ways to say it, for one and for several: that it's on, off, goes on, goes off, or is on for a while.
type Pair = [string, string];
const VERBS: Record<"light" | "sound" | "spin" | "contact", {on: Pair; off: Pair; goesOn: Pair; goesOff: Pair; lasts: Pair; again: Pair}> = {
  light: {on: ["is lit", "are lit"], off: ["stays off", "stay off"], goesOn: ["lights", "light"], goesOff: ["goes off", "go off"], lasts: ["lights for", "light for"], again: ["blinks", "blink"]},
  sound: {on: ["sounds", "sound"], off: ["is silent", "are silent"], goesOn: ["starts to sound", "start to sound"], goesOff: ["falls silent", "fall silent"], lasts: ["sounds for", "sound for"], again: ["beeps", "beep"]},
  spin: {on: ["turns", "turn"], off: ["stands still", "stand still"], goesOn: ["starts to turn", "start to turn"], goesOff: ["stops", "stop"], lasts: ["turns for", "turn for"], again: ["starts and stops", "start and stop"]},
  contact: {on: ["is pulled in", "are pulled in"], off: ["stays at rest", "stay at rest"], goesOn: ["pulls in", "pull in"], goesOff: ["drops out", "drop out"], lasts: ["pulls in for", "pull in for"], again: ["clicks in and out", "click in and out"]},
};
// What's on for less of the time than this, again and again, only ticks or flashes.
const TICK = 0.08;
// The highest pitch most people hear, in Hz.
const HIGHEST_HEARD = 16000;
// What comes this soon after something was done came at once.
const AT_ONCE = 0.05;

const LIGHTS: Record<string, string> = {R: "red", G: "green", B: "blue", led: "own LED", relay: "light"};

/** What to call it: its part, or which of its part's lights it is. */
export const nameOf = ({ref, light}: Behaviour) => light === undefined ? ref : `${ref}'s ${LIGHTS[light] ?? (/^\d+$/.test(light) ? `light ${light}` : light)}`;

/** Whether anything is to be seen or heard of it at all. */
export const doesSomething = ({kind, on, changes, shows}: Behaviour) =>
  kind === "digits" ? !!shows?.some(({text}) => text.trim()) : kind !== "angle" && (on > 0 || changes.length > 0);

interface Span {
  // When what's told of began.
  at: number;
  // What it did before that.
  before?: Behaviour;
  // A button was pressed then, for so long, in s.
  pressed?: number;
}

/** What it does, to go after its name, or after those of several that do the same. */
export function doing(item: Behaviour, {at, before, pressed = 0}: Span = {at: 0}, count = 1): string {
  const {kind, on, hertz, changes} = item;
  if (kind === "digits") return showing(item, count);
  if (kind === "angle") return turning(item, count);
  const say = VERBS[kind];
  const word = ([one, many]: Pair) => plural(count, one, many);
  const how = manner(item);
  if (hertz) {
    if (kind === "sound" && on < TICK) return `${word(["ticks", "tick"])} ${often(hertz)}`;
    if (kind === "light" && on < TICK) return `${word(["flashes", "flash"])} ${often(hertz)}, for ${time(on / hertz)} each time${how}`;
    return `${word(say.again)} ${often(hertz)}, ${kind === "light" ? "lit" : "on"} ${percent(on)} of the time${how}`;
  }
  const wasOn = !!before && (before.changes.length ? before.changes[before.changes.length - 1].on : before.on > 0.5);
  if (!changes.length) {
    if (on < 0.5) return word(wasOn ? say.goesOff : say.off);
    return `${word(before && !wasOn ? say.goesOn : say.on)}${how}`;
  }
  const spells = changes.filter(change => change.on).length + Number(!changes[0].on);
  const last = changes[changes.length - 1];
  const after = (from: number) => from - at > AT_ONCE ? ` after ${time(from - at)}` : "";
  if (last.on && spells === 1) return `${word(say.goesOn)}${after(last.at)}${how}`;
  if (!last.on && spells === 1) {
    const start = changes.length > 1 ? changes[0].at : undefined;
    // On already when it was told about: it only goes off.
    if (start === undefined && wasOn) return `${word(say.goesOff)}${after(last.at)}`;
    const from = start ?? at;
    if (from - at < AT_ONCE && Math.abs(last.at - at - pressed) < AT_ONCE) return `${word(say.on)} while it's pressed${how}`;
    return `${from - at > AT_ONCE ? `after ${time(from - at)} ` : ""}${word(say.lasts)} ${time(last.at - from)}${how}, then ${word(say.goesOff)}`;
  }
  if (changes.length < 8) return `${word(["goes", "go"])} ${changes.map(change => `${change.on ? "on" : "off"} at ${time(change.at)}`).join(", ")}${how}`;
  return `${word(["goes", "go"])} on and off unevenly, on ${percent(on)} of the time${how}`;
}

// How bright, how loud, how fast it is while it's on.
function manner({kind, level, amps, pitch, flicker}: Behaviour): string {
  if (!level) return "";
  if (kind === "light") {
    const words = level < 0.22 ? ", only just glowing" : level < 0.4 ? ", dimly" : level > 1.3 ? ", very brightly" : "";
    return `${words}${amps ? `, at ${amount(amps, "A")}` : ""}${flicker ? `${amps ? " on average" : ""}, going on and off ${figures(flicker)} times a second, too fast to see` : ""}`;
  }
  if (kind === "sound") {
    const quiet = pitch && pitch.least > HIGHEST_HEARD ? ", too high to hear" : level < 0.1 ? ", quietly" : "";
    if (!pitch) return quiet;
    const isGliding = pitch.most > 1.06 * pitch.least;
    return `${isGliding ? ` between ${amount(pitch.least, "Hz")} and ${amount(pitch.most, "Hz")}` : ` at ${amount(pitch.usual, "Hz")}`}${quiet}`;
  }
  return kind === "spin" ? `, ${figures(Math.abs(level) * 60)} times a minute${level < 0 ? ", backwards" : ""}` : "";
}

function showing({shows = []}: Behaviour, count: number): string {
  const texts = shows.map(({text}) => text.trim() || "nothing");
  const verb = plural(count, "shows", "show");
  return texts.length < 2 ? `${verb} ${texts[0] ?? "nothing"}` : `${verb} ${listed(texts, "then", 14)}, one after the other`;
}

function turning({least, most, level}: Behaviour, count: number): string {
  const angle = (value: number) => `${Math.round(value)}°`;
  return most - least > 3 ? `${plural(count, "swings", "swing")} between ${angle(least)} and ${angle(most)}` : `${plural(count, "is", "are")} at ${angle(level)}`;
}

/** What several things do, those that do the same said together: "D1 and D2 are lit, at 4.8 mA". */
export function allDoing(items: Behaviour[], span: {at: number; before?: Behaviour[]; pressed?: number} = {at: 0}): string[] {
  const alike = new Map<string, {names: string[]; first: Behaviour; span: Span}>();
  for (const item of items) {
    const own = {at: span.at, pressed: span.pressed, before: span.before?.find(({part, kind, light}) => part === item.part && kind === item.kind && light === item.light)};
    const text = doing(item, own);
    const same = alike.get(text);
    if (same) same.names.push(nameOf(item));
    else alike.set(text, {names: [nameOf(item)], first: item, span: own});
  }
  return [...alike.values()].map(({names, first, span: own}) => `${listed(names, "and", 12)} ${doing(first, own, names.length)}`);
}

// --- What was done to it ---

/** "SW1 pressed for 200 ms", "SW1 at “3”", "J1 at 5 V". */
export function done({set, to, for: seconds}: Done, kind?: string): string {
  const long = seconds !== undefined ? ` for ${time(seconds)}` : "";
  if (/^(pressed|released|held)$/.test(to)) return `${set} ${to === "held" ? "held down" : to}${long}`;
  if (kind === "supply" || (kind !== "switch" && /^(on|off)$/.test(to))) return `${set} ${/^(on|off)$/.test(to) ? to : `at ${to}`}${long}`;
  return `${set} at ${kind === "slider" || (kind !== "switch" && /^[\d.]+( |$)/.test(to)) ? to : `“${to}”`}${long}`;
}

/** What it did from the start, and what it did otherwise after each thing that was done. Those in
 *  `without` are left out. */
export function stagesText(stages: TestStage[], without: ReadonlySet<number> = new Set()): string[] {
  return stages.flatMap(({did, at, behaviours}, i) => {
    const before = stages[i - 1]?.behaviours;
    const pressed = did.find(({kind}) => kind === "button")?.for;
    const texts = allDoing(behaviours.filter((item, k) => !without.has(item.part) && !(before && isAlike(item, before[k]))), {at, before, pressed});
    const what = did.map(item => done(item, item.kind)).join(", ");
    if (!i && !texts.length && !what) return [];
    const when = i ? `At ${time(at)}, ${what}` : what ? `With ${what} from the start` : stages.length > 1 ? "At the start" : "";
    const said = texts.join("; ") || (before ? "nothing it does changes" : "nothing lights, sounds or moves");
    return [when ? `${when}: ${said}.` : sentence(said)];
  });
}

export const isIdle = ({does, after, powers, stops, notices}: Trial) => ![does, after, powers, stops, notices].some(list => list.length);

/** What came of working each thing there is to work, those that do nothing together at the end.
 *  `usual`: what everything did before. */
export function trialsText(all: Trial[], circuit: SimulationCircuit, usual: Behaviour[] = []): string[] {
  const lines: string[] = [];
  const idle: string[] = [];
  const told = new Set<Trial>();
  // From one position of a switch to the next, what goes back to what it did before is no news.
  const trials = all.map((trial): Trial => trial.with.length ? trial : {...trial, does: trial.does.filter(item => !usual.some(before => isAlike(before, item) && nameOf(before) === nameOf(item) && before.kind === item.kind))});
  for (const trial of trials) {
    if (told.has(trial)) continue;
    const {set, kind, with: others} = trial;
    // Both ends of a knob in one line.
    const ends = kind === "slider" ? trials.filter(item => item.set === set && item.with.length === others.length) : [trial];
    ends.forEach(item => told.add(item));
    if (ends.every(isIdle)) {
      idle.push(set);
      continue;
    }
    const start = `${set}${others.length ? ` (with ${others.map(item => done(item, "switch")).join(" and ")})` : ""}`;
    lines.push(`${ends.map((item, i) => `${i ? "" : `${start} `}${settingText(item, circuit)}: ${outcome(item)}`).join("; ")}.`);
  }
  const unique = [...new Set(idle)].filter(set => !trials.some(trial => trial.set === set && !isIdle(trial)));
  if (unique.length) lines.push(`${lines.length ? "Working" : "Nothing changes, whatever is done with"} ${listed(unique, "or", 14)}${lines.length ? " changes nothing that lights, sounds or moves" : ""}.`);
  return lines;
}

/** What was worked in a trial, and what else was set for it: "SW1 pressed", "RV1 at 1 and SW2 at “3”". */
export const triedText = ({set, to, kind, with: others}: Trial) => listed([done({set, to}, kind), ...others.map(item => done(item, "switch"))]);

function settingText({kind, to, set, for: seconds}: Trial, circuit: SimulationCircuit): string {
  if (kind === "button") return seconds === undefined ? "held down" : "pressed";
  if (kind === "slider") return `at ${to}`;
  const now = circuit.controls.find(control => control.kind === "switch" && control.positions?.includes(to) && set.startsWith(circuit.parts[control.part].ref));
  const from = now?.positions?.[now.value];
  return `at “${to}”${from && from !== to ? ` (it's at “${from}” now)` : ""}`;
}

/** What came of it: "D1 is lit while it's pressed, at 9.59 mA". */
export function outcome({does, after, powers, stops, notices, kind, for: seconds}: Trial): string {
  const texts = [
    ...(powers.length ? [`${listed(powers)} ${plural(powers.length, "gets its", "get their")} supply`] : []),
    ...(stops.length ? [`${listed(stops)} ${plural(stops.length, "loses its", "lose their")} supply`] : []),
    ...allDoing(does, {at: 0, ...(kind === "button" ? {pressed: seconds} : {})}),
    ...notices.map(notice => noticeText(notice).replace(/\.$/, "")),
  ];
  // A press is told of with what came after it; what stays of something set back is another thing.
  const stays = kind === "button" && seconds !== undefined ? [] : allDoing(after);
  return `${texts.join("; ") || "nothing yet"}${stays.length ? `; ${kind === "button" ? "let go" : "set back"}, ${stays.join("; ")}` : ""}`;
}

// --- What was measured ---

interface Going {
  mean: number;
  least: number;
  most: number;
  // Where it rests at either end, spikes left out.
  low?: number;
  high?: number;
  hertz?: number;
  duty?: number;
}

// How far past where it rests a spike has to go to be worth saying, by its swing.
const SPIKE = 0.5;

/** A voltage or a current that stays, or goes up and down: "0 V to 7 V (3.47 V on average), 1.04 Hz".
 *  `isBrief`: only from where to where, and how often. */
export function going({mean, least, most, low = least, high = most, hertz, duty}: Going, unit: "V" | "A", isBrief = false): string {
  const swing = high - low;
  // Next to how far it goes, a little either side of nothing is nothing.
  const say = (value: number) => amount(Math.abs(value) < 0.005 * swing ? 0 : value, unit);
  const isStill = swing <= Math.max(0.01 * Math.max(Math.abs(high), Math.abs(low)), unit === "V" ? 2e-3 : 1e-6);
  if (isStill) return amount(mean, unit);
  const range = `${say(low)} to ${say(high)}`;
  if (isBrief) return `${range}${hertz ? ` at ${amount(hertz, "Hz")}` : ""}`;
  const rhythm = hertz ? `, ${amount(hertz, "Hz")}${duty !== undefined && unit === "V" ? `, high ${percent(duty)} of the time` : ""}` : "";
  const spikes = [...(least < low - SPIKE * swing ? [least] : []), ...(most > high + SPIKE * swing ? [most] : [])].map(say);
  return `${range} (${say(mean)} on average)${rhythm}${spikes.length ? `, with spikes to ${spikes.join(" and ")}` : ""}`;
}

const inOrOut = (amps: number) => amps < 0 ? "out of it" : "into it";
const turned = <T extends Going>(item: T): T => ({
  ...item, mean: -item.mean, least: -item.most, most: -item.least, ...(item.high !== undefined ? {low: -item.high} : {}), ...(item.low !== undefined ? {high: -item.low} : {}),
});

/** What something that was measured is called in the reply: as it was asked for, and what that is. */
export function titleOf({of, name, kind}: Reading): string {
  if (kind === "part" || of.includes("(") || of === name) return of;
  return name.toUpperCase().startsWith(`${of.toUpperCase()} `) ? name : `${of} (${name})`;
}

/** One thing that was measured, all there is to say of it. */
export function readingText(reading: Reading): string[] {
  const {of, kind, volts, amps, watts, since, behaviours, state, pins, signal} = reading;
  const parts: string[] = [];
  if (signal) parts.push(signalText(signal));
  if (volts) parts.push(`${kind === "part" ? "across it " : ""}${going(volts, "V")}${passing(since?.volts ?? volts, volts, "V")}`);
  if (amps) {
    parts.push(kind === "pin" ? `${inOrOut(amps.mean)} ${going(amps.mean < 0 ? turned(amps) : amps, "A")}` : `through it ${going(amps, "A")}${passing(since?.amps ?? amps, amps, "A")}`);
  }
  if (watts !== undefined && Math.abs(watts) >= 1e-6) parts.push(`${amount(Math.abs(watts), "W")}${watts < 0 ? " given" : ""}`);
  if (behaviours?.length) parts.push(...allDoing(behaviours).map(text => text.startsWith(`${of} `) ? `it ${text.slice(of.length + 1)}` : text));
  if (state) parts.push(`state: ${state}`);
  return [
    `${titleOf(reading)}: ${parts.join("; ") || "nothing"}`,
    ...(pins ?? []).map(({name: pin, amps: into, ...net}) => `  ${pin}: ${going(net, "V")}${Math.abs(into) >= 1e-7 ? `, ${amount(Math.abs(into), "A")} ${inOrOut(into)}` : ""}`),
  ];
}

/** The same in a few words, for one of many in a row. */
export function readingBrief(reading: Reading): string {
  const {of, kind, volts, amps, behaviours, state, signal} = reading;
  if (signal) return `${titleOf(reading)} ${gainText(signal)}`;
  const parts = [
    ...(behaviours?.length ? allDoing(behaviours).map(text => text.startsWith(`${of} `) ? text.slice(of.length + 1) : text) : []),
    ...(volts ? [`${kind === "part" ? "across it " : ""}${going(volts, "V")}`] : []),
    ...(amps && !behaviours?.some(({amps: own}) => own) ? [kind === "pin" ? `${going(amps.mean < 0 ? turned(amps) : amps, "A")} ${inOrOut(amps.mean)}` : `through it ${going(amps, "A")}`] : []),
    ...(!volts && !amps && state ? [state] : []),
  ];
  return `${titleOf(reading)} ${parts.join(", ") || "nothing"}`;
}

// What happened to it only once, since something was last done.
function passing(since: NonNullable<Reading["volts"]>, now: NonNullable<Reading["volts"]>, unit: "V" | "A"): string {
  if (now.hertz) return "";
  const {pulse, settled, first} = since;
  if (pulse) return `, after ${pulse.up ? "going up" : "dropping"} once for ${time(pulse.seconds)}`;
  const isFar = settled && Math.abs(settled.value - first) > Math.max(0.05 * Math.abs(settled.value), unit === "V" ? 0.02 : 1e-5);
  // At once is as soon as anyone would see.
  return isFar && settled.at - since.from > 0.01 * since.seconds ? `, reached after ${time(settled.at - since.from)}` : "";
}

/** "-3.03 dB", "25.6 dB". */
export const decibelsText = (decibels: number) => `${Number(decibels.toFixed(Math.abs(decibels) < 10 ? 2 : 1)) || 0} dB`;

/** A signal's gain: "25.6 dB (19.1 times), 176° ahead". */
export function gainText({gain, decibels, phase}: NonNullable<Reading["signal"]>): string {
  const turn = Math.abs(phase) < 1 ? "in step" : `${Math.round(Math.abs(phase))}° ${phase > 0 ? "ahead" : "behind"}`;
  return gain < 1e-6 ? "nothing of the signal" : `${decibelsText(decibels)} (${figures(gain)} times), ${turn}`;
}

function signalText(signal: NonNullable<Reading["signal"]>): string {
  const {volts, rest, gain} = signal;
  const beside = rest > 0.02 && gain > 1e-4 ? `; what isn't the signal (clipping, distortion, another one) is ${percent(rest)} as big` : "";
  return `${amount(volts, "V")} of the signal either way, ${gainText(signal)}${beside}`;
}

/** Each net's voltage with the pins on it, those with the most pins first. */
export function netsText(nets: NetReading[], pinsOf: (name: string) => string[], most = 14): string[] {
  const shown = nets.slice(0, most).map(net => {
    const pins = pinsOf(net.name).filter(pin => pin !== net.name && !pin.startsWith(`${net.name} `));
    return `${net.name}${pins.length ? ` (${listed(pins, "and", 5)})` : ""}: ${going(net, "V")}`;
  });
  return nets.length > most ? [...shown, `${nets.length - most} more: name them in \`measure\``] : shown;
}

export function supplyText({name, volts, on, left, amps, most, assumed, why, wave}: SupplyReading): string {
  if (wave) return `${name}: a ${amount(wave.hertz, "Hz")} ${wave.shape}, ${amount(wave.volts, "V")} either way${volts ? ` about ${amount(volts, "V")}` : ""}`;
  if (!on) return `${name}: off`;
  const sags = volts > 0 && left < 0.95 * volts ? `, which leaves ${amount(left, "V")} across it` : "";
  const much = most > 1.25 * amps && most - amps > 1e-3 ? `, ${amount(most, "A")} at the most` : "";
  // The half of a split supply that's below 0 V: "J1 (−)", "-12V".
  const isBelow = /^[-−]\d|\(−\)$/.test(name);
  return `${name}: ${amount(isBelow ? -volts : volts, "V")}, gives ${amount(Math.abs(amps) < 1e-9 ? 0 : amps, "A")}${much}${sags}${assumed ? ` (its voltage is a guess: ${why.split("; ").pop()}. If it's another, give it in \`supplies\`)` : ""}`;
}

/** What was expected and what came of it. */
export function checkText({of, what, least, most, is, got, pass, from, to}: CheckResult, isTimed: boolean): string {
  const wanted = is !== undefined ? `“${is}” expected`
    : least !== undefined && most !== undefined ? `${amountOf(least, what)} to ${amountOf(most, what)} expected`
    : least !== undefined ? `at least ${amountOf(least, what)} expected` : `at most ${amountOf(most ?? 0, what)} expected`;
  const when = isTimed ? `, from ${time(from)} to ${time(to)}` : "";
  const found = got === undefined ? "couldn't be measured, as the run was cut short" : typeof got === "string" ? `is “${got || "nothing"}”` : `is ${amountOf(got, what)}`;
  return `${pass ? "OK" : "NOT MET"}: ${of} ${what} ${found} (${wanted}${when})`;
}

// --- What's wrong ---

/** A notice, with what to do about it and when it was so. */
export function noticeText({text, advice, from, until, kind}: RunNotice): string {
  const when = until !== undefined ? ` That's from ${time(from)} to ${time(until)} only.` : "";
  const more = kind === "no-supply" ? " Or give one in `supplies`, by the pin or the net it comes in at, e.g. {\"U1.8\": 9}." : "";
  return `${text}${when}${advice ? ` ${advice}.` : ""}${more}`;
}

/** What was taken for granted, and what was left out, in as few lines as it takes. A supply's voltage
 *  that's a guess is said with the supply. */
export function notesText(notices: RunNotice[], most = 6): string[] {
  const notes = notices.filter(({level, kind, supply}) => level === "note" && !(kind === "assumed" && supply !== undefined));
  const left = notes.filter(({kind}) => kind === "not-simulated").map(({text}) => text.replace(/ isn't simulated:.*$/, ""));
  const others = notes.filter(({kind}) => kind !== "not-simulated").map(noticeText);
  return [
    ...(left.length ? [`${listed(left, "and", 10)} ${plural(left.length, "isn't", "aren't")} simulated: it ran as if ${plural(left.length, "it wasn't", "they weren't")} there.`] : []),
    ...others.slice(0, most), ...(others.length > most ? [`${others.length - most} more like these.`] : []),
  ];
}

/** How long it ran and why it stopped there. */
export function ranText({seconds, stopped, steady}: Pick<TestReport, "seconds" | "stopped" | "steady">): string {
  const why = {
    asked: steady === "settled" ? "as asked; it had settled by then" : "as asked",
    settled: "until it had settled",
    repeats: "until it had repeated itself a few times",
    "long-enough": "without its settling or repeating itself",
    "cut-short": "and was cut short there, as it takes too much work to go on",
  }[stopped];
  return `${time(seconds)} of its own time, ${why}`;
}
