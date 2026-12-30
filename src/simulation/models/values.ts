import {parseComponentValue} from "../../parts/component-value";

// What a part's value says, as people write one: "4k7", "100µF 25V", "B10K", "0.1 uF/50V", "104K",
// "1/4W 1k". The first quantity of the right kind in it counts, one with its unit or prefix before a
// bare number ("1206 10k"). Undefined when there's none, and a model then takes a usual one and says so.

// The same thing written one way: ".1uF", "4,7k", "1,000", "0.1 MFD", "1 Meg", "¼W".
const plain = (text: string | undefined) => (text ?? "").normalize("NFKC").replace(/\u2044/g, "/")
  .replace(/(^|[^\d.,])([1-9]\d{0,2}(?:,\d{3})+)(?![\d,])/g, (_, before: string, thousands: string) => before + thousands.replace(/,/g, ""))
  .replace(/(\d),(?=\d)/g, "$1.")
  .replace(/(^|[^\d.])(?=\.\d)/g, (before: string) => `${before}0`)
  .replace(/(\d)\s*mfd(?![a-z])/gi, "$1uF")
  .replace(/(\d)\s*meg(?:a?ohms?)?(?![a-z])/gi, "$1M");

const WATTS = /(\d+(?:\.\d+)?)(?:\/(\d+))?\s*(m?)W(?:atts?)?(?![a-z\d])/i;

// Its words, each number with the unit that's after it, those with letters in them first.
function words(text: string | undefined): string[] {
  const all = plain(text).replace(new RegExp(WATTS, "gi"), " ")
    .replace(/(\d)\s+(?=(?:[pnuµμmkg]?(?:f|farads?|h|henr(?:y|ies)|Ω|ohms?|r)|[pnuµμmkg])(?![a-zµμΩ\d]))/gi, "$1")
    .split(/[^\wµμΩ.%]+/).map(word => word.replace(/\.+$/, "")).filter(Boolean);
  const bare = (word: string) => /^[\d.]+$/.test(word);
  return [...all.filter(word => !bare(word)), ...all.filter(bare)];
}

function first(text: string | undefined, read: (word: string) => number | undefined): number | undefined {
  for (const word of words(text)) {
    const value = read(word);
    if (value !== undefined) return value;
  }
  return undefined;
}

// Two figures and how many noughts: "103" is 10 000.
const coded3 = (digits: string) => Number(digits.slice(0, 2)) * 10 ** Number(digits[2]);

/** Ohms: "220", "4k7", "R47", "100E", and for a potentiometer (`coded`) its "B10K", "10KA" or "103". */
export function ohmsOf(text: string | undefined, coded = false): number | undefined {
  const code = coded && /(?:^|[^\d.])([1-9]\d[1-6])(?![\d.]|\s*[kM])/i.exec(plain(text));
  if (code) return coded3(code[1]);
  return first(text, word => {
    const value = coded ? word.replace(/^[ABCW](?=\d)/i, "").replace(/([\dk])[ABCW]$/i, "$1") : word;
    return parseComponentValue(value.replace(/^R(?=\d\d)/i, "0R").replace(/(\d)E$/, "$1R"), "Ω");
  });
}

/** Farads: "100nF", "4n7", "n47", "100NF", the code "104" or "104K", and a number alone: µF on an
 *  electrolytic, pF on others. */
export function faradsOf(text: string | undefined, polarized = false): number | undefined {
  return first(text, word => {
    // A code with its tolerance, and on some with the voltage's code before it: "2A104J".
    const code = !polarized && /^(?:\d[A-Z])?([1-9]\d[0-6])([JKM]?)$/i.exec(word);
    if (code && (code[2] || code[1][2] !== "0")) return coded3(code[1]) * 1e-12;
    if (/^[\d.]+$/.test(word)) return Number(word) * (polarized || Number(word) < 1 ? 1e-6 : 1e-12) || undefined;
    // In capitals too; an old one's MF is a microfarad.
    const usual = word.replace(/^(?=[pnuµμ]\d)/i, "0").replace(/^(\d[\d.]*)([PNU])(?=F?\d*$)/i, (_, number: string, prefix: string) => number + prefix.toLowerCase())
      .replace(/^(\d[\d.]*)MF?$/, "$1uF");
    return parseComponentValue(usual, "F");
  });
}

/** Henries: "100uH", "4R7", the code "102", and a number alone in µH, as coils are marked. */
export function henriesOf(text: string | undefined): number | undefined {
  return first(text, word => {
    if (/^[1-9]\d[1-6]$/.test(word)) return coded3(word) * 1e-6;
    const micro = /^(\d*)R(\d*)$/i.exec(word);
    if (micro && (micro[1] || micro[2])) return Number(`${micro[1] || 0}.${micro[2] || 0}`) * 1e-6;
    const henries = parseComponentValue(word.replace(/^(\d[\d.]*)([UM])(?=H?\d*$)/, (_, number: string, prefix: string) => number + prefix.toLowerCase()), "H");
    return henries !== undefined && /^[\d.]+$/.test(word) ? henries * 1e-6 : henries;
  });
}

/** Volts: "9V", "3V3", "5.1 V", "12VDC", the "C5V1" of a Zener's name. */
export function voltsOf(text: string | undefined): number | undefined {
  const match = /(\d+(?:\.\d+)?)\s*V(?:olts?|DC|AC)?(\d*)(?![a-z])/i.exec(plain(text));
  return match ? Number(match[2] ? `${match[1]}.${match[2]}` : match[1]) : undefined;
}

/** Watts: "1/4W", "0.5 W", "500mW". */
export function wattsOf(text: string | undefined): number | undefined {
  const match = WATTS.exec(plain(text));
  return match ? Number(match[1]) / Number(match[2] ?? 1) * (match[3] ? 1e-3 : 1) : undefined;
}

/** Amps: "500mA", "T2A", "1 A". */
export function ampsOf(text: string | undefined): number | undefined {
  const match = /(\d+(?:\.\d+)?)\s*(m?)A(?:mps?)?(?![a-z\d])/i.exec(plain(text));
  return match ? Number(match[1]) * (match[2] ? 1e-3 : 1) : undefined;
}

/** Hertz: "16MHz", "32.768 kHz", "16M", and a number alone in MHz, as crystals are marked: "16.000". */
export function hertzOf(text: string | undefined): number | undefined {
  const match = /(\d+(?:\.\d+)?)\s*(k|M|G|)(Hz)?(?![a-z\d])/i.exec(plain(text));
  if (!match || !Number(match[1])) return undefined;
  const [, number, prefix, unit] = match;
  return Number(number) * (unit && !prefix ? 1 : ({k: 1e3, m: 1e6, g: 1e9} as Record<string, number>)[prefix.toLowerCase()] ?? 1e6);
}

/** Why a value was taken for granted, to go after what it's taken as: it has none, or words that aren't
 *  one ("DPDT" for a relay), or a type that isn't known here. */
export function unread(value: string | undefined): string {
  const given = value?.trim();
  if (!given) return "as it has no value";
  return /\d/.test(given) ? `as the simulator doesn't know “${given}”` : `as its value, “${given}”, doesn't say`;
}

const PREFIXES: [number, string][] = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];

/** A quantity in words, to `digits` figures: "4.7 kΩ", "12.3 mA", "0 V". */
export function quantity(value: number, unit: string, digits = 3): string {
  if (!Number.isFinite(value)) return `? ${unit}`;
  const size = Math.abs(value);
  if (size < 1e-13) return `0 ${unit}`;
  const [factor, prefix] = PREFIXES.find(([least]) => size >= least * 0.9995) ?? PREFIXES[PREFIXES.length - 1];
  return `${Number((value / factor).toPrecision(digits))} ${prefix}${unit}`;
}
