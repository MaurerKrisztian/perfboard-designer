import {programIn, servesPages} from "../../project-file/programs";
import type {SimulationCircuit} from "../../simulation";
import {WebBrowser} from "../../simulation-player";
import {progressText, sketchBuilder} from "../../sketch-worker";
import {sketchView} from "../sketches";
import {button, element, say} from "./elements";
import type {RunningCircuit} from "./running-circuit";

// The programs in the running circuit's microcontrollers: how compiling each goes, what it prints with a
// line to type to it, the web page it serves, and the sketch itself, folded away.

// The last of what it printed, in lines.
const SHOWN = 300;
const PRINTS = /\bSerial\w*\s*\.\s*(?:print|println|printf|write)\b/;

/** One program, made once for as long as it's in the circuit, with what brings it up to date. */
export function programView(run: RunningCircuit, part: string, ref: string, name: string): {element: HTMLElement; update: () => void; destroy: () => void} {
  const program = programIn(run.project, part);
  const item = element("li");
  const head = element("div", "view-run-input-head"), state = element("span", "view-run-state");
  state.setAttribute("role", "status");
  head.append(element("strong", "", ref), element("span", "", name), state);

  const coming = element("div", "view-run-coming"), done = element("i");
  coming.append(done);
  const trouble = element("p", "view-run-trouble");
  const again = button("button button-small", "Compile it once more", () => run.retry(part), {text: "Try again"});

  const {element: serial, update: print} = serialView(run, part, ref);
  const prints = !!program && [program.code, ...program.files?.map(({code}) => code) ?? []].some(code => PRINTS.test(code));

  const web = program && servesPages(program) ? new WebBrowser(ref) : undefined;
  const page = element("div", "view-run-web");
  if (web) page.append(web.element);

  const fold = element("details", "view-run-sketch"), summary = element("summary", "", "Its sketch");
  fold.append(summary);
  // Made when it's looked at: a long one is thousands of words.
  fold.addEventListener("toggle", () => {
    if (program && fold.open && fold.children.length === 1) fold.append(sketchView(program, ref, run.name));
  });
  item.append(head, coming, trouble, again, page, serial, fold);
  return {
    element: item,
    destroy: () => web?.destroy(),
    update: () => {
      const loaded = run.loadedIn(part), kind = loaded?.state ?? "compiling";
      const progress = kind === "compiling" ? sketchBuilder.progress : undefined;
      say(state, {compiling: "Compiling…", runs: run.paused ? "Paused" : "Running", mistakes: "Can’t run", failed: "Couldn’t be compiled"}[kind]);
      state.className = `view-run-state is-${kind === "runs" && run.paused ? "paused" : kind}`;
      coming.hidden = !progress;
      const words = progress ? progressText(progress) : kind === "mistakes" ? mistakeIn(loaded?.built?.problems ?? []) : kind === "failed" ? loaded?.error ?? "" : "";
      trouble.hidden = !words;
      trouble.classList.toggle("is-bad", !progress);
      say(trouble, words);
      if (progress) done.style.width = `${Math.round(100 * progress.done / Math.max(1, progress.total))}%`;
      again.hidden = kind !== "failed";
      page.hidden = !web || kind !== "runs";
      web?.update(kind === "runs" ? run.networkOf(part) : undefined, kind !== "runs" ? "stopped" : run.paused ? "paused" : "runs");
      serial.hidden = !print() && !(prints && kind === "runs");
    },
  };
}

function mistakeIn(problems: readonly {kind: string; file: string; line: number; text: string}[]): string {
  const errors = problems.filter(({kind}) => kind === "error");
  if (!errors.length) return "The compiler couldn’t make it out.";
  const [{file, line, text}] = errors;
  const where = `${/^sketch\.ino$/.test(file) ? "" : `${file}, `}line ${line}`;
  return `${errors.length > 1 ? `${errors.length} mistakes, the first on ${where}` : `A mistake on ${where}`}: ${text.replace(/`/g, "")} Open a copy in the editor to mend it.`;
}

// What it prints, following the last of it until it's scrolled up, and a line to type to it. Its update
// says whether there's anything.
function serialView(run: RunningCircuit, part: string, ref: string): {element: HTMLElement; update: () => boolean} {
  const box = element("div", "view-run-serial");
  const lines = element("div", "view-run-lines");
  lines.setAttribute("role", "log");
  lines.setAttribute("aria-label", `What ${ref} prints`);
  lines.tabIndex = 0;
  box.append(lines, lineToSend(`Type something to ${ref}`, text => run.type(part, text)));
  let shown = -1, follows = true;
  lines.addEventListener("scroll", () => {
    follows = lines.scrollTop + lines.clientHeight >= lines.scrollHeight - 8;
  });
  return {
    element: box,
    update: () => {
      const log = run.serialOf(part);
      if (log.version === shown) return log.lines.length > 0;
      shown = log.version;
      say(lines, log.lines.slice(-SHOWN).map(({text}) => text).join("\n") || "Nothing printed yet");
      lines.classList.toggle("is-empty", !log.lines.length);
      if (follows) lines.scrollTop = lines.scrollHeight;
      return log.lines.length > 0;
    },
  };
}

/** A line to write, with what sends it. */
export function lineToSend(hint: string, send: (text: string) => void): HTMLFormElement {
  const form = element("form", "view-run-line"), input = element("input");
  input.type = "text";
  input.placeholder = hint;
  input.setAttribute("aria-label", hint);
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("autocapitalize", "off");
  const go = button("view-icon-btn", "Send it", () => undefined, {icon: "chevron-right"});
  go.type = "submit";
  form.append(input, go);
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!input.value) return;
    send(input.value);
    input.value = "";
  });
  return form;
}

/** The circuit's parts that have a program. */
export const programmed = (circuit: SimulationCircuit) => circuit.parts.filter(({program}) => program);
