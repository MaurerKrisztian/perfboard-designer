// What the scenes in the real designer share: the project open in it, moves in on its panel. (Not a scene.)
const { zoomable, moveIn, moveOut } = require("../../../lib/camera.cjs");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { effects, BOARD } = require("./studio.cjs");

const options = { scale: 1.5, fps: 30, crf: 14, filmsItself: true, verify3d: true, crop: { x: 0, y: 0, width: 1280, height: 720 } };

/** The project (its case designed as `enclosure` says) open in the editor, the designer too unless `closed`. */
async function openDesigner(d, name, { enclosure, closed } = {}) {
  const { page } = d;
  const film = await stepped(d, { fps: Number(process.env.DEMO_FPS) || 30 }); // DEMO_FPS=5 for a quick draft
  await zoomable(d, 2);
  await d.open("RGB mixer", { ...require(`../../../../examples/${BOARD}.json`), ...(enclosure ? { enclosure } : {}) });
  const open = async () => {
    await page.locator(".rail-btn", { hasText: "Case" }).click();
    await page.locator(".case-host canvas").first().waitFor();
    await page.waitForTimeout(1500);
  };
  // Once off camera even so, for the designer to be loaded when it's opened on it.
  await open();
  if (closed) {
    await page.locator(".case-designer .close-btn").click();
    await page.locator(".case-designer").waitFor({ state: "detached" });
  }
  // A section lit up while it's talked about.
  await page.addStyleTag({
    // (And without the word that it's loading, which shows for a single picture.)
    content: `.modal-overlay:has(> * .modal-body[role=status]), .modal-overlay:has(> .modal-body[role=status]) { visibility: hidden; } .demo-lit { box-shadow: 0 0 0 2px #eaa96a, 0 0 26px 2px rgba(234,169,106,.45); border-radius: 8px; transition: box-shadow .4s ease; }`,
  });
  const sound = effects(d, name);
  let n;
  return {
    page, fx: sound.fx,
    section: (title) => page.locator(".case-panel section", { has: page.locator("h3", { hasText: title }) }),
    field: (label) => page.locator(`.case-field input[aria-label="${label}"]`),
    view: (label) => page.locator(".case-view button", { hasText: label }),
    /** Moves in on an element. Not waited for: the camera moves as the scene films on. */
    async zoomTo(locator, scale, ms = 900) {
      const box = await locator.boundingBox();
      moveIn(d, { x: box.x + box.width / 2, y: box.y + box.height / 2, scale, ms }).catch(() => {});
    },
    zoomOut: (ms) => void moveOut(d, ms).catch(() => {}),
    async click(locator, { steps = 14, after = 250 } = {}) {
      await d.glideToElement(locator, steps);
      await page.mouse.down();
      await d.wait(70);
      await page.mouse.up();
      sound.fx("tick", -70);
      await d.wait(after);
    },
    /** Types a value into a field, as you would: select what's there, type over it. */
    async type(locator, value, { steps = 9 } = {}) {
      await d.glideToElement(locator, steps);
      await page.mouse.down();
      await page.mouse.up();
      await page.keyboard.press("Control+a");
      await d.wait(100);
      for (const c of String(value)) {
        await page.keyboard.type(c);
        await d.wait(70);
      }
      await page.keyboard.press("Enter");
      sound.fx("tick");
      await d.wait(170);
    },
    /** Turns the 3D view by dragging it. */
    async orbit(dx, dy, ms) {
      const box = await page.locator(".case-host").boundingBox();
      const from = { x: box.x + box.width / 2, y: box.y + box.height * 0.62 };
      await d.glideTo(from.x, from.y, 12);
      await page.mouse.down();
      const frames = Math.round(ms / (1000 / 30));
      for (let i = 1; i <= frames; i++) {
        const t = i / frames, e = t * t * (3 - 2 * t);
        await page.mouse.move(from.x + dx * e, from.y + dy * e);
        await d.wait(1000 / 30);
      }
      await page.mouse.up();
    },
    async start() {
      await page.waitForTimeout(500);
      d.rollCamera();
      n = narrator(d, name);
      return n;
    },
    async end(tail) {
      await n.finish(tail);
      sound.save();
      await film.end();
    },
  };
}

module.exports = { options, openDesigner };
