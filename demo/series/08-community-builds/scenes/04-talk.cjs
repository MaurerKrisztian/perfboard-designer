// Somebody else's page view: Mira pins an idea to one part.
const { narrator } = require("../../../lib/narrator.cjs");
const { site, options, ready, go, editorReady, press, type, scrollTo, closer, hand } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  await ready(d, "mira", { camera: false });
  await go(d, `${site.EDITOR}/app/`);
  await editorReady(d);
  const post = await site.heart(page, { likes: { nice: 2 } });
  await go(d, post.url);
  await page.evaluate(() => { for (const img of document.images) img.loading = "eager"; });
  await page.waitForSelector("[data-pick]:visible");
  await scrollTo(d, "[data-view]", { at: 76, ms: 1 });
  await d.wait(700);
  await d.glideTo(1100, 760, 1);
  await hand(d, "Mira");
  d.rollCamera();
  const n = narrator(d, "04-talk");
  await n.chapter("Feedback, on the part it's about", { num: 6, sub: "Pinned to a part or a wire", showFor: 3800, atEdge: true });
  await d.wait(200);
  await n.line("talk_1");
  await d.glideTo(700, 300, 40);
  await n.leaving(1300);
  await press(d, "[data-pick]", 24);
  await n.line("talk_2");
  await d.wait(250);
  // R2's middle, from where the page itself says it is (per cent of the picture).
  const r2 = await page.evaluate(() => {
    const frame = document.querySelector(".view-frame").getBoundingClientRect();
    const data = [...document.querySelectorAll("script[type='application/json']")].map((el) => JSON.parse(el.textContent)).find((it) => it.boxes);
    const [x, y, w, h] = data.boxes.R2;
    return { x: frame.left + (frame.width * (x + w / 2)) / 100, y: frame.top + (frame.height * (y + h / 2)) / 100 };
  });
  await d.glideTo(r2.x, r2.y, 26);
  await d.wait(300);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForSelector("form textarea[name=text]");
  if (!/R2/.test(await page.locator("[data-context]").innerText())) throw new Error("Not pinned to R2");
  await d.wait(350);
  await closer(d, { x: 150, y: 300, scale: 1.45, ms: 700 });
  await d.wait(500);
  await type(d, site.ASK, 2500);
  await n.leaving(700);
  await press(d, page.getByRole("button", { name: /Post comment/ }), 14);
  await page.locator(".comment", { hasText: "knob" }).waitFor();
  await n.line("talk_3");
  await scrollTo(d, page.locator(".comment", { hasText: "knob" }), { at: 440, ms: 700 });
  await d.glideTo(960, 500, 24);
  await n.finish(800);
};
module.exports.options = options;
