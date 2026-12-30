import {MAIN_FILE, type ProgramFile} from "../project-file/sketch-file";

// A sketch as the compiler wants it. An Arduino sketch is C++ with two things left out, which this puts
// in: the include of Arduino.h, and a line announcing each function used before it's written. Its lines
// and columns stay what they were, so a mistake is where the compiler says it is. The scan it's done
// with also finds where a bracket was forgotten, which the compiler only notices much later.

/** One of a sketch's files besides its main one, a tab of the Arduino IDE: "pitches.h". */
export type SketchFile = ProgramFile;

export interface Sketch {
  // The main .ino file.
  code: string;
  files?: readonly SketchFile[];
}

/** What the main file is called. */
export {MAIN_FILE};
/** What the name of a file ends with for an announced function: the same place, said a second time. */
export const ANNOUNCED = "?";

export interface Position {
  file: string;
  // Both from 1.
  line: number;
  column: number;
}

/** The files a sketch is made of, its .ino ones first as they're put together: main, then by their names. */
export function sketchFiles({code, files = []}: Sketch): {tabs: SketchFile[]; others: SketchFile[]} {
  const tabs = files.filter(({name}) => name.endsWith(".ino")).sort((a, b) => a.name < b.name ? -1 : 1);
  return {tabs: [{name: MAIN_FILE, code}, ...tabs], others: files.filter(({name}) => !name.endsWith(".ino"))};
}

// --- Its words ---

interface Word {
  text: string;
  at: number;
}

// A comment, a directive (#include…, with the lines it goes on over), text or a character in quotes, a
// name, a number, or a sign.
const WORD = /(\/\/(?:[^\n\\]|\\[\s\S])*|\/\*[\s\S]*?(?:\*\/|$))|(#(?:\/\*[\s\S]*?\*\/|[^\n\\]|\\[\s\S])*)|(R"([^\s()\\]{0,16})\([\s\S]*?\)\4"|"(?:[^"\\\n]|\\[\s\S])*"?|'(?:[^'\\\n]|\\[\s\S])*'?|[A-Za-z_]\w*|\d[\w.]*|::|->|\S)/g;

const isName = (text: string) => /^[A-Za-z_]/.test(text) && !/^(?:R"|(?:const|constexpr|static|inline|volatile|extern|register|virtual|explicit|unsigned|signed|return|else|case|sizeof|new|delete|throw|operator)$)/.test(text);
const TYPES = new Set(["struct", "class", "union", "enum"]);

// --- What it declares ---

/** A function a sketch writes. */
interface Written {
  name: string;
  // Its first line up to its brace, as an announcement has it, and where that starts.
  head: string;
  at: number;
  // The names in it that mean something: its types, the sizes of its arrays.
  uses: string[];
  // The #if lines it's inside of, each with the lines of its other branches before it.
  conditions: string[][];
}

// What's being read, which goes back to how it was at an #else.
interface State {
  words: Word[];
  // How deep in round or square brackets, and where each brace opened that hasn't closed.
  round: number;
  braces: number[];
  // What the outermost brace holds: a function, a type or a namespace.
  inside?: "function" | "type" | "space" | "value";
}

export interface Scan {
  functions: Written[];
  // Where each thing the sketch declares outside its functions is known from.
  declared: Map<string, number>;
  // Where each name is first said.
  said: Map<string, number>;
  // Each stretch from an #if to its #endif that's in no other.
  regions: {from: number; to: number}[];
  // The braces that never close, and those that close nothing.
  open: number[];
  extra: number[];
  // Where a function starts inside another, as one does when the one before it isn't closed: "void
  // loop() {" at the start of a line.
  nested?: number;
}

// `struct __attribute__((packed)) Point` is `struct Point`, and what's between < and > belongs to the name before it.
function plain(words: readonly Word[]): Word[] {
  const kept: Word[] = [];
  let skip = 0;
  let angle = 0;
  for (let i = 0; i < words.length; i++) {
    const {text} = words[i];
    if (skip) {
      if (text === "(") skip++;
      else if (text === ")" && --skip === 1) skip = 0;
      continue;
    }
    if (/^(?:__attribute__|__attribute|alignas)$/.test(text)) {
      skip = 1;
      continue;
    }
    if (text === "<" && (angle || i && (words[i - 1].text === "template" || isName(words[i - 1].text)))) angle++;
    else if (text === ">" && angle) angle--;
    else if (!angle) kept.push(words[i]);
  }
  return kept;
}

// The function whose brace just opened after those words, if that's what they are.
function functionOf(words: readonly Word[]): {name: string; from: number; to: number} | undefined {
  const list = plain(words);
  const open = list.findIndex(({text}) => text === "(");
  const name = list[open - 1]?.text;
  // Something that looks like one with nothing before its name is a macro: ISR(TIMER1_COMPA_vect).
  if (open < 2 || !name || !isName(name) || list[open - 2].text === "::" || list.slice(0, open).some(({text}) => text === "=")) return undefined;
  if (list.slice(0, open - 1).every(({text}) => text === "static" || text === "inline" || text === "extern")) return undefined;
  let depth = 0;
  let close = open;
  for (; close < list.length; close++) {
    if (list[close].text === "(") depth++;
    else if (list[close].text === ")" && !--depth) break;
  }
  const after = list.slice(close + 1);
  if (close === list.length || after.some(({text}) => text === "=" || text === ":" || text === "(" && !after.some(word => word.text === "noexcept"))) return undefined;
  return {name, from: open, to: close};
}

/** Reads a sketch from one end to the other, or whatever of it can be read. */
export function scan(code: string): Scan {
  const found: Scan = {functions: [], declared: new Map(), said: new Map(), regions: [], open: [], extra: []};
  let state: State = {words: [], round: 0, braces: []};
  const conditions: {before: State; lines: string[]}[] = [];
  const copy = (from: State): State => ({...from, words: [...from.words], braces: [...from.braces]});
  const declare = (name: string, at: number) => { if (!found.declared.has(name)) found.declared.set(name, at); };

  // What a declaration that ends there gave names to: the type it is, and each name followed by a sign.
  const declared = (end: number) => {
    const list = plain(state.words);
    const type = list.findIndex(({text}) => TYPES.has(text));
    if (type >= 0) {
      const name = list.slice(type + 1).find(({text}) => !TYPES.has(text));
      if (name && isName(name.text)) declare(name.text, end);
    }
    if (list[0]?.text === "using" && list[1]) declare(list[1].text, end);
    let depth = 0;
    list.forEach(({text}, i) => {
      if (text === "(" || text === "[") depth++;
      else if (text === ")" || text === "]") depth--;
      // The name of a function's type is in brackets of its own: typedef void (*Action)(int).
      else if (isName(text) && i && (!depth || list[i - 1].text === "*" && list[i + 1]?.text === ")") && !/^[A-Za-z_]/.test(list[i + 1]?.text ?? "") && !/^(?:::|\*|&|<)$/.test(list[i + 1]?.text ?? "")) declare(text, end);
    });
  };

  const directive = ({text, at}: Word) => {
    const [, what, rest] = /^#\s*(\w*)\s*([\s\S]*)/.exec(text) as RegExpExecArray;
    for (const [name] of rest.matchAll(/[A-Za-z_]\w*/g)) if (what === "define" && !found.said.has(name)) found.said.set(name, at);
    if (what === "if" || what === "ifdef" || what === "ifndef") {
      if (!conditions.length) found.regions.push({from: at, to: code.length});
      conditions.push({before: copy(state), lines: [text]});
    } else if (what === "define") declare(/^\w*/.exec(rest)?.[0] ?? "", at + text.length);
    const inside = conditions[conditions.length - 1];
    if (!inside) return;
    if (what === "else" || what === "elif") {
      inside.lines.push(text);
      state = copy(inside.before);
    } else if (what === "endif") {
      conditions.pop();
      if (!conditions.length) found.regions[found.regions.length - 1].to = at + text.length;
    }
  };

  const word = ({text, at}: Word) => {
    if (isName(text) && !found.said.has(text)) found.said.set(text, at);
    if (text === "{" && state.braces.length) state.braces.push(at);
    else if (text === "}") {
      if (!state.braces.length) {
        found.extra.push(at);
        return;
      }
      state.braces.pop();
      if (state.braces.length) return;
      // A type or a value goes on until its semicolon.
      if (state.inside === "function" || state.inside === "space") state.words = [];
      state.inside = undefined;
    } else if (state.braces.length) {
      const start = code.lastIndexOf("\n", at) + 1;
      if (found.nested === undefined && at === start && state.inside === "function" && /^(?:(?:static|inline|unsigned|const)\s+)*[A-Za-z_][\w<>:]*[\s*&]+[A-Za-z_]\w*\s*\([^;{}()]*\)\s*\{/.test(code.slice(at, at + 300)) &&
        !/^(?:else|return|do|case|new|delete|if|for|while|switch)$/.test(text)) found.nested = at;
    } else if (text === "{" && !state.round) {
      const {words} = state;
      const made = functionOf(words);
      const first = plain(words)[0]?.text;
      const isSpace = first === "namespace" || first === "extern" && plain(words).length <= 2;
      state.braces.push(at);
      state.inside = isSpace ? "space" : made ? "function" : plain(words).some(item => TYPES.has(item.text)) ? "type" : /\)$|^ISR$/.test(words[words.length - 1]?.text ?? "") ? "function" : "value";
      if (isSpace || !made) return;
      const from = words[0].at;
      const parts = plain(words).slice(made.from, made.to);
      // One whose arguments have values of their own can't be announced: it would give them twice.
      if (!parts.some(part => part.text === "=")) {
        found.functions.push({
          name: made.name, at: from, uses: words.filter(item => isName(item.text) && item.text !== made.name).map(item => item.text), conditions: conditions.map(({lines}) => [...lines]),
          head: code.slice(from, at).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, " ").replace(/\s+/g, " ").trim(),
        });
      }
    } else if (text === ";" && !state.round) {
      declared(at + 1);
      state.words = [];
    } else {
      if (text === "(" || text === "[") state.round++;
      else if (text === ")" || text === "]") state.round = Math.max(0, state.round - 1);
      state.words.push({text, at});
    }
  };

  for (const match of code.matchAll(WORD)) {
    const [text, comment, line] = match;
    const at = match.index ?? 0;
    if (comment !== undefined) continue;
    if (line !== undefined && /^[ \t]*$/.test(code.slice(code.lastIndexOf("\n", at) + 1, at))) directive({text, at});
    else word({text: line !== undefined ? "#" : text, at});
  }
  found.open = state.braces;
  return found;
}

// --- Put together ---

/** Turns a place in a text into its line and column. */
export function positionIn(file: string, code: string, at: number): Position {
  const before = code.slice(0, at);
  const start = before.lastIndexOf("\n") + 1;
  return {file, line: before.split("\n").length, column: at - start + 1};
}

/** The sketch as one C++ file: its .ino files after one another, with what a sketch leaves out. */
export function sketchCpp(sketch: Sketch): string {
  const {tabs} = sketchFiles(sketch);
  const starts: number[] = [];
  let joined = "";
  for (const {code} of tabs) {
    starts.push(joined.length);
    joined += `${code}\n`;
  }
  const {functions, declared, said, regions} = scan(joined);
  const tabAt = (at: number) => starts.reduce((last, start, i) => start <= at ? i : last, 0);
  const place = (at: number) => {
    const i = tabAt(at);
    return positionIn(tabs[i].name, tabs[i].code, at - starts[i]);
  };
  // Announced before the first function there is, or after the last thing its first line speaks of. Only
  // those used before they're written: the rest needn't be.
  const announced = new Map<number, string[]>();
  const regionOf = (at: number) => regions.find(({from, to}) => from <= at && at <= to);
  for (const {name, head, at, uses, conditions} of functions) {
    if ((said.get(name) ?? at) >= at) continue;
    // Never where an #if may leave it out, unless the function itself is in there too.
    const own = regionOf(at);
    const [first, known] = [functions[0].at, Math.max(0, ...uses.map(use => declared.get(use) ?? 0).filter(end => end <= at))];
    const [firstRegion, knownRegion] = [regionOf(first), regionOf(known)];
    const from = Math.max(firstRegion && firstRegion !== own ? firstRegion.from : first, knownRegion && knownRegion !== own ? knownRegion.to : known);
    const {file, line} = place(at);
    const lines = announced.get(from) ?? [];
    lines.push(...conditions.flat(), `#line ${line} "${file}${ANNOUNCED}"`, `${head};`, ...conditions.map(() => "#endif"));
    announced.set(from, lines);
  }
  const out = ["#include <Arduino.h>"];
  tabs.forEach(({name, code}, i) => {
    let text = `#line 1 "${name}"\n`;
    let done = 0;
    for (const [from, lines] of [...announced].sort(([a], [b]) => a - b)) {
      if (tabAt(from) !== i) continue;
      const {line, column} = place(from);
      const at = from - starts[i];
      text += `${code.slice(done, at)}\n${lines.join("\n")}\n#line ${line} "${name}"\n${" ".repeat(column - 1)}`;
      done = at;
    }
    out.push(text + code.slice(done));
  });
  return `${out.join("\n")}\n`;
}

/** The headers a file asks for, by their names, as far as one can tell without the compiler. */
export function includesOf(code: string): string[] {
  const names = new Set<string>();
  for (const [, comment, line] of code.matchAll(WORD)) {
    const name = comment === undefined && line ? /^#\s*include\s*[<"]([^<>"\n]+)[>"]/.exec(line)?.[1] : undefined;
    if (name) names.add(name.trim());
  }
  return [...names];
}
