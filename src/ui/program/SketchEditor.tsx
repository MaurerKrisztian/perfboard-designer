import {EditorView} from "@codemirror/view";
import {useEffect, useLayoutEffect, useRef} from "react";
import type {EditorState} from "@codemirror/state";
import type {Problem} from "../../arduino";
import {changeText, freshState, goTo, showView} from "./code/editor";
import {type EditorHost, onScreen} from "./code/host";
import {showProblems} from "./code/problems";

// The code editor on the page (code/editor.ts), showing one text at a time. Each keeps its undo history,
// its cursor and where it was scrolled to while another shows, or while the panel is closed.

// A mistake in the line being typed is most likely only not finished yet: it's said after a pause.
const PAUSE = 1300;

const kept = new Map<string, {state: EditorState; top: number}>();

export interface Place {
  file: string;
  line: number;
  column: number;
}

interface SketchEditorProps {
  // Which text this is, of every one there is.
  name: string;
  file: string;
  text: string;
  problems: readonly Problem[];
  host: EditorHost;
  // Where to go in it, once.
  place?: Place;
}

const isBlank = (text: string) => !text.trim();

export function SketchEditor({name, file, text, problems, host, place}: SketchEditorProps) {
  const box = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | undefined>(undefined);
  // The text shown, and what the project and the editor last agreed it says.
  const shown = useRef<{name?: string; text: string}>({text: ""});
  const typedAt = useRef(-Infinity);

  useLayoutEffect(() => {
    onScreen.host = {
      ...host,
      typed(next) {
        shown.current.text = next;
        typedAt.current = performance.now();
        host.typed(next);
      },
    };
  });

  useLayoutEffect(() => {
    const view = editor.current = new EditorView({parent: box.current as HTMLDivElement});
    showView(view);
    return () => {
      if (shown.current.name) kept.set(shown.current.name, {state: view.state, top: view.scrollDOM.scrollTop});
      shown.current = {text: ""};
      showView(undefined);
      onScreen.host = undefined;
      view.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    const view = editor.current as EditorView;
    const before = shown.current;
    if (before.name !== name) {
      if (before.name) kept.set(before.name, {state: view.state, top: view.scrollDOM.scrollTop});
      const {state, top} = kept.get(name) ?? {state: freshState(text), top: 0};
      view.setState(state);
      view.requestMeasure({read: () => undefined, write: () => void (view.scrollDOM.scrollTop = top)});
      shown.current = {name, text: state.doc.toString()};
    }
    // Changed by something else than what's typed here.
    if (text !== shown.current.text && !(isBlank(text) && isBlank(shown.current.text))) {
      changeText(view, text);
      shown.current.text = text;
    }
  }, [name, text]);

  useEffect(() => {
    const view = editor.current as EditorView;
    const show = (some: readonly Problem[]) => view.dispatch(showProblems(view.state, file, some));
    const line = view.state.doc.lineAt(view.state.selection.main.head).number;
    const left = typedAt.current + PAUSE - performance.now();
    const later = left > 0 && problems.some(problem => problem.file === file && problem.line === line);
    show(later ? problems.filter(problem => problem.file !== file || problem.line !== line) : problems);
    if (!later) return;
    const timer = setTimeout(() => show(problems), left);
    return () => clearTimeout(timer);
  }, [name, file, problems]);

  useEffect(() => {
    if (place && place.file === file) goTo(place.line, place.column);
  }, [place, file, name]);

  return <div className="program-code" ref={box}/>;
}
