import {attachImages} from "./comment-images";
import type {BuildStanding, CommentStatus, ReactionId} from "../../../../../src/project-file/build-post";

// What the builds site's pages do in the browser, bundled into the site by build.mjs. A page works without it: it
// only brings to life what's there already, found by data- attributes (post-page.ts).

const site = document.body.dataset.site ?? location.origin;
const all = <T extends Element = HTMLElement>(selector: string, within: ParentNode = document) => [...within.querySelectorAll<T>(selector)];
const one = <T extends Element = HTMLElement>(selector: string, within: ParentNode = document) => within.querySelector<T>(selector);

// What the server wouldn't do, in its own words.
class Refused extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function tell<Answer>(action: string, body: object): Promise<Answer> {
  const response = await fetch(`${site}/api/${action}`, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body), keepalive: action !== "comment"});
  const answer = await response.json().catch(() => ({})) as Answer & {error?: string};
  if (!response.ok) throw new Refused(answer.error ?? "It couldn't be sent. Try again in a minute.", response.status);
  return answer;
}

const words = (err: unknown) => err instanceof Error ? err.message : "It couldn't be sent.";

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

// ---- Signing in: on a small page of the main site (sign-in/), in a window of its own

const signInPage = document.body.dataset.signInPage ?? "";
// What to do here once they may have signed in there.
const onBack: (() => void)[] = [];
let signInWindow: Window | null = null;

// Only at a click, or no browser lets a window open. One that doesn't anyway goes to the page in this one, which leads
// back `to` here.
function signIn(to = location.href) {
  signInWindow = window.open(signInPage, "sign-in", "popup,width=460,height=620");
  if (signInWindow) signInWindow.focus();
  else location.assign(`${signInPage}#return=${encodeURIComponent(to)}`);
}

function back() {
  signInWindow = null;
  for (const then of onBack) then();
}
window.addEventListener("message", event => {
  if (signInWindow && event.source === signInWindow && event.origin === new URL(signInPage).origin && event.data === "signed-in") back();
});
// Closed without a word: they may have signed in all the same.
window.addEventListener("focus", () => {
  if (signInWindow?.closed) back();
});

// ---- The LEDs

// The one somebody clicked before signing in, to light once they have: "<post> <kind>". Kept by the tab, as signing in may
// take it to another page and back.
const WANTED = "wanted-reaction";

function wantReaction(wanted: string) {
  try {
    sessionStorage.setItem(WANTED, wanted);
  } catch {
    // Storage blocked: they click it again.
  }
}

function takeWanted(post: string): string | undefined {
  try {
    const [of, kind] = (sessionStorage.getItem(WANTED) ?? "").split(" ");
    sessionStorage.removeItem(WANTED);
    return of === post ? kind : undefined;
  } catch {
    return undefined;
  }
}

function startReactions(post: string, panel: HTMLElement) {
  const buttons = all<HTMLButtonElement>("[data-react]", panel);
  const kindOf = (button: HTMLButtonElement) => button.dataset.react as ReactionId;
  const countIn = (button: HTMLButtonElement) => one("[data-count]", button)!;
  const shownCount = (button: HTMLButtonElement) => Number(countIn(button).textContent?.replace(/\D/g, ""));
  const show = (button: HTMLButtonElement, lit: boolean, count: number) => {
    button.setAttribute("aria-pressed", String(lit));
    countIn(button).textContent = count.toLocaleString("en");
  };
  // As the server last said. Until it has, as the page was made, for nobody in particular: a click before then is sent, to
  // hear whether they're signed in.
  let now: BuildStanding = {reactions: Object.fromEntries(buttons.map(button => [kindOf(button), shownCount(button)])), mine: [], signedIn: true};

  const askToSignIn = (kind: ReactionId) => {
    wantReaction(`${post} ${kind}`);
    signIn();
  };

  // One after another, so what was clicked last is what stays.
  let sent = Promise.resolve(), left = 0;
  const ask = (kind?: ReactionId, on?: boolean) => {
    left++;
    sent = sent.then(async () => {
      try {
        now = await tell<BuildStanding>(kind ? "react" : "reactions", {post, kind, on});
      } catch (err) {
        if (kind && err instanceof Refused && err.status === 401) {
          now = {...now, mine: [], signedIn: false};
          askToSignIn(kind);
        } else if (kind) {
          toast(words(err));
        }
      }
      // While there's more to send, what they clicked meanwhile stays on show.
      if (--left) return;
      for (const button of buttons) show(button, now.mine.includes(kindOf(button)), now.reactions[kindOf(button)] ?? 0);
    });
    return sent;
  };

  // Lit, or put out, at once: the server hears of it meanwhile.
  const change = (button: HTMLButtonElement, on: boolean) => {
    show(button, on, Math.max(0, shownCount(button) + (on ? 1 : -1)));
    button.classList.toggle("is-new", on);
    return ask(kindOf(button), on);
  };
  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (now.signedIn) void change(button, button.getAttribute("aria-pressed") !== "true");
      else askToSignIn(kindOf(button));
    });
  }

  // As they stand now, for whoever is here: the page may have been made a few minutes ago.
  const refresh = async () => {
    const wanted = takeWanted(post);
    await ask();
    const button = buttons.find(button => kindOf(button) === wanted);
    if (button && now.signedIn && !now.mine.includes(kindOf(button))) await change(button, true);
  };
  onBack.push(() => void refresh());
  void refresh();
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

// A dialog that asks what's wrong with something and sends it with `report`. Answers with what opens it.
function reportDialog(selector: string, report: (what: {reason: unknown; note: unknown}) => Promise<unknown>): (() => void) | undefined {
  const dialog = one<HTMLDialogElement>(selector);
  const send = one<HTMLButtonElement>("[data-send-report]", dialog ?? document);
  if (!dialog || !send) return undefined;
  const result = one(".report-result", dialog)!;
  const form = one<HTMLFormElement>("form", dialog)!;
  send.addEventListener("click", async () => {
    const answers = new FormData(form);
    send.disabled = true;
    try {
      await report({reason: answers.get("reason"), note: answers.get("note")});
      dialog.close();
      toast("Thank you. A moderator will look at it.");
    } catch (err) {
      result.textContent = words(err);
      send.disabled = false;
    }
  });
  return () => {
    form.reset();
    result.textContent = "";
    send.disabled = false;
    dialog.showModal();
  };
}

function startReport(post: string) {
  const open = reportDialog("[data-report-dialog]", what => tell("report", {post, ...what}));
  for (const button of open ? all<HTMLButtonElement>("[data-report]") : []) {
    button.hidden = false;
    button.addEventListener("click", open!);
  }
}

// ---- Comments

// The list and the form, made by the server as they are for whoever is signed in (../comments-section.ts).
interface CommentParts {
  list: string;
  count: number;
  form: string;
  // What became of the comment just written.
  status?: CommentStatus;
}

function startComments(post: string) {
  const section = one("[data-comments]");
  if (!section) return;
  const list = one("[data-comment-list]", section)!;
  const room = one("[data-comment-form]", section)!;
  const count = one("[data-comment-count]", section)!;
  let reported: string | undefined;
  const openReport = reportDialog("[data-comment-report-dialog]", what => tell("comment-report", {post, comment: reported, ...what}));

  const showReport = () => {
    for (const button of all<HTMLButtonElement>("[data-report-comment]", list)) button.hidden = !openReport;
  };
  showReport();
  // The server's own HTML, in which all that people wrote is escaped, as in the page itself.
  let images = (): string[] => [];
  const show = (parts: CommentParts, form = true) => {
    list.innerHTML = parts.list;
    if (form) {
      room.innerHTML = parts.form;
      const editor = one<HTMLFormElement>("form", room);
      if (editor) images = attachImages(editor);
    }
    count.textContent = parts.count ? parts.count.toLocaleString("en") : "";
    const link = one("[data-comment-link]");
    if (link) link.textContent = parts.count ? `${count.textContent} ${parts.count === 1 ? "comment" : "comments"}` : "Add a comment";
    showReport();
  };

  // Come for one comment, which may not be in the page yet.
  let aimed = /^#comment-[a-z0-9]+$/.test(location.hash) ? location.hash : undefined;

  // The page has the comments of a few minutes ago, for nobody in particular: brought up to date once they're near.
  const load = async () => {
    try {
      show(await tell<CommentParts>("comments", {post}));
    } catch {
      const again = document.createElement("button");
      again.type = "button";
      again.className = "text-button";
      again.textContent = "The comments couldn't be loaded. Try again";
      again.addEventListener("click", () => void load());
      room.replaceChildren(again);
      return;
    }
    const found = aimed ? one(aimed, list) : null;
    found?.classList.add("is-aimed");
    found?.scrollIntoView({block: "center", behavior: "instant"});
    aimed = undefined;
  };
  const near = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    near.disconnect();
    void load();
  }, {rootMargin: "600px"});
  if (aimed) void load();
  else near.observe(section);

  onBack.push(() => {
    if (one("[data-sign-in]", room)) void load();
  });
  room.addEventListener("click", event => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-sign-in]") || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    signIn(`${location.href.split("#")[0]}#comments`);
  });

  room.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const send = one<HTMLButtonElement>("button[type=submit]", form)!;
    const problem = one(".comment-problem", form)!;
    if (send.disabled) return;
    const answers = new FormData(form);
    send.disabled = true;
    form.dataset.sending = "true";
    problem.textContent = "";
    try {
      const parts = await tell<CommentParts>("comment", {post, text: answers.get("text"), name: answers.get("name"), images: images()});
      show(parts);
      toast(parts.status === "waiting" ? "Sent. A moderator looks at it first."
        : parts.status === "removed" ? "A moderator already removed this comment." : "Comment posted");
      one(".comment:last-child .comment-date", list)?.focus();
    } catch (err) {
      delete form.dataset.sending;
      problem.textContent = words(err);
      if (err instanceof Refused && err.status === 401) {
        // In a tab of its own, whatever the browser allows: this one has what they wrote.
        const link = document.createElement("a");
        Object.assign(link, {href: signInPage, target: "_blank", textContent: "Sign in"});
        problem.append(" ", link);
      }
      send.disabled = false;
    }
  });

  list.addEventListener("click", async event => {
    const target = event.target instanceof Element ? event.target : undefined;
    const id = target?.closest<HTMLElement>("[data-comment]")?.dataset.comment;
    if (!target || !id) return;
    if (target.closest("[data-report-comment]")) {
      reported = id;
      openReport?.();
    }
    const button = target.closest<HTMLButtonElement>("[data-delete-comment]");
    if (!button) return;
    // Asked once more, where the button is.
    if (!button.classList.contains("is-sure")) {
      const label = button.textContent;
      button.textContent = "Delete it for good?";
      button.classList.add("is-sure");
      setTimeout(() => {
        button.textContent = label;
        button.classList.remove("is-sure");
      }, 5000);
      return;
    }
    button.disabled = true;
    try {
      // Not the form: something may be written in it.
      show(await tell<CommentParts>("comment-delete", {post, comment: id}), false);
      toast("Comment deleted");
    } catch (err) {
      button.disabled = false;
      toast(words(err));
    }
  });
}

// ---- A build's page

function startPost(post: string) {
  const data = JSON.parse(one("#post-data")?.textContent ?? "{}") as {boxes: Boxes; threeD: string; title: string; text: string};
  const panel = one("[data-leds]");
  if (panel) startReactions(post, panel);
  const stage = one("[data-stage]");
  if (stage) startStage(stage, data.threeD);
  startBoard(data.boxes);
  startShare(data.title, data.text);
  startReport(post);
  startComments(post);
  for (const link of all("[data-opened]")) link.addEventListener("click", () => void tell("opened", {post}).catch(() => undefined), {once: true});

  // Counted once somebody has really looked, and only the first time they load it.
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (visit && visit.type !== "navigate") return;
  const seen = () => void tell("seen", {post}).catch(() => undefined);
  setTimeout(() => document.visibilityState === "visible" ? seen() : document.addEventListener("visibilitychange", seen, {once: true}), 2500);
}

startZoom();
const post = one("[data-post]")?.dataset.post;
if (post) startPost(post);
