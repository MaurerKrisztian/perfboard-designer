// The page it gets: in 3D, by its connections, from below, as a schematic and on a breadboard, part by part and
// step by step.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { site, options, ready, go, editorReady, press, scrollTo, closer } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  await ready(d, undefined, { camera: false });
  await go(d, `${site.EDITOR}/app/`);
  await editorReady(d);
  const post = await site.heart(page, { likes: { nice: 2 } });
  // The 3D view's code, in the browser's cache before it's wanted.
  await go(d, `${site.EDITOR}/embed/#src=${encodeURIComponent(`${site.SITE}/boards/${post.id}.json`)}`);
  await d.wait(1500);
  await go(d, post.url);
  await page.evaluate(() => { for (const img of document.images) img.loading = "eager"; });
  await d.wait(900);
  await d.glideTo(300, 640, 1);
  d.rollCamera();
  const n = narrator(d, "03-page");
  await n.chapter("A page of its own", { num: 5, sub: "Nothing to install, nobody to sign in", showFor: 3600, atEdge: true });
  await d.wait(250);
  await n.line("page_1");
  await d.wait(900);
  await scrollTo(d, "[data-stage]", { at: 90, ms: 1300 });
  await n.leaving(900);
  await d.glideToElement(page.locator("[data-open-3d]").first(), 24);
  await n.done(-100);
  await press(d, page.locator("[data-open-3d]").first(), 1);
  n.speed(4);
  await page.waitForSelector("iframe");
  await page.frameLocator("iframe").first().locator("canvas").waitFor();
  await d.wait(600);
  n.speed(1);
  await n.line("page_2");
  const frame = await page.locator("iframe").first().boundingBox();
  const mid = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 };
  await d.glideTo(mid.x - 150, mid.y + 40, 14);
  await page.mouse.down();
  for (let i = 1; i <= 90; i++) {
    const t = i / 90;
    const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    await page.mouse.move(mid.x - 150 + 330 * e, mid.y + 40 + 60 * Math.sin(e * Math.PI));
    await d.wait(26);
  }
  await page.mouse.up();
  await n.done(-300);
  await n.line("page_3");
  await scrollTo(d, "[data-view]", { at: 100, ms: 1200 });
  const view = (name) => page.locator(`[data-view=${name}]`).first();
  await d.wait(250);
  await press(d, view("circuit"), 14);
  await n.leaving(5600);
  await press(d, view("bottom"), 12);
  await n.leaving(3500);
  await press(d, view("schematic"), 12);
  await closer(d, { x: 150, y: 90, scale: 1.55, ms: 700 });
  await n.leaving(1300);
  await press(d, view("breadboard"), 12);
  await n.done(1100);
  await closer(d, { ms: 600 });
  await n.line("page_4");
  await d.wait(620);
  await press(d, view("top"), 12);
  for (const ref of ["R2", "C1", "D1"]) {
    await press(d, page.locator(`.parts [data-ref="${ref}"]`).first(), 14);
    await d.wait(750);
  }
  await n.leaving(4600);
  const guide = page.locator("details", { hasText: "How to build it" }).first();
  await scrollTo(d, guide, { at: 130, ms: 800 });
  await press(d, guide.locator("summary"), 12);
  await d.wait(900);
  await scrollTo(d, guide, { at: -260, ms: 2200 });
  await n.finish(700);
};
module.exports.options = options;
