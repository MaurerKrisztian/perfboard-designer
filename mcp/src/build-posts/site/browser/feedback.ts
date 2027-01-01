import type {Boxes} from "../../../../../src/build-page/inspect";

type Point = [number, number];
const label = (key: string) => key.replace(/^wire:/, "Wire ");

// Use the coordinates of the rendered board, including its overhang. A wire is hit along its
// segments, not anywhere inside the rectangle enclosing its bends.
function nearest(boxes: Boxes, paths: Point[][], x: number, y: number, width: number, height: number) {
  let distance = 9, hit = "";
  paths.forEach((path, i) => path.slice(1).forEach(([a, b], j) => {
    const [u, v] = path[j];
    const dx = (a - u) * width, dy = (b - v) * height;
    const px = x - u * width, py = y - v * height;
    const along = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
    const gap = Math.hypot(px - along * dx, py - along * dy);
    if (gap < distance) {
      distance = gap;
      hit = "wire:" + (i + 1);
    }
  }));
  let size = Infinity;
  for (const [ref, [left, top, w, h]] of Object.entries(boxes)) {
    if (x < left * width || x > (left + w) * width || y < top * height || y > (top + h) * height) continue;
    if (w * h < size) {
      size = w * h;
      hit = ref;
    }
  }
  return hit;
}

export function commentTools(section: HTMLElement, list: HTMLElement, room: HTMLElement, boxes: Boxes, paths: Point[][],
  toast: (words: string) => void) {
  const toolbar = document.querySelector<HTMLElement>("[data-pin-tools]");
  const pick = toolbar?.querySelector<HTMLButtonElement>("[data-pick]");
  const options = toolbar?.querySelector<HTMLSelectElement>("[data-pin-options]");
  const frame = document.querySelector<HTMLElement>(".view-frame");
  const made = document.querySelector<HTMLElement>("[data-made]");
  const layout = () => document.querySelector<HTMLButtonElement>("[data-view]")?.click();
  let replyTo = "", name = "", pin = "", pending = false, confirm = false;
  const choosing = (active: boolean) => {
    pick?.setAttribute("aria-pressed", String(active));
    const tip = toolbar?.querySelector<HTMLElement>("[data-pick-tip]");
    if (tip) tip.hidden = !active;
    frame?.classList.toggle("picking", active);
    if (active) layout();
  };
  function mark(key: string) {
    frame?.querySelector(".pin-highlight")?.remove();
    if (!frame || !key) return;
    layout();
    const box = boxes[key];
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("pin-highlight");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    const shape = document.createElementNS(svg.namespaceURI, box ? "rect" : "polyline");
    if (box) ["x", "y", "width", "height"].forEach((attr, i) => shape.setAttribute(attr, String(box[i])));
    else shape.setAttribute("points", paths[Number(key.slice(5)) - 1]?.join(" ") ?? "");
    svg.append(shape);
    frame.append(svg);
  }
  function context() {
    const info = room.querySelector<HTMLElement>("[data-context]");
    if (!info) return;
    info.hidden = !pin && !replyTo;
    info.querySelector("span")!.textContent = [replyTo && "Reply to " + name, pin && "Pinned to " + label(pin)].filter(Boolean).join(" · ");
  }
  const check = () => room.querySelector<HTMLInputElement>("[name=made]");
  const offer = () => {
    const text = room.querySelector("textarea");
    if (text) {
      text.required = !check()?.checked;
      text.placeholder = text.required ? "Write a comment…" : "Optional details or photos of your build";
    }
  };
  function focus() {
    const text = room.querySelector("textarea");
    if (!text) {
      room.scrollIntoView({block: "center"});
      room.querySelector<HTMLElement>("[data-sign-in]")?.focus({preventScroll: true});
      return;
    }
    pending = false;
    const box = check();
    if (box && confirm) box.checked = true;
    confirm = false;
    context();
    offer();
    room.scrollIntoView({block: "center"});
    text.focus({preventScroll: true});
  }
  function clear() {
    replyTo = pin = name = "";
    confirm = pending = false;
    if (options) options.value = "";
    mark("");
    context();
  }
  function refresh() {
    const enabled = !!room.querySelector("form, [data-sign-in]");
    if (toolbar) toolbar.hidden = !enabled;
    if (made) made.hidden = !enabled || (!check() && !!room.querySelector("form"));
    for (const button of list.querySelectorAll<HTMLElement>("[data-reply]")) button.hidden = !enabled;
    context();
    offer();
    if (pending) focus();
  }
  function activate(load: () => Promise<void>) {
    const compose = () => {
      pending = true;
      if (!room.children.length) void load();
      else focus();
    };
    if (toolbar) toolbar.hidden = false;
    for (const key of [...Object.keys(boxes), ...paths.map((_, i) => "wire:" + (i + 1))]) options?.add(new Option(label(key), key));
    pick?.addEventListener("click", () => choosing(pick.getAttribute("aria-pressed") !== "true"));
    const select = (key: string) => {
      if (!key) return toast("Pick a part or wire, or use the list.");
      choosing(false);
      if (options) options.value = key;
      pin = key;
      mark(pin);
      compose();
    };
    options?.addEventListener("change", () => select(options.value));
    frame?.addEventListener("click", event => {
      if (pick?.getAttribute("aria-pressed") !== "true") return;
      event.stopPropagation();
      event.preventDefault();
      const rect = frame.getBoundingClientRect();
      select(nearest(boxes, paths, event.clientX - rect.left, event.clientY - rect.top, rect.width / 100, rect.height / 100));
    });
    made?.addEventListener("click", event => {
      event.preventDefault();
      confirm = true;
      compose();
    });
    list.addEventListener("click", event => {
      const target = event.target instanceof Element ? event.target : undefined;
      const link = target?.closest<HTMLElement>("[data-pin-link]");
      if (link) {
        mark(link.dataset.pinLink!);
        frame?.scrollIntoView({block: "center"});
      }
      const comment = target?.closest<HTMLElement>("[data-comment]");
      if (target?.closest("[data-reply]") && comment) {
        replyTo = comment.dataset.comment!;
        name = comment.dataset.name!;
        compose();
      }
    });
    room.addEventListener("change", offer);
    section.addEventListener("click", event => {
      if (event.target instanceof Element && event.target.closest("[data-clear-context]")) clear();
    });
  }
  return {activate, clear, refresh, fields: () => ({replyTo, pin, made: !!check()?.checked})};
}
