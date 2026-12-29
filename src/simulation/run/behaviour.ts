import {seenBrightness} from "./meter";
import type {SimulationCircuit, SimulationFrame} from "./simulation";

// What a circuit does, for someone looking at it, listening to it and feeling it: which lights are
// on, how bright and how often they blink, what the digits show, what sounds and at what pitch, how
// fast a motor turns, when a relay clicks. Read from the moments of a run (bench-run.ts), about a
// hundredth of a second each, which is as fast as an eye is.

/** What one thing did over a while. */
export interface Behaviour {
  // Its part, in the circuit's list, and what it's called there.
  part: number;
  ref: string;
  kind: "light" | "digits" | "sound" | "spin" | "angle" | "contact";
  // Which of its part's lights it is, when that has several.
  light?: string;
  // The share of the time it was on: lit, sounding, turning, pulled in.
  on: number;
  // While it was on, usually, at the least and at the most: how bright a light looks, from 0 to 1 at
  // what it's made for; how loud a sound is; turns a second; an angle in degrees.
  level: number;
  least: number;
  most: number;
  // A light's current while it was on, in A.
  amps?: number;
  // A sound's pitch while it was on, in Hz: usually, at the lowest and at the highest.
  pitch?: {usual: number; least: number; most: number};
  // How many times a second it goes on, for one that does again and again; for a light that does so
  // faster than an eye can see, and seems to be on all the time, that's its flicker.
  hertz?: number;
  flicker?: number;
  // One of the times it went on, for one that does again and again: that says which comes after which.
  starts?: number;
  // The first times it went on or off, in s since the run began.
  changes: {at: number; on: boolean}[];
  // What digits showed, one after the other: "3", "12:.4" as far as they can be read.
  shows?: {at: number; text: string}[];
}

// What it takes of a moment to say so.
type Moment = Pick<SimulationFrame, "time" | "seconds" | "lights" | "actions" | "pitches">;

// From where it counts as on: a light an eye can just see, a sound an ear can just hear, half a turn
// a second.
const FAINTEST = 0.12;
const ON = {light: FAINTEST, sound: 0.02, spin: 0.5, angle: -Infinity, contact: 0.5};
// What's over sooner than this wasn't seen: moments right after a change are much shorter.
const UNSEEN = 0.008;
// How many changes to list one by one.
const LISTED = 8;
// How much light there is by how bright it looks: seenBrightness the other way round.
const POWER = Math.log(seenBrightness(0.1)) / Math.log(0.1);
const shareSeenAs = (seen: number) => seen > 0 ? seen ** (1 / POWER) : 0;

const DIGITS: Record<string, string> = {
  ABCDEF: "0", BC: "1", ABDEG: "2", ABCDG: "3", BCFG: "4", ACDFG: "5", ACDEFG: "6", CDEFG: "6", ABC: "7", ABCF: "7", ABCDEFG: "8", ABCDFG: "9", ABCFG: "9",
  ABCEFG: "A", ADEF: "C", BCDEG: "d", ADEFG: "E", AEFG: "F", G: "-", DEF: "L", ABEFG: "P", BCEFG: "H", "": " ",
};

/** What each thing in a circuit that lights, sounds or moves did over some moments. Its numbers are of
 *  the time from `from` on, once it did what it goes on doing; when it went on or off, of all of it. */
export function behavioursOf(circuit: SimulationCircuit, moments: Moment[], from = 0): Behaviour[] {
  const {parts, lights, actions} = circuit;
  const found: Behaviour[] = [];
  const digits = new Set<number>();
  lights.forEach(({part, id, nominal}, i) => {
    // A module's light that's on while it has its supply says nothing of what the circuit does.
    if (id === "power") return;
    if (/^\d?DP$/.test(id)) digits.add(part);
    const several = lights.filter(light => light.part === part && light.id !== "power").length > 1;
    const item = behaviour(moments, from, moment => moment.lights[i], ON.light, shareSeenAs);
    found.push({part, ref: parts[part].ref, kind: "light", ...(several ? {light: id} : {}), ...item, ...(item.level > 0 ? {amps: shareSeenAs(item.level) * nominal} : {})});
  });
  actions.forEach(({part, kind}, i) => {
    const item = behaviour(moments, from, moment => moment.actions[i], ON[kind]);
    const pitches = kind === "sound" ? moments.filter(moment => moment.actions[i] >= ON.sound && moment.pitches[i] > 0) : [];
    const heard = pitchOf((pitches.some(({time}) => time > from) ? pitches.filter(({time}) => time > from) : pitches).map(moment => moment.pitches[i]));
    found.push({part, ref: parts[part].ref, kind, ...item, ...(heard && item.level > 0 ? {pitch: heard} : {})});
  });
  // Digits say what they show; their segments one by one would only be in the way.
  return [
    ...[...digits].map((part): Behaviour => {
      const shows = shownBy(circuit, part, moments);
      const own = found.filter(item => item.part === part);
      const brightest = own.reduce((best, item) => item.level > best.level ? item : best);
      return {...brightest, kind: "digits", light: undefined, on: Math.max(...own.map(({on}) => on)), changes: [], hertz: undefined, shows};
    }),
    ...found.filter(item => !digits.has(item.part) || item.kind !== "light"),
  ].sort((a, b) => a.part - b.part);
}

// --- On and off ---

interface Spell {
  on: boolean;
  from: number;
  to: number;
}

// `amount`: how much there was of it, by how much it seemed, for what's summed up over a moment.
function behaviour(moments: Moment[], from: number, read: (moment: Moment) => number, least: number, amount?: (value: number) => number): Omit<Behaviour, "part" | "ref" | "kind"> {
  const isOn = (moment: Moment) => Math.abs(read(moment)) >= least;
  const spells = spellsOf(moments, isOn, read, amount);
  // One too short to see is part of what's around it.
  for (let i = 0; i < spells.length && spells.length > 1;) {
    if (spells[i].to - spells[i].from >= UNSEEN) {
      i++;
      continue;
    }
    const [before, after] = [spells[i - 1], spells[i + 1]];
    if (before) before.to = after ? after.to : spells[i].to;
    else after.from = spells[i].from;
    spells.splice(i, before && after ? 2 : 1);
  }
  const changes = spells.slice(1).map(spell => ({at: spell.from, on: spell.on}));
  const rhythm = rhythmOf(changes.filter(({on}) => on).map(({at}) => at));
  // Over whole times on and off, for one that does so again and again.
  const [start, end] = rhythm ? rhythm.over : [from, moments[moments.length - 1]?.time ?? 0];
  const within = spells.map(spell => ({...spell, from: Math.max(start, spell.from), to: Math.min(end, spell.to)})).filter(spell => spell.to > spell.from);
  const total = within.reduce((sum, spell) => sum + spell.to - spell.from, 0);
  const lit = within.filter(({on}) => on).reduce((sum, spell) => sum + spell.to - spell.from, 0);
  // Only while it was seen to be on: what was too short for that says nothing.
  let place = 0;
  const seen = moments.filter(moment => {
    while (place < spells.length - 1 && moment.time > spells[place].to + 1e-12) place++;
    return spells[place].on && isOn(moment);
  });
  const now = seen.filter(moment => moment.time > start);
  const {usual = 0, least: low = 0, most: high = 0} = middling(steadyValues(now.length ? now : seen, read)) ?? {};
  return {on: total > 0 ? lit / total : 0, level: usual, least: low, most: high, ...(rhythm ? {hertz: rhythm.hertz, starts: rhythm.over[0]} : {}), changes: changes.slice(0, LISTED)};
}

// When it was on and when it wasn't. A light that came on halfway through a moment looks half as bright
// in it: that says when, however long a moment is in a long run.
function spellsOf(moments: Moment[], isOn: (moment: Moment) => boolean, read: (moment: Moment) => number, amount?: (value: number) => number): Spell[] {
  const usual = amount && middling(steadyValues(moments.filter(isOn), read))?.usual;
  const partOf = (moment: Moment) => amount && usual ? Math.min(1, amount(read(moment)) / amount(usual)) : 1;
  const spells: Spell[] = [];
  moments.forEach((moment, i) => {
    const last = spells[spells.length - 1];
    if (last?.on === isOn(moment)) {
      last.to = moment.time;
      return;
    }
    const start = moment.time - moment.seconds;
    if (!last) {
      spells.push({on: isOn(moment), from: start, to: moment.time});
      return;
    }
    // Within the one it came on in, or the last one it was on in.
    const before = moments[i - 1];
    const at = last.on ? Math.max(last.from, start - (1 - partOf(before)) * before.seconds) : moment.time - partOf(moment) * moment.seconds;
    last.to = at;
    spells.push({on: !last.on, from: at, to: moment.time});
  });
  return spells;
}

// What it read while it was on, leaving out the moments it went on or off in, where there are others.
function steadyValues(moments: Moment[], read: (moment: Moment) => number): number[] {
  const isNext = (a: Moment | undefined, b: Moment | undefined) => !!a && !!b && b.time - b.seconds - a.time < 1e-9;
  const inside = moments.filter((moment, i) => isNext(moments[i - 1], moment) && isNext(moment, moments[i + 1]));
  return (inside.length ? inside : moments).map(read);
}

// A sound's pitch: of one that stays the same, as it came out in the end, over the most of its waves.
function pitchOf(pitches: number[]): Behaviour["pitch"] {
  const heard = middling(pitches);
  return heard && heard.most < 1.06 * heard.least ? {...heard, usual: pitches[pitches.length - 1]} : heard;
}

function middling(values: number[]): {usual: number; least: number; most: number} | undefined {
  if (!values.length) return undefined;
  const sorted = [...values].sort((a, b) => a - b);
  return {usual: sorted[sorted.length >> 1], least: sorted[0], most: sorted[sorted.length - 1]};
}

// How often something happens that happens again and again, from when it did; and from when to when
// that was, in whole times.
function rhythmOf(times: number[]): {hertz: number; over: [number, number]} | undefined {
  if (times.length < 3) return undefined;
  const gaps = times.slice(1).map((time, i) => time - times[i]);
  const typical = [...gaps].sort((a, b) => a - b)[gaps.length >> 1];
  const alike = gaps.filter(gap => Math.abs(gap - typical) <= 0.1 * typical + 0.02);
  if (alike.length < 0.75 * gaps.length && alike.length < gaps.length - 1) return undefined;
  // The first may be longer, while a capacitor charges from nothing.
  const first = gaps.findIndex(gap => alike.includes(gap));
  const over: [number, number] = [times[first], times[times.length - 1]];
  return {hertz: (times.length - 1 - first) / (over[1] - over[0]), over};
}

// --- Digits ---

function shownBy({lights}: SimulationCircuit, part: number, moments: Moment[]): {at: number; text: string}[] {
  const own = lights.map((light, i) => ({...light, i})).filter(light => light.part === part);
  const digits = [...new Set(own.map(({id}) => id.replace(/\D+$/, "")))].sort();
  const textAt = (moment: Moment) => digits.map(digit => {
    const lit = own.filter(({id, i}) => id.replace(/\D+$/, "") === digit && moment.lights[i] >= FAINTEST).map(({id}) => id.replace(/^\d+/, ""));
    const segments = lit.filter(name => name !== "DP").sort().join("");
    return (DIGITS[segments] ?? `[${segments}]`) + (lit.includes("DP") ? "." : "");
  }).join("");
  const shown: {at: number; text: string; until: number}[] = [];
  for (const moment of moments) {
    const text = textAt(moment);
    const last = shown[shown.length - 1];
    if (last?.text === text) last.until = moment.time;
    else shown.push({at: moment.time - moment.seconds, text, until: moment.time});
  }
  // On the way from one digit to the next the segments don't all change at once.
  const seen = shown.filter(({at, until}, i) => until - at >= 3 * UNSEEN || (i === shown.length - 1 && shown.length === 1));
  return seen.filter(({text}, i) => text !== seen[i - 1]?.text).map(({at, text}) => ({at, text}));
}

// --- One beside another ---

// How far two may be on at the same time and still take turns, as a share of the time from one turn to
// the next, and in s: when a light went on is only known so well.
const OVERLAP = {share: 0.04, seconds: 0.02};

/** Lights that come on one after the other, never two at once, in the order they do: a chaser's, or
 *  two that take turns. Undefined for those that don't, or don't go on and off equally often. */
export function inTurn(items: Behaviour[]): Behaviour[] | undefined {
  const lights = items.filter(({kind, hertz}) => kind === "light" && hertz);
  const [first] = lights;
  if (lights.length < 2 || lights.some(({hertz = 0}) => Math.abs(hertz / (first.hertz ?? 1) - 1) > 0.05)) return undefined;
  const {hertz = 1, starts: begin = 0} = first;
  // From the first one's going on, in whole times round.
  const turns = lights.map((item, i) => {
    const at = ((item.starts ?? 0) - begin) * hertz;
    return {item, at: i ? at - Math.floor(at) : 0};
  }).sort((a, b) => a.at - b.at);
  const most = OVERLAP.share + OVERLAP.seconds * hertz;
  const isBefore = ({item, at}: typeof turns[number], next: number) => next - at > most && at + item.on <= next + most;
  return turns.every((turn, i) => isBefore(turn, turns[i + 1]?.at ?? 1)) ? turns.map(({item}) => item) : undefined;
}

// --- Telling two apart ---

/** Whether two would look, sound or feel the same: what went on and off as often and as long, as
 *  bright, as loud, at the same pitch. */
export function isAlike(a: Behaviour, b: Behaviour): boolean {
  const near = (x: number | undefined, y: number | undefined, share: number, least = 0) =>
    Math.abs((x ?? 0) - (y ?? 0)) <= Math.max(least, share * Math.max(Math.abs(x ?? 0), Math.abs(y ?? 0)));
  if (a.shows || b.shows) return (a.shows ?? []).map(({text}) => text).slice(-3).join("|") === (b.shows ?? []).map(({text}) => text).slice(-3).join("|");
  if (Math.abs(a.on - b.on) > 0.08 || !near(a.hertz, b.hertz, 0.05)) return false;
  // One that was on, if only for a while, and one that never was.
  if (!a.level !== !b.level) return false;
  // How long each time was, for what went on a few times only.
  const spells = ({hertz, changes}: Behaviour) => hertz ? [] : changes.slice(1).map(({at}, i) => at - changes[i].at);
  const [ones, others] = [spells(a), spells(b)];
  if (ones.length !== others.length || ones.some((seconds, i) => !near(seconds, others[i], 0.1, 0.05))) return false;
  if (!a.level && !b.level) return true;
  // An eye tells a light a third brighter from another, just; an ear much smaller steps of a pitch.
  if (a.kind === "light") return near(a.level, b.level, 0.12, 0.05);
  if (a.kind === "sound") return near(a.level, b.level, 0.2, 0.05) && near(a.pitch?.usual, b.pitch?.usual, 0.03);
  return near(a.level, b.level, 0.05, a.kind === "angle" ? 3 : 0.1);
}
