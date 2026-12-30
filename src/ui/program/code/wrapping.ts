import {RangeSetBuilder} from "@codemirror/state";
import {Decoration, type DecorationSet, EditorView, ViewPlugin, type ViewUpdate} from "@codemirror/view";

// A line longer than the panel is wide goes on below, a little further in than it starts, so the
// sketch's shape stays plain and nothing is out of sight.

const hanging = (indent: number) => Decoration.line({attributes: {style: `--hang: ${indent + 2}ch`}});
const DEEPEST = 24;
const byIndent = Array.from({length: DEEPEST + 1}, (_, indent) => hanging(indent));

function hangs(view: EditorView): DecorationSet {
  const found = new RangeSetBuilder<Decoration>();
  for (const {from, to} of view.visibleRanges) {
    for (let at = from; at <= to;) {
      const line = view.state.doc.lineAt(at);
      const start = /^[ \t]*(?:\/\/ *)?/.exec(line.text)?.[0] ?? "";
      // A comment goes on under its own first word.
      const indent = start.includes("/") ? start.length - 2 : start.replace(/\t/g, "  ").length;
      found.add(line.from, line.from, byIndent[Math.max(0, Math.min(DEEPEST, indent))]);
      at = line.to + 1;
    }
  }
  return found.finish();
}

export const wrapping = [EditorView.lineWrapping, ViewPlugin.fromClass(class {
  decorations: DecorationSet;
  constructor(view: EditorView) {
    this.decorations = hangs(view);
  }
  update({docChanged, viewportChanged, view}: ViewUpdate) {
    if (docChanged || viewportChanged) this.decorations = hangs(view);
  }
}, {decorations: plugin => plugin.decorations})];
