import type {ReactionCounts, ReactionId} from "../../../../../src/project-file/build-post";

// What the builds site's pages do in the browser, bundled into the site by build.mjs. A page works without it: it
// only brings to life what's there already, found by data- attributes (post-page.ts).

const site = document.body.dataset.site ?? location.origin;
const all = <T extends Element = HTMLElement>(selector: string, within: ParentNode = document) => [...within.querySelectorAll<T>(selector)];
const one = <T extends Element = HTMLElement>(selector: string, within: ParentNode = document) => within.querySelector<T>(selector);

// ---- This browser's key and what it reacted to

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: it holds until the page is closed.
  }
}

let visitor: string | undefined;
// A random key, made the first time this browser reacts. The server keeps only a hash of it.
function visitorKey(): string {
  visitor ??= stored("visitor") ?? undefined;
  if (!visitor) {
    visitor = crypto.randomUUID();
    store("visitor", visitor);
  }
  return visitor;
}

async function tell(action: string, body: object): Promise<{reactions?: ReactionCounts; error?: string}> {
  const response = await fetch(`${site}/api/${action}`, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body), keepalive: true});
  const answer = await response.json().catch(() => ({})) as {reactions?: ReactionCounts; error?: string};
  if (!response.ok) throw new Error(answer.error ?? "It couldn't be sent. Try again in a minute.");
  return answer;
}

// A line at the foot of the page for a moment.
let toastTimer: number | undefined;
function toast(text: string) {
  let element = one(".toast");
  if (!element) {
    element = document.createElement("p");
    element.className = "toast";
    element.setAttribute("role", "status");
    document.body.append(element);
  }
  element.textContent = text;
  // Shown on the next frame, so a new one slides in too.
  requestAnimationFrame(() => element.classList.add("is-shown"));
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => element.classList.remove("is-shown"), 3200);
}

// ---- The LEDs

function startReactions(post: string, panel: HTMLElement) {
  const buttons = all<HTMLButtonElement>("[data-react]", panel);
  const mine = new Set((stored(`reacted:${post}`) ?? "").split(",").filter(Boolean));
  const show = (counts?: ReactionCounts) => {
    for (const button of buttons) {
      const kind = button.dataset.react as ReactionId;
      button.setAttribute("aria-pressed", String(mine.has(kind)));
      const count = one("[data-count]", button);
      if (counts && count) count.textContent = (counts[kind] ?? 0).toLocaleString("en");
    }
  };
  show();
  for (const button of buttons) {
    button.addEventListener("click", async () => {
      const kind = button.dataset.react as ReactionId;
      const on = !mine.has(kind);
      const count = one("[data-count]", button);
      const before = Number(count?.textContent?.replace(/\D/g, "") ?? 0);
      const change = (lit: boolean) => {
        if (lit) mine.add(kind);
        else mine.delete(kind);
        store(`reacted:${post}`, [...mine].join(","));
        button.setAttribute("aria-pressed", String(lit));
      };
      // Lit at once: the server hears of it meanwhile.
      change(on);
      if (count) count.textContent = Math.max(0, before + (on ? 1 : -1)).toLocaleString("en");
      button.classList.toggle("is-new", on);
      try {
        show((await tell("react", {post, kind, on, visitor: visitorKey()})).reactions);
      } catch (err) {
        change(!on);
        if (count) count.textContent = before.toLocaleString("en");
        toast(err instanceof Error ? err.message : "It couldn't be sent.");
      }
    });
  }
  return show;
}

// ---- The pictures at the top

function startStage(stage: HTMLElement, threeD: string) {
  const strip = one("[data-slides]", stage)!;
  const slides = all("[data-slide]", strip);
  const thumbs = all<HTMLAnchorElement>("[data-thumb]", stage);
  const arrows = all<HTMLButtonElement>("[data-step]", stage);
  let shown = 0;
  const goTo = (index: number, smooth = true) => {
    shown = (index + slides.length) % slides.length;
    // The strip alone scrolls: scrollIntoView would take the page along.
    strip.scrollTo({left: slides[shown].offsetLeft - strip.offsetLeft, behavior: smooth ? "smooth" : "instant"});
    mark();
  };
  const mark = () => {
    for (const [i, thumb] of thumbs.entries()) {
      if (i === shown) thumb.setAttribute("aria-current", "true");
      else thumb.removeAttribute("aria-current");
    }
  };
  for (const [i, thumb] of thumbs.entries()) {
    thumb.addEventListener("click", event => {
      event.preventDefault();
      close3d();
      goTo(i);
    });
  }
  for (const arrow of arrows) {
    arrow.hidden = slides.length < 2;
    arrow.addEventListener("click", () => goTo(shown + Number(arrow.dataset.step)));
  }
  strip.addEventListener("keydown", event => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step || slides.length < 2) return;
    event.preventDefault();
    goTo(shown + step);
  });
  // Swiped by hand.
  let settled: number | undefined;
  strip.addEventListener("scroll", () => {
    clearTimeout(settled);
    settled = window.setTimeout(() => {
      const next = Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth));
      if (next !== shown && slides[next]) {
        shown = next;
        mark();
      }
    }, 90);
  }, {passive: true});

  const room = one("[data-three-d]", stage)!;
  const button = one<HTMLButtonElement>("[data-open-3d]", stage)!;
  const label = one("span", button)!;
  const words = label.textContent;
  button.hidden = false;
  // The board in 3D is a page of the main site, loaded only when it's asked for.
  const open3d = () => {
    const frame = document.createElement("iframe");
    frame.src = threeD;
    frame.title = "The board in 3D";
    frame.allow = "fullscreen";
    room.replaceChildren(frame);
    room.hidden = false;
    stage.classList.add("is-3d");
    label.textContent = "Back to the pictures";
  };
  const close3d = () => {
    if (room.hidden) return;
    room.replaceChildren();
    room.hidden = true;
    stage.classList.remove("is-3d");
    label.textContent = words;
  };
  button.addEventListener("click", () => room.hidden ? open3d() : close3d());
}

// ---- A picture as big as the window

function startZoom() {
  let dialog: HTMLDialogElement | undefined;
  document.addEventListener("click", event => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-zoom]") : null;
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    const picture = one<HTMLImageElement>("img", link)!;
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "zoom";
      dialog.addEventListener("click", () => dialog!.close());
      document.body.append(dialog);
    }
    const large = document.createElement("img");
    large.src = link.href;
    large.alt = picture.alt;
    large.className = link.closest(".is-paper") ? "is-paper" : "";
    const caption = link.closest("figure")?.querySelector("figcaption")?.textContent;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "zoom-close";
    close.setAttribute("aria-label", "Close");
    close.textContent = "✕";
    dialog.replaceChildren(large, close);
    if (caption) {
      const words = document.createElement("p");
      words.textContent = caption;
      dialog.append(words);
    }
    dialog.showModal();
  });
}

// ---- The board's views, and its parts lit up on it

type Boxes = Record<string, [number, number, number, number]>;

function startBoard(boxes: Boxes) {
  const views = one("[data-views]");
  if (!views) return;
  const tabs = all<HTMLButtonElement>("[data-view]", views);
  const pictures = all(".view", views);
  const show = (kind: string | undefined, focus = false) => {
    for (const tab of tabs) {
      const on = tab.dataset.view === kind;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    }
    for (const picture of pictures) picture.hidden = picture.dataset.kind !== kind;
  };
  if (tabs.length) {
    views.classList.add("is-live");
    show(tabs[0].dataset.view);
  }
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener("click", () => show(tab.dataset.view));
    tab.addEventListener("keydown", event => {
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (step) show(tabs[(i + step + tabs.length) % tabs.length].dataset.view, true);
    });
  }

  const spot = one("[data-spot]", views);
  const first = pictures[0]?.dataset.kind;
  let held: string | undefined;
  const light = (ref: string | undefined) => {
    const box = ref ? boxes[ref] : undefined;
    for (const button of all("[data-ref]")) button.classList.toggle("is-lit", !!box && button.dataset.ref === ref);
    if (!spot) return;
    spot.hidden = !box;
    if (!box) return;
    if (tabs.length) show(first);
    const [x, y, width, height] = box;
    spot.style.cssText = `left:${x}%;top:${y}%;width:${width}%;height:${height}%`;
    spot.dataset.name = ref;
  };
  const refOf = (event: Event) => event.target instanceof Element ? event.target.closest<HTMLElement>("[data-ref]")?.dataset.ref : undefined;
  // Pointed at, it's lit while it is; clicked, until something else is.
  document.addEventListener("pointerover", event => {
    if (event.pointerType === "mouse") light(refOf(event) ?? held);
  });
  const pick = (ref: string) => {
    held = held === ref ? undefined : ref;
    light(held);
    const box = views.getBoundingClientRect();
    if (held && (box.bottom < 120 || box.top > innerHeight - 120)) views.scrollIntoView({behavior: "smooth", block: "center"});
  };
  document.addEventListener("click", event => {
    const ref = refOf(event);
    if (ref) pick(ref);
  });
  document.addEventListener("keydown", event => {
    const ref = refOf(event);
    if (!ref || (event.key !== "Enter" && event.key !== " ") || event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    pick(ref);
  });
}

// ---- Sharing and reporting

function startShare(title: string, text: string) {
  for (const button of all<HTMLButtonElement>("[data-share]")) {
    button.hidden = false;
    button.addEventListener("click", async () => {
      const url = one<HTMLLinkElement>("link[rel=canonical]")?.href ?? location.href;
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        // Closed without sharing it isn't an error worth a word.
        await navigator.share({title, text, url}).catch(() => undefined);
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
        toast("Link copied");
      } catch {
        toast(url);
      }
    });
  }
}

function startReport(post: string) {
  const dialog = one<HTMLDialogElement>("[data-report-dialog]");
  const send = one<HTMLButtonElement>("[data-send-report]", dialog ?? document);
  if (!dialog || !send) return;
  const result = one(".report-result", dialog)!;
  for (const button of all<HTMLButtonElement>("[data-report]")) {
    button.hidden = false;
    button.addEventListener("click", () => {
      result.textContent = "";
      send.disabled = false;
      dialog.showModal();
    });
  }
  send.addEventListener("click", async () => {
    const form = new FormData(one<HTMLFormElement>("form", dialog)!);
    send.disabled = true;
    try {
      await tell("report", {post, reason: form.get("reason"), note: form.get("note")});
      dialog.close();
      toast("Thank you. A maintainer will look at it.");
    } catch (err) {
      result.textContent = err instanceof Error ? err.message : "It couldn't be sent.";
      send.disabled = false;
    }
  });
}

// ---- A build's page

function startPost(post: string) {
  const data = JSON.parse(one("#post-data")?.textContent ?? "{}") as {boxes: Boxes; threeD: string; title: string; text: string};
  const panel = one("[data-leds]");
  const showCounts = panel && startReactions(post, panel);
  const stage = one("[data-stage]");
  if (stage) startStage(stage, data.threeD);
  startBoard(data.boxes);
  startShare(data.title, data.text);
  startReport(post);
  for (const link of all("[data-opened]")) link.addEventListener("click", () => void tell("opened", {post}).catch(() => undefined), {once: true});

  // Counted once somebody has really looked, and only the first time they load it. Either way the answer brings the
  // LEDs up to date, as the page may have been made a few minutes ago.
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  const again = !!visit && visit.type !== "navigate";
  const seen = () => void tell("seen", {post, again}).then(({reactions}) => showCounts?.(reactions)).catch(() => undefined);
  setTimeout(() => document.visibilityState === "visible" ? seen() : document.addEventListener("visibilitychange", seen, {once: true}), again ? 0 : 2500);
}

startZoom();
const post = one("[data-post]")?.dataset.post;
if (post) startPost(post);
