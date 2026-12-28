// What the demo draws over the editor while it's filmed: the title cards, a label for each chapter, a
// keycap for a shortcut, the fast-forward badge, a file dragged in. Drawn in the editor's own look (its tokens from
// src/style.css, its Barlow), as HTML the page shows on top of everything, never taking a click.

const STYLE = `
#demoStage { position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; font-family: Barlow, system-ui, sans-serif; color: #edf2ec; }
#demoStage * { box-sizing: border-box; }
.demo-mark { flex: none; }
.demo-mark .c { fill: #d08c4c; }
.demo-mark .s { fill: none; stroke: #f6d2a8; stroke-width: 1.6; stroke-linecap: round; opacity: .8; }
.demo-mark .h { fill: #101b17; }

.demo-shade { position: absolute; inset: 0; opacity: 0; transition: opacity 1s ease; }
.demo-shade.is-on { opacity: 1; }
.demo-shade.top { background: linear-gradient(180deg, rgba(11,20,17,.94) 0%, rgba(11,20,17,.82) 26%, rgba(11,20,17,0) 52%); }
.demo-shade.full { background: radial-gradient(ellipse at 50% 46%, rgba(11,20,17,.42) 0%, rgba(11,20,17,.78) 62%, rgba(11,20,17,.94) 100%); }
.demo-shade.black { background: #0b1411; transition-duration: .6s; }

.demo-card { position: absolute; opacity: 0; transform: translateY(-14px); transition: opacity .8s ease, transform 1s cubic-bezier(.2,.8,.2,1); }
.demo-card.is-on { opacity: 1; transform: none; }
.demo-card.top { left: 64px; top: 54px; }
.demo-card.center { left: 0; right: 0; top: 50%; transform: translateY(-40%); text-align: center; }
.demo-card.center.is-on { transform: translateY(-50%); }
.demo-row { display: flex; align-items: center; gap: 20px; }
.demo-card.center .demo-row { justify-content: center; }
.demo-card h1 { margin: 0; font-size: 64px; line-height: 1; font-weight: 700; letter-spacing: .005em; }
.demo-card p { margin: 16px 0 0; font-size: 25px; line-height: 1.3; font-weight: 500; color: #a5b4ab; }
.demo-card.top p, .demo-card.top .demo-tags { margin-left: 84px; }
.demo-card .demo-url { margin-top: 22px; font-size: 34px; font-weight: 600; color: #eaa96a; letter-spacing: .01em; }
.demo-tags { display: flex; gap: 10px; margin-top: 20px; }
.demo-card.center .demo-tags { justify-content: center; }
.demo-tag { padding: 6px 14px; border-radius: 999px; border: 1px solid rgba(208,140,76,.5); background: rgba(208,140,76,.14);
  color: #eaa96a; font-size: 17px; font-weight: 600; opacity: 0; transform: translateY(8px); transition: opacity .5s ease, transform .6s cubic-bezier(.2,.8,.2,1); }
.demo-card.is-on:not(.tags-later) .demo-tag, .demo-card.tags-on .demo-tag { opacity: 1; transform: none; }

.demo-chapter { position: absolute; left: 80px; bottom: 46px; display: flex; align-items: stretch; border-radius: 10px; overflow: hidden;
  background: rgba(16,27,23,.96); border: 1px solid #2c4038; box-shadow: 0 12px 32px rgba(0,0,0,.5);
  opacity: 0; transform: translateX(-36px); transition: opacity .45s ease, transform .7s cubic-bezier(.2,.8,.2,1); }
.demo-chapter.is-on { opacity: 1; transform: none; }
.demo-chapter.at-edge { left: 22px; }
.demo-chapter-num { background: #d08c4c; color: #1f1206; font-weight: 700; font-size: 20px; padding: 0 14px; display: flex; align-items: center; }
.demo-chapter-text { padding: 9px 18px 10px 14px; }
.demo-chapter-title { font-size: 23px; font-weight: 600; line-height: 1.15; }
.demo-chapter-sub { font-size: 15px; font-weight: 500; color: #a5b4ab; margin-top: 2px; }

.demo-keys { position: absolute; left: 534px; bottom: 74px; transform: translate(-50%, 10px); display: flex; gap: 10px; align-items: center;
  opacity: 0; transition: opacity .25s ease, transform .35s cubic-bezier(.2,.8,.2,1); }
.demo-keys.is-on { opacity: 1; transform: translate(-50%, 0); }
.demo-key { min-width: 46px; height: 46px; padding: 0 14px; border-radius: 9px; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(180deg, #1e3029, #16241f); border: 1px solid #3a5248; border-bottom-width: 4px; font-size: 22px; font-weight: 700;
  box-shadow: 0 10px 24px rgba(0,0,0,.45); }
.demo-key-label { font-size: 18px; font-weight: 600; color: #edf2ec; background: rgba(16,27,23,.94); border: 1px solid #2c4038; border-radius: 8px; padding: 8px 12px; }

.demo-fast { position: absolute; right: 296px; top: 108px; display: flex; align-items: center; gap: 10px; padding: 8px 16px 8px 12px; border-radius: 999px;
  background: #d08c4c; color: #1f1206; font-size: 22px; font-weight: 700; box-shadow: 0 10px 28px rgba(0,0,0,.45);
  opacity: 0; transform: scale(.8); transition: opacity .3s ease, transform .4s cubic-bezier(.2,1.4,.4,1); }
.demo-fast.is-on { opacity: 1; transform: none; }
.demo-fast svg { width: 26px; height: 26px; fill: #1f1206; }

.demo-pill { position: absolute; padding: 8px 16px; border-radius: 999px; background: rgba(16,27,23,.96); border: 1px solid #2c4038; font-size: 19px;
  font-weight: 600; white-space: nowrap; box-shadow: 0 10px 26px rgba(0,0,0,.45); opacity: 0; transform: translate(-50%, 8px);
  transition: opacity .35s ease, transform .45s cubic-bezier(.2,.8,.2,1), border-color .3s ease, color .3s ease; }
.demo-pill.is-on { opacity: 1; transform: translate(-50%, 0); }
.demo-pill.good { border-color: #3fae7c; color: #7fe3b4; }
.demo-pill.bad { border-color: #d9634f; color: #ff9c8a; }
.demo-pill.music { color: #eaa96a; border-color: rgba(208,140,76,.6); }

.demo-file { position: absolute; display: flex; flex-direction: column; align-items: center; gap: 5px; transform: translate(6px, 8px) scale(.85);
  transform-origin: 0 0; opacity: 0; transition: opacity .25s ease, transform .3s cubic-bezier(.2,.8,.2,1); }
.demo-file.is-on { opacity: .95; transform: translate(6px, 8px); }
.demo-file svg { width: 42px; height: 52px; filter: drop-shadow(0 8px 14px rgba(0,0,0,.5)); }
.demo-file-name { font-size: 14px; font-weight: 600; color: #edf2ec; background: rgba(16,27,23,.94); border: 1px solid #2c4038;
  border-radius: 6px; padding: 3px 9px; white-space: nowrap; box-shadow: 0 8px 20px rgba(0,0,0,.4); }
`;

const MARK = (size) =>
  `<svg class="demo-mark" width="${size}" height="${size}" viewBox="0 0 28 28" aria-hidden="true">` +
  `<circle cx="14" cy="14" r="11" class="c"/><path d="M6.5 10.5a8.5 8.5 0 0 1 6-5.6" class="s"/><circle cx="14" cy="14" r="4.5" class="h"/></svg>`;

const FAST =
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5v13a1 1 0 0 0 1.6.8L13 13v5.5a1 1 0 0 0 1.6.8l8.4-6.5a1 1 0 0 0 0-1.6l-8.4-6.5A1 1 0 0 0 13 5.5V11L4.6 4.7A1 1 0 0 0 3 5.5z"/></svg>`;

// A file's icon, as a file manager drags one: a sheet with a folded corner and its type on a band.
const FILE = (type) =>
  `<svg viewBox="0 0 42 52" aria-hidden="true"><path d="M4 1h23l14 14v34a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="#e8ede9"/>` +
  `<path d="M27 1v12a2 2 0 0 0 2 2h12z" fill="#b9c4bc"/><rect x="0" y="28" width="32" height="14" rx="2" fill="#d08c4c"/>` +
  `<text x="16" y="38.5" text-anchor="middle" font-family="Barlow, system-ui, sans-serif" font-size="10" font-weight="700" fill="#1f1206">${type}</text></svg>`;

// Runs `fn(arg)` in the page with the stage (and its styles) in place.
function onStage(page, fn, arg) {
  return page.evaluate(
    ([style, body, a]) => {
      let stage = document.getElementById("demoStage");
      if (!stage) {
        const css = document.createElement("style");
        css.textContent = style;
        document.head.appendChild(css);
        stage = document.createElement("div");
        stage.id = "demoStage";
        document.body.appendChild(stage);
      }
      // eslint-disable-next-line no-new-func
      return new Function("stage", "arg", body)(stage, a);
    },
    [STYLE, `return (${fn.toString()})(stage, arg);`, arg]
  );
}

// Adds an element of `html` with `id` to the stage (or takes the one there), then turns it on in the next
// frame, so its transition plays.
function show(page, id, className, html) {
  return onStage(
    page,
    (stage, { id, className, html }) => {
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement("div");
        el.id = id;
        stage.appendChild(el);
      }
      el.className = className;
      el.innerHTML = html;
      el.getBoundingClientRect();
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-on")));
    },
    { id, className, html }
  );
}

function hide(page, id) {
  return onStage(page, (_stage, id) => document.getElementById(id)?.classList.remove("is-on"), id);
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const tags = (list = []) =>
  list.length
    ? `<div class="demo-tags">${list
        .map((t, i) => `<span class="demo-tag" style="transition-delay:${0.45 + i * 0.12}s">${esc(t)}</span>`)
        .join("")}</div>`
    : "";

module.exports = {
  /** The shade behind a title card: "top" (a band down from the top), "full" (all round) or "black". */
  shade: (page, kind) => show(page, `demoShade-${kind}`, `demo-shade ${kind}`, ""),
  unshade: (page, kind) => hide(page, `demoShade-${kind}`),

  /** A title card: the mark and `title`, a line under it, tags (now, or at `showTags` if `tagsLater`), a link. */
  title(page, { place = "top", title, line, tagList, url, tagsLater = false }) {
    return show(
      page,
      "demoTitle",
      `demo-card ${place}${tagsLater ? " tags-later" : ""}`,
      `<div class="demo-row">${MARK(place === "top" ? 64 : 72)}<h1>${esc(title)}</h1></div>` +
        (line ? `<p>${esc(line)}</p>` : "") +
        tags(tagList) +
        (url ? `<div class="demo-url">${esc(url)}</div>` : "")
    );
  },
  untitle: (page) => hide(page, "demoTitle"),
  showTags: (page) => onStage(page, () => document.getElementById("demoTitle")?.classList.add("tags-on")),

  /**
   * The chapter's label, bottom left of the board (or of the page, `atEdge`, where there's no tool
   * rail): its number, title and a few words more.
   */
  chapter: (page, num, title, sub, { atEdge = false } = {}) =>
    show(
      page,
      "demoChapter",
      `demo-chapter${atEdge ? " at-edge" : ""}`,
      `<div class="demo-chapter-num">${String(num).padStart(2, "0")}</div>` +
        `<div class="demo-chapter-text"><div class="demo-chapter-title">${esc(title)}</div>` +
        (sub ? `<div class="demo-chapter-sub">${esc(sub)}</div>` : "") +
        `</div>`
    ),
  unchapter: (page) => hide(page, "demoChapter"),

  /** Keycaps for a shortcut (["Ctrl", "Z"]) and what it does, bottom middle, until `unkeys`. */
  keys: (page, caps, label) =>
    show(
      page,
      "demoKeys",
      "demo-keys",
      caps.map((k) => `<span class="demo-key">${esc(k)}</span>`).join("") +
        (label ? `<span class="demo-key-label">${esc(label)}</span>` : "")
    ),
  unkeys: (page) => hide(page, "demoKeys"),

  /** A short label over the picture, its middle at {x, y}: `tone` "good", "bad" or "music" colours it. */
  pill: async (page, id, text, { x, y, tone = "" }) => {
    await onStage(page, (stage, { id, x, y }) => {
      const el = document.getElementById(id) ?? stage.appendChild(Object.assign(document.createElement("div"), { id }));
      Object.assign(el.style, { left: `${x}px`, top: `${y}px` });
    }, { id, x, y });
    await show(page, id, `demo-pill ${tone}`, esc(text));
  },
  unpill: (page, id) => hide(page, id),

  /** The fast-forward badge, top right. */
  fast: (page, text) => show(page, "demoFast", "demo-fast", `${FAST}<span>${esc(text)}</span>`),
  unfast: (page) => hide(page, "demoFast"),

  /**
   * A file being dragged in from the desktop: its icon and `name` just below and right of the cursor at
   * {x, y}, as a drag image. moves.cjs's dropFile carries it along and drops it.
   */
  file: (page, name, at) =>
    onStage(
      page,
      (stage, { html, at }) => {
        let el = document.getElementById("demoFile");
        if (!el) {
          el = document.createElement("div");
          el.id = "demoFile";
          stage.appendChild(el);
        }
        el.className = "demo-file";
        el.innerHTML = html;
        el.style.left = `${at.x}px`;
        el.style.top = `${at.y}px`;
        el.getBoundingClientRect();
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-on")));
      },
      { html: FILE(esc(name.split(".").pop().toUpperCase())) + `<span class="demo-file-name">${esc(name)}</span>`, at }
    ),
  unfile: (page) => hide(page, "demoFile"),

  // Keep the controls readable underneath the cursor. Mark each mouse press
  // with a short expanding ring, including the beginning of a drag.
  clickHints: (page) => page.evaluate(() => {
    const cursor = document.getElementById("demoCursor");
    cursor.style.cssText += ";width:14px;height:14px;background:#ffbc4366;box-shadow:0 0 0 3px #ffb13e55";
    const style = document.createElement("style");
    style.textContent = `
      button:hover:not(:disabled) { outline: 2px solid #ffc16b; outline-offset: 2px; }
      #demoKeys { left: 178px; bottom: 88px; }
    `;
    document.head.appendChild(style);
    addEventListener("mousedown", ({clientX, clientY}) => {
      const ring = document.createElement("div");
      ring.style.cssText = "position:fixed;pointer-events:none;z-index:100000;border-radius:50%;" +
        "width:22px;height:22px;border:2px solid #ffc16b;box-shadow:0 0 6px #0006;" +
        `left:${clientX - 11}px;top:${clientY - 11}px`;
      document.body.appendChild(ring);
      ring.animate([{transform:"scale(.6)", opacity:1}, {transform:"scale(2.4)", opacity:0}],
        {duration:550, easing:"ease-out"}).onfinish = () => ring.remove();
    }, true);
  }),

  /** Hides the cursor dot the recorder draws, for shots nobody is pointing in. */
  cursor: (page, on) =>
    page.evaluate((on) => {
      const dot = document.getElementById("demoCursor");
      if (dot) dot.style.visibility = on ? "visible" : "hidden";
    }, on),
};
