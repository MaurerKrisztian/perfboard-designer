// A reader lights its LEDs, saves it and follows it.
const { narrator } = require("../../../lib/narrator.cjs");
const { site, options, ready, go, editorReady, press, scrollTo, closer, hand } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  await ready(d, "lena", { camera: false });
  await go(d, `${site.EDITOR}/app/`);
  await editorReady(d);
  const post = await site.heart(page, { version: 2, fixed: true, likes: { nice: 11, clean: 6, clever: 8, want: 4 } });
  await go(d, post.url);
  await page.evaluate(() => { for (const img of document.images) img.loading = "eager"; });
  await page.waitForSelector("[data-react=nice]:visible");
  await scrollTo(d, "[data-react]", { at: 420, ms: 1 });
  await d.wait(700);
  await d.glideTo(640, 420, 1);
  await hand(d, "Lena", "#ffb86b");
  d.rollCamera();
  const n = narrator(d, "08-life");
  await n.chapter("A life of its own", { num: 10, sub: "LEDs, saves and followers", showFor: 3600, atEdge: true });
  await d.wait(200);
  await n.line("life_1");
  await d.glideToElement(page.locator("[data-react=nice]"), 30);
  const leds = await page.locator("[data-leds]").boundingBox();
  await closer(d, { x: leds.x + leds.width * 0.9, y: leds.y + leds.height / 2, scale: 1.7, ms: 900 });
  await n.leaving(5400);
  for (const kind of ["nice", "clean", "clever", "want"]) {
    await press(d, `[data-react=${kind}]`, 7);
    await d.wait(90);
  }
  await d.wait(250);
  await closer(d, { ms: 600 });
  await scrollTo(d, "main", { at: 60, ms: 650 });
  const save = page.locator("[data-save-post]").first();
  await press(d, save, 12);
  await d.wait(500);
  await press(d, page.locator(".collection .button.primary"), 10);
  await d.wait(250);
  await press(d, page.locator("[data-follow-post]").first(), 12);
  await page.locator("[data-follow-post][aria-pressed=true]").waitFor();
  await d.wait(1200);
  await n.finish(700);
};
module.exports.options = options;
