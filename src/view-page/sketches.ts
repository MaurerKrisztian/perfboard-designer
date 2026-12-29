import {programsByPart, partRefs, type Program} from "../project-file/programs";
import type {ProjectFile} from "../project-file/project-file";
import {sketchDownload} from "../project-file/sketch-download";
import {icon, type IconName} from "./view-icons";

// The sketches in a board's microcontrollers, for reading: each with its words in the colours the editor
// has them in, to copy or to download for the real board. Everything in them goes in as text.

// What C++ is made of, as far as its colours go: each kind of word, the first that fits.
const WORDS: [kind: string, looks: RegExp][] = [
  ["comment", /\/\/.*|\/\*[^]*?(?:\*\/|$)/],
  ["directive", /^[ \t]*#[ \t]*\w+/],
  ["text", /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|<[\w./-]+\.h(?:pp|h)?>/],
  ["number", /\b(?:0[xX][\da-fA-F]+|0[bB][01]+|B[01]{4,8}|\d[\d.]*(?:[eE][-+]?\d+)?)[uUlLfF]*\b|\b(?:HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN|RISING|FALLING|CHANGE|true|false|A\d\d?|Serial\d?)\b/],
  ["keyword", /\b(?:if|else|for|while|do|switch|case|default|break|continue|return|new|delete|this|class|public|private|using|typedef|sizeof|operator|template)\b/],
  ["type", /\b(?:void|int|long|short|float|double|char|bool|boolean|byte|word|unsigned|signed|const|constexpr|static|volatile|inline|extern|auto|struct|enum|union|String|size_t|u?int(?:8|16|32|64)_t)\b/],
  ["function", /\b[A-Za-z_]\w*(?=\s*\()/],
];
const TOKENS = new RegExp(WORDS.map(([, {source}]) => `(${source})`).join("|"), "gm");

/** Code to read, a box that scrolls once it's long. */
export function codeView(code: string, label: string): HTMLElement {
  const box = document.createElement("pre");
  box.className = "view-code";
  // Its scrolling is for the keyboard too.
  box.tabIndex = 0;
  box.setAttribute("aria-label", label);
  const text = document.createElement("code");
  let at = 0;
  for (const match of code.matchAll(TOKENS)) {
    const [found, ...kinds] = match, {index = 0} = match;
    const word = document.createElement("span");
    word.className = `is-${WORDS[kinds.findIndex(one => one !== undefined)][0]}`;
    word.textContent = found;
    text.append(code.slice(at, index), word);
    at = index + found.length;
  }
  text.append(code.slice(at));
  box.append(text);
  return box;
}

function toolButton(name: IconName, text: string, title: string, onClick: (say: (text: string) => void) => unknown): HTMLButtonElement {
  const button = document.createElement("button"), words = document.createElement("span");
  button.type = "button";
  button.className = "view-icon-btn";
  button.title = title;
  words.textContent = text;
  let timer = 0;
  button.append(icon(name), words);
  button.addEventListener("click", () => onClick(says => {
    words.textContent = says;
    clearTimeout(timer);
    timer = window.setTimeout(() => { words.textContent = text; }, 1800);
  }));
  return button;
}

/** A sketch's files, with what copies and downloads it. `project`: what the board is called. */
export function sketchView(program: Program, ref: string, project: string): HTMLElement {
  const box = document.createElement("div"), tools = document.createElement("div");
  box.className = "view-sketch";
  tools.className = "view-sketch-tools";
  const files = [{name: "", code: program.code}, ...program.files ?? []];
  tools.append(
    toolButton("copy", "Copy", files.length > 1 ? "Copy the sketch, without its other files" : "Copy the sketch", async say => {
      try {
        await navigator.clipboard.writeText(program.code);
        say("Copied");
      } catch {
        say("Couldn’t copy it");
      }
    }),
    toolButton("download", "Download", "Download it for the Arduino IDE, to load it into the real board", () => {
      const {name, type, data} = sketchDownload(program, project, ref);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([data as BlobPart], {type}));
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    }),
  );
  for (const {name, code} of files) {
    if (name) {
      const heading = document.createElement("p");
      heading.className = "view-sketch-file";
      heading.textContent = name;
      box.append(heading);
    }
    box.append(codeView(code, name || `The sketch in ${ref}`));
  }
  box.prepend(tools);
  return box;
}

/** A project's sketches, each with the part it's in. */
export function sketchesIn(project: ProjectFile): {part: string; ref: string; program: Program}[] {
  const refs = partRefs(project);
  return [...programsByPart(project)].flatMap(([part, program]) => {
    const ref = refs.get(part);
    return ref === undefined ? [] : [{part, ref, program}];
  }).sort((a, b) => a.ref.localeCompare(b.ref, "en", {numeric: true}));
}
