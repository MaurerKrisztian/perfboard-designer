// What this video's scenes share: who's signed in, the builds site on camera, typing, a name by the pointer.
// (Not a scene: make.cjs films only files named NN-name.cjs.)
const site = require("./site.cjs");
const { zoomable } = require("../../../lib/camera.cjs");
const { boardAlone } = require("../../05-circuit-simulator/scenes/sim.cjs");

const options = { size: "1440x810", scale: 4 / 3, fps: 30, crf: 16, endsOnTime: true };

/** Before the scene's first page: lets the overlays draw on the builds site too, and signs `who` in on both. */
async function ready(d, who, { camera = true } = {}) {
  const { page } = d;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setBypassCSP", { enabled: true });
  if (camera) await zoomable(d);
  // The camera keeps the editor's page from scrolling; the builds site's has to.
  await page.addInitScript((editor) => {
    if (location.origin === editor) return;
    addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = "html:root { overflow: visible !important; } html body { overflow: visible !important; height: auto !important; }";
      document.head.appendChild(style);
    });
  }, site.EDITOR);
  // No red lines under part names as they're typed.
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => (document.documentElement.spellcheck = false)));
  await be(d, who);
}

/** Signs the browser in as somebody else, or out. */
async function be(d, who) {
  await site.be(d.page, who);
  await d.page.addInitScript(
    ([user, editor]) => {
      if (location.origin !== editor) return;
      if (user) localStorage.setItem("account_user", JSON.stringify(user));
      else localStorage.removeItem("account_user");
    },
    [who && { email: site.identity(who).email, name: site.NAMES[who], emails: { news: false, deals: false, at: 1 } }, site.EDITOR]
  );
}

/** Goes to a page (of either site) without the recorder taking it for a reload. */
async function go(d, url) {
  d.opening = true;
  try {
    await d.page.goto(url);
    await d.page.waitForLoadState("load");
  } finally {
    d.opening = false;
  }
}

/** The editor, ready, on whatever it opened. */
async function editorReady(d) {
  await d.page.waitForFunction(() => document.documentElement.dataset.editorReady === "true" && window.__perfboard);
  await d.page.evaluate(() => window.__perfboard.settled());
}

/** The id of the project that's open (Sam's account brings others of its name along from scenes filmed before). */
const projectId = (d) => d.page.evaluate(() => localStorage.getItem("current-project"));

/** Glides to an element and clicks it as a hand does. */
async function press(d, target, steps = 22) {
  const el = typeof target === "string" ? d.page.locator(target).first() : target;
  await d.glideToElement(el, steps);
  await d.wait(160);
  await d.page.mouse.down();
  await d.wait(60);
  await d.page.mouse.up();
}

/** Types into a field that has the cursor, in `ms` whatever the page does meanwhile. */
async function type(d, text, ms) {
  const began = d.elapsed();
  for (let typed = 0; typed < text.length; ) {
    const due = Math.min(text.length, Math.max(typed + 1, Math.ceil(((d.elapsed() - began) / ms) * text.length)));
    await d.page.keyboard.insertText(text.slice(typed, due));
    typed = due;
    await d.wait(28);
  }
}

/**
 * Moves in on a place {x, y} of the open dialog (as it lies without this), or with no scale back out. The editor's
 * camera (lib/camera.cjs) can't: a dialog is over the page it scales. Everything in it stays clickable where it's seen.
 */
async function lookAt(d, x = 720, y = 405, scale = 1, ms = 700) {
  await d.page.evaluate(
    ([x, y, scale, ms]) => {
      const dialog = [...document.querySelectorAll(".modal-card")].pop();
      // (Its own opening moves it too.)
      dialog.style.animation = "none";
      if (!dialog.style.transformOrigin) {
        const box = dialog.getBoundingClientRect();
        dialog.style.transformOrigin = `${-box.left}px ${-box.top}px`;
        dialog.style.transform = "translate(0px, 0px) scale(1)";
        dialog.getBoundingClientRect();
      }
      const shift = (at, size) => Math.min(0, Math.max(size * (1 - scale), size / 2 - at * scale));
      dialog.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.2,1)`;
      dialog.style.transform = `translate(${shift(x, innerWidth)}px, ${shift(y, innerHeight)}px) scale(${scale})`;
    },
    [x, y, scale, ms]
  );
  await d.wait(ms + 40);
}

/** Scrolls the page (or `box`, a selector in it) until `target`'s top is `at` px from the window's top, in `ms`. */
async function scrollTo(d, target, { at = 110, ms = 900, box, within } = {}) {
  const el = typeof target === "string" ? d.page.locator(target).first() : target;
  await el.evaluate(
    (el, { at, ms, box }) =>
      new Promise((done) => {
        const room = box ? el.closest(box) : document.scrollingElement;
        const from = room.scrollTop;
        // What's moved in on scrolls further than it's seen to.
        const seen = box ? room.getBoundingClientRect().width / room.offsetWidth : 1;
        const to = Math.max(0, Math.min(room.scrollHeight - room.clientHeight, from + (el.getBoundingClientRect().top - at) / seen));
        const began = performance.now();
        room.style.scrollBehavior = "auto";
        const step = () => {
          const t = Math.min(1, (performance.now() - began) / ms);
          room.scrollTop = from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    { at, ms, box }
  );
}

/** Scrolls whatever `target` is in, in `ms`, until its foot shows, `room` px over the scrolled box's own. */
const toFoot = (d, target, { ms = 900, room = 70 } = {}) =>
  d.page.locator(target).evaluate(
    (el, { ms, room }) =>
      new Promise((done) => {
        let box = el.parentElement;
        while (box.scrollHeight <= box.clientHeight + 1 || getComputedStyle(box).overflowY === "visible") box = box.parentElement;
        const from = box.scrollTop;
        const to = Math.min(box.scrollHeight - box.clientHeight, from + el.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + room);
        const began = performance.now();
        const step = () => {
          const t = Math.min(1, (performance.now() - began) / ms);
          box.scrollTop = from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        step();
      }),
    { ms, room }
  );

/** Moves in on a place of a builds page: `main` scaled about {x, y} (as seen), the rest left as it is. */
const closer = (d, { x, y, scale = 1, ms = 900 } = {}) =>
  d.page.evaluate(
    ([x, y, scale, ms]) => {
      const main = document.querySelector("main");
      if (scale !== 1) {
        main.style.transition = "none";
        const box = main.getBoundingClientRect();
        main.style.transformOrigin = `${x - box.left}px ${y - box.top}px`;
        document.documentElement.style.overflowX = "clip";
        main.getBoundingClientRect();
      }
      main.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.2,1)`;
      main.style.transform = scale === 1 ? "" : `scale(${scale})`;
    },
    [x, y, scale, ms]
  );

/** A name beside the pointer, for whose hand it is: on every page from now on, until it's "". */
const hand = (d, name, color = "#7cc4ff") =>
  d.page.evaluate(
    ([name, color]) => {
      let tag = document.getElementById("demoHand");
      if (!tag) {
        tag = document.createElement("div");
        tag.id = "demoHand";
        document.body.appendChild(tag);
        addEventListener(
          "mousemove",
          (e) => {
            tag.style.left = `${e.clientX + 14}px`;
            tag.style.top = `${e.clientY + 14}px`;
          },
          true
        );
      }
      tag.textContent = name;
      const dot = document.getElementById("demoCursor").style;
      dot.background = name ? `${color}aa` : "";
      tag.style.cssText =
        `position:fixed;z-index:99999;pointer-events:none;left:${parseFloat(dot.left) + 14}px;top:${parseFloat(dot.top) + 14}px;` +
        `background:${color};color:#06121c;font:700 15px Barlow,system-ui,sans-serif;padding:3px 10px 4px;border-radius:4px 12px 12px 12px;` +
        `display:${name ? "block" : "none"}`;
    },
    [name, color]
  );

/** The local site's address on screen, as the real one's. */
const realAddress = (d) =>
  d.page.evaluate(() => {
    const swap = (root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode())
        if (/localhost:\d+/.test(node.data)) node.data = node.data.replace(/(https?:\/\/)?localhost:8797\/builds/g, "$1builds.perfboarddesigner.com");
      for (const el of root.querySelectorAll?.("input") ?? [])
        if (/localhost:8797/.test(el.value)) el.value = el.value.replace(/localhost:8797\/builds/, "builds.perfboarddesigner.com").replace("http:", "https:");
    };
    swap(document.body);
    new MutationObserver(() => swap(document.body)).observe(document.body, { childList: true, subtree: true });
  });

/** The running board alone in 3D, the heart upright: from above, tilted back by `tilt` px of dragging, `closer` steps in and
 * `down` px lower in the picture, as the heart is at the board's top. */
async function upright(d, { tilt = 100, closer = 2, down = 95 } = {}) {
  const { page } = d;
  const mid = await boardAlone(d, 0);
  // (Its button is hidden by now, with everything else beside the board.)
  await page.evaluate(() => document.querySelector(".board3d-dock [data-view=top]").click());
  await d.wait(1200);
  await page.mouse.move(mid.x, mid.y);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(mid.x, mid.y - tilt, { steps: 14 });
  await page.mouse.up({ button: "right" });
  await page.mouse.move(mid.x, mid.y);
  for (let i = 0; i < closer; i++) {
    await page.mouse.wheel(0, -120);
    await d.wait(160);
  }
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(mid.x, mid.y + down, { steps: 10 });
  await page.mouse.up({ button: "middle" });
  // Off the board, so no part's name shows.
  await page.mouse.move(60, 500);
  await d.wait(900);
  return mid;
}

module.exports = { site, options, ready, be, go, editorReady, projectId, press, type, lookAt, scrollTo, toFoot, closer, hand, realAddress, upright };
