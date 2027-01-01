// Photo and board controls common to a published article and its local preview. The caller
// supplies the 3D view so a draft never needs a public address.
const all = <T extends Element = HTMLElement>(selector: string, within: ParentNode) => Array.from(within.querySelectorAll<T>(selector));
const one = <T extends Element = HTMLElement>(selector: string, within: ParentNode) => within.querySelector<T>(selector);

// ---- The pictures at the top

export function startStage(stage: HTMLElement, mount: (room: HTMLElement) => void | (() => void)) {
  const view = stage.ownerDocument.defaultView;
  const strip = one("[data-slides]", stage);
  const room = one("[data-three-d]", stage);
  const button = one<HTMLButtonElement>("[data-open-3d]", stage);
  const label = button && one("span", button);
  if (!view || !strip || !room || !button || !label) return;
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
    view.clearTimeout(settled);
    settled = view.setTimeout(() => {
      const next = Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth));
      if (next !== shown && slides[next]) {
        shown = next;
        mark();
      }
    }, 90);
  }, {passive: true});

  const words = label.textContent;
  button.hidden = false;
  let dispose: void | (() => void);
  const open3d = () => {
    room.hidden = false;
    dispose = mount(room);
    stage.classList.add("is-3d");
    label.textContent = "Back to the pictures";
  };
  const close3d = () => {
    if (room.hidden) return;
    dispose?.();
    room.replaceChildren();
    room.hidden = true;
    stage.classList.remove("is-3d");
    label.textContent = words;
  };
  button.addEventListener("click", () => room.hidden ? open3d() : close3d());
  return close3d;
}

// ---- The board's views, and its parts lit up on it

export type Boxes = Record<string, [number, number, number, number]>;

export function startBoard(root: HTMLElement, boxes: Boxes) {
  const view = root.ownerDocument.defaultView;
  const views = one("[data-views]", root);
  if (!views || !view) return;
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
    for (const button of all("[data-ref]", root)) button.classList.toggle("is-lit", !!box && button.dataset.ref === ref);
    if (!spot) return;
    spot.hidden = !box;
    if (!box) return;
    if (tabs.length) show(first);
    const [x, y, width, height] = box;
    spot.style.cssText = `left:${x}%;top:${y}%;width:${width}%;height:${height}%`;
    spot.dataset.name = ref;
  };
  const refOf = (event: Event) => event.target instanceof view.Element ? event.target.closest<HTMLElement>("[data-ref]")?.dataset.ref : undefined;
  // Pointed at, it's lit while it is; clicked, until something else is.
  root.addEventListener("pointerover", event => {
    if (event.pointerType === "mouse") light(refOf(event) ?? held);
  });
  const pick = (ref: string) => {
    held = held === ref ? undefined : ref;
    light(held);
    const box = views.getBoundingClientRect();
    if (held && (box.bottom < 120 || box.top > view.innerHeight - 120)) views.scrollIntoView({behavior: "smooth", block: "center"});
  };
  root.addEventListener("click", event => {
    const ref = refOf(event);
    if (ref) pick(ref);
  });
  root.addEventListener("keydown", event => {
    const ref = refOf(event);
    if (!ref || (event.key !== "Enter" && event.key !== " ") || event.target instanceof view.HTMLButtonElement) return;
    event.preventDefault();
    pick(ref);
  });
}
