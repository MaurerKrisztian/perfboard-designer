import {closeBrackets, closeBracketsKeymap} from "@codemirror/autocomplete";
import {defaultKeymap, history, historyKeymap, indentWithTab, isolateHistory, undo} from "@codemirror/commands";
import {cpp} from "@codemirror/lang-cpp";
import {bracketMatching, indentOnInput, indentRange, indentUnit} from "@codemirror/language";
import {lintKeymap} from "@codemirror/lint";
import {highlightSelectionMatches, openSearchPanel, search, searchKeymap} from "@codemirror/search";
import {Annotation, EditorSelection, EditorState, Prec, type TransactionSpec} from "@codemirror/state";
import {
  drawSelection, dropCursor, EditorView, highlightActiveLine, highlightActiveLineGutter, highlightSpecialChars, keymap, lineNumbers, placeholder, rectangularSelection,
} from "@codemirror/view";
import type {Fix} from "../../../arduino";
import {completions, explanations} from "./complete";
import {onScreen} from "./host";
import {fixChanges, problemMarks} from "./problems";
import {theme} from "./theme";
import {wrapping} from "./wrapping";

// The code editor itself: CodeMirror with what an Arduino sketch wants. What's said here is how it works;
// SketchEditor.tsx puts it on the page, and the rest of the panel works it through the functions below.

/** A change that wasn't typed here, but brought in from the project. */
const brought = Annotation.define<true>();

const keys = Prec.highest(keymap.of([
  {key: "Mod-Enter", run: () => {
    onScreen.host?.run();
    return true;
  }},
  // It's saved all the while; the browser's own would save the page.
  {key: "Mod-s", run: () => true},
  {key: "Shift-Alt-f", run: tidy},
]));

// The search bar's words, as the rest of the editor writes its own.
const words = EditorState.phrases.of({next: "Next", previous: "Previous", "match case": "Match case", replace: "Replace", "replace all": "Replace all"});

const extensions = [
  keys, lineNumbers(), highlightActiveLineGutter(), problemMarks, highlightSpecialChars(), history(), drawSelection(), dropCursor(), EditorState.allowMultipleSelections.of(true),
  indentOnInput(), indentUnit.of("  "), EditorState.tabSize.of(2), bracketMatching(), closeBrackets(), rectangularSelection(), highlightActiveLine(), highlightSelectionMatches({minSelectionLength: 2}),
  search({top: true}), words, completions, explanations, cpp(), theme, wrapping, placeholder("Write a sketch here, or pick one from Examples."),
  EditorView.contentAttributes.of({"aria-label": "Sketch", autocapitalize: "off", autocorrect: "off", spellcheck: "false"}),
  // A file dropped on it goes where one dropped anywhere on the page does (sketch-files.ts).
  EditorView.domEventHandlers({drop: ({dataTransfer}) => !!dataTransfer?.files.length}),
  keymap.of([
    ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...lintKeymap, indentWithTab,
    // Out of the code with the keyboard: Tab then goes on to what's next, and the board has its keys back.
    {key: "Escape", run: view => {
      view.contentDOM.blur();
      return true;
    }},
  ]),
  EditorView.updateListener.of(({docChanged, transactions, state}) => {
    if (docChanged && !transactions.some(transaction => transaction.annotation(brought))) onScreen.host?.typed(state.doc.toString());
  }),
];

export const freshState = (text: string) => EditorState.create({doc: text, extensions});

/** Another text in place of the one there, changing only what's different, so the cursor stays where it
 *  was. `typed`: as if it had been typed. */
export function changeText(view: EditorView, text: string, typed = false) {
  const before = view.state.doc.toString();
  if (before === text) return;
  let from = 0;
  const most = Math.min(before.length, text.length);
  while (from < most && before[from] === text[from]) from++;
  let end = 0;
  while (end < most - from && before[before.length - 1 - end] === text[text.length - 1 - end]) end++;
  const change: TransactionSpec = {changes: {from, to: before.length - end, insert: text.slice(from, text.length - end)}};
  view.dispatch({...change, annotations: typed ? isolateHistory.of("full") : brought.of(true)});
}

// --- What the panel does with the code on screen ---

const shown: {view?: EditorView} = {};

export function showView(view: EditorView | undefined) {
  shown.view = view;
}

export function focusCode() {
  shown.view?.focus();
}

/** Puts the cursor somewhere and brings it into sight. Lines and columns from 1. */
export function goTo(line: number, column = 1) {
  const {view} = shown;
  if (!view) return;
  const {doc} = view.state;
  const at = doc.line(Math.min(Math.max(1, line), doc.lines));
  const pos = Math.min(at.from + column - 1, at.to);
  view.dispatch({selection: EditorSelection.cursor(pos), effects: EditorView.scrollIntoView(pos, {y: "center"})});
  view.focus();
}

/** Another sketch in place of this one, which Undo brings back. */
export function replaceSketch(text: string) {
  const {view} = shown;
  if (!view) return;
  changeText(view, text, true);
  view.dispatch({selection: EditorSelection.cursor(0), effects: EditorView.scrollIntoView(0)});
}

/** Mends a problem in the file on screen. */
export function applyFix(file: string, fix: Fix) {
  const {view} = shown;
  if (view) view.dispatch(fixChanges(view.state.doc, file, fix));
}

/** Includes a header, below the others, unless it's there already. */
export function addInclude(header: string) {
  const {view} = shown;
  if (!view) return;
  const {doc} = view.state;
  const text = doc.toString();
  if (new RegExp(`^\\s*#\\s*include\\s*[<"]${header.replace(/[.+]/g, "\\$&")}[>"]`, "m").test(text)) return;
  const last = [...text.matchAll(/^\s*#\s*include\b.*$/gm)].pop();
  const at = last ? doc.lineAt(last.index + last[0].length).to : 0;
  const line = `#include <${header}>`;
  view.dispatch({changes: {from: at, insert: last ? `\n${line}` : `${line}\n${/^\s*$/.test(doc.line(1).text) ? "" : "\n"}`}, userEvent: "input"});
}

/** Lines its lines up again, as their brackets are. */
export function tidy(): boolean {
  const {view} = shown;
  if (!view) return false;
  const {state} = view;
  const changes = indentRange(state, 0, state.doc.length);
  const trailing = [...state.doc.toString().matchAll(/[ \t]+$/gm)].map(({index, 0: spaces}) => ({from: index, to: index + spaces.length}));
  if (!changes.empty) view.dispatch({changes, userEvent: "input.tidy"});
  else if (trailing.length) view.dispatch({changes: trailing, userEvent: "input.tidy"});
  return true;
}

export function findInCode() {
  const {view} = shown;
  if (view) openSearchPanel(view);
}

export function undoInCode() {
  const {view} = shown;
  if (!view) return;
  undo(view);
  view.focus();
}
