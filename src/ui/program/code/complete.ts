import {
  acceptCompletion, autocompletion, type Completion, completionKeymap, type CompletionContext, type CompletionResult, type CompletionSection, pickedCompletion, snippetCompletion,
} from "@codemirror/autocomplete";
import {syntaxTree} from "@codemirror/language";
import {type EditorState, Prec, StateEffect, StateField} from "@codemirror/state";
import {EditorView, hoverTooltip, keymap} from "@codemirror/view";
import {ARDUINO_CONSTANTS, ARDUINO_FUNCTIONS, ARDUINO_TYPES, type BoardKind, ESP32_CONSTANTS, ESP32_FUNCTIONS, kindOf, librariesFor} from "../../../arduino";
import {analogName, canDim} from "../../../parts/microcontrollers";
import {onScreen, type PinNote} from "./host";
import {type Method, thingsIn} from "./methods";
import {arduinoWord, SNIPPETS, type Word} from "./reference";

// What's offered while typing: Arduino's functions with what they take, what a thing can be asked after
// its dot, the libraries after #include, and wherever a pin goes, the board's pins with what's wired to
// each. Resting the pointer on a word says the same.

const first = (name: string, rank: number): CompletionSection => ({name, rank});
const PINS = first("Pins", 0);
const YOURS = first("In this sketch", 1);
const ARDUINO = first("Arduino", 2);
const WORDS = first("Words", 3);

function told({takes, about}: Word, name: string): HTMLElement {
  const box = document.createElement("div");
  box.className = "cm-told";
  if (takes !== undefined) {
    const call = document.createElement("code");
    call.textContent = name + takes;
    box.append(call);
  }
  const words = document.createElement("p");
  words.textContent = about;
  box.append(words);
  return box;
}

const info = (word: Word | undefined, name: string) => word ? {info: () => told(word, name)} : {};

// Puts in a function's name with its brackets, the cursor between them when it takes something.
function call(name: string, word: Word | undefined, section?: CompletionSection): Completion {
  const {takes} = word ?? {};
  const inside = takes === undefined || takes === "()" ? "" : "${}";
  return snippetCompletion(`${name}(${inside})`, {label: name, type: "function", detail: takes ?? "()", ...(section ? {section} : {}), ...info(word, name)});
}

const types = [...ARDUINO_TYPES, "return", "break", "continue", "include", "define"].map((label): Completion => ({label, type: "keyword", section: WORDS, boost: -10}));
const snippets = SNIPPETS.map(({label, detail, text}) => snippetCompletion(text, {label, detail, type: "keyword", section: WORDS}));

interface Words {
  constants: Completion[];
  // All there is to offer where nothing in particular is wanted.
  general: Completion[];
  names: Set<string>;
}
function wordsOf(kind: BoardKind): Words {
  const esp32 = kind === "esp32";
  const functions = [...ARDUINO_FUNCTIONS, ...(esp32 ? ESP32_FUNCTIONS : [])].map(name => call(name, arduinoWord(name, kind), ARDUINO));
  const constants = [...ARDUINO_CONSTANTS, ...(esp32 ? ESP32_CONSTANTS : [])].map((name): Completion => ({label: name, type: "constant", section: ARDUINO, ...info(arduinoWord(name, kind), name)}));
  const general = [...functions, ...constants, {label: "Serial", type: "variable", section: ARDUINO, ...info(arduinoWord("Serial", kind), "Serial")}, ...snippets, ...types];
  return {constants, general, names: new Set(general.map(({label}) => label))};
}
const known = new Map<BoardKind, Words>();
// The kind of board the sketch in the editor is for, and its words.
const kindNow = (): BoardKind => onScreen.host && kindOf(onScreen.host.board.id) || "avr";
function wordsNow(): Words {
  const kind = kindNow(), words = known.get(kind) ?? wordsOf(kind);
  known.set(kind, words);
  return words;
}

const headers = (kind: BoardKind): Completion[] => librariesFor(kind).flatMap(({name, about, headers: all}) =>
  all.map((header): Completion => ({label: header, type: "class", detail: name, info: about, boost: header.toLowerCase().startsWith(name.toLowerCase().slice(0, 4)) ? 1 : 0})));

// --- Pins ---

type Needs = "any" | "dim" | "measure";
// The functions whose first word is a pin, and what the pin has to be able to do.
const TAKES_PIN: Record<string, Needs> = {
  pinMode: "any", digitalWrite: "any", digitalRead: "any", analogRead: "measure", analogWrite: "dim", tone: "any", noTone: "any", pulseIn: "any", pulseInLong: "any", shiftOut: "any", shiftIn: "any",
  digitalPinToInterrupt: "any", attach: "any", analogReadMilliVolts: "measure", ledcAttach: "dim", ledcWrite: "dim", ledcWriteTone: "dim", ledcDetach: "dim", dacWrite: "any", touchRead: "any",
};
// What the second word of some can be.
const TAKES_WORD: Record<string, string[]> = {
  pinMode: ["OUTPUT", "INPUT", "INPUT_PULLUP", "INPUT_PULLDOWN"], digitalWrite: ["HIGH", "LOW"], pulseIn: ["HIGH", "LOW"], analogReference: ["DEFAULT", "INTERNAL", "EXTERNAL"],
};

function pinCompletion({pin, name, on}: PinNote, needs: Needs): Completion | undefined {
  const board = onScreen.host?.board;
  if (!board) return undefined;
  const label = needs === "measure" ? analogName(board, pin) : pin;
  if (label === undefined || (needs === "dim" && !canDim(board, pin))) return undefined;
  const marked = name !== label && name !== `D${label}` ? `${name} ` : "";
  // Those with something on them are what's looked for.
  return {label, type: "pin", section: PINS, detail: `${marked}${on ?? "nothing on it"}`, boost: on ? 60 : 0, sortText: `${on ? 0 : 1}${label.padStart(5, "0")}`};
}

const pinCompletions = (needs: Needs) => (onScreen.host?.pins ?? []).flatMap(pin => pinCompletion(pin, needs) ?? []);

// --- The sketch's own words ---

function ownWords(code: string, typed: string): Completion[] {
  const plain = code.replace(/\/\/.*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, " ");
  const called = new Set([...plain.matchAll(/\b[A-Za-z_]\w*\s+([A-Za-z_]\w*)\s*\([^;{]*\)\s*\{/g)].map(([, name]) => name));
  const words = new Set(plain.match(/\b[A-Za-z_]\w{2,}\b/g));
  words.delete(typed);
  const {names} = wordsNow();
  return [...words].filter(word => !names.has(word) && word !== "setup" && word !== "loop")
    .map(word => called.has(word) ? {...call(word, undefined, YOURS), detail: "()"} : {label: word, type: "variable", section: YOURS, boost: 5});
}

// --- What's offered where ---

const inTextOrComment = (state: EditorState, at: number) => /Comment|String|CharLiteral/.test(syntaxTree(state).resolveInner(at, -1).name);

function offered(context: CompletionContext): CompletionResult | null {
  const {state, pos, explicit} = context;
  const line = state.doc.lineAt(pos);
  const before = line.text.slice(0, pos - line.from);

  const include = /^\s*#\s*include\s*[<"]([\w./-]*)$/.exec(before);
  if (include) return {from: pos - include[1].length, options: headers(kindNow()), validFor: /^[\w./-]*$/};
  if (inTextOrComment(state, pos)) return null;

  const dot = /([A-Za-z_]\w*)\s*\.\s*(\w*)$/.exec(before);
  if (dot) {
    const methods = thingsIn(`${state.doc.toString()}\n${onScreen.host?.others ?? ""}`, kindNow()).get(dot[1]);
    if (!methods) return null;
    return {from: pos - dot[2].length, options: methods.map((method: Method) => call(method.name, method)), validFor: /^\w*$/};
  }

  const typed = /[A-Za-z_]\w*$/.exec(before)?.[0] ?? "";
  const words = () => [...ownWords(`${state.doc.toString()}\n${onScreen.host?.others ?? ""}`, typed)];

  const argument = /\b(\w+)\s*\(\s*(\w*)$/.exec(before);
  if (argument && Object.prototype.hasOwnProperty.call(TAKES_PIN, argument[1])) {
    return {from: pos - argument[2].length, options: [...pinCompletions(TAKES_PIN[argument[1]]), ...words().filter(({type}) => type === "variable"), ...wordsNow().constants.filter(({label}) => label === "LED_BUILTIN")], validFor: /^\w*$/};
  }
  const second = /\b(\w+)\s*\([^(),]*,\s*(\w*)$/.exec(before);
  if (second && Object.prototype.hasOwnProperty.call(TAKES_WORD, second[1])) {
    const wanted = TAKES_WORD[second[1]].filter(word => wordsNow().names.has(word));
    return {
      from: pos - second[2].length, validFor: /^\w*$/,
      options: [...wanted.map((label, i): Completion => ({label, type: "constant", boost: 90 - i, ...info(arduinoWord(label, kindNow()), label)})), ...(second[2] ? words() : [])],
    };
  }
  // "const int ledPin = " and "#define BUTTON " name a pin.
  const named = /(?:\bconst\s+(?:static\s+)?\w+\s+(\w+)\s*=\s*|^\s*#define\s+(\w+)\s+)(\w*)$/.exec(before);
  if (named && /pin|led|button|btn|switch|sensor|trig|echo|servo|buzz|pot|knob|relay|motor|^(?:cs|ss|dc|rst|sda|scl|sck|data|clock|latch|clk|din|dout)/i.test(named[1] ?? named[2])) {
    const options = pinCompletions("any").flatMap(pin => {
      const analog = onScreen.host && analogName(onScreen.host.board, pin.label);
      // One with a knob on it is wanted by its analog name.
      return analog && analog !== pin.label ? [pin, {...pin, label: analog}] : [pin];
    });
    if (options.length) return {from: pos - named[3].length, options, validFor: /^\w*$/};
  }

  if (!typed && !explicit) return null;
  // A number, or a name being made up.
  if (/\d\w*$/.test(before) && !/[A-Za-z_]\w*$/.test(before)) return null;
  if (!explicit && /\b(?:int|long|float|double|char|bool|boolean|byte|word|String|void|uint\w+_t|int\w+_t|class|struct|enum)\s+\w*$/.test(before)) return null;
  if (/^\s*#\s*\w*$/.test(before)) return {from: pos - typed.length, options: types.filter(({label}) => label === "include" || label === "define"), validFor: /^\w*$/};
  return {from: pos - typed.length, options: [...words(), ...wordsNow().general], validFor: /^\w*$/};
}

// Whoever types on without looking types the brackets too that a function picked came with. They're there
// already, so they aren't put in again.
interface Brackets {
  // Where the cursor was put, and what may still be typed again there.
  at: number;
  again: string;
  // The closing ones ahead, each stepped over when it's typed.
  closing: readonly number[];
}
const typedAgain = StateEffect.define<number>();
const bracketsGiven = StateField.define<Brackets>({
  create: () => ({at: -1, again: "", closing: []}),
  update(given, transaction) {
    const {changes, docChanged, effects, newDoc, newSelection, selection} = transaction;
    const typed = effects.find(effect => effect.is(typedAgain))?.value as number | undefined;
    if (!docChanged && !selection && typed === undefined) return given;
    const at = newSelection.main.head;
    // Those on another line are left behind.
    const line = newDoc.lineAt(at);
    const closing = given.closing.filter(place => place !== typed).map(place => changes.mapPos(place, 1))
      .filter(place => place >= at && place < line.to && newDoc.sliceString(place, place + 1) === ")");
    if (transaction.annotation(pickedCompletion)) {
      const before = newDoc.sliceString(Math.max(0, at - 2), at);
      if (before === "()") return {at, again: "()", closing};
      if (before.endsWith("(") && newDoc.sliceString(at, at + 1) === ")") return {at, again: "(", closing: [at, ...closing]};
    }
    if (typed === given.at && at === given.at) return {at, again: given.again.slice(1), closing: given.closing};
    return {at: -1, again: "", closing};
  },
});
const bracketsOnce = EditorView.inputHandler.of((view, from, to, text) => {
  const {at, again, closing} = view.state.field(bracketsGiven);
  if (from !== to) return false;
  if (from === at && text === again[0]) view.dispatch({effects: typedAgain.of(from)});
  else if (text === ")" && closing.includes(from)) view.dispatch({effects: typedAgain.of(from), selection: {anchor: from + 1}});
  else return false;
  return true;
});

/** What's offered while typing. */
export const completions = [
  autocompletion({
    override: [offered], defaultKeymap: false, activateOnTypingDelay: 80, maxRenderedOptions: 60, tooltipClass: () => "cm-offers", icons: false,
    // The board's pins right after a function that takes one.
    activateOnCompletion: ({label}) => Object.prototype.hasOwnProperty.call(TAKES_PIN, label),
    addToOptions: [{
      position: 20,
      // A dot of its kind's color, in place of the letters it has them with.
      render({type}) {
        const mark = document.createElement("span");
        mark.className = `cm-offer-kind is-${type ?? "word"}`;
        return mark;
      },
    }],
  }),
  Prec.highest(keymap.of([...completionKeymap, {key: "Tab", run: acceptCompletion}])),
  bracketsGiven, Prec.highest(bracketsOnce),
];

/** What a word means, while the pointer rests on it. */
export const explanations = hoverTooltip((view, pos) => {
  const {state} = view;
  const range = state.wordAt(pos);
  if (!range || inTextOrComment(state, range.from + 1)) return null;
  const name = state.sliceDoc(range.from, range.to);
  const line = state.doc.lineAt(range.from);
  const before = line.text.slice(0, range.from - line.from);
  const owner = /([A-Za-z_]\w*)\s*\.\s*$/.exec(before)?.[1];
  const word = owner ? thingsIn(state.doc.toString(), kindNow()).get(owner)?.find(method => method.name === name) : arduinoWord(name, kindNow()) ?? pinWord(name, before);
  if (!word) return null;
  return {pos: range.from, end: range.to, above: true, create: () => ({dom: told(word, name)})};
}, {hoverTime: 350});

// A pin where one goes: what's on it.
function pinWord(name: string, before: string): Word | undefined {
  const {host} = onScreen;
  if (!host || !(/^A\d+$/.test(name) || (/^\d+$/.test(name) && /(?:\b(?:pinMode|digital\w+|analog\w+|tone|noTone|pulseIn\w*|attach)\s*\(\s*|\bconst\s+\w+\s+\w+\s*=\s*)$/.test(before)))) return undefined;
  const pin = host.pins.find(item => item.pin === name || analogName(host.board, item.pin) === name);
  return pin && {about: `Pin ${pin.name}: ${pin.on ?? "nothing on it"}.`};
}
