// A copy of it, in green: the editor's badge for a copy, and the credit on its own page.
const { narrator } = require("../../../lib/narrator.cjs");
const { site, options, ready, go, editorReady, press, scrollTo, closer, hand } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  await ready(d, "june", { camera: false });
  await go(d, `${site.EDITOR}/app/`);
  await editorReady(d);
  const post = await site.heart(page, { version: 2, fixed: true, likes: { nice: 12, clean: 7, clever: 9, want: 5 } });
  const green = await site.publish(page, "june", "heart-green", {
    title: "Green LED heart", summary: "Sam's beating heart, in green, for somebody who likes frogs.",
    story: "Same circuit, green LEDs, green board. The knob is still the best part.", tags: ["555 timer", "led", "heart"], stage: "built",
  }, { pose: site.POSE, remixOf: post.id });
  await site.approve([green.id]);
  await site.reactions(green.id, { nice: 8, clever: 3 });
  await go(d, green.url);
  await d.wait(600);
  await go(d, post.url);
  const copy = page.locator("[data-opened]").first();
  await scrollTo(d, copy, { at: 400, ms: 1 });
  await d.wait(500);
  await d.glideTo(700, 560, 1);
  await hand(d, "June", "#7fe0a0");
  d.rollCamera();
  const n = narrator(d, "09-remix");
  await n.line("life_2");
  await d.glideToElement(copy, 20);
  await d.wait(150);
  n.speed(10);
  d.opening = true;
  await page.goto(await copy.getAttribute("href"));
  await editorReady(d);
  await page.waitForSelector(".build-copy");
  await hand(d, "June", "#7fe0a0");
  await page.evaluate(() => window.__perfboard.settled());
  await d.wait(300);
  n.speed(1);
  await press(d, "#showSchematicBtn", 10);
  await d.wait(950);
  await press(d, "#showBreadboardBtn", 10);
  await n.leaving(8400);
  await press(d, ".build-copy button", 18);
  await d.wait(1300);
  await d.glideToElement(page.getByText("View published build").first(), 30);
  await n.leaving(4000);
  n.speed(10);
  await page.goto(green.url);
  await page.waitForLoadState("load");
  await hand(d, "June", "#7fe0a0");
  d.opening = false;
  await d.wait(300);
  n.speed(1);
  await d.wait(500);
  await closer(d, { x: 150, y: 250, scale: 1.45, ms: 900 });
  await d.wait(940);
  await d.glideToElement(page.getByText(/Remixed from/).first(), 20);
  await n.finish(1800);
};
module.exports.options = options;
