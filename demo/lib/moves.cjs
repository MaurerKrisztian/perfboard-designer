// Moves the demo's scenes share: slow camera drags, zooming at a hole, switching boards on camera, the
// full-window 3D viewer, a file dropped on the page.
const fs = require("fs");
const path = require("path");
const { REPO } = require("../../tools/demo-video/director.cjs");
const ov = require("./overlays.cjs");

const readExample = (file) => JSON.parse(fs.readFileSync(path.join(REPO, file), "utf8"));

/** Drags with `button` from `from` to `to` ({x, y}) evenly over `ms`, a step a frame: a steady turn. */
async function slowDrag(page, from, to, ms, button = "left") {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down({ button });
  const steps = Math.max(1, Math.round(ms / 33));
  const start = Date.now();
  for (let i = 1; i <= steps; i++) {
    // Eased at both ends, so the turn starts and stops gently.
    const t = i / steps;
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.mouse.move(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    const due = start + (ms * i) / steps;
    const left = due - Date.now();
    if (left > 0) await page.waitForTimeout(left);
  }
  await page.mouse.up({ button });
}

/** Turns the wheel `ticks` times over the point {x, y}: up (closer) for a positive count. */
async function wheelAt(page, at, ticks, pause = 90, delta = 100) {
  await page.mouse.move(at.x, at.y);
  for (let i = 0; i < Math.abs(ticks); i++) {
    await page.mouse.wheel(0, ticks > 0 ? -delta : delta);
    await page.waitForTimeout(pause);
  }
}

/** Glides to hole [c, r] and zooms in round it, `ticks` wheel turns. */
async function zoomAtHole(d, [c, r], ticks, pause = 200) {
  const at = await d.hole(c, r);
  await d.glideTo(at.x, at.y, 16);
  await wheelAt(d.page, at, ticks, pause);
  await d.wait(250);
}

/**
 * Opens `file` (a project object, or a path in the repo) on camera, as a share link opens it: the same
 * page, no reload (the recorder takes any other page load for the dev server reloading). Waits for
 * the board to have `parts` parts.
 */
async function switchBoard(d, name, file) {
  const project = typeof file === "string" ? readExample(file) : file;
  const parts =
    (project.placedIcs?.length ?? 0) +
    (project.placedStandardComponents?.length ?? 0) +
    (project.placedAdvancedComponents?.length ?? 0);
  d.opening = true;
  try {
    await d.page.evaluate(
      ([name, json]) => {
        location.hash = `name=${encodeURIComponent(name)}&json=${encodeURIComponent(json)}`;
      },
      [name, JSON.stringify(project)]
    );
    await d.page.waitForFunction(
      ([name, parts]) => window.__perfboard.projectName() === name && window.__perfboard.parts().length === parts,
      [name, parts]
    );
    await d.settled();
  } finally {
    d.opening = false;
  }
}

/**
 * Drags part `ref` by its body until its pin `label` ("K", or a pin's number) is in hole `to`: a move by
 * the two holes' distance on screen, then small corrections, checking where the pin is, until it's there.
 * On the 3D board a dragged part follows the level it was grabbed at, above the board, so a distance on
 * screen isn't quite the same distance on the board.
 */
async function dragPartTo(d, ref, label, to) {
  const { page } = d;
  const hole = (c, r) => page.evaluate(([c, r]) => window.__perfboard.holeToScreen(c, r), [c, r]);
  const pin = () =>
    page.evaluate(
      ([ref, label]) =>
        window.__perfboard
          .parts()
          .find((p) => p.ref === ref)
          ?.pins.find((p) => (p.label ?? String(p.pin)) === label)?.at,
      [ref, label]
    );
  const from = await pin();
  const grab = await page.evaluate((ref) => window.__perfboard.partToScreen(ref), ref);
  await d.glideTo(grab.x, grab.y, 14);
  await page.mouse.down();
  await d.wait(150);
  const [a, b] = [await hole(...from), await hole(...to)];
  let at = { x: grab.x + b.x - a.x, y: grab.y + b.y - a.y };
  await page.mouse.move(at.x, at.y, { steps: 28 });
  for (let i = 0; i < 8; i++) {
    await d.wait(120);
    const now = await pin();
    if (now[0] === to[0] && now[1] === to[1]) break;
    const [o, c, r] = [await hole(...now), await hole(now[0] + 1, now[1]), await hole(now[0], now[1] + 1)];
    const [dc, dr] = [to[0] - now[0], to[1] - now[1]];
    at = { x: at.x + dc * (c.x - o.x) + dr * (r.x - o.x), y: at.y + dc * (c.y - o.y) + dr * (r.y - o.y) };
    await page.mouse.move(at.x, at.y, { steps: 10 });
  }
  await d.wait(250);
  await page.mouse.up();
  await d.wait(350);
  const landed = await pin();
  if (landed[0] !== to[0] || landed[1] !== to[1]) throw new Error(`${ref}.${label} ended in [${landed}], not [${to}]`);
}

/** Opens View › 3D Viewer (Full Window) and waits for its board. */
async function openViewer(d) {
  await d.page.click(".menu-trigger:has-text('View')");
  await d.page.click(".menu-panel button:has-text('3D Viewer')");
  await d.page.waitForSelector(".viewer3d-canvas-host canvas");
  await d.wait(1800);
}

/** The full-window viewer with its bars hidden (`clean`) or shown: for a title over the board alone. */
function cleanViewer(page, clean) {
  return page.evaluate((clean) => {
    let style = document.getElementById("demoCleanViewer");
    if (!style) {
      style = document.createElement("style");
      style.id = "demoCleanViewer";
      document.head.appendChild(style);
    }
    style.textContent = clean
      ? ".viewer3d-toolbar, .viewer3d-dock, .viewer3d-hint { opacity: 0 !important; transition: opacity .6s; }"
      : ".viewer3d-toolbar, .viewer3d-dock, .viewer3d-hint { transition: opacity .6s; }";
  }, clean);
}

/** Scrolls the page by `dy` CSS pixels over `ms`, eased. */
async function smoothScroll(page, dy, ms) {
  await page.evaluate(
    ([dy, ms]) =>
      new Promise((done) => {
        const from = scrollY;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / ms);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          scrollTo(0, from + dy * e);
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [dy, ms]
  );
}

/** Scrolls the element `selector` by `dy` CSS pixels over `ms`, eased: a dialog's body, a panel. */
async function scrollWithin(page, selector, dy, ms) {
  await page.locator(selector).first().evaluate(
    (el, [dy, ms]) =>
      new Promise((done) => {
        const from = el.scrollTop;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / ms);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          el.scrollTop = from + dy * e;
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [dy, ms]
  );
}

/**
 * Drags a file in from the desktop and drops it on the page: the file `name` holding `text`, its icon
 * under the cursor (overlays.cjs's file), carried from `from` to `to` ({x, y} in page pixels) over `ms`,
 * held there `hold` ms while the page shows what dropping it will do, then dropped. The page is told a
 * file is being dragged over it all the way, as a browser tells it, with no mouse moves meanwhile (one
 * would mean the drag was over), so the cursor and the icon are moved in the page; the real pointer is
 * put where it was dropped afterwards. Glide the cursor to `from` first.
 */
async function dropFile(d, { name, text, from, to, ms = 1500, hold = 1200 }) {
  const { page } = d;
  await ov.file(page, name, from);
  await page.evaluate(
    ([name, text, from, to, ms]) =>
      new Promise((done) => {
        const drag = new DataTransfer();
        drag.items.add(new File([text], name, { type: "text/plain" }));
        window.__demoDrag = drag;
        const send = (type, x, y) =>
          window.dispatchEvent(new DragEvent(type, { dataTransfer: drag, bubbles: true, cancelable: true, clientX: x, clientY: y }));
        const moved = [document.getElementById("demoCursor"), document.getElementById("demoFile")].filter(Boolean);
        send("dragenter", from.x, from.y);
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / ms);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const [x, y] = [from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e];
          for (const el of moved) {
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
          }
          send("dragover", x, y);
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [name, text, from, to, ms]
  );
  await d.wait(hold);
  await ov.unfile(page);
  await page.evaluate(
    ([x, y]) =>
      window.dispatchEvent(new DragEvent("drop", { dataTransfer: window.__demoDrag, bubbles: true, cancelable: true, clientX: x, clientY: y })),
    [to.x, to.y]
  );
  await page.mouse.move(to.x, to.y);
}

/** The middle of the 3D viewer's canvas, or of the editor's 3D board. */
async function canvasMiddle(page, selector = ".viewer3d-canvas-host canvas") {
  const box = await page.locator(selector).boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

module.exports = {
  readExample,
  smoothScroll,
  scrollWithin,
  slowDrag,
  wheelAt,
  zoomAtHole,
  switchBoard,
  dragPartTo,
  dropFile,
  openViewer,
  cleanViewer,
  canvasMiddle,
};
