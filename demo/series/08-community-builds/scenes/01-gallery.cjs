// The real gallery, as it is: what people have published. Only looked at: nothing is sent to it, so the visit
// isn't counted in anyone's views.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, ready, go, scrollTo } = require("./community.cjs");

const CARDS = [/robot car/i, /night light/i, /rotary|display board/i];

module.exports = async (d) => {
  const { page } = d;
  await page.route("**/*", (route) => {
    const request = route.request();
    return request.method() === "GET" && !/\/api\/|googletagmanager|google-analytics/.test(request.url()) ? route.continue() : route.abort();
  });
  await ready(d, undefined, { camera: false });
  await go(d, "https://builds.perfboarddesigner.com/");
  await page.evaluate(async () => {
    for (const img of document.images) img.loading = "eager";
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  });
  await d.glideTo(560, 770, 1);
  d.rollCamera();
  const n = narrator(d, "01-gallery");
  await n.chapter("Community Builds");
  await d.wait(250);
  await n.line("open_2", { gap: 300 });
  await n.leaving(900);
  const cards = CARDS.map((name) => page.locator("main article, main li", { hasText: name }).filter({ has: page.locator("img") }).last());
  await scrollTo(d, cards[0], { at: 170, ms: 1300 });
  await n.line("open_3", { gap: 350 });
  for (const [i, hold] of [[0, 1500], [1, 800], [2, 1500]]) {
    const box = await cards[i].boundingBox();
    if (box.y < 60 || box.y + box.height > 830) await scrollTo(d, cards[i], { at: 170, ms: 700 });
    await d.glideToElement(cards[i], 16);
    await d.wait(hold);
  }
  await scrollTo(d, "main", { at: 60, ms: 2400 });
  await n.leaving(400);
  await page.addStyleTag({ content: ".demo-shade.full { background: rgba(9,17,14,.93) !important; }" });
  await ov.shade(page, "full");
  await ov.cursor(page, false);
  await ov.title(page, {
    place: "center", title: "Community Builds", line: "Share what you're making, finished or not.",
    tagList: ["Free", "Made in Perfboard Designer"], url: "builds.perfboarddesigner.com",
  });
  await n.line("open_4");
  await n.finish(700);
};
module.exports.options = options;
