import {type BoardKind, shippedLibraries} from "./packs";
import {namesFor} from "./names";
import {ANNOUNCED, MAIN_FILE, positionIn, scan, type Sketch, sketchFiles} from "./sketch";

// What's wrong with a sketch, in words for people who are learning: what the compiler said, where it is
// in the sketch, what it means and, where that's plain, what to change. The compiler's own words are kept
// with each (`said`). Code in the texts is between `backticks`.

/** A change that mends something, to make with one click. */
export interface Fix {
  // What it does, for the button: "Add the ;".
  label: string;
  edits: {file: string; line: number; column: number; remove: number; insert: string}[];
}

export interface Problem {
  // An error leaves no program to run; a warning is a likely mistake in one that does.
  kind: "error" | "warning";
  file: string;
  // Both from 1, and the column it ends before, on the same line.
  line: number;
  column: number;
  to?: number;
  text: string;
  // What to do about it.
  hint?: string;
  fix?: Fix;
  // The header it asks for that no library here has: one of Arduino's registry may.
  missing?: string;
  said: string;
}

// Enough to be busy with: most of the rest go when the first are mended.
const MOST = 30;

// --- What the compiler said ---

interface Note {
  file: string;
  line: number;
  text: string;
  excerpt?: string;
}

interface Message extends Note {
  kind: "error" | "warning";
  column: number;
  to?: number;
  // From an announced function: what's said there is said of the function itself too.
  announced: boolean;
  notes: Note[];
  // What it would put there instead.
  instead?: {column: number; to: number; text: string};
}

const HEAD = /^(.+?):(\d+):(\d+): (fatal error|error|warning|note): (.*)$/;

// A column in bytes, as the compiler counts, as one in characters.
function inCharacters(line: string, column: number): number {
  let bytes = 1;
  let at = 0;
  for (const letter of line) {
    if (bytes >= column) break;
    bytes += letter.length > 1 ? 4 : letter < "\u0080" ? 1 : letter < "\u0800" ? 2 : 3;
    at += letter.length;
  }
  return at + 1;
}

class Code {
  private readonly files = new Map<string, string[]>();

  constructor(readonly sketch: Sketch) {
    const {tabs, others} = sketchFiles(sketch);
    for (const {name, code} of [...tabs, ...others]) this.files.set(name, code.split("\n"));
  }

  has = (file: string) => this.files.has(file);
  line = (file: string, line: number) => this.files.get(file)?.[line - 1] ?? "";
  names = () => [...this.files.keys()];
  text = (file: string) => (this.files.get(file) ?? []).join("\n");

  /** Where the code before a place ends, its spaces and comments left out: that line, and the column after it. */
  before(file: string, line: number, column: number): {line: number; column: number} {
    const text = [...(this.files.get(file) ?? []).slice(0, line - 1), this.line(file, line).slice(0, column - 1)].join("\n");
    // Comments as so many spaces, so what's left is where it was.
    const bare = text.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, part => part[0] === "/" ? part.replace(/[^\n]/g, " ") : part).trimEnd();
    const start = bare.lastIndexOf("\n") + 1;
    return {line: bare.split("\n").length, column: bare.length - start + 1};
  }
}

function readMessages(said: readonly string[], code: Code): Message[] {
  const messages: Message[] = [];
  // Where the sketch asked for what's in someone else's file.
  let through: {file: string; line: number; column: number} | undefined;
  let last: Note | undefined;
  for (let i = 0; i < said.length; i++) {
    const text = said[i];
    const from = /^(?:In file included from|\s+from) (.+?):(\d+)(?::(\d+))?[,:]$/.exec(text) ?? /^(.+?):(\d+):(\d+):\s+(?:recursively )?required (?:from|by)/.exec(text);
    if (from) {
      if (code.has(from[1])) through = {file: from[1], line: Number(from[2]), column: 1};
      continue;
    }
    const fixIt = /^fix-it:"(.+)":\{(\d+):(\d+)-(\d+):(\d+)\}:"(.*)"$/.exec(text);
    const current = messages[messages.length - 1];
    if (fixIt) {
      const [, , line, column, , to, insert] = fixIt;
      if (current && Number(line) === current.line) current.instead = {column: inCharacters(code.line(current.file, current.line), Number(column)), to: inCharacters(code.line(current.file, current.line), Number(to)), text: insert};
      continue;
    }
    const head = HEAD.exec(text);
    if (head) {
      const [, name, line, column, kind, words] = head;
      const announced = name.endsWith(ANNOUNCED);
      const file = announced ? name.slice(0, -ANNOUNCED.length) : name;
      if (kind === "note") {
        last = {file, line: Number(line), text: words};
        current?.notes.push(last);
        continue;
      }
      const at = code.has(file) ? {file, line: Number(line), column: inCharacters(code.line(file, Number(line)), Number(column))} : through;
      through = undefined;
      // What a library's own code is warned about is its author's to mend.
      if (kind === "warning" && !code.has(file)) continue;
      const message: Message = {...(at ?? {file: MAIN_FILE, line: 1, column: 1}), kind: kind === "warning" ? "warning" : "error", text: words, announced, notes: []};
      messages.push(message);
      last = message;
      continue;
    }
    // The line it's in, and under it where: "      ^~~~~".
    const under = /^( *)(~*)\^(~*) *$/.exec(said[i + 1] ?? "");
    if (under && last && text.startsWith(" ")) {
      last.excerpt = text.trim();
      if (last === current && !current.announced && code.line(current.file, current.line).trimEnd() === text.slice(1).trimEnd()) {
        const line = code.line(current.file, current.line);
        current.to = inCharacters(line, under[1].length + under[2].length + 1 + under[3].length);
      }
      i++;
    }
  }
  // What's said of an announcement is said again of the function, unless it's about announcing it.
  return messages.filter(message => !message.announced || !messages.some(other => other !== message && !other.announced && other.line === message.line && other.file === message.file));
}

// --- What it means ---

interface Context {
  message: Message;
  code: Code;
  // The kind of board it's for.
  kind: BoardKind;
  earlier: Problem[];
}
type Meaning = Partial<Problem> & {text: string};
// What a message means; "drop" for one that only follows from another.
type Rule = [pattern: RegExp, meaning: (match: RegExpExecArray, context: Context) => Meaning | "drop" | undefined];

const count = (n: number, thing: string) => `${n || "no"} ${thing}${n === 1 ? "" : "s"}`;
const kinds: Record<string, string> = {
  "const char*": "text", "char*": "text", "String": "text (a String)", "const __FlashStringHelper*": "text", "int": "a whole number (int)", "uint8_t": "a number from 0 to 255 (uint8_t)", "byte": "a number from 0 to 255 (byte)",
  "unsigned char": "a number from 0 to 255 (byte)", "long unsigned int": "a big whole number (unsigned long)", "long int": "a big whole number (long)", "float": "a number with decimals (float)",
  "double": "a number with decimals (double)", "char": "a single character (char)", "bool": "true or false (bool)", "unsigned int": "a whole number (unsigned int)", "uint16_t": "a whole number (uint16_t)",
};
const kindOf = (type: string) => kinds[type.replace(/^const (?!char\*|__Flash)/, "").replace(/ &$|&$/, "").trim()] ?? `\`${type}\``;
const shortType = (type: string) => type.replace(/long unsigned int/g, "unsigned long").replace(/long int/g, "long").replace(/^const (\w+)&$/, "$1").trim();

/** How many letters it takes to make one word of another. */
export function distance(a: string, b: string): number {
  let row = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

// The name someone most likely meant, among those there are.
function meant(name: string, names: Iterable<string>): string | undefined {
  let best: string | undefined;
  let least = name.length < 4 ? 1 : Math.min(3, Math.floor(name.length / 3) + 1);
  for (const other of names) {
    if (other === name || Math.abs(other.length - name.length) > least) continue;
    const apart = other.toLowerCase() === name.toLowerCase() ? 0.5 : distance(name.toLowerCase(), other.toLowerCase());
    if (apart < least || !best && apart === least && apart < 3) [best, least] = [other, apart];
  }
  return best;
}

const replace = ({message}: Context, insert: string, column = message.column, to = message.to ?? column + 1): Fix["edits"] => [{file: message.file, line: message.line, column, remove: to - column, insert}];
const wordAt = (line: string, column: number) => /^[A-Za-z_]\w*/.exec(line.slice(column - 1))?.[0];

// "Servo" is in Servo.h, and the sketch only has to ask for it.
function inLibrary(name: string, kind: BoardKind): Meaning | undefined {
  const library = shippedLibraries(`${name}.h`, kind)[0];
  const header = library?.headers.find(item => item.toLowerCase() === `${name.toLowerCase()}.h`);
  if (!library || !header || !header.startsWith(name)) return undefined;
  return {
    text: `\`${name}\` is in a library this sketch doesn't include.`, hint: `Add \`#include <${header}>\` at the top.`,
    fix: {label: `Add #include <${header}>`, edits: [{file: MAIN_FILE, line: 1, column: 1, remove: 0, insert: `#include <${header}>\n`}]},
  };
}

// The function that has a variable of that name to itself, if one has.
function ownerOf(name: string, {code, message}: Context): string | undefined {
  const text = code.text(message.file);
  for (const {name: owner, at} of scanned(text).functions) {
    const open = text.indexOf("{", at);
    let depth = 0;
    let end = open;
    for (; end < text.length; end++) {
      if (text[end] === "{") depth++;
      else if (text[end] === "}" && !--depth) break;
    }
    const body = text.slice(open, end);
    if (new RegExp(`(?:^|[;{(\\n])\\s*(?:(?:const|static|unsigned|volatile)\\s+)*[A-Za-z_]\\w*\\s+\\*?${name}\\s*[=;,\\[]`).test(body)) {
      const here = text.split("\n").slice(0, message.line - 1).join("\n").length;
      return here < at || here > end ? owner : undefined;
    }
  }
  return undefined;
}

let scannedText: string | undefined;
let scannedResult = scan("");
// The same text is asked about again and again.
function scanned(text: string) {
  if (text !== scannedText) [scannedText, scannedResult] = [text, scan(text)];
  return scannedResult;
}

function undeclared(name: string, context: Context): Meaning | "drop" {
  const {message, code, earlier, kind} = context;
  // Its own declaration went wrong, which has been said.
  if (earlier.some(problem => problem.kind === "error" && problem.file === message.file && problem.line < message.line && new RegExp(`\\b${name}\\b`).test(code.line(problem.file, problem.line)) && !problem.text.includes(`\`${name}\``))) return "drop";
  if (earlier.some(problem => problem.kind === "error" && problem.text.includes(`\`${name}\``))) return "drop";
  const library = inLibrary(name, kind);
  if (library) return library;
  const pin = /^D(\d+)$/.exec(name);
  if (pin) return {text: `A sketch for this board calls the pin D${pin[1]} by its number alone.`, hint: `Write \`${pin[1]}\`.`, fix: {label: `Write ${pin[1]}`, edits: replace(context, pin[1], message.column, message.column + name.length)}};
  if (/^A\d+$/.test(name)) return {text: `This board has no pin called \`${name}\`.`};
  if (name === "LED_BUILTIN") return {text: "This board has no LED of its own that a sketch could light.", hint: "Put an LED and a resistor on one of its pins, and write that pin's number."};
  if (name === "RGB_BUILTIN") return {text: "This board has no light of three colors on it.", hint: "`Adafruit_NeoPixel.h` works one that's wired to a pin."};
  const owner = ownerOf(name, context);
  if (owner) return {text: `\`${name}\` is declared inside \`${owner}()\`, so only \`${owner}()\` knows it.`, hint: `Declare it above \`${owner}()\` instead, for every function to know it.`};
  const {declared, said} = scanned(code.text(message.file));
  const suggested = meant(name, [...declared.keys(), ...namesFor(kind), ...scanned(code.text(message.file)).functions.map(item => item.name)]) ??
    (message.instead && distance(name.toLowerCase(), message.instead.text.toLowerCase()) <= Math.max(1, name.length / 3) ? message.instead.text : undefined);
  if (suggested && said.has(name)) {
    return {text: `There's nothing called \`${name}\` here. Did you mean \`${suggested}\`?`, fix: {label: `Change it to ${suggested}`, edits: replace(context, suggested, message.column, message.column + name.length)}};
  }
  const called = /^\s*\(/.test(code.line(message.file, message.line).slice(message.column - 1 + name.length));
  return {text: `There's nothing called \`${name}\` here.`, hint: called ? "Check its spelling. If it's from a library, include that library's header at the top." : "Check its spelling, or declare it above, before it's used."};
}

// Something missing where the code before a place ends.
function missingSign(sign: string, {message, code}: Context): Meaning {
  const {line, column} = code.before(message.file, message.line, message.column);
  const ends = line < message.line;
  return {
    line, column: Math.max(1, column - 1), to: column, text: ends ? `There's a \`${sign}\` missing at the end of this line.` : `There's a \`${sign}\` missing here.`,
    fix: {label: `Add the ${sign}`, edits: [{file: message.file, line, column, remove: 0, insert: sign}]},
  };
}

// A function that starts inside the one before it: that's where a } was forgotten, whatever the compiler makes of it.
function forgottenBrace({message, code}: Context): Meaning | undefined {
  const text = code.text(message.file);
  const {nested, open} = scanned(text);
  if (nested !== undefined) {
    const {line, column} = positionIn(message.file, text, nested);
    const name = /([A-Za-z_]\w*)\s*\(/.exec(text.slice(nested))?.[1];
    const before = code.before(message.file, line, column);
    return {
      line, column, to: code.line(message.file, line).length + 1, text: "There's a `}` missing before this line: the function above it never ends.",
      hint: name ? `Every \`{\` needs its \`}\`. One of them is missing above \`${name}()\`.` : undefined,
      fix: {label: "Add the }", edits: [{file: message.file, line: before.line, column: before.column, remove: 0, insert: "\n}"}]},
    };
  }
  if (!open.length) return undefined;
  const {line, column} = positionIn(message.file, text, open[open.length - 1]);
  return {line, column, to: column + 1, text: "This `{` is never closed: there's a `}` missing somewhere after it."};
}

// Signs that look right and aren't the ones a keyboard types: from web pages and word processors.
const LOOKALIKES: Record<string, [string, string]> = {
  "\u201c": ["\"", "a curly quote"], "\u201d": ["\"", "a curly quote"], "\u201e": ["\"", "a curly quote"], "\u2018": ["'", "a curly quote"], "\u2019": ["'", "a curly quote"], "\u2013": ["-", "a dash"], "\u2014": ["-", "a dash"],
  "\u2212": ["-", "a minus sign of its own"], "\u00a0": [" ", "a space that isn't one"], "\u200b": ["", "a space of no width"], "\u2026": ["...", "three dots in one"], "\u00d7": ["*", "a times sign"], "\uff1b": [";", "a semicolon of another script"],
  "\u037e": [";", "a question mark of another script"], "\u2264": ["<=", "a sign of its own"], "\u2265": [">=", "a sign of its own"], "\u2260": ["!=", "a sign of its own"],
};

function strange(context: Context): Meaning | "drop" {
  const {message, code, earlier} = context;
  if (earlier.some(problem => problem.file === message.file && problem.said.startsWith("stray"))) return "drop";
  const line = code.line(message.file, message.line);
  const letter = [...line.slice(message.column - 1)][0] ?? "";
  const known = LOOKALIKES[letter];
  if (!known) return {text: letter.trim() ? `\`${letter}\` isn't a character a sketch can have here.` : "There's a character here that can't be seen, and that a sketch can't have.", hint: "Take it out.", to: message.column + letter.length, fix: {label: "Take it out", edits: replace(context, "", message.column, message.column + letter.length)}};
  // All of them at once, but for those inside texts and comments, where they belong.
  const edits: Fix["edits"] = [];
  code.text(message.file).split("\n").forEach((text, i) => {
    const bare = text.replace(/"(?:[^"\\]|\\.)*"|\/\/.*/g, part => " ".repeat(part.length));
    [...bare.matchAll(new RegExp(`[${Object.keys(LOOKALIKES).join("")}]`, "g"))].forEach(({0: sign, index = 0}) => edits.push({file: message.file, line: i + 1, column: index + 1, remove: sign.length, insert: LOOKALIKES[sign][0]}));
  });
  return {
    text: `\`${letter.trim() || "This space"}\` is ${known[1]}, as web pages and documents have them, and not what a sketch is written with.`, to: message.column + letter.length,
    hint: known[0].trim() ? `Write \`${known[0]}\`.` : undefined, fix: {label: edits.length > 1 ? `Mend all ${edits.length} of them` : "Mend it", edits: edits.reverse()},
  };
}

// What a sketch asks for that this kind of board does another way, hasn't got, or has only in life.
function elsewhere(header: string, kind: BoardKind): Meaning & {instead?: string} | undefined {
  if (kind === "avr") {
    if (/^(?:WiFi|ESP8266WiFi|WebServer|HTTPClient|esp_\w+|freertos\/.*)\.h$/.test(header)) return {text: `\`${header}\` is for boards with WiFi, such as an ESP32, and this one has none.`, hint: "Put an ESP32 on the board for it."};
    if (/^(?:Preferences|LittleFS|ESP32\w*)\.h$/.test(header)) return {text: `\`${header}\` is for an ESP32, and this is another kind of board.`};
    return undefined;
  }
  if (header === "Servo.h") return {text: "The `Servo.h` library isn't for the ESP32.", hint: "`ESP32Servo.h` is, and it's used the same way.", instead: "ESP32Servo.h"};
  if (/^ESP8266(WiFi|WebServer|HTTPClient|mDNS)\.h$/.test(header)) {
    const instead = {WiFi: "WiFi.h", WebServer: "WebServer.h", HTTPClient: "HTTPClient.h", mDNS: "ESPmDNS.h"}[header.slice(7, -2)];
    return {text: `\`${header}\` is for an ESP8266: an ESP32 has \`${instead}\`.`, instead};
  }
  if (/^(?:BluetoothSerial|BLE\w*|NimBLE\w*|esp_bt\w*|esp_gap\w*|esp_gatt\w*)\.h$/.test(header)) return {text: "Bluetooth isn't simulated, so a sketch that uses it can't run here.", hint: "WiFi is: a web page can do what an app would."};
  if (header === "esp_now.h") return {text: "ESP-NOW isn't simulated, so a sketch that uses it can't run here."};
  if (/^(?:esp_camera|camera_\w+|img_converters)\.h$/.test(header)) return {text: "A camera isn't simulated, so a sketch that uses one can't run here."};
  if (/^(?:avr|util)\//.test(header) || header === "TimerOne.h" || header === "MsTimer2.h") {
    return {text: `\`${header}\` is for the chip of an Arduino Uno, and an ESP32 is another.`, hint: /Timer/.test(header) ? "`Ticker.h` calls a function every so often on an ESP32." : undefined};
  }
  return undefined;
}

const outside: Meaning = {text: "This has to be inside a function.", hint: "Put it between the `{` and `}` of `setup()`, to do it once, or of `loop()`, to do it over and over."};
const looksLikeAStatement = (line: string) => /^\s*(?:[A-Za-z_][\w.]*\s*\(.*\)\s*;|[A-Za-z_][\w.[\]]*\s*(?:[-+*/|&]?=|\+\+|--)|if\b|for\b|while\b|switch\b|return\b)/.test(line);

// "void HardwareSerial::begin(long unsigned int, uint8_t)" as begin(unsigned long, uint8_t).
const signature = (text: string) => {
  const match = /([~\w]+)\((.*)\)(?: const)?(?: \[with.*)?$/.exec(text);
  return match ? `${match[1]}(${match[2].split(", ").map(shortType).join(", ").replace(/^void$/, "")})` : undefined;
};
// The same with its values' names, from the line of the header it's declared on.
const written = (excerpt = "") => {
  const match = /([A-Za-z_]\w*)\s*\(([^()]*)\)/.exec(excerpt);
  const names = match?.[2].split(",").map(part => /([A-Za-z_]\w*)\s*(?:\[\])?\s*(?:=.*)?$/.exec(part.trim())?.[1]).filter(Boolean);
  return match && names?.length && names.length === match[2].split(",").length && !names.some(name => /^(?:int|char|long|uint\d+_t|byte|bool|float)$/.test(name as string)) ? `${match[1]}(${names.join(", ")})` : undefined;
};

const RULES: Rule[] = [
  [/^(.+?): No such file or directory/, ([, header], {message, kind}) => {
    const alike = shippedLibraries(header, kind)[0]?.headers.find(name => name.toLowerCase() === header.toLowerCase());
    if (alike && alike !== header) return {text: `It's written \`${alike}\`, with those capitals.`, fix: {label: `Change it to ${alike}`, edits: replace({message} as Context, alike, message.column + 1, message.column + 1 + header.length)}};
    const other = elsewhere(header, kind);
    if (other) {
      const {instead, ...meaning} = other;
      return {...meaning, ...(instead ? {fix: {label: `Change it to ${instead}`, edits: replace({message} as Context, instead, message.column + 1, message.column + 1 + header.length)}} : {})};
    }
    return {text: `No library here has \`${header}\`.`, hint: "Add the library it's in, or check how it's written.", missing: header};
  }],
  [/^stray '\\?.+' in program/, (_, context) => strange(context)],
  [/^missing terminating (["'>]) character/, ([, sign], {message, code, earlier}) => {
    if (earlier.some(({line, said}) => line === message.line && said.startsWith("missing terminating"))) return "drop";
    return {kind: "error", text: sign === "'" ? "This character never ends: there's a `'` missing after it." : `This text never ends: there's a \`${sign}\` missing.`, to: code.line(message.file, message.line).length + 1};
  }],
  [/^a function-definition is not allowed here/, (_, context) => forgottenBrace(context)],
  [/^expected '}' at end of input/, (_, context) => context.earlier.some(({said}) => said.startsWith("a function-definition")) ? "drop" : forgottenBrace(context)],
  [/^expected (?:declaration|unqualified-id) before '}' token/, (_, {message}) => ({
    text: "There's a `}` here that closes nothing.", hint: "Take it out, or look for a `{` that's missing above it.", to: message.column + 1, fix: {label: "Take out the }", edits: replace({message} as Context, "", message.column, message.column + 1)},
  })],
  [/^expected (?:',' or )?';' before/, (_, context) => macroWithSemicolon(context) ?? missingSign(";", context)],
  [/^expected (?:initializer|'=', ',', ';', 'asm' or '__attribute__') before (.+)/, ([, what], context) => {
    const {message, code} = context;
    const end = code.before(message.file, message.line, message.column);
    if (end.line < message.line) return missingSign(";", context);
    if (/numeric constant/.test(what)) return {text: "There's something missing between the name and the number.", hint: "To give a variable its value, write `=` between them.", fix: {label: "Add the =", edits: [{file: message.file, line: message.line, column: message.column, remove: 0, insert: "= "}]}};
    return undefined;
  }],
  [/^expected '([()\]{])' before (.+)/, ([, sign, what], context) => {
    const mended = macroWithSemicolon(context);
    if (mended) return mended;
    const word = what.replace(/ token$/, "").replace(/^'|'$/g, "");
    if (sign === "(") return {text: `There's a \`(\` missing before \`${word}\`.`, hint: "What `if`, `while` and `for` go by is written between `(` and `)`."};
    return missingSign(sign, context);
  }],
  [/^expected (?:constructor, destructor, or type conversion|unqualified-id|declaration) before/, (_, {message, code}) => looksLikeAStatement(code.line(message.file, message.line)) ? outside : undefined],
  [/^variable or field '(\w+)' declared void/, ([, name], {message, code}) => {
    const line = code.line(message.file, message.line);
    if (new RegExp(`\\b${name}\\s*\\{`).test(line) || /\{\s*$/.test(line) && !line.includes("(")) {
      return {text: `\`${name}\` needs \`()\` after its name.`, to: message.column + name.length, fix: {label: "Add the ()", edits: [{file: message.file, line: message.line, column: message.column + name.length, remove: 0, insert: "()"}]}};
    }
    return {text: `The values \`${name}\` takes aren't written right.`, hint: "Each needs its type and its name: `void blink(int pin, int times)`."};
  }],
  [/^'(\w+)' was not declared in this scope/, ([, name], context) => undeclared(name, context)],
  [/^'(\w+)' does not name a type/, ([, name], context) => {
    const line = context.code.line(context.message.file, context.message.line);
    return looksLikeAStatement(line) && !inLibrary(name, context.kind) ? outside : undeclared(name, context);
  }],
  [/^'(?:class|struct|const class|const struct) (\w+)' has no member named '(\w+)'/, ([, type, name], context) => {
    const {message, code} = context;
    const thing = /([A-Za-z_]\w*)\s*\.\s*$/.exec(code.line(message.file, message.line).slice(0, message.column - 1))?.[1] ?? type;
    const instead = message.instead?.text;
    return {
      text: `\`${thing}\` has no \`${name}\`.${instead ? ` Did you mean \`${instead}\`?` : ""}`, ...(instead ? {fix: {label: `Change it to ${instead}`, edits: replace(context, instead, message.column, message.column + name.length)}} : {}),
      ...(instead ? {} : {hint: "Check its spelling, or which version of the library has it."}),
    };
  }],
  [/^request for member '(\w+)' in '(.+?)', which is of (?:pointer|non-class) type '(.+?)'/, ([, name, thing, type]) => ({
    text: `\`${thing}\` is ${kindOf(type.replace(/ \{aka.*/, ""))}, so it has no \`.${name}\`.`, ...(/\(\)/.test(type) ? {hint: `Was it declared with empty brackets? Write \`${type.replace(/\(\).*/, "")} ${thing};\` without them.`} : {}),
  })],
  [/^too (few|many) arguments to function '(.+)'/, ([, much, full], {message}) => {
    const how = signature(full);
    const name = how?.replace(/\(.*/, "") ?? "This";
    const wants = how?.match(/\((.*)\)/)?.[1];
    const needed = wants ? wants.split(",").length : 0;
    const shown = written(message.notes.find(({text}) => text.startsWith("declared here"))?.excerpt) ?? how;
    return {text: `\`${name}()\` is given too ${much} values: it takes ${count(needed, "value").replace(/^no values$/, "none")}.`, hint: shown && needed ? `It's used as \`${shown}\`.` : undefined};
  }],
  [/^no matching function for call to '(.+)'/, ([, call], {message}) => {
    const how = signature(call);
    const name = how?.replace(/\(.*/, "") ?? call;
    const ways = [...new Set(message.notes.filter(({text}) => text.startsWith("candidate: ")).map(({text, excerpt}) => written(excerpt) ?? signature(text.slice(11)) ?? "").filter(Boolean))]
      .filter(way => !/^(\w+)\(\1\)$|&&|const \w+&\)$/.test(way)).slice(0, 4);
    return {text: `\`${name}\` can't be used with these values.`, hint: ways.length ? `It's used as ${ways.map(way => `\`${way}\``).join(" or ")}.` : undefined};
  }],
  [/^call of overloaded '(.+)' is ambiguous/, ([, call]) => ({text: `There are several \`${signature(call)?.replace(/\(.*/, "") ?? call}()\`, and these values fit more than one.`, hint: "Say which kind of number you mean: `(int)value` or `(long)value`."})],
  [/^cannot convert '(.+?)'(?: \{aka.*?\})? to '(.+?)'(?: \{aka.*?\})? for argument '(\d+)' to '(.+)'/, ([, from, to, n, call]) => ({
    text: `The ${["first", "second", "third", "fourth", "fifth", "sixth"][Number(n) - 1] ?? `${n}th`} value given to \`${signature(call)?.replace(/\(.*/, "") ?? call}()\` is ${kindOf(from)}, where it takes ${kindOf(to)}.`,
  })],
  [/^invalid conversion from '(.+?)'(?: \{aka.*?\})? to '(.+?)'/, ([, from, to], {message, code}) => {
    if (/char\*$/.test(from) && /^(?:char|unsigned char|byte|uint8_t)$/.test(to)) return {text: "This puts a text where a single character belongs.", hint: "A single character is written between `'` and `'`: `'a'`."};
    if (/char\*$/.test(from)) return {text: `This puts a text where ${kindOf(to)} belongs.`};
    if (/char\*$/.test(to)) return {text: `This puts ${kindOf(from)} where a text belongs.`, hint: /println?\s*\(/.test(code.line(message.file, message.line)) ? undefined : "`String(value)` makes a text of a number."};
    return {text: `This puts ${kindOf(from)} where ${kindOf(to)} belongs.`};
  }],
  [/^conversion from '(.+?)' to non-scalar type '(.+?)' requested/, ([, from, to]) => ({text: `This puts ${kindOf(from)} where ${kindOf(to)} belongs.`})],
  [/^(?:ISO C\+\+ forbids comparison between pointer and integer|comparison with string literal results in unspecified behavior)/, ([said], {message, code, earlier}) => {
    if (earlier.some(({line, said: other}) => line === message.line && /comparison/.test(other))) return "drop";
    const single = /["'](.)["']/.exec(code.line(message.file, message.line).slice(message.column - 1))?.[1];
    return /ISO/.test(said) || single ? {text: "This compares a single character with a text.", hint: `A single character is written between \`'\` and \`'\`${single ? `: \`'${single}'\`` : ""}.`}
      : {text: "`==` doesn't compare what two texts say, only where they're kept.", hint: "Use `strcmp(a, b) == 0`, or keep them as a `String`."};
  }],
  [/^suggest parentheses around assignment used as truth value/, (_, context) => {
    const {message, code} = context;
    const line = code.line(message.file, message.line);
    const at = [...line.matchAll(/(?<![=!<>+\-*/%&|^])=(?!=)/g)].map(({index = 0}) => index + 1).find(column => column >= message.column - 40);
    return {
      text: "One `=` puts a value into the variable here, so it doesn't compare anything.", hint: "To compare two values, write `==`.",
      ...(at ? {column: at, to: at + 1, fix: {label: "Write ==", edits: replace(context, "==", at, at + 1)}} : {}),
    };
  }],
  [/^(?:this '(\w+)' clause does not guard|suggest braces around empty body in an '(\w+)' statement)/, ([, a, b], {message, code}) => {
    const line = code.line(message.file, message.line);
    const word = a ?? b;
    const end = /\)\s*;/.exec(line.slice(message.column - 1));
    if (end) return {text: `The \`;\` ends this \`${word}\` before it does anything: what follows it is done just once, whatever happens.`, hint: "Take the `;` out.", column: message.column + end.index + end[0].length - 1, to: message.column + end.index + end[0].length, fix: {label: "Take out the ;", edits: [{file: message.file, line: message.line, column: message.column + end.index + 1, remove: end[0].length - 1, insert: ""}]}};
    return a ? {text: `Only the line right after this \`${word}\` belongs to it, though the next one is indented as if it did too.`, hint: "Put `{` and `}` round all that belongs to it."} : undefined;
  }],
  [/^integer overflow in expression/, (_, {kind}) => ({
    text: `This works out to more than an \`int\` can hold on this board (${kind === "avr" ? "32767" : "2147483647"}), so it goes wrong.`,
    hint: `Write one of its numbers with \`${kind === "avr" ? "UL" : "ULL"}\` after it, such as \`60${kind === "avr" ? "UL" : "ULL"} * 1000\`, to work it out as a bigger kind.`,
  })],
  [/^(?:overflow in implicit constant conversion|large integer implicitly truncated to unsigned type|narrowing conversion of '.+?' from)/, (_, {message, code, kind}) => {
    const type = /\b(byte|uint8_t|char|int|unsigned int|uint16_t|int8_t|int16_t)\b/.exec(code.line(message.file, message.line))?.[1];
    const whole = kind === "avr" ? ["-32768 to 32767", "0 to 65535"] : ["-2147483648 to 2147483647", "0 to 4294967295"];
    const room: Record<string, string> = {byte: "0 to 255", uint8_t: "0 to 255", char: "-128 to 127", int8_t: "-128 to 127", int: whole[0], int16_t: "-32768 to 32767", "unsigned int": whole[1], uint16_t: "0 to 65535"};
    return {text: type ? `This number doesn't fit: \`${type}\` holds ${room[type]}.` : "This number is too big for where it's put.", hint: `Use \`${kind === "avr" ? "long" : "int"}\`, or \`unsigned long\`, for bigger ones.`};
  }],
  [/^(?:no return statement in function returning non-void|control reaches end of non-void function)/, (_, {message, code}) => {
    const text = code.text(message.file);
    const before = text.split("\n").slice(0, message.line).join("\n").length;
    const own = [...scanned(text).functions].reverse().find(({at}) => at <= before);
    return {text: own ? `\`${own.name}()\` is to give back a value and doesn't.` : "This function is to give back a value and doesn't.", hint: own ? `End it with \`return\` and a value, or make it \`void ${own.name}()\`.` : "End it with `return` and a value."};
  }],
  [/^format '(%.+?)' expects argument of type '(.+?)', but argument (?:\d+) has type '(.+?)'/, ([, code, wanted, given], {kind}) => {
    // Both of 32 bits there, so it prints the same.
    const whole = /^(?:long )?(?:unsigned )?int$/;
    const bare = given.replace(/^.*\{aka (.+)\}$/, "$1");
    return kind !== "avr" && whole.test(wanted) && whole.test(bare) ? "drop" : {text: `\`${code}\` in this text is for ${kindOf(wanted.replace(/\*$/, ""))}, and it's given ${kindOf(bare)}.`, hint: "`%d` is for an `int`, `%u` for an `unsigned int`, `%ld` and `%lu` for the `long` ones, `%f` for a `float` and `%s` for a text."};
  }],
  [/^return-statement with a value, in function returning 'void'/, () => ({text: "This function gives nothing back (`void`), so it can't return a value."})],
  [/^return-statement with no value/, () => ({text: "This function is to give back a value: `return` needs one after it."})],
  [/^array subscript is (?:above|below|outside) array bounds/, () => ({text: "This reaches past the end of the array.", hint: "An array of 3 has the items 0, 1 and 2."})],
  [/^(?:redefinition of|redeclaration of|conflicting declaration) '(.+?)'/, ([, what], {message}) => {
    const name = signature(what)?.replace(/\(.*/, "()") ?? what.replace(/^.*?([A-Za-z_]\w*)(?:\s*\[.*\])?$/, "$1");
    const other = message.notes.find(({text}) => /(?:previously|first) (?:defined|declared)|previous declaration/.test(text));
    return {text: `There are two called \`${name}\`${other ? `: the other is on line ${other.line}${other.file === message.file ? "" : ` of ${other.file}`}` : ""}.`, hint: name === "setup()" || name === "loop()" ? "A sketch has one of each. Put what both do into one." : "Give one of them another name, or take it out."};
  }],
  [/^(?:assignment|increment|decrement) of read-only (?:variable|location|reference) '(.+?)'/, ([, name]) => ({text: `\`${name}\` is a constant, so its value can't change.`, hint: "Take out its `const` if it has to."})],
  [/^'else' without a previous 'if'/, () => ({text: "This `else` belongs to no `if`.", hint: "Look above it for a `;` right after the `if (…)`, or for a `{` or `}` that's missing."})],
  [/^jump to case label/, (_, {message}) => {
    const name = message.notes.map(({text}) => /crosses initialization of '(.+)'/.exec(text)?.[1]).find(Boolean);
    return {kind: "error", text: `A variable is made inside one of the cases${name ? ` (\`${name}\`)` : ""}, and the next case can't jump over it.`, hint: "Put `{` and `}` round what that case does."};
  }],
  [/^lvalue required as left operand of assignment/, () => ({text: "Only a variable can be given a value with `=`.", hint: "To compare two values, write `==`."})],
  [/^'(\w+)' cannot be used as a function/, ([, name]) => ({text: `\`${name}\` is a variable, not a function, so it takes no \`(\` and \`)\`.`})],
  [/^invalid operands of types '(.+?)' and '(.+?)' to binary 'operator(.+?)'/, ([, a, b, sign]) => ({
    text: `\`${sign}\` can't be done with ${/char/.test(a) ? "text" : kindOf(a)} and ${/char/.test(b) ? "text" : kindOf(b)}.`, ...(sign === "+" && /char/.test(a + b) ? {hint: "Make the first of them a String: `String(\"a\") + value`."} : {}),
  })],
  [/^expected primary-expression before (.+)/, ([, what], context) => macroWithSemicolon(context) ?? {text: `Something is missing before \`${what.replace(/ token$/, "").replace(/^'|'$/g, "")}\`.`}],
  [/^unterminated comment/, () => ({text: "This comment never ends: there's a `*/` missing."})],
  [/^unterminated #/, () => ({text: "This `#if` has no `#endif`."})],
  [/^invalid suffix "(.+)" on integer constant/, ([, letters]) => ({text: `A number can't have \`${letters}\` right after it.`, hint: "A name can't start with a digit, either."})],
  [/^invalid digit "(.)" in octal constant/, () => ({text: "A number that starts with 0 is counted in eights, so it has no 8 or 9.", hint: "Take the 0 off its front."})],
  [/^'(.+)' was not declared in this scope|^'(.+)' has not been declared/, ([, a, b], context) => undeclared(a ?? b, context)],
];

// #define LED 13; puts the semicolon wherever LED is used.
function macroWithSemicolon({message, code}: Context): Meaning | undefined {
  const name = message.notes.map(({text}) => /in expansion of macro '(\w+)'/.exec(text)?.[1]).find(Boolean) ?? wordAt(code.line(message.file, message.line), message.column);
  if (!name) return undefined;
  for (const file of code.names()) {
    const lines = code.text(file).split("\n");
    const at = lines.findIndex(line => new RegExp(`^\\s*#\\s*define\\s+${name}\\b[^/]*;\\s*(?://.*)?$`).test(line));
    if (at < 0) continue;
    const column = lines[at].lastIndexOf(";", lines[at].includes("//") ? lines[at].indexOf("//") : undefined) + 1;
    return {
      file, line: at + 1, column, to: column + 1, text: `The \`;\` here goes wherever \`${name}\` is used, and doesn't belong there.`, hint: "A `#define` has no `;` at its end.",
      fix: {label: "Take out the ;", edits: [{file, line: at + 1, column, remove: 1, insert: ""}]},
    };
  }
  return undefined;
}

/** What the compiler said about a sketch, as its problems: errors and warnings in the order of the sketch. */
export function readProblems(said: readonly string[], sketch: Sketch, kind: BoardKind): Problem[] {
  const code = new Code(sketch);
  const problems: Problem[] = [];
  for (const message of readMessages(said, code)) {
    if (problems.length >= MOST) break;
    const words = message.text.replace(/ \[-[\w+=-]+\]$/, "");
    const context: Context = {message, code, kind, earlier: problems};
    let meaning: Meaning | "drop" | undefined;
    for (const [pattern, means] of RULES) {
      const match = pattern.exec(words);
      meaning = match ? means(match, context) : undefined;
      if (meaning) break;
    }
    if (meaning === "drop") continue;
    const {file, line, column, to} = message;
    const problem: Problem = {kind: message.kind, file, line, column, ...(to && to > column ? {to} : {}), text: `${words[0].toUpperCase()}${words.slice(1)}`, said: words, ...meaning};
    if (meaning?.column !== undefined && meaning.to === undefined) delete problem.to;
    // The same thing said twice, or about a line that has been said something about already.
    const again = problems.some(other => other.file === problem.file && other.line === problem.line && (other.text === problem.text || other.kind === "error" && problem.kind === "error" && !meaning));
    if (!again) problems.push(problem);
  }
  // Text that was never ended takes in what follows it: nothing said of that means much.
  const broken = problems.find(({said: text}) => /^(?:missing terminating|stray)/.test(text));
  const kept = broken ? problems.filter(problem => problem === broken || problem.line < broken.line || problem.line > broken.line + 1) : problems;
  return kept.sort((a, b) => a.file === b.file ? a.line - b.line || a.column - b.column : 0);
}

const kilobytes = (bytes: number) => bytes < 10_000 ? `${bytes} bytes` : `${(bytes / 1024).toFixed(1)} KB`;

// How much too big it is, when the linker found out before we did.
function overflowed(said: readonly string[]): Problem | undefined {
  const over = said.map(line => /region `(\w+)' overflowed by (\d+) bytes/.exec(line)).find(Boolean);
  return over ? {
    kind: "error", file: MAIN_FILE, line: 1, column: 1, text: `The program is too big: ${kilobytes(Number(over[2]))} more than the chip has room for${over[1] === "data" ? " its variables" : ""}.`,
    hint: "Leave out a library, or use a board with more memory.", said: over[0],
  } : undefined;
}

/** What the linker said: functions that are asked for and never written, and two that want the same thing. */
export function readLinkProblems(said: readonly string[], sketch: Sketch): Problem[] {
  const over = overflowed(said);
  if (over) return [over];
  const code = new Code(sketch);
  const problems = new Map<string, Problem>();
  for (const line of said) {
    const gone = /undefined reference to `(.+)'/.exec(line)?.[1];
    if (gone) {
      const name = gone.replace(/\(.*/, "").replace(/^.*::/, "");
      if (name === "setup" || name === "loop") {
        const lines = sketch.code.split("\n");
        problems.set(name, {
          kind: "error", file: MAIN_FILE, line: 1, column: 1, text: `The sketch has no \`${name}()\`.`, said: line,
          hint: name === "setup" ? "Every sketch needs one, for what's done once at the start, even if it's empty." : "Every sketch needs one, for what's done over and over, even if it's empty.",
          fix: {label: `Add ${name}()`, edits: [{file: MAIN_FILE, line: lines.length, column: lines[lines.length - 1].length + 1, remove: 0, insert: `\n\nvoid ${name}() {\n}\n`}]},
        });
        continue;
      }
      let [file, at] = [MAIN_FILE, 1];
      for (const candidate of code.names()) {
        const found = code.text(candidate).split("\n").findIndex(text => new RegExp(`\\b${name}\\b`).test(text));
        if (found >= 0) [file, at] = [candidate, found + 1];
      }
      problems.set(name, {kind: "error", file, line: at, column: 1, text: `\`${name}${gone.includes("(") ? "()" : ""}\` is announced here, but it isn't written anywhere.`, said: line});
      continue;
    }
    const twice = /multiple definition of `(.+)'/.exec(line)?.[1];
    if (twice) {
      const vector = /^__vector_(\d+)$/.exec(twice)?.[1];
      problems.set(twice, {
        kind: "error", file: MAIN_FILE, line: 1, column: 1, said: line,
        text: vector ? "Two of the libraries here want the same timer or interrupt of the chip, so they can't be used together." : `There are two called \`${twice}\` in the sketch's files.`,
        hint: vector ? "`tone()`, Servo, IRremote, TimerOne and MsTimer2 each take a timer for themselves." : undefined,
      });
    }
  }
  return problems.size ? [...problems.values()] : [{kind: "error", file: MAIN_FILE, line: 1, column: 1, text: "The sketch couldn't be put together.", said: said.join("\n")}];
}

/** What's to be said about a program's size: that it doesn't fit, or leaves little to work with. */
export function tooBig({flash, flashRoom, ram, ramRoom}: {flash: number; flashRoom: number; ram: number; ramRoom: number}): Problem | undefined {
  const at = {file: MAIN_FILE, line: 1, column: 1} as const;
  if (flash > flashRoom) return {...at, kind: "error", text: `The program is too big: it takes ${kilobytes(flash)}, and the chip has room for ${kilobytes(flashRoom)}.`, hint: "Leave out a library, or use a board with more memory.", said: "text section exceeds available space in board"};
  if (ram > ramRoom) return {...at, kind: "error", text: `The program's variables take ${kilobytes(ram)}, and the chip has ${kilobytes(ramRoom)} of memory for them.`, hint: "Use smaller arrays, and `F(\"text\")` for the texts you print.", said: "data section exceeds available space in board"};
  if (ram > 0.8 * ramRoom) return {...at, kind: "warning", text: `The program's variables take ${kilobytes(ram)} of the chip's ${kilobytes(ramRoom)} of memory, which leaves little for it to work with.`, hint: "If it does strange things, use smaller arrays, and `F(\"text\")` for the texts you print.", said: "Low memory available, stability problems may occur."};
  return undefined;
}
