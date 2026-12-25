import {
  type Behaviour, type Comparison, type Corner, type Effect, freeInputs, listed, type NetReading, type PinPlace, type RunNotice, type SweepReport,
  type TestReport, type TestRun, type Trial, type WiringDifference,
} from "./editor";
import {
  allDoing, amount, checkText, decibelsText, doesSomething, doing, done, gainText, going, nameOf, netsText, noticeText, notesText, outcome,
  percent, ranText, readingBrief, readingText, stagesText, supplyText, time, titleOf, trialsText, triedText,
} from "./simulation-words";
import {plural} from "./text";

// The simulate tool's replies: whether it works in the first line, then what's wrong with what to do
// about it, then what it does and the numbers. An agent reads this instead of a waveform, so each line
// is a fact to act on, and what there's nothing to say of isn't said.

const bullets = (lines: string[]) => lines.map(line => `- ${line}`);
const section = (title: string, lines: string[]) => lines.length ? [title, ...bullets(lines)] : [];
const isError = ({level}: RunNotice) => level === "error";
const isWarning = ({level}: RunNotice) => level === "warning";

// What burns out, or is in backwards, doesn't do for long what it did here.
const brokenParts = (notices: RunNotice[]) =>
  new Set(notices.flatMap(({part, kind, level}) => level === "error" && part !== undefined && /overload|backwards/.test(kind) ? [part] : []));

// --- A test ---

// What isn't the signal beside a sine, by its size: from the first on it's heard; past the other it's
// something else than a sine that's clipped, which is as far as clipping goes.
const DISTORTED = 0.1;
const CLIPPED = 0.5;

export interface TestTold {
  trials: Trial[];
  // More to say of the run: how it's wired beside another one.
  besides?: string[];
  // Whether the times things were expected at are worth saying.
  isTimed?: boolean;
  // Nothing was done to it: what there is to work is news.
  isUnworked?: boolean;
}

/** What came of a test. */
export function testReply(run: TestRun, {trials, besides = [], isTimed = false, isUnworked = false}: TestTold): string {
  const {report, names, bench: {circuit}} = run;
  const {stages, notices, checks, supplies, measured, source} = report;
  const usual = stages[stages.length - 1].behaviours;
  const errors = notices.filter(isError), warnings = notices.filter(isWarning), failed = checks.filter(({pass}) => !pass);
  const isLive = stages.some(({behaviours}) => behaviours.some(doesSomething));
  // What it takes for one to do something that does nothing by itself.
  const waited = isLive ? undefined : trials.find(({does, notices: wrong}) => does.some(doesSomething) && !wrong.some(isError));
  const isOff = !isLive && supplies.length > 0 && supplies.every(({on}) => !on);
  const isSupplied = !isOff && !errors.some(({kind}) => kind === "no-supply");
  const wave = supplies.find(supply => supply.wave && supply.on)?.wave;

  const does = isSupplied ? stagesText(stages, brokenParts(notices)) : [];
  const tried = trialsText(trials, circuit, usual);
  // The verdict says what it does by itself, where that's all in one line.
  const {verdict, saysAll = false} = verdictOf();

  const others = [...errors.slice(1).map(noticeText), ...warnings.map(noticeText), ...distorted()].filter(text => !verdict.includes(text));
  const isNetsWanted = isSupplied && !measured.length && ((!isLive && !waited) || failed.length > 0);
  const inputs = wave ? [] : freeInputs(names);
  return [
    verdict,
    ...section("Also wrong:", others),
    ...section(saysAll ? "What its controls do:" : "What it does:", saysAll ? tried : [...does.map(text => trials.length ? `By itself, ${uncapital(text)}` : text), ...tried]),
    ...section("What was expected:", checks.length > 1 || isTimed ? checks.map(check => checkText(check, isTimed)) : []),
    [`Ran the ${source} for ${ranText(report)}.`, ...besides].join(" "),
    ...(supplies.length ? [`${wave ? "Supplies and signals" : "Supplies"}: ${supplies.map(supplyText).join("; ")}.`] : []),
    ...measuredText("Measured:", report),
    ...section("Its nets:", isNetsWanted ? netsOf(run) : []),
    ...section("Taken for granted:", notesText(notices)),
    ...(inputs.length ? [`Nothing comes in at ${listed(inputs, "or", 6)}: feed it a sound with \`signals\`, e.g. [{"into": "${inputs[0].split(" ")[0]}", "hertz": 1000, "volts": 0.1}], and \`measure\` what comes out.`] : []),
    ...(isUnworked && circuit.controls.length ? [`To work with \`actions\`: ${names.settable()}.`] : []),
  ].join("\n");

  function verdictOf(): {verdict: string; saysAll?: boolean} {
    if (errors.length) return {verdict: `Doesn't work: ${noticeText(errors[0])}`};
    if (failed.length) return {verdict: `Doesn't work: ${unmet()}.`};
    if (isOff) return {verdict: `Nothing happens, as ${listed(supplies.map(({name}) => name))} ${supplies.length === 1 ? "is" : "are"} off.`, saysAll: true};
    const unsure = missing(circuit, notices);
    if (!isLive && !waited && usual.length) return unsure ? {verdict: `Can't say whether it works: ${unsure}, and nothing it does lights, sounds or moves.`} : silent();

    const limits = [...(report.stopped === "cut-short" ? [`it was cut short at ${time(report.seconds)}`] : []), ...(unsure ? [unsure] : [])];
    const works = limits.length ? `Works as far as it goes (${limits.join("; ")})` : "Works";
    // What came of trying it out may be a fault that isn't there when nobody touches it.
    const bad = trials.find(trial => trial.notices.some(isError));
    if (bad) return {verdict: `${works}, but not with ${triedText(bad)}: ${bad.notices.filter(isError).map(noticeText).join(" ")}`};
    const [wrong] = [...warnings.map(noticeText), ...distorted()];
    if (wrong) return {verdict: `${works}, but: ${wrong}`};
    if (checks.length) return {verdict: `${works}: ${checks.length === 1 ? checkText(checks[0], isTimed).replace(/^OK: /, "") : `${checks.length === 2 ? "both" : `all ${checks.length}`} things expected are so`}.`};
    if (!usual.length) return {verdict: nothingToSee(works), saysAll: true};
    if (waited) return {verdict: `${works}, with ${triedText(waited)}: ${outcome(waited)}.`};
    return does.length === 1 ? {verdict: `${works}: ${does[0]}`, saysAll: true} : {verdict: `${works}: no faults found.`};
  }

  function unmet(): string {
    const others = checks.length - failed.length;
    const more = failed.length > 1 ? `, and ${failed.length - 1} more of the ${checks.length} things expected ${failed.length === 2 ? "isn't" : "aren't"} so` : others ? `; the other ${others === 1 ? "thing" : `${others} things`} expected ${others === 1 ? "is" : "are"} so` : "";
    return `${checkText(failed[0], isTimed).replace(/^NOT MET: /, "")}${more}`;
  }

  // Nothing's broken, but nothing happens either.
  function silent(): {verdict: string; saysAll?: boolean} {
    const said = does.length === 1 ? uncapital(does[0]).replace(/\.$/, "") : "nothing lights, sounds or moves";
    // One that's to be fed a sound waits for that.
    if (!wave && usual.every(({kind}) => kind === "sound")) return {verdict: `No faults, but ${said}${freeInputs(names).length ? "" : ". If it's to be fed a sound, put one in with `signals`, e.g. [{\"into\": \"J1.1\", \"hertz\": 1000, \"volts\": 0.05}]"}.`, saysAll: does.length === 1};
    return {verdict: `Doesn't work: ${said}${trials.length ? ", whatever is worked" : ""}. Nothing is overloaded and every lead leads somewhere, so look where the voltages stop being what they should.`, saysAll: does.length === 1};
  }

  // A filter, a divider: what was measured is all there is to go by.
  function nothingToSee(works: string): string {
    const gains = measured.flatMap(reading => reading.signal ? [`${titleOf(reading)} ${gainText(reading.signal)}`] : []);
    if (wave && gains.length) return `No faults. Beside the ${amount(wave.hertz, "Hz")} signal: ${gains.join("; ")}.`;
    if (measured.length) return "No faults, and nothing in it lights, sounds or moves: go by what was measured.";
    return `${works}, as far as can be told: no faults, and nothing in it lights, sounds or moves. \`measure\` or \`expect\` what it's to do.`;
  }

  // Only a sine shows what was done to it.
  function distorted(): string[] {
    if (wave?.shape !== "sine") return [];
    return measured.flatMap(({signal, ...reading}) => signal && signal.gain > 0.05 && signal.rest > DISTORTED && signal.rest < CLIPPED
      ? [`${titleOf(reading)} is distorted: ${percent(signal.rest)} of it isn't the signal, so it clips. Put in less, or lower the gain.`] : []);
  }
}

// To go on with a sentence; names stay as they are.
const uncapital = (text: string) => text.replace(/^(Nothing|At|With) /, start => start.toLowerCase());

// What of a circuit didn't take part, which may be why nothing happens.
function missing({parts}: TestRun["bench"]["circuit"], notices: RunNotice[]): string {
  const refsOf = (list: RunNotice[]) => [...new Set(list.flatMap(({part}) => part === undefined ? [] : [parts[part].ref]))];
  const unknown = refsOf(notices.filter(({kind}) => kind === "not-simulated"));
  const idle = refsOf(notices.filter(({text}) => /runs no program here/.test(text)));
  return [
    ...(unknown.length ? [`${listed(unknown, "and", 6)} ${unknown.length === 1 ? "isn't" : "aren't"} simulated`] : []),
    ...(idle.length ? [`${listed(idle, "and", 6)} ${idle.length === 1 ? "runs" : "run"} no program here`] : []),
  ].join(" and ");
}

function netsOf({report, names}: TestRun): string[] {
  const pinsOf = (name: string) => names.pinsOn(names.net(name));
  const nets = report.nets.filter(({name}) => name !== "GND").sort((a, b) => pinsOf(b.name).length - pinsOf(a.name).length);
  return netsText(nets, pinsOf);
}

// A chip's pins are further in than the chip itself.
const measuredText = (title: string, {measured}: TestReport) => section(title, measured.flatMap(readingText)).map(line => line.replace(/^- {3}/, "  - "));

// --- One picture beside another ---

// How many differences in wiring to name. With more nets in pieces than this, or all there are, or with
// more parts than this not there, it's rather unfinished than wrong.
const NAMED = 5;
const UNFINISHED = 6;
const UNPLACED = 3;

/** How the board does beside the schematic (or whichever two it was), and why. */
export function comparisonReply(comparison: Comparison, told: Omit<TestTold, "trials">): string {
  const {source, reference, same, effects, notices, supplies, nets, added, here, there, tried, cut} = comparison;
  const {lines: wiring, unfinished} = wiringText(comparison);
  if (same) {
    const beside = wiring.length ? `The ${reference} does the same, though the ${source} is wired otherwise: ${wiring.join(" ")}` : `The ${reference} is wired the same and does the same.`;
    return testReply(here, {...told, trials: tried.here, besides: [beside, ...(told.besides ?? [])]});
  }
  // What a board does that's still to be wired says nothing: what it's to do does.
  if (unfinished.length) {
    return [
      `The ${source} isn't finished, so it can't work yet: ${unfinished.join("; ")}.`, ...section("Also:", wiring), "",
      `The ${reference} by itself${testReply(there, {...told, trials: tried.there}).replace(/^/, ": ").replace(/^: (Works|Doesn't work)/, (_, verdict: string) => ` ${verdict.toLowerCase()}`)}`,
    ].join("\n");
  }

  const errors = notices.filter(isError);
  const [fault] = errors.filter(({after}) => !after?.length);
  const broken = brokenParts(fault ? [fault] : []);
  const faultsThere = there.report.notices.filter(isError);
  const does = allDoing(there.report.stages[0].behaviours.filter(doesSomething));
  // A fault it has by itself comes before what it does otherwise, which may only follow from that.
  const beside = fault && !faultsThere.length ? [`The ${reference} has no such fault${does.length ? `: on it ${does.join("; ")}` : ""}.`] : [];
  const others = effects.filter(({here: {part, ref, level}}) => !fault || (!broken.has(part) && !fault.text.includes(ref) && (level > 0 || !/short|no-supply/.test(fault.kind))));
  const lost = there.report.stages[0].behaviours.filter(({part}) => comparison.wiring.some(item => item.kind === "missing-part" && item.part === part));
  const differences = [
    // What it does on the other one was just said.
    ...others.map(effect => beside.length && does.length && !effect.after.length ? `${nameOf(effect.here)} ${doing(effect.here)} on the ${source}.` : effectText(effect, source, reference)),
    ...errors.filter(notice => notice !== fault).map(notice => `${notice.after?.length ? `With ${afterText(notice.after)}, on` : "On"} the ${source}: ${noticeText(notice)}`),
    ...lost.map(item => `${nameOf(item)} isn't on the ${source}; on the ${reference} it ${doing(item)}.`),
  ];
  const verdict = fault ? `Doesn't work: ${noticeText(fault)}` : `Doesn't work as the ${reference} does: ${differences.shift() ?? "some of its voltages are others."}`;
  // Where nothing else says it, the voltages do.
  const isNetsWanted = !wiring.length || (!effects.length && !errors.length && !lost.length);
  return [
    verdict, ...beside,
    ...(wiring.length === 1 ? [`Most likely because ${wiring[0]}`] : section("Most likely because, the likeliest first:", wiring)),
    ...section("Also:", differences.slice(0, NAMED)),
    ...section(`The ${reference} has faults of its own:`, faultsThere.map(noticeText)),
    `Ran both, the ${source} for ${ranText(here.report)}.${cut ? " It takes too much work to run them longer." : ""}${told.besides?.length ? ` ${told.besides.join(" ")}` : ""}`,
    ...added.map(({name, volts}) => `${name} isn't joined up on the ${source}, so its ${amount(volts, "V")} was put in where it should come in.`),
    ...(supplies.length ? [`Supplies: ${supplies.map(({name, unit, here: got, there: wanted}) => `${name} ${unit === "V" ? "is" : "gives"} ${amount(got, unit)} on the ${source}, ${amount(wanted, unit)} on the ${reference}`).join("; ")}.`] : []),
    ...section("Voltages that differ:", isNetsWanted ? nets.slice(0, NAMED).map(item => apart(item, source, reference)) : []),
    ...section("What was expected:", here.report.checks.map(check => checkText(check, !!told.isTimed))),
    ...measuredText(`Measured on the ${source}:`, here.report), ...measuredText(`Measured on the ${reference}:`, there.report),
  ].join("\n");
}

const afterText = (after: {set: string; to: string; for?: number}[]) => after.map(item => done(item)).join(" and ");

function effectText({after, passing, here, there}: Effect, source: string, reference: string): string {
  const pressed = after.length ? after[after.length - 1].for : undefined;
  const does = (item: Behaviour) => doing(item, {at: 0, pressed});
  return `${after.length ? `with ${afterText(after)}, ` : ""}${nameOf(here)} ${does(here)} on the ${source}; on the ${reference} it ${does(there)}${passing ? " (only right after that: it goes on the same)" : ""}.`;
}

const apart = ({pin, here, there}: {pin: string; here: NetReading; there: NetReading}, source: string, reference: string) =>
  `${pin}: ${going(here, "V", true)} on the ${source}, ${going(there, "V", true)} on the ${reference}.`;

// How the two are wired otherwise, the likeliest reason first, each with what would put it right. Of a
// board that's still to be finished, only what's wrong with it, with what it lacks apart from that.
function wiringText({wiring, source, reference, here, there}: Comparison): {lines: string[]; unfinished: string[]} {
  const {names, bench: {circuit}} = there;
  const pinsText = (places: PinPlace[], most = 4) => listed(places.map(([part, pin]) => names.pinText(part, pin)), "and", most);
  const absent = wiring.flatMap(item => item.kind === "missing-part" ? [circuit.parts[item.part].ref] : []);
  const splits = wiring.filter(({kind}) => kind === "split").length;
  const isBare = splits > 0 && splits === circuit.nets.filter(({pins}) => pins.length > 1).length;
  const isBoard = source !== "schematic", isUnwired = isBoard && (splits > UNFINISHED || isBare), isUnplaced = isBoard && absent.length > UNPLACED;
  const isAre = absent.length === 1 ? "isn't" : "aren't";
  const unfinished = isUnwired || isUnplaced ? [
    ...(absent.length ? [`${listed(absent, "and", 12)} ${isAre} on it (autoplace puts on what's still to place)`] : []),
    ...(splits ? [`${isBare ? "none" : splits} of its nets ${splits === 1 || isBare ? "is" : "are"}${isBare ? "" : "n't"} joined up (autoroute wires ${splits === 1 ? "it" : "them"})`] : []),
  ] : [];
  const lines: string[] = [];
  for (const item of wiring) {
    if (item.kind === "missing-part") {
      // All that are missing where the first of them comes.
      if (absent.length && !unfinished.length) lines.push(`${listed(absent, "and", 12)} ${isAre} on the ${source}${isBoard ? ": autoplace puts on what's still to place" : ""}.`);
      absent.length = 0;
    } else if (!(unfinished.length && item.kind === "split")) lines.push(differenceText(item));
  }
  return {lines: lines.length > NAMED + 1 ? [...lines.slice(0, NAMED), `${lines.length - NAMED} more like these.`] : lines, unfinished};

  function differenceText(item: WiringDifference): string {
    if (item.kind === "value") return `${circuit.parts[item.part].ref} is ${item.here} on the ${source} and ${item.there} on the ${reference}.`;
    if (item.kind === "turned") return `${circuit.parts[item.part].ref} is in the other way round on the ${source}: ${source === "schematic" ? "turn it round" : "turn it round, each lead in the other's hole"}.`;
    if (item.kind === "split") {
      const [main, ...rest] = item.pieces;
      const joins = rest.map(places => `${pinsText(places)} to ${pinsText(main, 2)}`);
      return `${names.netText(item.net)} is in ${item.pieces.length} pieces on the ${source}: join ${listed(joins, "and", 4)}.`;
    }
    if (item.kind === "joined") {
      const strip = source === "schematic" ? "" : ", solder touching both or a strip that needs a cut";
      return `${listed(item.nets.map(net => names.netText(net)))} are joined on the ${source} (${item.pins.map(places => pinsText(places, 3)).join(" | ")}): look for a wire in the wrong place${strip}.`;
    }
    return `${here.names.circuit.parts[item.part].ref} is on the ${source} and not on the ${reference}.`;
  }
}

// --- One thing over a range ---

/** What a sweep found: a line for each value. */
export function sweepReply({set, rows, corners = [], cut}: SweepReport): string {
  const isSignal = set === "hertz";
  const what = isSignal ? "the signal" : set;
  const bad = rows.filter(({report}) => report.notices.some(isError) || report.checks.some(({pass}) => !pass));
  const [first] = rows, last = rows[rows.length - 1];
  const isSeen = rows.some(({report}) => report.checks.length || report.stages.some(({behaviours}) => behaviours.some(doesSomething)));
  const verdict = bad.length ? `Doesn't work with ${what} at ${listed(bad.map(({to}) => to), "and", 8)}: ${whyBad(bad[0].report)}`
    : isSignal && corners.length ? corners.map(cornerText).join(" ")
    : `${isSeen ? "Works" : "No faults"} with ${what} at each of ${plural(rows.length, "value")}, ${first.to} to ${last.to}.`;
  const {source, supplies, notices, measured} = first.report;
  // What a supply gives is what trying other voltages of it is for.
  const own = supplies.findIndex(({name}) => name === set);
  const texts = rows.map(({report}) => [rowText(report, isSignal), ...(own < 0 ? [] : [`${set} gives ${amount(report.supplies[own].amps, "A")}`])].join("; "));
  const isSame = rows.length > 1 && texts.every(text => text === texts[0]);
  const rest = supplies.filter((_, i) => i !== own);
  return [
    verdict,
    ...(isSame ? [`With ${what} at any of ${listed(rows.map(({to}) => to), "and", 12)}: ${texts[0]}.`] : section(`With ${what} at:`, rows.map(({to}, i) => `${to}: ${texts[i]}`))),
    `Ran the ${source} at each.${cut ? " Some were cut short, as it takes too much work to run them all: try fewer `steps`." : ""}${isSignal && !measured.length ? " For the gain at a pin, name it in `measure`." : ""}`,
    ...(rest.length ? [`Supplies, with ${what} at ${first.to}: ${rest.map(supplyText).join("; ")}.`] : []),
    ...section("Taken for granted:", notesText(notices, 3)),
  ].join("\n");
}

const whyBad = ({notices, checks}: TestReport) => {
  const notice = notices.find(isError);
  return notice ? noticeText(notice) : `${checkText(checks.find(({pass}) => !pass) ?? checks[0], false)}.`;
};

function rowText({stages, measured, notices, checks, stopped}: TestReport, isSignal: boolean): string {
  const errors = notices.filter(isError);
  const broken = brokenParts(notices);
  const does = allDoing(stages[stages.length - 1].behaviours.filter(({part}) => !broken.has(part)));
  const failed = checks.filter(({pass}) => !pass);
  return [
    ...(measured.length ? measured.map(readingBrief) : isSignal ? [] : does), ...errors.map(({text}) => text.replace(/\.$/, "")),
    ...(checks.length ? failed.length ? failed.map(check => checkText(check, false)) : ["what's expected is so"] : []),
    ...(stopped === "cut-short" ? ["cut short"] : []),
  ].join("; ") || "nothing lights, sounds or moves";
}

function cornerText({of, hertz, decibels, low, high}: Corner): string {
  const ends = [...(low !== undefined ? [`below ${amount(low, "Hz")}`] : []), ...(high !== undefined ? [`above ${amount(high, "Hz")}`] : [])];
  const most = `${Number((10 ** (decibels / 20)).toPrecision(3))} times (${decibelsText(decibels)}) at ${amount(hertz, "Hz")}`;
  return `${of}: the most gain is ${most}, and it ${ends.length ? `falls off ${listed(ends)}, where it's 3 dB down` : "stays within 3 dB of that all the way"}.`;
}
