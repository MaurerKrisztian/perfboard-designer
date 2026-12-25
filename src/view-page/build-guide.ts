import {
  BuildItem, BuildStep, buildSteps, buildStepView, buildTickKey, describeBuildSteps, fingerprint,
} from "../project-file/build-order";
import {ProjectFile} from "../project-file/project-file";
import {BoardPicture} from "./board-picture";
import {icon, IconName} from "./view-icons";

// The shared board's page as a build guide (its "Build it step by step"): the board's steps in order
// (src/project-file/build-order.ts, the same the editor's build mode follows), the one showing open
// with a line per thing to put on the board, and the picture drawn as the board stands at that step,
// what it still has to do marked. Each thing ticks off with its box, and Step done ticks off the
// rest and moves on; the picture turns over for the copper side's steps.
//
// The page stores nothing else, but the ticks are kept in this browser, so a phone left at the bench
// or a page reloaded carries on where it was: under a fingerprint of the board, never sent anywhere,
// and only for the last boards built (MAX_BOARDS). Everything from the link goes in as text.

const STORAGE_PREFIX = "view-build:";
const MAX_BOARDS = 30;
const TESTING_GUIDE = "../learn/testing-your-board/";

interface Progress {
  on: boolean;
  step: number;
  done: string[];
  // When it was last changed, to forget the boards built longest ago.
  at: number;
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text?: string): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  if (className) made.className = className;
  if (text !== undefined) made.textContent = text;
  return made;
}

function button(text: string, className: string, onClick: () => void, iconName?: IconName): HTMLButtonElement {
  const made = element("button", className);
  made.type = "button";
  if (iconName) made.append(icon(iconName));
  made.append(text);
  made.addEventListener("click", onClick);
  return made;
}

function readProgress(key: string): Progress | undefined {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!raw || typeof raw !== "object") return undefined;
    const {on, step, done, at} = raw as Partial<Progress>;
    return {
      on: on === true,
      step: typeof step === "number" && Number.isInteger(step) && step >= 0 ? step : 0,
      done: Array.isArray(done) ? done.filter((tick): tick is string => typeof tick === "string") : [],
      at: typeof at === "number" ? at : 0,
    };
  } catch {
    return undefined;
  }
}

// Keeps a board's progress, forgetting the boards built longest ago beyond MAX_BOARDS.
function writeProgress(key: string, progress: Progress) {
  try {
    if (!progress.on && !progress.done.length) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(progress));
    const kept: {key: string; at: number}[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const name = localStorage.key(i);
      if (name?.startsWith(STORAGE_PREFIX)) kept.push({key: name, at: readProgress(name)?.at ?? 0});
    }
    kept.sort((a, b) => b.at - a.at).slice(MAX_BOARDS).forEach(old => localStorage.removeItem(old.key));
  } catch (err) {
    // Storage turned off or full: the ticks last as long as the page does.
    console.error(err);
  }
}

export interface BuildGuideOptions {
  project: ProjectFile;
  picture: BoardPicture;
  // Each part's catalog picture, by ref.
  icons: Map<string, string>;
  // The page's tile for a part's picture.
  tile: (src: string | undefined) => HTMLElement;
  // Called as the guide opens and closes, to swap the page's other sections out and back.
  onToggle: (open: boolean) => void;
}

// The build guide for a board: `element` to put on the page, `open` to start building, `close` to stop.
// Opens by itself when the board was being built here last time.
export function buildGuide(options: BuildGuideOptions): {element: HTMLElement; open: (scroll?: boolean) => void; close: () => void; resume: boolean} {
  const {project, picture, icons, tile, onToggle} = options;
  const steps = buildSteps(project);
  const texts = describeBuildSteps(steps, project);
  const ticks = new Map(steps.flatMap(step => step.items).map(item => [item.key, buildTickKey(item, project)]));
  const storageKey = STORAGE_PREFIX + fingerprint(JSON.stringify(project));
  const saved = readProgress(storageKey);
  const done = new Set(saved?.done ?? []);
  let current = Math.min(saved?.step ?? 0, Math.max(0, steps.length - 1));
  let on = false;

  const section = element("section", "view-section view-build");
  section.hidden = true;
  const isDone = (item: BuildItem) => done.has(ticks.get(item.key) ?? "");
  const stepDone = (step: BuildStep) => step.items.every(isDone);
  const save = () => writeProgress(storageKey, {on, step: current, done: [...done], at: Date.now()});

  // The picture: the board as it stands at the step, turned over for the copper side's.
  const showPicture = (turn: boolean) => {
    if (!on || !steps.length) {
      picture.showBuild(undefined);
      return;
    }
    const view = buildStepView(project, steps, current, isDone);
    picture.showBuild({key: `${current} ${[...done].sort().join(",")}`, project: view.project, build: {todo: view.todo, sockets: view.sockets}});
    if (turn && picture.view !== "circuit") picture.setView(steps[current].copperSide ? "bottom" : "top");
  };

  const goTo = (index: number) => {
    current = Math.max(0, Math.min(index, steps.length - 1));
    save();
    render();
    showPicture(true);
  };

  const toggle = (item: BuildItem) => {
    const tick = ticks.get(item.key) as string;
    const wasDone = done.has(tick);
    if (wasDone) done.delete(tick);
    else done.add(tick);
    // The step's last thing ticked off: on to the next.
    const moveOn = !wasDone && stepDone(steps[current]) && current < steps.length - 1;
    if (moveOn) current++;
    save();
    render();
    showPicture(moveOn);
  };

  const finishStep = () => {
    for (const item of steps[current].items) done.add(ticks.get(item.key) as string);
    if (current < steps.length - 1) current++;
    save();
    render();
    showPicture(true);
  };

  function itemRow(item: BuildItem): HTMLElement {
    const text = texts.get(item.key);
    const row = element("li", `view-build-item${isDone(item) ? " is-done" : ""}`);
    const label = element("label");
    const box = element("input");
    box.type = "checkbox";
    box.checked = isDone(item);
    box.addEventListener("change", () => toggle(item));
    const src = item.kind === "part" || item.kind === "chip" ? icons.get(item.ref) : undefined;
    const iconName: IconName = item.kind === "cut" ? "cut" : item.kind === "test" ? "check" : item.kind === "wire" ? "solder-path" : "chip";
    const art = src ? tile(src) : (() => {
      const empty = element("span", "view-tile is-small");
      empty.append(icon(iconName));
      return empty;
    })();
    const words = element("span", "view-build-item-text");
    const line = element("span", "view-build-item-line");
    line.append(element("strong", "", text?.name ?? ""), element("span", "", text?.what ?? ""));
    words.append(line);
    if (text?.where) words.append(element("small", "", text.where));
    if (text?.length) {
      const length = element("small", "view-build-length");
      length.append(icon("ruler"), text.length);
      words.append(length);
    }
    if (text?.tip) words.append(element("small", "view-build-tip", text.tip));
    label.append(box, art, words);
    row.append(label);
    if (item.kind === "test") {
      const link = element("a", "view-build-link", "How to test it");
      link.href = TESTING_GUIDE;
      row.append(link);
    }
    return row;
  }

  function stepRow(step: BuildStep, index: number): HTMLElement {
    const count = step.items.filter(isDone).length;
    const item = element("li", `view-build-step${index === current ? " is-current" : ""}${stepDone(step) ? " is-done" : ""}`);
    const head = element("button", "view-build-step-head");
    head.type = "button";
    head.setAttribute("aria-expanded", String(index === current));
    const number = element("span", "view-build-num");
    if (stepDone(step)) number.append(icon("check"));
    else number.textContent = String(index + 1);
    head.append(number, element("span", "view-build-step-title", step.title));
    if (step.copperSide) head.append(element("span", "view-badge", "Solder side"));
    head.append(element("span", "view-build-count", `${count}/${step.items.length}`));
    head.addEventListener("click", () => goTo(index));
    item.append(head);
    if (index !== current) return item;

    const body = element("div", "view-build-step-body");
    if (step.note) body.append(element("p", "view-build-note", step.note));
    const list = element("ul", "view-build-items");
    list.append(...step.items.map(itemRow));
    body.append(list);
    const nav = element("div", "view-build-nav");
    nav.append(button("Back", "button button-ghost", () => goTo(current - 1), "chevron-left"));
    if (!stepDone(step)) nav.append(button(index === steps.length - 1 ? "Done" : "Step done", "button", finishStep, "check"));
    else if (index < steps.length - 1) nav.append(button("Next step", "button", () => goTo(current + 1), "chevron-right"));
    (nav.firstChild as HTMLButtonElement).disabled = index === 0;
    body.append(nav);
    item.append(body);
    return item;
  }

  function render() {
    const total = steps.reduce((sum, step) => sum + step.items.length, 0);
    const doneCount = steps.reduce((sum, step) => sum + step.items.filter(isDone).length, 0);
    const head = element("div", "view-build-head");
    const title = element("h2", "view-section-title");
    title.append(icon("iron"), "Build it step by step");
    const progress = element("div", "view-build-progress");
    const bar = element("span", "view-build-bar");
    const fill = element("span");
    fill.style.width = `${total ? (doneCount / total) * 100 : 0}%`;
    bar.append(fill);
    progress.append(element("span", "", `${doneCount} of ${total} done`), bar);
    head.append(title, progress);

    const parts: HTMLElement[] = [head, element("p", "view-note-line",
      "Each step's parts are marked on the board. Tick them off as you solder them: your ticks stay in this browser.")];
    if (total && doneCount === total) {
      const card = element("div", "view-build-done");
      card.append(icon("sparkle"), element("strong", "", "Board built"),
        element("p", "", "Every step is ticked off. Give it a last look, then power it up the careful way."));
      const link = element("a", "view-build-link", "Testing your board");
      link.href = TESTING_GUIDE;
      card.append(link);
      parts.push(card);
    }
    if (!steps.length) parts.push(element("p", "view-note-line", "This board has nothing on it to build yet."));
    const list = element("ol", "view-build-steps");
    list.append(...steps.map(stepRow));
    const actions = element("div", "view-build-actions");
    actions.append(button("Back to the board's details", "button button-ghost", close));
    if (doneCount) {
      actions.append(button("Start again", "button button-ghost", () => {
        done.clear();
        current = 0;
        save();
        render();
        showPicture(true);
      }, "undo"));
    }
    parts.push(list, actions);
    section.replaceChildren(...parts);
  }

  function open(scroll = true) {
    on = true;
    section.hidden = false;
    onToggle(true);
    save();
    render();
    showPicture(true);
    if (scroll) section.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  }

  function close() {
    if (!on) return;
    on = false;
    section.hidden = true;
    onToggle(false);
    save();
    showPicture(false);
    picture.setView("top");
  }

  return {element: section, open, close, resume: !!saved?.on && steps.length > 0};
}
