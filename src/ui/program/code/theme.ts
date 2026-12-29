import {HighlightStyle, syntaxHighlighting, syntaxTree} from "@codemirror/language";
import {RangeSetBuilder} from "@codemirror/state";
import {Decoration, type DecorationSet, EditorView, ViewPlugin, type ViewUpdate} from "@codemirror/view";
import {tags} from "@lezer/highlight";
import {ARDUINO_CONSTANTS, ESP32_CONSTANTS} from "../../../arduino";

// How code looks: the editor's own materials, with the few colours telling its words apart named in
// program.css (--code-…). What's around the text (problems, lists, the search bar) is styled there too.

const words = HighlightStyle.define([
  {tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword, tags.definitionKeyword, tags.modifier, tags.self], color: "var(--code-keyword)"},
  {tag: [tags.typeName, tags.standard(tags.typeName), tags.className, tags.namespace], color: "var(--code-type)"},
  {tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.definition(tags.function(tags.variableName))], color: "var(--code-function)"},
  {tag: [tags.string, tags.character, tags.special(tags.string)], color: "var(--code-text)"},
  {tag: [tags.number, tags.integer, tags.float, tags.bool, tags.null, tags.literal], color: "var(--code-number)"},
  {tag: [tags.comment, tags.lineComment, tags.blockComment], color: "var(--code-comment)", fontStyle: "italic"},
  {tag: [tags.processingInstruction, tags.meta], color: "var(--code-directive)"},
  {tag: [tags.operator, tags.punctuation, tags.separator, tags.bracket], color: "var(--code-sign)"},
]);

// Arduino's own words, HIGH and OUTPUT and the like, which are only names to C++.
const ARDUINO = new RegExp(`\\b(?:${[...ARDUINO_CONSTANTS, ...ESP32_CONSTANTS].join("|")}|A\\d\\d?|Serial\\d?)\\b`, "g");
const arduinoWord = Decoration.mark({class: "cm-arduino-word"});

function arduinoWords(view: EditorView): DecorationSet {
  const found = new RangeSetBuilder<Decoration>();
  const tree = syntaxTree(view.state);
  for (const {from, to} of view.visibleRanges) {
    for (const match of view.state.sliceDoc(from, to).matchAll(ARDUINO)) {
      const at = from + match.index;
      if (/Identifier/.test(tree.resolveInner(at, 1).name)) found.add(at, at + match[0].length, arduinoWord);
    }
  }
  return found.finish();
}

const highlightArduino = ViewPlugin.fromClass(class {
  decorations: DecorationSet;
  constructor(view: EditorView) {
    this.decorations = arduinoWords(view);
  }
  update({docChanged, viewportChanged, state, startState, view}: ViewUpdate) {
    if (docChanged || viewportChanged || syntaxTree(state) !== syntaxTree(startState)) this.decorations = arduinoWords(view);
  }
}, {decorations: plugin => plugin.decorations});

// All else is in program.css; this only says it's a dark one.
export const theme = [syntaxHighlighting(words), highlightArduino, EditorView.darkTheme.of(true)];
