// What this video's scenes share: the simulator tour's helpers, and the program editor's. (Not a scene.)
const sim = require("../../05-circuit-simulator/scenes/sim.cjs");
const projects = require("../projects.cjs");
const places = require("../places.json");

/** Presses Run and answers the simulator's notice, off camera or on it. */
async function run(d, { glide = 0, look = 700 } = {}) {
  const { page } = d;
  const button = page.locator(".program-run");
  if (glide) await d.glideToElement(button, glide);
  await button.click();
  const notice = page.locator(".simulation-notice button[value=run]");
  await notice.waitFor({ timeout: 1500 }).catch(() => {});
  if (!(await notice.count())) return;
  if (glide) {
    await d.wait(look);
    await d.glideToElement(notice, 18);
    await d.wait(150);
  }
  await notice.click();
}

const running = (d) => d.page.locator(".program-status.is-good", { hasText: "Running" }).waitFor({ timeout: 30000 });

/** Has the compiler and what these sketches need loaded, so they compile at once on camera. */
async function warm(d, project) {
  await d.open("Warming up", project);
  await d.page.keyboard.press("u");
  await d.page.waitForSelector("#programPanel .program-foot, .sketch-first");
  if (await d.page.locator(".sketch-first").count()) await d.page.click(".sketch-first");
  await d.page.locator(".program-status.is-good").waitFor({ timeout: 60000 });
}

/** Keeps the offer to slow down (a data line is always "too fast to see") off the picture. */
const calm = (d) => d.page.addStyleTag({ content: ".sim-mini-advice, .board3d-hint { display: none !important; }" });

/** Starts a board's own sketch off camera, with the program editor open beside it (or not). */
async function startWithCode(d, { code = true } = {}) {
  await sim.start(d);
  if (code) await d.page.keyboard.press("u");
  await calm(d);
  await d.wait(1500);
}

/** Where a part's middle is seen. */
const part = (d, ref) => d.page.evaluate((r) => window.__perfboard.partToScreen(r), ref);

/** Where a control is worked on the flat board: "M1.temperature" of the board `name` (places.json). */
const control = (d, name, id) => d.hole(...places[name][id]);

/** Turns the dial at `at`: `by` px to the right (or left, below 0), over `ms`. */
async function dial(d, at, by, ms, { glide = 18, keep = false } = {}) {
  if (glide) await d.glideTo(at.x, at.y, glide);
  await d.wait(150);
  const tip = await d.page.locator(".sim-tip").innerText({ timeout: 1000 }).catch(() => "nothing");
  if (!/Drag to turn/.test(tip)) throw new Error(`No dial at ${Math.round(at.x)}, ${Math.round(at.y)}: ${tip}`);
  await d.page.mouse.down();
  await drag(d, at, by, ms);
  if (!keep) await d.page.mouse.up();
}
async function drag(d, from, by, ms, start = 0) {
  const steps = Math.max(6, Math.round(ms / 33));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    await d.page.mouse.move(from.x + start + (by - start) * e, from.y);
    await d.wait(28);
  }
}

/** Moves the 3D board `by` px down the picture, and the pointer off it. */
async function lower(d, mid, by) {
  const from = { x: mid.x, y: 700 - by };
  await d.page.mouse.move(from.x, from.y);
  await d.page.mouse.down({ button: "middle" });
  await d.page.mouse.move(from.x, from.y + by, { steps: 10 });
  await d.page.mouse.up({ button: "middle" });
  await d.page.mouse.move(mid.x, 806);
  await d.wait(900);
}

/** Where some text in the sketch is on the page: {x, y, right}. */
const inCode = (d, line, text) =>
  d.page.evaluate(
    ([line, text]) => {
      const row = [...document.querySelectorAll("#programPanel .cm-line")].filter((el) => el.textContent.includes(line[0]))[line[1] ?? 0];
      if (!row) throw new Error(`No line ${line[0]}`);
      const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      const want = row.textContent.indexOf(text);
      let seen = 0;
      const range = document.createRange();
      let begun = false;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const end = seen + node.length;
        if (!begun && want < end) (range.setStart(node, want - seen), (begun = true));
        if (begun && want + text.length <= end) {
          range.setEnd(node, want + text.length - seen);
          break;
        }
        seen = end;
      }
      const box = range.getBoundingClientRect();
      const seenBox = window.__camera?.s > 1 ? null : box;
      return { x: box.left + box.width / 2, y: box.top + box.height / 2, right: box.right, seenBox: !!seenBox };
    },
    [line, text]
  );

/** Replaces a word of the sketch: double-clicks it and types. */
async function retype(d, line, was, now) {
  const at = await inCode(d, line, was);
  await d.glideTo(at.x, at.y, 14);
  await d.page.mouse.dblclick(at.x, at.y);
  await d.wait(200);
  await d.page.keyboard.type(now, { delay: 110 });
}

module.exports = { ...sim, projects, run, running, warm, calm, startWithCode, part, control, dial, drag, lower, inCode, retype };
