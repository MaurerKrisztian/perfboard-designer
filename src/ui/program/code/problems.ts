import {type Diagnostic, lintGutter, setDiagnostics} from "@codemirror/lint";
import {type EditorState, StateEffect, StateField, type Text, type TransactionSpec} from "@codemirror/state";
import {Decoration, type DecorationSet, EditorView, WidgetType} from "@codemirror/view";
import type {Fix, Problem} from "../../../arduino";

// What the compiler has to say, where it is in the code: underlined, marked beside its line's number and
// said at the line's end. Pointing at it says the rest, with a button that mends it when there's one way to.

/** A text with `code` in backticks, as elements. */
export function withCode(text: string): Node[] {
  return text.split(/`([^`]+)`/).map((part, i) => {
    if (i % 2 === 0) return document.createTextNode(part);
    const code = document.createElement("code");
    code.textContent = part;
    return code;
  });
}

const offset = (doc: Text, line: number, column: number) => {
  const at = doc.line(Math.min(Math.max(1, line), doc.lines));
  return Math.min(at.from + Math.max(0, column - 1), at.to);
};

/** Makes the changes that mend a problem, those in this file. */
export function fixChanges(doc: Text, file: string, {edits}: Fix): TransactionSpec {
  const changes = edits.filter(edit => edit.file === file).map(({line, column, remove, insert}) => {
    const from = offset(doc, line, column);
    return {from, to: Math.min(from + remove, doc.length), insert};
  });
  return {changes, userEvent: "input.fix", scrollIntoView: true};
}

function explained(problem: Problem): Node {
  const words = document.createElement("div");
  const said = document.createElement("div");
  said.append(...withCode(problem.text));
  words.append(said);
  if (problem.hint) {
    const hint = document.createElement("div");
    hint.className = "cm-problem-hint";
    hint.append(...withCode(problem.hint));
    words.append(hint);
  }
  return words;
}

// The problem said at the end of its line, in grey words that aren't part of the text.
class Said extends WidgetType {
  constructor(private readonly text: string, private readonly kind: Problem["kind"], private readonly more: number) {
    super();
  }

  eq(other: Said) {
    return other.text === this.text && other.kind === this.kind && other.more === this.more;
  }

  toDOM() {
    const words = document.createElement("span");
    words.className = `cm-said is-${this.kind}`;
    words.append(...withCode(this.text), ...(this.more ? [document.createTextNode(` (and ${this.more} more)`)] : []));
    return words;
  }

  ignoreEvent() {
    return false;
  }
}

const tellProblems = StateEffect.define<readonly Problem[]>();

const saidAtLines = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(said, transaction) {
    let next = said.map(transaction.changes);
    for (const effect of transaction.effects) if (effect.is(tellProblems)) next = sayings(transaction.state.doc, effect.value);
    return next;
  },
  provide: field => EditorView.decorations.from(field),
});

// One to a line: its first error, or else its first warning.
function sayings(doc: Text, problems: readonly Problem[]): DecorationSet {
  const lines = new Map<number, Problem[]>();
  for (const problem of problems) {
    const line = Math.min(problem.line, doc.lines);
    lines.set(line, [...lines.get(line) ?? [], problem]);
  }
  return Decoration.set([...lines].sort(([a], [b]) => a - b).map(([line, all]) => {
    const first = all.find(({kind}) => kind === "error") ?? all[0];
    return Decoration.widget({widget: new Said(first.text, first.kind, all.length - 1), side: 1}).range(doc.line(line).to);
  }));
}

function diagnosticOf(doc: Text, file: string, problem: Problem): Diagnostic {
  const line = doc.line(Math.min(Math.max(1, problem.line), doc.lines));
  let from = offset(doc, problem.line, problem.column);
  let to = problem.to === undefined ? from : offset(doc, problem.line, problem.to);
  // Something to underline: the word it's at, or the last of the line when it's past its end.
  if (to <= from) to = from + (/^\w+/.exec(doc.sliceString(from, line.to))?.[0].length ?? 1);
  if (to > line.to) [from, to] = [Math.max(line.from, Math.min(from, line.to - 1)), line.to];
  const {fix} = problem;
  return {
    from, to, severity: problem.kind, message: problem.text, renderMessage: () => explained(problem),
    ...(fix?.edits.some(edit => edit.file === file) ? {actions: [{name: fix.label, apply: (view: EditorView) => view.dispatch(fixChanges(view.state.doc, file, fix))}]} : {}),
  };
}

/** Shows the problems a file has, in place of those it had. */
export function showProblems(state: EditorState, file: string, problems: readonly Problem[]): TransactionSpec {
  const own = problems.filter(problem => problem.file === file);
  const {effects} = setDiagnostics(state, own.map(problem => diagnosticOf(state.doc, file, problem)));
  return {effects: [tellProblems.of(own), ...(effects ? [effects].flat() : [])]};
}

export const problemMarks = [saidAtLines, lintGutter({hoverTime: 200})];
